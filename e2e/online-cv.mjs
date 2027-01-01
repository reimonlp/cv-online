// Browser QA for the built site: serves dist/ over HTTP, drives a headless Chromium through the
// DevTools protocol with real keys and clicks, and checks the flows of qa/online-cv.md.
// Run `npm run build` first. Set CHROME_PATH to pick the browser binary.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { PANELS, PROFILE, UI, panel } from '../src/core/panels.mjs';
import { PAGES, pageStrings, projectPage, sectionName } from '../src/core/pages.mjs';
import { caseRows } from '../src/core/pipeline.mjs';
import { BUILD, CV_FILES, DELIVERY, FIT_SIZES, PUBLIC_LINKS, STORAGE_KEYS, hasForbiddenText } from '../src/core/rules.mjs';
import { FIT_MEASURE, SETTLE, fitProblems, serve, startChromium } from '../scripts/browser.mjs';
import { assertFreshDist } from '../scripts/fresh-dist.mjs';
import { within } from './within.mjs';
import { isWorker, shareFlows, workFlows } from './workers.mjs';

const DIST = resolve(BUILD.outputDir);

// `node e2e/online-cv.mjs 14 15` runs only those flows while developing; with no numbers it runs all. Either way they
// are shared out among several workers, and everything below runs in each one, on a browser of its own.
if (!isWorker()) {
  assertFreshDist();
  process.exit(await shareFlows(import.meta.filename, process.argv.slice(2)));
}

// ---------- Static server ----------

const server = await serve(DIST);
const ORIGIN = server.origin;

// ---------- Browser ----------

const { profile, port: devtoolsPort, close: closeBrowser } = await startChromium('cv-qa-');

// What the browser says of a transition it dropped with scripts off, when no page is there to hear it. Whole texts and not their
// beginning: any other reason (two elements with one name) is an error of the site. The one with no reason is Chromium 152's.
const BROWSER_DROPPED = [
  'AbortError: Transition was skipped',
  'InvalidStateError: Transition was aborted because of invalid state',
  'InvalidStateError: Transition was aborted because of invalid state. ViewTransition opt-in disabled',
  'InvalidStateError: Transition was aborted because of invalid state. Viewport size changed'
];
const problems = [];
const requests = [];
// A `mailto:` a click asks for opens the reader's mail: the page fetches nothing with it.
const foreignRequests = () => requests.filter((url) => !url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('mailto:'));
let socket;
let lastId = 0;
const pending = new Map();
const listeners = new Map();

// The longest a flow waits for one answer or one event of the browser, in seconds. The slowest, a PDF, takes about five.
const PATIENCE = 60;

function send(method, params = {}) {
  return within(new Promise((done, failed) => {
    pending.set(++lastId, (message) => (message.error ? failed(new Error(`${method}: ${message.error.message}`)) : done(message.result)));
    socket.send(JSON.stringify({ id: lastId, method, params }));
  }), PATIENCE, `${method} ${params.expression ?? params.url ?? ''}`.trim().replace(/\s+/g, ' ').slice(0, 160));
}

function once(event) {
  return within(new Promise((done) => listeners.set(event, done)), PATIENCE, event);
}

async function evaluate(expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (exceptionDetails) throw new Error(`${exceptionDetails.exception?.description ?? exceptionDetails.text}\n${expression}`);
  return plain(result.value);
}

// The page binds a number to its unit with a no-break space; the flows read it as a space.
function plain(value) {
  if (typeof value === 'string') return value.replaceAll('\u00a0', ' ');
  if (Array.isArray(value)) return value.map(plain);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)]));
  return value;
}

async function connect() {
  const targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
  socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await within(new Promise((done) => { socket.onopen = done; }), PATIENCE, 'the connection to the browser');
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) pending.get(message.id)?.(message);
    listeners.get(message.method)?.(message.params);
    listeners.delete(message.method);
    // A view transition the browser skips (the next page took too long to show, a navigation cut it short) or aborts
    // (CI's Chrome drops the opt-in while it navigates, or a flow resizes the window during it) rejects a promise the
    // page is never handed (R59): the page arrives without the animation, which is no error of the site.
    const skipped = BROWSER_DROPPED.includes(message.params?.exceptionDetails?.exception?.description);
    if (message.method === 'Runtime.exceptionThrown' && !skipped) problems.push(message.params.exceptionDetails.exception?.description);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') problems.push(JSON.stringify(message.params.args));
    if (message.method === 'Fetch.requestPaused') intercept(message.params);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    if (message.method === 'Network.loadingFailed' && !message.params.canceled) problems.push(`failed request ${message.params.errorText}`);
  };
  await Promise.all(['Runtime.enable', 'Page.enable', 'Network.enable'].map((method) => send(method)));
}

// ---------- Page helpers ----------

// `density` is device pixels per CSS pixel.
async function viewport(size, density = 1) {
  const [width, height] = size.split('x').map(Number);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: density, mobile: width < 720 });
}

// A built page loads its module only once its arriving transition is over (R59), and the transition takes the
// clicks until then: a flow acts on the live page, so it waits until the page has asked for its module, then for
// that module to run (an import of the same address is the same module), before it settles the images.
const LIVE = `(async () => {
  const entry = /import\\("([^"]+)"\\)/.exec(document.getElementById('arrival')?.textContent ?? '')?.[1];
  if (!entry) return;
  const url = new URL(entry, location.href).href;
  // By frames, not timers: a flow may hold the page's timers on its simulated clock.
  for (let frame = 0; !performance.getEntriesByName(url).length && frame < 300; frame++) await new Promise((done) => requestAnimationFrame(done));
  await import(url);
})()`;
const settle = async () => { await evaluate(LIVE); await evaluate(SETTLE); };

// Scripts that run before the page's own, for the one page opened next; they are removed on the next open.
const injected = [];

// A simulated clock: the page's timers wait until the flow advances it, so a 40 second case plays in milliseconds.
const CLOCK = `(() => {
  let now = 0; let next = 0; let queue = [];
  window.setTimeout = (callback, wait = 0) => { queue.push({ id: ++next, at: now + wait, callback }); return next; };
  window.clearTimeout = (id) => { queue = queue.filter((timer) => timer.id !== id); };
  window.__advance = (wait) => {
    const end = now + wait;
    for (;;) {
      queue.sort((a, b) => a.at - b.at || a.id - b.id);
      if (!queue.length || queue[0].at > end) break;
      const timer = queue.shift(); now = timer.at; timer.callback();
    }
    now = end;
  };
})()`;
// A browser that refuses local storage and cookies (private browsing).
const NO_STORAGE = `(() => {
  const refuse = () => { throw new DOMException('denied', 'SecurityError'); };
  Object.defineProperty(Document.prototype, 'cookie', { get: refuse, set: refuse });
  Object.defineProperty(window, 'localStorage', { get: refuse });
})()`;

// The language kept from the last use of the toggle (R2), which is where an address with no language sends to.
const keptLanguage = async () => (await send('Network.getCookies', { urls: [ORIGIN] })).cookies.find(({ name }) => name === STORAGE_KEYS.language)?.value;

// Where the open page is, as the flows name it: the address without its language, `/menu/#x` for `/en/menu/#x`. The
// language stays in when it is not the one the page is in, so every comparison also checks that they agree.
const PATH_NAME = `location.pathname.replace(new RegExp('^/' + document.documentElement.lang + '(?=/)'), '')`;
const ADDRESS = `${PATH_NAME} + location.hash`;

// `path` is the page inside its language: the portfolio by default, a project page as 'bdd-pipeline/'. The language is
// the one kept by the browser, Spanish at first. Flow 49 opens the addresses that name no language.
async function open({ size = '1440x900', density = 1, fresh = false, path = '', hash = '', scripts = [] } = {}) {
  await viewport(size, density);
  while (injected.length) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected.pop() });
  for (const source of scripts) injected.push((await send('Page.addScriptToEvaluateOnNewDocument', { source })).identifier);
  if (fresh) await send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'local_storage,cookies' });
  const language = await keptLanguage() ?? 'es';
  // Moving only the hash of the open page loads nothing, so leave it first.
  if (hash) {
    const left = once('Page.loadEventFired');
    await send('Page.navigate', { url: 'about:blank' });
    await left;
  }
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: `${ORIGIN}/${language}/${path}${hash}` });
  await loaded;
  await settle();
}

async function reload() {
  const loaded = once('Page.loadEventFired');
  await send('Page.reload');
  await loaded;
  await settle();
}

const KEYS = {
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
  Minus: { key: '-', code: 'Minus', windowsVirtualKeyCode: 189, text: '-' },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  Home: { key: 'Home', code: 'Home', windowsVirtualKeyCode: 36 },
  End: { key: 'End', code: 'End', windowsVirtualKeyCode: 35 },
  Plus: { key: '+', code: 'Equal', windowsVirtualKeyCode: 187, text: '+' },
  Delete: { key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 },
  Zero: { key: '0', code: 'Digit0', windowsVirtualKeyCode: 48, text: '0' }
};

async function press(name) {
  const { text, ...key } = KEYS[name];
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key, ...(text ? { text } : {}) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  await sleep(60);
}

async function clickOn(selector, button = 'left') {
  const box = await evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  })()`);
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button, clickCount: 1 });
  }
  await sleep(60);
}

async function scrollToPanel(index) {
  await evaluate(`document.querySelectorAll('main > section')[${index}].scrollIntoView({ behavior: 'instant' })`);
  await sleep(250);
}

const page = {
  language: () => evaluate('document.documentElement.lang'),
  theme: () => evaluate('document.documentElement.dataset.theme'),
  focused: () => evaluate(`document.activeElement?.dataset.role ?? document.activeElement?.id ?? document.activeElement?.tagName`),
  noDots: () => evaluate(`document.querySelector('.rail, .dot') === null`),
  // How full the top progress bar is drawn, from 0 to 1.
  progress: () => evaluate(`new DOMMatrix(getComputedStyle(document.querySelector('[data-role="progress"]')).transform).a`)
};

const advance = (milliseconds) => evaluate(`window.__advance(${milliseconds})`);
const tick = (milliseconds) => sleep(milliseconds);

// Reduced motion on or off, as DevTools' Rendering tab does it.
const reduceMotion = (on) => send('Emulation.setEmulatedMedia', { media: '', features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });

// What a screen reader gets: the names and text of every node the browser's accessibility tree keeps.
async function readerTree() {
  const { nodes } = await send('Accessibility.getFullAXTree');
  return nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: plain(String(node.name?.value ?? '')) }));
}
// The role one element has in that tree, or 'ignored'.
const roleOf = async (selector) => {
  const { result } = await send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` });
  const { nodes } = await send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false });
  return nodes[0].ignored ? 'ignored' : nodes[0].role.value;
};
const readerText = async () => (await readerTree()).map(({ name }) => name).join('\n');
// Its texts alone, in the order they are read.
const spokenTexts = (tree) => tree.filter(({ role }) => role === 'StaticText').map(({ name }) => name.trim()).filter(Boolean);
// Whether these texts are read one after the other, with nothing between them.
const readTogether = (tree, texts) => { const spoken = spokenTexts(tree); return spoken.some((_, index) => texts.every((text, at) => spoken[index + at] === text)); };
// The texts of a page's facts: each value, then its label.
const factTexts = (data, language) => data.figures.flatMap((figure) => [figure.value[language], figure.label[language]]);

// Where a generated piece is drawn: an absolute ::before or ::after of `node`, moved by its own `translate`.
const PIECE = `((node, pseudo) => { const own = node.getBoundingClientRect(); const style = getComputedStyle(node, pseudo);
  const [width, height] = [parseFloat(style.width), parseFloat(style.height)];
  const [x, y = '0'] = style.translate === 'none' ? ['0'] : style.translate.split(' ');
  const shift = (value, side) => value.endsWith('%') ? parseFloat(value) * side / 100 : parseFloat(value);
  const [left, top] = [own.left + parseFloat(style.left) + shift(x, width), own.top + parseFloat(style.top) + shift(y, height)];
  return { left, top, right: left + width, bottom: top + height, middle: top + height / 2 }; })`;
// A list of facts (R49, R52): whether they run one under the other, each opening with its number and the label after it
// on the same line of text, and whether nothing draws a box around the list or a fact.
const FACT_LINES = `((list) => { const items = [...list.children]; const boxes = items.map((item) => item.getBoundingClientRect());
  const bare = (node) => { const style = getComputedStyle(node); return style.borderStyle === 'none' && style.boxShadow === 'none' && style.outlineStyle === 'none' && style.backgroundImage === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)'; };
  return { stacked: boxes.every((box, index) => !index || box.top >= boxes[index - 1].bottom), bare: [list, ...items].every(bare),
    inline: items.every((item) => { const number = item.firstChild; const label = document.createRange(); label.selectNodeContents(item.lastChild);
      const [own] = number.getClientRects(); const first = [...label.getClientRects()].find((line) => line.width > 1);
      return number.localName === 'b' && number.getClientRects().length === 1 && first.left >= own.right - 1 && first.top < own.bottom && first.bottom > own.top; }) }; })`;

// Seen on screen: laid out, and not squeezed into the one-pixel box that only screen readers use.
// The Centro de Estudiantes figure lines (R29, R56): each line's number, its words, and whether it reads as a line of text and not a card
// (no border, background or divider on the list or the line; the number in the accent, larger than its words, on one line).
const FIGURE_LINES = `((list) => { const bare = (node) => { const style = getComputedStyle(node);
    return ['Top', 'Right', 'Bottom', 'Left'].every((side) => !parseFloat(style['border' + side + 'Width'])) && style.backgroundImage === 'none' && /rgba\\(.*, 0\\)|transparent/.test(style.backgroundColor); };
  return { bare: bare(list), lines: [...list.querySelectorAll(':scope > li')].map((line) => { const number = line.querySelector('b');
    return { number: number.textContent, words: line.textContent.slice(number.textContent.length).trim(), bare: bare(line), first: line.firstChild === number,
      colour: getComputedStyle(number).color, larger: parseFloat(getComputedStyle(number).fontSize) > parseFloat(getComputedStyle(line).fontSize), oneLine: number.getClientRects().length === 1 }; }) }; })`;
const SEEN = `((element) => { if (!element) return false; const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 2 && box.height > 2 && style.clipPath !== 'inset(50%)' && !element.closest('[hidden]'); })`;
// The eleven panels with a button to their project page, in page order (R58).
const PAGE_BUTTON_PANELS = ['bdd-pipeline', 'tareas-hogar', 'menu', 'disparate', 'germinator', 'turnero', 'reibot', 'cinema', 'curso-inicial', 'centro-estudiantes', 'pyzza'];
const seen = (selector, index = 0) => evaluate(`${SEEN}(document.querySelectorAll(${JSON.stringify(selector)})[${index}])`);
const seenAll = (selector) => evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map(${SEEN})`);
const count = (selector) => evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`);

// The kiosk photo of the Turnero (R51) on its panel; its page has a measure of its own (Flow 38). It is read as the picture it draws, never as its box: its file is 1560 by 1350
// pixels, and in them the icons and names of the six queues and the kiosk's title take these places (left, top, right, bottom).
const KIOSK_FILE = [1560, 1350];
const KIOSK_AREAS = { queues: [500, 608, 1200, 1112], title: [372, 424, 1212, 494] };
const KIOSK_IN = { photo: '#turnero .work-photo img', card: '#turnero .work-copy' };
const KIOSK_FILES = /\/turnero-kiosk(-\d+)?\.webp$/;
// Where the picture and those two areas are on the screen, the pixels of the file at the sides of the part that shows, and what keeps each area
// from being in sight: the edge of the window or of a box that cuts the photo, or anything over it.
const kioskOnPanel = () => evaluate(`(() => {
  const photo = document.querySelector('${KIOSK_IN.photo}'); const style = getComputedStyle(photo); const [width, height] = ${JSON.stringify(KIOSK_FILE)};
  const plain = ({ left, top, right, bottom }) => ({ left, top, right, bottom });
  const box = photo.getBoundingClientRect(); const across = box.width / width; const down = box.height / height;
  const [x, y] = style.objectFit === 'cover' ? [Math.max(across, down), Math.max(across, down)] : [across, down];
  const [atX, atY] = style.objectPosition.split(' ').map((value) => parseFloat(value) / 100);
  const [left, top] = [box.left + (box.width - width * x) * atX, box.top + (box.height - height * y) * atY];
  const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const cuts = [{ left: 0, top: 0, right: innerWidth, bottom: innerHeight }, plain(box)];
  for (let node = photo.parentElement; node; node = node.parentElement) if (getComputedStyle(node).overflow === 'hidden') cuts.push(plain(node.getBoundingClientRect()));
  const areas = Object.fromEntries(Object.entries(${JSON.stringify(KIOSK_AREAS)}).map(([name, [x0, y0, x1, y1]]) => [name, { left: left + x0 * x, top: top + y0 * y, right: left + x1 * x, bottom: top + y1 * y }]));
  const covers = [['the card', '${KIOSK_IN.card}'], ['the language button', '[data-role="language-toggle"]'], ['the top bar', '.topbar']].flatMap(([name, selector]) => [...document.querySelectorAll(selector)].map((node) => [name, node.getBoundingClientRect()]));
  const hidden = (area) => {
    const found = cuts.some((cut) => area.left < cut.left - 1 || area.top < cut.top - 1 || area.right > cut.right + 1 || area.bottom > cut.bottom + 1) ? ['cut'] : [];
    for (const [name, cover] of covers) if (over(area, cover)) found.push('under ' + name);
    // And whatever else the browser finds on top of it, on a grid.
    for (let row = 0; row <= 12; row++) for (let column = 0; column <= 24; column++) {
      const [a, b] = [area.left + (area.right - area.left) * column / 24, area.top + (area.bottom - area.top) * row / 12];
      const stack = document.elementsFromPoint(a, b); const on = stack.slice(0, Math.max(0, stack.indexOf(photo))).find((node) => !node.contains(photo));
      if (on && !found.length) found.push('under ' + on.localName + '.' + on.className);
    }
    return found.join(', ');
  };
  return { box: plain(box), card: plain(document.querySelector('${KIOSK_IN.card}').getBoundingClientRect()), areas, part: [(box.left - left) / x, (box.right - left) / x].map(Math.round),
    hidden: Object.fromEntries(Object.entries(areas).map(([name, area]) => [name, hidden(area)])), scrolled: scrollY }; })()`);
// What the computed style of the plum ground behind the photo holds, from 960px.
const PLUM_GROUND = ['radial-gradient', 'rgb(59, 20, 56)', 'rgb(28, 11, 32)', 'rgb(11, 7, 16)'];
// The part of the picture that the panel shows at each width, and its proportion.
const kioskPart = (width) => (width < 960 ? [326, 1545] : width < 1280 ? [0, 1240] : [0, 1560]);
const kioskShape = (width) => { const [from, to] = kioskPart(width); return (to - from) / KIOSK_FILE[1]; };

// A finger: touch events the way a phone sends them.
const touchPoints = (...points) => points.map(([x, y], id) => ({ x, y, id: id + 1 }));
async function tap(x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touchPoints([x, y]) });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// The hero's sizes beyond FIT_SIZES: the phones people carry with the browser's bars showing, upright and on their side (R62, Flow 7).
const UPRIGHT_PHONES = ['360x560', '375x550', '360x640', '360x800', '360x844', '375x812', '384x854', '390x844', '412x915', '430x932'];
const PHONES_ON_THEIR_SIDE = ['568x320', '640x360', '667x331', '667x375', '732x412', '740x360', '844x390', '932x430'];

// What the hero's figure draws, not the empty corners of its box: the middles of its opaque pixels, on a grid 400 wide.
const FIGURE = `(async () => {
  const figure = document.querySelector('#hero .portrait');
  await figure.decode();
  const canvas = new OffscreenCanvas(400, Math.round(400 * figure.naturalHeight / figure.naturalWidth));
  const context = canvas.getContext('2d');
  context.drawImage(figure, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const box = figure.getBoundingClientRect();
  const points = [];
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) if (data[4 * (y * canvas.width + x) + 3] > 25)
    points.push([box.left + (x + .5) * box.width / canvas.width, box.top + (y + .5) * box.height / canvas.height]);
  return points;
})()`;

// The hero as it is laid out, from its own top: its texts line by line (the lime dot after the name apart), its buttons and its seal; what the
// figure or the seal covers; what runs off the screen; how many rows the buttons take and how far down the last of them ends (R40, R62).
const HERO = `(async () => {
  scrollTo({ top: 0, behavior: 'instant' });
  const hero = document.querySelector('#hero');
  const plain = ({ left, top, right, bottom }) => ({ left, top, right, bottom });
  const lines = (node) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); found.push(...[...range.getClientRects()].filter((box) => box.width > 1.5)); }
    return found.map(plain);
  };
  // The dot is a generated text, which has no box to read: a real one takes its place while it is measured.
  const title = hero.querySelector('h1');
  const muted = Object.assign(document.createElement('style'), { textContent: '#hero h1::after { content: none !important; }' });
  document.head.append(muted);
  const dot = Object.assign(document.createElement('span'), { textContent: '.' });
  title.append(dot);
  const things = [{ what: 'the dot after the name', ...plain(dot.getBoundingClientRect()) }];
  dot.remove(); muted.remove();
  for (const node of hero.querySelectorAll('h1, .role, .sub, .facts dt, .facts dd')) for (const box of lines(node)) things.push({ what: node.textContent, ...box });
  const buttons = [...hero.querySelectorAll('.controls a')].map((button) => ({ what: button.dataset.role, ...plain(button.getBoundingClientRect()) }));
  things.push(...buttons);
  const link = hero.querySelector('[data-role="site-seal"]');
  const seal = { what: 'the seal', ...plain(link.getBoundingClientRect()) };
  const figure = await ${FIGURE};
  const drawnOn = (box) => figure.some(([x, y]) => x > box.left && x < box.right && y > box.top && y < box.bottom);
  const covered = things.concat(seal, lines(link.querySelector('.seal-text')).map((box) => ({ what: 'the words of the seal', ...box }))).filter(drawnOn).map(({ what }) => 'the figure over ' + what)
    .concat(things.filter((box) => Math.min(box.right, seal.right) > Math.max(box.left, seal.left) && Math.min(box.bottom, seal.bottom) > Math.max(box.top, seal.top)).map(({ what }) => 'the seal over ' + what));
  const own = hero.getBoundingClientRect();
  return { covered: [...new Set(covered)], buttons: buttons.length, rows: new Set(buttons.map(({ top }) => Math.round(top))).size,
    off: things.concat(seal).filter(({ left, right, top, bottom }) => left < 0 || right > innerWidth || top < own.top || bottom > own.bottom).map(({ what }) => what),
    end: Math.max(...things.map(({ bottom }) => bottom)) - own.top, height: own.height, screen: innerHeight, sideways: document.documentElement.scrollWidth - innerWidth };
})()`;

// The worst contrast of a text on the painted screen: its ink against every pixel drawn behind its letters, through whatever lies over the page.
async function worstRatio(selector) {
  const clip = await evaluate(`(() => { const node = document.querySelector(${JSON.stringify(selector)}); const range = document.createRange(); range.selectNodeContents(node);
    const { left, top, width, height } = range.getBoundingClientRect();
    document.head.append(Object.assign(document.createElement('style'), { id: 'no-letters', textContent: '* { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }' }));
    return { x: left + scrollX, y: top + scrollY, width, height, scale: 1 }; })()`);
  await evaluate('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))');
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip });
  return evaluate(`(async () => {
    ${COLOUR_TOOLS}
    const node = document.querySelector(${JSON.stringify(selector)});
    document.getElementById('no-letters').remove();
    const image = await createImageBitmap(await (await fetch('data:image/png;base64,${data}')).blob());
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d'); context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    const ink = luminance(parse(getComputedStyle(node).color));
    let worst = Infinity;
    for (let at = 0; at < pixels.length; at += 4) { const behind = luminance({ r: pixels[at], g: pixels[at + 1], b: pixels[at + 2] }); worst = Math.min(worst, (Math.max(ink, behind) + 0.05) / (Math.min(ink, behind) + 0.05)); }
    return worst;
  })()`);
}

// What the hero says, word for word, and its three buttons in order, in both languages (R62, Flow 1).
const FACTS = {
  es: [['+20 años', 'de programación autodidacta'], ['4 sistemas', 'usados por estudiantes de la Universidad de La Plata'], ['Open source', 'Neurohogar, herramientas para hogares neurodivergentes']],
  en: [['20+ years', 'of programming, self-taught'], ['4 systems', 'used by students at the University of La Plata'], ['Open source', 'Neurohogar, tools for neurodivergent homes']]
};
const LINES = { es: ['Asesor Informático', 'Desarrollo Web, Sistemas Linux & IoT'], en: ['IT Consultant', 'Web Development, Linux Systems & IoT'] };
const LIME = 'rgb(232, 255, 89)';
const NO_FILL = 'rgba(0, 0, 0, 0)';
const WIDE_BUTTONS = { es: ['Contactame', 'Ver proyectos ↓', 'Descargar CV'], en: ['Get in touch', 'See projects ↓', 'Download CV'] };
const PHONE_BUTTONS = { es: ['Contactame', 'Ver proyectos', 'CV ↓'], en: ['Get in touch', 'See projects', 'CV ↓'] };
// The buttons as they are seen: the words and arrows on the picture, whether they are filled, and what each measures.
const readHeroAsSeen = () => evaluate(`(() => {
  const shown = (node) => { const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); const parts = []; while (walker.nextNode()) if (${SEEN}(walker.currentNode.parentElement)) parts.push(walker.currentNode.textContent.trim()); return parts.join(' '); };
  const hero = document.querySelector('#hero'); const size = (selector) => parseFloat(getComputedStyle(hero.querySelector(selector)).fontSize);
  const buttons = [...hero.querySelectorAll('.controls a')];
  const facts = [...hero.querySelectorAll('.facts > div')];
  const box = (node) => node.getBoundingClientRect();
  // Whether a button is as wide as what it shows asks, no wider.
  const snug = (button) => { const width = box(button).width; const was = button.style.cssText; button.style.flex = 'none'; button.style.width = 'max-content'; const own = box(button).width; button.style.cssText = was; return Math.abs(width - own) < 1; };
  return { lines: ['.role', '.sub'].map((selector) => hero.querySelector(selector).textContent), facts: facts.map((fact) => [...fact.children].map((part) => part.textContent)),
    buttons: buttons.map(shown), fills: buttons.map((button) => getComputedStyle(button).backgroundColor), outlined: buttons.map((button) => /inset/.test(getComputedStyle(button).boxShadow)),
    hrefs: buttons.map((button) => button.getAttribute('href')),
    // The order on screen is the order in the page.
    inOrder: buttons.every((button, at) => !at || box(button).left >= box(buttons[at - 1]).right),
    // The width the row leaves: the buttons and their gaps take it whole, and what is left over goes to the first one.
    spare: Math.round(hero.querySelector('.controls').clientWidth - (box(buttons[2]).right - box(buttons[0]).left)), othersSnug: buttons.slice(1).every(snug),
    columns: facts.every((fact, at) => !at || box(fact).left >= box(facts[at - 1]).right - 1 && Math.abs(box(fact).top - box(facts[at - 1]).top) < 1), rows: facts.every((fact, at) => !at || box(fact).top >= box(facts[at - 1]).bottom),
    over: facts.every((fact) => box(fact.children[0]).bottom <= box(fact.children[1]).top + 1), beside: facts.every((fact) => box(fact.children[0]).right <= box(fact.children[1]).left && box(fact.children[0]).top < box(fact.children[1]).bottom),
    hairlines: facts.map((fact) => parseFloat(getComputedStyle(fact).borderLeftWidth)),
    boxes: facts.flatMap((fact) => [fact, ...fact.children]).filter((node) => { const style = getComputedStyle(node); return style.backgroundColor !== '${NO_FILL}' || style.boxShadow !== 'none' || ['Top', 'Right', 'Bottom'].some((side) => parseFloat(style['border' + side + 'Width'])); }).length,
    smallest: Math.min(...[...hero.querySelectorAll('*')].filter((node) => ${SEEN}(node) && [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())).map((node) => parseFloat(getComputedStyle(node).fontSize))),
    factSizes: Math.min(...[...hero.querySelectorAll('.facts :is(dt, dd)')].map((part) => parseFloat(getComputedStyle(part).fontSize))), role: size('.role'), sub: size('.sub') };
})()`);
// The sizes of Flow 7: what each of its steps measures the hero at.
const HERO_SIZES = () => [...new Set([...FIT_SIZES, ...UPRIGHT_PHONES, ...PHONES_ON_THEIR_SIDE, '640x480', '320x568', '960x900', '960x768', '1200x630'])];
// Flow 1, steps 4 and 6 to 8. It leaves the page in English.
async function heroSaysAndShows() {
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of [...HERO_SIZES(), '719x900']) {
      await viewport(size);
      const at = `${size} ${language}`;
      const found = await readHeroAsSeen();
      const phone = Number(size.split('x')[0]) < 720;
      assert.deepEqual([found.lines, found.facts], [LINES[language], FACTS[language]], at);
      assert.deepEqual(found.buttons, (phone ? PHONE_BUTTONS : WIDE_BUTTONS)[language], `${at}: the buttons as seen`);
      assert.deepEqual([found.fills, found.outlined], [[LIME, NO_FILL, NO_FILL], [false, true, true]], `${at}: the first one filled, the others outlined`);
      assert.deepEqual(found.hrefs, ['mailto:contacto@reimon.dev', '#bdd-pipeline', CV_ADDRESS[language]], `${at}: where the buttons lead`);
      // Steps 6 and 7: lines or columns, and the width "Contactame" takes on phones.
      assert.deepEqual([found.rows, found.beside, found.columns, found.over], [phone, phone, !phone, !phone], `${at}: the facts ${phone ? 'are lines, each beside its label' : 'are columns, each over its label'}`);
      assert.deepEqual([found.hairlines, found.boxes], [phone ? [0, 0, 0] : [0, 1, 1], 0], `${at}: ${phone ? 'no border' : 'hairlines between the columns'}, never boxes`);
      // Under 360px wide the buttons may take two rows (Flow 7).
      if (size !== '320x568') {
        assert.equal(found.inOrder, true, `${at}: the buttons show in their order`);
        if (phone) assert.deepEqual([found.spare, found.othersSnug], [0, true], `${at}: the contact button takes the width the other two leave`);
      }
      // Step 8: the text sizes.
      assert.ok(found.smallest >= 12 && found.sub < found.role && (!phone || found.factSizes >= 13), `${at}: the smallest text is ${found.smallest}px, the facts ${found.factSizes}px, the specialization ${found.sub}px and the role ${found.role}px`);
    }
  }
}

// ---------- Flows ----------

const flows = [];
// `seconds` is about how long a flow takes in CI, given for the long ones: they go first, and the shards share them out by it.
// `pdf` marks the flows that read a PDF with poppler or zbar, tools CI installs in the first shard alone.
const flow = (name, check, { seconds, pdf } = {}) => flows.push({ name, check, seconds, pdf });

flow('Flow 1 — First visit', async () => {
  await open({ fresh: true });
  assert.equal(await page.language(), 'es');
  assert.equal(await page.theme(), undefined, 'one theme: the page carries no theme attribute');
  assert.equal(await evaluate('document.title'), UI.title.es);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => section.id)`), PANELS.map((item) => item.id));
  assert.equal(PANELS.length, 18, 'eighteen full-screen panels');
  assert.equal(await evaluate('document.querySelectorAll("main").length'), 1);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => Math.round(section.getBoundingClientRect().height))`), PANELS.map(() => 900), 'each panel is one screen tall');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('#ventiladores .half')].map((half) => half.querySelector('h2').textContent)`), [panel('ventiladores').nas.title.es, panel('ventiladores').title.es], 'archnas and its fan controller share one panel');
  assert.equal(await evaluate('document.querySelector("#hero h1").innerText.replace(/\\s+/g, " ")'), panel('hero').title.es);
  const hero = await evaluate(`document.querySelector('#hero').innerText`);
  for (const fact of [panel('hero').role.es, panel('hero').subtitle.es, ...panel('hero').facts.flatMap(({ value, label }) => [value.es, label.es]),
    panel('hero').jumps.projects.es, panel('hero').jumps.contact.es]) assert.ok(hero.includes(fact), fact);
  // Steps 4 and 6 to 8, at every size, in both languages.
  await heroSaysAndShows();
  await viewport('1440x900');
  // Step 5: the CV button downloads the CV in the language of the page. The download is announced and then refused: nothing is left on the machine.
  const downloadsTheCv = async (language) => {
    await send('Page.setDownloadBehavior', { behavior: 'deny' });
    const downloading = once('Page.downloadWillBegin');
    await clickOn('[data-role="cv-download"]');
    const { url, suggestedFilename } = await downloading;
    assert.deepEqual([suggestedFilename, new URL(url).pathname], ['Ramon-Ligorria-CV.pdf', `/${DELIVERY.cvPdf[language]}`], `${language}: the CV button downloads ${DELIVERY.cvPdf[language]} under the name of its owner`);
    await send('Page.setDownloadBehavior', { behavior: 'default' });
  };
  await downloadsTheCv('en');
  await clickOn('[data-role="language-toggle"]');
  // Step 5: the contact button gains a ring under the pointer.
  const contactShadow = () => evaluate(`getComputedStyle(document.querySelector('[data-role="hero-email"]')).boxShadow`);
  assert.equal(await contactShadow(), 'none');
  const [hoverX, hoverY] = await evaluate(`(() => { const box = document.querySelector('[data-role="hero-email"]').getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hoverX, y: hoverY });
  await sleep(60);
  assert.match(await contactShadow(), /0px 0px 0px 4px/, 'a ring shows around the contact button');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
  // Step 5: "Contactame" asks for a new message and leaves the page where it is, "Descargar CV" downloads and "Ver proyectos" moves on.
  const asked = once('Page.frameRequestedNavigation');
  await clickOn('[data-role="hero-email"]');
  assert.equal((await asked).url, 'mailto:contacto@reimon.dev', 'the contact button opens the email');
  await sleep(700);
  assert.deepEqual(await evaluate('[scrollY, location.hash]'), [0, ''], 'the page did not move to the contact panel');
  await downloadsTheCv('es');
  await clickOn('[data-role="jump-projects"]');
  await sleep(700);
  assert.equal(await evaluate(`Math.abs(document.getElementById('bdd-pipeline').getBoundingClientRect().top) < 2`), true, '"Ver proyectos" moves to the bdd-pipeline panel');
  await scrollToPanel(0);
  assert.equal(await seen('#hero .portrait'), true, 'the 3D figure shows');
  const download = await evaluate(`(() => { const link = document.querySelector('#hero [data-role="cv-download"]');
    return { text: link.innerText.trim(), href: link.getAttribute('href'), download: link.hasAttribute('download') }; })()`);
  assert.deepEqual(download, { text: 'Descargar CV', href: CV_ADDRESS.es, download: true });
  for (const file of Object.values(DELIVERY.cvPdf)) {
    const pdf = await fetch(`${ORIGIN}/${file}`);
    assert.equal(pdf.status, 200);
    assert.ok(Buffer.from(await pdf.arrayBuffer()).equals(readFileSync(file)), `served ${file} differs from the source`);
  }
  const broken = await evaluate(`[...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)`);
  assert.deepEqual(broken, []);
});

const panelAt = (id) => PANELS.findIndex((item) => item.id === id);

flow('Flow 2 — Language toggle', async () => {
  await open({ fresh: true });
  const label = () => evaluate(`document.querySelector('[data-role="language-toggle"]').getAttribute('aria-label')`);
  assert.equal(await label(), UI.language.label.es);
  assert.equal(await label(), 'Switch language to English');
  // The code of the language it leads to, no picture, and its label as the tooltip.
  const toggle = () => evaluate(`(() => { const node = document.querySelector('[data-role="language-toggle"]'); return [node.innerText.trim(), node.querySelectorAll('svg, img').length, node.title]; })()`);
  assert.deepEqual(await toggle(), ['EN', 0, 'Switch language to English']);
  await scrollToPanel(panelAt('cinema'));
  const scrolled = await evaluate('scrollY');
  const entries = await evaluate('history.length');
  const spanishText = await evaluate('document.body.innerText');
  const spanishAlts = await evaluate(`[...document.images].map((image) => image.alt)`);
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  assert.equal(await label(), 'Cambiar el idioma a español');
  assert.deepEqual(await toggle(), ['ES', 0, 'Cambiar el idioma a español']);
  assert.equal(await evaluate('document.title'), UI.title.en);
  assert.equal(await evaluate(`document.querySelector('meta[name="description"]').content`), UI.description.en);
  assert.equal(await evaluate(`document.querySelector('#turnero .work-copy h2').textContent`), panel('turnero').title.en);
  assert.equal(await evaluate(`document.querySelector('#cinema h2').textContent`), panel('cinema').title.en);
  assert.equal(await page.focused(), 'language-toggle');
  assert.equal(await evaluate('scrollY'), scrolled, 'switching language moved the page');
  assert.equal(await evaluate(`Math.abs(document.getElementById('cinema').getBoundingClientRect().top) < 2`), true, 'the Cinema CEFI panel stays in view');
  assert.notEqual(await evaluate('document.body.innerText'), spanishText, 'the visible strings changed');
  const englishAlts = await evaluate(`[...document.images].map((image) => image.alt)`);
  assert.equal(englishAlts.length, spanishAlts.length);
  // One capture per panel (R58): fourteen image descriptions differ between the languages.
  assert.ok(englishAlts.filter((alt, index) => alt && alt !== spanishAlts[index]).length >= 12, 'image descriptions switch to English');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => section.id)`), PANELS.map((item) => item.id));
  const chat = await evaluate(`(() => { const list = document.querySelector('#reibot .chat'); return { label: list.getAttribute('aria-label'), text: list.textContent, lang: list.querySelector('li').lang }; })()`);
  assert.equal(chat.label, panel('reibot').chat.label.en);
  assert.equal(chat.label, 'Sample chat with reiBOT, in Spanish as the bot spoke');
  assert.ok(chat.text.includes('!g b taller') && chat.text.includes('Para ser invitado utiliza'), 'the chat still reads in Spanish');
  assert.equal(chat.lang, 'es');
  const body = await evaluate('document.body.innerText');
  for (const same of ['gherkin-writer', 'TypeScript', 'PlatformIO', 'Curso Inicial 2022 - UNLP Informática', 'disparate.com.ar']) assert.ok(body.includes(same) || (await readerText()).includes(same), same);
  const phone = await evaluate(`(() => { const head = document.querySelector('#reibot .wa-head'); return { title: head.querySelector('b').textContent, status: head.querySelector('small').textContent,
    input: document.querySelector('#reibot .wa-input').textContent.trim(), pills: [...document.querySelectorAll('#disparate .bar .addr, #disparate .omni')].map((pill) => pill.textContent.trim()) }; })()`);
  assert.deepEqual(phone, { title: 'reiBOT', status: panel('reibot').chat.status.es, input: panel('reibot').chat.input.es, pills: ['disparate.com.ar'] }, 'reiBOT\'s phone and the Mate window read as in Spanish');
  assert.deepEqual([panel('reibot').chat.status.es, panel('reibot').chat.input.es], ['en línea', 'Mensaje']);
  // The class frames left the panel for the Centro de Estudiantes page (R58, Flow 43).
  assert.equal(await evaluate(`document.querySelectorAll('#centro-estudiantes .frames figcaption').length`), 0, 'no class frame on the portfolio');
  // The address follows, in place: a reload and a copied link keep the language and the panel (R18).
  assert.equal(await evaluate('location.pathname + location.hash'), '/en/#cinema', 'the address says English');
  assert.equal(await evaluate('history.length'), entries, 'a switch adds no history entry');
  await reload();
  assert.equal(await page.language(), 'en', 'English was not restored');
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'es');
  assert.equal(await label(), 'Switch language to English');
  await reload();
  assert.equal(await page.language(), 'es', 'Spanish was not restored');
  // Step 6: the same button on the eleven project pages: a link with its label, whose code is not read.
  for (const [language, code] of [['es', 'EN'], ['en', 'ES']]) {
    if (language === 'en') { await open(); await clickOn('[data-role="language-toggle"]'); }
    for (const { id } of PAGES) {
      await open({ path: `${id}/` });
      assert.deepEqual([await page.language(), ...await toggle()], [language, code, 0, UI.language.label[language]], `/${language}/${id}/`);
      const tree = await readerTree();
      assert.equal(tree.filter(({ role, name }) => role === 'link' && name === UI.language.label[language]).length, 1, `/${language}/${id}/: read as a link with its label`);
      assert.ok(!tree.some(({ name }) => name === code), `/${language}/${id}/: the code is not read`);
    }
  }
});

flow('Flow 3 — One theme, dark', async () => {
  await open({ fresh: true });
  // Step 1: the corner holds the language button only.
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-role$="-toggle"]')].map((button) => button.dataset.role)`), ['language-toggle'], 'the language button is the only corner control');
  assert.equal(await page.theme(), undefined, 'no theme attribute');
  // Step 2: every panel dark, one colour per chapter.
  const paint = (id) => evaluate(`(() => { let node = document.getElementById(${JSON.stringify(id)}); while (node && getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)') node = node.parentElement;
    return node ? getComputedStyle(node).backgroundColor : ''; })()`);
  const chapters = () => evaluate(`[...document.querySelectorAll('.chapter')].map((chapter) => chapter.dataset.chapter + ' ' + getComputedStyle(chapter).color)`);
  const look = async () => Object.fromEntries(await Promise.all(PANELS.map(async ({ id }) => [id, await paint(id)])));
  const before = await look();
  for (const [id, colour] of Object.entries(before)) assert.ok(paintsDark(colour), `${id} is dark (${colour})`);
  const chapterColours = await chapters();
  assert.deepEqual([...new Set(chapterColours.map((entry) => entry.split(' ')[0]))].sort(), ['food', 'hardware', 'software', 'unlp'], 'four chapters');
  for (const chapter of ['food', 'hardware', 'software', 'unlp']) assert.equal(new Set(chapterColours.filter((entry) => entry.startsWith(chapter + ' '))).size, 1, `${chapter}: one colour`);
  // Step 3: a light theme stored by an earlier version is ignored.
  await evaluate(`localStorage.setItem('cv-theme', 'light')`);
  await reload();
  assert.equal(await page.theme(), undefined, 'a stored light theme is not read');
  assert.deepEqual(await look(), before, 'the page opens dark, as before');
  assert.deepEqual(await chapters(), chapterColours, 'each chapter keeps its colour');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('#hero .bdd-mark img')].filter((image) => image.getClientRects().length).map((image) => image.getAttribute('src').split('/').pop())`), ['bdd-logo-light.svg'], 'the hero seal keeps its light plate');
  // Step 4: the two light pages (R50, R64) are no theme: no button, and the same with that entry stored or with the browser asking for dark.
  const paper = async () => evaluate(`[getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).color, getComputedStyle(document.documentElement).colorScheme, getComputedStyle(document.body).colorScheme, document.documentElement.dataset.theme ?? null, document.querySelectorAll('[data-role="theme-toggle"]').length]`);
  const LIGHT = [['disparate/', 'rgb(240, 235, 216)'], ['tareas-hogar/', 'rgb(247, 245, 240)']];
  const stored = {};
  for (const [path, ground] of LIGHT) {
    await open({ path });
    stored[path] = await paper();
    assert.deepEqual([stored[path][0], ...stored[path].slice(3)], [ground, 'light', null, 0], `${path} is light, with no theme button`);
  }
  await open({ fresh: true });
  for (const [path] of LIGHT) {
    await open({ path });
    assert.deepEqual(await paper(), stored[path], `${path}: the same with no theme stored`);
  }
  await send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  for (const [path] of LIGHT) {
    await open({ path });
    assert.deepEqual(await paper(), stored[path], `${path}: the same when the browser prefers dark`);
  }
  await send('Emulation.setEmulatedMedia', { media: '', features: [] });
});

flow('Flow 4 — Address follows the panel in view', async () => {
  // Arrive from another page, so Back has somewhere to go.
  await open({ fresh: true, hash: '#' });
  assert.equal(await page.noDots(), true, 'no progress dots');
  assert.ok(await page.progress() < 0.01, 'the bar is empty on the first panel');
  const entries = await evaluate('history.length');
  const colours = new Map();
  for (const index of [1, 6, 9, PANELS.length - 1, 0]) {
    await scrollToPanel(index);
    assert.equal(await evaluate('location.href'), index === 0 ? `${ORIGIN}/es/` : `${ORIGIN}/es/#${PANELS[index].id}`, `address for panel ${index}`);
    const expected = index / (PANELS.length - 1);
    assert.ok(Math.abs(await page.progress() - expected) < 0.02, `progress bar for panel ${index}`);
    colours.set(index, await evaluate(`getComputedStyle(document.querySelector('[data-role="progress"]')).backgroundColor`));
  }
  assert.equal(await page.progress() < 0.01, true);
  assert.notEqual(colours.get(1), colours.get(9), 'the bar takes the colour of the chapter in view (software, then UNLP)');
  assert.notEqual(colours.get(6), colours.get(1), 'hardware differs from software');
  assert.equal(await evaluate('history.length'), entries, 'scrolling adds history entries');
  await scrollToPanel(6);
  await evaluate('setTimeout(() => history.back(), 0)');
  await sleep(800);
  const { entries: trail, currentIndex } = await send('Page.getNavigationHistory');
  assert.equal(trail[currentIndex].url, 'about:blank', 'Back leaves the page instead of stepping through the panels');

  // Each published address opens on its panel.
  for (const id of ['bdd-pipeline', 'tareas-hogar', 'disparate', 'germinator', 'ventiladores', 'turnero', 'reibot', 'cinema', 'curso-inicial', 'centro-estudiantes', 'fau', 'friends', 'pyzza', 'conocimientos', 'formacion', 'contacto']) {
    await open({ hash: `#${id}` });
    await sleep(250);
    assert.equal(await evaluate(`Math.abs(document.getElementById(${JSON.stringify(id)}).getBoundingClientRect().top) < 2`), true, `#${id} starts on its panel`);
    assert.equal(await evaluate('location.hash'), `#${id}`);
  }
  assert.match(await evaluate(`document.querySelector('#tareas-hogar h2').textContent`), /Tareas Hogar/);
  assert.match(await evaluate(`document.querySelector('#germinator h2').textContent`), /Germinator/);

  // Unknown or first-panel addresses start on the hero and keep the hash.
  for (const hash of ['#hero', '#no-panel', '#proyectos', '#neurohogar', '#leadership', '#pizzas']) {
    await open({ hash });
    await sleep(250);
    assert.equal(await evaluate('scrollY'), 0, `${hash} starts on the hero`);
    assert.equal(await evaluate('location.hash'), hash);
  }

  // "Ver proyectos" jumps to the first project.
  await open({ fresh: true });
  await clickOn('[data-role="jump-projects"]');
  await sleep(700);
  assert.equal(await evaluate(`Math.abs(document.getElementById('bdd-pipeline').getBoundingClientRect().top) < 2`), true, 'the page moved to the bdd-pipeline panel');
  assert.equal(await evaluate('location.hash'), '#bdd-pipeline');
}, { seconds: 30 });

flow('Flow 5 — Keyboard', async () => {
  await open({ fresh: true });
  await press('Tab');
  assert.equal(await page.focused(), 'language-toggle');
  const ring = await evaluate(`(() => { const style = getComputedStyle(document.activeElement); return style.outlineStyle + ' ' + style.outlineWidth; })()`);
  assert.equal(ring, 'solid 3px');
  await press('Enter');
  assert.equal(await page.language(), 'en');
  assert.equal(await page.focused(), 'language-toggle');
  await press('Enter');
  assert.equal(await page.language(), 'es');
  await press('Tab');
  assert.notEqual(await page.focused(), 'language-toggle', 'the next Tab leaves the corner');
  assert.equal(await evaluate(`document.activeElement.closest('main') !== null`), true, 'and goes into the page');
  // Step 3: the order of the hero, each stop with a focus ring that is whole: inside the screen and its panel, and clear of the figure.
  const stop = () => evaluate(`(async () => {
    const node = document.activeElement; const style = getComputedStyle(node); const box = node.getBoundingClientRect();
    const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    const ring = { left: box.left - reach, top: box.top - reach, right: box.right + reach, bottom: box.bottom + reach };
    const panel = (node.closest('main > section') ?? document.documentElement).getBoundingClientRect();
    // The seal stands over the figure, so its ring does too; the buttons stand under it.
    const over = Number(getComputedStyle(node.closest('.built-with') ?? node).zIndex) > 0;
    const figure = node.closest('#hero') && !over ? await ${FIGURE} : [];
    const crosses = (other) => { const its = other.getBoundingClientRect(); return its.width > 0 && Math.min(its.right, ring.right) > Math.max(its.left, ring.left) && Math.min(its.bottom, ring.bottom) > Math.max(its.top, ring.top); };
    return { name: node.dataset.role ?? node.getAttribute('href'), ringed: style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) >= 2,
      whole: ring.left >= 0 && ring.top >= Math.max(panel.top, 0) && ring.right <= innerWidth && ring.bottom <= Math.min(panel.bottom, innerHeight),
      covered: figure.some(([x, y]) => x > ring.left && x < ring.right && y > ring.top && y < ring.bottom)
        || [...document.querySelectorAll('#hero .controls a, [data-role="site-seal"], [data-role="language-toggle"]')].some((other) => other !== node && crosses(other)) };
  })()`);
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await open({ fresh: true, size });
      // Opened again after the switch: Tab goes on from where the last click was.
      if (language === 'en') { await clickOn('[data-role="language-toggle"]'); await open({ size }); }
      for (const name of ['language-toggle', 'hero-email', 'jump-projects', 'cv-download', 'site-seal', 'bdd-pipeline/']) {
        await press('Tab');
        // The browser scrolls to a stop that is out of sight.
        await sleep(name === 'bdd-pipeline/' ? 700 : 60);
        assert.deepEqual(await stop(), { name, ringed: true, whole: true, covered: false }, `${size} ${language}: the stop ${name}`);
      }
    }
  }
  // Step 4: Enter on the seal opens the bdd-pipeline page in the same tab.
  await open({ fresh: true });
  await evaluate(`document.querySelector('[data-role="site-seal"]').focus()`);
  const opened = once('Page.loadEventFired');
  await press('Enter');
  await opened;
  await settle();
  assert.equal(await evaluate('location.pathname'), '/es/bdd-pipeline/', 'Enter on the seal opens the page');
});

flow('Flow 6 — Touch targets', async () => {
  await open({ fresh: true, size: '390x844' });
  const small = [];
  for (let index = 0; index < PANELS.length; index++) {
    await scrollToPanel(index);
    small.push(...await evaluate(`[...document.querySelectorAll('a[href], button')]
      .map((control) => ({ control, box: control.getBoundingClientRect() }))
      .filter(({ box }) => box.width && box.bottom > 0 && box.top < innerHeight && (box.width < 44 || box.height < 44))
      .map(({ control, box }) => control.outerHTML.slice(0, 70) + ' ' + Math.round(box.width) + 'x' + Math.round(box.height))`));
  }
  assert.deepEqual([...new Set(small)], []);
  // Step 2: on both phones the Student Union panel shows its photo, lead, two figures and page button, no class frame or course title, and fits.
  for (const size of ['360x640', '390x844']) {
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('centro-estudiantes'));
    const shown = await evaluate(`(() => { const root = document.querySelector('#centro-estudiantes');
      return { photo: ${SEEN}(root.querySelector('.poster-photo img')), lead: ${SEEN}(root.querySelector('.lead')), figures: [...root.querySelectorAll('.poster-stats > li')].filter(${SEEN}).length,
        link: [...root.querySelectorAll('a')].map((link) => [link.textContent, ${SEEN}(link)]), gone: root.querySelectorAll('.frames, .taught, [data-role="zoom"]').length }; })()`);
    assert.deepEqual(shown, { photo: true, lead: true, figures: 2, link: [[panel('centro-estudiantes').page.label.es, true]], gone: 0 }, `${size}: the poster`);
    const link = await evaluate(`(() => { const box = document.querySelector('#centro-estudiantes .to-page a').getBoundingClientRect(); return [Math.round(box.width), Math.round(box.height)]; })()`);
    assert.ok(link[0] >= 44 && link[1] >= 44, `${size}: the page button is ${link.join('x')}`);
    assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `${size}: the panel fits one screen`);
  }
  // Step 3: the hero's three buttons and its seal take a finger on their centre and near their four corners.
  for (const language of ['es', 'en']) {
    await open({ fresh: true, size: '390x844' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['320x568', '360x560', '375x550', '360x640', '390x844', '568x320', '844x390']) {
      await viewport(size);
      await settle();
      assert.equal(await count('#hero .controls a, #hero [data-role="site-seal"]'), 4, `${size} ${language}: three buttons and the seal`);
      const missed = await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' });
        return [...document.querySelectorAll('#hero .controls a, #hero [data-role="site-seal"]')].flatMap((control) => {
          // On the smallest screens the foot of the hero may lie under the fold.
          control.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          const { left, top, right, bottom, width, height } = control.getBoundingClientRect(); const near = 8;
          const points = [[left + width / 2, top + height / 2], [left + near, top + near], [right - near, top + near], [left + near, bottom - near], [right - near, bottom - near]];
          return points.filter(([x, y]) => document.elementFromPoint(x, y)?.closest('a') !== control).map((point) => control.dataset.role + ' at ' + point.map(Math.round)).concat(width < 44 || height < 44 ? control.dataset.role + ' is small' : []);
        }); })()`);
      assert.deepEqual(missed, [], `${size} ${language}: every tap lands on its control`);
    }
  }
});

flow('Flow 7 — One panel per screen', async () => {
  await open({ fresh: true });
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `${size} ${language}`);
      if (size === '360x640') {
        for (const [id, selector, expected] of [['germinator', '#germinator .hero-phone [data-role="zoom"]', 1], ['tareas-hogar', '#tareas-hogar .to-page a', 1]]) {
          await scrollToPanel(panelAt(id));
          assert.deepEqual(await evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((control) => { const box = control.getBoundingClientRect();
            return ${SEEN}(control) && box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight; })`), Array(expected).fill(true), `${id} at 360x640 ${language}`);
        }
      }
    }
  }
  await viewport('844x390');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'landscape phone scrolls sideways');
  assert.equal(await seen('#germinator .hero-phone [data-role="zoom"]'), true, 'the landscape phone shows the capture');
  assert.equal(await count('#germinator .hero-phone [data-role="zoom"]'), 1);
  await clickOn('[data-role="language-toggle"]');
  // Steps 2 to 6: the hero at the sizes above, on the phones people carry, and at the sizes where a rule of its own applies.
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of HERO_SIZES()) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const hero = await evaluate(HERO);
      // A figure that does not show would cover nothing.
      assert.equal(await seen('#hero .portrait'), true, `${at}: the 3D figure shows`);
      assert.deepEqual([hero.covered, hero.off, hero.buttons], [[], [], 3], `${at}: nothing of the hero covered, cut or off the screen`);
      assert.ok(hero.sideways <= 0, `${at}: no sideways scroll`);
      if (size === '320x568') assert.ok(hero.rows <= 2, `${at}: the buttons take ${hero.rows} rows`);
      else assert.equal(hero.rows, 1, `${at}: the buttons on one row`);
      if (PHONES_ON_THEIR_SIDE.includes(size)) assert.ok(hero.end <= hero.screen, `${at}: the name, the facts and the buttons end at ${hero.end} of the first screen's ${hero.screen}`);
      if (size === '1200x630') assert.ok(hero.height <= hero.screen, `${at}: the hero is ${hero.height}px tall and the link preview cuts it`);
    }
  }
  await clickOn('[data-role="language-toggle"]');
});

const COLOUR_TOOLS = `
    const parse = (value) => { const [r, g, b, a = 1] = value.match(/[\\d.]+/g).map(Number); return { r, g, b, a }; };
    const blend = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
    const luminance = ({ r, g, b }) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    // The nearest painted background behind an element; gradients and photos count by their base colour.
    const backdrop = (element) => {
      const layers = [];
      for (let node = element; node; node = node.parentElement) {
        const color = parse(getComputedStyle(node).backgroundColor);
        if (color.a > 0) layers.push(color);
        if (color.a === 1) break;
      }
      return layers.reverse().reduce((under, layer) => blend(layer, under), { r: 255, g: 255, b: 255, a: 1 });
    };
`;
// Letters that are drawing, exempt from contrast: the Pyzza! wordmark, on its panel and as its page's title, a logotype in
// its own colours (R11, R27, R55), and what stands behind a panel or a page as decoration hidden from assistive technology:
// the ghosts (the panels' own and bdd-pipeline's "Given / When / Then") and the contact watermark.
const DRAWN = '#pyzza h2.wordmark, .pizza-page h1.wordmark, .ghost, .bd-ghost, .contact .mark';
// Every text under `root` that has less than 4.5 to 1 against the colour declared behind it.
// `hidden` also audits what is hidden from assistive technology.
const contrastAudit = (root, { hidden = false } = {}) => `(() => {
    ${COLOUR_TOOLS}
    return [...document.querySelectorAll(${JSON.stringify(root)})]
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()))
      .filter((element) => !element.closest('${hidden ? DRAWN : `[aria-hidden="true"], ${DRAWN}`}') && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && !element.matches('.skip-link'))
      .map((element) => {
        const under = backdrop(element);
        const style = getComputedStyle(element);
        // A text painted by a gradient clipped to its letters (the badge count): its ink is every stop of the gradient, and the worst one counts.
        const clipped = [style.backgroundClip, style.webkitBackgroundClip].includes('text');
        const inks = clipped ? [...style.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].map(([stop]) => stop) : [style.color];
        const ratio = Math.min(...inks.map((paint) => { const [a, b] = [luminance(blend(parse(paint), under)), luminance(under)]; return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }));
        return { text: element.closest('section')?.id + ': ' + element.textContent.trim().slice(0, 30), ratio };
      })
      .filter(({ ratio }) => ratio < 4.5)
      .map(({ text, ratio }) => text + ' ' + ratio.toFixed(2));
  })()`;

// The same on the painted pixels: drawings, photos, gradients and shadows count as they are drawn, whether they lie under a
// text or over it. One capture with the letters gone gives what is behind each text, another with each text's box filled in
// its ink gives the ink; every text whose worst pixel is under 4.5 to 1 is returned, but the captures' own text, inside the
// phones. It reads the whole page, or the panel of the portfolio in view (its eighteen screens are too tall for one
// capture). What it reads has to stand still: what moves is opened with reduced motion.
async function paintedContrast(panel, { scripts = true } = {}) {
  const root = panel ? `document.getElementById('${panel}')` : 'document.body';
  if (!panel) await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
  const [left, top, width, height] = await evaluate(panel ? `(() => { const box = ${root}.getBoundingClientRect(); return [box.left, box.top, box.width, Math.min(box.height, innerHeight - box.top)]; })()` : '[0, 0, innerWidth, document.documentElement.scrollHeight]');
  const scrolled = await evaluate('scrollY');
  const capture = async () => {
    // With scripts off no frame is ever called back: the capture draws one of its own, and `changed` asks again.
    if (scripts) await evaluate('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))');
    return (await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, captureBeyondViewport: !panel, clip: { x: left, y: top + scrolled, width, height, scale: 1 } })).data;
  };
  // The browser may still hand over the frame before the change: ask again until it differs.
  const changed = async (previous) => {
    for (let tries = 0; tries < 20; tries++) {
      const now = await capture();
      if (now !== previous) return now;
      await sleep(100);
    }
    return assert.fail('the repainted page was never drawn');
  };
  const lettered = await capture();
  await evaluate(`(() => {
    const written = (node) => [...node.childNodes].filter((child) => child.nodeType === 3 && child.textContent.trim());
    // Whether the node or a box it is in is squeezed for screen readers only.
    const squeezed = (node) => node !== null && (getComputedStyle(node).clipPath === 'inset(50%)' || squeezed(node.parentElement));
    window.__texts = [...${root}.querySelectorAll('*')].filter((node) => !node.closest('.android, .sr-only, script, style, svg, ${DRAWN}') && (written(node).length || node.matches('input[type="text"]')) && ${SEEN}(node) && !squeezed(node)).map((node) => {
      // A line's letters may stand taller than a block's own box, which is what gets filled.
      const own = getComputedStyle(node).display === 'inline' ? { left: 0, top: 0, right: Infinity, bottom: Infinity } : node.getBoundingClientRect();
      // What a text field holds has no boxes to ask for: its lines may stand anywhere inside its padding.
      const boxes = node.localName === 'input' ? [[own.left - ${left}, own.top - ${top}, own.right - ${left}, own.bottom - ${top}]] : node.localName === 'textarea' ? [[own.left + 12 - ${left}, own.top + 10 - ${top}, own.right - 12 - ${left}, own.bottom - 10 - ${top}]] : written(node).flatMap((child) => { const range = document.createRange(); range.selectNodeContents(child); return [...range.getClientRects()]; })
        .map((box) => [Math.max(box.left, own.left) - ${left}, Math.max(box.top, own.top) - ${top}, Math.min(box.right, own.right) - ${left}, Math.min(box.bottom, own.bottom) - ${top}]);
      // A text painted by a gradient clipped to its letters (the badge count) has the gradient for ink.
      const { color, backgroundImage, backgroundClip } = getComputedStyle(node);
      return { node, boxes, ink: backgroundClip === 'text' ? backgroundImage : color, text: (node.textContent.trim() || node.value).slice(0, 40) };
    });
    document.head.append(Object.assign(document.createElement('style'), { id: 'no-letters',
      textContent: '*, *::before, *::after { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; transition: none !important; }' }));
    window.__texts.filter(({ ink }) => ink.includes('gradient')).forEach(({ node }) => node.style.setProperty('background', 'none', 'important'));
  })()`);
  const behind = await changed(lettered);
  // A text's shadow is behind its letters, but it would be painted over the ink that stands for them.
  await evaluate(`window.__texts.forEach(({ node, ink }) => { node.style.setProperty('background', ink, 'important'); node.style.setProperty('text-shadow', 'none', 'important'); })`);
  const inks = await changed(behind);
  // The page goes back to what it was.
  await evaluate(`(() => { document.getElementById('no-letters').remove(); window.__texts.forEach(({ node }) => { node.style.removeProperty('background'); node.style.removeProperty('text-shadow'); }); })()`);
  return evaluate(`(async () => {
    ${COLOUR_TOOLS}
    const pixels = async (data) => { const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob()); const context = new OffscreenCanvas(image.width, image.height).getContext('2d'); context.drawImage(image, 0, 0); return context.getImageData(0, 0, image.width, image.height); };
    const [behind, inks] = [await pixels('${behind}'), await pixels('${inks}')];
    const light = ({ data }, at) => luminance({ r: data[at], g: data[at + 1], b: data[at + 2] });
    // A card that stands turned fills less than the upright box of its text, and the rim of what it fills is half ink:
    // a pixel counts when the ink reaches it and the four around it.
    const inked = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([right, down]) => { const at = 4 * ((y + down) * behind.width + x + right); return [0, 1, 2].some((part) => behind.data[at + part] !== inks.data[at + part]); });
    return window.__texts.map(({ text, boxes }) => {
      let worst = Infinity;
      for (const [left, top, right, bottom] of boxes) for (let y = Math.max(1, Math.ceil(top) + 1); y < Math.min(behind.height, Math.floor(bottom)) - 1; y += 2) for (let x = Math.max(1, Math.ceil(left) + 1); x < Math.min(behind.width, Math.floor(right)) - 1; x += 2) {
        if (!inked(x, y)) continue;
        const [a, b] = [light(behind, 4 * (y * behind.width + x)), light(inks, 4 * (y * behind.width + x))];
        worst = Math.min(worst, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
      }
      return { text, worst };
    }).filter(({ worst }) => !(worst >= 4.5 && worst < Infinity)).map(({ text, worst }) => text + ' ' + worst.toFixed(2));
  })()`);
}

flow('Flow 8 — Contrast', async () => {
  await open({ fresh: true });
  const audit = contrastAudit('main *');
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.deepEqual(await evaluate(audit), [], language);
  }
  await clickOn('[data-role="language-toggle"]');
  // Step 2: the code on the language button, over whatever scrolls under it, and the seal's two lines, on the painted pixels.
  const readable = async (selector, at) => { const ratio = await worstRatio(selector); assert.ok(ratio >= 4.5 && ratio < Infinity, `${at}: ${ratio.toFixed(2)} to 1`); };
  for (const language of ['es', 'en']) {
    await open();
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['1440x900', '390x844']) {
      await viewport(size);
      await settle();
      for (const [index, { id }] of PANELS.entries()) {
        await scrollToPanel(index);
        await readable('.lang-code', `${size} ${language}: the code over ${id}`);
      }
      await scrollToPanel(0);
      for (const line of ['.seal-text', '.seal-text b']) await readable(line, `${size} ${language}: ${line} of the seal`);
    }
    for (const { id } of PAGES) {
      await open({ path: `${id}/` });
      await readable('.lang-code', `/${language}/${id}/: the code`);
    }
  }
  // The language kept goes back to Spanish.
  await open();
  await clickOn('[data-role="language-toggle"]');
}, { seconds: 55 });

// Step 3: every text of every panel and of every project page as it is painted, with whatever is drawn under it or over it.
// One flow for the panels and one for the pages in each language, so that none of them holds the suite up.
const PAINTED_SIZES = ['1440x900', '820x1180', '390x844'];
for (const language of ['es', 'en']) {
  flow(`Flow 8 — Contrast as it is painted: the panels, ${language}`, async () => {
    const dim = [];
    await reduceMotion(true);
    await openIn(language);
    for (const size of PAINTED_SIZES) {
      await viewport(size);
      await settle();
      for (const [index, { id }] of PANELS.entries()) {
        await scrollToPanel(index);
        dim.push(...(await paintedContrast(id)).map((text) => `${size} ${id}: ${text}`));
      }
    }
    await openIn('es');
    await reduceMotion(false);
    assert.deepEqual(dim, [], 'every text of the panels reaches 4.5 to 1 as it is painted');
  }, { seconds: 80 });
  flow(`Flow 8 — Contrast as it is painted: the project pages, ${language}`, async () => {
    const dim = [];
    await reduceMotion(true);
    await openIn(language);
    for (const { id } of PAGES) for (const size of PAINTED_SIZES) {
      await open({ path: `${id}/`, size });
      dim.push(...(await paintedContrast()).map((text) => `${size} ${id}: ${text}`));
    }
    await openIn('es');
    await reduceMotion(false);
    assert.deepEqual(dim, [], 'every text of the project pages reaches 4.5 to 1 as it is painted');
  }, { seconds: 95 });
}

flow('Flow 9 — Browser print', async () => {
  const notPrinted = ['.corner-controls', '[data-role="progress"]', '.hero .controls', '.hero .portrait', '.enlarge', '.art-bg', '.ghost', '.fan', '.seam', '.contact .mark', '#reibot .eye', '#reibot .wa-head', '#reibot .wa-input'];
  // What prints (R7, R58): the eleven page buttons, one capture per panel and the pieces each panel keeps.
  const printed = ['#ventiladores .board', ...PAGE_BUTTON_PANELS.map((id) => `#${id} .to-page a`),
    '#tareas-hogar .callout', '#tareas-hogar .android', '#menu .android', '#germinator .specs > div', '#germinator .hero-phone [data-role="zoom"]', '#germinator .hero-phone figcaption',
    '#fau .order li', '#fau .scope li', '#fau .bench-photo img',
    '#disparate .mtd-flow li', '#disparate .mtd-desk img', '#disparate .mtd-desk .bar',
    '#curso-inicial [data-role="zoom"] img', '#curso-inicial .bar', '#curso-inicial .seal',
    '#bdd-pipeline .chips', '#bdd-pipeline .roles span', '#pyzza .lead', '#pyzza .browser .bar', '#pyzza .browser img',
    '#centro-estudiantes .poster-photo img', '#centro-estudiantes .lead', '#centro-estudiantes .poster-stats > li',
    '#reibot .chips li', '#reibot .android', '#reibot .chat li', '#reibot .chat blockquote',
    '.bdd-mark.insignia', '#hero .bdd-mark.mini', '#hero .seal-text', '#hero .seal-text b', '.built-badge', '.built-badge .count'];
  const sample = `({
    hidden: ${JSON.stringify(notPrinted)}.map((selector) => [selector, [...document.querySelectorAll(selector)].every((node) => node.getClientRects().length === 0)]).filter(([, hidden]) => !hidden).map(([selector]) => selector),
    panels: [...document.querySelectorAll('main > section')].filter((section) => getComputedStyle(section).display !== 'none').length,
    paper: getComputedStyle(document.body).backgroundColor,
    ink: getComputedStyle(document.querySelector('#turnero h2')).color,
    cut: ${JSON.stringify(printed)}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN})),
    costing: [...document.querySelectorAll('#pyzza [data-role="zoom"]')].filter((control) => control.getClientRects().length && ${SEEN}(control) && control.getAttribute('aria-label').includes(${JSON.stringify(panel('pyzza').app.alt.es)})).length,
    // No bullet, feature list, thumbnail, polaroid, receipt or class frame is on the portfolio to print (R58).
    gone: document.querySelectorAll('main :is(.why, .gains, .feats, .screens, .strip, .phones, .polaroid, .ticket, .frames, .taught)').length,
    // The Pyzza! capture prints whole, uncropped and without the tilt, in its window (R7, R27).
    costingWhole: (() => { const image = document.querySelector('#pyzza .browser img'); const box = image.getBoundingClientRect();
      return getComputedStyle(document.querySelector('#pyzza .browser')).transform === 'none' && Math.abs(box.width / box.height - image.naturalWidth / image.naturalHeight) < 0.02; })(),
    // Each badge stands at the end of its panel: nothing else of the panel prints below it.
    badgesLast: [...document.querySelectorAll('.built-badge')].flatMap((badge) => { const section = badge.closest('section'); const bottom = badge.getBoundingClientRect().bottom;
      return [...section.querySelectorAll('*')].filter((node) => !node.contains(badge) && !badge.contains(node) && node.getClientRects().length && node.getBoundingClientRect().top > bottom + 1)
        .slice(0, 1).map((node) => section.id + ': ' + node.tagName.toLowerCase() + '.' + (node.getAttribute('class') ?? '') + ' under the badge'); }),
    rowsGreen: window.__printed,
    callouts: document.querySelectorAll('#fau .callout, #fau .bench-photo figcaption').length,
    terminal: /terminal/i.test(document.querySelector('#bdd-pipeline').innerText),
    badges: [...document.querySelectorAll('.built-badge')].map((badge) => { const style = getComputedStyle(badge); return [badge.closest('section').id, badge.textContent, style.borderStyle, style.boxShadow, style.color].join(' | '); })
  })`;
  const entries = [];
  for (const size of ['1440x900', '390x844']) {
    // The case is playing when printing starts: the page is in view with its timers running.
    await open({ fresh: true, size, hash: '#bdd-pipeline', scripts: [CLOCK] });
    await advance(9000);
    assert.equal(await evaluate(`document.querySelector('#bdd-pipeline [data-row="analyst"]').dataset.state !== 'pass' || document.querySelector('#bdd-pipeline [data-row="done"]').dataset.state !== 'pass'`), true, 'the case is mid-play');
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    // Chromium sends beforeprint when the page prints; the case must have gone back to the finished one.
    await evaluate(`window.__printed = null; addEventListener('beforeprint', () => { window.__printed = [...document.querySelectorAll('#bdd-pipeline [data-row]')].every((row) => row.dataset.state === 'pass'); }); true`);
    await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
    const result = await evaluate(sample);
    entries.push(result);
    assert.deepEqual(result.hidden, [], `${size}: everything that should not print is hidden`);
    assert.equal(result.panels, PANELS.length, `${size}: all seventeen panels print`);
    assert.equal(result.paper, 'rgb(255, 255, 255)');
    assert.equal(result.ink, 'rgb(17, 17, 17)');
    assert.deepEqual(result.cut, [], `${size}: everything that should print does`);
    assert.equal(await count('#bdd-pipeline a'), 1, `${size}: the bdd-pipeline panel prints its one link`);
    assert.equal(result.gone, 0, `${size}: no bullet, polaroid, receipt or class frame on the portfolio`);
    assert.equal(result.costing, 1, `${size}: the Margarita costing capture prints once`);
    assert.equal(result.costingWhole, true, `${size}: the costing capture prints whole, uncropped and without the tilt`);
    assert.deepEqual(result.badgesLast, [], `${size}: each badge prints at the end of its panel`);
    assert.deepEqual(await evaluate(`${JSON.stringify(PAGE_BUTTON_PANELS)}.map((id) => document.querySelector('#' + id + ' .to-page a').textContent)`),
      PAGE_BUTTON_PANELS.map((id) => panel(id).page.label.es), `${size}: the eleven page buttons print with their labels`);
    assert.equal(result.rowsGreen, true, `${size}: the printed case is the finished one, every row green`);
    assert.equal(result.callouts, 0, `${size}: the FAU photo prints with no callout`);
    assert.equal(result.terminal, false, `${size}: nothing printed in the bdd-pipeline panel names a terminal`);
    assert.deepEqual(result.badges, ['tareas-hogar', 'menu', 'disparate', 'germinator'].map((id) => [id, `${panel(id).scenarios}${UI.badge.scenarios.es}${UI.badge.verified.es}`, 'none', 'none', 'rgb(17, 17, 17)'].join(' | ')), `${size}: each badge prints its count and two lines in dark ink, with no box or shadow`);
    await send('Emulation.setEmulatedMedia', { media: '' });
  }
  assert.deepEqual(entries[0], entries[1], 'the result is the same from a desktop and a phone window');
  const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  const pdf = Buffer.from(data, 'base64').toString('latin1');
  const pages = pdf.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  assert.equal(pages, 21, 'the portfolio prints 21 pages');
  const sizes = new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(([, width, height]) => `${Math.round(width)}x${Math.round(height)}`));
  assert.deepEqual([...sizes], ['595x842'], 'pages are not A4 portrait');
  // Printing is not the distributed CV: the download link is.
  assert.equal(await evaluate(`document.querySelector('[data-role="cv-download"]').getAttribute('href')`), CV_ADDRESS.es);

  // Step 4b: the kiosk photo above its copy, whole, 120mm wide, with no fade and no ground, over no text. The sheet is 703px wide between its margins.
  for (const language of ['es', 'en']) {
    await openIn(language);
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    for (const size of ['703x1000', '1440x900']) {
      await viewport(size);
      await settle();
      const kiosk = await evaluate(`(() => { const section = document.getElementById('turnero'); const photo = section.querySelector('.work-photo img'); const box = photo.getBoundingClientRect(); const style = getComputedStyle(photo);
        const around = []; for (let node = photo.parentElement; node; node = node.parentElement) around.push(node);
        const texts = []; const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); for (const line of range.getClientRects()) if (line.width > 1) texts.push([walker.currentNode.textContent, line]); }
        const label = section.querySelector('.eyebrow').getBoundingClientRect();
        return { width: Math.round(box.width / 96 * 25.4), shape: Math.abs(box.width / box.height - ${KIOSK_FILE[0] / KIOSK_FILE[1]}) < .005, fade: style.maskImage,
          grounds: around.map((node) => getComputedStyle(node).backgroundImage).concat(['::before', '::after'].map((piece) => { const own = getComputedStyle(photo.parentElement, piece); return own.display === 'none' || own.content === 'none' ? 'none' : own.backgroundImage; })).filter((image) => image !== 'none'),
          cut: around.filter((node) => getComputedStyle(node).overflow !== 'visible').some((node) => { const own = node.getBoundingClientRect(); return own.left > box.left + 1 || own.top > box.top + 1 || own.right < box.right - 1 || own.bottom < box.bottom - 1; }),
          covered: texts.filter(([, line]) => Math.min(line.right, box.right) - Math.max(line.left, box.left) > 1 && Math.min(line.bottom, box.bottom) - Math.max(line.top, box.top) > 1).map(([text]) => text),
          above: box.bottom <= label.top && label.height > 0 }; })()`);
      assert.deepEqual(kiosk, { width: 120, shape: true, fade: 'none', grounds: [], cut: false, covered: [], above: true }, `${size} ${language}: the printed kiosk photo`);
    }
    await send('Emulation.setEmulatedMedia', { media: '' });
  }
});

flow('Flow 10 — Contact, facts and links', async () => {
  await open({ fresh: true });
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    const contact = await evaluate(`(() => { const section = document.querySelector('#contacto');
      return { lead: section.querySelector('.lead').textContent, mail: section.querySelector('[data-role="contact-email"]').getAttribute('href'),
        location: section.querySelector('.location').textContent, github: [...section.querySelectorAll('a[href*="github"]')].map((link) => link.getAttribute('href')),
        cv: ['href', 'download'].map((name) => section.querySelector('[data-role="contact-cv"]').getAttribute(name)) }; })()`);
    assert.deepEqual(contact, { lead: panel('contacto').lead[language], mail: `mailto:${PROFILE.email}`, location: panel('contacto').location[language], github: [PROFILE.github], cv: [CV_ADDRESS[language], 'Ramon-Ligorria-CV.pdf'] });
    assert.equal(hasForbiddenText(await evaluate('document.documentElement.outerHTML')), false, `forbidden fact in ${language}`);
    assert.doesNotMatch(await evaluate('document.body.innerText'), /\bPHP\b|Clojure|27[- ](celdas|cell)|licenciado/i);
    const links = await evaluate(`[...document.querySelectorAll('a[href^="http"]')].map((link) => [link.getAttribute('href'), link.target, link.rel])`);
    assert.deepEqual(links.map(([href]) => href), PUBLIC_LINKS);
    // Independent of the data: six in all, no class playlist (the Centro de Estudiantes page links them, R58), and neither the bdd-pipeline nor the Tareas Hogar repository (their project pages link them, the panels do not).
    assert.equal(links.length, 6, `${language}: six links leave the site`);
    assert.ok(!links.some(([href]) => /youtube\.com|youtu\.be/.test(href)), `${language}: no playlist on the portfolio`);
    assert.ok(!links.some(([href]) => /bdd-pipeline|tareas-hogar/.test(href)), `${language}: no link to the bdd-pipeline or Tareas Hogar repository on the portfolio`);
    for (const id of ['bdd-pipeline', 'tareas-hogar']) assert.ok(!(await evaluate(`document.querySelector('#${id}').innerHTML`)).includes('github.com'), `${language}: the ${id} panel names no repository`);
    for (const [href, target, rel] of links) assert.ok(target === '_blank' && /\bnoopener\b/.test(rel), href);
  }
  await clickOn('[data-role="language-toggle"]');
  const channels = await evaluate(`(() => { const section = document.querySelector('#contacto');
    return { mail: section.querySelector('[data-role="contact-email"]').textContent, github: section.querySelector('[data-role="contact-github"]').textContent }; })()`);
  assert.equal(channels.mail.includes(PROFILE.email), true);
  assert.equal(PROFILE.email, 'contacto@reimon.dev');
  assert.ok(channels.github.includes('github.com/reimonlp'));
  // Each outside link opens a new tab that cannot reach back to the portfolio.
  // Only tabs: a site may start a service worker, and the browser would announce it as one more target.
  await send('Target.setDiscoverTargets', { discover: true, filter: [{ type: 'page' }] });
  for (let index = 0; index < PUBLIC_LINKS.length; index++) {
    await evaluate(`document.querySelectorAll('a[href^="http"]')[${index}].scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await sleep(150);
    const created = once('Target.targetCreated');
    // The point of the link a mouse can actually reach: a render sits over part of the fan controller's link.
    const point = await evaluate(`(() => { const link = document.querySelector('a[href="${PUBLIC_LINKS[index]}"]'); const box = link.getBoundingClientRect();
      for (let row = 1; row < 8; row++) for (let column = 1; column < 12; column++) {
        const x = box.x + box.width * column / 12; const y = box.y + box.height * row / 8;
        if (link.contains(document.elementFromPoint(x, y))) return { x, y };
      }
      return null; })()`);
    assert.ok(point, `${PUBLIC_LINKS[index]} can be reached with the mouse`);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
    const { targetInfo } = await Promise.race([created, sleep(8000).then(() => assert.fail(`${PUBLIC_LINKS[index]} opened no tab`))]);
    // Closed before it is judged: a tab left open covers the site's, whose next page would never be drawn.
    await send('Target.closeTarget', { targetId: targetInfo.targetId });
    assert.equal(targetInfo.type, 'page', PUBLIC_LINKS[index]);
    assert.equal(targetInfo.canAccessOpener, false, `${PUBLIC_LINKS[index]} can reach back to the portfolio`);
  }
  await send('Target.setDiscoverTargets', { discover: false });
  // The detail links lead inside the site, in the same tab.
  assert.deepEqual(await evaluate(`['#bdd-pipeline', '#germinator', '#tareas-hogar', '#menu', '#disparate', '#turnero', '#reibot', '#curso-inicial', '#cinema', '#pyzza', '#centro-estudiantes'].map((id) => { const link = document.querySelector(id + ' .to-page a'); return [link.getAttribute('href'), link.hasAttribute('target')]; })`),
    [['bdd-pipeline/', false], ['germinator/', false], ['tareas-hogar/', false], ['menu/', false], ['disparate/', false], ['turnero/', false], ['reibot/', false], ['curso-inicial/', false], ['cinema/', false], ['pyzza/', false], ['centro-estudiantes/', false]]);
  assert.equal(panel('contacto').lead.es, '25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.');
});

flow('Flow 11 — Static delivery', async () => {
  for (const file of ['', 'es/', 'en/'].flatMap((folder) => [`${folder}index.html`, `${folder}bdd-pipeline/index.html`]).concat(['src/main.mjs', 'src/project.mjs', 'src/pages/bdd-pipeline.mjs', 'src/ui/project.css', 'src/ui/styles.css', 'assets/site/turnero-kiosk.webp', 'assets/site/turnero-kiosk-1000.webp', 'assets/fonts/space-700.woff2'])) {
    assert.ok(existsSync(join(DIST, file)), `dist/${file} missing`);
  }
  // The kiosk's former photo is not served any more, nor the Turnero's captures of its monitor and its desk (R51), nor the captures and the photo of Pyzza!'s former page (R55).
  const FORMER_PYZZA = ['recetas', 'preparaciones', 'ingredientes'].flatMap((name) => ['', '-640', '-1200'].map((copy) => `pyzza-${name}${copy}.webp`)).concat('pyzza-pizza-420.webp');
  for (const file of ['pyzza-margarita.webp', 'pyzza-ingredientes-lista.webp', 'pyzza-ingredientes-lista-560.webp']) assert.equal((await fetch(`${ORIGIN}/assets/site/${file}`)).status, 200, `${file} is served`);
  const FORMER_TURNERO = ['ced', 'ced-720', 'monitor', 'monitor-640', 'puesto', 'puesto-640'].map((name) => `turnero-${name}.webp`);
  for (const file of [...FORMER_TURNERO, ...FORMER_PYZZA]) assert.equal((await fetch(`${ORIGIN}/assets/site/${file}`)).status, 404, `${file} left the site`);
  assert.equal(readFileSync(join(DIST, 'CNAME'), 'utf8').trim(), BUILD.cname);
  assert.ok(!existsSync(join(DIST, 'server.mjs')));
  // The project pages and no other, in each language and at the address with no language: besides them, the code and the assets.
  const PROJECTS = ['bdd-pipeline', 'centro-estudiantes', 'cinema', 'curso-inicial', 'disparate', 'germinator', 'menu', 'pyzza', 'reibot', 'tareas-hogar', 'turnero'];
  const foldersOf = (folder) => readdirSync(join(DIST, folder), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  assert.deepEqual(foldersOf(''), [...PROJECTS, 'assets', 'en', 'es', 'src'].sort());
  for (const language of ['es', 'en']) assert.deepEqual(foldersOf(language), PROJECTS, `the pages in ${language}`);
  for (const folder of ['', 'es', 'en']) assert.deepEqual(readdirSync(join(DIST, folder, 'bdd-pipeline')), ['index.html']);
  for (const file of CV_FILES) assert.ok(readFileSync(join(DIST, file)).equals(readFileSync(file)), `dist/${file} differs from the source`);
  // Opened here, so the flow also checks something when it runs alone.
  await open({ fresh: true });
  await evaluate('document.fonts.ready.then(() => true)');
  assert.deepEqual(foreignRequests(), [], 'the page fetched something outside the site');
  const fonts = await evaluate(`[...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '')))].sort()`);
  assert.deepEqual(fonts, ['Inter', 'JetBrains Mono', 'Playfair Display', 'Space Grotesk']);
  // Step 2: the three files of disparate/ (R64), the three of tareas-hogar/ (R50), the one of pyzza/ (R55), the one of curso-inicial/ (R53) and the one of turnero/ (R51) are served, and asked for on their page alone, in either language.
  const OWN = { disparate: ['dm-sans.woff2', 'playfair-italic.woff2', 'playfair.woff2'], 'tareas-hogar': ['atkinson-400.woff2', 'atkinson-600.woff2', 'atkinson-700.woff2'], pyzza: ['archivo.woff2'], 'curso-inicial': ['saira.woff2'], turnero: ['overpass.woff2'] };
  const owned = Object.values(OWN).flat();
  for (const file of owned) assert.ok(existsSync(join(DIST, 'assets/fonts', file)), `dist/assets/fonts/${file} missing`);
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  try {
    for (const language of ['es', 'en']) for (const id of [null, ...PROJECTS]) {
      const from = requests.length;
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/${language}/${id ? `${id}/` : ''}` });
      await loaded;
      await settle();
      if (!id) for (const home of Object.keys(OWN)) await scrollToPanel(panelAt(home));
      const asked = [...new Set(requests.slice(from).map((url) => url.split(/[?#]/)[0].split('/').pop()).filter((file) => owned.includes(file)))].sort();
      assert.deepEqual(asked, OWN[id] ?? [], `/${language}/${id ?? ''}: the typefaces of one page`);
    }
  } finally {
    await send('Network.setCacheDisabled', { cacheDisabled: false });
  }
});

// The lines of `selector` that the foot of the window cuts through their letters. The box of a line is taller than what
// is drawn in it, so the letters are measured from its baseline.
const cutAtTheFoot = (selector) => `(() => { const found = []; const pen = document.createElement('canvas').getContext('2d'); const walker = document.createTreeWalker(document.querySelector('${selector}'), NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) { const text = walker.currentNode; const own = getComputedStyle(text.parentElement); if (!text.textContent.trim() || text.parentElement.closest('.sr-only')) continue;
    pen.font = own.fontWeight + ' ' + own.fontSize + ' ' + own.fontFamily;
    const range = document.createRange(); range.selectNodeContents(text); const ink = pen.measureText(text.textContent);
    for (const line of range.getClientRects()) { const baseline = line.top + ink.fontBoundingBoxAscent; if (baseline - ink.actualBoundingBoxAscent < innerHeight && baseline + ink.actualBoundingBoxDescent > innerHeight) found.push(text.textContent.trim().slice(0, 30)); } }
  return found; })()`;

flow('Flow 12 — Title, link preview and favicon', async () => {
  const site = `https://${BUILD.cname}`;
  // Read from the files as served, as a crawler does: no script runs.
  const headOf = async (address) => {
    const html = await (await fetch(`${ORIGIN}/${address}`)).text();
    return evaluate(`(() => { const head = new DOMParser().parseFromString(${JSON.stringify(html)}, 'text/html'); const meta = (selector) => head.querySelector(selector)?.getAttribute('content');
      const link = (selector) => head.querySelector(selector)?.getAttribute('href');
      return { lang: head.documentElement.lang, title: head.title, description: meta('meta[name="description"]'), image: meta('meta[property="og:image"]'), card: meta('meta[name="twitter:card"]'),
        url: meta('meta[property="og:url"]'), canonical: link('link[rel="canonical"]'), languages: Object.fromEntries([...head.querySelectorAll('link[rel="alternate"][hreflang]')].map((node) => [node.hreflang, node.getAttribute('href')])),
        icon: link('link[rel="icon"]'), touch: link('link[rel="apple-touch-icon"]') }; })()`);
  };
  await open({ fresh: true });
  const images = new Set();
  for (const id of [null, ...PAGES.map((item) => item.id)]) {
    const path = id ? `${id}/` : '';
    const languages = { es: `${site}/es/${path}`, en: `${site}/en/${path}`, 'x-default': `${site}/es/${path}` };
    for (const language of ['es', 'en']) {
      const head = await headOf(`${language}/${path}`);
      const at = `/${language}/${path}`;
      assert.deepEqual([head.lang, head.title, head.description], [language, id ? projectPage(id).documentTitle[language] : UI.title[language], id ? projectPage(id).description[language] : UI.description[language]], at);
      assert.deepEqual([head.canonical, head.url, head.languages, head.card], [languages[language], languages[language], languages, 'summary_large_image'], `${at}: its own address and the other language's`);
      assert.ok(head.image.startsWith(`${site}/`));
      images.add(head.image);
      const base = `${ORIGIN}${at}`;
      for (const [url, type] of [[head.image.replace(site, ORIGIN), 'image/jpeg'], [new URL(head.icon, base).href, 'image/svg+xml'], ...(head.touch ? [[new URL(head.touch, base).href, 'image/png']] : [])]) {
        const response = await fetch(url);
        assert.equal(response.status, 200, url);
        assert.equal(response.headers.get('content-type'), type, url);
      }
    }
    // The address with no language is not a page of its own: it names the Spanish one and carries its card.
    const bare = await headOf(path);
    assert.deepEqual([bare.canonical, bare.title], [languages.es, id ? projectPage(id).documentTitle.es : UI.title.es], `/${path}`);
    assert.ok(images.has(bare.image), `/${path}: the card of the Spanish page`);
  }
  assert.equal(images.size, 2 * (PAGES.length + 1), 'one share image per page and language');

  // Steps 2b to 2g: the portfolio's two pictures show the hero as it is now, whole, and the two of Turnero's, Mate, Tinta y Disparate's, Tareas Hogar's, Pyzza!'s and Curso Inicial's page their first screen, with no language
  // button: the site drawn at their size and the picture show the same, and where the button stands the picture is the site without it.
  for (const [language, file, path] of [['es', 'og-image.jpg'], ['en', 'og/en/portfolio.jpg'], ['es', 'og/turnero.jpg', 'turnero/'], ['en', 'og/en/turnero.jpg', 'turnero/'], ['es', 'og/disparate.jpg', 'disparate/'], ['en', 'og/en/disparate.jpg', 'disparate/'], ['es', 'og/tareas-hogar.jpg', 'tareas-hogar/'], ['en', 'og/en/tareas-hogar.jpg', 'tareas-hogar/'], ['es', 'og/pyzza.jpg', 'pyzza/'], ['en', 'og/en/pyzza.jpg', 'pyzza/'], ['es', 'og/curso-inicial.jpg', 'curso-inicial/'], ['en', 'og/en/curso-inicial.jpg', 'curso-inicial/']]) {
    if (path) await projectPageAt(path)(language, { size: '1200x630' });
    else await openIn(language, '', '1200x630');
    await evaluate('document.activeElement.blur()');
    await sleep(500);
    // Step 2g: no line of Curso Inicial's copy has its letters on both sides of the foot of the picture.
    if (path === 'curso-inicial/') assert.deepEqual(await evaluate(cutAtTheFoot('.ci-copy')), [], `${file}: no text of the copy is cut`);
    const capture = async () => (await send('Page.captureScreenshot', { format: 'png' })).data;
    const withButton = await capture();
    const toggle = await evaluate(`(() => { const { x, y, width, height } = document.querySelector('[data-role="language-toggle"]').getBoundingClientRect(); return [x, y, width, height].map(Math.round); })()`);
    await evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>.corner-controls, .topbar > *, .progress { visibility: hidden !important; }</style>')`);
    await sleep(100);
    const without = await capture();
    const compared = await evaluate(`(async () => {
      const pixels = async (url) => { const image = await createImageBitmap(await (await fetch(url)).blob()); const context = new OffscreenCanvas(image.width, image.height).getContext('2d'); context.drawImage(image, 0, 0); return context.getImageData(0, 0, image.width, image.height); };
      const [kept, bare, buttoned] = [await pixels('/assets/${file}'), await pixels('data:image/png;base64,${without}'), await pixels('data:image/png;base64,${withButton}')];
      const apart = (one, other, at) => Math.max(...[0, 1, 2].map((channel) => Math.abs(one.data[at + channel] - other.data[at + channel])));
      // Squares of 8 pixels, each as one colour: what the JPEG loses and how a browser smooths its letters average out, a
      // word that changed does not.
      const side = 8; let changed = 0;
      for (let top = 0; top + side <= bare.height; top += side) for (let left = 0; left + side <= bare.width; left += side) {
        const sum = [0, 0, 0];
        for (let y = top; y < top + side; y++) for (let x = left; x < left + side; x++) for (let channel = 0; channel < 3; channel++) sum[channel] += bare.data[4 * (y * bare.width + x) + channel] - kept.data[4 * (y * kept.width + x) + channel];
        if (Math.max(...sum.map(Math.abs)) > 64 * side * side) changed++;
      }
      const [x0, y0, width, height] = ${JSON.stringify(toggle)}; let toBare = 0; let toButtoned = 0;
      for (let y = y0; y < y0 + height; y++) for (let x = x0; x < x0 + width; x++) { const at = 4 * (y * kept.width + x); toBare += apart(kept, bare, at); toButtoned += apart(kept, buttoned, at); }
      return { size: [kept.width, kept.height], changed, button: toBare >= toButtoned };
    })()`);
    assert.deepEqual(compared.size, [1200, 630], file);
    // Two squares of leeway for another machine's smoothing: an old fact changes five or more, an old hero hundreds.
    assert.ok(compared.changed <= 2, `${file} is not the site of today: ${compared.changed} squares of it differ (npm run og takes it again)`);
    assert.equal(compared.button, false, `${file} shows the language button`);
  }
});

// The mark on the capture of a panel in view (R17). On the screen as it is: whether its circle is whole, with nothing over it, and the texts of the
// panel it touches. With its figure set straight, where a frame's corner is the corner of its box: whether it hangs on the bottom left one and
// whether it takes under 2 % of the capture.
const ENLARGE_MARK = `((panel) => {
  const [mark, ...others] = panel.querySelectorAll('.enlarge'); const button = mark.closest('[data-role="zoom"]'); const holder = button.closest('.droid, .browser, .screen');
  const boxes = () => [mark, holder, button.querySelector('img')].map((node) => node.getBoundingClientRect());
  const [{ left, top, right, bottom, width, height }] = boxes(); const [x, y] = [left + width / 2, top + height / 2];
  const points = [0, 1, 2, 3, 4, 5, 6, 7].map((step) => step * Math.PI / 4).map((turn) => [x + .45 * width * Math.cos(turn), y + .45 * height * Math.sin(turn)]).concat([[x, y]]);
  const touches = (line) => Math.hypot(Math.max(line.left - x, 0, x - line.right) / width, Math.max(line.top - y, 0, y - line.bottom) / height) < .5;
  const texts = []; const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { textContent, parentElement } = walker.currentNode; const range = document.createRange(); range.selectNodeContents(walker.currentNode);
    if (textContent.trim() && !parentElement.closest('[aria-hidden="true"]') && ${SEEN}(parentElement) && [...range.getClientRects()].some(touches)) texts.push(textContent.trim());
  }
  const whole = points.every(([a, b]) => mark.contains(document.elementFromPoint(a, b))) && left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight;
  holder.style.transform = 'none'; const [circle, frame, capture] = boxes(); holder.style.transform = '';
  const shared = (from, to) => Math.max(0, Math.min(circle[to], capture[to]) - Math.max(circle[from], capture[from]));
  return { others: others.length, whole, texts, circle: getComputedStyle(mark).borderRadius === '50%' && Math.abs(circle.width - circle.height) < 1,
    onCorner: circle.left < frame.left && circle.right > frame.left && circle.top < frame.bottom && circle.bottom > frame.bottom,
    little: shared('left', 'right') * shared('top', 'bottom') < .02 * capture.width * capture.height };
})`;

flow('Flow 13 — Screenshot viewer', async () => {
  // Read once the zoom's transition is over: on a loaded machine a fixed wait can land in the middle of it.
  const viewer = () => evaluate(`(async () => { const dialog = document.querySelector('[data-role="viewer"]'); const image = dialog?.querySelector('.viewer-image');
    await Promise.allSettled((image?.getAnimations() ?? []).map((animation) => animation.finished));
    const matrix = image ? new DOMMatrix(getComputedStyle(image).transform) : null;
    const box = image?.getBoundingClientRect(); const stage = dialog?.querySelector('[data-role="viewer-stage"]').getBoundingClientRect();
    return { open: Boolean(dialog?.open), src: image?.getAttribute('src'), natural: image?.naturalWidth, scale: matrix?.a ?? 1, x: matrix?.e ?? 0, y: matrix?.f ?? 0,
      // On each axis a screenshot larger than the screen covers it, and a smaller one stays centred.
      covers: box && stage ? [['left', 'right', 'width'], ['top', 'bottom', 'height']].every(([from, to, side]) => (box[side] > stage[side] + 1
        ? box[from] <= stage[from] + 1 && box[to] >= stage[to] - 1 : Math.abs(box[from] + box[side] / 2 - (stage[from] + stage[side] / 2)) < 2)) : null,
      centred: box && stage ? Math.abs(box.left + box.width / 2 - (stage.left + stage.width / 2)) < 2 && Math.abs(box.top + box.height / 2 - (stage.top + stage.height / 2)) < 2 : null,
      fits: box && stage ? box.width <= stage.width + 1 && box.height <= stage.height + 1 : null,
      title: dialog?.querySelector('.viewer-title').textContent, hint: dialog?.querySelector('.viewer-hint').textContent,
      buttons: [...(dialog?.querySelectorAll('.viewer-btn') ?? [])].map((button) => button.textContent + '|' + button.getAttribute('aria-label')),
      focus: document.activeElement?.dataset.role ?? document.activeElement?.tagName }; })()`);
  const stage = () => evaluate(`(() => { const box = document.querySelector('[data-role="viewer-stage"]').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  const drag = async (from, to) => {
    await mouse('mousePressed', from.x, from.y);
    for (const step of [0.25, 0.5, 0.75, 1]) await mouse('mouseMoved', from.x + (to.x - from.x) * step, from.y + (to.y - from.y) * step, { buttons: 1 });
    await mouse('mouseReleased', to.x, to.y);
    await sleep(120);
  };
  const shot = '#tareas-hogar [data-role="zoom"]';
  const full = onSite(panel('tareas-hogar').shots[0].src);

  await open({ fresh: true, hash: '#tareas-hogar' });
  await clickOn(shot);
  await sleep(250);
  let state = await viewer();
  assert.equal(state.open, true, 'a click on a screenshot opens the viewer');
  assert.equal(state.src, full, 'the viewer shows the full file');
  assert.ok(state.natural > 1000, 'the full file is the large one');
  assert.equal(state.fits, true, 'the screenshot is fitted to the screen');
  assert.equal(state.title, 'Pendientes · sin culpa');
  assert.equal(state.hint, 'Rueda, pellizco o doble toque para acercar · arrastrá para moverte');
  assert.deepEqual(state.buttons, ['−|Alejar', '+|Acercar', '×|Cerrar']);
  assert.equal(state.focus, 'viewer-close');

  // Step 2: wheel, drag, arrows, 0, the buttons, the double click.
  const centre = await stage();
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: centre.x, y: centre.y - 150, deltaX: 0, deltaY: -400 });
  await sleep(200);
  state = await viewer();
  assert.ok(state.scale > 1.5, `the wheel zooms in (${state.scale})`);
  const first = state;
  await drag(centre, { x: centre.x, y: centre.y - 120 });
  assert.ok((await viewer()).y < first.y, 'dragging moves the screenshot');
  for (const to of [{ x: centre.x - 3000, y: centre.y - 3000 }, { x: centre.x + 6000, y: centre.y + 6000 }]) {
    await drag({ x: centre.x, y: centre.y }, to);
    assert.equal((await viewer()).covers, true, 'however far you drag, the screenshot keeps covering the screen');
  }
  const afterDrag = await viewer();
  const moved = [];
  for (const arrow of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
    await press(arrow);
    await sleep(300);
    const now = await viewer();
    moved.push(now.x !== afterDrag.x || now.y !== afterDrag.y);
    assert.equal(now.covers, true, `${arrow} keeps it covering the screen`);
  }
  assert.ok(moved.some(Boolean), 'the arrow keys move a zoomed screenshot');
  await press('Zero');
  await sleep(300);
  state = await viewer();
  assert.equal(state.scale, 1, '0 fits it back');
  assert.equal(state.centred, true, 'a fitted screenshot is centred');
  await press('ArrowLeft');
  await sleep(300);
  assert.equal((await viewer()).centred, true, 'a fitted screenshot does not move with the arrow keys');
  await clickOn('[data-role="viewer-zoom-in"]');
  await sleep(300);
  state = await viewer();
  assert.ok(state.scale > 1, 'the + button zooms in');
  await clickOn('[data-role="viewer-zoom-out"]');
  await sleep(300);
  assert.equal((await viewer()).scale, 1, 'the − button zooms out');
  const double = async () => { for (const clickCount of [1, 2]) await mouse('mousePressed', centre.x, centre.y, { clickCount }), await mouse('mouseReleased', centre.x, centre.y, { clickCount }); await sleep(350); };
  await double();
  assert.equal((await viewer()).scale, 2.5, 'a double click zooms in');
  await sleep(400);
  await double();
  assert.equal((await viewer()).scale, 1, 'a second double click fits it back');

  // Step 3: the limits.
  for (let index = 0; index < 12; index++) await clickOn('[data-role="viewer-zoom-in"]');
  await sleep(300);
  assert.equal((await viewer()).scale, 4, 'the zoom stops growing at 4x');
  for (let index = 0; index < 12; index++) await clickOn('[data-role="viewer-zoom-out"]');
  await sleep(300);
  assert.equal((await viewer()).scale, 1, 'the zoom stops at the fitted size');

  // Step 4: Escape, Enter, +, ×.
  await press('Escape');
  await sleep(150);
  state = await viewer();
  assert.equal(state.open, false, 'Escape closes the viewer');
  assert.equal(await page.focused(), 'zoom', 'focus returns to the screenshot');
  await press('Enter');
  await sleep(250);
  assert.equal((await viewer()).open, true, 'Enter opens the viewer');
  await press('Plus');
  await sleep(250);
  assert.ok((await viewer()).scale > 1, 'the + key zooms in');
  await clickOn('[data-role="viewer-close"]');
  await sleep(150);
  assert.equal((await viewer()).open, false, 'the × button closes the viewer');

  // Step 5: a screenshot with no caption shows its description; then English.
  await scrollToPanel(panelAt('cinema'));
  await clickOn('#cinema .screen [data-role="zoom"]');
  await sleep(250);
  state = await viewer();
  assert.equal(state.title, panel('cinema').app.alt.es, 'the Cinema CEFI results show their description');
  assert.equal(state.src, onSite(panel('cinema').app.src));
  await press('Escape');
  await sleep(150);
  await clickOn('[data-role="language-toggle"]');
  await scrollToPanel(panelAt('tareas-hogar'));
  await clickOn(shot);
  await sleep(250);
  state = await viewer();
  assert.equal(state.title, panel('tareas-hogar').shots[0].caption.en);
  assert.equal(state.hint, UI.viewer.hint.en);
  assert.deepEqual(state.buttons, ['−|Zoom out', '+|Zoom in', '×|Close']);
  await press('Escape');
  await clickOn('[data-role="language-toggle"]');

  // Step 7: which pictures open the viewer: the six app captures, one per panel (R58).
  const openers = await evaluate(`[...document.querySelectorAll('[data-role="zoom"]')].filter((button) => button.getClientRects().length).map((button) => button.closest('section').id)`);
  assert.equal(await count('[data-role="zoom"]'), 6, 'the page has six screenshot buttons');
  assert.deepEqual(openers, ['tareas-hogar', 'menu', 'germinator', 'cinema', 'curso-inicial', 'pyzza'], 'one capture per panel, six in all');
  assert.equal(await count('.work-photo [data-role="zoom"], .poster-photo [data-role="zoom"], .bench-photo [data-role="zoom"], .rb-frame [data-role="zoom"], .mtd-desk [data-role="zoom"], .seal [data-role="zoom"], .board [data-role="zoom"], #formacion [data-role="zoom"], #hero [data-role="zoom"]'), 0);
  assert.equal(await evaluate(`[...document.querySelectorAll('.work-photo img, .poster-photo img, .bench-photo img, .rb-frame img, .mtd-desk img, .seal, .board, .avatar, #formacion img, #hero img')].filter((image) => image.closest('[data-role="zoom"]')).length`), 0, 'photos, the Mate capture, logos, the board render and the figure do not open');

  // Step 6: on a phone, a pinch zooms, a tap beside a zoomed screenshot keeps it open, a double tap fits it, a tap beside closes it.
  await open({ fresh: true, size: '390x844', hash: '#germinator' });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await clickOn('#germinator .hero-phone [data-role="zoom"]');
  await sleep(250);
  state = await viewer();
  assert.equal(state.src, onSite(panel('germinator').shots[0].src), 'the tapped phone opens');
  const middle = await stage();
  const touch = (type, spread) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : touchPoints([middle.x - spread, middle.y], [middle.x + spread, middle.y]) });
  await touch('touchStart', 40);
  for (const spread of [60, 90, 120]) await touch('touchMove', spread);
  await touch('touchEnd', 120);
  await sleep(200);
  assert.ok((await viewer()).scale > 2, 'a pinch zooms in');
  await tap(8, middle.y);
  await sleep(600);
  assert.equal((await viewer()).open, true, 'a tap beside a zoomed screenshot does not close the viewer');
  await tap(middle.x, middle.y);
  await tap(middle.x, middle.y);
  await sleep(500);
  assert.equal((await viewer()).scale, 1, 'a double tap fits it back');
  await sleep(400);
  await tap(8, middle.y);
  await sleep(600);
  assert.equal((await viewer()).open, false, 'a tap beside the screenshot closes the viewer');
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });

  // Step 8: the mark that says a capture enlarges, on the corner of the six and nowhere else.
  for (const language of ['es', 'en']) {
    await openIn(language);
    for (const size of ['1440x900', '820x1180', '390x844', '360x640']) {
      await viewport(size);
      await settle();
      for (const id of openers) {
        await scrollToPanel(panelAt(id));
        assert.deepEqual(await evaluate(`${ENLARGE_MARK}(document.getElementById('${id}'))`), { others: 0, circle: true, onCorner: true, whole: true, texts: [], little: true }, `${size} ${language}: the mark of ${id}`);
      }
      assert.equal(await count('.enlarge'), openers.length, `${size} ${language}: only the six captures carry it`);
    }
  }
  // Pointed at, or reached with Tab, the circle takes the accent of the panel, which fills the button to its page.
  const painted = async (selector) => { await evaluate('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))'); return evaluate(`getComputedStyle(document.querySelector('${selector}')).backgroundColor`); };
  await openIn('es');
  for (const id of openers) {
    await scrollToPanel(panelAt(id));
    const accent = await painted(`#${id} .to-page a`);
    const point = await evaluate(`(() => { const { x, y, width, height } = document.querySelector('#${id} [data-role="zoom"]').getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
    const rest = await painted(`#${id} .enlarge`);
    await mouse('mouseMoved', point.x, point.y, { button: 'none' });
    assert.notEqual(rest, accent, `${id}: the mark at rest`);
    assert.equal(await painted(`#${id} .enlarge`), accent, `${id}: the mark of the capture pointed at`);
    await mouse('mouseMoved', 1, 1, { button: 'none' });
    assert.equal(await painted(`#${id} .enlarge`), rest, `${id}: the mark once the pointer leaves`);
    await evaluate(`(() => { const stops = [...document.querySelectorAll('a[href], button')].filter((stop) => stop.getClientRects().length); stops[stops.indexOf(document.querySelector('#${id} [data-role="zoom"]')) - 1].focus({ preventScroll: true }); })()`);
    await press('Tab');
    assert.equal(await evaluate(`document.activeElement === document.querySelector('#${id} [data-role="zoom"]')`), true, `${id}: Tab reaches the capture`);
    assert.equal(await painted(`#${id} .enlarge`), accent, `${id}: the mark of the capture reached with Tab`);
    await scrollToPanel(panelAt(id));
    await clickOn(`#${id} .enlarge`);
    await sleep(250);
    const { open: opened, alt } = await viewerNow();
    assert.deepEqual([opened, alt], [true, (panel(id).app ?? panel(id).shots[0]).alt.es], `${id}: a click on the mark opens its capture`);
    await press('Escape');
    await sleep(150);
    assert.equal(await roleOf(`#${id} .enlarge`), 'ignored', `${id}: the mark is not read`);
  }
  assert.deepEqual((await readerTree()).filter(({ role, name }) => role === 'button' && name.startsWith(UI.viewer.open.es)).map(({ name }) => name),
    openers.map((id) => `${UI.viewer.open.es}: ${(panel(id).app ?? panel(id).shots[0]).alt.es}`), 'each button keeps its name');
  for (const { id } of PAGES) {
    await open({ path: `${id}/` });
    assert.equal(await count('.enlarge, [data-role="zoom"]'), 0, `${id}/: its captures do not enlarge and do not say so`);
  }
}, { seconds: 40 });

flow('Flow 14 — Germinator captures', async () => {
  const [capture] = panel('germinator').shots;
  const onScreen = `[...document.querySelectorAll('#germinator [data-role="zoom"]')].map((control) => { const box = control.getBoundingClientRect();
    return [${SEEN}(control) && box.left >= 0 && box.right <= innerWidth, control.closest('.droid') !== null, control.querySelector('img').getAttribute('src')]; })`;
  // Step 1: one phone capture, the live climate, beside the three spec rows, at every size of Flow 7 and on the landscape phone.
  await open({ fresh: true });
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('germinator'));
    assert.deepEqual(await evaluate(onScreen), [[true, true, onSite(capture.src)]], `one capture in the Android phone at ${size}`);
    assert.deepEqual(await seenAll('#germinator .specs > div'), [true, true, true], `the three spec rows at ${size}`);
  }

  // Step 2, with and without reduced motion: nothing alternates, fades or pauses; no carousel, no set indicator.
  const motion = `(() => { const phone = document.querySelector('#germinator .hero-phone'); const style = getComputedStyle(phone);
    return JSON.stringify({ phone: [style.opacity, style.visibility, style.display, phone.querySelector('img').getAttribute('src')],
      running: document.getAnimations().filter((animation) => animation.effect?.target?.closest?.('#germinator .hero-phone')).length,
      indicators: document.querySelectorAll('#germinator [role="tablist"], #germinator .dots, #germinator .indicator, #germinator [aria-roledescription], #germinator [aria-live]').length,
      captures: document.querySelectorAll('#germinator img').length }); })()`;
  for (const reduced of [false, true]) {
    await reduceMotion(reduced);
    await open({ fresh: true, size: '1440x900', hash: '#germinator', scripts: [CLOCK] });
    const before = await evaluate(motion);
    for (let second = 0; second < 30; second++) {
      await advance(1000);
      if (second === 12) {
        const box = await evaluate(`(() => { const { x, y, width, height } = document.querySelector('#germinator .hero-phone').getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
      }
      if (second === 14) await evaluate(`document.querySelector('#germinator [data-role="zoom"]').focus()`);
      if (second % 5 === 0) assert.equal(await evaluate(motion), before, `the capture does not alternate, fade or pause (second ${second}, reduced motion ${reduced})`);
    }
    assert.equal(await evaluate(motion), before);
    const parsed = JSON.parse(before);
    assert.equal(parsed.indicators, 0, 'there is no set indicator');
    assert.equal(parsed.running, 0, 'nothing plays on the capture');
    assert.deepEqual(parsed.phone, ['1', 'visible', 'grid', onSite(capture.src)]);
  }
  await reduceMotion(false);

  // Step 3: after the page button, Tab reaches the capture and Enter opens it.
  await open({ fresh: true, hash: '#germinator' });
  await sleep(300);
  await evaluate(`document.querySelector('#germinator .to-page a').focus()`);
  assert.equal(await evaluate(`document.activeElement.textContent`), panel('germinator').page.label.es);
  await press('Tab');
  assert.equal(await evaluate(`document.activeElement.querySelector('img')?.getAttribute('src')`), onSite(capture.src), 'Tab reaches the capture after the page button');
  await press('Enter');
  await sleep(250);
  assert.equal(await evaluate(`document.querySelector('[data-role="viewer"] .viewer-image').getAttribute('src')`), onSite(capture.src), 'Enter opens it');
  assert.equal(await evaluate(`document.querySelector('[data-role="viewer"]').open`), true);
  await press('Escape');
  await sleep(150);
});

const CASE_ORDER = ['analyst', 'spec-writer', 'gherkin-writer', 'approval', 'core', 'acceptance', 'ui', 'cleaner', 'architect', 'hardener', 'qa', 'done'];
const caseSnapshot = () => evaluate(`({ states: [...document.querySelectorAll('#bdd-pipeline [data-row]')].map((row) => [row.dataset.row, row.dataset.state]),
  say: document.querySelector('#bdd-pipeline .narration').textContent })`);
const finished = (snapshot) => snapshot.states.every(([, state]) => state === 'pass');

flow('Flow 15 — bdd-pipeline case', async () => {
  // Step 1: with the clock paused the case shows finished, every row green.
  await open({ fresh: true, scripts: [CLOCK] });
  await advance(0);
  let snapshot = await caseSnapshot();
  assert.deepEqual(snapshot.states.map(([row]) => row), CASE_ORDER, 'the rows, in order');
  assert.ok(finished(snapshot), 'before any time passes the case shows finished');
  await evaluate(`document.getElementById('bdd-pipeline').scrollIntoView({ behavior: 'instant' })`);
  await sleep(300);

  // Step 2 and 3: let the clock run with the panel fully on screen and read every frame.
  const colour = (state) => evaluate(`(() => { const row = document.querySelector('#bdd-pipeline [data-row="${CASE_ORDER[0]}"]'); const stateful = document.createElement('i');
    row.dataset.state = ${JSON.stringify(state)}; stateful.style.color = 'var(--s)'; row.append(stateful); const value = getComputedStyle(stateful).color; stateful.remove(); return value; })()`);
  const frames = [];
  let last = '';
  for (let elapsed = 0; elapsed < 150000; elapsed += 100) {
    await advance(100);
    snapshot = await caseSnapshot();
    const key = JSON.stringify(snapshot);
    if (key !== last) frames.push({ ...snapshot, at: elapsed }), last = key;
    if (frames.length > 3 && frames.at(-1).states[0][1] === 'working' && finished(frames.at(-2))) break;
  }
  assert.ok(frames.length > CASE_ORDER.length, 'the case played');
  assert.equal(frames[0].states[0][1], 'working', 'the case starts from the analyst');
  assert.ok(frames[0].states.slice(1).every(([, state]) => state === 'pending'), 'every other row waits');
  const seenWork = [];
  const fails = {};
  let previous = null;
  for (const frame of frames) {
    const states = Object.fromEntries(frame.states);
    assert.ok(frame.say.trim().length > 0, 'the narration line says what is happening');
    if (previous) {
      for (const [row, state] of frame.states) {
        const was = previous[row];
        if (was === state) continue;
        if (state === 'working') {
          const above = CASE_ORDER.slice(0, CASE_ORDER.indexOf(row));
          if (was === 'pending') assert.ok(above.every((id) => previous[id] === 'pass'), `${row} starts before every row above it is green`);
        }
        if (state === 'pass') assert.ok(['working', 'escalate'].includes(was), `${row} turns green straight from ${was}`);
        if (state === 'fail') { fails[row] = (fails[row] ?? 0) + 1; assert.equal(was, 'working', `${row} fails only after work`); }
        if (state === 'escalate') assert.equal(fails[row], 2, `${row}: a stronger model takes over only after the second red`);
      }
    }
    previous = states;
  }
  const order = [];
  for (const frame of frames) for (const [row, state] of frame.states) if (state === 'working' && !order.includes(row)) order.push(row);
  assert.deepEqual(order.filter((row) => row !== 'approval' && row !== 'done'), CASE_ORDER.filter((row) => row !== 'approval' && row !== 'done'), 'the roles play in order');
  assert.ok(order.indexOf('approval') < order.indexOf('core') && order.indexOf('approval') > order.indexOf('gherkin-writer'), 'my approval comes after the scenarios and before core');
  const allStates = new Set(frames.flatMap((frame) => frame.states.map(([, state]) => state)));
  for (const state of ['pending', 'working', 'pass', 'fail', 'escalate']) assert.ok(allStates.has(state), `a row turns ${state}`);
  // The logo's lights (D40, D41): white while it works, red, amber, and the emerald when it passes.
  const [white, red, amber, emerald] = await Promise.all(['working', 'fail', 'escalate', 'pass'].map(colour));
  const hue = (value) => { const [r, g, b] = value.match(/[\d.]+/g).map(Number);
    if (r > 200 && g > 200 && b > 200) return 'white'; if (r > 200 && g > 160 && b < 120) return 'amber'; if (r > 200 && g < 140 && b < 140) return 'red'; if (g > 150 && r < 100 && b > 90 && b < g) return 'emerald'; return value; };
  assert.deepEqual([white, red, amber, emerald].map(hue), ['white', 'red', 'amber', 'emerald']);
  const finish = frames.findIndex(finished);
  assert.ok(finish > 0, 'the case ends with every row green');
  const heldFor = frames[finish + 1] ? frames[finish + 1].at - frames[finish].at : 0;
  assert.ok(heldFor >= 4000, `the case holds the finished case (${heldFor} ms) before it starts over`);
  assert.equal(frames[finish + 1]?.states[0][1], 'working', 'it starts over from the analyst');
  await open({ fresh: true, hash: '#bdd-pipeline', scripts: [CLOCK] });
  await sleep(300);

  // Step 4: with a tenth of the panel on screen it stops; with half it starts again from the analyst.
  await evaluate(`document.documentElement.style.scrollSnapType = 'none'`);
  const place = (visible) => evaluate(`(() => { const box = document.getElementById('bdd-pipeline').getBoundingClientRect(); scrollBy(0, box.top - innerHeight * (1 - ${visible})); })()`);
  await advance(12000);
  await place(0.1);
  await sleep(300);
  const stopped = JSON.stringify(await caseSnapshot());
  await advance(30000);
  assert.equal(JSON.stringify(await caseSnapshot()), stopped, 'with a tenth of the panel on screen the case stops playing');
  await place(0.5);
  await sleep(300);
  snapshot = await caseSnapshot();
  assert.equal(snapshot.states[0][1], 'working', 'with half the panel back the case starts again from the analyst');
  assert.ok(snapshot.states.slice(1).every(([, state]) => state === 'pending'));

  // Step 5: the accessibility tree.
  await evaluate(`document.documentElement.style.scrollSnapType = ''`);
  const tree = await readerTree();
  const names = tree.map(({ name }) => name).join('\n');
  const loop = panel('bdd-pipeline').loop;
  assert.equal(await count('#bdd-pipeline .term'), 0, 'the panel has no terminal window');
  // The one "terminal" left on the page is a Student Union class frame (the memory a terminal needs), not this panel.
  assert.ok(!/terminal/i.test(await evaluate(`document.querySelector('#bdd-pipeline').innerText`)), 'nothing on screen in the panel names a terminal');
  assert.ok(!/terminal/i.test(names.split('\n').filter((name) => !/Memoria|Memory/.test(name)).join('\n')), 'nothing in the tree names a terminal');
  assert.ok(!tree.some(({ name }) => name === 'Given' || name === 'When' || name === 'Then'), 'the ghost is hidden');
  const list = await evaluate(`[...document.querySelectorAll('#bdd-pipeline .sr-only li')].map((item) => item.textContent)`);
  assert.ok(list.length >= CASE_ORDER.length, 'a list of gate results');
  let cursor = -1;
  for (const entry of list) {
    const split = entry.indexOf(': ');
    for (const part of split > 0 && /^[\w-]+$/.test(entry.slice(0, split)) ? [entry.slice(0, split + 1), entry.slice(split + 2)] : [entry]) {
      const at = names.indexOf(part.trim(), cursor);
      assert.ok(at >= 0, `screen readers get "${part}" in order (${entry})`);
      cursor = at;
    }
  }
  assert.ok(tree.some(({ role, name }) => role === 'list' && name === loop.label.es), 'the list is labelled');
  const narration = await evaluate(`document.querySelector('#bdd-pipeline .narration').textContent`);
  // The finished frame's line is also the last result of the list, so the tree may hold it only as often as the list does.
  const read = tree.filter(({ role, name }) => role === 'StaticText' && name === narration).length;
  assert.ok(read <= list.filter((item) => item === narration).length, 'the narration line is hidden from the tree');
  assert.equal(await evaluate(`document.querySelector('#bdd-pipeline .loop').getAttribute('aria-hidden')`), 'true');

  // Step 6: the logo's identity (D40, D41), at 1440x900 and 390x844, in both languages.
  const NAVY = 'rgb(15, 23, 42)';
  const NEAR_WHITE = 'rgb(241, 245, 249)';
  const EMERALD = 'rgb(52, 211, 153)';
  const identity = () => evaluate(`(() => {
    ${COLOUR_TOOLS}
    const panel = document.getElementById('bdd-pipeline');
    const still = document.createElement('style'); still.textContent = '#bdd-pipeline * { transition: none !important; }'; document.head.append(still);
    const row = panel.querySelector('.roles [data-row]');
    const gate = row.querySelector('.gate');
    const states = {};
    for (const state of ['pending', 'working', 'pass', 'fail', 'ask', 'escalate']) {
      row.dataset.state = state;
      const light = document.createElement('i'); light.style.color = 'var(--s)'; gate.append(light);
      const style = getComputedStyle(gate); const code = getComputedStyle(row.querySelector('code'), '::after');
      const under = backdrop(row.querySelector('code')); const ink = blend(parse(code.color), under);
      const [a, b] = [luminance(ink), luminance(under)];
      states[state] = { plate: style.backgroundColor, light: getComputedStyle(light).color, animation: style.animationName, side: [style.width, style.height], round: parseFloat(style.borderTopLeftRadius) > 0,
        mark: code.content, markRatio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      light.remove();
    }
    row.dataset.state = 'pass'; still.remove();
    const pick = (selector, property) => { const node = panel.querySelector(selector); return node ? getComputedStyle(node)[property] : null; };
    const painted = [panel, ...panel.querySelectorAll('*')].flatMap((node) => { const style = getComputedStyle(node);
      return [style.color, style.backgroundColor, style.borderTopColor, style.borderLeftColor, style.backgroundImage, style.boxShadow, style.webkitTextStrokeColor].flatMap((value) => value.match(/rgba?\\([^)]*\\)/g) ?? []); });
    const indigo = painted.filter((value) => { const [r, g, b, a = 1] = value.match(/[\\d.]+/g).map(Number); const high = Math.max(r, g, b); const low = Math.min(r, g, b);
      if (a === 0 || high === low || high < 90) return false; const sat = (high - low) / high; const hue = high === b ? 240 + 60 * (r - g) / (high - low) : 0; return high === b && sat > 0.45 && hue >= 225 && hue <= 285; });
    return { states, indigo, ground: getComputedStyle(panel).backgroundColor, glow: getComputedStyle(panel).backgroundImage,
      accent: { title: pick('h2 em', 'color'), narration: pick('.narration', 'borderLeftColor') }, terminal: /terminal/i.test(panel.innerText), links: [...panel.querySelectorAll('a')].map((link) => link.getAttribute('href')), button: pick('.to-page a', 'backgroundColor'),
      chip: pick('.chips li', 'color'), chipBorder: pick('.chips li', 'borderTopColor'),
      steps: [...panel.querySelectorAll('.step')].map((step) => { const style = getComputedStyle(step); return { plate: style.backgroundColor, ratio: (() => { const [x, y] = [luminance(parse(style.color)), luminance(parse(style.backgroundColor))]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); })(), text: step.textContent }; }),
      ghost: (() => { const node = panel.querySelector('.ghost'); if (!node || !node.getClientRects().length) return null; const style = getComputedStyle(node); return { fill: style.color, stroke: parseFloat(style.webkitTextStrokeWidth) }; })() };
  })()`);
  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#bdd-pipeline', scripts: [CLOCK] });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['1440x900', '390x844']) {
      await viewport(size);
      await settle();
      const at = `${language} ${size}`;
      const found = await identity();
      assert.ok(paintsDark(found.ground), `${at}: the panel stays dark (${found.ground})`);
      assert.ok(/radial-gradient/.test(found.glow), `${at}: a soft glow on the ground`);
      assert.deepEqual(found.indigo, [], `${at}: no indigo left in the panel`);
      // Gates: the logo's plate in small, with the light of the state.
      for (const [state, gate] of Object.entries(found.states)) assert.deepEqual([gate.side, gate.round], [['16px', '16px'], true], `${at}: ${state} gate is a small rounded square`);
      assert.deepEqual([found.states.pass.plate, found.states.pass.light], [NEAR_WHITE, 'rgb(5, 150, 105)'], `${at}: passed, near-white plate with an emerald light`);
      assert.equal(found.states.fail.light, 'rgb(248, 113, 113)', `${at}: failed, a red light`);
      assert.equal(found.states.fail.plate, NEAR_WHITE, `${at}: failed, on the light plate`);
      assert.equal(found.states.ask.light, 'rgb(251, 191, 36)', `${at}: asking, an amber light`);
      assert.equal(found.states.escalate.light, 'rgb(251, 191, 36)', `${at}: a stronger model, an amber light`);
      assert.deepEqual([found.states.working.plate, found.states.working.light, found.states.working.animation], [NAVY, 'rgb(226, 232, 240)', 'gate-pulse'], `${at}: working, dark plate, white light that pulses`);
      assert.deepEqual([found.states.pending.plate, found.states.pending.light, found.states.pending.animation], ['rgb(30, 41, 59)', 'rgb(51, 65, 85)', 'none'], `${at}: not run yet, dark plate with a dim light`);
      // Accent: emerald on the title's word, the narration line and the chips; no terminal, the detail button instead (Flow 30).
      assert.equal(found.terminal, false, `${at}: no terminal`);
      assert.deepEqual([found.links, found.button], [['bdd-pipeline/'], EMERALD], `${at}: the detail button, the only link`);
      assert.equal(found.accent.title, EMERALD, `${at}: the emphasised word`);
      assert.equal(found.accent.narration, EMERALD, `${at}: the narration line`);
      assert.ok(found.chip === EMERALD || found.chipBorder.includes('52, 211, 153'), `${at}: the chips (${found.chip} / ${found.chipBorder})`);
      if (size === '1440x900') {
        // Ghost: outlined, not filled.
        assert.ok(found.ghost.stroke > 0 && /, 0\)$|transparent/.test(found.ghost.fill), `${at}: the ghost is outlined, not filled (${JSON.stringify(found.ghost)})`);
      }
      // Phase numbers on the logo's dark navy plate.
      assert.deepEqual([...new Set(found.steps.map((step) => step.plate))], [NAVY], `${at}: phase numbers on the navy plate`);
      assert.ok(found.steps.length >= 2 && found.steps.every((step) => step.ratio >= 4.5), `${at}: the phase numbers read`);
      // Step 7: contrast of every text, hidden drawing included, and of each state's mark, each told apart by its mark.
      assert.deepEqual(await evaluate(contrastAudit('#bdd-pipeline *', { hidden: true })), [], `${at}: contrast`);
      assert.deepEqual(['working', 'fail', 'ask', 'escalate', 'pass'].map((state) => found.states[state].mark), ['"…"', '"✗↺"', '"?"', '"⇧"', '"✓"'], `${at}: each state has its own mark`);
      for (const state of ['fail', 'ask', 'escalate', 'pass']) assert.ok(found.states[state].markRatio >= 4.5, `${at}: the ${state} mark contrasts (${found.states[state].markRatio.toFixed(2)})`);
    }
  }

  // Step 8: reduced motion and print show the finished case on light plates with emerald lights, none pulsing.
  // The light is the gate's own `--s` (the probe's colour would be repainted ink in print).
  const finishedGates = () => evaluate(`[...document.querySelectorAll('#bdd-pipeline .loop [data-row] .gate')].map((gate) => { const style = getComputedStyle(gate);
    return [style.backgroundColor, style.getPropertyValue('--s').trim(), style.animationName, gate.parentElement.dataset.state].join('|'); })`);
  for (const mode of ['reduced motion', 'print']) {
    if (mode === 'print') await send('Emulation.setEmulatedMedia', { media: 'print' });
    else await reduceMotion(true);
    await open({ fresh: true, hash: '#bdd-pipeline', scripts: [CLOCK] });
    if (mode === 'print') await send('Emulation.setEmulatedMedia', { media: 'print' });
    // Printing sends beforeprint, which puts the case back to the finished one.
    if (mode === 'reduced motion') await advance(20000);
    else await evaluate(`dispatchEvent(new Event('beforeprint'))`);
    await sleep(300);
    const gates = await finishedGates();
    assert.ok(gates.length >= CASE_ORDER.length, `${mode}: the gates are there`);
    for (const gate of gates) assert.ok(gate.startsWith('rgb(241, 245, 249)|') && gate.includes('|#059669|') && gate.includes('|none|') && gate.endsWith('|pass'), `${mode}: finished gate on the light plate, emerald, still (${gate})`);
    if (mode === 'print') await send('Emulation.setEmulatedMedia', { media: '' });
    else await reduceMotion(false);
  }
});

flow('Flow 16 — Reduced motion', async () => {
  await reduceMotion(true);
  await open({ fresh: true, hash: '#bdd-pipeline', scripts: [CLOCK] });
  await sleep(300);
  await advance(20000);
  const running = await evaluate(`document.getAnimations().filter((animation) => animation.playState === 'running' && animation.effect?.target?.closest?.('main')).map((animation) => animation.animationName ?? animation.effect.target.className)`);
  assert.deepEqual(running, [], 'nothing moves by itself');
  const rows = await caseSnapshot();
  assert.ok(finished(rows), 'the case shows finished even with its panel fully on screen');
  for (const id of ['ventiladores', 'curso-inicial']) {
    await evaluate(`document.getElementById(${JSON.stringify(id)}).scrollIntoView({ behavior: 'instant' })`);
    await sleep(250);
    await advance(5000);
    assert.deepEqual(await evaluate(`document.getAnimations().filter((animation) => animation.playState === 'running').length`), 0, `${id} stands still`);
  }
  for (const selector of ['.fan', '.plus', '.tower .disk', '.bolt .beam', '.bolt .arc', '.loop [data-row] .gate']) {
    assert.deepEqual(await evaluate(`[...new Set([...document.querySelectorAll(${JSON.stringify(selector)})].map((node) => getComputedStyle(node).animationName))]`), ['none'], selector);
  }
  await evaluate(`document.getElementById('tareas-hogar').scrollIntoView({ behavior: 'instant' })`);
  await clickOn('#tareas-hogar [data-role="zoom"]');
  await sleep(250);
  await press('Plus');
  const transition = await evaluate(`(() => { const style = getComputedStyle(document.querySelector('.viewer-image')); return [style.transitionDuration, new DOMMatrix(style.transform).a]; })()`);
  assert.equal(transition[0], '0s', 'the zoom has no transition');
  assert.ok(transition[1] > 1, 'the zoom jumps at once');
  await press('Escape');

  // Step 3: on the way to and from the project pages nothing travels or fades: the page is in place at once.
  const faded = [];
  for (const [home, id] of [['reibot', 'reibot'], ['pyzza', 'pyzza'], ['germinator', 'germinator'], ['centro-estudiantes', 'centro-estudiantes'], ['curso-inicial', 'curso-inicial'], ['cinema', 'cinema'], ['bdd-pipeline', 'bdd-pipeline'], ['turnero', 'turnero'], ['tareas-hogar', 'tareas-hogar'], ['menu', 'menu'], ['disparate', 'disparate']]) {
    await open({ hash: `#${home}`, scripts: [STILL_ARRIVAL] });
    await follow(`#${home} .to-page a`);
    assert.deepEqual(await evaluate('window.__still'), { path: `/${id}/`, animations: 0 }, `${id}/: nothing animates on the way there`);
    await until(() => evaluate('window.__fading !== null'), `${id}/: the frames after the arrival`);
    faded.push(...(await evaluate('window.__fading')).map((what) => `${id}/: ${what}`));
    await follow('.topbar .back');
    assert.deepEqual(await evaluate('window.__still'), { path: '/', animations: 0 }, `${id}/: nothing animates on the way back`);
  }
  await reduceMotion(false);
  assert.deepEqual(faded, [], 'nothing fades in once a page is there');
}, { seconds: 35 });

// How a page arrives with reduced motion: the view-transition animations it runs, and whatever fades or moves by itself
// once the transition is over (seen on the frames that follow it). None expected of either.
const STILL_ARRIVAL = `addEventListener('pagereveal', (event) => {
  window.__still = { path: ${PATH_NAME}, animations: 0 };
  window.__fading = null;
  event.viewTransition?.ready.then(() => {
    window.__still.animations = document.documentElement.getAnimations({ subtree: true }).filter((animation) => animation.effect?.pseudoElement && animation.effect.getComputedTiming().duration > 0).length;
  }, () => {});
  Promise.resolve(event.viewTransition?.finished).catch(() => {}).then(() => {
    const found = new Set();
    let frames = 0;
    const look = () => {
      for (const animation of document.getAnimations()) if (animation instanceof CSSTransition && animation.effect.getComputedTiming().duration > 0 && animation.effect.target.closest('main'))
        found.add(animation.effect.target.className + (animation.effect.pseudoElement ?? '') + ' ' + animation.transitionProperty);
      if (++frames < 5) requestAnimationFrame(look); else window.__fading = [...found].sort();
    };
    requestAnimationFrame(look);
  });
})`;

flow('Flow 17 — What drops by screen size', async () => {
  const everywhere = { verb: '#hero .verb', ghost: '#bdd-pipeline .ghost', chips: '#bdd-pipeline .chips', does: '#bdd-pipeline .roles span',
    fauTiles: '#fau .scope', mateFlow: '#disparate .mtd-flow', logos: '.bdd-mark, .built-badge', chatHeader: '#reibot .wa-head', quotes: '#reibot .chat blockquote',
    leadershipPoster: '#centro-estudiantes :is(.poster-photo img, .lead, .poster-stats > li)', fauCopy: '#fau :is(.lead, .order li, .bench-photo img)',
    heroButtons: '#hero .controls a', seal: '#hero :is([data-role="site-seal"], .bdd-mark, .seal-text)', pageButtons: '.to-page a', captures: '[data-role="zoom"]', pyzzaWindow: '#pyzza .browser' };
  const short = { germinatorCaption: '#germinator .hero-phone figcaption', reibotChips: '#reibot .chips', board: '#ventiladores .board' };
  const phone = new Set(['verb', 'ghost', 'chips', 'does', 'fauTiles', 'mateFlow']);
  const hiddenAt = (size) => {
    if (size === '844x390') return new Set();
    if (size === '360x640') return new Set([...phone, ...Object.keys(short)]);
    if (size === '390x844') return phone;
    return new Set();
  };
  const everything = { ...everywhere, ...short };
  // What screen readers still get at 360x640, although not shown.
  const texts = {
    chips: panel('bdd-pipeline').stack.map((item) => item.es),
    fauTiles: panel('fau').tiles.map((tile) => tile.name.es), mateFlow: panel('disparate').flow.map((step) => step.es),
    reibotChips: panel('reibot').stack.map((item) => item.es),
    quotes: panel('reibot').chat.messages.filter((message) => message.quote).map((message) => message.quote.replace(/[*`]/g, '').split('\n')[0]),
    board: [panel('ventiladores').shots[0].alt.es]
  };
  await open({ fresh: true });
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    await settle();
    const hidden = hiddenAt(size);
    const shown = {};
    for (const [name, selector] of Object.entries(everything)) {
      assert.ok(await count(selector) > 0, `${name} exists`);
      shown[name] = (await seenAll(selector)).every(Boolean);
    }
    assert.deepEqual(Object.keys(shown).filter((name) => !shown[name]).sort(), [...hidden].filter((name) => name in shown).sort(), `what drops at ${size}`);
    // Step 4: no panel shows a bullet list, a feature list, thumbnails, a receipt or polaroids at any size; the Tareas Hogar and Menú captions never show.
    assert.equal(await count('main :is(.why, .gains, .feats, .screens, .strip, .phones, .polaroid, .ticket, .frames)'), 0, `${size}: nothing that left the panels`);
    assert.deepEqual(await seenAll(':is(#tareas-hogar, #menu) .hero-phone figcaption'), [false, false], `${size}: the Tareas Hogar and Menú captions are not shown`);
    // Step 5: every link out and every app screenshot is on screen, wherever the page is scrolled to.
    const links = await evaluate(`[...document.querySelectorAll('a[href^="http"], [data-role="zoom"]')].map((control) => { control.scrollIntoView({ block: 'center', behavior: 'instant' }); return ${SEEN}(control); })`);
    assert.equal(links.length, PUBLIC_LINKS.length + 6);
    assert.ok(links.every(Boolean), `links and screenshots on screen at ${size}`);
  }
  // The Tareas Hogar detail link shows at every size, and the panel names no repository (R41, R50).
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    assert.deepEqual(await seenAll('#tareas-hogar a'), [true], `${size}: the Tareas Hogar detail link shows`);
    assert.equal(await evaluate(`document.querySelector('#tareas-hogar a').getAttribute('href')`), 'tareas-hogar/');
    assert.equal(await evaluate(`document.querySelector('#tareas-hogar .repo')`), null, `${size}: no repository address`);
    assert.deepEqual(await seenAll('#bdd-pipeline a'), [true], `${size}: the bdd-pipeline detail link shows`);
  }

  // Step 6: what a trimmed size drops is still read by screen readers.
  await viewport('360x640');
  await settle();
  const tree = await readerTree();
  const names = tree.map(({ name }) => name).join('\n');
  const missing = Object.entries(texts).flatMap(([name, list]) => list.filter((text) => !names.toLowerCase().includes(text.trim().toLowerCase())).map((text) => `${name}: ${text}`));
  assert.deepEqual(missing, [], 'screen readers still get every trimmed text');
  // Each of the hero's buttons by its own name in the tree, with no arrow: the CV button whole, although its verb is not shown.
  const { jumps, download } = panel('hero');
  const namedAs = async (role) => { const { result } = await send('Runtime.evaluate', { expression: `document.querySelector('#hero [data-role="${role}"]')` });
    const [node] = (await send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })).nodes; return node.ignored ? 'ignored' : `${node.role.value}: ${node.name.value}`; };
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.deepEqual([await namedAs('hero-email'), await namedAs('cv-download')], [`link: ${jumps.contact[language]}`, `link: ${download[language]}`], `${language}: the names of the hero's buttons`);
    assert.equal(await namedAs('jump-projects'), `link: ${jumps.projects[language]}`, `${language}: the name of the projects button`);
  }
  await clickOn('[data-role="language-toggle"]');
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    const text = await readerText();
    // The Tareas Hogar and Menú captions are never read; the Germinator caption is read except on the short phone (R25).
    const captions = ['tareas-hogar', 'menu', 'germinator'].map((id) => panel(id).shots[0].caption.es).map((caption) => text.includes(caption));
    assert.deepEqual(captions, [false, false, size !== '360x640'], `${size}: which capture captions screen readers get`);
    assert.ok(!text.includes(panel('reibot').chat.status.es), `${size}: the chat header is not in the tree`);
    const nodes = (await readerTree()).map(({ name }) => name.trim());
    for (const chrome of [panel('reibot').chat.input.es, 'Curso Inicial 2022 - UNLP Informática']) assert.ok(!nodes.includes(chrome), `${size}: "${chrome}" is not in the tree`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.android .status, .android .omni, .android .gesture, #curso-inicial .bar, #reibot .wa-head, #reibot .wa-input')].every((node) => node.closest('[aria-hidden="true"]'))`), true, `${size}: the phone and window chrome is hidden from the tree`);
    assert.ok(!/terminal/i.test(text.split('\n').filter((name) => !/Memoria|Memory/.test(name)).join('\n')), `${size}: no terminal in the tree`);
    assert.ok(!(await readerTree()).some(({ name }) => name === 'Given' || name === 'When' || name === 'Then'), `${size}: the ghost is not in the tree`);
  }
});

flow('Flow 18 — Private browsing', async () => {
  await open({ fresh: true, scripts: [NO_STORAGE] });
  assert.equal(await evaluate(`(() => { try { localStorage.getItem('x'); return 'allowed'; } catch { return 'refused'; } })()`), 'refused');
  const reported = problems.length;
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  await scrollToPanel(3);
  assert.equal(await evaluate('location.hash'), `#${PANELS[3].id}`, 'the page keeps working');
  assert.deepEqual(problems.slice(reported), [], 'no console errors');
  await reload();
  assert.equal(await page.language(), 'en', 'the address keeps English');
  assert.equal(await page.theme(), undefined, 'and dark, the one theme');
  assert.deepEqual(problems.slice(reported), [], 'still no console errors');
  // Step 4: English again, then the reiBOT page: its address keeps English with nothing stored.
  await open({ hash: '#reibot', scripts: [NO_STORAGE] });
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  await follow('#reibot .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/reibot/', 'en'], 'the reiBOT page arrives in English');
  // Step 5: the site's address, with nothing stored to read, sends to Spanish.
  await send('Page.navigate', { url: `${ORIGIN}/` });
  await until(async () => (await evaluate('location.pathname')) === '/es/', 'the site opened again in Spanish');
});

// What the CV says about Pyzza! (R28): the claims, and the panel's worked examples that stay out of it.
const PYZZA_LINE = ['Pyzza!', 'costo real de cada receta', 'sus ingredientes (con su merma)', 'recetas dentro de recetas', 'cada una con su costo por unidad', 'la caja y el gas del horno',
  'los precios llevan fecha', 'se recalculan todas las recetas', 'margen ajustable', 'precio redondeado a $50', 'carta pública con foto y precio', 'las once pizzas'];
// What the CV says about the Student Union classes (R30): the claims of the presidency entry, case-exact.
const CLASSES_LINE = ['2023', 'Git', 'HTML/CSS', 'WebSocket', 'socket.io', 'Express', 'React', 'Organización de Computadoras', 'fullstack', 'más de 3.500 vistas'];
// The worked examples of the Pyzza! page (R28, R55): the Margarita's bill and the tomato that yields 95 %.
const PYZZA_EXAMPLES = ['Margarita', '166,82', '166.82', '500,46', '500.46', '41,66', '41,26', '95 %'];

flow('Flow 19 — Printable CV', async () => {
  const line = 'credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)';
  await open({ fresh: true });
  const openSheet = async (language) => {
    assert.equal((await fetch(`${ORIGIN}/${DELIVERY.cvHtml[language]}`)).status, 200);
    const loaded = once('Page.loadEventFired');
    await send('Page.navigate', { url: `${ORIGIN}/${DELIVERY.cvHtml[language]}` });
    await loaded;
  };
  await openSheet('es');
  const cv = await evaluate(`({ text: document.body.innerText.replace(/\\s+/g, ' '), links: [...document.querySelectorAll('a')].map((link) => link.textContent + ' ' + link.href),
    presidency: [...document.querySelectorAll('.mini-card')].filter((card) => card.querySelector('.mini-title').textContent.includes('Presidente — Centro de Estudiantes'))
      .map((card) => ({ text: card.innerText.replace(/\\s+/g, ' '), links: card.querySelectorAll('a').length, lines: card.querySelectorAll('p').length })) })`);
  assert.ok(cv.text.includes(line), 'cv.html reads the masseur line');
  assert.ok(!cv.links.some((link) => /Aguas Grandes|instagram/i.test(link)), 'with no link on Aguas Grandes');
  // Step 2: the pizza venture entry has one line on what Pyzza! does, and none of the panel's worked examples.
  assert.ok(cv.text.includes('Emprendimiento propio de pizzas veganas'), 'the pizza venture entry');
  assert.ok(PYZZA_LINE.every((claim) => cv.text.includes(claim)), 'cv.html names what Pyzza! does');
  assert.ok(!PYZZA_EXAMPLES.some((example) => cv.text.includes(example)), 'cv.html names no Margarita figure and no tomato at 95 %');
  // Step 3: the presidency entry has one more line with the two courses, dated 2023, and no link.
  assert.equal(cv.presidency.length, 1, 'one presidency entry');
  assert.equal(cv.presidency[0].lines, 2, 'the presidency entry has its line and one more');
  assert.deepEqual(CLASSES_LINE.filter((claim) => !cv.presidency[0].text.includes(claim)), [], 'cv.html names the two courses, their technologies and the views');
  assert.equal(cv.presidency[0].links, 0, 'the line has no link');
  assert.ok(!cv.links.some((link) => /youtube/i.test(link)), 'no link to YouTube in the CV');
  // Step 4: the bdd-pipeline entry keeps the claims the panel's lead dropped, and its repository as unlinked monospaced text.
  const entry = await evaluate(`(() => { const card = [...document.querySelectorAll('.mini-card')].find((item) => item.querySelector('.mini-title')?.textContent.includes('bdd-pipeline'));
    return card ? { text: card.innerText.replace(/\\s+/g, ' '), links: card.querySelectorAll('a').length, mono: [...card.querySelectorAll('.mono-link')].map((node) => node.textContent) } : null; })()`);
  assert.ok(entry, 'cv.html has the bdd-pipeline entry');
  const CLAIMS = ['TS, Flutter o Python', 'por rol', 'reabre la cadena', 'lo que cambió', 'Tareas Hogar, Menú, Germinator, «Mate, Tinta y Disparate» y reimon.dev'];
  assert.deepEqual(CLAIMS.filter((claim) => !entry.text.includes(claim)), [], 'cv.html: the bdd-pipeline entry claims');
  assert.ok(!entry.text.includes('integrada en Tareas Hogar'), 'cv.html: no longer "integrada en Tareas Hogar"');
  assert.deepEqual([entry.links, entry.mono], [0, ['github.com/reimonlp/bdd-pipeline']], 'cv.html: the repository in the unlinked monospaced style');
  const pdf = await fetch(`${ORIGIN}/${DELIVERY.cvPdf.es}`);
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  const bytes = Buffer.from(await pdf.arrayBuffer());
  assert.ok(bytes.subarray(0, 5).toString() === '%PDF-', 'cv.pdf is a PDF');
  const file = join(profile, 'cv.pdf');
  writeFileSync(file, bytes);
  const converted = spawnSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' });
  if (converted.status === 0) {
    assert.ok(converted.stdout.replace(/\s+/g, ' ').includes(line), 'cv.pdf reads the masseur line');
    assert.ok(PYZZA_LINE.every((claim) => converted.stdout.replace(/\s+/g, ' ').includes(claim)), 'cv.pdf says the same about Pyzza!');
    assert.ok(!PYZZA_EXAMPLES.some((example) => converted.stdout.includes(example)), 'cv.pdf names no example of the page');
    assert.ok(CLASSES_LINE.every((claim) => converted.stdout.replace(/\s+/g, ' ').includes(claim)), 'cv.pdf says the same about the classes');
    // The layout mode interleaves the two columns, so the entry's lines are read in the file's own order.
    const flat = spawnSync('pdftotext', [file, '-'], { encoding: 'utf8' }).stdout.replace(/\s+/g, ' ');
    assert.deepEqual([...CLAIMS, 'github.com/reimonlp/bdd-pipeline'].filter((claim) => !flat.includes(claim)), [], 'cv.pdf says the same about bdd-pipeline');
    assert.ok(!flat.includes('integrada en Tareas Hogar'), 'cv.pdf: no longer "integrada en Tareas Hogar"');
    assert.equal(converted.stdout.split('\f').filter((page) => page.trim()).length, 2, 'cv.pdf is still two pages');
    for (const kept of [PROFILE.email, 'Ligorria']) assert.ok(converted.stdout.includes(kept), `the CV still reads ${kept}`);
  }
  // Step 6: the same CV in English, entry by entry, drawn by the same stylesheet.
  const readSheet = () => evaluate(`(() => { const texts = (selector) => [...document.querySelectorAll(selector)].map((node) => node.innerText.replace(/\\s+/g, ' ').trim());
    return { styles: [...document.styleSheets].map((sheet) => [new URL(sheet.href).pathname, sheet.cssRules.length > 20]), dates: texts('.date-badge, .mini-year'), addresses: texts('.mono-link'),
      entries: [...document.querySelectorAll('.card, .mini-card')].map((card) => [card.className, getComputedStyle(card).borderTopWidth, card.querySelectorAll('li, p, .chip').length]) }; })()`);
  const spanish = await readSheet();
  assert.deepEqual(spanish.styles, [['/cv.css', true]], 'cv.html is drawn by cv.css');
  await openSheet('en');
  assert.deepEqual(await readSheet(), spanish, 'cv-en.html has the entries, the dates, the addresses and the style of cv.html');
  const english = await evaluate(`({ lang: document.documentElement.lang, text: document.body.innerText.replace(/\\s+/g, ' ') })`);
  assert.equal(english.lang, 'en');
  const ENGLISH = ['IT Consultant · Web Development, Linux Systems & IoT', 'Degree studies in Computer Science — UNLP', '9 courses passed', '9 out of 10 (2022)', 'https://reimon.dev/en/'];
  assert.deepEqual(ENGLISH.filter((claim) => !english.text.includes(claim)), [], 'cv-en.html says of its own');
  const englishPdf = join(profile, 'cv-en.pdf');
  writeFileSync(englishPdf, Buffer.from(await (await fetch(`${ORIGIN}/${DELIVERY.cvPdf.en}`)).arrayBuffer()));
  const printed = spawnSync('pdftotext', [englishPdf, '-'], { encoding: 'utf8' });
  if (printed.status === 0) {
    assert.deepEqual(ENGLISH.filter((claim) => !printed.stdout.replace(/\s+/g, ' ').includes(claim)), [], 'cv-en.pdf says the same');
    assert.equal(printed.stdout.split('\f').filter((page) => page.trim()).length, 2, 'cv-en.pdf is two pages');
  }
}, { pdf: true });

// What the network does to the image files: DevTools' Fetch domain pauses each request until the flow lets it go or fails it.
const rules = [];
const held = [];
const pathOf = (url) => new URL(url).pathname;
const filesOf = (name) => new RegExp(`/${name}(-\\d+)?\\.webp$`);
const fullOf = (name) => new RegExp(`/${name}\\.webp$`);
const thumbOf = (name) => new RegExp(`/${name}-\\d+\\.webp$`);
const settled = () => {};
function intercept({ requestId, request }) {
  const path = pathOf(request.url);
  const rule = rules.find(({ test }) => test.test(path));
  const answer = !rule ? ['Fetch.continueRequest', {}] : rule.mode === 'fail' ? ['Fetch.failRequest', { errorReason: 'Failed' }] : null;
  if (answer) send(answer[0], { requestId, ...answer[1] }).catch(settled);
  else held.push({ requestId, path });
}
// Every request still paused goes through and no rule is left.
async function releaseAll() {
  rules.length = 0;
  await Promise.all(held.splice(0).map(({ requestId }) => send('Fetch.continueRequest', { requestId }).catch(settled)));
}
async function network(on, urlPattern = '*/assets/site/*') {
  if (on) await send('Fetch.enable', { patterns: [{ urlPattern, requestStage: 'Request' }] });
  else {
    await releaseAll();
    await send('Fetch.disable');
  }
}
const hold = (...tests) => tests.forEach((test) => rules.push({ test, mode: 'hold' }));
const block = (...tests) => tests.forEach((test) => rules.push({ test, mode: 'fail' }));
async function until(check, what, limit = 5000) {
  for (let waited = 0; waited <= limit; waited += 40) {
    if (await check()) return;
    await sleep(40);
  }
  assert.fail(`timed out waiting for ${what}`);
}
// The request is paused by the network: the browser is really waiting for this file.
const requested = (test) => until(() => held.some(({ path }) => test.test(path)), `a request for ${test}`);
// The file arrives: whatever waits for it is let go, and so is every later request for it.
async function arrive(test) {
  rules.splice(0, rules.length, ...rules.filter((rule) => rule.test.source !== test.source));
  const mine = held.filter(({ path }) => test.test(path));
  for (const request of mine) held.splice(held.indexOf(request), 1);
  await Promise.all(mine.map(({ requestId }) => send('Fetch.continueRequest', { requestId }).catch(settled)));
}

// A frame-by-frame recording of the viewer: what it shows and where, at every animation frame.
const RECORDER = `(() => {
  window.__frames = [];
  const name = (url) => (url ? new URL(url).pathname.split('/').pop() : null);
  const record = () => {
    const dialog = document.querySelector('[data-role="viewer"]');
    const image = dialog?.querySelector('.viewer-image');
    const box = image?.getBoundingClientRect();
    window.__frames.push({ open: Boolean(dialog?.open), title: dialog?.querySelector('.viewer-title').textContent,
      // What is painted: an image with no file of its own yet paints nothing.
      file: image && image.naturalWidth > 0 ? name(image.currentSrc) : null, image: Boolean(image),
      width: box?.width, height: box?.height, x: box?.x, y: box?.y, opacity: image ? getComputedStyle(image).opacity : null });
    requestAnimationFrame(record);
  };
  requestAnimationFrame(record);
})()`;
const mark = () => evaluate('window.__frames.length = 0');
const frames = () => evaluate('window.__frames.filter((frame) => frame.open)');
// Which file of a screenshot a frame shows: its largest, a smaller copy, someone else's, or nothing.
const which = (file, name) => (file === null ? 'none' : file === `${name}.webp` ? 'sharp' : new RegExp(`^${name}-\\d+\\.webp$`).test(file) ? 'blurry' : `other:${file}`);
const showing = (list, name) => list.map(({ file }) => which(file, name));
const lastFrames = async (count = 3) => { await until(async () => (await evaluate('window.__frames.length')) >= count, 'frames'); await sleep(120); return (await frames()).slice(-count); };

// The three phone captures of the portfolio (R58): Tareas Hogar's pending list, Menú's recipe and Germinator's live climate.
const phoneShot = (id) => { const [shot] = panel(id).shots; return { name: shot.src.split('/').pop().replace('.webp', ''), scope: `#${id}`, caption: shot.caption.es, alt: shot.alt.es }; };
const SHOTS = { pending: phoneShot('tareas-hogar'), recipe: phoneShot('menu'), climate: phoneShot('germinator') };
const shotCentre = (caption, scope) => evaluate(`(() => { const figure = [...document.querySelectorAll(${JSON.stringify(`${scope} figure`)})].find((item) => item.querySelector('figcaption')?.textContent.trim() === ${JSON.stringify(caption)});
  const control = figure.querySelector('[data-role="zoom"]'); control.scrollIntoView({ block: 'center', behavior: 'instant' });
  const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
async function clickAt({ x, y }) {
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  await sleep(60);
}
// Closing the viewer gives the focus back to the capture that opened it, which may scroll to it: the click waits
// until this capture stands still under the pointer, and it must open this capture.
const openShot = async (shot) => {
  let centre = {};
  await until(async () => {
    const before = centre;
    centre = await shotCentre(shot.caption, shot.scope);
    return before.x === centre.x && before.y === centre.y && await evaluate(`Boolean(document.elementFromPoint(${centre.x}, ${centre.y})?.closest(${JSON.stringify(`${shot.scope} [data-role="zoom"]`)}))`);
  }, `the ${shot.name} capture still under the pointer`);
  await clickAt(centre);
  const { open: opened, title } = await viewerNow();
  assert.deepEqual([opened, title], [true, shot.caption], `the click opens the ${shot.name} capture`);
};
const viewerNow = () => evaluate(`(() => { const dialog = document.querySelector('[data-role="viewer"]'); const image = dialog?.querySelector('.viewer-image');
  const matrix = image ? new DOMMatrix(getComputedStyle(image).transform) : new DOMMatrix();
  return { open: Boolean(dialog?.open), title: dialog?.querySelector('.viewer-title').textContent, hint: dialog?.querySelector('.viewer-hint').textContent,
    focus: document.activeElement?.dataset.role, scale: matrix.a, x: matrix.e, y: matrix.f,
    text: dialog?.innerText.replace(/\\s+/g, ' ').trim(), label: dialog?.getAttribute('aria-label'), alt: image?.alt, hasImage: Boolean(image),
    broken: image ? image.complete && image.naturalWidth === 0 && image.hasAttribute('src') : false,
    live: dialog ? dialog.querySelectorAll('[aria-live], [role="status"], [role="alert"]').length : 0,
    animates: image ? getComputedStyle(image).transitionDuration + ' ' + getComputedStyle(image).animationName : null }; })()`);
async function dragAside(by) {
  const centre = await evaluate(`(() => { const box = document.querySelector('[data-role="viewer-stage"]').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  await mouse('mousePressed', centre.x, centre.y);
  for (const step of [0.25, 0.5, 0.75, 1]) await mouse('mouseMoved', centre.x + by.x * step, centre.y + by.y * step, { buttons: 1 });
  await mouse('mouseReleased', centre.x + by.x, centre.y + by.y);
  await sleep(150);
}
const same = (a, b, what) => { for (const key of ['scale', 'x', 'y']) assert.ok(Math.abs(a[key] - b[key]) < 0.5, `${what}: ${key} ${a[key]} became ${b[key]}`); };
const standsStill = (list, what) => {
  const [first] = list;
  for (const frame of list) for (const key of ['width', 'height', 'x', 'y']) assert.ok(Math.abs(frame[key] - first[key]) < 0.5, `${what}: the screenshot's ${key} changed (${first[key]} to ${frame[key]})`);
  assert.ok(list.every(({ opacity }) => opacity === '1'), `${what}: no fade`);
};
const hash = async (target) => { await releaseAll(); await open({ fresh: true, hash: `#${target}`, scripts: [RECORDER] }); };
// Each capture's small copy has shown on the page: scroll to it and wait until it is painted.
const ready = (...shots) => until(() => evaluate(`${JSON.stringify(shots.map((shot) => shot.scope))}.every((scope) => { const image = document.querySelector(scope + ' [data-role="zoom"] img');
  if (!(image.complete && image.naturalWidth > 0)) { image.scrollIntoView({ block: 'center', behavior: 'instant' }); return false; } return true; })`), 'the captures on the page');

// Steps 1 and 9: the viewer opens at once with the blurry copy, and the sharp file takes its place in place.
async function blurryThenSharp(shot, what) {
  await hash(shot.scope.slice(1));
  await ready(shot);
  hold(fullOf(shot.name));
  await mark();
  await openShot(shot);
  const state = await viewerNow();
  assert.equal(state.open, true, `${what}: the viewer opens at once`);
  assert.equal(state.focus, 'viewer-close', `${what}: focus on ×`);
  assert.equal(state.title, shot.caption, `${what}: its caption`);
  assert.equal(state.hint, UI.viewer.hint.es, `${what}: its hint`);
  assert.equal(state.scale, 1, `${what}: fitted`);
  await requested(fullOf(shot.name));
  const blurry = await lastFrames();
  assert.deepEqual(showing(await frames(), shot.name).filter((kind) => kind !== 'blurry'), [], `${what}: from the first frame the viewer shows this screenshot, blurrier`);
  assert.ok((await frames()).length > 0, `${what}: frames recorded`);
  await mark();
  await arrive(fullOf(shot.name));
  await until(async () => showing(await lastFrames(1), shot.name)[0] === 'sharp', `the sharp ${shot.name}`);
  const after = await lastFrames();
  assert.deepEqual(showing(await frames(), shot.name).filter((kind) => kind === 'none' || kind.startsWith('other')), [], `${what}: never empty or another file while swapping`);
  standsStill([...blurry, ...(await frames())], `${what}: the sharp file`);
  assert.ok(after.every(({ file }) => file === `${shot.name}.webp`));
  const swapped = await viewerNow();
  assert.ok(/^0s none$/.test(swapped.animates), `${what}: no fade or animation on the image (${swapped.animates})`);
  await press('Escape');
  await arrive(filesOf(shot.name));
}

flow('Flow 20 — Screenshot viewer on a slow network', async () => {
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await network(true);
  try {
    // Step 1: blurry from the first frame, sharpens in place.
    await blurryThenSharp(SHOTS.pending, 'step 1');

    // Step 2: another screenshot opened before the first one's file arrives never shows the first.
    const { pending, recipe, climate } = SHOTS;
    await hash('tareas-hogar');
    await ready(pending, recipe, climate);
    hold(fullOf(pending.name), fullOf(recipe.name));
    await openShot(pending);
    await requested(fullOf(pending.name));
    await press('Escape');
    await mark();
    await openShot(recipe);
    await requested(fullOf(recipe.name));
    let state = await viewerNow();
    assert.equal(state.title, recipe.caption);
    const first = await lastFrames();
    assert.ok(showing(first, recipe.name).every((kind) => kind === 'blurry'), 'step 2: the blurry Menú capture shows');
    await arrive(fullOf(pending.name));
    await sleep(400);
    assert.deepEqual(showing(await frames(), recipe.name).filter((kind) => kind !== 'blurry'), [], 'step 2: no frame shows the previous screenshot, not even when its file arrives late');
    await arrive(fullOf(recipe.name));
    await until(async () => showing(await lastFrames(1), recipe.name)[0] === 'sharp', 'the sharp Menú capture');
    assert.deepEqual(showing(await frames(), recipe.name).filter((kind) => kind === 'none' || kind.startsWith('other')), [], 'step 2: only its own files');
    await press('Escape');

    // Step 3: open, close at once, open another; the first one's file arrives and changes nothing.
    await hash('tareas-hogar');
    await ready(pending, climate);
    hold(fullOf(pending.name), fullOf(climate.name));
    await openShot(pending);
    await press('Escape');
    await mark();
    await openShot(climate);
    await requested(fullOf(pending.name));
    await requested(fullOf(climate.name));
    await arrive(fullOf(pending.name));
    await sleep(500);
    state = await viewerNow();
    assert.equal(state.title, climate.caption, 'step 3: the viewer stays on the Germinator capture');
    assert.deepEqual(showing(await frames(), climate.name).filter((kind) => kind !== 'blurry'), [], 'step 3: it never turns into Pendientes');
    await press('Escape');
    await mark();
    await openShot(climate);
    await sleep(300);
    assert.deepEqual(showing(await frames(), climate.name).filter((kind) => kind !== 'blurry'), [], 'step 3: the reopened Germinator capture shows only that screenshot');
    await press('Escape');

    // Step 4: Pendientes already loaded its sharp file in step 3: sharp from the first frame.
    await mark();
    await openShot(pending);
    await sleep(300);
    assert.deepEqual(showing(await frames(), pending.name).filter((kind) => kind !== 'sharp'), [], 'step 4: sharp from the first frame, with no blurry step');
    assert.ok((await frames()).length > 0);
    await press('Escape');
    await arrive(filesOf(climate.name));

    // Step 5: zoom and drag while it downloads; the view survives the arrival; × / Escape / a tap beside close.
    await hash('tareas-hogar');
    await ready(pending, recipe, climate);
    hold(fullOf(climate.name));
    await openShot(climate);
    await requested(fullOf(climate.name));
    await press('Plus');
    await sleep(350);
    await dragAside({ x: -90, y: -70 });
    const moved = await viewerNow();
    assert.ok(moved.scale > 1, 'step 5: + zooms while it downloads');
    assert.ok(moved.x !== 0 || moved.y !== 0, 'step 5: dragging moves it while it downloads');
    await arrive(fullOf(climate.name));
    await until(async () => showing(await lastFrames(1), climate.name)[0] === 'sharp', 'the sharp Germinator capture');
    same(moved, await viewerNow(), 'step 5: the sharp file keeps the zoom and position');
    await press('Escape');
    hold(fullOf(recipe.name));
    const closing = async (close, what) => {
      await openShot(recipe);
      await requested(fullOf(recipe.name));
      assert.equal((await viewerNow()).open, true);
      await close();
      await sleep(600);
      assert.equal((await viewerNow()).open, false, `step 5: ${what} closes the viewer while it downloads`);
    };
    await closing(() => clickOn('[data-role="viewer-close"]'), '×');
    await closing(() => press('Escape'), 'Escape');
    await closing(() => clickAt({ x: 8, y: 450 }), 'a tap beside the screenshot');
    await arrive(filesOf(recipe.name));

    // Step 6: a full-size file that fails keeps the blurry copy, with no notice.
    await hash('cinema');
    await until(() => evaluate(`[...document.querySelectorAll('#cinema [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the Cinema CEFI screenshots');
    const cinema = panel('cinema').app;
    const cinemaName = cinema.src.split('/').pop().replace('.webp', '');
    const reported = problems.length;
    block(fullOf(cinemaName));
    await mark();
    await clickAt(await evaluate(`(() => { const control = document.querySelector('#cinema .screen [data-role="zoom"]'); control.scrollIntoView({ block: 'center', behavior: 'instant' });
      const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`));
    await sleep(600);
    state = await viewerNow();
    assert.equal(state.open, true);
    assert.deepEqual(showing(await frames(), cinemaName).filter((kind) => kind !== 'blurry'), [], 'step 6: the blurry copy stays');
    assert.equal(state.broken, false, 'step 6: no broken-image icon');
    assert.equal(state.text, `− + × ${state.title} ${UI.viewer.hint.es}`, 'step 6: no message');
    await press('Plus');
    await sleep(350);
    await dragAside({ x: -60, y: -50 });
    const zoomed = await viewerNow();
    assert.ok(zoomed.scale > 1 && (zoomed.x !== 0 || zoomed.y !== 0), 'step 6: zoom and pan work');
    await press('Escape');
    assert.equal((await viewerNow()).open, false, 'step 6: closing works');
    assert.deepEqual(problems.slice(reported).filter((entry) => !entry.startsWith('failed request')), [], 'step 6: nothing but the blocked request');
    problems.length = reported;
    rules.length = 0;

    // Step 7: the small copy held too, opened before anything shows on the page: caption, hint and buttons and no image;
    // the sharp file arrives first and the small copy never replaces it.
    hold(filesOf(climate.name));
    await send('Page.navigate', { url: 'about:blank' });
    await sleep(200);
    const dom = once('Page.domContentEventFired');
    await send('Page.navigate', { url: `${ORIGIN}/es/#germinator` });
    await dom;
    await until(() => evaluate(`document.querySelector('#germinator .hero-phone [data-role="zoom"]') !== null && document.querySelector('[data-role="viewer"]') !== null`), 'the page script');
    await evaluate(`document.querySelector('#germinator .hero-phone [data-role="zoom"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await sleep(300);
    await mark();
    await openShot(climate);
    await requested(filesOf(climate.name));
    await sleep(300);
    state = await viewerNow();
    assert.equal(state.open, true);
    assert.equal(state.title, climate.caption, 'step 7: its caption');
    assert.equal(state.hint, UI.viewer.hint.es, 'step 7: its hint');
    assert.equal(state.text, `− + × ${state.title} ${UI.viewer.hint.es}`, 'step 7: caption, hint and buttons');
    assert.deepEqual(showing(await frames(), climate.name).filter((kind) => kind !== 'none'), [], 'step 7: no image, never another screenshot');
    await requested(fullOf(climate.name));
    await arrive(fullOf(climate.name));
    await until(async () => showing(await lastFrames(1), climate.name)[0] === 'sharp', 'the sharp Germinator capture');
    await mark();
    await arrive(thumbOf(climate.name));
    await sleep(400);
    assert.deepEqual(showing(await frames(), climate.name).filter((kind) => kind !== 'sharp'), [], 'step 7: the small copy never replaces the sharp one');
    await press('Escape');
    rules.length = 0;

    // Step 8: the viewer is named after the screenshot, the same from the first frame to the sharp file.
    await hash('menu');
    await ready(recipe);
    hold(fullOf(recipe.name));
    await openShot(recipe);
    await requested(fullOf(recipe.name));
    const treeOf = async () => { const tree = await readerTree(); return { dialogs: tree.filter(({ role }) => role === 'dialog').map(({ name }) => name), images: tree.filter(({ role, name }) => role === 'image' && name === recipe.alt).length, live: tree.filter(({ role }) => ['status', 'alert', 'log'].includes(role)).length }; };
    const before = await treeOf();
    assert.deepEqual(before.dialogs, [recipe.alt], 'step 8: the dialog is named after the screenshot');
    assert.equal(before.images, 1, 'step 8: its image is described the same');
    assert.equal(before.live, 0, 'step 8: nothing is announced about the loading');
    state = await viewerNow();
    assert.equal(state.live, 0);
    await arrive(fullOf(recipe.name));
    await until(async () => showing(await lastFrames(1), recipe.name)[0] === 'sharp', 'the sharp Menú capture');
    assert.deepEqual(await treeOf(), before, 'step 8: nothing changes when the sharp file arrives');
    await press('Escape');

    // Step 9: reduced motion, step 1 again.
    await reduceMotion(true);
    try {
      await blurryThenSharp(SHOTS.recipe, 'step 9 (reduced motion)');
    } finally {
      await reduceMotion(false);
    }
  } finally {
    await network(false);
    await send('Network.setCacheDisabled', { cacheDisabled: false });
  }
});

// The turn of a figure around its vertical axis, in degrees, from its computed transform (rotateY, then a small rotate).
const YAW = `((element) => { const transform = getComputedStyle(element).transform; if (transform === 'none') return 0;
  const values = transform.match(/\\(([^)]+)\\)/)[1].split(',').map(Number);
  return values.length === 16 ? Math.sign(values[8] || values[2] * -1 || 1) * Math.acos(Math.min(1, values[10])) * 180 / Math.PI : 0; })`;
// The in-plane tilt of a figure, in degrees.
const TILT = `((element) => { const transform = getComputedStyle(element).transform; if (transform === 'none') return 0;
  const values = transform.match(/\\(([^)]+)\\)/)[1].split(',').map(Number); return Math.atan2(values[1], values[0]) * 180 / Math.PI; })`;
// A soft glow of the panel's colour behind a figure: a blurred radial gradient under it, painted by its ::before.
const GLOW = `((figure) => { const style = getComputedStyle(figure, '::before');
  return style.content !== 'none' && /radial-gradient/.test(style.backgroundImage) && /blur\\(/.test(style.filter) && Number(style.zIndex) < 0 && Number(style.opacity) <= 0.5; })`;

flow('Flow 21 — Pyzza! panel', async () => {
  const KICKER = { es: 'Gastronomía · Negocio propio · 2018–2022', en: 'Food · My own business · 2018–2022' };
  const spanish = panel('pyzza');
  const measure = () => evaluate(`(() => {
    const root = document.querySelector('#pyzza');
    const box = (element) => { const { x, y, width, height, right, bottom, top, left } = element.getBoundingClientRect(); return { x, y, width, height, right, bottom, top, left }; };
    const title = root.querySelector('h2');
    const wordmark = { text: title.innerText.replace(/\\s+/g, ''), slice: Boolean(title.querySelector('svg.slice')),
      py: getComputedStyle(title.querySelector('.py')).color, pyText: title.querySelector('.py').textContent, zza: getComputedStyle(title.querySelector('.zza')).color, zzaText: title.querySelector('.zza').textContent,
      style: getComputedStyle(title).fontStyle, weight: getComputedStyle(title).fontWeight, size: parseFloat(getComputedStyle(title).fontSize), family: getComputedStyle(title).fontFamily,
      otherFamily: getComputedStyle(document.querySelector('#turnero h2')).fontFamily };
    const kicker = root.querySelector('.kicker');
    const browser = root.querySelector('.browser');
    const bar = browser.querySelector('.bar');
    const image = browser.querySelector('img');
    const shot = image.getBoundingClientRect();
    const covered = [[.1, .1], [.5, .5], [.9, .1], [.1, .9], [.9, .9]].map(([u, v]) => { const hit = document.elementFromPoint(shot.x + shot.width * u, shot.y + shot.height * v); return Boolean(hit && browser.contains(hit)); });
    return {
      wordmark, kicker: kicker.textContent.replace(/\\s+/g, ' ').trim(), chapterColour: getComputedStyle(kicker.querySelector('.chapter')).color,
      background: getComputedStyle(root).backgroundImage, accent: getComputedStyle(root.querySelector('.to-page a')).backgroundColor,
      lead: root.querySelector('.lead').innerText, links: [...root.querySelectorAll('a')].map((link) => [link.getAttribute('href'), link.textContent, link.target]),
      gone: root.querySelectorAll('.gains, .chips, .ticket, .screens, .polaroid, li').length,
      bar: { title: bar.querySelector('.addr').textContent, controls: [...bar.querySelectorAll('.ctl i')].map((glyph) => glyph.className), dots: [...bar.querySelectorAll('i')].filter((glyph) => getComputedStyle(glyph).borderRadius === '50%').length },
      yaw: ${YAW}(browser), tilt: ${TILT}(browser), glow: ${GLOW}(root.querySelector('.art-figure')), covered,
      window: box(browser), panel: box(root), copy: box(root.querySelector('.art-copy')), shot: box(image),
      crop: [getComputedStyle(image).objectFit, getComputedStyle(image).objectPosition, getComputedStyle(image).aspectRatio]
    };
  })()`);
  const rgb = (hex) => `rgb(${[1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
  const viewerOn = async (at, language) => {
    const centre = await evaluate(`(() => { const control = document.querySelector('#pyzza [data-role="zoom"]');
      control.scrollIntoView({ block: 'center', behavior: 'instant' }); const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
    await clickAt(centre);
    await sleep(300);
    const state = await viewerNow();
    assert.equal(state.open, true, `${at}: the costing capture opens the viewer`);
    assert.equal(state.title, spanish.app.caption[language], `${at}: captioned ${spanish.app.caption[language]}`);
    assert.equal(state.alt, spanish.app.alt[language], at);
    await press('Escape');
    await sleep(150);
    assert.equal((await viewerNow()).open, false);
  };
  const common = (m, at, language) => {
    assert.equal(m.wordmark.text, 'Pyzza!', `${at}: the title is Pyzza!`);
    assert.equal(m.lead, spanish.lead[language], `${at}: the lead`);
    assert.equal(m.gone, 0, `${at}: no bullets, chips, receipt, thumbnails or polaroids`);
    assert.deepEqual(m.links, [['pyzza/', spanish.page.label[language], '']], `${at}: its one link is the page button, in the same tab`);
    assert.deepEqual(m.bar, { title: spanish.app.caption[language], controls: ['min', 'max', 'cls'], dots: 0 }, `${at}: the shared window header`);
    assert.deepEqual(m.covered, [true, true, true, true, true], `${at}: nothing over the capture`);
  };
  const desktop = async (size, language) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('pyzza'));
    const m = await measure();
    common(m, at, language);
    // Step 1: the wordmark and the label.
    assert.ok(m.wordmark.slice, `${at}: a pizza slice before the name`);
    assert.deepEqual([m.wordmark.pyText, m.wordmark.zzaText], ['Py', 'zza!'], at);
    assert.equal(m.wordmark.py, rgb('#3776AB'), `${at}: Py in Python blue`);
    assert.equal(m.wordmark.zza, rgb('#6c757d'), `${at}: zza! in grey`);
    assert.equal(m.wordmark.style, 'italic', at);
    assert.ok(Number(m.wordmark.weight) >= 700, `${at}: bold`);
    assert.notEqual(m.wordmark.family, m.wordmark.otherFamily, `${at}: not the heading font`);
    assert.ok(m.wordmark.size >= 48, `${at}: large (${m.wordmark.size}px)`);
    assert.equal(m.kicker, KICKER[language], `${at}: the label`);
    assert.equal(m.chapterColour, rgb('#ff8f66'), `${at}: Gastronomía keeps its chapter colour`);
    // Step 2: the app's dark palette.
    assert.ok(m.background.includes('rgb(43, 48, 53)') && m.background.includes('rgb(20, 23, 25)'), `${at}: dark grey #2b3035 to #141719`);
    assert.ok(/radial-gradient\(.*rgba\(220, 53, 69/.test(m.background), `${at}: a soft red glow`);
    assert.equal(m.accent, rgb('#8bbce8'), `${at}: light blue accent`);
    // Step 4: the window at the left of the copy, turned about 8deg, glowing, at least 55 % of the width and 40 % of the height.
    assert.ok(m.window.right <= m.copy.left + 1, `${at}: the window is at the left of the copy`);
    assert.ok(Math.abs(m.yaw - 8) < 1.5, `${at}: turned about 8deg (${m.yaw.toFixed(1)})`);
    assert.equal(m.glow, true, `${at}: a soft glow of the panel's colour behind it`);
    assert.ok(m.window.width >= 0.55 * m.panel.width, `${at}: ${Math.round(100 * m.window.width / m.panel.width)} % of the panel's width`);
    assert.ok(m.window.height >= 0.4 * m.panel.height, `${at}: ${Math.round(100 * m.window.height / m.panel.height)} % of the panel's height`);
    await viewerOn(at, language);
  };
  // Steps 7 and 8: below 960px the window is on top, full width and not rotated, cropped from its top left corner.
  const smaller = async (size, language, share) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('pyzza'));
    const m = await measure();
    common(m, at, language);
    assert.ok(m.window.bottom <= m.copy.top + 1, `${at}: the window is on top of the copy`);
    assert.ok(m.window.width >= m.copy.width - 2, `${at}: full width`);
    assert.ok(Math.abs(m.yaw) < 0.5 && Math.abs(m.tilt) < 0.5, `${at}: not rotated`);
    assert.deepEqual(m.crop, ['cover', '0% 0%', '1 / 1'], `${at}: the capture cropped from its top left corner`);
    if (share) assert.ok(m.window.height >= share * m.panel.height, `${at}: ${Math.round(100 * m.window.height / m.panel.height)} % of the panel's height`);
    await viewerOn(at, language);
  };

  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#pyzza' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.equal(await page.language(), language);
    // Steps 1 to 6.
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080']) await desktop(size, language);
    // Steps 7 and 8; the landscape phone may scroll, so its share is not measured.
    await smaller('768x1024', language, 0.4);
    await smaller('844x390', language, 0);
    await smaller('390x844', language, 0.25);
    await smaller('360x640', language, 0.25);
    // Step 9: every size fits one screen.
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${size} ${language}`);
    }
  }

  // Step 10: what screen readers get: the title, the capture once and its caption once.
  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#pyzza' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['360x640', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const at = `a11y ${size} ${language}`;
      const tree = await readerTree();
      assert.deepEqual(tree.filter(({ role, name }) => role === 'heading' && name.includes('Pyzza')).map(({ name }) => name), ['Pyzza!'], `${at}: the title is Pyzza! and the slice is absent`);
      assert.equal(tree.filter(({ role, name }) => ['button', 'link'].includes(role) && name.includes(spanish.app.alt[language])).length, 1, `${at}: the costing capture once`);
      assert.equal(tree.filter(({ role, name }) => role === 'image' && name === spanish.app.alt[language]).length, 1, `${at}: its image once`);
      // Read once as text (the window, a figure, is named after it too).
      assert.equal(tree.filter(({ role, name }) => role === 'StaticText' && name === spanish.app.caption[language]).length, 1, `${at}: its caption once`);
    }
  }

  // Step 11: print: the lead and the capture whole, uncropped and without the tilt.
  await open({ fresh: true, hash: '#pyzza' });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const paper = await evaluate(`(() => { const image = document.querySelector('#pyzza .browser img'); const box = image.getBoundingClientRect();
    return { lead: ${SEEN}(document.querySelector('#pyzza .lead')), header: ${SEEN}(document.querySelector('#pyzza .browser .bar')),
      whole: Math.abs(box.width / box.height - image.naturalWidth / image.naturalHeight) < 0.02, turned: getComputedStyle(document.querySelector('#pyzza .browser')).transform !== 'none' }; })()`);
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(paper, { lead: true, header: true, whole: true, turned: false }, 'print: the lead and the whole capture in its window');
});

flow('Flow 22 — Student Union classes', async () => {
  const spanish = panel('centro-estudiantes');
  const rgb = (hex) => `rgb(${[1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
  const measure = () => evaluate(`(() => {
    const root = document.querySelector('#centro-estudiantes');
    const box = (element) => { const { x, y, width, height, left, right, top, bottom } = element.getBoundingClientRect(); return { x, y, width, height, left, right, top, bottom }; };
    const eyebrow = root.querySelector('.eyebrow');
    const photo = root.querySelector('.poster-photo');
    const lead = root.querySelector('.lead');
    const link = root.querySelector('.to-page a');
    const stats = root.querySelector('.poster-stats');
    return {
      title: root.querySelector('h2').textContent, label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), chapterColour: getComputedStyle(eyebrow.querySelector('.chapter')).color,
      placeLines: root.querySelectorAll('.place, .note').length, lead: lead.textContent, leadSize: parseFloat(getComputedStyle(lead).fontSize),
      figures: [...stats.querySelectorAll(':scope > li')].map((figure) => [figure.querySelector('b').textContent, figure.textContent.slice(figure.querySelector('b').textContent.length).trim(), ${SEEN}(figure)]),
      lines: ${FIGURE_LINES}(stats),
      gone: root.querySelectorAll('.chips, .lessons, .taught, .frames, h3, [data-role="zoom"], iframe, video, embed, object').length,
      links: [...root.querySelectorAll('a')].map((item) => [item.getAttribute('href'), item.textContent, item.target]),
      photo: box(photo.querySelector('img')), photoShown: ${SEEN}(photo.querySelector('img')), photoHidden: photo.getAttribute('aria-hidden'), photoButton: photo.closest('button, a, [data-role="zoom"]') !== null || photo.querySelector('button, a') !== null,
      leadBox: box(lead), linkBox: box(link), statsBox: box(stats), screen: innerHeight, background: getComputedStyle(root).backgroundImage + ' ' + getComputedStyle(root).backgroundColor
    };
  })()`);
  const look = async (size, language) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('centro-estudiantes'));
    const m = await measure();
    // Steps 1 to 4: title, label in the UNLP colour, no place or note, the lead, two figures, one link under the lead, nothing that left the panel.
    assert.equal(m.title, spanish.title[language], `${at}: the title`);
    assert.equal(m.label, 'UNLP · CEFI · 2023–2024', `${at}: the label`);
    assert.equal(m.chapterColour, rgb('#c9a2ff'), `${at}: UNLP in its chapter colour`);
    assert.equal(m.placeLines, 0, `${at}: no place line and no note line`);
    assert.equal(m.lead, spanish.lead[language], `${at}: the lead`);
    assert.deepEqual(m.figures, spanish.stats.map(({ value, label }) => [value[language], label[language], true]), `${at}: the two figures with their lines`);
    // Step 3: two lines of text and no card, each number first in the accent and larger than its words, on one line.
    assert.equal(m.lines.bare, true, `${at}: no border, background or divider around the figure lines`);
    for (const line of m.lines.lines) assert.deepEqual([line.bare, line.first, line.colour, line.larger, line.oneLine], [true, true, rgb('#c59bff'), true, true], `${at}: "${line.number}" a line of text in the accent, larger than its words, on one line`);
    assert.equal(m.gone, 0, `${at}: no chips, course headings, class frames, video or enlargeable picture`);
    assert.deepEqual(m.links, [[spanish.page.href, spanish.page.label[language], '']], `${at}: its one link is the page button, in the same tab`);
    assert.ok(m.linkBox.top >= m.leadBox.bottom - 1, `${at}: the page button is under the lead`);
    // Step 5: the photo on top, decorative, 16:9 at most 36 % of the screen below 960px, 21:9 at most 46 % from 960px.
    assert.equal(m.photoShown, true, `${at}: the photo shows`);
    assert.ok(m.photo.bottom <= m.leadBox.top + 1, `${at}: the photo is on top`);
    assert.deepEqual([m.photoHidden, m.photoButton], ['true', false], `${at}: the photo is decorative, not a button`);
    const wide = widthOf(size) >= 960;
    const [ratio, share] = wide ? [21 / 9, 0.46] : [16 / 9, 0.36];
    assert.ok(m.photo.width / m.photo.height >= ratio - 0.03, `${at}: the photo is at least as wide as ${wide ? '21:9' : '16:9'} (${(m.photo.width / m.photo.height).toFixed(2)})`);
    assert.ok(m.photo.height <= share * m.screen + 1, `${at}: the photo takes ${Math.round(100 * m.photo.height / m.screen)} % of the screen's height`);
    // Step 1 and 7: from 960px the lead at the left and the figures at the right; below, the photo, then the copy, then the figures.
    if (wide) assert.ok(m.statsBox.left >= m.leadBox.right - 1, `${at}: the figures at the right of the lead`);
    else assert.ok(m.statsBox.top >= m.linkBox.bottom - 1, `${at}: the figures under the copy`);
    return m;
  };

  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#centro-estudiantes' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.equal(await page.language(), language);
    // Steps 1 to 6 at the desktops, 7 at the tablet and the phones.
    const sizes = {};
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080', '768x1024', '390x844', '360x640']) sizes[size] = await look(size, language);
    assert.ok(paintsDark(sizes['1440x900'].background), `${language}: the panel is dark`);
    // Clicking the photo opens nothing.
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('centro-estudiantes'));
    await clickAt(await evaluate(`(() => { const box = document.querySelector('#centro-estudiantes .poster-photo img').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`));
    await sleep(250);
    assert.equal((await viewerNow()).open, false, `${language}: clicking the photo opens nothing`);
    // Step 7: at 360x640 the lead is set smaller than at 390x844, and from 960px it is not smaller.
    assert.ok(sizes['360x640'].leadSize < sizes['390x844'].leadSize, `${language}: a smaller lead at 360x640`);
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080']) assert.ok(sizes[size].leadSize >= sizes['390x844'].leadSize, `${language}: the lead is not smaller at ${size}`);
    // Step 8: every size fits one screen, and every text keeps its contrast.
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      await scrollToPanel(panelAt('centro-estudiantes'));
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${size} ${language}`);
      assert.deepEqual(await evaluate(contrastAudit('#centro-estudiantes *')), [], `contrast ${size} ${language}`);
    }
  }
  assert.deepEqual(requests.filter((url) => /youtu|ytimg|googlevideo|ggpht/.test(url)), [], 'the page requests nothing from YouTube');

  // Step 9: what screen readers get: the lead and both figures with their lines; no video player.
  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#centro-estudiantes' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['360x640', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const at = `a11y ${size} ${language}`;
      const tree = await readerTree();
      const text = tree.map(({ name }) => name).join('\n');
      assert.ok(text.includes(spanish.lead[language]), `${at}: the lead`);
      for (const { value, label } of spanish.stats) assert.ok(text.includes(value[language]) && text.includes(label[language]), `${at}: ${value[language]} ${label[language]}`);
      assert.equal(tree.filter(({ role }) => ['video', 'Video', 'Iframe', 'iframe'].includes(role)).length, 0, `${at}: no video player`);
    }
  }

  // Step 10: print preview: the photo, the lead and the two figures.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#centro-estudiantes' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const printed = await evaluate(`[document.querySelector('#centro-estudiantes .poster-photo img'), document.querySelector('#centro-estudiantes .lead'), ...document.querySelectorAll('#centro-estudiantes .poster-stats > li')].map(${SEEN})`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(printed, [true, true, true, true], `${size}: the photo, the lead and the two figures print`);
  }
});

// ---------- Flows 23 to 29: the panel format, FAU, Mate, Curso Inicial, Restobar Friends, skills and the logo ----------

const ALL_SIZES = [...FIT_SIZES, '844x390'];
// On the landscape phone a panel may scroll (R14), so only the portrait phones, tablets and desktops are measured for fit.
const fitsAt = (size) => size !== '844x390';
const CHAPTER_COLOUR = { software: 'rgb(111, 214, 255)', hardware: 'rgb(255, 201, 77)', unlp: 'rgb(201, 162, 255)', food: 'rgb(255, 143, 102)' };
const widthOf = (size) => Number(size.split('x')[0]);
const heightOf = (size) => Number(size.split('x')[1]);

// Opens the site at a panel in one language, from a clean state.
async function openIn(language, hashOf = '', size = '1440x900') {
  await open({ fresh: true, size, hash: hashOf });
  if (language === 'en') await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), language);
}

// The label of a panel as read: its text with the spaces folded, and the colour of its chapter word.
const labelOf = (id) => evaluate(`(() => { const label = document.querySelector('#${id} .eyebrow, #${id} .kicker');
  return label ? { text: label.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(label.querySelector('.chapter') ?? label).color } : null; })()`);

const textsOf = (selector) => evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((node) => node.textContent.trim())`);
const rectOf = (selector) => evaluate(`(() => { const node = document.querySelector(${JSON.stringify(selector)}); if (!node) return null; const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; })()`);
const panelFits = async (id, at) => {
  if (fitsAt(at.split(' ')[0])) assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${at}`);
  assert.deepEqual(await evaluate(contrastAudit(`#${id} *`)), [], `contrast ${at}`);
};
// Every painted colour of a background (a colour, or a gradient's stops) is dark.
const paintsDark = (paint) => { const stops = [...paint.matchAll(/rgba?\(([^)]*)\)/g)].map(([, inside]) => inside.split(/[ ,\/]+/).map(Number)).filter(([, , , alpha = 1]) => alpha > 0); return stops.length > 0 && stops.every(([r, g, b]) => (r + g + b) / 3 < 110); };

// A link opened by a click goes to a new tab that cannot reach back: the browser's own list of targets says so.
// With `read`, the new tab is also brought to the front, and `seen` is what `read` evaluates to once it has loaded.
async function clickOpensTab(selector, { button = 'left', read } = {}) {
  const port = devtoolsPort;
  const link = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl);
  await within(new Promise((done) => { link.onopen = done; }), PATIENCE, 'the connection to the browser');
  const created = [];
  let lastTab = 0;
  const ask = (method, params = {}, sessionId) => within(new Promise((done) => { const id = ++lastTab; const listen = ({ data }) => { const message = JSON.parse(data); if (message.id === id) { link.removeEventListener('message', listen); done(message.result); } }; link.addEventListener('message', listen); link.send(JSON.stringify({ id, method, params, sessionId })); }), PATIENCE, method);
  link.addEventListener('message', ({ data }) => { const message = JSON.parse(data); if (message.method === 'Target.targetCreated') created.push(message.params.targetInfo); });
  await ask('Target.setDiscoverTargets', { discover: true });
  await sleep(200);
  created.length = 0;
  await clickOn(selector, button);
  for (let waited = 0; !created.some(({ type }) => type === 'page') && waited < 5000; waited += 100) await sleep(100);
  const info = created.find(({ type }) => type === 'page');
  assert.ok(info, `${selector} opens a new tab`);
  await sleep(200);
  let seen;
  // Closed whatever happens: a tab left open covers the site's, whose next page would never be drawn.
  try {
    if (read) {
      await ask('Target.activateTarget', { targetId: info.targetId });
      const { sessionId } = await ask('Target.attachToTarget', { targetId: info.targetId, flatten: true });
      // Until the navigation commits the tab still holds its empty first document.
      await until(async () => {
        const reply = await ask('Runtime.evaluate', { expression: `location.protocol.startsWith('http') && document.readyState === 'complete' ? (${read}) : null`, returnByValue: true }, sessionId);
        seen = reply?.result?.value;
        return Boolean(seen);
      }, `${selector}: the new tab loads`);
    }
  } finally {
    await ask('Target.closeTarget', { targetId: info.targetId });
    link.close();
  }
  if (read) await send('Page.bringToFront');
  return { ...info, seen };
}

// Follows a link that opens another page of the site in the same tab.
async function follow(selector) {
  const loaded = once('Page.loadEventFired');
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await sleep(100);
  await clickOn(selector);
  await loaded;
  await settle();
  await sleep(250);
}

// The real width of the file the browser picked for an image, which naturalWidth hides behind the srcset density.
// The address of a file both languages share, as the portfolio writes it.
const onSite = (src) => `../${src}`;
// The CV's link in the built site, in each language: its address changes with the file, so no browser keeps an old one.
const CV_ADDRESS = Object.fromEntries(Object.entries(DELIVERY.cvPdf).map(([language, file]) => [language, `../${file}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)}`]));
const fileWidth = (url) => evaluate(`fetch(${JSON.stringify(url)}).then((reply) => reply.blob()).then(createImageBitmap).then((bitmap) => bitmap.width)`);
const focusRingNow = () => evaluate(`(() => { const style = getComputedStyle(document.activeElement); return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0; })()`);

// Tab from the last control before the panel until focus lands in it; returns the controls it visits there.
async function tabThrough(id, limit = 12) {
  await evaluate(`(() => { const controls = [...document.querySelector('#${id}').previousElementSibling.querySelectorAll('a[href], button')].filter((control) => control.getClientRects().length); controls.at(-1).focus(); })()`);
  const visited = [];
  for (let step = 0; step < limit; step++) {
    await press('Tab');
    if (!(await evaluate(`document.activeElement.closest('#${id}') !== null`))) break;
    assert.equal(await focusRingNow(), true, `a visible focus ring in ${id}`);
    visited.push(await evaluate(`document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent.trim()`));
  }
  return visited;
}

flow('Flow 23 — FAU technical support panel', async () => {
  const fau = panel('fau');
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#fau'); const shown = ${SEEN};
    const box = (node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; };
    const text = (selector) => [...root.querySelectorAll(selector)].map((node) => node.textContent.trim());
    const photo = root.querySelector('.bench-photo'); const copy = root.querySelector('.bench-copy'); const lead = root.querySelector('.lead');
    const eyebrow = root.querySelector('.eyebrow');
    return { order: [...document.querySelectorAll('main > section')].map((section) => section.id), label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(eyebrow.querySelector('.chapter')).color,
      title: root.querySelector('h2').textContent, lines: root.querySelectorAll('.place, .note').length, lead: lead.textContent,
      checkTitle: root.querySelector('.order figcaption').textContent, rows: text('.order li'), ticks: [...root.querySelectorAll('.order li')].map((row) => getComputedStyle(row, '::before').content.includes('✓')),
      chips: text('.chips li'), chipsShown: shown(root.querySelector('.chips')), tiles: text('.scope li'), tilesShown: shown(root.querySelector('.scope')),
      icons: [...root.querySelectorAll('.scope li')].map((tile) => { const icon = tile.querySelector('svg'); return icon !== null && icon.getAttribute('aria-hidden') === 'true'; }),
      captions: root.querySelectorAll('.callout, .bench-photo figcaption').length, photoText: photo.innerText.trim(), alt: photo.querySelector('img').alt, loaded: photo.querySelector('img').complete && photo.querySelector('img').naturalWidth > 0,
      photoControls: photo.querySelectorAll('button, a, [data-role="zoom"]').length, links: root.querySelectorAll('a').length, buttons: root.querySelectorAll('button').length,
      outside: root.textContent.replace(eyebrow.textContent, ''), background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage,
      photoTop: box(photo), leadBox: box(lead), copyBox: box(copy) };
  })()`);
  const check = async (size, language) => {
    const at = `${size} ${language}`;
    const wide = widthOf(size) >= 720;
    const m = await read();
    // Step 1: after Centro de Estudiantes, before Restobar Friends; label, colour and title; no place or note line.
    assert.equal(m.order[m.order.indexOf('fau') - 1], 'centro-estudiantes', `${at}: after Centro de Estudiantes`);
    assert.equal(m.order[m.order.indexOf('fau') + 1], 'friends', `${at}: before Restobar Friends`);
    assert.equal(m.label, 'UNLP · CEFAU · 2022–2024', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.unlp, `${at}: in the UNLP colour`);
    assert.equal(m.title, language === 'es' ? 'Soporte técnico' : 'Technical support');
    assert.equal(m.lines, 0, `${at}: no place line and no note`);
    // Step 2: the lead.
    assert.equal(m.lead, language === 'es'
      ? 'A cargo de la infraestructura de la fotocopiadora de Arquitectura (CEFAU): renovación de equipos, mantenimiento preventivo y red lista para atención al público.'
      : 'In charge of IT infrastructure at the Architecture copy centre (CEFAU): hardware upgrades, preventive maintenance and a reliable network for the service counter.', `${at}: the lead`);
    // Step 3: the work order with four ticked rows, and no chips (R58).
    assert.equal(m.checkTitle, language === 'es' ? 'Trabajo realizado' : 'Work done', `${at}: the checklist title`);
    assert.deepEqual(m.rows, language === 'es'
      ? ['Migración de los discos a SATA', 'Reinstalación de sistemas operativos', 'Pasta térmica y limpieza de gabinetes', 'Tendido Ethernet y reorganización de red']
      : ['Drives migrated to SATA', 'Operating systems reinstalled', 'Thermal paste and case cleaning', 'Ethernet cabling and network tidy-up'], `${at}: the four rows, in order`);
    assert.deepEqual(m.ticks, [true, true, true, true], `${at}: every row ticked`);
    assert.deepEqual(m.chips, [], `${at}: no chips`);
    // Step 4: the photo framed as proof with no callout and no caption, not enlarged; four tiles with decorative icons.
    assert.deepEqual([m.captions, m.photoText], [0, ''], `${at}: no callout and no caption on or under the photo`);
    assert.equal(m.alt, language === 'es' ? 'Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé' : "The copy centre's public PC stations, with the Ethernet cabling I installed", `${at}: the photo's description`);
    assert.equal(m.loaded, true, `${at}: the photo loads`);
    assert.equal(m.photoControls, 0, `${at}: the photo opens nothing`);
    assert.deepEqual(m.tiles, language === 'es' ? ['Puestos de trabajo', 'Librería', 'Servidor de archivos', 'Plotters'] : ['Workstations', 'Bookshop', 'File server', 'Plotters'], `${at}: the four tiles`);
    assert.deepEqual(m.icons, [true, true, true, true], `${at}: each tile has a decorative icon`);
    // Step 5: no Samba, no count of machines, no link.
    assert.ok(!/samba/i.test(m.outside), `${at}: no server software named`);
    assert.ok(!/\d/.test(m.outside), `${at}: no number, so no count of machines`);
    assert.equal(m.links + m.buttons, 0, `${at}: no link and no button`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 8 to 11: what drops where.
    assert.equal(m.tilesShown, wide, `${at}: the tiles ${wide ? 'show' : 'are not shown'}`);
    if (widthOf(size) < 960) assert.ok(m.photoTop.bottom <= m.leadBox.top + 1, `${at}: the photo goes on top`);
    else assert.ok(m.photoTop.right <= m.copyBox.left + 1, `${at}: the photo at the left of the work order`);
    // Step 12: fits, with contrast.
    await panelFits('fau', at);
  };
  for (const language of ['es', 'en']) {
    await openIn(language, '#fau');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      await check(size, language);
    }
    // Step 6: the panel is dark and the label in the UNLP colour.
    await viewport('1440x900');
    assert.ok(paintsDark((await read()).background), `${language}: dark`);
    assert.equal((await read()).colour, CHAPTER_COLOUR.unlp, `${language}: the UNLP colour`);
  }
  // Step 5, the rest of the page: no Samba outside the skills, no count of machines, in the CV neither.
  await openIn('es');
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    const rest = await evaluate(`[...document.querySelectorAll('main > section:not(#conocimientos)')].map((section) => section.textContent).join(' ')`);
    assert.ok(!/samba/i.test(rest), `${language}: Samba only in the skills`);
    assert.ok(!/finanzas|personal finance/i.test(rest), `${language}: the personal finance app is named nowhere`);
    assert.ok((await evaluate(`document.querySelector('#conocimientos').textContent`)).includes('Samba'), `${language}: Samba stays in the skills list`);
  }
  const cvHtml = await (await fetch(`${ORIGIN}/${DELIVERY.cvHtml.es}`)).text();
  assert.ok(!/finanzas-personales/i.test(cvHtml), 'cv.html names no personal finance app');
  assert.equal((cvHtml.match(/samba/gi) ?? []).length, 1, 'cv.html names Samba once, in the skills chip only');
  assert.ok(/<span class="chip">Samba<\/span>/.test(cvHtml), 'and that is the general skills chip');
  assert.ok(cvHtml.includes('CEFAU'), 'cv.html has the FAU entry');
  assert.ok(!/\b(7|siete|dos|2)\s+(puestos|PCs?|plotters|m[aá]quinas)\b/i.test(cvHtml), 'cv.html counts no machines of the copy centre');
  // Steps 13: what screen readers get.
  for (const language of ['es', 'en']) {
    await openIn(language, '#fau');
    for (const size of ['360x640', '390x844', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const at = `a11y ${size} ${language}`;
      const tree = await readerTree();
      const names = tree.map(({ name }) => name);
      for (const text of [fau.lead[language], fau.checklist.title[language], ...fau.checklist.rows.map((row) => row[language]), ...fau.tiles.map((tile) => tile.name[language])]) {
        assert.ok(names.some((name) => name.toLowerCase().includes(text.toLowerCase())), `${at}: ${text}`);
      }
      assert.equal(tree.filter(({ role, name }) => (role === 'img' || role === 'image') && name === fau.photo.alt[language]).length, 1, `${at}: the photo is an image with its description`);
      assert.equal(tree.filter(({ role, name }) => role === 'button' && name.includes(fau.photo.alt[language])).length, 0, `${at}: the photo is not a button`);
    }
  }
  // Step 14: print.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#fau' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const cut = await evaluate(`${JSON.stringify(['#fau .order li', '#fau .scope li', '#fau .bench-photo img'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    const callouts = await count('#fau .callout, #fau .bench-photo figcaption');
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the checklist, the tiles and the photo print`);
    assert.equal(callouts, 0, `${size}: with no callout`);
  }
});

flow('Flow 24 — Panel labels', async () => {
  const LABELS = {
    'bdd-pipeline': ['Software · Proyecto propio · 2026', 'Software · My own project · 2026'], 'tareas-hogar': ['Software · Proyecto propio · 2026', 'Software · My own project · 2026'],
    menu: ['Software · Proyecto propio · 2026', 'Software · My own project · 2026'], disparate: ['Software · Taller literario · 2026', 'Software · Writing workshop · 2026'],
    germinator: ['Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'],
    turnero: ['UNLP · CED · 2023', 'UNLP · CED · 2023'], reibot: ['UNLP · CEFI · 2023', 'UNLP · CEFI · 2023'], cinema: ['UNLP · CEFI · 2022', 'UNLP · CEFI · 2022'],
    'curso-inicial': ['UNLP · CEFI · 2022', 'UNLP · CEFI · 2022'], 'centro-estudiantes': ['UNLP · CEFI · 2023–2024', 'UNLP · CEFI · 2023–2024'], fau: ['UNLP · CEFAU · 2022–2024', 'UNLP · CEFAU · 2022–2024'],
    friends: ['Gastronomía · Negocio familiar · 2014–2016', 'Food · Family business · 2014–2016'], pyzza: ['Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022']
  };
  const chapterOf = { 'bdd-pipeline': 'software', 'tareas-hogar': 'software', menu: 'software', disparate: 'software', germinator: 'hardware', turnero: 'unlp', reibot: 'unlp', cinema: 'unlp', 'curso-inicial': 'unlp', 'centro-estudiantes': 'unlp', fau: 'unlp', friends: 'food', pyzza: 'food' };
  const leadsOf = { 'bdd-pipeline': 'bdd-pipeline', 'tareas-hogar': 'tareas-hogar', menu: 'menu', disparate: 'disparate', germinator: 'germinator', turnero: 'turnero', reibot: 'reibot', cinema: 'cinema', 'curso-inicial': 'curso-inicial', 'centro-estudiantes': 'centro-estudiantes', fau: 'fau', friends: 'friends', pyzza: 'pyzza' };
  const barColour = () => evaluate(`getComputedStyle(document.querySelector('[data-role="progress"]')).backgroundColor`);
  for (const language of [0, 1]) {
    const code = ['es', 'en'][language];
    for (const size of ['1440x900', '390x844']) {
      await openIn(code, '', size);
      const at = `${size} ${code}`;
      // Steps 1 and 2: one label of three parts per project panel, in its chapter's colour, no place or note, an en dash between two years.
      for (const [id, texts] of Object.entries(LABELS)) {
        const label = await labelOf(id);
        assert.equal(label.text, texts[language], `${at}: ${id} label`);
        assert.equal(label.text.split(' · ').length, 3, `${at}: ${id} has three parts`);
        assert.ok(!/Encargo|Cliente|Commission|Client/.test(label.text), `${at}: ${id} no commission or client`);
        assert.equal(label.colour, CHAPTER_COLOUR[chapterOf[id]], `${at}: ${id} in the colour of its chapter`);
        assert.ok(!label.text.includes('-'), `${at}: ${id} no hyphen between years`);
      }
      assert.equal(await count('main .place, main .note'), 0, `${at}: no place line and no note anywhere`);
      // Steps 3: the four panels without a label.
      for (const id of ['hero', 'conocimientos', 'formacion', 'contacto']) assert.equal(await count(`#${id} .eyebrow, #${id} .kicker, #${id} .chapter`), 0, `${at}: ${id} carries no label`);
      assert.equal(await evaluate(`document.querySelector('#conocimientos').getAttribute('aria-labelledby')`), 'conocimientos-title', `${at}: the skills section is named by its title`);
      assert.equal(await count('#conocimientos h2'), 1, `${at}: the skills title is its only h2`);
      assert.equal(await textsOf('#conocimientos h2').then(([text]) => text.toLowerCase()), panel('conocimientos').title[code].toLowerCase());
      // Both halves of archnas and the fan controller.
      const halves = await evaluate(`[...document.querySelectorAll('#ventiladores .kicker, #ventiladores .eyebrow')].map((label) => label.textContent.replace(/\\s+/g, ' ').trim())`);
      assert.deepEqual(halves, [LABELS.germinator[language], LABELS.germinator[language]], `${at}: both halves of the fans panel`);
      // The progress bar: the UNLP colour over Turnero, the accent over education and contact.
      for (const theme of ['dark']) {
        await scrollToPanel(panelAt('turnero'));
        assert.equal(await barColour(), CHAPTER_COLOUR.unlp, `${at} ${theme}: the bar over Turnero del CED`);
        assert.ok(paintsDark(await evaluate(`getComputedStyle(document.querySelector('#turnero')).backgroundColor`)), `${at} ${theme}: Turnero stays dark`);
        const accent = 'rgb(232, 255, 89)';
        for (const id of ['formacion', 'contacto']) {
          await scrollToPanel(panelAt(id));
          const colour = await barColour();
          assert.ok(!Object.values(CHAPTER_COLOUR).includes(colour), `${at} ${theme}: the bar over ${id} is not a chapter colour (${colour})`);
          const probe = await evaluate(`(() => { const dot = document.createElement('i'); dot.style.color = ${JSON.stringify(accent)}; document.body.append(dot); const value = getComputedStyle(dot).color; dot.remove(); return value; })()`);
          assert.equal(colour, probe, `${at} ${theme}: the bar over ${id} takes the accent`);
        }
      }
      await viewport('1440x900');
    }
    // Step 4: every lead exactly as in R34, in a senior voice, with the facts of the old place and note lines.
    await openIn(code);
    const leads = await evaluate(`Object.fromEntries([...document.querySelectorAll('main > section .lead')].map((lead) => [lead.closest('section').id, lead.textContent]))`);
    for (const id of Object.keys(leadsOf)) assert.equal(leads[id], panel(id).lead[code], `${code}: the lead of ${id}`);
    const halfLeads = await textsOf('#ventiladores .lead');
    assert.deepEqual(halfLeads, [panel('ventiladores').nas.lead[code], panel('ventiladores').lead[code]], `${code}: both leads of the fans panel`);
    const everyLead = [...Object.values(leads), ...halfLeads].join('\n');
    assert.ok(!/intent[eé]|ayud[eé] a|appcita|peque[nñ]|\bunos\b|little|\bsmall\b|\btried\b|helped/i.test(everyLead), `${code}: no hedging or childish wording in any lead`);
    assert.ok(leads['bdd-pipeline'].endsWith(code === 'es' ? 'lo prueban.' : 'prove it.') && !/Estima|reabre|estimates|reopens/.test(leads['bdd-pipeline']), `${code}: the bdd-pipeline lead is its first sentence only`);
    assert.ok(!/Tareas Hogar|Pyzza|Mate|Germinator|Turnero|reiBOT/.test(leads['bdd-pipeline']), `${code}: the bdd-pipeline lead names no project`);
    // The R34 leads are one or two sentences that say what the project is and its scale or outcome.
    for (const [id, needles] of Object.entries({ turnero: ['UNLP'], 'tareas-hogar': ['AGPL-3.0'], menu: ['AGPL-3.0'], germinator: ['edge'],
      reibot: ['(CEFI)'], cinema: ['CEFI'], 'centro-estudiantes': ['(CEFI)', '2024'], fau: ['(CEFAU)'], friends: ['La Plata'], pyzza: ['Pyzza!'] })) {
      for (const needle of needles) assert.ok(leads[id].includes(needle), `${code}: the lead of ${id} says ${needle}`);
    }
    assert.ok(leads.cinema.includes('Sala CEFI') || leads.cinema.includes('CEFI room'), `${code}: Cinema CEFI keeps its room`);
    for (const id of Object.keys(leadsOf)) {
      const sentences = leads[id].split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/).filter(Boolean).length;
      assert.ok(sentences >= 1 && sentences <= 2, `${code}: the lead of ${id} has ${sentences} sentences`);
    }
    assert.ok(!/finanzas|personal finance/i.test(await evaluate(`document.body.textContent`)), `${code}: the personal finance app is named nowhere`);
  }
  // Step 5: every lead fits whole at 360x640 and 768x1024, both languages; the tight panels first.
  for (const language of ['es', 'en']) {
    await openIn(language);
    for (const size of ['360x640', '768x1024']) {
      await viewport(size);
      await settle();
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${size} ${language}`);
      for (const id of ['bdd-pipeline', 'ventiladores', 'turnero', 'cinema', 'curso-inicial', 'disparate']) {
        const cut = await evaluate(`(() => { const root = document.querySelector('#${id}'); return [...root.querySelectorAll('.lead')].filter((lead) => lead.scrollHeight > lead.clientHeight + 1 || lead.getBoundingClientRect().bottom > root.getBoundingClientRect().bottom || lead.getBoundingClientRect().right > innerWidth).length; })()`);
        assert.equal(cut, 0, `${size} ${language}: the lead of ${id} shows whole`);
      }
    }
  }
});


// The texts of a page that a typeface of the system draws, beyond the glyphs its own files do not hold: `symbols` counts, in the
// page, how many of those a `node` has.
const systemGlyphs = async (symbols) => {
  const total = await evaluate(`(() => { let next = 0; for (const node of document.querySelectorAll('body *:not(script, style, textarea)')) if ([...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()) && !node.closest('svg')) node.dataset.qaText = next++; return next; })()`);
  for (const domain of ['DOM', 'CSS']) await send(`${domain}.enable`);
  const { root } = await send('DOM.getDocument', { depth: 0 });
  const found = [];
  for (let index = 0; index < total; index++) {
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-qa-text="${index}"]` });
    const system = (await send('CSS.getPlatformFontsForNode', { nodeId })).fonts.filter(({ isCustomFont }) => !isCustomFont).reduce((sum, { glyphCount }) => sum + glyphCount, 0);
    if (!system) continue;
    const [expected, text] = await evaluate(`((node) => [${symbols}, node.textContent.slice(0, 40)])(document.querySelector('[data-qa-text="${index}"]'))`);
    if (system > expected) found.push(`${text}: ${system} glyphs`);
  }
  for (const domain of ['CSS', 'DOM']) await send(`${domain}.disable`);
  return found;
};

// The fonts the browser draws the text of an element with: the name inside each file, and whether the site serves it.
const facesDrawn = async (selector) => {
  const reported = problems.length;
  for (const domain of ['DOM', 'CSS']) await send(`${domain}.enable`);
  const { root } = await send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector });
  const { fonts } = await send('CSS.getPlatformFontsForNode', { nodeId });
  for (const domain of ['CSS', 'DOM']) await send(`${domain}.disable`);
  // The CSS domain asks for the files of the page again, from the cache alone: one the cache lacks is no failure of the page.
  assert.deepEqual(problems.splice(reported).filter((entry) => entry !== 'failed request net::ERR_CACHE_MISS'), [], 'nothing but the misses of the cache');
  return fonts.map(({ postScriptName, isCustomFont }) => [postScriptName, isCustomFont]).sort(([a], [b]) => a.localeCompare(b));
};

flow('Flow 25 — Mate, Tinta y Disparate panel', async () => {
  const mate = panel('disparate');
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#disparate'); const shown = ${SEEN};
    const text = (selector) => [...root.querySelectorAll(selector)].map((node) => node.textContent.trim());
    const eyebrow = root.querySelector('.eyebrow'); const live = root.querySelector('.mtd-live'); const figure = root.querySelector('.mtd-figure'); const copy = root.querySelector('.mtd-copy');
    const badge = root.querySelector('.built-badge'); const desk = root.querySelector('.mtd-desk');
    const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    return { order: [...document.querySelectorAll('main > section')].map((section) => section.id), label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(eyebrow.querySelector('.chapter')).color,
      title: root.querySelector('h2').textContent, markInTitle: root.querySelector('h2 .bdd-mark, h2 .built-badge, h2 img') !== null, badge: badge && [badge.querySelector('.count b').textContent, shown(badge), badge.title],
      lettering: [...root.querySelector('h2').childNodes].map((part) => { const range = document.createRange(); range.selectNodeContents(part);
        const style = getComputedStyle(part.nodeType === 3 ? part.parentElement : part); const lines = [...new Set([...range.getClientRects()].map((line) => Math.round(line.top)))];
        return { text: part.textContent.trim(), lines: lines.length, top: lines[0], face: [style.fontFamily.split(',')[0].replaceAll('"', ''), style.fontWeight, style.fontStyle].join(' ') }; }),
      words: root.innerText + ' ' + [...root.querySelectorAll('img')].map((image) => image.alt).join(' '),
      window: { address: desk.querySelector('.bar .addr').textContent, controls: desk.querySelectorAll('.bar .ctl i').length, dots: [...desk.querySelectorAll('.bar i')].filter((glyph) => getComputedStyle(glyph).borderRadius === '50%').length },
      phones: root.querySelectorAll('.mtd-phone, .android, .droid').length, lead: root.querySelector('.lead').textContent,
      gone: root.querySelectorAll('.gains, .chips, li.bullet').length,
      flow: text('.mtd-flow li'), flowShown: shown(root.querySelector('.mtd-flow')),
      live: live.textContent.trim(), href: live.getAttribute('href'), target: live.target, rel: live.rel, liveShown: shown(live), links: [...root.querySelectorAll('a')].map((link) => link.getAttribute('href')),
      page: ((link) => { const { backgroundColor, color } = getComputedStyle(link); return { text: link.textContent, target: link.target, shown: shown(link), fill: backgroundColor, ink: color, box: box(link) }; })(root.querySelector('.to-page a')),
      liveLook: [getComputedStyle(live).backgroundColor, /inset/.test(getComputedStyle(live).boxShadow)], liveBox: box(live),
      captures: [...root.querySelectorAll('img')].filter((image) => !image.closest('.built-badge')).map((image) => [String(image.closest('[aria-hidden="true"]') !== null || image.alt === ''), image.alt, image.complete && image.naturalWidth > 0]),
      zoomers: root.querySelectorAll('button, [data-role="zoom"]').length, background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage,
      figureBox: box(figure), copyBox: box(copy), leadBox: box(root.querySelector('.lead')) };
  })()`);
  const check = async (size, language) => {
    const at = `${size} ${language}`;
    const m = await read();
    const width = widthOf(size);
    const phone = width < 720 && size !== '844x390';
    // Step 1: order, label, title, no logo in it, the badge, the R34 lead.
    assert.equal(m.order[m.order.indexOf('disparate') - 1], 'menu', `${at}: after Menú`);
    assert.equal(m.order[m.order.indexOf('disparate') + 1], 'germinator', `${at}: before Germinator`);
    assert.equal(m.label, language === 'es' ? 'Software · Taller literario · 2026' : 'Software · Writing workshop · 2026', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.software, `${at}: the Software colour`);
    assert.equal(m.title, 'Mate, Tinta y Disparate');
    assert.equal(m.markInTitle, false, `${at}: no logo inside the title`);
    // Steps 1 and 8: the lettering of the site's logo, in its two lines.
    const [name, rest] = m.lettering;
    assert.deepEqual([name, rest].map(({ text, lines, face }) => [text, lines, face]), [['Mate, Tinta', 1, 'Playfair Display 900 normal'], ['y Disparate', 1, 'Playfair Display 700 italic']], `${at}: the lettering of the title`);
    assert.ok(rest.top > name.top, `${at}: "y Disparate" goes under "Mate, Tinta"`);
    assert.deepEqual(m.badge, [String(mate.scenarios), true, UI.builtWith[language]], `${at}: the badge counts ${mate.scenarios} scenarios`);
    assert.equal(m.lead, mate.lead[language]);
    assert.ok(m.lead.startsWith(language === 'es' ? 'Sitio en producción del taller de lectura y escritura de La Plata y Berisso.' : 'Live site of the reading and writing workshop in La Plata and Berisso.'), `${at}: the lead opens as R34 says`);
    // Step 2: no bullets, no chips; the publish flow; no endpoint.
    assert.equal(m.gone, 0, `${at}: no bullets and no chips`);
    assert.deepEqual(m.flow, language === 'es' ? ['Edita en Decap', 'Commit', 'GitHub Actions', 'Publicado'] : ['Edits in Decap', 'Commit', 'GitHub Actions', 'Live'], `${at}: the flow`);
    assert.ok(!m.words.includes('/admin'), `${at}: no endpoint named`);
    // Step 3: the one live link, safe.
    assert.equal(m.live, language === 'es' ? 'Visitar disparate.com.ar ↗' : 'Visit disparate.com.ar ↗', `${at}: the live link`);
    assert.equal(m.href, 'https://disparate.com.ar/');
    assert.equal(m.target, '_blank');
    assert.ok(/\bnoopener\b/.test(m.rel), `${at}: no opener`);
    assert.equal(m.liveShown, true, `${at}: the live link shows`);
    // Step 3b: before it the page button, filled in mustard; the live link outlined, beside it or, on both phones, under it.
    assert.deepEqual(m.links, ['disparate/', 'https://disparate.com.ar/'], `${at}: the panel's two links, in order`);
    assert.deepEqual([m.page.text, m.page.target, m.page.shown, m.page.fill, m.page.ink], [mate.page.label[language], '', true, 'rgb(201, 146, 42)', 'rgb(26, 46, 26)'], `${at}: the page button`);
    assert.deepEqual(m.liveLook, [NO_FILL, true], `${at}: the live link outlined, not filled`);
    for (const [what, link] of [['page button', m.page.box], ['live link', m.liveBox]]) assert.ok(link.width >= 44 && link.height >= 44, `${at}: the ${what} is ${link.width}x${link.height}`);
    if (phone) assert.ok(m.liveBox.top >= m.page.box.bottom && Math.abs(m.liveBox.left - m.page.box.left) < 1, `${at}: the live link under the page button`);
    else assert.ok(m.liveBox.left >= m.page.box.right && Math.abs(m.liveBox.top - m.page.box.top) < 1, `${at}: the live link beside the page button`);
    // Step 4: the desktop capture alone, decorative, in its window; no phone; nothing enlarges.
    assert.deepEqual(m.captures, [['true', '', true]], `${at}: one decorative capture`);
    assert.equal(m.phones, 0, `${at}: no phone over the window`);
    assert.equal(m.zoomers, 0, `${at}: the capture opens nothing`);
    assert.deepEqual(m.window, { address: 'disparate.com.ar', controls: 3, dots: 0 }, `${at}: the window wears the shared header`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 6 and 7: the figure at the left of the copy from 960px, on top below; the flow drops on the phones only.
    if (width < 960 && size !== '844x390') assert.ok(m.figureBox.bottom <= m.leadBox.top + 1, `${at}: the figure goes on top`);
    else if (width >= 960) assert.ok(m.figureBox.right <= m.copyBox.left + 1, `${at}: the figure at the left of the copy`);
    assert.equal(m.flowShown, !phone, `${at}: the flow ${phone ? 'is not shown' : 'shows'}`);
    // Step 8: fits, with contrast.
    await panelFits('disparate', at);
  };
  for (const language of ['es', 'en']) {
    await openIn(language, '#disparate');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      await check(size, language);
    }
    // Step 1: the two files of the site draw every letter of the title, and no font of the machine does.
    assert.deepEqual(await facesDrawn('#disparate h2'), [['PlayfairDisplay-Black', true], ['PlayfairDisplay-BoldItalic', true]], `${language}: the fonts that draw the title`);
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('disparate'));
    // Step 3b: Tab goes to the page button and then to the live link, and the button opens the page in this tab, in this language.
    assert.deepEqual((await tabThrough('disparate')).slice(0, 2), [mate.page.label[language], mate.live.label[language]], `${language}: the order of Tab`);
    await follow('#disparate .to-page a');
    assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/disparate/', language]);
    await openIn(language, '#disparate');
    // Step 3: the click opens the live site in a tab that cannot reach back.
    const tab = await clickOpensTab('#disparate .mtd-live');
    assert.equal(tab.canAccessOpener, false, `${language}: the live site cannot reach back`);
    assert.ok(tab.url === '' || tab.url === 'about:blank' || tab.url.startsWith('https://disparate.com.ar'), `${language}: it goes to disparate.com.ar (${tab.url})`);
    // Step 4: clicking the capture opens nothing.
    await clickOn('#disparate .mtd-desk img');
    assert.equal((await viewerNow()).open, false, `${language}: the capture opens nothing`);
  }
  // Steps 2 and 5: the four steps stand in one row at the sizes of steps 1 and 5.
  const wrapped = [];
  for (const language of ['es', 'en']) {
    await openIn(language, '#disparate');
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080']) {
      await viewport(size);
      await settle();
      const rows = await evaluate(`new Set([...document.querySelectorAll('#disparate .mtd-flow li')].map((step) => Math.round(step.getBoundingClientRect().top))).size`);
      if (rows !== 1) wrapped.push(`${size} ${language}: ${rows} rows`);
    }
  }
  // Step 9: what screen readers get at the phones: the flow steps; the capture has no name.
  for (const language of ['es', 'en']) {
    await openIn(language, '#disparate');
    for (const size of ['360x640', '390x844']) {
      await viewport(size);
      await settle();
      const tree = await readerTree();
      const names = tree.map(({ name }) => name.toLowerCase());
      for (const text of mate.flow.map((step) => step[language])) assert.ok(names.some((name) => name.includes(text.toLowerCase())), `a11y ${size} ${language}: ${text}`);
      assert.ok(!tree.some(({ role, name }) => ['img', 'image'].includes(role) && /mtd-|captura|capture|disparate/i.test(name)), `a11y ${size} ${language}: the capture carries no name`);
    }
  }
  // Step 10: print: the flow and the desktop capture in its window with its header.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#disparate' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const cut = await evaluate(`${JSON.stringify(['#disparate .mtd-flow li', '#disparate .mtd-desk img', '#disparate .mtd-desk .bar'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the flow and the desktop capture in its window print`);
  }
  assert.deepEqual(wrapped, [], 'the publish flow is four steps in a row');
});

flow('Flow 26 — Curso Inicial panel', async () => {
  const curso = panel('curso-inicial');
  const [capture] = curso.shots;
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#curso-inicial'); const shown = ${SEEN};
    const text = (selector) => [...root.querySelectorAll(selector)].map((node) => node.textContent.trim());
    const eyebrow = root.querySelector('.eyebrow, .kicker'); const zoom = root.querySelector('[data-role="zoom"]'); const image = zoom.querySelector('img'); const seal = root.querySelector('img.seal');
    const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    return { label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(eyebrow.querySelector('.chapter')).color, title: root.querySelector('h2').textContent, lead: root.querySelector('.lead').textContent,
      links: [...root.querySelectorAll('a')].map((link) => link.getAttribute('href')), notes: root.querySelectorAll('.place, .note, .repo').length, built: root.querySelectorAll('h3, table, .fc, [class*="week"], [class*="grid"]').length, zooms: root.querySelectorAll('[data-role="zoom"]').length, images: zoom.querySelectorAll('img').length,
      label2: zoom.getAttribute('aria-label'), alt: image.alt, natural: [image.naturalWidth, image.naturalHeight], image: box(image), zoom: box(zoom), loaded: image.complete && image.naturalWidth > 0, fit: getComputedStyle(image).objectFit, file: image.currentSrc,
      heads: text('.gains li > strong'), bullets: text('.gains li'), details: [...root.querySelectorAll('.gains li > span')].map(shown), chips: text('.chips li'), chipsShown: shown(root.querySelector('.chips')),
      seal: { alt: seal.alt, inZoom: zoom.contains(seal), box: box(seal), parentButton: seal.closest('button') !== null }, panel: box(root), gone: root.querySelectorAll('.gains, .chips').length, background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage,
      figureBox: box(root.querySelector('.art-figure') ?? zoom), leadBox: box(root.querySelector('.lead')), copyBox: box(root.querySelector('.art-copy') ?? root.querySelector('.lead')), headingNames: root.textContent,
      header: (() => { const bar = root.querySelector('.browser .bar'); return bar && { title: bar.querySelector('.addr').textContent, controls: bar.querySelectorAll('.ctl i').length, hidden: bar.getAttribute('aria-hidden'), shown: shown(bar), background: getComputedStyle(bar).backgroundColor }; })() };
  })()`);
  const check = async (size, language) => {
    const at = `${size} ${language}`;
    // The capture loads lazily: give it a moment before measuring so a loaded machine does not flake.
    let m = await read();
    for (let tries = 0; !m.loaded && tries < 50; tries++) { await new Promise((done) => setTimeout(done, 100)); m = await read(); }
    const width = widthOf(size);
    const phone = width < 720 && size !== '844x390';
    // Step 1: label, title, lead; no old screenshot, rotation chips, repository link or note; the one link leads to its page.
    assert.equal(m.label, 'UNLP · CEFI · 2022', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.unlp);
    assert.equal(m.title, language === 'es' ? 'Curso Inicial 2022' : 'Intro Course 2022');
    assert.equal(m.lead, curso.lead[language]);
    assert.deepEqual(m.links, ['curso-inicial/'], `${at}: its one link is its detail page (R53)`);
    assert.equal(m.gone, 0, `${at}: no bullets and no chips`);
    assert.equal(m.notes, 0, `${at}: no note and no repository`);
    // Step 2: one crisp capture of the real page, shown whole; nothing built around it.
    assert.equal(m.zooms, 1, `${at}: one capture`);
    assert.equal(m.images, 1, `${at}: only the capture's image in the window`);
    assert.deepEqual(m.header && { ...m.header, background: paintsDark(m.header.background) }, { title: 'Curso Inicial 2022 - UNLP Informática', controls: 3, hidden: 'true', shown: true, background: true }, `${at}: the shared dark window header`);
    assert.equal(m.built, 0, `${at}: no grid, week heading or class built over the capture`);
    assert.ok(!/M7A/.test(m.headingNames), `${at}: no heading for group M7A`);
    assert.equal(m.loaded, true);
    assert.ok(Math.abs(m.image.width / m.image.height - m.natural[0] / m.natural[1]) < 0.02, `${at}: the capture is shown whole, not cropped (${m.image.width}x${m.image.height} of ${m.natural})`);
    const decoded = await fileWidth(m.file);
    assert.ok(decoded >= m.image.width - 1, `${at}: sharp, one file pixel or more per screen pixel (${decoded}px file for ${m.image.width}px)`);
    // Step 3: a button named with the description.
    assert.equal(m.label2, `${language === 'es' ? 'Ampliar captura' : 'Enlarge screenshot'}: ${capture.alt[language]}`, `${at}: the button's name`);
    assert.equal(m.alt, capture.alt[language], `${at}: the image's description`);
    // Step 5: the seal.
    assert.equal(m.seal.alt, language === 'es' ? 'Ingreso 2022' : '2022 intake', `${at}: the seal`);
    assert.equal(m.seal.parentButton, false, `${at}: the seal is not a button`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 1, 2 and 7: the window at the right of the copy from 960px, on top below; its share of the panel's height.
    if (width < 960 && size !== '844x390') assert.ok(m.zoom.bottom <= m.leadBox.top + 1, `${at}: the capture goes on top`);
    else if (width >= 960) assert.ok(m.zoom.left >= m.copyBox.right - 1, `${at}: the window at the right of the copy`);
    const share = size === '844x390' ? 0 : width >= 960 ? 0.6 : width >= 720 ? 0.35 : 0.25;
    assert.ok(m.zoom.height >= share * m.panel.height - 1, `${at}: the capture takes ${Math.round(100 * m.zoom.height / m.panel.height)} % of the panel's height`);
    assert.ok(m.zoom.left >= 0 && m.zoom.right <= width + 1, `${at}: the capture is not cut sideways`);
    await panelFits('curso-inicial', at);
  };
  for (const language of ['es', 'en']) {
    await openIn(language, '#curso-inicial');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      await check(size, language);
    }
    // Steps 3 and 4: Tab to the detail link and the capture, open it, zoom, close with Escape.
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('curso-inicial'));
    const visited = await tabThrough('curso-inicial');
    assert.deepEqual(visited, [panel('curso-inicial').page.label[language], `${UI.viewer.open[language]}: ${capture.alt[language]}`], `${language}: Tab reaches the detail link and the capture, nothing else`);
    const point = await evaluate(`(() => { const control = document.querySelector('#curso-inicial [data-role="zoom"]'); control.scrollIntoView({ block: 'center', behavior: 'instant' }); const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
    await clickAt(point);
    await sleep(300);
    let viewer = await viewerNow();
    assert.equal(viewer.open, true, `${language}: the viewer opens`);
    assert.equal(viewer.focus, 'viewer-close', `${language}: focus on ×`);
    assert.equal(viewer.title, capture.alt[language], `${language}: captioned with the description`);
    assert.ok(viewer.hint.length > 0, `${language}: the usage hint`);
    assert.equal(viewer.scale, 1, `${language}: fitted at 1x`);
    for (let step = 0; step < 3; step++) await press('Plus');
    await sleep(300);
    assert.ok((await viewerNow()).scale > 1, `${language}: + zooms in`);
    await press('Escape');
    viewer = await viewerNow();
    assert.equal(viewer.open, false, `${language}: Escape closes it`);
    assert.equal(await evaluate(`document.activeElement.getAttribute('aria-label')`), `${UI.viewer.open[language]}: ${capture.alt[language]}`, `${language}: focus returns to the capture`);
    // Step 5: the seal opens nothing.
    // The seal sits over the capture and absorbs the click: its exact centre is on the capture, and nothing opens.
    const centre = await evaluate(`(() => { const seal = document.querySelector('#curso-inicial img.seal').getBoundingClientRect(); const zoom = document.querySelector('#curso-inicial [data-role="zoom"]').getBoundingClientRect(); const x = seal.x + seal.width / 2; const y = seal.y + seal.height / 2;
      return { x, y, onCapture: x > zoom.left && x < zoom.right && y > zoom.top && y < zoom.bottom, beside: { x: zoom.left + zoom.width / 2, y: zoom.top + zoom.height / 2 } }; })()`);
    assert.equal(centre.onCapture, true, `${language}: the seal's centre is over the capture`);
    await clickAt(centre);
    assert.equal((await viewerNow()).open, false, `${language}: the seal's centre opens nothing`);
    await clickAt(centre.beside);
    assert.equal((await viewerNow()).open, true, `${language}: the capture beside the seal still opens the viewer`);
    await press('Escape');
    assert.equal((await viewerNow()).open, false, `${language}: Escape closes it again`);
    assert.ok(paintsDark((await read()).background), `${language}: the panel is dark`);
  }
  // Step 8: on a phone, a tap opens the viewer and closing it returns to the capture.
  await openIn('es', '#curso-inicial', '390x844');
  const phonePoint = await evaluate(`(() => { const control = document.querySelector('#curso-inicial [data-role="zoom"]'); control.scrollIntoView({ block: 'center', behavior: 'instant' }); const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
  await tap(phonePoint.x, phonePoint.y);
  await sleep(300);
  assert.equal((await viewerNow()).open, true, 'the tap opens the viewer');
  await press('Escape');
  assert.equal((await viewerNow()).open, false);
  // Step 12: what screen readers get at the phones.
  for (const language of ['es', 'en']) {
    await openIn(language, '#curso-inicial');
    for (const size of ['360x640', '390x844']) {
      await viewport(size);
      await settle();
      const tree = await readerTree();
      const names = tree.map(({ name }) => name.toLowerCase());
      assert.equal(tree.filter(({ role, name }) => role === 'button' && name === `${UI.viewer.open[language]}: ${capture.alt[language]}`).length, 1, `a11y ${size} ${language}: the capture's description`);
      assert.ok(!names.includes('curso inicial 2022 - unlp informática'), `a11y ${size} ${language}: the window header is absent`);
    }
  }
  // Step 13: print.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#curso-inicial' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const cut = await evaluate(`${JSON.stringify(['#curso-inicial [data-role="zoom"] img', '#curso-inicial .browser', '#curso-inicial .browser .bar', '#curso-inicial img.seal'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the capture in its window with its header, and the seal, print`);
  }
});

flow('Flow 27 — Restobar Friends panel', async () => {
  const friends = panel('friends');
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#friends'); const eyebrow = root.querySelector('.eyebrow'); const frame = root.querySelector('.rb-frame'); const image = frame.querySelector('img');
    const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    return { label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(eyebrow.querySelector('.chapter')).color, title: root.querySelector('h2').textContent, lead: root.querySelector('.lead').textContent,
      chips: [...root.querySelectorAll('.chips li')].map((node) => node.textContent.trim()), chipsShown: [...root.querySelectorAll('.chips li')].every(${SEEN}),
      alt: image.alt, file: image.currentSrc, hidden: frame.getAttribute('aria-hidden'), controls: root.querySelectorAll('a, button, [data-role="zoom"]').length, loaded: image.complete && image.naturalWidth > 0, natural: image.naturalWidth, frame: box(frame), image: box(image),
      framed: getComputedStyle(frame).borderRadius !== '0px' || getComputedStyle(frame).outlineStyle !== 'none' || getComputedStyle(frame).boxShadow !== 'none', isImg: image.tagName === 'IMG', bg: getComputedStyle(frame).backgroundImage,
      images: [...root.querySelectorAll('img')].length,
      background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage, lead2: box(root.querySelector('.lead')), copy: box(root.querySelector('.rb-copy')) };
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language, '#friends');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const m = await read();
      assert.equal(m.label, language === 'es' ? 'Gastronomía · Negocio familiar · 2014–2016' : 'Food · Family business · 2014–2016', `${at}: the label`);
      assert.equal(m.colour, CHAPTER_COLOUR.food);
      assert.equal(m.title, 'Restobar Friends');
      assert.equal(m.lead, friends.lead[language]);
      assert.ok(m.lead.includes('La Plata'), `${at}: La Plata`);
      assert.deepEqual(m.chips, language === 'es' ? ['Servicio', 'Cocina', 'Barra', 'Sonido en vivo', 'Soporte técnico'] : ['Service', 'Kitchen', 'Bar', 'Live sound', 'Tech support'], `${at}: the chips`);
      assert.equal(m.images, 1, `${at}: the photo is the panel's only image`);
      assert.equal(m.chipsShown, true, `${at}: nothing drops`);
      // The photo is the protagonist: a sharp, framed image that opens nothing and has no name.
      assert.equal(m.isImg, true);
      assert.equal(m.bg, 'none', `${at}: the photo is not a background`);
      assert.equal(m.loaded, true);
      const decoded = await fileWidth(m.file);
      assert.ok(decoded >= m.image.width - 1, `${at}: sharp (${decoded}px file for ${m.image.width}px)`);
      assert.equal(m.framed, true, `${at}: framed`);
      assert.equal(m.controls, 0, `${at}: the photo opens nothing`);
      assert.deepEqual([m.alt, m.hidden], ['', 'true'], `${at}: the photo has an empty name`);
      assert.ok(paintsDark(m.background), `${at}: dark`);
      if (widthOf(size) < 960 && size !== '844x390') assert.ok(m.frame.bottom <= m.lead2.top + 1, `${at}: the photo goes on top`);
      else if (widthOf(size) >= 960) assert.ok(m.frame.left >= m.copy.right - 1, `${at}: the photo at the right of the copy`);
      await panelFits('friends', at);
    }
    await viewport('1440x900');
    await scrollToPanel(panelAt('friends'));
    await clickOn('#friends .rb-frame img');
    assert.equal((await viewerNow()).open, false, `${language}: clicking the photo opens nothing`);
    const tree = await readerTree();
    assert.ok(!tree.some(({ role, name }) => role === 'img' && /friends|baile|dance/i.test(name)), `${language}: the photo has no name in the tree`);
    assert.ok(paintsDark((await read()).background), `${language}: the panel is dark`);
  }
});

flow('Flow 28 — Skills panel', async () => {
  const skills = panel('conocimientos');
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#conocimientos'); const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    const tools = [...root.querySelectorAll('.sk-rows dd span')];
    const rows = [...root.querySelectorAll('.sk-rows dd')].map((dd) => { const kids = [...dd.children]; const left = dd.getBoundingClientRect().left;
      const tops = [...new Set(kids.map((node) => Math.round(node.getBoundingClientRect().top)))];
      return { lefts: kids.map((node) => Math.round(node.getBoundingClientRect().left - left)), perRow: Math.max(...tops.map((top) => kids.filter((node) => Math.round(node.getBoundingClientRect().top) === top).length)) }; });
    return { label: root.querySelectorAll('.eyebrow, .kicker, .chapter').length, title: root.querySelector('h2').textContent, head: box(root.querySelector('.sk-head')), rowsBox: box(root.querySelector('.sk-rows')),
      langs: [...root.querySelectorAll('.langs figcaption')].map((node) => node.textContent),
      // Each language: whether its logo and its name are in view, where the name stands, and whether it is whole, on one line.
      langNames: [...root.querySelectorAll('.langs li')].map((item) => { const [logo, name] = [item.querySelector('img'), item.querySelector('figcaption')]; const [a, b, own] = [logo, name, item].map(box);
        const middle = (part) => [(part.left + part.right) / 2, (part.top + part.bottom) / 2]; const level = (axis) => Math.abs(middle(a)[axis] - middle(b)[axis]) <= 1.5;
        const text = document.createRange(); text.selectNodeContents(name); const ink = text.getBoundingClientRect();
        return { seen: ${SEEN}(logo) && ${SEEN}(name), stands: b.left >= a.right && level(1) ? 'beside' : b.top >= a.bottom && level(0) ? 'under' : 'elsewhere', whole: text.getClientRects().length === 1 && ink.left >= own.left - 1 && ink.right <= own.right + 1 }; }),
      langLefts: [...new Set([...root.querySelectorAll('.langs li')].map((item) => Math.round(item.getBoundingClientRect().left - root.querySelector('.sk-rows dd').getBoundingClientRect().left)))],
      spoken: root.querySelector('.spoken').textContent,
      names: [...root.querySelectorAll('.sk-rows dt')].map((node) => node.textContent), toolText: tools.map((node) => node.textContent),
      colours: [...new Set(tools.map((node) => getComputedStyle(node).color))], weights: [...new Set(tools.map((node) => getComputedStyle(node).fontWeight))], sizes: [...new Set(tools.map((node) => getComputedStyle(node).fontSize))],
      backgrounds: [...new Set(tools.map((node) => getComputedStyle(node).backgroundColor))], wrap: [...new Set(tools.map((node) => getComputedStyle(node).whiteSpace))],
      oneLine: tools.every((node) => node.getBoundingClientRect().height < parseFloat(getComputedStyle(node).fontSize) * 1.9), clipped: tools.filter((node, index) => { const range = document.createRange(); range.selectNodeContents(node); const ink = range.getBoundingClientRect(); const next = tools[index + 1]; return ink.right > innerWidth - 8 || ink.left < 0 || (next && Math.abs(next.getBoundingClientRect().top - node.getBoundingClientRect().top) < 2 && ink.right > next.getBoundingClientRect().left); }).length,
      rows, accent: getComputedStyle(root.querySelector('.sk-rows dd')).color, background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage, h2s: root.querySelectorAll('h2').length };
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language, '#conocimientos');
    const expected = skills.groups.flatMap((group) => group.items.map((item) => item[language]));
    for (const theme of ['dark']) {
      for (const size of ALL_SIZES) {
        await viewport(size);
        await settle();
        const at = `${size} ${language} ${theme}`;
        const m = await read();
        // Step 1: no label, the title, the languages and the spoken languages on the left, the rows on the right.
        assert.equal(m.label, 0, `${at}: no label`);
        assert.equal(m.h2s, 1);
        assert.equal(m.title, language === 'es' ? 'Con qué trabajo' : 'What I work with');
        assert.deepEqual(m.langs, ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'HTML / CSS'], `${at}: the language logos`);
        for (const [index, name] of m.langNames.entries()) assert.deepEqual(name, { seen: true, stands: widthOf(size) >= 720 ? 'under' : 'beside', whole: true }, `${at}: the logo of ${m.langs[index]} with its name`);
        if (widthOf(size) < 720) assert.deepEqual(m.langLefts, [...new Set(m.rows.flatMap((row) => row.lefts))], `${at}: the languages in the columns of the tools`);
        assert.deepEqual(m.names, skills.groups.map((group) => group.title[language]), `${at}: one row per field`);
        assert.deepEqual(m.toolText, expected, `${at}: every tool, nothing dropped`);
        if (widthOf(size) >= 960) assert.ok(m.rowsBox.left >= m.head.right - 1, `${at}: two columns, the rows on the right`);
        else assert.ok(m.rowsBox.top >= m.head.bottom - 1, `${at}: the columns stack`);
        // Step 2: every tool in the accent colour, none bolder, larger or highlighted; three per row in aligned columns, on one line.
        assert.equal(m.colours.length, 1, `${at}: one colour for every tool (${m.colours})`);
        assert.equal(m.weights.length, 1, `${at}: none bolder`);
        assert.equal(m.sizes.length, 1, `${at}: none larger`);
        assert.deepEqual(m.backgrounds, ['rgba(0, 0, 0, 0)'], `${at}: none highlighted`);
        assert.deepEqual(m.wrap, ['nowrap'], `${at}: no name wraps`);
        assert.ok(m.oneLine && m.clipped === 0, `${at}: every tool on one line, none cut`);
        assert.ok(m.rows.every((row) => row.perRow <= 3), `${at}: at most three per row`);
        assert.ok(new Set(m.rows.flatMap((row) => row.lefts)).size <= 3, `${at}: three fixed columns (${[...new Set(m.rows.flatMap((row) => row.lefts))]})`);
        assert.ok(paintsDark(m.background), `${at}: the panel is dark`);
        // Steps 5 and 6: contrast, and the fit.
        await panelFits('conocimientos', at);
      }
    }
  }
});


flow('Flow 29 — bdd-pipeline logo', async () => {
  const BUILT = UI.builtWith;
  const SEAL_LINES = { es: ['Construido con', 'bdd-pipeline'], en: ['Built with', 'bdd-pipeline'] };
  // The project badges and the hero's quality seal, a link with its words (R40); Contacto carries none.
  const BADGED = ['tareas-hogar', 'menu', 'disparate', 'germinator'];
  const DARK_PLATE = 'bdd-logo.svg';
  const LIGHT_PLATE = 'bdd-logo-light.svg';
  const PLATINUM_PLATE = 'bdd-logo-platinum.svg';
  const read = () => evaluate(`(() => {
    const seen = ${SEEN};
    const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    const plate = (mark) => [...mark.querySelectorAll('img')].filter((image) => getComputedStyle(image).display !== 'none').map((image) => image.getAttribute('src').split('/').pop());
    const focusable = (mark) => mark.querySelectorAll('a, button, [tabindex]').length + (mark.hasAttribute('tabindex') ? 1 : 0) + (mark.closest('a, button') ? 1 : 0);
    const insignia = document.querySelector('#bdd-pipeline .bdd-mark.insignia');
    const title = document.getElementById('bdd-pipeline-title');
    const seal = document.querySelector('#hero .bdd-mark.mini');
    // What a badge must not cover: the panel's text, line by line, and its captures and links.
    const content = (section, badge) => {
      const boxes = [];
      const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const holder = node.parentElement;
        if (!node.textContent.trim() || badge.contains(holder) || !seen(holder) || holder.closest('.art-bg, .ghost')) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        boxes.push(...[...range.getClientRects()].filter((rect) => rect.width > 1 && rect.height > 1).map((rect) => ({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, what: node.textContent.trim().slice(0, 24) })));
      }
      for (const node of section.querySelectorAll('img, a, [data-role="zoom"], .chips li')) {
        if (badge.contains(node) || node.contains(badge) || !seen(node) || node.closest('.art-bg')) continue;
        boxes.push({ ...box(node), what: node.tagName + '.' + node.className });
      }
      return boxes;
    };
    const badges = Object.fromEntries([...document.querySelectorAll('.built-badge')].map((badge) => {
      const section = badge.closest('section'); const heading = section.querySelector('h2'); const logo = [...badge.querySelectorAll('.badge-logo img')].find((image) => getComputedStyle(image).display !== 'none');
      const style = getComputedStyle(badge);
      return [section.id, { box: box(badge), count: badge.querySelector('.count b').textContent, lines: [...badge.querySelectorAll('.count-text > *')].map((line) => [line.textContent, seen(line)]),
        title: badge.getAttribute('title'), plate: plate(badge), logo: logo && box(logo), logoHidden: badge.querySelector('.badge-logo').getAttribute('aria-hidden'), focusable: focusable(badge), shown: seen(badge),
        inTitle: heading.contains(badge), row: badge.parentElement.classList.contains('title-row'), heading: box(heading), section: box(section), position: style.position, border: style.borderTopStyle, shadow: style.boxShadow,
        background: style.backgroundColor, ink: getComputedStyle(badge.querySelector('.count-text span')).color, last: [...section.querySelectorAll('*')].filter((node) => seen(node) && !badge.contains(node) && node !== badge && !node.contains(badge)).filter((node) => { const me = badge.getBoundingClientRect(); const other = node.getBoundingClientRect(); return other.top > me.top + 1 && other.left < me.right && other.right > me.left; }).map((node) => node.tagName + '.' + node.className + ' ' + Math.round(node.getBoundingClientRect().top) + '/' + Math.round(badge.getBoundingClientRect().top)),
        covers: content(section, badge).filter((other) => { const me = badge.getBoundingClientRect(); return !(me.right <= other.left || me.left >= other.right || me.bottom <= other.top || me.top >= other.bottom); }).map((other) => other.what) }];
    }));
    return { insignia: { box: box(insignia), name: insignia.getAttribute('aria-label'), role: insignia.getAttribute('role'), plate: plate(insignia), before: insignia.nextElementSibling?.id ?? insignia.parentElement.nextElementSibling?.id,
        beside: insignia.getBoundingClientRect().right <= title.getBoundingClientRect().left && insignia.getBoundingClientRect().bottom > title.getBoundingClientRect().top, above: insignia.getBoundingClientRect().bottom <= title.getBoundingClientRect().top + 1,
        focusable: focusable(insignia), shown: seen(insignia) },
      seal: (() => { const link = seal.closest('a'); const text = link.querySelector('.seal-text'); const range = document.createRange(); range.selectNodeContents(text);
        const lines = [...range.getClientRects()].filter((rect) => rect.width > 2); const mark = seal.getBoundingClientRect();
        const words = [...text.childNodes].map((node) => { const own = document.createRange(); own.selectNodeContents(node); return { text: node.textContent.trim(), ink: getComputedStyle(node.nodeType === 3 ? text : node).color, ...box(own) }; });
        return { box: box(seal), link: box(link), words, text: link.textContent, overrides: [link, ...link.querySelectorAll('*'), link.parentElement].filter((node) => ['title', 'aria-label', 'role'].some((name) => node.hasAttribute(name))).length,
          above: mark.bottom <= Math.min(...lines.map((line) => line.top)), beside: mark.right <= Math.min(...lines.map((line) => line.left)) && mark.top < Math.max(...lines.map((line) => line.bottom)),
          plate: plate(seal), filter: getComputedStyle(seal).filter, shown: seen(seal) && seen(text), section: box(link.closest('section')), margin: document.querySelector('#hero h1').getBoundingClientRect().left }; })(),
      badges, marks: document.querySelectorAll('.bdd-mark').length, panelsWith: [...new Set([...document.querySelectorAll('.bdd-mark, .built-badge')].map((mark) => mark.closest('section').id))].sort(),
      hero: [...document.querySelectorAll('#hero :is(h1, .role, .sub, .facts > div, .controls a, .controls button)')].filter(seen).map(box),
      lead: document.querySelector('#bdd-pipeline .lead').textContent, scroll: document.documentElement.scrollWidth - innerWidth };
  })()`);
  const clear = (mark, others) => others.every((other) => mark.right <= other.left || mark.left >= other.right || mark.bottom <= other.top || mark.top >= other.bottom);
  const sizes = [...ALL_SIZES, '600x900', '601x900'];
  for (const language of ['es', 'en']) {
    await openIn(language);
    for (const size of sizes) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const m = await read();
      const width = widthOf(size);
      const short = size === '360x640';
      const phoneWide = width < 720 && size !== '844x390';
      // Step 1: the insignia, 120px above the title (72px on the tall phone, 44px beside the title on the short one), named bdd-pipeline.
      const side = short ? 44 : phoneWide ? 72 : 120;
      assert.equal(m.insignia.before, 'bdd-pipeline-title', `${at}: the insignia opens the title row`);
      assert.deepEqual([m.insignia.box.width, m.insignia.box.height], [side, side], `${at}: the insignia size`);
      assert.equal(short ? m.insignia.beside : m.insignia.above, true, `${at}: the insignia ${short ? 'beside' : 'above'} the title`);
      assert.deepEqual([m.insignia.role, m.insignia.name], ['img', 'bdd-pipeline'], `${at}: named bdd-pipeline`);
      assert.equal(m.lead, panel('bdd-pipeline').lead[language], `${at}: the lead whole`);
      // Steps 2 and 3: a badge on exactly Tareas Hogar, Mate and Germinator, with its count, its lines, its platinum logo and the tooltip.
      assert.deepEqual(Object.keys(m.badges).sort(), [...BADGED].sort(), `${at}: the badges are on the right panels`);
      assert.equal(m.marks, 2, `${at}: the insignia and the seal are the only marks`);
      assert.deepEqual(m.panelsWith, ['bdd-pipeline', 'hero', ...BADGED].sort(), `${at}: no other panel carries a logo`);
      const compact = width <= 600;
      for (const [id, badge] of Object.entries(m.badges)) {
        assert.equal(badge.count, String(panel(id).scenarios), `${at}: ${id} counts ${panel(id).scenarios}`);
        assert.deepEqual(badge.lines, [[UI.badge.scenarios[language], true], [UI.badge.verified[language], !compact]], `${at}: ${id} lines`);
        assert.equal(badge.title, BUILT[language], `${at}: ${id} tooltip`);
        assert.deepEqual(badge.plate, [PLATINUM_PLATE], `${at}: ${id} platinum plate`);
        assert.equal(badge.logoHidden, 'true', `${at}: ${id} logo hidden from readers`);
        assert.deepEqual([badge.logo.width, badge.logo.height], compact ? [30, 30] : [46, 46], `${at}: ${id} logo size`);
        assert.ok(badge.shown, `${at}: ${id} shows`);
        assert.equal(badge.inTitle, false, `${at}: ${id} badge is not inside the title`);
        assert.equal(badge.focusable, 0, `${at}: ${id} takes no focus and is no link`);
        if (compact) {
          assert.ok(badge.row && badge.box.left >= badge.heading.right - 1 && badge.box.top < badge.heading.bottom && badge.box.bottom > badge.heading.top, `${at}: ${id} compact, beside the title`);
        } else {
          // Menú's phone stands at the right, so from 960px its badge sits at the bottom left (R40, R57).
          if (id === 'menu' && width >= 960 && size !== '844x390') assert.ok(badge.box.left >= badge.section.left && badge.box.bottom <= badge.section.bottom && badge.box.left < badge.section.left + width / 4, `${at}: ${id} at the panel's bottom left`);
          else assert.ok(badge.box.right <= badge.section.right && badge.box.bottom <= badge.section.bottom && badge.box.right > badge.section.right - width / 4, `${at}: ${id} at the panel's bottom right`);
        }
        assert.ok(badge.box.left >= 0 && badge.box.right <= width, `${at}: ${id} not cut sideways`);
        // Step 7: clear of the panel's content.
        assert.deepEqual(badge.covers, [], `${at}: ${id} badge covers nothing`);
      }
      // Step 5: the hero's seal: its logo at 48px with a soft shadow, its two lines under it, and no tooltip or name but its words.
      assert.deepEqual([m.seal.box.width, m.seal.box.height], [48, 48], `${at}: the seal's logo at 48px`);
      assert.deepEqual([m.seal.words.map(({ text }) => text), m.seal.text, m.seal.overrides], [SEAL_LINES[language], BUILT[language], 0], `${at}: the seal says what it is, with no tooltip`);
      assert.ok(m.seal.above && m.seal.words[0].bottom <= m.seal.words[1].top + 1, `${at}: the logo over its two lines`);
      assert.match(m.seal.filter, /drop-shadow/, `${at}: the seal's soft shadow`);
      assert.ok(m.seal.shown && m.seal.link.right <= m.seal.section.right && m.seal.link.bottom <= m.seal.section.bottom && m.seal.link.left > m.seal.section.right - 130, `${at}: the seal at the hero's bottom right`);
      // Step 6: the whole seal clear of the hero's content, and of the figure (Flow 7 measures the other sizes the same way).
      assert.ok(m.hero.length >= 5 && clear(m.seal.link, m.hero), `${at}: the seal sits clear of every text and button of the hero`);
      assert.deepEqual((await evaluate(HERO)).covered, [], `${at}: nothing of the hero covered`);
      // Step 8: the insignia takes no focus.
      assert.equal(m.insignia.focusable, 0, `${at}: the insignia takes no focus`);
      // Step 9: plates.
      assert.deepEqual(m.insignia.plate, [LIGHT_PLATE], `${at}: the insignia, light plate`);
      assert.deepEqual(m.seal.plate, [LIGHT_PLATE], `${at}: the seal, light plate`);
      // Step 13: the panels still fit one screen.
      assert.ok(m.scroll <= 0, `${at}: no sideways scroll`);
      if (fitsAt(size) && sizes.indexOf(size) < ALL_SIZES.length) assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${at}`);
    }
  }
  // Step 5: on the short upright phones the logo stands beside its two lines.
  for (const language of ['es', 'en']) {
    await openIn(language);
    for (const size of ['375x550', '360x560']) {
      await viewport(size);
      await settle();
      const { seal } = await read();
      assert.deepEqual([seal.beside, seal.above, seal.box.width, seal.box.height, seal.words.map(({ text }) => text)], [true, false, 48, 48, SEAL_LINES[language]], `${size} ${language}: the logo beside its two lines`);
    }
    // Step 5: a click opens the bdd-pipeline page, in the same tab and language.
    await open({ size: '1440x900' });
    const loaded = once('Page.loadEventFired');
    await clickOn('[data-role="site-seal"]');
    await loaded;
    await settle();
    assert.equal(await evaluate('location.pathname'), `/${language}/bdd-pipeline/`, `${language}: where the seal leads`);
  }
  // Step 8: clicks and Tab skip the logos, all but the hero's seal, which is a link.
  await openIn('es');
  for (const id of ['bdd-pipeline', ...BADGED]) {
    await scrollToPanel(panelAt(id));
    await clickOn(`#${id} :is(.bdd-mark, .built-badge)`);
    assert.equal((await viewerNow()).open, false, `${id}: the logo opens nothing`);
    assert.equal(await evaluate(`document.activeElement.closest('.bdd-mark, .built-badge')`), null, `${id}: the logo takes no focus`);
  }
  await evaluate(`document.querySelector('main').firstElementChild.querySelector('a, button')?.focus()`);
  let sealed = 0;
  for (let step = 0; step < 120; step++) {
    await press('Tab');
    const landed = await evaluate(`(() => { const node = document.activeElement; return { logo: Boolean(node?.closest('.bdd-mark, .built-badge') || node?.querySelector('.bdd-mark, .built-badge') && node !== document.body), seal: node?.dataset.role === 'site-seal', ring: getComputedStyle(node).outlineStyle }; })()`);
    assert.equal(landed.logo, landed.seal, 'Tab lands on no logo but the seal');
    if (landed.seal) { sealed++; assert.equal(landed.ring, 'solid', 'the seal shows its ring'); }
  }
  assert.ok(sealed >= 1, 'Tab reaches the seal');
  // Step 10: a stored light theme changes nothing.
  const before = await read();
  await evaluate(`localStorage.setItem('cv-theme', 'light')`);
  await reload();
  const after = await read();
  assert.equal(await page.theme(), undefined, 'no theme attribute');
  assert.deepEqual([after.insignia.plate, after.seal.plate, Object.values(after.badges).map((badge) => badge.plate)], [before.insignia.plate, before.seal.plate, Object.values(before.badges).map((badge) => badge.plate)], 'every logo keeps its plate');
  assert.ok(paintsDark(await evaluate(`getComputedStyle(document.querySelector('#hero')).backgroundColor + ' ' + getComputedStyle(document.body).backgroundColor`)), 'the hero stays dark');
  // The plates themselves.
  const dark = await (await fetch(`${ORIGIN}/assets/site/${DARK_PLATE}`)).text();
  const pale = await (await fetch(`${ORIGIN}/assets/site/${LIGHT_PLATE}`)).text();
  const platinum = await (await fetch(`${ORIGIN}/assets/site/${PLATINUM_PLATE}`)).text();
  // The plate and the BDD ink are gradients: read the solid stops (rims and auras fade, so they carry opacity) of what each fill or stroke points at.
  const stops = (svg, attribute) => [...svg.matchAll(new RegExp(`${attribute}="url\\(#([\\w-]+)\\)"`, 'g'))]
    .map(([, id]) => svg.match(new RegExp(`<linearGradient[^>]*id="${id}"[\\s\\S]*?</linearGradient>`))?.[0] ?? '')
    .filter((body) => body && !body.includes('stop-opacity'))
    .flatMap((body) => [...body.matchAll(/stop-color="(#[0-9a-f]{6})"/gi)].map((match) => match[1].toLowerCase()));
  assert.ok(stops(dark, 'fill').includes('#0f172a') && stops(dark, 'stroke')[0] === '#ffffff', 'the dark plate: navy with white BDD');
  assert.ok(stops(pale, 'fill').includes('#f1f5f9') && stops(pale, 'stroke')[0] === '#0f172a', 'the light plate: near-white with navy BDD');
  assert.ok(/linearGradient/.test(platinum), 'the platinum plate: a metallic gradient');
  // Step 11: the badge's count and lines read on its dark box.
  for (const language of ['es', 'en']) {
    await openIn(language);
    assert.deepEqual(await evaluate(contrastAudit('.built-badge *')), [], `${language}: the badge's count and lines contrast`);
  }
  // Steps 4 and 14: what screen readers get.
  for (const language of ['es', 'en']) {
    await openIn(language);
    for (const size of ['360x640', '390x844', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const tree = await readerTree();
      // Line boxes repeat their text's words (InlineTextBox): count each text once.
      const names = tree.filter(({ role }) => role !== 'InlineTextBox').map(({ name }) => name.trim()).filter(Boolean);
      assert.equal(tree.filter(({ role, name }) => (role === 'img' || role === 'image') && name === 'bdd-pipeline').length, 1, `a11y ${size} ${language}: the insignia`);
      assert.equal(tree.filter(({ role, name }) => role === 'link' && name === BUILT[language]).length, 1, `a11y ${size} ${language}: the seal, a link, once`);
      assert.equal(tree.filter(({ role, name }) => (role === 'img' || role === 'image') && name === BUILT[language]).length, 0, `a11y ${size} ${language}: the seal's logo is not read`);
      for (const id of BADGED) {
        const parts = [String(panel(id).scenarios), UI.badge.scenarios[language], UI.badge.verified[language]];
        // The tree lists nodes in no guaranteed order: each part is read, as text; the DOM keeps them in order.
        assert.deepEqual(parts.filter((part) => !names.includes(part)), [], `a11y ${size} ${language}: ${id} read as "${parts.join(' ')}"`);
      }
      assert.equal(names.filter((name) => name === UI.badge.verified[language]).length, 4, `a11y ${size} ${language}: each badge's second line once`);
    }
  }
  // Step 15: print, with the dark plate on every logo; badges in the flow with no box.
  for (const [language, size] of [['es', '1440x900'], ['es', '390x844'], ['en', '1440x900']]) {
    await openIn(language, '', size);
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const printed = await read();
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(printed.seal.filter, 'none', `${size}: the seal prints without its shadow`);
    assert.ok(printed.insignia.shown && printed.seal.shown, `${size}: the insignia and the seal print`);
    assert.deepEqual([printed.insignia.plate, printed.seal.plate], [[DARK_PLATE], [DARK_PLATE]], `${size}: dark plates`);
    assert.deepEqual(printed.seal.words.map(({ text, ink }) => [text, ink]), SEAL_LINES[language].map((line) => [line, 'rgb(17, 17, 17)']), `${size} ${language}: the seal's two lines in dark ink`);
    assert.ok(printed.seal.margin < widthOf(size) / 10, `${size} ${language}: the name starts at the left margin (${printed.seal.margin})`);
    for (const { left } of [printed.seal.box, ...printed.seal.words]) assert.ok(Math.abs(left - printed.seal.margin) <= 1, `${size} ${language}: the seal starts at the left margin, with the name (${left} against ${printed.seal.margin})`);
    for (const id of BADGED) {
      const badge = printed.badges[id];
      assert.ok(badge.shown, `${size}: the ${id} badge prints`);
      assert.deepEqual(badge.plate, [DARK_PLATE], `${size}: ${id} prints with the dark plate`);
      assert.deepEqual([badge.position, badge.border, badge.shadow, badge.ink], ['static', 'none', 'none', 'rgb(17, 17, 17)'], `${size}: ${id} in the flow, dark ink, no box or shadow`);
      assert.deepEqual(badge.lines.map(([, shown]) => shown), [true, true], `${size}: ${id} both lines print`);
      // A print preview at a desktop width keeps two columns: the badge ends its own column.
      assert.deepEqual(badge.last, [], `${size}: ${id} stands at the end of its panel`);
    }
  }
  // Step 16: every plate comes from the site itself, and nothing leaves it.
  await open({ fresh: true });
  await evaluate(`document.querySelectorAll('.bdd-mark img, .built-badge img').forEach((image) => { image.loading = 'eager'; })`);
  await sleep(300);
  const loaded = await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name)`);
  for (const file of [LIGHT_PLATE, PLATINUM_PLATE]) assert.ok(loaded.some((url) => url === `${ORIGIN}/assets/site/${file}`), `${file} loads from the site`);
  assert.deepEqual(loaded.filter((url) => !url.startsWith(ORIGIN)), [], 'no request leaves the site');
}, { seconds: 30 });

flow('Flow 30 — bdd-pipeline panel: the detail button, no repository link, no terminal', async () => {
  const REPO = 'github.com/reimonlp/bdd-pipeline';
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#bdd-pipeline'); const link = root.querySelector('a'); const lead = root.querySelector('.lead'); const loop = root.querySelector('.loop');
    const box = (node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; };
    // How much of a link's own box a finger reaches: nothing else answers inside it. On whole pixels: the browser rounds a point between two.
    const reach = (node) => { node.scrollIntoView({ block: 'center', behavior: 'instant' }); const { left, top, bottom } = node.getBoundingClientRect(); let own = 0;
      for (let y = Math.round(top); y < Math.round(bottom); y += 1) if (node.contains(document.elementFromPoint(left + 20, y))) own += 1; return own; };
    return { links: root.querySelectorAll('a').length, text: link.textContent, href: link.getAttribute('href'), shown: ${SEEN}(link), link: box(link), fill: getComputedStyle(link).backgroundColor, reach: reach(link), lead: box(lead), loop: box(loop), leadText: lead.textContent,
      terminal: root.querySelectorAll('.term').length, words: root.innerText };
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language, '#bdd-pipeline');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const m = await read();
      assert.deepEqual([m.links, m.text, m.href, m.shown, m.fill], [1, panel('bdd-pipeline').page.label[language], 'bdd-pipeline/', true, 'rgb(52, 211, 153)'], `${at}: the detail button shows, the panel's only link`);
      assert.ok(!m.words.includes(REPO), `${at}: the repository is not named`);
      assert.ok(m.link.top >= m.lead.bottom - 1 && m.link.left < m.lead.right, `${at}: under the lead`);
      assert.ok(m.link.bottom <= m.loop.top + 1 || m.loop.left >= m.link.right - 1, `${at}: before the case (above it, or with the case in the next column)`);
      assert.ok(m.link.right - m.link.left >= 44 && m.reach >= 44, `${at}: the link answers on 44px (${m.reach})`);
      assert.equal(m.terminal, 0, `${at}: no terminal window`);
      assert.ok(!/terminal|bdd-pipeline gate|acceptance-mutate/i.test(m.words), `${at}: nothing names a terminal or a command`);
      assert.equal(m.leadText, panel('bdd-pipeline').lead[language], `${at}: the one-sentence lead`);
      await panelFits('bdd-pipeline', at);
    }
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('bdd-pipeline'));
    const visited = await tabThrough('bdd-pipeline');
    assert.deepEqual(visited, [panel('bdd-pipeline').page.label[language]], `${language}: Tab reaches the detail link only`);
    // Step 1: the label and the place after the hero; the button's ink is dark on the emerald fill. Step 6: its contrast, in both languages.
    assert.deepEqual(await evaluate(`(() => { const root = document.querySelector('#bdd-pipeline'); const link = root.querySelector('a');
      return [root.previousElementSibling.id, root.querySelector('.eyebrow, .kicker').textContent.trim(), getComputedStyle(link).color]; })()`),
      ['hero', panel('bdd-pipeline').eyebrow[language], 'rgb(2, 44, 34)'], `${language}: after the hero, its label, dark ink on the button`);
    assert.deepEqual(await evaluate(contrastAudit('#bdd-pipeline *')), [], `${language}: the panel's text, the button included, has 4.5 to 1`);
    // Step 7: the reader's tree names the link and no terminal or command, and the print preview shows the link and names neither.
    const tree = await readerTree();
    assert.ok(tree.some(({ role, name }) => role === 'link' && name === panel('bdd-pipeline').page.label[language]), `${language}: the accessibility tree lists the detail button as a link`);
    assert.ok(!tree.some(({ name }) => /bdd-pipeline gate|acceptance-mutate/.test(name)), `${language}: no command in the tree`);
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const onPaper = await evaluate(`({ shown: ${SEEN}(document.querySelector('#bdd-pipeline a')), text: document.querySelector('#bdd-pipeline').innerText })`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.ok(onPaper.shown && !/terminal|bdd-pipeline gate|acceptance-mutate|github\.com/i.test(onPaper.text), `${language}: the print preview shows the link and names no terminal, command or repository`);
    await follow('#bdd-pipeline .to-page a');
    assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/bdd-pipeline/', language], `${language}: the project page opens in the same tab`);
    const back = once('Page.loadEventFired');
    await evaluate('history.back()');
    await Promise.race([back, sleep(1500)]);
    await sleep(300);
    assert.equal(await evaluate(PATH_NAME), '/', `${language}: Back returns to the portfolio`);
  }
  await open({ fresh: true, hash: '#bdd-pipeline' });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await seenAll('#bdd-pipeline a');
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(printed, [true], 'the detail link prints');
});

flow('Flow 31 — Window frames', async () => {
  const read = () => evaluate(`(() => {
    const bars = [...document.querySelectorAll('.bar')].filter(${SEEN});
    return bars.map((bar) => { const frame = bar.parentElement; const style = getComputedStyle(bar); const radius = (node) => node ? parseFloat(getComputedStyle(node).borderTopLeftRadius) : 0;
      return { id: bar.closest('section').id, title: bar.querySelector('.addr').textContent, controls: [...bar.querySelectorAll('.ctl i')].map((glyph) => glyph.className),
        dots: [...bar.querySelectorAll('i')].filter((glyph) => getComputedStyle(glyph).borderRadius === '50%').length, paint: style.backgroundColor + ' ' + style.color,
        height: bar.getBoundingClientRect().height, frameWidth: frame.getBoundingClientRect().width, frameRadius: radius(frame),
        inner: ['.ctl i', '.addr'].map((selector) => radius(bar.querySelector(selector))),
        // What the header and the capture round is the window's own corner, whether the window cuts them to it or they follow it.
        ends: [bar, ...frame.querySelectorAll('[data-role="zoom"], img')].map((node) => { const style = getComputedStyle(node); const top = node === bar;
          const own = ['TopLeft', 'TopRight'].map((side) => parseFloat(style['border' + side + 'Radius'])); const other = ['BottomLeft', 'BottomRight'].map((side) => parseFloat(style['border' + side + 'Radius']));
          const [outer, inner] = top ? [own, other] : [other, own]; const cut = getComputedStyle(frame).overflow === 'hidden';
          return inner.every((value) => value === 0) && outer.every((value) => cut ? value === 0 : value > 0 && value <= radius(frame)); }) }; });
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language);
    const heights = {};
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const bars = await read();
      const ids = bars.map((bar) => bar.id);
      assert.deepEqual(ids, ['disparate', 'curso-inicial', 'pyzza'], `${at}: the window frames`);
      const titles = { disparate: 'disparate.com.ar', 'curso-inicial': 'Curso Inicial 2022 - UNLP Informática', pyzza: panel('pyzza').app.caption[language] };
      for (const bar of bars) {
        assert.equal(bar.title, titles[bar.id], `${at}: ${bar.id} header`);
        assert.deepEqual([bar.controls, bar.dots], [['min', 'max', 'cls'], 0], `${at}: ${bar.id} glyphs, no dots`);
        assert.ok(bar.frameRadius > 0 && bar.inner.every((radius) => radius === 0) && bar.ends.every(Boolean), `${at}: ${bar.id} only the outer corners are rounded`);
        heights[`${bar.id} ${size}`] = [bar.height, bar.frameWidth];
      }
      assert.equal(new Set(bars.map((bar) => bar.paint)).size, 1, `${at}: one header style`);
      assert.deepEqual(await evaluate(contrastAudit('.bar *', { hidden: true })), [], `${at}: the header text contrasts`);
      // Step 5: Pyzza!'s window turned about 8deg from 960px and not rotated below; the seal over Curso Inicial's window; the Mate window alone.
      const figures = await evaluate(`(() => { const pizza = document.querySelector('#pyzza .browser'); const seal = document.querySelector('#curso-inicial img.seal').getBoundingClientRect();
        const window = document.querySelector('#curso-inicial .browser').getBoundingClientRect(); const desk = document.querySelector('#disparate .mtd-desk').getBoundingClientRect(); const copy = document.querySelector('#disparate .mtd-copy').getBoundingClientRect();
        return { yaw: ${YAW}(pizza), tilt: ${TILT}(pizza), sealOver: seal.left < window.right && seal.right > window.left && seal.top < window.bottom && seal.bottom > window.top,
          matePhones: document.querySelectorAll('#disparate .android, #disparate .mtd-phone').length, mateLeft: desk.right <= copy.left + 1, mateTop: desk.bottom <= copy.top + 1 }; })()`);
      const desktop = widthOf(size) >= 960;
      if (desktop) assert.ok(Math.abs(figures.yaw - 8) < 1.5, `${at}: Pyzza!'s window turned about 8deg (${figures.yaw.toFixed(1)})`);
      else assert.ok(Math.abs(figures.yaw) < 0.5 && Math.abs(figures.tilt) < 0.5, `${at}: Pyzza!'s window not rotated`);
      assert.equal(figures.sealOver, true, `${at}: the seal over the Curso Inicial window`);
      assert.equal(figures.matePhones, 0, `${at}: no phone over the Mate window`);
      if (size !== '844x390') assert.equal(desktop ? figures.mateLeft : figures.mateTop, true, `${at}: the Mate window ${desktop ? 'at the left of the copy' : 'on top'}`);
    }
    // The header scales with its figure.
    for (const id of ['disparate', 'curso-inicial']) {
      const [wide, narrow] = [heights[`${id} 1440x900`], heights[`${id} 360x640`]];
      if (wide[1] > narrow[1] + 20) assert.ok(wide[0] > narrow[0], `${language}: ${id} header smaller on a narrower figure (${wide} / ${narrow})`);
    }
  }
  // Step 6: in the accessibility tree the Curso Inicial header and the Mate figure are absent.
  await open({ fresh: true });
  const tree = await readerTree();
  assert.ok(!tree.some(({ name }) => name === 'Curso Inicial 2022 - UNLP Informática'), 'the Curso Inicial header is not read');
  assert.ok(!tree.some(({ name }) => name === 'disparate.com.ar'), 'the Mate window is not read');
  // Step 7: the three windows print with their headers, as on screen.
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await evaluate(`[...document.querySelectorAll('.bar')].filter(${SEEN}).map((bar) => bar.closest('section').id)`);
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(printed, ['disparate', 'curso-inicial', 'pyzza'], 'the Mate, Curso Inicial and Pyzza! windows print with their headers');
});

flow('Flow 32 — Tareas Hogar and Germinator copy', async () => {
  const tareas = panel('tareas-hogar');
  const germinator = panel('germinator');
  const read = () => evaluate(`(() => { const seen = ${SEEN};
    const box = (node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; };
    const part = (id) => { const root = document.querySelector('#' + id); const figure = root.querySelector('.hero-phone'); const link = root.querySelector('.to-page a'); const own = link.getBoundingClientRect();
      return { lead: root.querySelector('.lead').textContent, callout: root.querySelector('.callout')?.textContent ?? null, gone: root.querySelectorAll('.why, .chips, .gains, li.bullet').length,
        link: [link.textContent, link.getAttribute('href'), link.target, seen(link), own.width >= 44 && own.height >= 44], links: root.querySelectorAll('a').length,
        captures: [...root.querySelectorAll('[data-role="zoom"] img')].map((image) => [image.getAttribute('src'), image.closest('.droid') !== null, seen(image)]),
        caption: [root.querySelector('.hero-phone figcaption')?.textContent, seen(root.querySelector('.hero-phone figcaption'))],
        specs: [...root.querySelectorAll('.specs > div')].map((row) => [row.querySelector('dt').textContent, row.querySelector('dd').textContent, /mono/i.test(getComputedStyle(row.querySelector('dd')).fontFamily)]),
        yaw: ${YAW}(figure.querySelector('.droid')), glow: ${GLOW}(figure), figure: box(figure), copy: box(root.querySelector('.spot-copy, .bp-copy')) }; };
    return { tareas: part('tareas-hogar'), germinator: part('germinator') }; })()`);
  for (const language of ['es', 'en']) {
    await openIn(language, '#tareas-hogar');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const { tareas: t, germinator: g } = await read();
      const desktop = widthOf(size) >= 960;
      // Steps 1 and 2: Tareas Hogar: the lead, the callout and the page button; one capture in its phone, its caption neither shown nor read; no bullets or chips.
      assert.equal(t.lead, tareas.lead[language], `${at}: the Tareas Hogar lead`);
      assert.equal(t.callout, tareas.callout[language], `${at}: the callout`);
      assert.equal(t.gone, 0, `${at}: Tareas Hogar has no bullets and no chips`);
      assert.deepEqual(t.link, [tareas.page.label[language], tareas.page.href, '', true, true], `${at}: the Tareas Hogar page button`);
      assert.deepEqual(t.captures, [[onSite(tareas.shots[0].src), true, true]], `${at}: one capture, whole in its phone`);
      assert.equal(t.caption[1], false, `${at}: the Tareas Hogar caption is not shown`);
      if (desktop) {
        assert.ok(t.figure.right <= t.copy.left + 1, `${at}: the phone at the left of the copy`);
        assert.ok(Math.abs(t.yaw - 12) < 2, `${at}: turned about 12deg toward the copy (${t.yaw.toFixed(1)})`);
        assert.equal(t.glow, true, `${at}: a soft glow behind the phone`);
      } else if (size !== '844x390') assert.ok(t.copy.bottom <= t.figure.top + 1, `${at}: the copy first, then the phone`);
      // Step 3: Germinator: the lead, three spec rows in monospace, the page button; the live climate capture with its caption; no bullets or chips.
      assert.equal(g.lead, germinator.lead[language], `${at}: the Germinator lead`);
      assert.deepEqual(g.specs, germinator.specs.map(({ key, val }) => [key[language], val[language], true]), `${at}: the three spec rows`);
      assert.equal(g.gone, 0, `${at}: Germinator has no bullets and no chips`);
      assert.deepEqual(g.link, [germinator.page.label[language], 'germinator/', '', true, true], `${at}: the Germinator page button, in the same tab`);
      assert.equal(g.links, 1, `${at}: the page button is the Germinator panel's only link`);
      assert.deepEqual(g.captures, [[onSite(germinator.shots[0].src), true, true]], `${at}: the live climate capture in its phone`);
      assert.deepEqual(g.caption, [germinator.shots[0].caption[language], size !== '360x640'], `${at}: the Germinator caption ${size === '360x640' ? 'drops' : 'shows'}`);
      if (desktop) assert.ok(g.figure.left >= g.copy.right - 1, `${at}: the Germinator capture at the right`);
      // Step 4: both panels fit one screen.
      await panelFits('tareas-hogar', at);
      await panelFits('germinator', at);
    }
    // Step 1: the viewer opens the Tareas Hogar capture with its caption; the caption is not read on the page.
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('tareas-hogar'));
    const names = (await readerTree()).filter(({ role }) => role === 'StaticText').map(({ name }) => name);
    assert.ok(!names.includes(tareas.shots[0].caption[language]), `${language}: the Tareas Hogar caption is not read`);
    await clickOn('#tareas-hogar [data-role="zoom"]');
    await sleep(300);
    assert.equal((await viewerNow()).title, tareas.shots[0].caption[language], `${language}: the viewer is captioned ${tareas.shots[0].caption[language]}`);
    await press('Escape');
    await sleep(150);
  }
  // Step 3: the Germinator page button prints.
  await open({ fresh: true, hash: '#germinator' });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await seen('#germinator .to-page a');
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.equal(printed, true, 'the Germinator page button prints');
});

flow('Flow 33 — Android phone', async () => {
  const read = () => evaluate(`(() => {
    const phones = [...document.querySelectorAll('.android')];
    return phones.map((phone) => { const screen = phone.querySelector('.screen-area'); const box = screen.getBoundingClientRect(); const style = getComputedStyle(phone);
      return { id: phone.closest('section').id, parts: ['.status', '.cam', '.sig', '.wifi', '.bat', '.screen-area', '.gesture'].filter((selector) => !phone.querySelector(selector)),
        omni: phone.querySelector('.omni')?.textContent.trim() ?? null, bar: phone.querySelector('.bar, .ctl') !== null, ratio: box.height / box.width, phoneRatio: phone.getBoundingClientRect().height / phone.getBoundingClientRect().width,
        width: phone.getBoundingClientRect().width, bezel: parseFloat(style.paddingTop), radius: parseFloat(style.borderTopLeftRadius),
        hidden: [...phone.querySelectorAll('.status, .omni, .gesture')].every((node) => node.closest('[aria-hidden="true"]')), shown: ${SEEN}(phone) }; });
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language);
    const bezels = {};
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const phones = await read();
      assert.deepEqual(Object.fromEntries([...new Set(phones.map((phone) => phone.id))].map((id) => [id, phones.filter((phone) => phone.id === id).length])),
        { 'tareas-hogar': 1, menu: 1, germinator: 1, reibot: 1 }, `${at}: 4 phones, Mate has none`);
      assert.equal(await count('.device, .notch'), 0, `${at}: no other phone mockup`);
      for (const [index, phone] of phones.entries()) {
        const name = `${at}: ${phone.id} phone ${index}`;
        assert.deepEqual(phone.parts, [], `${name}: every part`);
        assert.equal(phone.omni, null, `${name}: no address pill`);
        assert.equal(phone.bar, false, `${name}: no window header`);
        assert.ok(phone.hidden, `${name}: the bars are hidden from readers`);
        // On the short phone reiBOT's phone takes the height left and runs past the panel's edge (R46), so it has no phone proportions to keep.
        if (phone.id === 'reibot') assert.ok(Math.abs(phone.phoneRatio - 19.5 / 9) < 0.15 || !phone.shown || ['844x390', '360x640'].includes(size), `${name}: phone proportions (${phone.phoneRatio.toFixed(2)})`);
        else assert.ok(phone.ratio > (phone.id === 'menu' ? 1.9 : 2) && phone.ratio < 2.3, `${name}: a tall, narrow screen (${phone.ratio.toFixed(2)})`);
        bezels[`${phone.id}${index} ${size}`] = [phone.bezel, phone.width];
      }
    }
    for (const key of Object.keys(bezels).filter((name) => name.endsWith(' 1440x900'))) {
      const [wide, narrow] = [bezels[key], bezels[key.replace('1440x900', '360x640')]];
      // The phone's parts follow its width up to a cap the larger phones reach: never larger on a narrower phone.
      if (narrow && wide[1] > narrow[1] + 10) assert.ok(key.startsWith('reibot') ? wide[0] >= narrow[0] : wide[0] > narrow[0], `${language}: ${key} bezel scales with the phone (${wide} / ${narrow})`);
    }
  }
  // Step 5 and 6: the captures open whole in the viewer; each is a named button.
  await openIn('es');
  for (const [scope, item] of [['#tareas-hogar', panel('tareas-hogar')], ['#menu', panel('menu')], ['#germinator', panel('germinator')]]) {
    await scrollToPanel(panelAt(scope.slice(1)));
    await clickOn(`${scope} .android [data-role="zoom"]`);
    await sleep(250);
    const state = await viewerNow();
    assert.equal(state.open, true, `${scope}: the capture opens the viewer`);
    assert.equal(state.alt, item.shots[0].alt.es, `${scope}: the whole capture`);
    await press('Escape');
    assert.equal(await page.focused(), 'zoom', `${scope}: focus returns`);
  }
  const tree = await readerTree();
  for (const shot of ['tareas-hogar', 'menu', 'germinator'].flatMap((id) => panel(id).shots)) assert.ok(tree.some(({ role, name }) => role === 'button' && name === `Ampliar captura: ${shot.alt.es}`), `the button for ${shot.alt.es}`);
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await seenAll('.android');
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.ok(printed.length === 4 && printed.every(Boolean), 'every phone prints');
});

flow('Flow 34 — reiBOT panel', async () => {
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#reibot'); const phone = root.querySelector('.rb-phone'); const head = root.querySelector('.wa-head'); const seen = ${SEEN};
    const box = (node) => { const { left, right, top, bottom, width } = node.getBoundingClientRect(); return { left, right, top, bottom, width }; };
    return { width: Math.round(phone.getBoundingClientRect().width), phone: box(phone), panel: box(root), lead: box(root.querySelector('.lead')),
      head: [head.querySelector('.back') !== null, head.querySelector('img') !== null, head.querySelector('b').textContent, head.querySelector('small').textContent, head.querySelectorAll('.acts i').length],
      headBox: box(head), first: box(root.querySelector('.chat > li')), input: root.querySelector('.wa-input span').textContent, send: root.querySelector('.wa-input i') !== null,
      eye: seen(root.querySelector('.eye')), chips: seen(root.querySelector('.chips')), chipTexts: [...root.querySelectorAll('.chips li')].map((chip) => chip.textContent.trim()),
      feats: root.querySelectorAll('.feats').length, links: [...root.querySelectorAll('a')].map((link) => [link.getAttribute('href'), link.textContent, link.target]), copy: box(root.querySelector('.art-copy')), inputBox: box(root.querySelector('.wa-input')), last: box(root.querySelector('.chat > li:last-child')),
      named: (() => { const { left, top, width, height } = head.querySelector('b').getBoundingClientRect(); return head.contains(document.elementFromPoint(left + width / 2, top + height / 2)); })(),
      chatBox: box(root.querySelector('.chat')),
      messages: [...root.querySelectorAll('.chat li')].map(seen), quotes: [...root.querySelectorAll('.chat blockquote')].map(seen), background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage };
  })()`);
  const desktopWidth = { '1024x768': 274, '1280x720': 274, '1366x768': 274, '1440x900': 274, '1920x1080': 274, '768x1024': 196, '390x844': 216, '360x640': 216 };
  for (const language of ['es', 'en']) {
    await openIn(language, '#reibot');
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const m = await read();
      assert.deepEqual(m.head, [true, true, 'reiBOT', 'en línea', 3], `${at}: the WhatsApp header, in Spanish`);
      assert.deepEqual([m.input, m.send], ['Mensaje', true], `${at}: the input bar`);
      assert.equal(m.width, desktopWidth[size], `${at}: the phone width`);
      // Step 2: four chips and the page button, its only link; no feature list.
      assert.deepEqual(m.chipTexts, ['Node.js', 'Express', 'MongoDB', 'Puppeteer'], `${at}: the four chips`);
      assert.deepEqual(m.links, [[panel('reibot').page.href, panel('reibot').page.label[language], '']], `${at}: the page button, its only link`);
      assert.equal(m.feats, 0, `${at}: no feature list`);
      assert.ok(m.messages.every(Boolean) && m.quotes.every(Boolean), `${at}: the whole conversation, quotes included`);
      assert.ok(m.first.top >= m.headBox.bottom - 1, `${at}: the chat stays under the phone's header`);
      if (widthOf(size) >= 720) {
        assert.equal(m.eye, true, `${at}: the eye behind the phone`);
        if (widthOf(size) >= 960) assert.ok(m.phone.right <= m.copy.left + 1, `${at}: the figure at the left of the copy`);
      } else {
        assert.ok(m.phone.top >= m.lead.bottom - 1, `${at}: the copy stays on top`);
        assert.ok(m.phone.bottom >= m.panel.bottom - 1 && m.headBox.top >= m.panel.top && m.headBox.bottom <= m.panel.bottom, `${at}: the phone rises from the bottom edge, its header in view`);
        assert.equal(m.chips, size !== '360x640', `${at}: the chips ${size === '360x640' ? 'are not shown' : 'show'}`);
        if (size === '360x640') assert.ok(m.inputBox.top >= m.panel.bottom - 1 && m.last.bottom <= m.panel.bottom, `${at}: the input bar past the bottom edge, the newest message in view`);
      }
      assert.ok(paintsDark(m.background), `${at}: dark`);
      await panelFits('reibot', at);
    }
    await viewport('844x390');
    await settle();
    const landscape = await read();
    assert.equal(landscape.named, true, `844x390 ${language}: no message covers the phone's header`);
    assert.ok(landscape.last.bottom <= landscape.chatBox.bottom + 1, `844x390 ${language}: the newest message in view`);
    const tree = await readerTree();
    assert.ok(tree.some(({ role, name }) => role === 'list' && name === panel('reibot').chat.label[language]), `${language}: the chat is announced`);
    assert.equal(await evaluate(`[...document.querySelectorAll('#reibot .chat li')].every((item) => item.lang === 'es')`), true, `${language}: each message in Spanish`);
  }
  await open({ fresh: true, hash: '#reibot' });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = { chat: await seen('#reibot .chat'), phone: await seen('#reibot .android'), chips: await seen('#reibot .chips'), eye: await seen('#reibot .eye'), head: await seen('#reibot .wa-head'), input: await seen('#reibot .wa-input') };
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(printed, { chat: true, phone: true, chips: true, eye: false, head: false, input: false }, 'print: the chat in its phone and the chips; no eye, header or input bar');
});

// Opens a project page in a language through its toggle, as a visitor: the choice is the one the portfolio stores.
// The texts of a page's data as the page shows them: on a layout of its own the section names carry no number (R52, R55, R56).
const shownStrings = (data) => {
  const names = new Map(data.sections.map((section) => [section.name.es, sectionName(section)]));
  return pageStrings(data).map((pair) => names.get(pair.es) ?? pair);
};

const projectPageAt = (path) => async (language, options = {}) => {
  await open({ fresh: true, path, ...options });
  if (language === 'en') await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), language);
};

flow('Flow 35 — bdd-pipeline project page', async () => {
  const PATH = 'bdd-pipeline/';
  const REPOSITORY = 'https://github.com/reimonlp/bdd-pipeline';
  const [EMERALD, SLATE, WHITE, AMBER] = ['rgb(52, 211, 153)', 'rgb(148, 163, 184)', 'rgb(255, 255, 255)', 'rgb(255, 227, 161)'];
  const data = projectPage('bdd-pipeline');
  const how = data.sections.find((section) => section.steps);
  const gates = data.sections.find((section) => section.cards);
  const speed = data.sections.find((section) => section.rows);
  const used = data.sections.find((section) => section.uses);
  const plain = (text) => text.replaceAll('`', '').replace(/\s+/g, ' ').trim();
  const openPage = projectPageAt(PATH);
  const rows = () => evaluate(`[...document.querySelectorAll('main .loop [data-row]')].map((row) => row.dataset.state)`);

  // Step 1: first visit in Spanish, dark slate, with its title, description and favicon.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, description: document.querySelector('meta[name="description"]').content,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('h1 em')).color })`);
  assert.deepEqual([first.lang, first.title, first.description, first.icon], ['es', 'bdd-pipeline — reimon.dev', data.description.es, '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(2, 6, 23)', EMERALD]);
  assert.ok(first.glow.includes('rgb(30, 41, 59)'), 'the slate glow');

  // Step 2: one stored language for both pages, switched on either.
  await openIn('en', '#bdd-pipeline');
  const software = await evaluate(`getComputedStyle(document.querySelector('#bdd-pipeline .chapter')).color`);
  await follow('#bdd-pipeline .to-page a');
  assert.equal(await page.language(), 'en', 'the page opens in the portfolio\'s language');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused(), await evaluate('document.activeElement.ariaLabel')], ['es', 'language-toggle', 'Switch language to English']);
  await reload();
  assert.equal(await page.language(), 'es', 'the language holds');
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#bdd-pipeline', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('bdd-pipeline').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 15: every text of the data in this language, none of the other, and no name, phone or endpoint.
    const body = plain(await evaluate(`document.title + ' ' + document.querySelector('meta[name="description"]').content + ' ' + document.body.textContent`));
    for (const pair of shownStrings(data)) {
      assert.ok(body.includes(plain(pair[language])), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(plain(pair[other])), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:/i, `${language}: neither the author's name nor a phone`);
    assert.equal(hasForbiddenText(source), false);
    // Steps 6, 7, 13 and 14: nothing that ages with the project, no count of scenarios and no numbered name.
    assert.doesNotMatch(body, /\bcommits\b[^.]*\d+ (?:semanas|weeks)|\d+ (?:semanas|weeks|commits)|Node(?:\.js)? ?v?\d|\d (?:escenarios|scenarios)|0[1-6] ·/i, `${language}: no figure that ages, no scenario count, no section number`);

    // Step 4: the grid on the page's own ground, the ghost in three lines, the copy in the panel's order and the chain with no frame.
    const hero = await evaluate(`(() => { const css = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo); const caption = css('.bd-case figcaption');
      return { grid: css('body').backgroundSize.split(', ').filter((size) => size === '36px 36px').length, ghost: [document.querySelector('.bd-ghost').innerText.trim().split(/\\n/), document.querySelector('.bd-ghost').getAttribute('aria-hidden')],
        copy: [...document.querySelector('.bd-copy').children].map((node) => ['.kicker', '.bdd-mark', 'h1', '.pitch', '.actions'].find((name) => node.matches(name))),
        chapter: css('.bd-copy .kicker .chapter').color, plates: [...document.querySelectorAll('.bd-copy .bdd-mark img')].filter((img) => getComputedStyle(img).display !== 'none').map((img) => img.src.split('/').at(-1)), word: document.querySelector('h1 em').textContent,
        frame: [document.querySelectorAll('.bd-case .bar').length, css('.bd-case').borderTopWidth, css('.bd-case').backgroundColor],
        caption: [document.querySelector('.bd-case figcaption').textContent, caption.textTransform, /JetBrains Mono/.test(caption.fontFamily), caption.color, document.querySelector('.bd-case figcaption').getBoundingClientRect().top >= document.querySelector('.bd-case .loop').getBoundingClientRect().bottom] }; })()`);
    assert.deepEqual(hero, { grid: 2, ghost: [['Given', 'When', 'Then'], 'true'], copy: ['.kicker', '.bdd-mark', 'h1', '.pitch', '.actions'], chapter: software, plates: ['bdd-logo-light.svg'], word: 'pipeline',
      frame: [0, '0px', 'rgba(0, 0, 0, 0)'], caption: [how.caption[language], 'uppercase', true, SLATE, true] }, `${language}: the hero is the panel's`);

    // Step 6: the run's summary: four checks on one panel with a green rule, none in a box of its own.
    const summary = await evaluate(`(() => { const list = document.querySelector('.bd-checks'); const style = getComputedStyle(list);
      return { rule: [style.borderLeftWidth, style.borderLeftColor], snug: list.getBoundingClientRect().width < list.parentElement.getBoundingClientRect().width,
        lines: [...list.children].map((item) => { const own = getComputedStyle(item); const number = getComputedStyle(item.querySelector('b')); const check = getComputedStyle(item, '::before');
          return [item.textContent.replace(/\\s+/g, ' ').trim(), check.content, check.color, number.color, Number(number.fontWeight) >= 600, /JetBrains Mono/.test(own.fontFamily), own.borderTopWidth, own.backgroundColor, own.boxShadow]; }) }; })()`);
    const FIGURES = { es: ['6 proyectos que lo usan, este sitio incluido', '10 roles, cada uno con su propio gate', '1 aprobación humana, la mía, antes de escribir código', '0 dependencias en tiempo de ejecución'],
      en: ['6 projects that use it, this site included', '10 roles, each with its own gate', '1 human approval, mine, before any code is written', '0 runtime dependencies'] };
    assert.deepEqual(summary, { rule: ['3px', 'rgb(5, 150, 105)'], snug: true, lines: FIGURES[language].map((line) => [line, '"✓" / ""', EMERALD, WHITE, true, true, '0px', 'rgba(0, 0, 0, 0)', 'none']) }, `${language}: the run's summary`);

    // Step 7: the rail, a green ring per section and none for the contact; each opens on its name as a pill, then its heading.
    const rail = await evaluate(`(() => { const ring = (node) => { const style = getComputedStyle(node, '::before'); return style.content === 'none' ? null : style.borderTopColor; };
      return { line: getComputedStyle(document.querySelector('.bd-rail'), '::before').width, contact: ring(document.querySelector('.bd-rail > #contacto')),
        sections: [...document.querySelectorAll('.bd-rail > .part')].map((section) => { const [pill, heading] = section.querySelectorAll('.tag, h2'); const style = getComputedStyle(pill);
          return [pill.textContent, heading.textContent, ring(section), style.textTransform, style.borderTopWidth, /JetBrains Mono/.test(style.fontFamily), pill.getBoundingClientRect().bottom <= heading.getBoundingClientRect().top]; }) }; })()`);
    assert.deepEqual(rail, { line: '2px', contact: null, sections: data.sections.map((section) => [sectionName(section)[language], section.title[language], 'rgb(5, 150, 105)', 'none', '1px', true, true]) }, `${language}: the rail`);

    // Step 8: the four stages, the approval the only human gate; no case in the section.
    const stages = await evaluate(`[...document.querySelectorAll('.bd-phases > li')].map((stage) => { const style = getComputedStyle(stage); const lead = getComputedStyle(stage.querySelector('b')); const ring = getComputedStyle(stage, '::before');
      return [stage.querySelector('b').textContent, Number(lead.fontWeight) >= 600, lead.color, style.borderTopStyle, style.borderTopColor, style.backgroundColor, ring.borderTopColor, ring.color]; })`);
    assert.deepEqual(stages, how.steps.map((step) => [step.lead[language], true, ...(step.gate === 'human'
      ? [AMBER, 'dashed', 'rgba(251, 191, 36, 0.6)', 'rgba(28, 21, 5, 0.533)', 'rgb(251, 191, 36)', AMBER]
      : [WHITE, 'solid', 'rgb(30, 41, 59)', 'rgb(11, 18, 34)', EMERALD, EMERALD])]), `${language}: the stages, the approval in amber`);
    assert.deepEqual(how.steps.map((step) => step.gate), [undefined, 'human', undefined, 'loop']);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.bd-phases code')].map((node) => [node.textContent, /JetBrains Mono/.test(getComputedStyle(node).fontFamily)])`), ['analyst', 'spec-writer', 'gherkin-writer', 'core', 'qa'].map((role) => [role, true]));
    assert.equal(await count('.bd-how :is(figure, .loop, .bar)'), 0, `${language}: the section holds no case and no window frame`);

    // Step 11: one panel of passed checks under its head, a rule between rows.
    const checks = await evaluate(`(() => { const head = document.querySelector('.bd-suite-head'); const slab = document.querySelector('.bd-suite').getBoundingClientRect();
      return { head: [getComputedStyle(head, '::before').content, head.firstChild.textContent, head.querySelector('span').textContent, slab.right - head.querySelector('span').getBoundingClientRect().right < 24],
        rows: [...document.querySelectorAll('.bd-passed > li')].map((row, at) => { const [title, line] = [row.querySelector('h3'), row.querySelector('p')]; const [before, after] = [getComputedStyle(row, '::before'), getComputedStyle(row, '::after')];
          return [title.textContent, line.textContent, before.content, after.content, getComputedStyle(title).color, /JetBrains Mono/.test(getComputedStyle(title).fontFamily), getComputedStyle(line).color, parseFloat(getComputedStyle(row).borderTopWidth) === (at ? 1 : 0)]; }) }; })()`);
    assert.deepEqual(checks, { head: ['"✓" / ""', language === 'es' ? 'Todos los gates en verde' : 'All gates green', '6/6', true],
      rows: gates.cards.map((card) => [card.title[language], plain(card.text[language]), '"✓" / ""', '"PASS" / ""', WHITE, true, SLATE, true]) }, `${language}: the gates panel`);

    // Step 12: the session under the window's header, whose glyphs do nothing, and the prompt with its blinking cursor.
    // The cursor is read in the lit half of its blink: read at any moment, it can be the dark one.
    const terminal = await evaluate(`(() => { const end = getComputedStyle(document.querySelector('.bd-lines'), '::after');
      const blink = document.getAnimations().find((animation) => animation.animationName === 'bd-cursor'); blink.pause(); blink.currentTime = 100;
      return { bar: [document.querySelector('.bd-term .addr').textContent, [...document.querySelectorAll('.bd-term .ctl i')].map((glyph) => glyph.className)],
        rows: [...document.querySelectorAll('.bd-lines > li')].map((row) => { const tag = row.querySelector('code'); return [tag.textContent, getComputedStyle(tag, '::before').content, getComputedStyle(tag).color, row.querySelector('p').getBoundingClientRect().top >= tag.getBoundingClientRect().bottom]; }),
        prompt: [end.content, end.backgroundSize, end.animationName, end.animationIterationCount] }; })()`);
    assert.deepEqual(terminal, { bar: ['bdd-pipeline', ['min', 'max', 'cls']], rows: speed.rows.map((row) => [row.tag[language], '"$ " / ""', EMERALD, true]), prompt: ['"$" / ""', '8px 15px', 'bd-cursor', 'infinite'] }, `${language}: the terminal`);
    assert.deepEqual(speed.rows.map((row) => row.tag[language]), [language === 'es' ? 'ya pasó, no se repite' : 'already passed, never repeated', 'mutate', 'acceptance-mutate', 'skip', 'roles.parallel', 'eta', 'init --preset']);
    await evaluate(`document.querySelector('.bd-term').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const before = await evaluate(`location.href + scrollY + document.querySelector('.bd-term').outerHTML`);
    for (const glyph of ['min', 'max', 'cls']) await clickOn(`.bd-term .ctl .${glyph}`);
    await sleep(150);
    assert.equal(await evaluate(`location.href + scrollY + document.querySelector('.bd-term').outerHTML`), before, `${language}: the terminal's glyphs do nothing`);

    // Step 13: six lit links with their arrow, and nothing but a name and a note in each.
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.bd-runs > li')].map((row) => { const link = row.querySelector('a'); const [name, note] = ['.name', '.note'].map((part) => link.querySelector(part));
      return [row.children.length, link.children.length, name.textContent, note.textContent, getComputedStyle(name).color, getComputedStyle(note).color, getComputedStyle(link, '::before').backgroundColor, getComputedStyle(link, '::after').content, getComputedStyle(link, '::after').color]; })`),
    used.uses.map((use) => [1, 2, use.name[language], use.note[language], WHITE, SLATE, 'rgb(16, 185, 129)', '"→" / ""', 'rgb(71, 85, 105)']), `${language}: the uses`);
    assert.deepEqual(used.uses.map((use) => use.name[language]), ['Germinator', 'Tareas Hogar', language === 'es' ? 'Este sitio' : 'This site', 'Mate, Tinta y Disparate', 'Menú', 'bdd-pipeline']);
    // Step 16: eleven links; only the two to GitHub open a new tab.
    const links = await evaluate(`[...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => [link.getAttribute('href'), link.target])`);
    assert.deepEqual(links.map(([href, target]) => `${href}${target && ` ${target}`}`), ['../#bdd-pipeline', `${REPOSITORY} _blank`, '#contacto',
      '../#germinator', '../#tareas-hogar', '../', '../#disparate', '../#menu', `${REPOSITORY} _blank`, `mailto:${PROFILE.email}`, '../#bdd-pipeline']);

    // Steps 3, 4, 6, 8, 11 to 13 and 18: the layout by width, the bar in view to the foot, nothing past the sides.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        const after = (node) => getComputedStyle(node, '::after').content;
        const [copy, chain, title, line, list] = [box('.bd-copy'), box('.bd-case'), box('.bd-passed h3'), box('.bd-passed p'), box('.bd-checks')];
        const stages = [...document.querySelectorAll('.bd-phases > li')]; const fix = document.querySelector('.bd-phases .is-loop'); const back = getComputedStyle(fix, '::after');
        const middle = (node) => node.getBoundingClientRect().left + node.getBoundingClientRect().width / 2; const start = fix.getBoundingClientRect().left + 1 + parseFloat(back.left);
        return { wide: document.documentElement.scrollWidth - innerWidth, scrolls: document.documentElement.scrollHeight > innerHeight, bar: box('.topbar').top, foot: scrollY + innerHeight - document.documentElement.scrollHeight,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.closest('.sr-only') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          logo: box('.bd-copy .bdd-mark').width, beside: copy.right <= chain.left, under: chain.top >= copy.bottom, summary: [inFirstRow('.bd-checks > li'), list.right <= innerWidth],
          stages: inFirstRow('.bd-phases > li'), arrows: stages.slice(0, -1).map((stage) => after(stage).slice(1, 2)).join(''),
          bracket: back.content === 'none' ? null : [back.borderBottomStyle, back.borderTopStyle, Math.abs(start - middle(fix.previousElementSibling)) < 1, Math.abs(start + parseFloat(back.width) - middle(fix)) < 1, parseFloat(back.top) >= fix.clientHeight],
          gates: inFirstRow('.bd-passed > li'), lineBeside: title.right <= line.left, lineUnder: line.top >= title.bottom, speed: inFirstRow('.bd-lines > li'), prompt: getComputedStyle(document.querySelector('.bd-lines'), '::after').gridColumnEnd,
          uses: inFirstRow('.bd-runs > li'), short: [...document.querySelectorAll('.bd-runs a')].filter((link) => link.getBoundingClientRect().height < 44).length };
      })()`);
      const [tablet, desktop] = [width >= 720, width >= 960];
      assert.deepEqual([m.wide, m.scrolls, m.bar, m.past], [0, true, 0, []], `${at}: it scrolls, only down, under its bar`);
      assert.ok(Math.abs(m.foot) < 2, `${at}: no snapping holds the scroll`);
      assert.deepEqual([m.logo, m.beside, m.under, m.summary], [84, desktop, !desktop, [1, true]], `${at}: the hero and the summary`);
      assert.deepEqual([m.stages, m.arrows, m.bracket], desktop ? [4, '→→→', ['dashed', 'none', true, true, true]] : [1, '↓↓↓', null], `${at}: the stages, their arrows and the way back`);
      assert.deepEqual([m.gates, m.lineBeside, m.lineUnder], [1, tablet, !tablet], `${at}: the gates in one column, the line beside or under its title`);
      assert.deepEqual([m.speed, m.prompt, m.uses, m.short], [desktop ? 2 : 1, desktop ? '-1' : 'auto', desktop ? 3 : tablet ? 2 : 1, 0], `${at}: the terminal and the uses`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      // Step 19: contrast.
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 19: one main landmark, the decoration out of the tree, the chain's alternative, the figures and the gates' head read.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.ok(!tree.some(({ role }) => role === 'image' || role === 'img'), `${language}: the logo and the drawing are decoration`);
    assert.deepEqual(tree.filter(({ role, name }) => (role !== 'link' && /[✓$↓]|PASS/.test(name)) || /^\s*(→|Given|When|Then)\s*$/.test(name)).map(({ name }) => name), [], `${language}: no mark of the run is read`);
    assert.ok(!tree.some(({ role, name }) => role === 'link' && used.uses.some((use) => name.startsWith(use.name[language])) && name.includes('→')), `${language}: no arrow in a use's name`);
    for (const text of [panel('bdd-pipeline').loop.label[language], ...data.figures.map((figure) => figure.value[language])]) assert.ok(tree.some(({ name }) => name === text), `${language}: "${text}" is read`);
    const spoken = tree.filter(({ role }) => role === 'StaticText').map(({ name }) => name.trim());
    assert.equal(spoken[spoken.indexOf(gates.summary[language]) + 1], '6/6', `${language}: the gates' head is read with its count`);
    await viewport('1440x900');
    // Step 13: the arrow of a use at rest, under the mouse and with the keyboard's focus.
    const arrowOf = (at) => evaluate(`(() => { const link = document.querySelectorAll('.bd-runs a')[${at}]; const arrow = getComputedStyle(link, '::after'); return [arrow.color, arrow.translate, getComputedStyle(link).borderTopColor]; })()`);
    // A busy machine can draw a transition late, so the look is read once the link has none running.
    const moved = async (at) => {
      await sleep(50);
      await evaluate(`Promise.allSettled(document.querySelectorAll('.bd-runs a')[${at}].getAnimations({ subtree: true }).map((run) => run.finished)).then(() => true)`);
    };
    const [RESTING, LIT] = [['rgb(71, 85, 105)', 'none', 'rgb(30, 41, 59)'], [EMERALD, '3px', 'rgba(52, 211, 153, 0.4)']];
    for (let at = 0; at < used.uses.length; at++) {
      await evaluate(`document.querySelectorAll('.bd-runs a')[${at}].scrollIntoView({ block: 'center', behavior: 'instant' })`);
      const spot = await evaluate(`(() => { const box = document.querySelectorAll('.bd-runs a')[${at}].getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
      await moved(at);
      assert.deepEqual(await arrowOf(at), RESTING, `${language}: use ${at + 1} at rest`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...spot });
      await moved(at);
      assert.deepEqual(await arrowOf(at), LIT, `${language}: use ${at + 1} under the mouse`);
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    // From the first control, so a toggle clicked earlier is not where Tab starts.
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 11; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
      const use = await evaluate(`[...document.querySelectorAll('.bd-runs a')].indexOf(document.activeElement)`);
      if (use >= 0) { await sleep(300); assert.deepEqual(await arrowOf(use), LIT, `${language}: use ${use + 1} with the keyboard's focus`); }
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(11).keys()], `${language}: Tab reaches every control`);
  }

  // Steps 5 and 13: the jump, the two new tabs and the uses that open the portfolio on their panel.
  await openPage('es');
  for (const selector of ['.bd-copy .actions a', '.bd-runs li:last-child a']) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const tab = await clickOpensTab(selector);
    assert.equal(tab.canAccessOpener, false, `${selector} cannot reach back`);
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(selector)}).href`), REPOSITORY, `${selector} leads to the repository`);
  }
  await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
  await clickOn('.bd-copy .actions a:last-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight && document.querySelector('#contacto h2').getBoundingClientRect().top >= document.querySelector('.topbar').getBoundingClientRect().bottom]`), ['#contacto', true]);
  for (const [index, hash] of ['#germinator', '#tareas-hogar', '', '#disparate', '#menu'].entries()) {
    await open({ path: PATH });
    await follow(`.bd-runs li:nth-child(${index + 1}) a`);
    assert.equal(await evaluate(ADDRESS), `/${hash}`);
    assert.ok(await evaluate(`Math.abs(document.querySelector('${hash || '#hero'}').getBoundingClientRect().top) < 2`), `${hash || 'the portfolio'} is in view`);
  }

  // Step 9: at one same width each row of the hero's chain is drawn as on the panel. Both cases are read finished, as reduced motion shows them.
  const drawn = (scope) => evaluate(`[...document.querySelectorAll('${scope} .loop [data-row]')].map((row) => [row, ...row.querySelectorAll('.gate, svg, code, span')].map((node) => { const style = getComputedStyle(node);
    return ['display', 'color', 'fontSize', 'fontFamily', 'fontWeight', 'padding', 'borderTop', 'borderRadius', 'backgroundColor', 'backgroundImage', 'stroke', 'gap', 'alignItems'].map((name) => style[name]).join('|'); }))`);
  await reduceMotion(true);
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#bdd-pipeline', scripts: [CLOCK] });
    await sleep(600);
    const onPanel = await drawn('#bdd-pipeline');
    await open({ fresh: true, size, path: PATH, scripts: [CLOCK] });
    await sleep(600);
    assert.deepEqual(await drawn('main'), onPanel, `${size}: the rows keep their panel styling`);
  }
  await reduceMotion(false);

  // Step 10: the chain plays while a third of it shows, stops at a tenth and starts over.
  await open({ fresh: true, path: PATH, scripts: [CLOCK] });
  // The chain is in the hero, so it leaves the screen by its top: `share` of it stays under the window's upper edge.
  const show = async (share) => { await evaluate(`(() => { const box = document.querySelector('.bd-case .loop').getBoundingClientRect(); scrollBy({ top: box.bottom - box.height * ${share}, behavior: 'instant' }); })()`); await sleep(250); };
  await show(0.5);
  let seenStates = await rows();
  assert.deepEqual([seenStates[0], new Set(seenStates.slice(1)).size, seenStates[1]], ['working', 1, 'pending'], 'it starts at the analyst');
  for (let step = 0; step < 200 && !seenStates.every((state) => state === 'pass'); step++) {
    await advance(500);
    seenStates = await rows();
    const open = seenStates.findIndex((state) => state !== 'pass');
    if (open >= 0) assert.ok(seenStates.slice(open + 1).every((state) => state === 'pending'), `no row starts early (${seenStates})`);
  }
  assert.ok(seenStates.every((state) => state === 'pass'), 'it ends all green');
  await advance(9000);
  assert.ok(!(await rows()).every((state) => state === 'pass'), 'it starts over');
  await show(0.1);
  const stopped = await rows();
  await advance(9000);
  assert.deepEqual(await rows(), stopped, 'at a tenth it does not play');
  await show(0.5);
  assert.deepEqual((await rows()).slice(0, 2), ['working', 'pending'], 'it starts over from the analyst');

  // Step 12: the terminal's cursor blinks: shown in the first half of its cycle, gone in the second.
  const cursorAt = (time) => evaluate(`(() => { const blink = document.getAnimations().find((animation) => animation.animationName === 'bd-cursor'); blink.pause(); blink.currentTime = ${time}; return getComputedStyle(document.querySelector('.bd-lines'), '::after').backgroundSize; })()`);
  assert.deepEqual([await cursorAt(100), await cursorAt(700), await cursorAt(1200)], ['8px 15px', '0px 0px', '8px 15px'], 'the cursor blinks');

  // Steps 10 and 12: with reduced motion the chain shows finished and the cursor stays shown and still.
  await reduceMotion(true);
  await open({ fresh: true, path: PATH, scripts: [CLOCK] });
  await show(1);
  await advance(20000);
  assert.ok((await rows()).every((state) => state === 'pass'), 'reduced motion: the finished case');
  assert.equal(await evaluate('document.getAnimations().length'), 0, 'reduced motion: nothing moves');
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.bd-lines'), '::after').backgroundSize`), '8px 15px', 'reduced motion: the cursor stays shown');
  await reduceMotion(false);

  // Step 17: nothing from outside the site.
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);
}, { seconds: 40 });

flow('Flow 36 — Germinator project page', async () => {
  const PATH = 'germinator/';
  const data = projectPage('germinator');
  const board = panel('germinator');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const MONO = (selector) => `[...document.querySelectorAll('${selector}')].every((node) => getComputedStyle(node).fontFamily.includes('JetBrains Mono'))`;

  // Steps 1 and 13: first visit in Spanish, near-black green, with its title, description and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, description: document.querySelector('meta[name="description"]').content,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.part .tag')).color })`);
  assert.deepEqual([first.lang, first.title, first.description, first.icon], ['es', 'Germinator — reimon.dev', data.description.es, '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(7, 11, 8)', 'rgb(56, 226, 141)']);
  assert.ok(first.glow.includes('rgb(18, 48, 31)'), 'the green glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: one stored language for both pages, switched on either, and the way back.
  await openIn('en', '#germinator');
  await follow('#germinator .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/germinator/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#germinator', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('germinator').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  // Step 9: the count of scenarios stays on the panel's badge.
  assert.match(await evaluate(`document.querySelector('#germinator .built-badge').textContent`), /^1100\D/, "the panel's badge keeps its count");
  const hardware = await evaluate(`getComputedStyle(document.querySelector('#germinator .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 10: every text of the data in this language, none of the other, the names without numbers; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of shownStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    assert.doesNotMatch(body, /\b0\d · /, `${language}: no section number`);
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github/i, `${language}: no author's name, phone or repository`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .part .tag')].map((node) => node.textContent)`), data.sections.map((section) => sectionName(section)[language]), `${language}: the eight names, unnumbered`);
    // Step 9: no count of scenarios, however it is written.
    assert.doesNotMatch(body, /1[.,]?100/, `${language}: no count of scenarios`);
    const content = await evaluate(`(() => {
      const after = (node, pseudo) => getComputedStyle(node, pseudo);
      return { hardware: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length, title: document.querySelector('h1').textContent,
        specs: [...document.querySelectorAll('.gm-hero .gm-specs > div')].map((row) => [row.querySelector('dt').textContent, row.querySelector('dd').textContent]),
        specsMono: ${MONO('.gm-specs :is(dt, dd)')},
        order: ['.pitch', '.gm-specs', '.actions'].map((selector) => [...document.querySelector('.gm-copy').children].indexOf(document.querySelector('.gm-copy > ' + selector))),
        caption: document.querySelector('.gm-phone figcaption')?.textContent, phones: document.querySelectorAll('.gm-phone .android').length,
        leaf: [document.querySelector('.gm-leaf').getAttribute('aria-hidden'), getComputedStyle(document.querySelector('.gm-leaf')).pointerEvents, Number(getComputedStyle(document.querySelector('.gm-leaf')).opacity) < 1],
        facts: [...document.querySelectorAll('.gm-taps > li')].map((line) => { const value = line.querySelector('b'); const style = getComputedStyle(value); return [value.textContent, line.textContent, style.color, Number(style.fontWeight) >= 600]; }), factsMono: ${MONO('.gm-taps b')},
        trace: [after(document.querySelector('.gm-bus'), '::before').content, parseFloat(after(document.querySelector('.gm-bus'), '::before').width)],
        pads: [...document.querySelectorAll('.gm-bus > .part')].map((node) => after(node, '::before').content !== 'none' && parseFloat(after(node, '::before').width) > 4),
        titles: [...document.querySelectorAll('.tier h3')].map((node) => node.textContent),
        links: [...document.querySelectorAll('.tiers > .wire')].map((node) => node.textContent), parts: document.querySelectorAll('.tier.core .outs li').length,
        bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
        cuts: [...document.querySelectorAll('.gm-series > li h3')].map((node) => node.textContent),
        heater: after(document.querySelector('.gm-series > li:last-child'), '::after').content,
        areas: [...document.querySelectorAll('.gm-pins > li')].map((name) => [name.textContent, name.children.length]), areasMono: ${MONO('.gm-pins > li')},
        chip: after(document.querySelector('.gm-pins'), '::before').content, heading: document.querySelector('.gm-tested h2').textContent,
        tested: [document.querySelector('.gm-tested').textContent, document.querySelectorAll('.gm-tested :is(.track, .bars, progress, meter)').length],
        anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length };
    })()`);
    // Step 3: the header as the panel's: the label, the title with no logo, the pitch, the panel's three spec rows in monospace, the buttons, the phone with its caption.
    assert.deepEqual([content.hardware, content.logo, content.buttons, content.title], [hardware, 0, 0, 'Germinator'], `${language}: "Hardware" in its colour, no logo, still captures`);
    assert.deepEqual(content.specs, board.specs.map(({ key, val }) => [key[language], val[language]]), `${language}: the panel's three spec rows`);
    assert.equal(content.specsMono, true, `${language}: the spec rows in monospace`);
    assert.ok(content.order[0] < content.order[1] && content.order[1] < content.order[2], `${language}: the spec rows between the pitch and the buttons`);
    assert.deepEqual([content.phones, content.caption], [1, board.shots[0].caption[language]], `${language}: the climate capture in its phone, with the panel's caption`);
    // Step 3a: the leaf of traces, faint decoration.
    assert.deepEqual(content.leaf, ['true', 'none', true], `${language}: the leaf of traces is faint, unread and lets the pointer through`);
    // Step 3b: four facts, the value in bold green monospace and its label after it.
    assert.deepEqual(content.facts, data.figures.map((figure) => [figure.value[language], `${figure.value[language]} ${figure.label[language]}`, 'rgb(56, 226, 141)', true]), `${language}: the four facts`);
    assert.deepEqual(content.facts.map(([, line]) => line), language === 'es'
      ? ['2 s entre un control de seguridad y el siguiente', '5 condiciones que cortan el calefactor por sí solas', '32 °C es el techo que la IA no puede subir', '90 días de historial de clima, minuto a minuto']
      : ['2 s between one safety check and the next', '5 conditions that each cut the heater on their own', '32 °C is the ceiling the AI cannot raise', '90 days of climate history, minute by minute']);
    assert.equal(content.factsMono, true, `${language}: the values in monospace`);
    // Step 4: the copper trace and a pad per section.
    assert.ok(content.trace[0] !== 'none' && content.trace[1] >= 1, `${language}: the copper trace`);
    assert.deepEqual(content.pads, data.sections.map(() => true), `${language}: a pad per section`);
    // Step 5: the layers and their links.
    assert.deepEqual([content.titles, content.links, content.parts], [part('layers').layers.map((layer) => layer.title[language]), part('layers').layers.slice(0, 2).map((layer) => layer.link[language]), 4], `${language}: the layers and their links`);
    assert.deepEqual(content.bold, [...part('cabinet').parts, ...part('advisor').steps].map((step) => step.lead[language]));
    // Step 6: five cuts in series, the line ending at the heater.
    assert.deepEqual(content.cuts, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the five cuts`);
    assert.match(content.heater, /^"→ 250 W"/, `${language}: the line ends at the heater`);
    // Step 4a: six numbered markers, each over the render, where the data puts its part.
    const cabinet = await evaluate(`(() => { const shot = document.querySelector('.gm-cabinet .shot img').getBoundingClientRect();
      return [...document.querySelectorAll('.gm-cabinet .pin')].map((pin) => { const own = pin.getBoundingClientRect(); const [x, y] = [own.left + own.width / 2, own.top + own.height / 2];
        return [pin.textContent, Math.round((x - shot.left) / shot.width * 1000) / 10, Math.round((y - shot.top) / shot.height * 1000) / 10, pin.getAttribute('aria-hidden')]; }); })()`);
    assert.equal(cabinet.length, 6, `${language}: six markers`);
    cabinet.forEach(([number, x, y, hidden], index) => {
      const { marker } = part('cabinet').parts[index];
      assert.deepEqual([number, hidden], [String(index + 1), 'true'], `${language}: marker ${index + 1}`);
      assert.ok(Math.abs(x - marker.x) < 0.6 && Math.abs(y - marker.y) < 0.6, `${language}: marker ${index + 1} lies at ${x}%, ${y}%`);
    });
    // Step 9: nine names in monospace, the pins of one chip, with no figure of any kind in the section.
    const areas = language === 'es'
      ? ['Seguridad de actuadores', 'Control de clima', 'Relés y escrituras firmadas', 'Telemetría y energía', 'Alertas', 'Cámara y timelapse', 'Plantas', 'Programas agronómicos', 'Asesor con IA']
      : ['Actuator safety', 'Climate control', 'Relays and signed writes', 'Telemetry and energy', 'Alerts', 'Camera and timelapse', 'Plants', 'Growing programmes', 'AI advisor'];
    assert.equal(content.heading, language === 'es' ? 'Todo probado, del relé a la pantalla' : 'Everything tested, from the relay to the screen');
    assert.deepEqual(content.areas, areas.map((name) => [name, 0]), `${language}: the nine areas by name only`);
    assert.deepEqual([content.areasMono, content.chip], [true, '"GHERKIN" / ""'], `${language}: the names in monospace, on a chip whose label is not read`);
    assert.deepEqual([/\d/.test(content.tested[0]), content.tested[1]], [false, 0], `${language}: no count, bar, share or total`);
    // Step 10: six links, all in this tab.
    assert.deepEqual(content.anchors, ['../#germinator', '#contacto', '../bdd-pipeline/', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#germinator'], `${language}: six links, all in this tab`);

    // Steps 3 to 8, 11 and 12: the layout by width, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const beside = (left, right) => box(left).right <= box(right).left && box(left).bottom > box(right).top;
        const under = (above, below) => box(below).top >= box(above).bottom;
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        const rects = (selector) => [...document.querySelectorAll(selector)].map((node) => node.getBoundingClientRect());
        const cuts = rects('.gm-series > li');
        const tiers = rects('.tiers > li');
        const bus = document.querySelector('.gm-bus'); const trace = getComputedStyle(bus, '::before');
        const traceRight = box('.gm-bus').left + parseFloat(trace.left) + parseFloat(trace.width);
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.gm-leaf') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          views: inFirstRow('.views > li'),
          phone: [beside('.gm-copy', '.gm-phone'), under('.gm-hero .actions', '.gm-phone')], advisor: [beside('.gm-advisor .stages', '.gm-advisor .android'), under('.gm-advisor .stages', '.gm-advisor .android')],
          cabinet: [beside('.gm-cabinet .stages', '.gm-cabinet .model'), under('.gm-cabinet .model', '.gm-cabinet .stages'), under('.gm-cabinet h2', '.gm-cabinet .model')],
          layers: tiers.every((own, index) => !index || own.top >= tiers[index - 1].bottom - 1),
          series: [cuts.every((own, index) => !index || (Math.abs(own.top - cuts[0].top) < 1 && own.left > cuts[index - 1].right - 1)), cuts.every((own, index) => !index || own.top >= cuts[index - 1].bottom - 1)],
          heater: getComputedStyle(document.querySelector('.gm-series > li:last-child'), '::after').content,
          trace: [...document.querySelectorAll('.gm-bus > .part')].every((node) => traceRight <= node.querySelector('.tag').getBoundingClientRect().left),
          view: [beside('.views .android', '.views h3'), under('.views .android', '.views h3')] };
      })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.views], [0, [], tablet ? 5 : 1], `${at}: the layout`);
      // Steps 3b and 4: the facts hang from the trace by a wire that ends in a dot, and the trace starts at the first one.
      const taps = await evaluate(`(() => { const piece = ${PIECE}; const list = document.querySelector('.gm-taps'); const box = list.getBoundingClientRect(); const trace = piece(document.querySelector('.gm-bus'), '::before');
        return { lines: ${FACT_LINES}(list), between: document.querySelector('.gm-hero').getBoundingClientRect().bottom <= box.top && box.bottom <= document.querySelector('.gm-bus > .part').getBoundingClientRect().top,
          joined: [...list.children].map((line) => { const [wire, dot, text] = [piece(line, '::before'), piece(line, '::after'), line.firstChild.getBoundingClientRect()];
            return wire.left >= trace.left && wire.left <= trace.right && wire.right >= dot.left && wire.right <= dot.right && Math.abs(wire.middle - dot.middle) <= 0.5 && dot.right < text.left && dot.middle > text.top && dot.middle < text.bottom; }),
          start: ((dot) => trace.top >= dot.top && trace.top <= dot.bottom)(piece(list.firstElementChild, '::after')),
          hung: [...document.querySelectorAll('.gm-bus > .part')].map((node) => { const pad = piece(node, '::before');
            return Math.abs((pad.left + pad.right) / 2 - (trace.left + trace.right) / 2) <= 0.5 && pad.top >= trace.top && pad.bottom <= trace.bottom; }) }; })()`);
      assert.deepEqual(taps, { lines: { stacked: true, bare: true, inline: true }, between: true, joined: Array(4).fill(true), start: true, hung: data.sections.map(() => true) }, `${at}: the facts and the sections hang from the trace`);
      // Step 9: which side of the chip each name runs down, its pin touching the chip and level with the name's own text.
      const board = await evaluate(`(() => { const piece = ${PIECE}; const chip = piece(document.querySelector('.gm-pins'), '::before');
        return [...document.querySelectorAll('.gm-pins > li')].map((name) => { const pin = piece(name, '::before'); const range = document.createRange(); range.selectNodeContents(name); const text = range.getBoundingClientRect();
          const right = text.left > chip.right;
          return { side: right ? 'right' : text.right < chip.left ? 'left' : 'over', top: text.top, bottom: text.bottom, gap: right ? pin.left - chip.right : chip.left - pin.right,
            clear: right ? pin.right <= text.left : pin.left >= text.right, off: pin.middle - (text.top + text.bottom) / 2, inside: pin.top > chip.top && pin.bottom < chip.bottom }; }); })()`);
      assert.deepEqual(board.map(({ side }) => side), areas.map((_, index) => tablet && index < 5 ? 'left' : 'right'), `${at}: the names at the sides of the chip`);
      board.forEach(({ side, top, gap, clear, off, inside }, index) => {
        const which = `${at}: "${areas[index]}"`;
        const above = board[index - 1];
        if (above?.side === side) assert.ok(top >= above.bottom, `${which} runs under the name before it`);
        assert.ok(Math.abs(gap) <= 0.25 && inside && clear, `${which}: its pin touches the chip and not the name (a gap of ${gap}px)`);
        assert.ok(Math.abs(off) <= 1, `${which}: its pin is ${off}px off the middle of the name`);
      });
      assert.deepEqual([m.phone, m.advisor, m.view], [[wide, !wide], [wide, !wide], [!tablet, tablet]], `${at}: the phones beside or under their text`);
      // The heading spans the section at every size; from 960px the list and the render share the row under it.
      assert.deepEqual(m.cabinet, [wide, !wide, true], `${at}: the render beside the list, or first under the heading`);
      assert.equal(m.layers, true, `${at}: the layers one under the other`);
      assert.deepEqual(m.series, [wide, !wide], `${at}: the cuts on one ${wide ? 'horizontal' : 'vertical'} line`);
      assert.match(m.heater, /^"→ 250 W"/, `${at}: the line ends at the heater`);
      assert.equal(m.trace, true, `${at}: the copper trace beside the sections`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 3a: the leaf of traces fades out before the first section, and it never runs behind the story.
    for (const size of ['1440x900', '390x844']) {
      await viewport(size);
      await settle();
      const leaf = await evaluate(`(() => { const own = document.querySelector('.gm-leaf').getBoundingClientRect(); const story = document.querySelector('.gm-bus > .part .tag').getBoundingClientRect();
        return [own.bottom <= story.top + 1, /rgba\\(0, 0, 0, 0\\)\\)$|transparent\\)$/.test(getComputedStyle(document.querySelector('.gm-leaf')).maskImage)]; })()`);
      assert.deepEqual(leaf, [true, true], `${size} ${language}: the leaf of traces fades out before the first section`);
    }

    // Step 12: one main landmark, the captures described, the spec rows as keys and values, the decoration out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), [data.capture, part('cabinet').figure, part('advisor').capture, ...part('app').screens].map((shot) => shot.alt[language]).sort(), `${language}: the captures and the render`);
    assert.ok(readTogether(tree, factTexts(data, language)), `${language}: the four facts are read, each value with its label, and nothing between them`);
    assert.ok(readTogether(tree, areas), `${language}: the nine names are read in order, and nothing between them`);
    assert.ok(!tree.some(({ name }) => name.includes('GHERKIN')), `${language}: the chip's label is not read`);
    assert.deepEqual([await roleOf('.gm-taps'), await roleOf('.gm-pins')], ['list', 'list'], `${language}: the facts and the areas read as lists`);
    assert.deepEqual([tree.filter(({ role }) => role === 'term').length, tree.filter(({ role }) => role === 'definition').length].map((total) => total >= 3), [true, true], `${language}: the spec rows read as keys and values`);
    assert.ok(!tree.some(({ name }) => name.includes('250 W') && name.includes('→')), `${language}: the heater at the end of the line is not read`);
    // The cuts read in order as text, each heading with no number read before it inside its item.
    const headings = part('safety').cuts.map((cut) => tree.findIndex(({ role, name }) => role === 'heading' && name === cut.title[language]));
    assert.ok(headings.every((index, at) => index > 0 && (!at || index > headings[at - 1])), `${language}: the cuts read in order`);
    const { root } = await send('DOM.getDocument', { depth: 0 });
    const { nodeIds } = await send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.gm-series > li' });
    for (const nodeId of nodeIds) {
      const { node: { backendNodeId } } = await send('DOM.describeNode', { nodeId });
      const { nodes } = await send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: true });
      const item = nodes.find((node) => node.backendDOMNodeId === backendNodeId);
      // Every node under the item, through the ignored box of its generated content.
      const byId = new Map(nodes.map((node) => [node.nodeId, node]));
      const under = (node) => (node?.childIds ?? []).flatMap((id) => [byId.get(id), ...under(byId.get(id))]).filter(Boolean);
      const spoken = under(item).filter((node) => !node.ignored && node.role?.value === 'StaticText').map((node) => String(node.name?.value ?? ''));
      assert.deepEqual(spoken.filter((name) => /\d|→/.test(name) && !/[a-z]/i.test(name)), [], `${language}: no cut number or heater mark is read`);
    }
    await viewport('1440x900');
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 7; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(7).keys()], `${language}: Tab reaches every control`);
  }

  // Step 4a: a phone that has not seen the render loads its narrower copy.
  await send('Network.clearBrowserCache');
  await open({ size: '390x844', path: PATH });
  await evaluate(`document.querySelector('.gm-cabinet .model').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await sleep(400);
  assert.match(await evaluate(`document.querySelector('.gm-cabinet .model img').currentSrc`), /germinator-gabinete-600\.webp$/, '390x844: the narrower copy');

  // Steps 3, 9 and 10: the jump stays here, and both bdd-pipeline links and the last button lead inside the site.
  await open({ fresh: true, path: PATH });
  await clickOn('.gm-hero .actions a:first-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight]`), ['#contacto', true]);
  for (const [selector, address] of [['.gm-hero .actions a:last-child', '/bdd-pipeline/'], ['.gm-tested .more', '/bdd-pipeline/'], ['#contacto .actions a:last-child', '/#germinator']]) {
    await open({ path: PATH });
    await follow(selector);
    assert.equal(await evaluate(ADDRESS), address, `${selector} leads to ${address}`);
  }
  // No print step: the Germinator page has no print rule of its own (D6).
});

// ---------- Flow 37: Tareas Hogar's page and the chore the visitor does in it ----------

const TAREAS = 'tareas-hogar/';
// Flow 37's "every size": those of Flow 7 and the edges of the layout.
const CHORE_SIZES = [...new Set([...ALL_SIZES, '375x667', '412x915', '480x900', '719x900', '720x900', '959x900', '960x900'])];
// The page's clock stands at one moment, a date and hour of the place it is opened in or an instant with its zone, until the
// flow moves it with `__at`.
const standingAt = (moment) => `(() => { const Real = Date; let at = new Real('${moment}').getTime(); window.__at = (next) => { at = new Real(next).getTime(); };
  window.Date = class extends Real { constructor(...given) { given.length ? super(...given) : super(at); } static now() { return at; } }; })()`;
const [A_TUESDAY, YEAR_END] = ['2026-11-10T14:05', '2026-12-30T23:50'];
// What the page's scripts write in a live region, one entry for each write that says something: the HTML as it arrives says nothing.
const ANNOUNCED = `(() => { window.__said = [];
  new MutationObserver((records) => { if (document.readyState !== 'loading') for (const { target } of records) {
    const region = (target.nodeType === 3 ? target.parentElement : target)?.closest?.('[aria-live], [role="status"], [role="alert"], [role="log"], output');
    if (region && region.textContent.trim()) window.__said.push(region.textContent);
  } }).observe(document, { subtree: true, childList: true, characterData: true }); })()`;
const chorePart = (role) => `[data-role="chore-${role}"]`;
// The row as it is seen: its box, its name, its lines and its buttons, the reason beside it and the history.
const choreNow = () => evaluate(`(() => { const shown = (selector) => [...document.querySelectorAll('#tarea ' + selector)].filter(${SEEN}).map((node) => node.textContent).filter(Boolean);
  const name = document.querySelector('#tarea .th-name'); const { textDecorationLine, color } = getComputedStyle(name);
  return { checked: document.querySelector('${chorePart('check')}').checked, name: [name.textContent, textDecorationLine, color], lines: shown('.th-moments p'), buttons: shown('button'),
    bar: [...document.querySelectorAll('#tarea .th-wait')].filter((node) => node.getClientRects().length).length, reason: shown('.th-reason'), history: shown('.th-log :is(h3, p:not(.th-entry), .th-entry span)') }; })()`);
const { chore: CHORE } = projectPage('tareas-hogar');
const choreWords = (language) => ({
  steps: CHORE.steps.map((step, at) => `${(at ? CHORE.laterLead : CHORE.stepLead)[language]} ${step[language]}`),
  minimum: `${CHORE.minimum.lead[language]} ${CHORE.minimum.text[language]}`,
  back: (day) => `${CHORE.back.lead[language]} ${day} · ${CHORE.back.distance[language]}`
});
const openRow = (language, step) => ({
  checked: false, name: [CHORE.name[language], 'none', 'rgb(31, 36, 33)'], lines: [choreWords(language).steps[step], choreWords(language).minimum],
  buttons: [...(step ? [CHORE.previous[language]] : []), CHORE.done[language], CHORE.minimum.action[language]], bar: 0,
  reason: [CHORE.reasons.steps[step][language]], history: [CHORE.history.title[language], CHORE.history.empty[language]]
});
const completedRow = (language, how, day, hour) => ({
  checked: true, name: [CHORE.name[language], 'line-through', 'rgb(93, 101, 95)'], lines: [choreWords(language).back(day)], buttons: [CHORE.undo[language]], bar: 1, reason: [CHORE.reasons[how][language]],
  history: [CHORE.history.title[language], CHORE.history.today[language], CHORE.name[language], how === 'minimum' ? `${hour} ${CHORE.history.minimum[language]}` : hour]
});
// One control of the row, brought to the middle of the screen and pressed there.
const pressChore = async (role) => {
  await evaluate(`document.querySelector('${chorePart(role)}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await clickOn(chorePart(role));
};
// The page with its clock standing at a moment, in a language, as a visitor opens it.
const openChore = async (language, { at = A_TUESDAY, size = '1440x900', zone = '' } = {}) => {
  await send('Emulation.setTimezoneOverride', { timezoneId: zone });
  await openIn(language);
  await open({ path: TAREAS, size, scripts: [standingAt(at), ANNOUNCED] });
};

flow('Flow 37 — Tareas Hogar project page', async () => {
  const data = projectPage('tareas-hogar');
  const { start, late, rules: evidence, screens, removed, made, contact } = data;
  const REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';
  const [PAPER, TEXT, MUTED, GREEN, NIGHT, DAWN] = ['rgb(247, 245, 240)', 'rgb(31, 36, 33)', 'rgb(93, 101, 95)', 'rgb(63, 111, 90)', 'rgb(22, 25, 23)', 'rgb(127, 183, 156)'];
  const openPage = projectPageAt(TAREAS);
  const later = [CHORE.laterLead, ...CHORE.steps.slice(1), ...Object.values(CHORE.back), ...CHORE.reasons.steps.slice(1), CHORE.reasons.whole, CHORE.reasons.minimum, CHORE.history.minimum].map(({ es }) => es);

  // Step 1: a first visit, in Spanish and light, the bar always in view; nothing from outside the site.
  await openPage('es');
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, bar: [...document.querySelector('.topbar').children].map((node) => node.textContent.trim()) })`);
  assert.deepEqual(first, { lang: 'es', title: 'Tareas Hogar — reimon.dev', icon: '/assets/icon.svg', bar: [data.back.label.es, 'EN'] });
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);
  assert.deepEqual(await evaluate(`(() => { const [bar, toggle] = ['.topbar', '[data-role="language-toggle"]'].map((node) => document.querySelector(node).getBoundingClientRect()); return [Math.round(bar.top), toggle.top >= 0 && toggle.bottom <= innerHeight]; })()`), [0, true], 'the top bar is always in view');
  const everything = () => evaluate(`[document.title, document.querySelector('#app').textContent, ...[...document.images].map((image) => image.alt), ...[...document.querySelectorAll('[aria-label]')].map((node) => node.getAttribute('aria-label'))].join('|')`);
  const spanish = await everything();

  // Step 2: from the panel, dark as it was, in the stored language; the toggle and the way back.
  await openIn('en', '#tareas-hogar');
  const own = await evaluate(`(() => { const panel = document.getElementById('tareas-hogar'); const link = panel.querySelector('.to-page a');
    return { button: link.textContent, callout: panel.querySelector('.callout').textContent, badge: Boolean(panel.querySelector('.built-badge')), repository: panel.innerHTML.includes('github.com'), ground: getComputedStyle(panel).backgroundColor + getComputedStyle(panel).backgroundImage }; })()`);
  assert.deepEqual([own.button, own.callout, own.badge, own.repository, paintsDark(own.ground)], [panel('tareas-hogar').page.label.en, panel('tareas-hogar').callout.en, true, false, true]);
  await follow('#tareas-hogar .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], [`/${TAREAS}`, 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused(), await everything()], ['es', 'language-toggle', spanish], 'the toggle switches every string and keeps the focus');
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#tareas-hogar', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('tareas-hogar').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const portfolioImages = await evaluate(`[...document.images].map((image) => new URL(image.getAttribute('src'), location.href).pathname)`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    const say = (text) => text[language];
    // Every text of the data in this language but those of a later moment of the row, none of the other; no name, phone, endpoint or count of scenarios.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.querySelector('#app').textContent, ...[...document.images].map((image) => image.alt), ...[...document.querySelectorAll('[aria-label]')].map((node) => node.getAttribute('aria-label'))].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data).filter(({ es }) => !later.includes(es))) {
      assert.ok(body.includes(say(pair)), `${language}: shows "${say(pair)}"`);
      if (pair[other].length > 20 && pair[other] !== say(pair)) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:/i, `${language}: no author's name or phone`);
    assert.deepEqual([...new Set(source.match(/github\.com\/[\w.\/-]+/g))], ['github.com/neurohogar/tareas-hogar'], `${language}: the one repository`);
    assert.equal(hasForbiddenText(source), false);
    assert.doesNotMatch(body, /\d[\d.,]*\s+(?:\S+\s+)?(?:escenarios?|scenarios?)\b/i, `${language}: no count of scenarios`);
    assert.ok(!body.includes(String(panel('tareas-hogar').scenarios)), `${language}: the panel's count is not on the page`);

    // Step 1: the grounds and the typeface, the site's own files; only the arrows and the check are the system's.
    assert.deepEqual(await evaluate(`[...['body', '.topbar', '#atraso', '#contacto', '#contacto .btn:not(.outline)', '.th-start .btn:not(.outline)', '.th-start .outline'].map((part) => getComputedStyle(document.querySelector(part)).backgroundColor), getComputedStyle(document.body).color]`),
      [PAPER, PAPER, GREEN, NIGHT, DAWN, GREEN, NO_FILL, TEXT], `${language}: the grounds`);
    assert.deepEqual(await systemGlyphs('(node.textContent.match(/[←→↗↓✓]/g) ?? []).length'), [], `${language}: no text falls back to another typeface`);
    assert.deepEqual(await evaluate(`(() => { const family = (node) => getComputedStyle(node).fontFamily.split(',')[0].replaceAll('"', '');
      const texts = [...document.querySelectorAll('body *:not(script, style)')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()));
      return { others: texts.filter((node) => !node.matches('.lang-code') && family(node) !== 'Atkinson').map((node) => node.textContent.slice(0, 30) + ': ' + family(node)),
        code: family(document.querySelector('.lang-code')), logo: document.querySelectorAll('h1 img, h1 svg').length,
        loaded: [...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '') + ' ' + face.weight))].filter((face) => !face.startsWith('JetBrains Mono')).sort() }; })()`),
      { others: [], code: 'JetBrains Mono', logo: 0, loaded: ['Atkinson 400', 'Atkinson 600', 'Atkinson 700'] }, `${language}: everything in the app's typeface, in its three weights, but the language code`);
    for (const [selector, face] of [['h1', /^AtkinsonHyperlegible/], ['.pitch', /^AtkinsonHyperlegible/], ['.topbar .back', /^AtkinsonHyperlegible/], ['.th-with', /^AtkinsonHyperlegible/], [chorePart('done'), /^AtkinsonHyperlegible/], ['.lang-code', /^JetBrainsMono/]]) {
      const drawn = (await facesDrawn(selector)).filter(([, served]) => served);
      assert.ok(drawn.length && drawn.every(([name]) => face.test(name)), `${language}: ${selector} is drawn with ${JSON.stringify(drawn)}`);
    }

    // Steps 3, 4, 13 and 14: what each part holds, in order.
    const content = await evaluate(`(() => { const text = (selector) => [...document.querySelectorAll(selector)].map((node) => node.textContent); const style = (node) => getComputedStyle(typeof node === 'string' ? document.querySelector(node) : node); const size = (node) => parseFloat(style(node).fontSize);
      return { copy: [...document.querySelector('.th-copy').children].map((node) => node.classList[0] ?? node.localName), label: [...new Set([...document.querySelectorAll('.th-copy .kicker, .th-copy .kicker *')].map((node) => style(node).color + ' ' + style(node).textTransform))],
        start: [...document.querySelectorAll('.th-start li')].map((row) => [row.querySelector('p').textContent, row.querySelector('p').firstChild.textContent, Number(style(row.querySelector('b')).fontWeight) >= 600, row.querySelector('a').textContent]),
        parts: [...document.querySelectorAll('main > section')].slice(1).map((part) => [part.id, part.querySelector('h2').textContent]), gone: document.querySelectorAll('main :is(.tag, .figures, dl, .callout, .chips, .bdd-mark)').length,
        late: [document.querySelector('.th-due').textContent, size('.th-due') > Math.max(size('#atraso h2'), size('#atraso .th-lead')), document.querySelector('.th-due span').getBoundingClientRect().top >= document.querySelector('.th-due').getBoundingClientRect().top + size('.th-due') * .9],
        rules: [...document.querySelectorAll('.th-rules li')].map((rule) => [rule.querySelector('h3').textContent, rule.querySelector('b').textContent, rule.querySelector('p').textContent]), unknown: text('.th-unknown'),
        screens: [...document.querySelectorAll('.th-screens li')].map((screen) => [screen.querySelector('h3').textContent, screen.querySelector('p').textContent, screen.querySelectorAll('.android img').length]),
        removed: [...document.querySelectorAll('.th-removed li')].map((row) => [row.querySelector('i').textContent, row.querySelector('i').getAttribute('aria-hidden'), row.querySelector('s').textContent, style(row.querySelector('s')).textDecorationLine, row.querySelector('.th-why').textContent]),
        made: text('.th-made .th-lead'), with: text('.th-with'), broken: [...document.images].filter((image) => !image.naturalWidth).length, captures: [...document.querySelectorAll('main .android img')].map((image) => new URL(image.getAttribute('src'), location.href).pathname),
        turned: [...document.querySelectorAll('.th-phone, .th-screens figure')].flatMap((figure) => [figure, ...figure.querySelectorAll('*')]).filter((node) => style(node).transform !== 'none' || style(node).rotate !== 'none').length,
        anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target + ' ' + link.rel)) }; })()`);
    assert.deepEqual([content.copy, content.label], [['kicker', 'h1', 'pitch', 'th-start'], [`${MUTED} none`]], `${language}: the copy in order, the label in one colour and as written`);
    assert.deepEqual(content.start, [start.minimum, start.first].map((row) => [`${say(row.lead)} ${say(row.text)}`, say(row.lead), true, say(row.action.label)]), `${language}: the two rows of the start`);
    assert.deepEqual(content.parts, [CHORE, late, evidence, screens, removed, made, contact].map((part) => [part.id, say(part.title)]), `${language}: the parts in order`);
    assert.deepEqual([content.gone, content.broken, content.turned], [0, 0, 0], `${language}: no name line, figure, callout, chip or logo; every image loads and no phone is tilted`);
    assert.deepEqual(content.late, [`${say(late.line.due)} ${say(late.line.ago)}`, true, true], `${language}: the late date, the largest text of its band, on two lines`);
    assert.deepEqual([content.rules, content.unknown], [evidence.items.map((rule) => [say(rule.title), say(rule.strength), `${say(rule.strength)} ${say(rule.text)}`]), [say(evidence.unknown)]], `${language}: the four rules with their evidence`);
    assert.deepEqual(content.screens, screens.items.map((screen) => [say(screen.title), say(screen.text), 1]), `${language}: the two screens`);
    assert.deepEqual(content.removed, removed.items.map((item) => ['✓', 'true', say(item.name), 'line-through', say(item.why)]), `${language}: what was removed`);
    assert.deepEqual([content.made, content.with], [made.texts.map(say), ['SvelteKit · TypeScript · Vite · Firebase Auth · Firestore · PWA · Vitest · Playwright · AGPL-3.0']], `${language}: how it is made`);
    assert.deepEqual(content.captures.map((path) => portfolioImages.includes(path)), [true, false, false], `${language}: the hero's capture is the panel's, the other two are only here`);
    assert.deepEqual(content.anchors, ['../#tareas-hogar', '#contacto', '#tarea', `${REPOSITORY} _blank noopener noreferrer`, '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#tareas-hogar'], `${language}: seven links, only the repository in a new tab`);

    // Steps 3, 5, 13 and 17: the layout by width.
    for (const size of CHORE_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const m = await evaluate(`(() => { const of = (node) => (typeof node === 'string' ? document.querySelector(node) : node).getBoundingClientRect();
        const beside = (left, right) => of(left).right <= of(right).left && of(left).bottom > of(right).top; const under = (above, below) => of(below).top >= of(above).bottom;
        const items = [...document.querySelectorAll('.th-screens li')].map((item) => [item.querySelector('figure'), item.querySelector('div:not(figure *)')]);
        return { wide: document.documentElement.scrollWidth - innerWidth, past: [...document.body.querySelectorAll('*')].filter((node) => { const own = of(node); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          phone: [beside('.th-copy', '.th-phone'), under('.th-copy', '.th-phone')], aside: [beside('.th-content', '.th-aside'), under('.th-content', '.th-aside')],
          screens: [of(items[0][0]).top === of(items[1][0]).top, under(items[0][0], items[1][0])], words: [items.every(([phone, words]) => under(phone, words)), items.every(([phone, words]) => beside(phone, words))],
          bands: ['#atraso', '#contacto'].every((band) => of(band).left <= 0 && of(band).right >= document.documentElement.clientWidth) }; })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.bands], [0, [], true], `${at}: no sideways scroll, nothing past the sides, the bands from side to side`);
      assert.deepEqual([m.phone, m.aside], [[wide, !wide], [wide, !wide]], `${at}: the phone and the reason, beside or under`);
      assert.deepEqual([m.screens, m.words], [[tablet, !tablet], [tablet, !tablet]], `${at}: the two screens and their words`);
    }
    // Step 13: the late date is a fixed example.
    await openChore(language, { at: '2027-03-05T09:00' });
    assert.equal(await evaluate(`document.querySelector('.th-due').textContent`), content.late[0], `${language}: the late date is not reckoned from today`);
    assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${language}: contrast`);
  }

  // Steps 3 and 14: the links lead where they say, and a phone opens nothing.
  for (const [selector, hash] of [['.th-start li:first-child a', '#contacto'], ['.th-start li:last-child a', '#tarea']]) {
    await openPage('es');
    await clickOn(selector);
    await until(() => evaluate(`location.hash === '${hash}' && Math.abs(document.querySelector('${hash}').getBoundingClientRect().top) < innerHeight / 2`), `the jump to ${hash}`);
  }
  await openPage('es');
  for (const phone of ['.th-phone', '.th-screens li:first-child figure', '.th-screens li:last-child figure']) {
    await evaluate(`document.querySelector('${phone}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await clickOn(phone);
    assert.deepEqual([await evaluate(ADDRESS), await count('dialog[open], .viewer:not([hidden])'), await evaluate(`document.querySelector('${phone} img').closest('a, button')`)], [`/${TAREAS}`, 0, null], `${phone} opens nothing`);
  }
  await evaluate(`document.querySelector('.th-links').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  const tab = await clickOpensTab('.th-links a:first-child');
  assert.equal(tab.canAccessOpener, false, 'the repository cannot reach back');
  assert.ok(tab.url === '' || tab.url === 'about:blank' || tab.url.startsWith(REPOSITORY), `it goes to the repository (${tab.url})`);
  await evaluate(`document.querySelector('.cta a[href^="mailto:"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  const mail = once('Page.frameRequestedNavigation');
  await clickOn('.cta a[href^="mailto:"]');
  assert.equal((await mail).url, `mailto:${PROFILE.email}`, 'the button opens the email');
  for (const [selector, address] of [['.th-links a:last-child', '/bdd-pipeline/'], ['.cta .actions a:last-child', '/#tareas-hogar']]) {
    await openPage('es');
    await follow(selector);
    assert.equal(await evaluate(ADDRESS), address, `${selector} leads to ${address}`);
  }
}, { seconds: 60 });

flow('Flow 37 — Tareas Hogar project page: "Done" stays still and nothing moves under the row', async () => {
  // Where "Done" is, in the page's pixels, and where what is under the row starts, how tall the page is and how far it has scrolled.
  const spot = () => evaluate(`(() => { const { x, y, width, height } = document.querySelector('${chorePart('done')}').getBoundingClientRect(); return { x, y, width, height }; })()`);
  const below = () => evaluate(`[document.querySelector('#atraso').getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight, scrollY]`);
  // Texts and buttons of the row that run into one another, past its sides or under a finger's size, and the line of the step's buttons.
  const drawn = () => evaluate(`(() => { const seen = [...document.querySelectorAll('#tarea .th-chore :is(p, h3, button, .th-entry span)')].filter((node) => ${SEEN}(node) && node.textContent && !node.matches('.th-entry'));
    const lines = (node) => { if (node.localName === 'button') return [node.getBoundingClientRect()]; const range = document.createRange(); range.selectNodeContents(node); return [...range.getClientRects()].filter((box) => box.width > 1); };
    const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
    const row = document.querySelector('.th-chore').getBoundingClientRect(); const boxes = seen.map((node) => [node.textContent, lines(node)]);
    const [step, previous, done] = ['step', 'previous', 'done'].map((role) => document.querySelector('[data-role="chore-' + role + '"]'));
    return { wide: document.documentElement.scrollWidth - innerWidth,
      out: boxes.filter(([, own]) => own.some((box) => box.left < row.left - 1 || box.right > row.right + 1 || box.bottom > row.bottom + 1)).map(([text]) => text),
      clash: boxes.flatMap(([text, own], at) => boxes.slice(at + 1).filter(([, others]) => own.some((box) => others.some((one) => over(box, one)))).map(([one]) => text + ' / ' + one)),
      small: [...document.querySelectorAll('a, button, .th-check')].filter((node) => ${SEEN}(node)).filter((node) => { const { width, height } = node.getBoundingClientRect(); return width < 44 || height < 44; }).map((node) => node.textContent),
      ownLine: !${SEEN}(done) || (done.getBoundingClientRect().top >= Math.max(...lines(step).map(({ bottom }) => bottom)) && Math.abs(done.getBoundingClientRect().right - step.getBoundingClientRect().right) < 1
        && (previous.hidden || (previous.getBoundingClientRect().top === done.getBoundingClientRect().top && previous.getBoundingClientRect().right < done.getBoundingClientRect().left))) }; })()`);
  for (const language of ['es', 'en']) {
    await openChore(language, { at: YEAR_END });
    for (const size of CHORE_SIZES) {
      const at = `${size} ${language}`;
      await viewport(size);
      await settle();
      await evaluate(`document.querySelector('.th-moments').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      // Step 6: three presses on one spot, the middle and near each corner, complete the row; "Done" does not move.
      const still = await spot();
      const { x, y, width, height } = still;
      for (const [across, down] of [[width / 2, height / 2], [4, 4], [width - 4, 4], [4, height - 4], [width - 4, height - 4]]) {
        for (let presses = 1; presses <= 3; presses++) {
          assert.deepEqual(await spot(), still, `${at}: "Done" stays still, press ${presses}`);
          await clickAt({ x: x + across, y: y + down });
        }
        assert.equal(await evaluate(`document.querySelector('${chorePart('check')}').checked`), true, `${at}: three presses at ${across},${down} complete the row`);
        await evaluate(`(() => { const press = (role) => document.querySelector('[data-role="chore-' + role + '"]').click(); press('undo'); press('previous'); press('previous'); document.activeElement.blur(); })()`);
      }
      // Step 7: nothing under the row moves in any of its moments, and nothing in it is cut or runs into another.
      const fresh = await below();
      for (const [action, what] of [['done', 'the second step'], ['done', 'the third step'], ['previous', 'one back'], ['done', 'the third step again'], ['done', 'completed'], ['undo', 'undone'], ['minimum', 'completed as a minimum'], ['check', 'unchecked'], ['previous', 'the second step'], ['check', 'checked at the second step'], ['check', 'unchecked'], ['previous', 'the first step']]) {
        await clickOn(chorePart(action));
        assert.deepEqual(await below(), fresh, `${at}, ${what}: nothing moves under the row`);
        const { small, ...rest } = await drawn();
        assert.deepEqual(rest, { wide: 0, out: [], clash: [], ownLine: true }, `${at}, ${what}: whole, each text in its place`);
        if (size === '390x844') assert.deepEqual(small, [], `${at}, ${what}: 44px targets`);
      }
      assert.deepEqual(await choreNow(), openRow(language, 0), `${at}: the row is as it arrived`);
    }
  }
  // Step 6 with a finger, on every phone, upright and on its side.
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  try {
    for (const language of ['es', 'en']) {
      await openChore(language, { size: '390x844' });
      for (const size of CHORE_SIZES.filter((each) => widthOf(each) < 720 || each === '844x390')) {
        await viewport(size);
        await settle();
        await evaluate(`document.querySelector('.th-moments').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        const { x, y, width, height } = await spot();
        for (let taps = 1; taps <= 3; taps++) { await tap(x + width / 2, y + height / 2); await sleep(100); }
        assert.deepEqual(await choreNow(), completedRow(language, 'whole', language === 'es' ? 'martes 17' : 'Tuesday 17', '14:05'), `${size} ${language}: three taps complete the row`);
        await evaluate(`(() => { const press = (role) => document.querySelector('[data-role="chore-' + role + '"]').click(); press('undo'); press('previous'); press('previous'); document.activeElement.blur(); })()`);
      }
    }
  } finally {
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  }
}, { seconds: 60 });

flow('Flow 37 — Tareas Hogar project page: what the row does and forgets', async () => {
  try {
    for (const language of ['es', 'en']) {
      // Steps 5 and 8: the steps, completing and undoing, whole and as a minimum, with the clock on 10 November 2026.
      const tuesday = language === 'es' ? 'martes 17' : 'Tuesday 17';
      await openChore(language);
      const reads = async (row, how) => assert.deepEqual(await choreNow(), row, `${language}: ${how}`);
      const whole = completedRow(language, 'whole', tuesday, '14:05');
      await reads(openRow(language, 0), 'on arrival');
      await pressChore('check');
      assert.equal(await evaluate(`document.querySelector('.th-wait').getBoundingClientRect().top >= document.querySelector('.th-done .th-line').getBoundingClientRect().bottom`), true, `${language}: the day and "Undo" stand over the thin bar`);
      await pressChore('check');
      for (const [role, row, how] of [['done', openRow(language, 1), 'the second step'], ['done', openRow(language, 2), 'the third step'], ['done', whole, 'completed'], ['undo', openRow(language, 2), 'undone, at the third step'],
        ['previous', openRow(language, 1), 'back at the second'], ['minimum', completedRow(language, 'minimum', tuesday, '14:05'), 'completed as a minimum'], ['undo', openRow(language, 1), 'undone, at the second step'], ['previous', openRow(language, 0), 'back at the first']]) {
        await pressChore(role);
        await reads(row, how);
      }
      for (const step of [0, 1, 2]) {
        if (step) await pressChore('done');
        await pressChore('check');
        await reads(whole, `the box at step ${step + 1}`);
        await pressChore('check');
        await reads(openRow(language, step), `the box again at step ${step + 1}`);
      }

      // Step 9: the day it comes back.
      for (const [at, day, hour] of [['2026-10-26T09:00', { es: 'lunes 2 de noviembre', en: 'Monday 2 November' }, '09:00'], [YEAR_END, { es: 'miércoles 6 de enero de 2027', en: 'Wednesday 6 January 2027' }, '23:50']]) {
        await openChore(language, { at });
        await pressChore('check');
        await reads(completedRow(language, 'whole', day[language], hour), `completed on ${at}`);
      }
      await evaluate(`window.__at('2026-12-31T00:10')`);
      await evaluate(`(document.dispatchEvent(new Event('visibilitychange')), dispatchEvent(new Event('focus')))`);
      await reads(completedRow(language, 'whole', language === 'es' ? 'miércoles 6 de enero de 2027' : 'Wednesday 6 January 2027', '23:50'), 'past midnight');
      for (const [zone, day, hour] of [['Asia/Tokyo', { es: 'miércoles 18', en: 'Wednesday 18' }, '02:05'], ['America/New_York', { es: 'martes 17', en: 'Tuesday 17' }, '12:05']]) {
        await openChore(language, { at: '2026-11-10T17:05Z', zone });
        await pressChore('check');
        await reads(completedRow(language, 'whole', day[language], hour), `in ${zone}`);
      }

      // Step 10: nothing is kept or sent, and every way back brings the fresh row, which answers.
      const other = language === 'es' ? 'en' : 'es';
      await openChore(language);
      const kept = () => evaluate(`JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.length])`);
      const [before, asked] = [await kept(), requests.length];
      for (const role of ['done', 'done', 'previous', 'minimum', 'undo', 'check']) await pressChore(role);
      assert.deepEqual([await kept(), requests.slice(asked)], [before, []], `${language}: nothing stored, nothing sent`);
      const back = (way) => async () => {
        await evaluate(`addEventListener('pageshow', ({ persisted }) => { window.__restored = persisted; })`);
        await follow(way);
        assert.notEqual(await evaluate(PATH_NAME), `/${TAREAS}`, `${language}: ${way} leaves the page`);
        await evaluate('history.back()');
        await until(async () => (await evaluate(PATH_NAME).catch(() => '')) === `/${TAREAS}`, `${language}: Back from ${way}`);
        await settle();
        // The transition takes the clicks until it is over.
        await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the transition back from ${way} ends`);
        assert.equal(await evaluate('window.__restored'), true, `${language}: Back from ${way} brings the page whole from the browser's cache`);
      };
      const toggle = () => clickOn('[data-role="language-toggle"]');
      for (const [leave, how] of [[async () => pressChore('minimum'), 'completed'], [async () => { await pressChore('done'); await pressChore('done'); }, 'at its third step']]) {
        for (const [way, go, now] of [['a reload', reload, language], ['the toggle', toggle, other], ['the toggle back', toggle, language], ['the portfolio', back('.topbar .back'), language], ['bdd-pipeline', back('.th-links a:last-child'), language]]) {
          await leave();
          await go();
          assert.deepEqual(await choreNow(), openRow(now, 0), `${language}, left ${how}: fresh after ${way}`);
          await pressChore('done');
          assert.deepEqual(await choreNow(), openRow(now, 1), `${language}, left ${how}: it answers after ${way}`);
          await pressChore('previous');
        }
      }
    }
    // Step 8: the row changes at once, with reduced motion off and on.
    for (const still of [false, true]) {
      await reduceMotion(still);
      await openChore('es');
      for (const role of ['done', 'previous', 'done', 'done', 'done', 'undo', 'minimum', 'undo', 'check', 'check']) {
        assert.deepEqual(await evaluate(`(() => { document.querySelector('${chorePart(role)}').click(); return document.getAnimations().filter((animation) => animation.effect.target.closest('#tarea')).length; })()`), 0, `"${role}" animates nothing`);
      }
    }
  } finally {
    await reduceMotion(false);
    await send('Emulation.setTimezoneOverride', { timezoneId: '' });
  }
}, { seconds: 60 });

flow('Flow 37 — Tareas Hogar project page: keyboard, screen readers, contrast and no scripts', async () => {
  const data = projectPage('tareas-hogar');
  const [GREEN, DAWN] = ['rgb(63, 111, 90)', 'rgb(127, 183, 156)'];
  const focusedText = () => evaluate(`document.activeElement.matches('${chorePart('check')}') ? 'the box' : document.activeElement.dataset.role === 'language-toggle' ? 'language-toggle' : document.activeElement.textContent`);
  for (const language of ['es', 'en']) {
    const { steps, back } = choreWords(language);
    const said = async () => evaluate('window.__said.splice(0)');
    const contactButtons = data.contact.actions.map(({ label }) => label[language]);
    // Step 11: the order of Tab, each with its ring on its ground.
    await openChore(language, { size: '1440x900' });
    const goes = async (row) => {
      const visited = [];
      const order = [data.back.label[language], 'language-toggle', data.start.minimum.action.label[language], data.start.first.action.label[language], 'the box', ...row, ...data.made.links.map(({ label }) => label[language]), ...contactButtons];
      // A key comes first: after the mouse a focus shows no ring.
      await press('Escape');
      await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); })()`);
      for (let step = 0; step < order.length; step++) {
        await press('Tab');
        assert.equal(await focusRingNow(), true, `${language}: a visible focus ring, stop ${step + 1}`);
        assert.equal(await evaluate('getComputedStyle(document.activeElement).outlineColor'), step >= order.length - 2 ? DAWN : GREEN, `${language}: the ring stands on its ground, stop ${step + 1}`);
        visited.push(await focusedText());
      }
      assert.deepEqual(visited, order, `${language}: the order of Tab`);
    };
    const [done, previous, minimum, undo] = [CHORE.done, CHORE.previous, CHORE.minimum.action, CHORE.undo].map((text) => text[language]);
    await goes([done, minimum]);
    await pressChore('done');
    await goes([previous, done, minimum]);

    // Steps 11 and 12: with the keyboard alone, where the focus goes, what is said, once each, and the page still.
    await openChore(language);
    assert.deepEqual(await said(), [], `${language}: nothing is announced on arrival`);
    await clickOn('[data-role="language-toggle"]');
    await clickOn('[data-role="language-toggle"]');
    assert.deepEqual(await said(), [], `${language}: nor after a change of language`);
    await evaluate(`document.querySelector('.th-chore').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const tuesday = back(language === 'es' ? 'martes 17' : 'Tuesday 17');
    const { steps: reasons, whole, minimum: less } = CHORE.reasons;
    // The regions are there, in the tree, before they speak, and none interrupts.
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"], output')].map((node) => [node.dataset.role, node.getAttribute('aria-live') ?? node.getAttribute('role'), getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility === 'visible'])`),
      [['chore-step', 'polite', true], ['chore-back', 'polite', true], ['chore-reason', 'status', true]], `${language}: the live regions`);
    for (const [start, key, focus, line, reason] of [
      ['done', 'Enter', done, steps[1], reasons[1]], [null, 'Space', done, steps[2], reasons[2]], [null, 'Enter', undo, tuesday, whole], [null, 'Enter', done, steps[2], reasons[2]],
      ['previous', 'Space', previous, steps[1], reasons[1]], [null, 'Enter', done, steps[0], reasons[0]], ['minimum', 'Space', undo, tuesday, less], [null, 'Space', done, steps[0], reasons[0]],
      ['check', 'Space', 'the box', tuesday, whole], [null, 'Space', 'the box', steps[0], reasons[0]], ['minimum', 'Enter', undo, tuesday, less], [null, 'Enter', done, steps[0], reasons[0]]
    ]) {
      if (start) await evaluate(`document.querySelector('${chorePart(start)}').focus({ preventScroll: true })`);
      const from = await evaluate('scrollY');
      await press(key);
      assert.deepEqual([await focusedText(), await evaluate('scrollY'), await said()], [focus, from, [line, reason[language]]], `${language}, ${key} on ${start ?? 'the same'}: the focus, the page still, what is said`);
    }

    // Step 12: what a screen reader finds, open and completed.
    const tree = await readerTree();
    const read = (role) => tree.filter((node) => node.role === role).map(({ name }) => name);
    assert.deepEqual([read('main').length, read('alert').length], [1, 0], `${language}: one main and nothing that interrupts`);
    const titles = [data.chore, data.late, data.rules, data.screens, data.removed, data.made, data.contact].map(({ title }) => title[language]);
    const exposed = async () => (await send('Accessibility.getFullAXTree')).nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: plain(String(node.name?.value ?? '')), ...Object.fromEntries((node.properties ?? []).map(({ name, value }) => [name, value.value])) }));
    const headings = (await exposed()).filter(({ role }) => role === 'heading');
    assert.deepEqual([1, 2].map((level) => headings.filter((heading) => heading.level === level).map(({ name }) => name)), [['Tareas Hogar'], titles], `${language}: the headings of the first and second level`);
    const boxState = async () => (await exposed()).filter(({ role }) => role === 'checkbox').map(({ name, checked }) => [name, String(checked)]);
    assert.deepEqual(await boxState(), [[CHORE.check[language], 'false']], `${language}: the box says it is not checked`);
    assert.deepEqual([read('checkbox'), read('image').sort()], [[CHORE.check[language]], [data.capture, ...data.screens.items].map(({ alt }) => alt[language]).sort()], `${language}: the box and the captures`);
    for (const list of ['.th-start', '.th-rules ul', '.th-screens ul', '.th-removed ul']) assert.equal(await roleOf(list), 'list', `${language}: ${list} reads as a list`);
    const heard = () => readerText();
    const opened = await heard();
    assert.ok(!opened.includes('✓') && ![undo, CHORE.history.today[language], CHORE.back.lead[language], previous].some((text) => opened.split('\n').includes(text)), `${language}: an open row reads nothing of the completed one`);
    await evaluate(`document.querySelector('${chorePart('minimum')}').click()`);
    const closed = await heard();
    assert.ok(closed.includes(tuesday) && ![done, minimum, previous, steps[0], choreWords(language).minimum, CHORE.history.empty[language]].some((text) => closed.split('\n').includes(text)), `${language}: a completed row reads nothing of the open one`);
    assert.deepEqual(await boxState(), [[CHORE.check[language], 'true']], `${language}: the box says it is checked`);
    assert.equal(await roleOf('.th-wait'), 'ignored', `${language}: the thin bar is not read`);

    // Step 16: as painted, at the third step and completed. Flow 8 reads the page as it opens.
    await reduceMotion(true);
    for (const size of PAINTED_SIZES) {
      await openChore(language, { size });
      for (const role of ['done', 'done']) await pressChore(role);
      await evaluate('document.activeElement.blur()');
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted at the third step`);
      await pressChore('minimum');
      await evaluate('document.activeElement.blur()');
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, completed`);
    }
    // Until the module arrives the controls are off and still read; then they answer, and nothing moves.
    const module = /\/pages\/tareas-hogar\.mjs$/;
    const places = () => evaluate(`[...document.querySelectorAll('main *')].map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return [x, y + scrollY, width, height].join(); }).join('|')`);
    const off = () => evaluate(`[...document.querySelectorAll('#tarea :is(input, button)')].map((node) => node.disabled)`);
    for (const size of PAINTED_SIZES) {
      await viewport(size);
      await network(true, '*tareas-hogar.mjs*');
      try {
        hold(module);
        const loaded = once('Page.loadEventFired');
        await send('Page.navigate', { url: `${ORIGIN}/${language}/${TAREAS}` });
        await loaded;
        await requested(module);
        await evaluate(SETTLE);
        assert.deepEqual([...new Set(await off())], [true], `${size} ${language}: the controls are off while the module is held`);
        assert.deepEqual(await choreNow(), openRow(language, 0), `${size} ${language}: the row whole while the module is held`);
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the controls off`);
        const before = await places();
        await arrive(module);
        await settle();
        assert.deepEqual([[...new Set(await off())], before === await places()], [[false], true], `${size} ${language}: the module arrives, the controls answer and nothing moves`);
      } finally {
        await network(false);
      }
    }
    await reduceMotion(false);

    // Step 15: with scripts off the row reads whole, its controls are off, and the rest works.
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    try {
      const visit = async () => { const loaded = once('Page.loadEventFired'); await send('Page.navigate', { url: `${ORIGIN}/${language}/${TAREAS}` }); await loaded; await sleep(400); };
      const go = async (selector, address) => {
        await visit();
        await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await clickOn(selector);
        await until(async () => (await evaluate('location.pathname + location.hash').catch(() => '')) === address, `${language}: scripts off, ${selector} leads to ${address}`);
      };
      await visit();
      assert.deepEqual([[...new Set(await off())], await choreNow()], [[true], openRow(language, 0)], `${language}: scripts off, the row whole and its controls off`);
      for (const role of ['done', 'minimum', 'check']) await pressChore(role);
      assert.deepEqual(await choreNow(), openRow(language, 0), `${language}: scripts off, pressing does nothing`);
      assert.deepEqual([await evaluate(contrastAudit('main *')), await evaluate(`[...document.querySelectorAll('#tarea, #tarea *')].filter((node) => getComputedStyle(node).opacity !== '1').length`)], [[], 0], `${language}: scripts off, contrast`);
      const other = language === 'es' ? 'en' : 'es';
      const here = `/${language}/${TAREAS}`;
      for (const [selector, address] of [['.th-start li:first-child a', `${here}#contacto`], ['.th-start li:last-child a', `${here}#tarea`], ['.th-links a:last-child', `/${language}/bdd-pipeline/`], ['.topbar .back', `/${language}/#tareas-hogar`], ['.cta .actions a:last-child', `/${language}/#tareas-hogar`], ['[data-role="language-toggle"]', `/${other}/${TAREAS}`]]) await go(selector, address);
    } finally {
      await send('Emulation.setScriptExecutionDisabled', { value: false });
    }
  }
}, { seconds: 60 });

// ---------- Flow 38: Turnero del CED's page, its kiosk, its room and its desk ----------

const TURNERO = 'turnero/';
const QUEUE_PAGE = projectPage('turnero');
// Flow 38's "every size".
const QUEUE_SIZES = [...FIT_SIZES, '320x568', '390x664', '430x932', '600x900', '768x768', '820x1180', '844x390', '959x1280', '959x900', '960x900', '1100x800', '2560x1440'];
// Step 4: where the six queues are in sight before any scroll.
const KIOSK_IN_SIGHT = [...FIT_SIZES, '390x664', '430x932', '600x900', '768x768', '820x1180', '959x1280', '1100x500', '1100x800', '1279x620', '1280x500', '1536x730', '2560x1440'];
// The page's timers and its date on one clock, stopped at a moment of the place it is opened in: `__pass` lets time go by, each
// timer at its moment, and `__leap` moves the date alone, as a tab in the background or a clock that is set does.
const clockAt = (moment) => `(() => { const Real = Date; let at = new Real('${moment}').getTime(); let gone = 0; let next = 0; let queue = [];
  window.Date = class extends Real { constructor(...given) { given.length ? super(...given) : super(at); } static now() { return at; } };
  window.setTimeout = (callback, wait = 0) => { queue.push({ id: ++next, at: gone + wait, callback }); return next; };
  window.clearTimeout = (id) => { queue = queue.filter((timer) => timer.id !== id); };
  window.__leap = (long) => { at += long; };
  window.__pass = (long) => { const end = gone + long;
    for (;;) { queue.sort((a, b) => a.at - b.at || a.id - b.id); if (!queue.length || queue[0].at > end) break; const timer = queue.shift(); at += timer.at - gone; gone = timer.at; timer.callback(); }
    at += end - gone; gone = end; }; })()`;
const A_MINUTE = 60000;
const ARRIVES = '2026-12-31T20:45:45';
const openQueue = async (language, options = {}) => {
  await projectPageAt(TURNERO)(language, { scripts: [clockAt(ARRIVES), ANNOUNCED], ...options });
  await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the page at rest`);
  await saidNow();
};
// The visitor's acts, one after the other: a letter takes a ticket of its queue, "+L" and "-L" press it at the desk, and "F*86" touches it 86 times.
const QUEUE_ACT = (act) => { const [what, times = 1] = act.split('*'); const button = what === 'call' || what === 'again' ? `[data-role="${what}"]` : /^[+-]/.test(what) ? `[data-attend="${what.slice(1)}"]` : `[data-queue="${what}"]`;
  return `for (let time = 0; time < ${times}; time++) { const button = document.querySelector('${button}'); button.focus({ preventScroll: true }); button.click(); }`; };
const inRoom = (...acts) => evaluate(acts.map(QUEUE_ACT).join('\n'));
// Ends the changes of colour on their way, so what is read is where they lead.
const SETTLED = `for (const each of document.getAnimations()) if (each.transitionProperty) each.finish();`;
// Everything the page says of the room, as it shows.
const roomNow = () => evaluate(`(() => { ${SETTLED} const text = (node) => node?.textContent.replace(/\\s+/g, ' ').trim() ?? ''; const one = (selector) => text(document.querySelector(selector)); const all = (selector) => [...document.querySelectorAll(selector)];
  return { paper: one('.tn-number'), date: one('[data-role="printed-at"]'), beside: all('.tn-turn > *').map(text), strip: [...document.querySelector('.tn-status').children].map(text).filter(Boolean), gold: getComputedStyle(document.querySelector('.tn-status')).backgroundColor === 'rgb(255, 185, 28)',
    large: all('.tn-now dd').map(text), previous: all('.tn-before li').map((item) => text(item.querySelector('b')) + ' ' + item.querySelector('span').lastChild.textContent), average: one('.tn-before p b'),
    desk: all('[data-attend][aria-pressed="true"]').map((button) => button.dataset.attend).join(''), next: one('.tn-next'), call: document.querySelector('[data-role="call"]').getAttribute('aria-disabled') !== 'true',
    list: all('.tn-waiting tbody tr').map((row) => [...row.children].map(text).join(' ')), dimmed: all('.tn-waiting tbody tr').filter((row) => getComputedStyle(row).color !== getComputedStyle(row.closest('table')).color).map((row) => text(row.firstChild)), under: one('.tn-more'), tables: all('.tn-waiting table').length,
    lit: all('[data-queue]').filter((button) => getComputedStyle(button).backgroundColor === 'rgba(255, 185, 28, 0.22)').map((button) => button.dataset.queue).join(''), way: [one('.tn-path .tn-lead').match(/[A-Z]\\d{2,}/)?.[0], ...all('.tn-handed').map(text)], announced: one('[data-role="announced"]') }; })()`);
// The pixels of a text and the box that holds it: how clear of its two sides it is.
const CLEAR = `((node, box) => { const range = document.createRange(); range.selectNodeContents(node); const text = range.getBoundingClientRect(); const { left, right } = box.getBoundingClientRect(); return Math.min(text.left - left, right - text.right); })`;

flow('Flow 38 — Turnero del CED project page', async () => {
  const [ORCHID, GOLD, WINE, PAPER, NIGHT] = ['rgb(217, 134, 207)', 'rgb(255, 185, 28)', 'rgb(73, 14, 32)', 'rgb(246, 241, 231)', 'rgb(18, 8, 18)'];
  const { queues, kiosk, made, capture, contact } = QUEUE_PAGE;

  // Step 1: a first visit, in Spanish and dark, the gold its accent, in Overpass but for what the printer and the machines write.
  await open({ fresh: true, path: TURNERO });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, bar: [...document.querySelector('.topbar').children].map((node) => node.textContent.trim()),
    ground: getComputedStyle(document.body).backgroundColor, top: getComputedStyle(document.querySelector('.topbar')).backgroundColor, orchid: [...document.querySelectorAll('body *')].filter((node) => [getComputedStyle(node).color, getComputedStyle(node).backgroundColor].includes('${ORCHID}')).length })`);
  assert.deepEqual(first, { lang: 'es', title: 'Turnero del CED — reimon.dev', icon: '/assets/icon.svg', bar: [QUEUE_PAGE.back.label.es, 'EN'], ground: NIGHT, top: NIGHT, orchid: 0 });
  await evaluate('document.fonts.ready.then(() => true)');
  assert.deepEqual(await evaluate(`[...new Set([...document.querySelectorAll('body *:not(script, style)')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()) && !getComputedStyle(node).fontFamily.startsWith('Overpass')).map((node) => (node.closest('.lang-code, .browser .bar, .tn-paper, .tn-stub') ?? node).className))].sort()`),
    ['bar', 'lang-code', 'tn-paper', 'tn-stub'], 'what is not in Overpass');
  assert.deepEqual(await evaluate(`[...document.fonts].filter((face) => face.status !== 'unloaded' && face.family.includes('Overpass')).map((face) => face.status)`), ['loaded'], 'Overpass has loaded');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);
  assert.deepEqual(await evaluate(`[document.querySelector('.topbar').getBoundingClientRect().top, [...document.querySelectorAll('.topbar a')].every(${SEEN})]`), [0, true], 'the top bar stays in view');

  // Step 2: the panel as it was, its orchid button, and the way there and back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#turnero', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#turnero .to-page a'); const style = getComputedStyle(link);
      return [${SEEN}(link), link.textContent, style.backgroundColor, style.color, document.querySelectorAll('#turnero a').length, document.querySelectorAll('#turnero [data-role="zoom"]').length, [...document.querySelectorAll('#turnero .chips li')].map((node) => node.textContent)]; })()`);
    assert.deepEqual(shown, [true, panel('turnero').page.label.en, ORCHID, 'rgb(26, 11, 25)', 1, 0, ['React', 'MySQL', 'Docker', 'Java']], `${size}: the orchid detail button, with the chips and no screenshot`);
    const { areas, card } = await kioskOnPanel();
    assert.ok(widthOf(size) >= 960 ? card.right <= areas.queues.left : card.top >= areas.queues.bottom, `${size}: the card ${widthOf(size) >= 960 ? 'beside' : 'under'} the kiosk photo`);
  }
  await openIn('en', '#turnero');
  await follow('#turnero .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/turnero/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#turnero', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('turnero').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    const other = language === 'es' ? 'en' : 'es';
    // Step 1: no text falls back to another typeface, neither on arrival nor with a ticket called.
    await openQueue(language);
    assert.deepEqual(await systemGlyphs('0'), [], `${language}: no glyph of the system on arrival`);
    await inRoom('F', 'call*4', '+L', '+R', 'call*9');
    assert.deepEqual(await systemGlyphs('0'), [], `${language}: nor with the room called`);
    // Overpass classes its middle dot as a mark, which would draw it with no width, against the word after it.
    assert.ok(await evaluate(`(() => { const node = document.querySelector('.tn-with').firstChild; const at = node.textContent.indexOf('·'); const range = document.createRange(); range.setStart(node, at); range.setEnd(node, at + 1); return range.getBoundingClientRect().width > 2; })()`), `${language}: the middle dot takes its own width`);
    await openQueue(language);
    // Step 3: the header's words, and the paper line by line with its number large.
    const header = await evaluate(`(() => { const text = (selector) => document.querySelector(selector).textContent.replace(/\\s+/g, ' ').trim(); const size = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
      return { title: text('.tn-card h1'), gold: text('.tn-card h1 em'), pitch: text('.tn-card .pitch'), ask: text('.tn-ask'), paper: [...document.querySelectorAll('.tn-paper > p')].map((node) => node.textContent), large: size('.tn-number') >= 4 * size('.tn-paper p'), logo: document.querySelectorAll('.tn-card :is(img, svg)').length }; })()`);
    assert.deepEqual(header, { title: { es: 'Turnero del CED', en: 'CED queue system' }[language], gold: 'CED', pitch: QUEUE_PAGE.pitch[language], ask: kiosk.ask[language],
      paper: [QUEUE_PAGE.ticket.logo[language], { es: '31 dic 2026 20:43:45', en: '31 Dec 2026 20:43:45' }[language], 'L38'], large: true, logo: 0 }, `${language}: the header`);
    assert.ok(QUEUE_PAGE.pitch[language].includes({ es: 'Centro de Estudiantes de Derecho', en: 'Law School Student Union' }[language]), `${language}: the pitch names the union`);
    // Steps 3 and 28: the page's parts, what it says and what it does not; none of the other language.
    const look = await evaluate(`({ parts: [...document.querySelectorAll('main > section')].map((node) => node.id || node.className), hero: [...document.querySelectorAll('.tn-card > *')].map((node) => node.classList[0] ?? node.localName), label: [document.querySelector('.kicker').textContent, getComputedStyle(document.querySelector('.kicker')).textTransform, getComputedStyle(document.querySelector('.kicker .chapter')).color, getComputedStyle(document.querySelector('.tn-card h1 em')).color],
      gone: document.querySelectorAll('main :is(.tag, .num, .figures, .chips, .cards, .steps, .bdd-mark, [data-role="zoom"])').length, buttons: document.querySelectorAll('.tn-hero button').length, photo: [...document.querySelectorAll('main img')].map((image) => [image.alt, Boolean(image.closest('a, button'))]),
      grounds: ['.tn-paper', '.tn-monitor', '.tn-status', '.tn-desk h3', '#impresora', '#contacto'].map((selector) => getComputedStyle(document.querySelector(selector)).backgroundColor),
      anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)) })`);
    assert.deepEqual(look, { parts: ['tn-hero', 'sala', 'impresora', 'configuracion', 'contacto'], hero: ['kicker', 'h1', 'pitch', 'tn-ask'], label: ['UNLP · CED · 2023', 'none', GOLD, GOLD], gone: 0, buttons: 6,
      photo: [[kiosk.photo.alt[language], false], [capture.alt[language], false]], grounds: [PAPER, WINE, PAPER, WINE, PAPER, WINE], anchors: ['../#turnero', '#totem', `mailto:${PROFILE.email}`, '../#turnero'] }, `${language}: what the page holds`);
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github/i, `${language}: no author's name, phone or repository`);
    assert.equal(hasForbiddenText(source), false);
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt), ...[...document.querySelectorAll('[aria-label]')].map((node) => node.ariaLabel)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(QUEUE_PAGE)) if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    for (const pair of [QUEUE_PAGE.pitch, kiosk.ask, ...made.texts, contact.title, contact.text, QUEUE_PAGE.room.lead]) assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);

    // Step 4: the six queues and their English names whole in the window before any scroll, with nothing over them.
    for (const size of KIOSK_IN_SIGHT) {
      await viewport(size);
      await settle();
      const sight = await evaluate(`(() => { const photo = document.querySelector('.tn-photo img').getBoundingClientRect(); const pixel = photo.width / ${KIOSK_FILE[0]}; const box = (x0, y0, x1, y1) => ({ left: photo.left + x0 * pixel, top: photo.top + y0 * pixel, right: photo.left + x1 * pixel, bottom: photo.top + y1 * pixel });
        // The names, without their icons, which a phone under 372px wide cuts.
        const names = box(${widthOf(size) < 372 ? 594 : 500}, 618, 1196, 1096); const subtitles = [...document.querySelectorAll('.tn-queues span')].map((node) => node.getBoundingClientRect()); const inside = (area) => area.left >= -.5 && area.top >= 0 && area.right <= innerWidth + .5 && area.bottom <= innerHeight + .5;
        const over = [...document.querySelectorAll('.tn-card > *, .topbar, [data-role="language-toggle"]')].filter((node) => { const own = node.getBoundingClientRect(); return Math.min(own.right, names.right) - Math.max(own.left, names.left) > 1 && Math.min(own.bottom, names.bottom) - Math.max(own.top, names.top) > 1; }).map((node) => node.className);
        return { scrolled: scrollY, cut: [names, ...subtitles].filter((area) => !inside(area)).length, over, subtitles: subtitles.length, title: box(${KIOSK_AREAS.title.join(', ')}).top >= Math.max(...['.topbar', '.tn-photo'].map((selector, index) => document.querySelector(selector).getBoundingClientRect()[['bottom', 'top'][index]])) }; })()`);
      assert.deepEqual(sight, { scrolled: 0, cut: 0, over: [], subtitles: language === 'en' ? 6 : 0, title: widthOf(size) >= 1100 }, `${size} ${language}: the six queues in sight`);
    }

    // Step 4, the tightest phone: the texts keep the size a taller one gives them; and the names are whole from side to
    // side at 320px, their icons too from 372. In the file the longest name ends at 1188.
    const sizesOfText = () => evaluate(`['.tn-card .kicker', '.tn-card h1', '.tn-card .pitch', '.tn-ask'].map((selector) => getComputedStyle(document.querySelector(selector)).fontSize)`);
    await viewport('360x800');
    const taller = await sizesOfText();
    await viewport('360x640');
    assert.deepEqual(await sizesOfText(), taller, `360x640 ${language}: the texts keep their size`);
    for (const [size, from] of [['320x568', 594], ['360x640', 594], ['372x800', 500], ['390x844', 500]]) {
      await viewport(size);
      await settle();
      const [left, right] = await evaluate(`(() => { const photo = document.querySelector('.tn-photo img').getBoundingClientRect(); const pixel = photo.width / ${KIOSK_FILE[0]}; return [photo.left + ${from} * pixel, innerWidth - photo.left - 1190 * pixel]; })()`);
      assert.ok(left >= -.5 && right >= -.5, `${size} ${language}: the names${from === 500 ? ' and icons' : ''} whole from side to side: ${left}, ${right}`);
    }

    // Steps 5, 17 and 29: each button on its row, nothing past the sides, the copy, the room, the way and the settings by width.
    for (const size of QUEUE_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const m = await evaluate(`(() => { const box = (selector) => document.querySelector(selector).getBoundingClientRect(); const photo = box('.tn-photo img'); const pixel = photo.width / ${KIOSK_FILE[0]};
        const rows = [...document.querySelectorAll('[data-queue]')].map((button) => button.getBoundingClientRect()); const beside = (left, right) => box(left).right <= box(right).left && box(right).top < box(left).bottom; const under = (above, below) => box(below).top >= box(above).bottom;
        const red = (node, side) => parseFloat(getComputedStyle(node)['border' + side + 'Width']) >= 4 && getComputedStyle(node)['border' + side + 'Color'] === 'rgb(200, 16, 46)';
        const stops = [...document.querySelectorAll('.tn-path li')]; const container = document.querySelector('.tn-container');
        const ruled = innerWidth >= 960 ? red(container, 'Top') && Math.abs(container.getBoundingClientRect().left - box('.tn-path .is-bridge').left) < 2 && Math.abs(container.getBoundingClientRect().right - box('.tn-path .is-paper').right) < 2 && container.getBoundingClientRect().top >= box('.tn-path .is-bridge').bottom - 1 && stops.every((stop) => !red(stop, 'Left'))
          : red(container, 'Left') && stops.map((stop) => red(stop, 'Left')).join() === 'false,false,true,true';
        // What the pointer finds in the middle of each row's part in the window, and the English name written in it.
        document.querySelector('.tn-queues').scrollIntoView({ block: 'center', behavior: 'instant' });
        const found = [...document.querySelectorAll('[data-queue]')].map((button) => { const row = button.getBoundingClientRect(); return document.elementFromPoint((Math.max(row.left, 0) + Math.min(row.right, innerWidth)) / 2, row.top + row.height / 2)?.closest('[data-queue]')?.dataset.queue; }).join('');
        const named = [...document.querySelectorAll('[data-queue]')].map((button) => { const span = button.querySelector('span'); if (!span) return ''; const [own, row] = [span.getBoundingClientRect(), button.getBoundingClientRect()]; return own.top >= row.top - 1 && own.bottom <= row.bottom + 1 && own.left >= -.5 && own.right <= innerWidth + .5 ? span.textContent : 'out of its row: ' + span.textContent; });
        scrollTo({ top: 0, behavior: 'instant' });
        const said = document.querySelector('.tn-made img').sizes.split(/,\\s*(?![^()]*\\))/).map((entry) => /^(\\([^)]*\\))\\s+(.*)$/.exec(entry.trim()) ?? [null, null, entry.trim()]).find(([, query]) => !query || matchMedia(query).matches)[2];
        const probe = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;width:' + said }));
        const sized = probe.getBoundingClientRect().width; probe.remove();
        return { ruled, found, named, sized, off: rows.map((row, index) => Math.max(Math.abs(row.top - photo.top - (607 + index * 506 / 6) * pixel), Math.abs(row.bottom - photo.top - (607 + (index + 1) * 506 / 6) * pixel))).filter((off) => off > 2), low: Math.min(...rows.map((row) => row.height)),
          sideways: document.documentElement.scrollWidth - innerWidth, past: [...document.querySelectorAll('body *:not(.tn-photo, .tn-photo *)')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          copy: beside('.tn-card', '.tn-queues') ? 'beside' : under('.tn-card', '.tn-photo') ? 'above' : 'over', desk: beside('.tn-monitor', '.tn-desk') && beside('.tn-status', '.tn-desk') ? 'beside' : under('.tn-status', '.tn-desk') ? 'under' : 'over', strip: under('.tn-monitor', '.tn-status'),
          way: new Set([...document.querySelectorAll('.tn-path li')].map((stop) => Math.round(stop.getBoundingClientRect().top))).size, capture: beside('.tn-made h2', '.tn-made .browser') ? 'beside' : 'under', drawn: box('.tn-made img').width,
          small: [...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 43.9; }).map((node) => node.textContent) }; })()`);
      const wide = width >= 960;
      assert.ok(m.low >= 44, `${at}: a row of the kiosk is ${m.low}px tall`);
      assert.deepEqual([m.off, m.sideways, m.past, m.small], [[], 0, [], []], `${at}: the buttons on their rows, nothing past the sides, 44px targets`);
      assert.deepEqual([m.found, m.named], ['LPFEAR', language === 'en' ? ['Bookshop', 'Programmes', 'Copies', 'Book orders', 'Pregnancy, disability and teaching staff', 'Order pick-up'] : ['', '', '', '', '', '']], `${at}: each queue on its own row, with its English name`);
      assert.ok(m.ruled, `${at}: the red rule takes in the bridge and the paper alone`);
      assert.ok(Math.abs(m.sized - m.drawn) <= 2, `${at}: the capture says ${m.sized}px and is drawn ${m.drawn}px wide`);
      assert.deepEqual([m.copy, m.desk, m.strip, m.way, m.capture], [width >= 1100 ? 'beside' : 'above', wide ? 'beside' : 'under', true, wide ? 1 : 4, wide ? 'beside' : 'under'], `${at}: the layout`);
      assert.ok(Math.abs(m.drawn - (width < 960 ? width - 42 : Math.min((width - 120) * .614 - 2, 735))) < 1.5, `${at}: the capture is drawn ${m.drawn}px wide`);
    }
    // Step 3: a click on the photo outside its queues, or on the capture, opens nothing.
    await viewport('1440x900');
    for (const selector of ['.tn-card + .tn-kiosk .tn-photo', '.tn-made img']) {
      await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await sleep(100);
      const [x, y] = await evaluate(`(() => { const { right, top } = document.querySelector('${selector}').getBoundingClientRect(); return [right - 30, top + 120]; })()`);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      assert.deepEqual([await evaluate(`[${ADDRESS}, document.querySelectorAll('dialog[open], .viewer:not([hidden])').length]`), (await roomNow()).paper], [['/turnero/', 0], 'L38'], `${language}: clicking ${selector} opens nothing`);
    }
    // Step 5: the pointer over a row lights that button.
    for (const size of ['1440x900', '390x844']) {
      await viewport(size);
      for (const letter of Object.keys(queues)) {
        await evaluate(`document.querySelector('[data-queue="${letter}"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await pointAt(`[data-queue="${letter}"]`);
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-queue]:hover')].map((button) => button.dataset.queue)`), [letter], `${size} ${language}: the pointer over the row of ${letter}`);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    }

    // Steps 9, 16 and 17: the words of the monitor, the desk, the printer's way and the settings.
    await openQueue(language);
    const words = await evaluate(`(() => { const text = (node) => node.textContent.replace(/\\s+/g, ' ').trim(); const one = (selector) => text(document.querySelector(selector)); const all = (selector) => [...document.querySelectorAll(selector)].map(text); const style = (selector) => getComputedStyle(document.querySelector(selector));
      return { room: one('#sala h2'), monitor: [one('.tn-sign'), ...all('.tn-now dt'), one('.tn-before h3'), one('.tn-before p'), one('.tn-notice')], capitals: style('.tn-monitor').textTransform, red: style('.tn-now .is-ticket').color, tiles: style('.tn-now dd').backgroundColor,
        desk: [one('.tn-desk h3'), one('.tn-desk legend'), one('[data-role="call"]'), one('[data-role="again"]'), one('.tn-waiting caption')], light: style('.tn-desk').backgroundColor,
        print: one('#impresora h2'), lead: one('.tn-path .tn-lead'), stops: [...document.querySelectorAll('.tn-path li')].map((stop) => [...stop.children].map(text)), container: one('.tn-container'),
        made: [one('#configuracion h2'), ...all('#configuracion .tn-lead'), one('.tn-with')], chips: document.querySelector('.tn-with').getClientRects().length, header: one('.tn-made .browser .bar') }; })()`);
    const { room: { monitor, counter }, print } = QUEUE_PAGE;
    const filled = (pair, values) => Object.entries(values).reduce((said, [name, value]) => said.replaceAll(`{${name}}`, value), pair[language]);
    assert.deepEqual(words, { room: QUEUE_PAGE.room.title[language], capitals: 'uppercase', red: 'rgb(200, 16, 46)', tiles: 'rgb(230, 230, 230)', light: 'rgb(245, 243, 244)',
      monitor: [monitor.head[language], monitor.desk[language], monitor.ticket[language], monitor.previous[language], `${monitor.average[language]} 6 min`, monitor.notice[language]],
      desk: [filled(counter.title, { desk: 3 }), counter.attends[language], counter.call[language], counter.again[language], counter.list[language]],
      print: print.title[language], lead: filled(print.lead, { ticket: 'L38' }), container: print.container[language],
      stops: [['kiosk', queues.L.name[language]], ['base', '37 + 1'], ['bridge', 'L38'], ['paper', `${QUEUE_PAGE.ticket.logo[language]}L38`]].map(([id, handed]) => [print.stops[id].title[language], handed, print.stops[id].text[language]]),
      made: [made.title[language], ...made.texts.map((each) => each[language]), 'React · Vite · Node.js · Express · MySQL · Java · Docker'], chips: 1, header: { es: 'Configuración', en: 'Settings' }[language] }, `${language}: the words of the room, the way and the settings`);
    assert.ok(words.lead.endsWith({ es: 'Este es el camino de L38:', en: 'This is the way L38 went:' }[language]), `${language}: the lead ends at L38`);

    // Step 9: the strip's link brings the kiosk whole under the top bar.
    for (const size of ['1440x900', '390x844']) {
      await openQueue(language, { size });
      await evaluate(`document.querySelector('.tn-status a').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      const from = await evaluate('scrollY');
      await clickOn('.tn-status a');
      const inSight = `(() => { const top = document.querySelector('.topbar').getBoundingClientRect().bottom; return [...document.querySelectorAll('.tn-queues, .tn-number')].every((node) => { const own = node.getBoundingClientRect(); return own.top >= top && own.bottom <= innerHeight; }); })()`;
      await until(async () => (await evaluate('scrollY')) < from && evaluate(inSight), `${size} ${language}: the kiosk whole under the top bar`);
    }

    // Step 28: with a ticket too, four anchors, all in the same tab; and the contact's two buttons.
    await openQueue(language);
    await inRoom('F');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target))`), ['../#turnero', '#sala', `mailto:${PROFILE.email}`, '../#turnero'], `${language}: the anchors with a ticket`);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('#contacto h2, #contacto a')].map((node) => node.textContent.trim())`), [contact.title[language], PROFILE.email, { es: 'Volver al portfolio', en: 'Back to the portfolio' }[language]], `${language}: the contact`);
  }

  // Step 17: the copy of the capture each screen downloads is the smallest that covers it.
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  try {
    for (const [size, density, file] of [['390x844', 1, 'turnero-config-640.webp'], ['390x844', 3, 'turnero-config.webp'], ['768x1024', 1, 'turnero-config.webp'], ['960x900', 1, 'turnero-config-640.webp'], ['1440x900', 1, 'turnero-config.webp'], ['1920x1080', 1, 'turnero-config.webp']]) {
      const before = requests.length;
      await open({ path: TURNERO, size, density });
      await evaluate(`document.querySelector('.tn-made img').scrollIntoView({ behavior: 'instant' })`);
      await until(() => requests.slice(before).some((url) => url.includes('turnero-config')), `${size}: the capture is asked for`);
      assert.deepEqual([...new Set(requests.slice(before).filter((url) => url.includes('turnero-config')).map((url) => url.split('/').pop()))], [file], `${size} at ${density} pixels per point: the copy of the capture`);
    }
  } finally {
    await send('Network.setCacheDisabled', { cacheDisabled: false });
  }

  // Step 28: every part opens at its address, whole under the top bar, and the contact leads back to the panel.
  for (const size of ['1440x900', '390x844']) for (const hash of ['#totem', '#sala', '#impresora', '#configuracion', '#contacto']) {
    await open({ path: TURNERO, hash, size });
    const place = await evaluate(`(() => { const part = document.querySelector('${hash}'); const head = part.querySelector('h2') ?? part.querySelector('[data-queue]'); return [head.getBoundingClientRect().top - document.querySelector('.topbar').getBoundingClientRect().bottom, head.getBoundingClientRect().bottom - innerHeight]; })()`);
    assert.ok(place[0] >= 0 && place[1] <= 0, `${size} ${hash}: whole under the top bar: ${place}`);
  }
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#turnero');
}, { seconds: 60 });

flow('Flow 38 — Turnero del CED project page: the tickets and the calls', async () => {
  const minutes = (names, waits) => names.map((name, index) => [name, waits[index]]);
  const FOUND = minutes(['F12', 'L37', 'P13', 'F13', 'R03', 'L38'], [9, 8, 6, 5, 3, 2]);
  for (const language of ['es', 'en']) {
    const other = language === 'es' ? 'en' : 'es';
    const { queues, ticket, room: { counter, none, toKiosk } } = QUEUE_PAGE;
    const say = (text, values = {}) => Object.entries(values).reduce((said, [name, value]) => said.replaceAll(`{${name}}`, value), text[language]);
    const short = (letter) => (queues[letter].short ?? queues[letter].name)[language];
    const row = ([name, wait], mine) => [name, short(name[0]), ...(mine ? [counter.you[language]] : []), `${wait} min`].join(' ');
    const next = (name, wait) => say(wait ? counter.next : counter.justNow, { ticket: name, minutes: wait });
    const ahead = (name, people) => (people === 'called' ? say(ticket.called, { desk: 3 }) : say(ticket.ahead[['none', 'one'][people] ?? 'many'], { ahead: people, queue: short(name[0]) }));
    const arrival = { paper: 'L38', date: language === 'es' ? '31 dic 2026 20:43:45' : '31 Dec 2026 20:43:45', beside: [ticket.last[language], ticket.invite[language]], strip: [none[language], toKiosk.label[language]], gold: false, large: ['2', 'F11'], previous: ['F11 2', 'L36 1', 'P12 3', 'E02 1', 'A03 2'], average: '6 min',
      desk: 'PF', next: next('F12', 9), call: true, list: FOUND.map((each) => row(each)), dimmed: ['L37', 'R03', 'L38'], under: '', tables: 1, lit: '', way: ['L38', short('L'), '37 + 1', 'L38', `${ticket.logo[language]}L38`], announced: '' };
    const shows = async (what, expected) => { const now = await roomNow(); for (const [name, value] of Object.entries(expected)) assert.deepEqual(now[name], value, `${language}, ${what}: ${name}`); };
    const mine = (name, people) => ({ paper: name, beside: [say(ticket.mine, { ticket: name }), ahead(name, people), ticket.toRoom.label[language]], strip: [name, ahead(name, people)], gold: people === 'called' });

    // Steps 3, 9 and 16: on arrival.
    await openQueue(language);
    await shows('on arrival', arrival);

    // Step 6: tickets, one after the other.
    for (const [letter, name, people, sum] of [['F', 'F14', 2, '13 + 1'], ['E', 'E03', 0, '2 + 1'], ['F', 'F15', 3, '14 + 1'], ['L', 'L39', 2, '38 + 1'], ['P', 'P14', 1, '13 + 1'], ['A', 'A04', 0, '3 + 1'], ['R', 'R04', 1, '3 + 1']]) {
      await inRoom(letter);
      await shows(`${name} taken`, { ...mine(name, people), lit: letter, date: arrival.date.replace('20:43', '20:45'), way: [name, short(letter), sum, name, `${ticket.logo[language]}${name}`] });
    }

    // Step 10: calls with P and F, and with L too.
    await openQueue(language);
    const left = (...gone) => FOUND.filter(([name]) => !gone.includes(name)).map((each) => row(each));
    for (const [acts, now] of [
      [['call'], { large: ['3', 'F12'], previous: ['F12 3', 'F11 2', 'L36 1', 'P12 3', 'E02 1'], average: '7 min', next: next('P13', 6), call: true, list: left('F12') }],
      [['call'], { large: ['3', 'P13'], previous: ['P13 3', 'F12 3', 'F11 2', 'L36 1', 'P12 3'], average: '7 min', next: next('F13', 5), list: left('F12', 'P13') }],
      [['call'], { large: ['3', 'F13'], previous: ['F13 3', 'P13 3', 'F12 3', 'F11 2', 'L36 1'], average: '7 min', next: counter.nobody[language], call: false, list: left('F12', 'P13', 'F13') }],
      [['+L'], { next: next('L37', 8), call: true, desk: 'LPF' }], [['call'], { large: ['3', 'L37'] }]]) { await inRoom(...acts); await shows(acts.join(), now); }
    await openQueue(language);
    await inRoom('+L', 'call', 'call');
    await shows('L first, and two calls', { large: ['3', 'L37'], previous: ['L37 3', 'F12 3', 'F11 2', 'L36 1', 'P12 3'] });

    // Step 11: the visitor's own ticket, called in its turn, and a new one.
    await openQueue(language);
    await inRoom('F');
    for (const people of [1, 1, 0, 'called']) { await inRoom('call'); await shows(`F14 with ${people}`, { ...mine('F14', people), way: ['F14', short('F'), '13 + 1', 'F14', `${ticket.logo[language]}F14`] }); }
    await inRoom('F');
    await shows('another ticket', mine('F15', 0));

    // Step 12: the desk's last call again.
    await openQueue(language);
    for (let time = 0; time < 2; time++) { await inRoom('again'); await shows('repeated', { large: ['3', 'P12'], previous: ['P12 3', 'F11 2', 'L36 1', 'E02 1', 'A03 2'], average: '7 min' }); }
    await inRoom('call', 'again');
    await shows('a call repeated', { large: ['3', 'F12'] });

    // Step 13: nobody left, the call button off under the focus, and the queue again with a ticket.
    await openQueue(language);
    await inRoom('+L', '+R', 'call*5');
    await press('Enter');
    const empty = { previous: ['L38 3', 'R03 3', 'F13 3', 'P13 3', 'L37 3'], large: ['3', 'L38'], next: counter.empty[language], list: [], tables: 0, under: '', call: false, paper: 'L38', way: arrival.way };
    await shows('nobody left', empty);
    assert.deepEqual([await page.focused(), await focusRingNow()], ['call', true], `${language}: the call button keeps the focus and its ring`);
    await saidNow();
    await evaluate(`document.querySelector('[data-role="call"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await clickOn('[data-role="call"]');
    for (const key of ['Enter', 'Space']) await press(key);
    await shows('the button off, pressed', empty);
    assert.deepEqual(await saidNow(), [], `${language}: the button off announces nothing`);
    assert.equal(await evaluate(`document.querySelector('.tn-waiting').textContent.trim()`), counter.empty[language], `${language}: the desk says nothing else`);
    for (const reads of [other, language]) {
      await clickOn('[data-role="language-toggle"]');
      const { paper, way } = await roomNow();
      assert.deepEqual([paper, way], ['L38', ['L38', (queues.L.short ?? queues.L.name)[reads], '37 + 1', 'L38', `${ticket.logo[reads]}L38`]], `${language}: still L38 on the paper and on its way in ${reads}`);
    }
    await inRoom('+A');
    await shows('another queue and nobody', { next: counter.empty[language], call: false });
    await inRoom('F');
    await shows('a ticket in the empty room', { next: next('F14', 0), call: true });
    await openQueue(language);
    await inRoom('-P', '-F');
    await shows('no queue', { next: counter.nobody[language], call: false, dimmed: FOUND.map(([name]) => name) });

    // Step 14: seven rows at most, the visitor's always among them.
    await openQueue(language);
    const others = FOUND.map((each) => row(each));
    const more = (count) => (count ? say(counter.more, { count }) : '');
    for (const [act, name, count] of [['F', 'F14', 0], ['L', 'L39', 1], ['E', 'E03', 2]]) { await inRoom(act); await shows(`${name} in the list`, { list: [...others, row([name, 0], true)], under: more(count) }); }
    await inRoom('call');
    await shows('a call with nine waiting', { list: [...others.slice(1), row(['F14', 0]), row(['E03', 0], true)], under: more(1), dimmed: ['L37', 'R03', 'L38', 'E03'] });
    await inRoom('+L', '-P');
    await shows('other queues at the desk', { dimmed: ['P13', 'R03', 'E03'] });
  }
}, { seconds: 40 });

flow('Flow 38 — Turnero del CED project page: what moves and what does not', async () => {
  // Steps 7 and 29: F99, then F100 and F101; never back to 1. F100 whole on the paper, on the visitor's paper, in the
  // list, in the line of who is next and in the printer's way; and nothing past the sides, then and with nobody left.
  await reduceMotion(true);
  const sides = `(() => [document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('body *:not(.tn-photo, .tn-photo *, .sr-only)')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName)])()`;
  for (const language of ['es', 'en']) {
    await openQueue(language);
    await inRoom('F*86');
    assert.deepEqual([(await roomNow()).paper, (await roomNow()).way[0]], ['F99', 'F99'], `${language}: F99`);
    await inRoom('F');
    // The desk takes Fotocopias alone and calls until the visitor's F100 is the next one.
    await inRoom('-P', 'call*88');
    const now = await roomNow();
    assert.deepEqual([now.paper, now.way[0], now.way[3], now.strip[0], now.list.some((each) => each.startsWith('F100 ')), /\bF100\b/.test(now.next)], ['F100', 'F100', 'F100', 'F100', true, true], `${language}: F100 everywhere`);
    const whole = async (moment) => {
      for (const size of QUEUE_SIZES) {
        await viewport(size);
        await settle();
        assert.deepEqual(await evaluate(sides), [0, []], `${size} ${language}, ${moment}: nothing past the sides`);
        if (moment !== 'with F100') continue;
        const cut = await evaluate(`(() => { const clear = ${CLEAR}; return [['.tn-number', '.tn-paper', 6], ['.tn-status b', '.tn-status', 4], ['.tn-waiting .is-mine th', '.tn-waiting .is-mine th', 0], ['.tn-next', '.tn-desk', 4], ['.tn-path .is-bridge .tn-handed > span', '.tn-path .is-bridge', 0], ['.tn-stub b', '.tn-stub', 2]]
          .filter(([piece, holder, least]) => clear(document.querySelector(piece), document.querySelector(holder)) < least - .5).map(([piece]) => piece); })()`);
        assert.deepEqual(cut, [], `${size} ${language}: F100 whole`);
      }
    };
    await whole('with F100');
    await viewport('1440x900');
    await inRoom('F');
    assert.equal((await roomNow()).paper, 'F101', `${language}: F101, and not back to 1`);
    await inRoom('+P', '+L', '+E', '+A', '+R', 'call*9');
    assert.deepEqual([(await roomNow()).list, (await roomNow()).next], [[], QUEUE_PAGE.room.counter.empty[language]], `${language}: nobody left`);
    await whole('with nobody left');
  }

  // Step 8: at these sizes the ticket comes out of view, or cut.
  await reduceMotion(true);
  for (const language of ['es', 'en']) for (const size of ['390x664', '390x844', '360x640', '320x568', '960x600', '1024x600']) {
    await openQueue(language, { size });
    const foot = `Math.max(...['.tn-number', '.tn-turn'].map((piece) => document.querySelector(piece).getBoundingClientRect().bottom))`;
    await inRoom('F');
    const shown = await evaluate(`({ foot: ${foot} - innerHeight, top: scrollY, focus: document.activeElement.dataset.queue, queues: document.querySelector('.tn-queues').getBoundingClientRect().top - document.querySelector('.topbar').getBoundingClientRect().bottom })`);
    assert.ok(shown.top > 0 && shown.foot <= 0 && shown.foot > -2, `${size} ${language}: the page goes down just enough to show the ticket: ${JSON.stringify(shown)}`);
    assert.equal(shown.focus, 'F', `${size} ${language}: the focus stays on the queue`);
    if (size.startsWith('390')) assert.ok(shown.queues >= 0, `${size} ${language}: the six queues and the ticket together`);
    await inRoom('F');
    assert.equal(await evaluate('scrollY'), shown.top, `${size} ${language}: already in view, nothing scrolls`);
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
    await inRoom('call', 'again', '+L', '-P');
    assert.equal(await evaluate('scrollY'), 0, `${size} ${language}: the desk never scrolls`);
    // From the desk, where the visitor calls, with the ticket out of view.
    await evaluate(`document.querySelector('[data-role="call"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const atDesk = await evaluate('scrollY');
    await inRoom('+P', 'call', 'again', '-L', '+E');
    assert.ok(atDesk > 0, `${size} ${language}: the page is at the desk`);
    assert.equal(await evaluate('scrollY'), atDesk, `${size} ${language}: nor from the desk itself`);
    await evaluate(`document.querySelector('.tn-turn a').scrollIntoView({ block: 'nearest', behavior: 'instant' })`);
    await clickOn('.tn-turn a');
    await until(() => evaluate(`(() => { const head = document.querySelector('#sala h2').getBoundingClientRect(); return head.top >= document.querySelector('.topbar').getBoundingClientRect().bottom && head.bottom <= innerHeight; })()`), `${size} ${language}: the way to the room leaves its heading whole`);
  }
  await openQueue('es', { size: '1440x900' });
  await evaluate(`scrollTo({ top: document.querySelector('.tn-queues').getBoundingClientRect().top + scrollY - 100, behavior: 'instant' })`);
  const there = await evaluate('scrollY');
  await inRoom('F');
  assert.equal(await evaluate('scrollY'), there, '1440x900: the ticket already whole in view, nothing scrolls');

  // Step 20: what moves, and for how long; nothing with reduced motion.
  const moving = `document.getAnimations().filter((animation) => animation.animationName).map((animation) => [animation.animationName, animation.effect.target.className, animation.effect.getTiming().duration < 1000])`;
  await inRoom('L', 'call');
  assert.deepEqual(await evaluate(moving), [], 'nothing moves with reduced motion');
  assert.deepEqual(await evaluate(`[getComputedStyle(document.querySelector('.tn-paper')).translate, getComputedStyle(document.querySelector('.tn-now .is-ticket')).backgroundColor]`), ['none', 'rgb(230, 230, 230)'], 'the ticket and the call show at once');
  await reduceMotion(false);
  await openQueue('es');
  assert.deepEqual(await evaluate(moving), [], 'nothing moves on arrival');
  await evaluate(`window.__pass(${3 * A_MINUTE})`);
  await inRoom('+L');
  assert.deepEqual(await evaluate(moving), [], 'nor with the minutes, nor on choosing queues');
  await inRoom('F');
  assert.deepEqual(await evaluate(moving), [['tn-print', 'tn-paper is-new', true]], 'the paper comes out');
  assert.match(await evaluate(`getComputedStyle(document.querySelector('.tn-paper')).animationTimingFunction`), /^steps\(/, 'line by line');
  await sleep(1000);
  for (const act of ['call', 'again', 'again']) { await inRoom(act); assert.deepEqual(await evaluate(moving), [['tn-call', 'is-ticket', true]], `${act}: the tile lights up`); await sleep(1000); }
  await inRoom('F', 'call');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual(await evaluate(moving), [], 'nor on changing the language');

  // Steps 7, 18, 19 and 29: nothing above the list moves, no name is cut, and three digits are whole and apart, at every width.
  await reduceMotion(true);
  const widths = [...new Set([...QUEUE_SIZES.map(widthOf), ...Array.from({ length: 21 }, (_, at) => 320 + at * 5), ...Array.from({ length: 19 }, (_, at) => 940 + at * 20)])].sort((a, b) => a - b);
  for (const language of ['es', 'en']) {
    await openQueue(language, { size: '1440x900' });
    // Each moment of the room is drawn once and read at every width.
    const read = async () => {
      const found = {};
      for (const width of widths) {
        await viewport(`${width}x900`);
        found[width] = await evaluate(`(() => { const clear = ${CLEAR}; const one = (selector) => document.querySelector(selector); const five = [...document.querySelectorAll('.tn-before li b')].map((node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); });
          return { places: ['.tn-monitor', '.tn-status', '[data-role="call"]'].map((selector) => Math.round((one(selector).getBoundingClientRect().top + scrollY) * 10) / 10).join(), paper: clear(one('.tn-number'), one('.tn-paper')), tile: clear(one('.tn-now .is-ticket, .tn-now .is-ticket.is-long'), one('.tn-now .is-ticket')),
            apart: Math.min(...five.slice(1).map((box, index) => (Math.abs(box.top - five[index].top) < 2 ? box.left - five[index].right : 99))), sideways: document.documentElement.scrollWidth - innerWidth,
            cut: [...document.querySelectorAll('[data-attend]')].filter((button) => [...button.children].some((piece) => clear(piece, button) < 2)).map((button) => button.textContent) }; })()`);
      }
      return found;
    };
    const start = await read();
    for (const [width, { cut }] of Object.entries(start)) assert.deepEqual(cut, [], `${width}px ${language}: no name of the desk is cut`);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-attend] small')].map((node) => node.textContent)`),
      { es: ['Librería', 'Programas', 'Fotocopias', 'Encargues', 'Prioridad', 'Retiros'], en: ['Bookshop', 'Programmes', 'Copies', 'Orders', 'Priority', 'Pick-up'] }[language], `${language}: the short names of the desk`);
    for (const size of ['320x568', '360x640', '390x844', '430x932']) {
      await viewport(size);
      assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-attend]')].filter((button) => button.querySelector('b').getBoundingClientRect().bottom > button.querySelector('small').getBoundingClientRect().top + 2).map((button) => button.dataset.attend)`), [], `${size} ${language}: each letter over its name`);
    }
    const moments = [['F'], ['P'], ['call*4'], ['again'], ['+L', '+A', '+E', '+R', 'call*9'], ['-L', '-A', '-E', '-R', '-P', 'F*92'], ['call*92']];
    for (const acts of moments) {
      await inRoom(...acts);
      const now = await read();
      for (const width of widths) {
        const at = `${width}px ${language}, after ${acts.join(', ')}`;
        assert.equal(now[width].places, start[width].places, `${at}: the monitor, the strip and the call button stand still`);
        assert.ok(now[width].sideways <= 0 && now[width].paper > 6 && now[width].tile > 0 && now[width].apart > 3, `${at}: the numbers whole and apart: ${JSON.stringify(now[width])}`);
      }
    }
    const { paper, large, previous } = await roomNow();
    assert.deepEqual([paper, large[1], previous.every((call) => call.length === 6)], ['F106', 'F106', true], `${language}: three digits everywhere`);
  }
  await reduceMotion(false);
}, { seconds: 70 });

flow('Flow 38 — Turnero del CED project page: time, ways back, readers, keyboard, contrast and no scripts', async () => {
  const { room: { counter }, queues, kiosk } = QUEUE_PAGE;
  for (const language of ['es', 'en']) {
    const other = language === 'es' ? 'en' : 'es';
    const say = (text, values = {}, reads = language) => Object.entries(values).reduce((said, [name, value]) => said.replaceAll(`{${name}}`, value), text[reads]);
    const waits = async () => (await roomNow()).list.map((row) => parseInt(row.match(/(\d+) min$/)[1], 10));
    const FOUND = [9, 8, 6, 5, 3, 2];
    const later = (long) => FOUND.map((found) => found + long);
    const pass = (long) => evaluate(`window.__pass(${long})`);

    // Step 15: the minutes go up by themselves, and are right when the tab comes back.
    await openQueue(language);
    const before = await roomNow();
    await evaluate(`document.querySelector('[data-role="again"]').focus()`);
    await pass(A_MINUTE - 1000);
    assert.deepEqual(await waits(), FOUND, `${language}: under a minute`);
    for (let long = 1; long <= 3; long++) { await pass(long === 1 ? 1000 : A_MINUTE); assert.deepEqual([await waits(), (await roomNow()).next], [later(long), say(counter.next, { ticket: 'F12', minutes: 9 + long })], `${language}: ${long} min later`); }
    const stood = await evaluate(`[...document.querySelectorAll('.tn-monitor, .tn-status, [data-role="call"], .tn-waiting tbody tr')].map((node) => node.getBoundingClientRect().top + scrollY).join()`);
    await pass(22 * A_MINUTE);
    const then = await roomNow();
    assert.deepEqual(await evaluate(`[[...document.querySelectorAll('.tn-monitor, .tn-status, [data-role="call"], .tn-waiting tbody tr')].map((node) => node.getBoundingClientRect().top + scrollY).join(), document.getAnimations().filter((animation) => animation.animationName).length]`), [stood, 0], `${language}: nothing moves with the minutes`);
    assert.deepEqual([then.next, then.date, then.average, await page.focused(), await saidNow()], [say(counter.next, { ticket: 'F12', minutes: 34 }), before.date, '6 min', 'again', []], `${language}: 25 min later`);
    await evaluate(`window.__leap(${10 * A_MINUTE}); document.dispatchEvent(new Event('visibilitychange'))`);
    assert.deepEqual(await waits(), later(35), `${language}: back in the tab`);
    await inRoom('E', '-P', '-F', '+E');
    assert.equal((await roomNow()).next, say(counter.justNow, { ticket: 'E03' }), `${language}: just arrived`);
    await pass(A_MINUTE);
    assert.equal((await roomNow()).next, say(counter.next, { ticket: 'E03', minutes: 1 }), `${language}: a minute later`);
    await evaluate(`window.__leap(${-60 * A_MINUTE}); document.dispatchEvent(new Event('visibilitychange'))`);
    assert.deepEqual(await waits(), [...later(36), 1], `${language}: a clock set back takes nothing off`);

    // Step 21: the language button keeps the room.
    await openQueue(language);
    await inRoom('F', '+L', 'call*2');
    await pass(3 * A_MINUTE);
    const kept = await roomNow();
    await saidNow();
    await clickOn('[data-role="language-toggle"]');
    const translated = await roomNow();
    assert.deepEqual([translated.paper, translated.date, translated.large, translated.previous, translated.desk, translated.lit, translated.next, translated.announced, await saidNow()],
      ['F14', { es: '31 dic 2026 20:45:45', en: '31 Dec 2026 20:45:45' }[other], ['3', 'L37'], kept.previous, 'LPF', 'F', say(counter.next, { ticket: 'P13', minutes: 9 }, other), '', []], `${language}: the room in the other language`);
    const minutesOf = (room) => room.list.map((row) => row.match(/^\S+/)[0] + ' ' + row.match(/\d+ min$/)[0]);
    assert.deepEqual([minutesOf(translated), parseInt(translated.average, 10), await evaluate(`document.getAnimations().filter((animation) => animation.animationName).length`)], [minutesOf(kept), parseInt(kept.average, 10), 0], `${language}: the same minutes, and nothing moves`);

    // Step 22: every other way back opens it as on arrival; nothing is stored or sent.
    const back = (leave, ways = ['back']) => async () => {
      await evaluate(`addEventListener('pageshow', ({ persisted }) => { window.__restored = persisted; })`);
      await leave();
      for (const way of ways) {
        await evaluate(`history.${way}()`);
        await until(async () => ((await evaluate(PATH_NAME).catch(() => '')) === `/${TURNERO}`) === (way === 'back'), `${language}: ${way}`);
        await settle();
        await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the transition ${way} ends`);
      }
      assert.equal(await evaluate('window.__restored'), true, `${language}: Back brings the page whole from the browser's cache`);
    };
    const away = async () => { const loaded = once('Page.loadEventFired'); await evaluate(`location.href = '/${language}/menu/'`); await loaded; await settle(); };
    await projectPageAt(TURNERO)(language);
    await evaluate(`document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; })`);
    await settle();
    const browserKeeps = () => evaluate(`JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.length])`);
    const [stored, asked] = [await browserKeeps(), requests.length];
    await inRoom('F', 'L', '+L', 'call*3', 'again');
    assert.deepEqual([await browserKeeps(), requests.slice(asked)], [stored, []], `${language}: nothing stored, nothing sent`);
    for (const [way, go] of [['a reload', reload], ['the portfolio', back(() => follow('.topbar .back'))], ['another address', back(away)], ['Back, Forward and Back', back(away, ['back', 'forward', 'back'])]]) {
      await inRoom('F', 'L', '+L', 'call*2');
      await go();
      const now = await roomNow();
      const old = await evaluate(`(() => { const [hour, minute, second] = document.querySelector('[data-role="printed-at"]').textContent.match(/\\d\\d:\\d\\d:\\d\\d/)[0].split(':').map(Number); const today = new Date(); return ((today.getHours() - hour) * 3600 + (today.getMinutes() - minute) * 60 + today.getSeconds() - second + 86400) % 86400; })()`);
      assert.deepEqual([now.paper, now.large, now.desk, now.lit, now.announced, now.list.length, now.next], ['L38', ['2', 'F11'], 'PF', '', '', 6, before.next], `${language}: as on arrival after ${way}`);
      assert.ok(old >= 120 && old < 135, `${language}, after ${way}: L38 is two minutes old, not ${old} s`);
      await inRoom('F');
      assert.equal((await roomNow()).paper, 'F14', `${language}: it answers after ${way}`);
      await reload();
    }

    // Step 23: what is announced, each act once and politely.
    await openQueue(language);
    assert.deepEqual(await saidNow(), [], `${language}: nothing is announced on arrival`);
    const called = (name) => say(QUEUE_PAGE.room.said, { ticket: name, desk: 3 });
    for (const [act, said] of [['F', [{ es: 'Tu turno es F14. Hay 2 personas antes que vos en Fotocopias.', en: 'Your ticket is F14. There are 2 people ahead of you in Copies.' }[language]]], ['call', [called('F12')]], ['+L', []], ['-L', []], ['again', [called('F12')]], ['again', [called('F12')]], ['call', [called('P13')]], ['call', [called('F13')]],
      ['call', [{ es: 'F14. Te toca: pasá al puesto 3.', en: "F14. It's your turn: go to desk 3." }[language]]]]) {
      await inRoom(act);
      assert.deepEqual((await saidNow()).map((text) => text.trim()), said, `${language}: ${act}`);
    }
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"], output')].map((node) => [node.dataset.role, node.getAttribute('aria-live') ?? node.getAttribute('role')])`), [['announced', 'status']], `${language}: one live region, polite`);

    // Step 24: what a screen reader finds. Every ticket was called, so the call button is off.
    const { nodes } = await send('Accessibility.getFullAXTree');
    const exposed = nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: plain(String(node.name?.value ?? '')).trim(), description: plain(String(node.description?.value ?? '')).trim(), ...Object.fromEntries((node.properties ?? []).map(({ name, value }) => [name, value.value])) }));
    const named = (role, level) => exposed.filter((node) => node.role === role && (!level || node.level === level)).map(({ name }) => name);
    assert.deepEqual([named('main').length, named('heading', 1), named('heading', 2)], [1, [QUEUE_PAGE.title[language]], ['room', 'print', 'made', 'contact'].map((part) => QUEUE_PAGE[part].title[language])], `${language}: one main and the headings`);
    assert.deepEqual(named('image').sort(), [kiosk.photo.alt[language], QUEUE_PAGE.capture.alt[language]].sort(), `${language}: the photo and the capture`);
    const groups = named('group');
    for (const name of [kiosk.ask, QUEUE_PAGE.room.monitor.label]) assert.ok(groups.includes(name[language]), `${language}: the group "${name[language]}"`);
    const desk = (letter) => [letter, (queues[letter].short ?? queues[letter].name)[language]].join(' ') + (queues[letter].short ? `, ${queues[letter].name[language]}` : '');
    assert.deepEqual(named('button').sort(), [...Object.values(queues).map(({ name }) => say(kiosk.take, { queue: name[language] })), ...Object.keys(queues).map(desk), counter.call[language], counter.again[language]].sort(), `${language}: the buttons`);
    assert.deepEqual(Object.keys(queues).map((letter) => exposed.find((node) => node.role === 'button' && node.name === desk(letter)).pressed), ['false', 'true', 'true', 'false', 'false', 'false'], `${language}: pressed or not`);
    assert.equal(await roleOf('.tn-path ol'), 'list', `${language}: the way is a list`);
    assert.equal(await evaluate(`[document.querySelector('.tn-path ol').localName, document.querySelectorAll('.tn-path ol > li').length].join()`), 'ol,4', `${language}: of four, in order`);
    const spoken = spokenTexts(exposed);
    const { monitor } = QUEUE_PAGE.room;
    // Blink hands over the text as its capitals are drawn; as written is what the source says.
    const written = await evaluate(`[...document.querySelectorAll('.tn-monitor :is(dt, h3, .tn-notice)')].map((node) => node.textContent)`);
    assert.deepEqual(written, [monitor.desk, monitor.ticket, monitor.notice, monitor.previous].map((each) => each[language]), `${language}: the monitor's words are written as they are read`);
    for (const text of written) assert.ok(spoken.some((each) => each.toLowerCase() === text.toLowerCase()), `${language}: "${text}" is read whole, not letter by letter`);
    const off = exposed.find((node) => node.role === 'button' && node.name === counter.call[language]);
    assert.deepEqual([off.disabled, off.description], [true, counter.nobody[language]], `${language}: the call button unavailable, and why`);
    assert.deepEqual([named('table'), named('columnheader')], [[counter.list[language]], ['ticket', 'queue', 'wait'].map((column) => counter.columns[column][language])], `${language}: the list is a table`);

    // Step 25: Tab in its order, each stop with its ring, and the keys that take a ticket and call.
    await openQueue(language);
    await press('Escape');
    const visited = async (stops) => {
      await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); })()`);
      const found = [];
      for (let step = 0; step < stops; step++) { await press('Tab'); found.push(await evaluate(`(() => { const node = document.activeElement; const style = getComputedStyle(node); return [node.dataset.queue ? 'kiosk ' + node.dataset.queue : node.dataset.attend ? 'desk ' + node.dataset.attend : node.dataset.role ?? node.getAttribute('href'), style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 ? style.outlineColor : 'none']; })()`)); }
      return found;
    };
    const [GOLD, WINE] = ['rgb(255, 185, 28)', 'rgb(122, 16, 48)'];
    const letters = Object.keys(queues);
    const stops = (jump) => [['../#turnero', GOLD], ['language-toggle', GOLD], ...letters.map((letter) => [`kiosk ${letter}`, GOLD]), [jump, GOLD], ...letters.map((letter) => [`desk ${letter}`, WINE]), ['call', WINE], ['again', WINE], [`mailto:${PROFILE.email}`, GOLD], ['../#turnero', GOLD]];
    assert.deepEqual(await visited(19), stops('#totem'), `${language}: the order of Tab and the rings`);
    await evaluate(`document.querySelector('[data-queue="E"]').focus()`);
    await press('Enter');
    await press('Space');
    assert.equal((await roomNow()).paper, 'E04', `${language}: Enter and the space bar take tickets`);
    assert.deepEqual(await visited(19), stops('#sala'), `${language}: the order of Tab with a ticket`);
    await evaluate(`document.querySelector('[data-role="call"]').focus()`);
    await press('Enter');
    await press('Space');
    assert.equal((await roomNow()).large[1], 'P13', `${language}: and call`);

    // Steps 26 and 27: contrast as painted, at every moment of the room, and with the module held back; then the buttons answer and nothing moves.
    await reduceMotion(true);
    const module = /\/pages\/turnero\.mjs$/;
    const buttons = '.tn-queues button, .tn-desk button';
    const places = () => evaluate(`[...document.querySelectorAll('main *')].map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return [x, y + scrollY, width, height].join(); }).join('|')`);
    const isOff = () => evaluate(`[...document.querySelectorAll('${buttons}')].filter((node) => node.disabled).length`);
    const look = () => evaluate(`(() => { ${SETTLED} return [...document.querySelectorAll('${buttons}')].map((node) => { const { color, backgroundColor, borderTopColor, opacity, boxShadow } = getComputedStyle(node); return [color, backgroundColor, borderTopColor, opacity, boxShadow].join(); }); })()`);
    const unlit = async (what) => {
      const rest = await look();
      for (const selector of ['[data-queue="F"]', '[data-attend="L"]', '[data-attend="P"]', '[data-role="call"]', '[data-role="again"]']) {
        await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await pointAt(selector);
        assert.deepEqual(await evaluate(`(() => { const node = document.querySelector('${selector}'); return [node.matches(':hover'), ['default', 'auto'].includes(getComputedStyle(node).cursor)]; })()`), [true, true], `${language}: ${what}, the ordinary pointer over ${selector}`);
        assert.deepEqual(await look(), rest, `${language}: ${what}, ${selector} does not light up`);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
      await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
    };
    for (const size of PAINTED_SIZES) {
      await openQueue(language, { size });
      const alive = await look();
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, on arrival`);
      for (const acts of [['F'], ['call*4'], ['L', '+L', '+R', 'call*9']]) {
        await inRoom(...acts);
        await evaluate('document.activeElement.blur()');
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, ${acts.join(', ')}`);
      }
      await network(true, '*pages/turnero.mjs*');
      try {
        hold(module);
        const loaded = once('Page.loadEventFired');
        await send('Page.navigate', { url: `${ORIGIN}/${language}/${TURNERO}` });
        await loaded;
        await requested(module);
        await evaluate(SETTLE);
        assert.deepEqual([await isOff(), await look(), (await roomNow()).date], [14, alive, ''], `${size} ${language}: the buttons off, with their look, while the module is held`);
        await unlit(`${size}, the module held`);
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the buttons off`);
        await evaluate(`document.querySelector('a[href="#totem"]').focus({ preventScroll: true })`);
        const stood = await places();
        await arrive(module);
        await settle();
        assert.deepEqual([await isOff(), stood === await places(), (await roomNow()).date !== '', await evaluate('document.activeElement.hash')], [0, true, true, '#totem'], `${size} ${language}: the module arrives, the buttons answer, nothing moves and the focus stays`);
        await inRoom('F');
        assert.equal((await roomNow()).paper, 'F14', `${size} ${language}: a button answers`);
      } finally {
        await network(false);
      }
    }
    await reduceMotion(false);

    // Step 26: with scripts off the page reads whole, as on arrival.
    await openQueue(language);
    const arrived = [await look(), { ...await roomNow(), date: '' }];
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    try {
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/${language}/${TURNERO}` });
      await loaded;
      await sleep(400);
      assert.deepEqual([await isOff(), [await look(), await roomNow()]], [14, arrived], `${language}: scripts off, the room as on arrival and its buttons off`);
      await unlit('scripts off');
      for (const size of PAINTED_SIZES) {
        await viewport(size);
        await sleep(200);
        assert.deepEqual(await paintedContrast(undefined, { scripts: false }), [], `${size} ${language}: contrast as painted, scripts off`);
      }
    } finally {
      await send('Emulation.setScriptExecutionDisabled', { value: false });
    }
  }
}, { seconds: 90 });

// Steps 18 and 19 at each width of their two ranges: the flow above reads a sample of them after more acts.
for (const language of ['es', 'en']) {
  flow(`Flow 38 — Turnero del CED project page: at each width, ${language}`, async () => {
    const widths = [[320, 420], [940, 1300]].flatMap(([from, to]) => Array.from({ length: to - from + 1 }, (_, at) => from + at));
    await reduceMotion(true);
    await openQueue(language, { size: '1440x900' });
    const read = async () => {
      const found = [];
      for (const width of widths) {
        await viewport(`${width}x900`);
        found.push(await evaluate(`(() => { const clear = ${CLEAR}; return [['.tn-monitor', '.tn-status', '[data-role="call"]'].map((selector) => Math.round((document.querySelector(selector).getBoundingClientRect().top + scrollY) * 10) / 10).join(),
          [...document.querySelectorAll('[data-attend]')].filter((button) => [...button.children].some((piece) => clear(piece, button) < 2 || piece.scrollWidth > piece.clientWidth + 1)).map((button) => button.textContent).join()]; })()`));
      }
      return found;
    };
    const start = await read();
    assert.deepEqual(start.flatMap(([, cut], at) => (cut ? [`${widths[at]}: ${cut}`] : [])), [], `${language}: no name of the desk is cut`);
    // A ticket, another, the calls until it is the visitor's, a repeat, and the calls until nobody is left.
    for (const acts of [['F'], ['P'], ['call*4'], ['again'], ['+L', '+A', '+E', '+R', 'call*9']]) {
      await inRoom(...acts);
      const now = await read();
      assert.deepEqual(now.flatMap(([places, cut], at) => (places === start[at][0] && !cut ? [] : [`${widths[at]}: ${places} was ${start[at][0]} ${cut}`])), [], `${language}, after ${acts.join(', ')}: the monitor, the strip and the call button stand still`);
    }
    await reduceMotion(false);
  }, { seconds: 45 });
}

flow('Flow 39 — reiBOT project page', async () => {
  const PATH = 'reibot/';
  const data = projectPage('reibot');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.android';

  // Steps 1 and 12: first visit in Spanish, near-black with its deep red glow and red accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.part .tag')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'reiBOT — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(12, 2, 3)', 'rgb(255, 90, 69)']);
  assert.ok(first.glow.includes('rgb(90, 13, 8)'), 'the deep red glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's red button under its copy, at every size, with the panel still on one screen; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#reibot', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#reibot .to-page a'); const own = link.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#reibot .lead').getBoundingClientRect().bottom <= own.top]; })()`);
    assert.deepEqual(shown, [true, true], `${size}: the detail button shows, under the copy`);
    await panelFits('reibot', `${size} en`);
  }
  await openIn('en', '#reibot');
  const button = await evaluate(`(() => { const link = document.querySelector('#reibot .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#reibot a').length }; })()`);
  assert.deepEqual(button, { text: panel('reibot').page.label.en, fill: 'rgb(255, 90, 69)', ink: 'rgb(26, 5, 3)', links: 1 });
  await follow('#reibot .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/reibot/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#reibot', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('reibot').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#reibot .chapter')).color`);
  const chat = panel('reibot').chat.messages.map((message) => message.text);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other, the names without numbers; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of shownStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    assert.doesNotMatch(body, /\b0\d · /, `${language}: no section number`);
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|\/action\//i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .tag')].map((node) => node.textContent)`), data.sections.map((section) => sectionName(section)[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      eye: [document.querySelectorAll('.rb-hero .rb-eye img').length, document.querySelector('.rb-eye img').getAttribute('alt'), getComputedStyle(document.querySelector('.rb-eye')).borderRadius,
        document.querySelector('.rb-eye').compareDocumentPosition(document.querySelector('.rb-hero .kicker')) & 4],
      phone: [document.querySelectorAll('aside.rb-device .android').length, document.querySelectorAll('.rb-device :is(.wa-head, .wa-input)').length, document.querySelectorAll('main :is(.browser, .tv, .avatar)').length],
      chat: [...document.querySelectorAll('.rb-device .chat > li')].map((item) => [item.lang, [...item.querySelectorAll('.text')].map((node) => node.textContent.replace(/\\s+/g, ' ').trim()).at(-1)]),
      avatars: [...document.images].filter((image) => /avatar/i.test(image.alt)).length,
      facts: [...document.querySelectorAll('.rb-facts > li')].map((line) => { const number = line.querySelector('b'); const style = getComputedStyle(number); return [number.textContent, line.textContent, style.color, Number(style.fontWeight) >= 600, getComputedStyle(line, '::before').content]; }),
      reply: ((style) => [style.backgroundColor, style.borderTopLeftRadius, [style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].every((corner) => parseFloat(corner) > 0)])(getComputedStyle(document.querySelector('.rb-reply'))),
      sender: ((node) => [node.textContent, getComputedStyle(node).color, getComputedStyle(node).fontFamily.includes('JetBrains Mono'), node.getAttribute('aria-hidden')])(document.querySelector('.rb-reply > :first-child')),
      bold: [...document.querySelectorAll('.rb-commands li > p:last-child b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: [...document.querySelectorAll('.rb-commands code')].every((node) => getComputedStyle(node).fontFamily.includes('JetBrains Mono')),
      sent: [...document.querySelectorAll('.rb-commands > li')].map((item) => item.querySelector('.rb-sent')?.textContent ?? null),
      cards: [...document.querySelectorAll('.rb-notices h3')].map((node) => node.textContent), api: [...document.querySelectorAll('.rb-api li h3')].map((node) => node.textContent),
      rings: [getComputedStyle(document.querySelector('main > .rb-rings')).position, document.querySelector('.rb-rings').getAttribute('aria-hidden')],
      anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.title, ['reiBOT', 'i', 'rgb(255, 90, 69)'], `${language}: the title with its red "i"`);
    assert.deepEqual(content.eye, [1, '', '50%', 4], `${language}: the eye as a round badge over the label, decorative`);
    assert.deepEqual(content.phone, [1, 2, 0], `${language}: the chat in the phone, with its header and input bar, the one capture`);
    assert.deepEqual(content.chat.map(([lang]) => lang), chat.map(() => 'es'), `${language}: the chat in Spanish`);
    assert.equal(content.chat.at(-1)[1], chat.at(-1), `${language}: the panel's chat`);
    assert.equal(content.avatars, 0, `${language}: no avatar`);
    assert.deepEqual(content.facts, data.figures.map((figure) => [figure.value[language], `${figure.value[language]} ${figure.label[language]}`, 'rgb(255, 255, 255)', true, '"•" / ""']), `${language}: the four facts, each a bullet with its number in bold white`);
    assert.deepEqual(content.facts.map(([number]) => number), ['22', '6', '1', '4']);
    assert.deepEqual(content.reply, ['rgb(32, 44, 51)', '0px', true], `${language}: one bubble of a received message, its top left corner square`);
    assert.deepEqual(content.sender, ['reiBOT', 'rgb(255, 90, 69)', true, 'true'], `${language}: the sender on top, in red monospace, unread`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.equal(content.mono, true, `${language}: the commands in monospace`);
    assert.deepEqual(content.sent, part('advisor').steps.map((step) => /`([^`]+)`/.exec(step.text[language])?.[1] ?? null), `${language}: each step after its sent command`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]), `${language}: the four notices`);
    assert.deepEqual(content.api, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four API items`);
    assert.deepEqual(content.rings, ['fixed', 'true'], `${language}: the rings stay behind the page, unread`);
    assert.deepEqual(content.anchors, ['../#reibot', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#reibot'], `${language}: five links, all in this tab`);

    // Steps 3, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const wide = widthOf(size) >= 960;
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const beside = (left, right) => box(left).right <= box(right).left && box(left).bottom > box(right).top;
        const under = (above, below) => box(below).top >= box(above).bottom;
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.rb-notices > li'),
          phone: [beside('.rb-hero h1', '.rb-device .android'), under('.rb-hero .actions', '.rb-device .android') && box('.rb-device .android').bottom <= box('.rb-reply').top + 1],
          reply: (() => { const [reply, list] = [document.querySelector('.rb-reply'), document.querySelector('.rb-facts')]; const own = reply.getBoundingClientRect(); const column = document.querySelector('.rb-hero').getBoundingClientRect();
            const lines = [...reply.children, ...list.children].filter((node) => node !== list).map((node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); });
            const wraps = [...list.children].some((line) => line.getBoundingClientRect().height > 1.5 * line.firstChild.getBoundingClientRect().height);
            const longest = Math.max(...lines.map((line) => line.right)) + parseFloat(getComputedStyle(reply).paddingRight);
            // Right under the hero from 960px, and under the phone below it, with no more than a section's gap between them.
            const gap = own.top - box(innerWidth >= 960 ? '.rb-hero' : '.rb-device .android').bottom;
            return { messages: document.querySelectorAll('.rb-reply').length, after: under('.rb-hero', '.rb-reply') && reply.previousElementSibling.matches('.rb-hero'), near: gap >= 0 && gap <= 64,
              lines: ${FACT_LINES}(list), within: own.right <= column.right + 0.5, fits: Math.abs(own.right - (wraps ? column.right : longest)) <= 1 }; })() };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards], [0, [], wide ? 2 : 1], `${at}: the layout`);
      assert.deepEqual(m.phone, [wide, !wide], `${at}: the phone beside the story or under the hero`);
      assert.deepEqual(m.reply, { messages: 1, after: true, near: true, lines: { stacked: true, bare: true, inline: true }, within: true, fits: true }, `${at}: the facts as one message of the bot, as wide as its longest line`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 3: from 960px the phone stays in view down to the contact, and the rings stay behind the page.
    await viewport('1440x900');
    await evaluate(`document.querySelector('#contacto').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await sleep(200);
    assert.deepEqual(await evaluate(`[document.querySelector('.rb-device .android'), document.querySelector('.rb-rings')].map((node) => { const own = node.getBoundingClientRect(); return own.top < innerHeight && own.bottom > 0; })`),
      [true, true], `${language}: the phone and the rings are in view at the contact`);

    // Step 11: one main landmark, the chat announced as the panel's, no image read (the eye is decorative), the phone's chrome out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.ok(tree.some(({ role, name }) => role === 'list' && name === panel('reibot').chat.label[language]), `${language}: the chat is announced`);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [], `${language}: no image is read`);
    assert.ok(!tree.some(({ name }) => [panel('reibot').chat.status.es, panel('reibot').chat.input.es].includes(name)), `${language}: the phone's header and input bar are not in the tree`);
    assert.ok(readTogether(tree, factTexts(data, language)), `${language}: the four facts are read, each number with its label, and nothing between them`);
    assert.deepEqual([spokenTexts(tree).filter((text) => text === 'reiBOT' || text.includes('•')), await roleOf('.rb-facts')], [[], 'list'], `${language}: a list, with neither its sender nor its bullets`);
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 6; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(6).keys()], `${language}: Tab reaches every control`);
  }

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.rb-hero .actions a:first-child', '#contacto', '#contacto h2'], ['.rb-hero .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[${PATH_NAME}, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/reibot/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#reibot');

  // Step 13: print from a desktop and a phone window: the chat in its phone without the app's header and input bar, no rings or glows.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        messages: [...document.querySelectorAll('.rb-device .chat > li')].filter(${SEEN}).length, chrome: [...document.querySelectorAll('.wa-head, .wa-input')].filter(${SEEN}).length,
        rings: ${SEEN}(document.querySelector('.rb-rings')),
        facts: [...document.querySelectorAll('.rb-from, .rb-facts > li')].filter(${SEEN}).length,
        grounds: [...document.querySelectorAll('.rb-reply, .rb-facts li, .rb-sent, .rb-notices li')].map((node) => getComputedStyle(node).backgroundColor).filter((color) => color !== 'rgba(0, 0, 0, 0)').length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', glow: 'none', controls: 0, sections: 7, frames: 1, messages: chat.length, chrome: 0, rings: false, facts: 5, grounds: 0, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

// ---------- Flow 40: Curso Inicial's page, the month of the group a visitor types ----------

const CURSO = 'curso-inicial/';
// Flow 40's "every size": those of Flow 7 and the edges of the layout.
const COURSE_SIZES = [...new Set([...ALL_SIZES, '320x568', '375x667', '450x900', '719x900', '720x900', '959x900', '960x900', '1100x800', '1152x800', '1200x800'])];
const [GOLD, CRIMSON, PAPER] = ['rgb(255, 197, 15)', 'rgb(141, 18, 48)', 'rgb(244, 239, 230)'];
const COURSE = projectPage('curso-inicial');
const { ask: ASKED } = COURSE;
// A class as it is read, written here in Spanish: "COC teoría 8:00 a 10:00 por Webex".
const [IN_ROOM, ON_WEBEX] = ['en el aula', 'por Webex'];
const classIn = (language, text) => (language === 'es' ? text : [['teoría', 'lecture'], [' a ', ' to '], ['en el aula', 'in the classroom'], ['por Webex', 'on Webex'], [' feb', ' Feb'], [' mar', ' Mar']].reduce((said, [es, en]) => said.replaceAll(es, en), text));
// One name of each of the 16 timetables, the longest ones among them.
const ONE_OF_EACH = ['M7A', 'M7B', 'M1A', 'M4B', 'M12A', 'M15B', 'M20A', 'M20B', 'T10A', 'T10B', 'T5A', 'T5B', 'T15A', 'T15B', 'T16A', 'T16B'];
const groupField = '#comision';
// What the page says of a group, as it is seen: a class with both its hours, or the first alone where only that one shows.
const courseNow = () => evaluate(`(() => { const one = (selector) => document.querySelector(selector); const all = (selector, from = document) => [...from.querySelectorAll(selector)]; const line = (node) => node.textContent.replace(/\\s+/g, ' ').trim();
  const field = one('${groupField}');
  return { field: field.value, invalid: field.getAttribute('aria-invalid') === 'true', line: line(one('[data-role="hint"]')), button: line(one('[data-role="swap"]')), title: line(one('#mes-title')), shared: line(one('.ci-sheet-head p')),
    month: all('.ci-month tbody tr').map((week) => all('td', week).map((day) => (day.children.length ? line(day.querySelector('.ci-date')) + ': ' + all('.ci-class', day).map(line).join(' + ') : ''))),
    gold: all('.ci-month .ci-class').filter((node) => getComputedStyle(node).backgroundColor === '${GOLD}').map((node) => node.closest('td').querySelector('.ci-date').textContent + ' ' + node.querySelector('b').textContent),
    caption: line(one('.ci-caption')), days: all('.ci-weeks > li').map((week) => line(week.querySelector('h3')) + ': ' + all('li', week).map((day) => day.querySelector('.ci-when').textContent + ' ' + day.querySelector('.in b').textContent + ' ' + day.querySelector('small').textContent).join(', ')),
    lead: line(one('.ci-paper .ci-lead')), marked: all('.ci-grid tbody').map((band) => all('td', band).map((day) => all('.mine', day).map((node) => node.querySelector('b').textContent + ' ' + node.querySelector('span').textContent).join(' + '))),
    bits: all('.ci-bits > div').map((bit) => bit.querySelector('dd').textContent + ' ' + bit.querySelector('dt').textContent), address: one('.ci-code code').textContent, announced: one('[data-role="announced"]').textContent }; })()`);
const groupSaid = (name, language) => {
  const other = name.endsWith('A') ? 'B' : 'A';
  return language === 'es' ? [`El mes de ${name}`, `Ver la división ${other}`] : [`${name}'s month`, `See division ${other}`];
};
const wrongName = (name, language) => ASKED.wrong[language].replace('{group}', name);
// The group in view, as the title, the button, the field and the line under it say; the rest of the page is the caller's.
const inGroup = async (name, language, what, { field = name, line = ASKED.hint[language] } = {}) => {
  const now = await courseNow();
  const [title, button] = groupSaid(name, language);
  assert.deepEqual([now.title, now.button, now.field, now.line, now.invalid], [title, button, field, line, line !== ASKED.hint[language]], what);
  return now;
};
// Takes the field, which selects what it holds, and types with the keyboard: one character after the other, or all at once as a paste.
const write = async (text, { pasted = false } = {}) => {
  await evaluate(`(() => { const field = document.querySelector('${groupField}'); if (document.activeElement === field) field.select(); else field.focus({ preventScroll: true }); })()`);
  if (!text) await press('Delete');
  for (const piece of pasted ? [text] : text) await send('Input.insertText', { text: piece });
};
const openCourse = async (language, options = {}) => {
  await projectPageAt(CURSO)(language, { scripts: [ANNOUNCED], ...options });
  await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the page at rest`);
};
// Every text a screen reader finds, one after the other as it goes through the page: the browser lists them by depth.
const readInOrder = async () => {
  const { nodes } = await send('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map((node) => [node.nodeId, node]));
  const texts = (node) => (node.role?.value === 'StaticText' ? [String(node.name?.value ?? '')] : (node.childIds ?? []).flatMap((id) => (byId.has(id) ? texts(byId.get(id)) : [])));
  return plain(texts(nodes[0]).join(' ')).replace(/\s+/g, ' ');
};
const saidNow = () => evaluate('window.__said.splice(0)');

flow('Flow 40 — Curso Inicial project page', async () => {
  // Step 1: a clean profile arrives in Spanish, on the violet night with its glow; the grid on paper and the bits on crimson, side to side.
  await open({ fresh: true, path: CURSO });
  const first = await evaluate(`(() => { const ground = (selector) => { const node = document.querySelector(selector); const { left, right } = node.getBoundingClientRect(); return [getComputedStyle(node).backgroundColor, left <= 0 && right >= document.documentElement.clientWidth]; };
    return { lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, body: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, paper: ground('#grilla'), crimson: ground('#codigo') }; })()`);
  assert.deepEqual([first.lang, first.title, first.icon, first.body, first.paper, first.crimson], ['es', 'Curso Inicial 2022 — reimon.dev', '/assets/icon.svg', 'rgb(22, 2, 31)', [PAPER, true], [CRIMSON, true]]);
  assert.ok(first.glow.includes('rgb(92, 22, 119)'), 'the violet glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);
  assert.deepEqual(await evaluate(`[document.querySelector('.topbar').getBoundingClientRect().top, [...document.querySelectorAll('.topbar a')].every(${SEEN})]`), [0, true], 'the top bar stays in view');
  // Step 1: every text in Saira, but three in JetBrains Mono; the arrow of the way back is the one glyph Saira does not hold.
  assert.deepEqual(await evaluate(`[...new Set([...document.querySelectorAll('body *:not(script, style)')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()) && !getComputedStyle(node).fontFamily.startsWith('Saira')).map((node) => (node.closest('.lang-code, .ci-code code, .browser .bar') ?? node).className || node.localName))].sort()`), ['bar', 'code', 'lang-code']);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('h1, h2')].filter((node) => getComputedStyle(node).textTransform !== 'uppercase' || node.textContent === node.textContent.toUpperCase()).length`), 0, 'the titles drawn in capitals, not written in them');
  assert.deepEqual(await systemGlyphs(`[...node.textContent].filter((letter) => letter === '←').length`), [], 'no text falls back to a typeface of the system');

  // Step 2: the panel's gold button, as it was, at every size; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#curso-inicial', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#curso-inicial .to-page a'); const own = link.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#curso-inicial .lead').getBoundingClientRect().bottom <= own.top]; })()`);
    assert.deepEqual(shown, [true, true], `${size}: the detail button shows, under the copy`);
    await panelFits('curso-inicial', `${size} en`);
  }
  await openIn('en', '#curso-inicial');
  const button = await evaluate(`(() => { const link = document.querySelector('#curso-inicial .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#curso-inicial a').length }; })()`);
  assert.deepEqual(button, { text: panel('curso-inicial').page.label.en, fill: GOLD, ink: 'rgb(28, 6, 40)', links: 1 });
  await follow('#curso-inicial .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language(), await evaluate('document.title')], ['/curso-inicial/', 'en', 'Intro Course 2022 — reimon.dev']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#curso-inicial', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('curso-inicial').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    await openCourse(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 2, 3 and 13: every text of the data in this language, the gaps filled with M7A's values, and none of the other.
    const values = { group: 'M7A', division: '[AB]', first: '(M6A|6)', last: '(M10A|10)', shift: 'M', week: '[1-5]', code: '0001' };
    const told = (text) => new RegExp(text.replaceAll('`', '').replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, name) => values[name]));
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt), document.querySelector('.ci-grid').getAttribute('aria-label')].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(COURSE).filter((pair) => pair.es !== ASKED.wrong.es)) {
      assert.match(body, told(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.doesNotMatch(body, told(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    // Step 24: no repository, no name, no phone, no 80 groups.
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|reimonlp|ingreso_info_unlp|\/buscar/i, `${language}: no author's name, phone or repository`);
    assert.doesNotMatch(body, /\b80\b/, `${language}: no 80 groups`);
    assert.equal(hasForbiddenText(source), false);

    // Step 3: the hero in its order, then the five parts, with nothing of the old page.
    const content = await evaluate(`(() => { const style = (selector) => getComputedStyle(document.querySelector(selector)); const text = (selector) => document.querySelector(selector).textContent.replace(/\\s+/g, ' ').trim();
      const order = ['.ci-hero .kicker', 'h1', '.ci-hero .pitch', '.ci-ask label', '${groupField}', '[data-role="hint"]', '[data-role="swap"]', '.ci-month'].map((selector) => document.querySelector(selector));
      return { label: [text('.ci-hero .kicker'), style('.ci-hero .kicker .chapter').color, style('.ci-hero .kicker').color, style('.ci-hero .kicker').textTransform], title: [text('h1'), text('h1 em'), style('h1 em').color, style('h1 em').display],
        order: order.every((node, at) => !at || Boolean(order[at - 1].compareDocumentPosition(node) & 4)), seal: [document.querySelectorAll('.ci-seal').length, document.querySelector('.ci-seal').alt, style('.ci-seal').borderRadius],
        ask: [text('.ci-ask label'), style('${groupField}').color, style('${groupField}').textTransform, getComputedStyle(document.querySelector('.ci-strip'), '::before').backgroundImage.includes('rgb(163, 23, 58)')], old: document.querySelectorAll('.tag, .ghost, .bdd-mark, .cards, .figures, .ci-hero .actions, main a[href^="#"]').length,
        parts: [...document.querySelectorAll('main section:not(section section)')].map((part) => [part.id, part.querySelector('h1, h2').textContent]) }; })()`);
    assert.deepEqual(content.label, ['UNLP · CEFI · 2022', GOLD, 'rgb(213, 196, 226)', 'none'], `${language}: the label`);
    assert.deepEqual(content.title, [COURSE.title[language], '2022', GOLD, 'block'], `${language}: the title with its gold "2022" on a line of its own`);
    assert.deepEqual([content.order, content.seal, content.old], [true, [1, panel('curso-inicial').seal.alt[language], '50%'], 0], `${language}: the hero in its order, with the seal and nothing of the old page`);
    assert.deepEqual(content.ask, [ASKED.label[language], GOLD, 'uppercase', true], `${language}: the field in gold capitals on the crimson brush`);
    assert.deepEqual(content.parts, [['', COURSE.title[language]], ...[COURSE.room, COURSE.grid, COURSE.code, COURSE.original, COURSE.contact].map(({ id, title }) => [id, title[language]])], `${language}: the parts in their order`);
    await inGroup('M7A', language, `${language}: M7A on arrival`);

    // Steps 11 and 12: the days of practice with the two divisions, and the grid with its bands and its three marks.
    const now = await courseNow();
    assert.deepEqual(now.days, {
      es: ['Semana 1: Mié 2 A COC, Jue 3 B EPA MAT0', 'Semana 2: Lun 7 A EPA MAT0, Mié 9 B COC, Jue 10 B EPA MAT0', 'Semana 3: Lun 14 A EPA MAT0, Mié 16 A COC, Jue 17 B EPA MAT0', 'Semana 4: Lun 21 A EPA MAT0, Mié 23 B COC, Jue 24 B EPA MAT0', 'Semana 5: Lun 28 A EPA MAT0, Jue 3 mar B EPA MAT0'],
      en: ['Week 1: Wed 2 A COC, Thu 3 B EPA MAT0', 'Week 2: Mon 7 A EPA MAT0, Wed 9 B COC, Thu 10 B EPA MAT0', 'Week 3: Mon 14 A EPA MAT0, Wed 16 A COC, Thu 17 B EPA MAT0', 'Week 4: Mon 21 A EPA MAT0, Wed 23 B COC, Thu 24 B EPA MAT0', 'Week 5: Mon 28 A EPA MAT0, Thu 3 Mar B EPA MAT0']
    }[language], `${language}: the days of practice`);
    const grid = await evaluate(`(() => { const looks = (node) => { const style = getComputedStyle(node); return [style.backgroundColor, style.backgroundImage !== 'none', style.color].join(); };
      return { bands: [...document.querySelectorAll('.ci-grid tbody')].map((band) => band.querySelector('th').textContent), lines: [...document.querySelectorAll('.ci-grid tbody')].map((band) => band.querySelectorAll('.ci-line').length),
        keys: [...document.querySelectorAll('.ci-key > span')].map((key) => [key.querySelector('i').className, looks(key.querySelector('i'))]), marks: Object.fromEntries([...document.querySelectorAll('.ci-line i')].map((mark) => [mark.className, looks(mark)])) }; })()`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.ci-weeks li li')].every((day) => getComputedStyle(day, '::before').backgroundColor === '${GOLD}' && getComputedStyle(day.querySelector('.out')).color === 'rgb(211, 176, 234)')`), true, `${language}: a gold floor, and the other side in lilac`);
    assert.deepEqual(await textsOf('.ci-grid thead th'), COURSE.weekdays.map((weekday) => weekday[language]), `${language}: the grid from Monday to Friday`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.ci-bits > div')].every((bit) => { const [value, meaning] = ['dd', 'dt'].map((part) => bit.querySelector(part)); return value.getBoundingClientRect().bottom <= meaning.getBoundingClientRect().top + 1 && parseFloat(getComputedStyle(value).fontSize) > 3 * parseFloat(getComputedStyle(meaning).fontSize); })`), true, `${language}: each bit large over what it stands for`);
    assert.deepEqual([grid.bands[0], grid.lines], [{ es: 'Mañana prácticas 8:30 a 10:30, teorías 8:00 a 10:00', en: 'Morning practice classes 8:30 to 10:30, lectures 8:00 to 10:00' }[language], [14, 14, 14, 14]], `${language}: the bands of the grid`);
    assert.deepEqual([Object.fromEntries(grid.keys), new Set(Object.values(grid.marks)).size], [grid.marks, 3], `${language}: the three marks of the grid are those of its keys, and look apart`);

    // Step 13: the app, still, in its window.
    const app = await evaluate(`(() => { const part = document.querySelector('#original'); return [part.querySelector('.ci-with').textContent, part.querySelector('.bar .addr').textContent, part.querySelectorAll('img').length, document.querySelectorAll('main :is(a, button, label, [data-role="zoom"]) img').length]; })()`);
    assert.deepEqual(app, ['Python · Flask · Jinja · FullCalendar · JavaScript · Bootstrap · jQuery', 'Curso Inicial 2022 - UNLP Informática', 1, 0], `${language}: the app in its window`);
    for (const selector of ['#original img', '.ci-seal']) {
      await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await clickOn(selector);
      assert.deepEqual([await count('dialog[open]'), await evaluate(PATH_NAME)], [0, '/curso-inicial/'], `${language}: ${selector} opens nothing`);
    }
    // Step 24: three anchors besides the toggle, all in this tab.
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target))`), ['../#curso-inicial', `mailto:${PROFILE.email}`, '../#curso-inicial'], `${language}: three links, all in this tab`);

    // Steps 3, 11 and 25: the layout at every size, with M7A and with T18B.
    for (const size of COURSE_SIZES) {
      await viewport(size);
      const width = widthOf(size);
      for (const group of ['M7A', 'T18B']) {
        await write(group);
        const at = `${size} ${language} ${group}`;
        const m = await evaluate(`(() => { const box = (selector) => document.querySelector(selector).getBoundingClientRect(); const [copy, month, swap, title, seal] = ['.ci-copy', '.ci-sheet', '[data-role="swap"]', 'h1', '.ci-seal'].map(box);
          const days = [...document.querySelectorAll('.ci-weeks li li')].map((day) => { const [floor, away] = ['.in', '.out'].map((seat) => day.querySelector(seat).getBoundingClientRect()); return [day.getBoundingClientRect(), floor, away, day.querySelector('.out b').textContent]; });
          return { wide: document.documentElement.scrollWidth - innerWidth, past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && !node.closest('.sr-only') && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
            beside: month.left >= copy.right && month.top < swap.top, under: month.top >= swap.bottom, seal: seal.left >= title.left && seal.top < title.bottom && seal.bottom > title.top,
            row: days.every(([day], at) => !at || day.left > days[at - 1][0].left), column: days.every(([day], at) => !at || day.top > days[at - 1][0].top),
            sides: days.every(([, floor, away, letter]) => ${width >= 960} ? (letter === 'A' ? away.bottom <= floor.top + 1 : away.top >= floor.bottom - 1) : (letter === 'A' ? away.right <= floor.left + 1 : away.left >= floor.right - 1)), days: days.length }; })()`);
        assert.deepEqual([m.wide, m.past], [0, []], `${at}: no sideways scroll, nothing past the sides`);
        assert.deepEqual([m.beside, m.under, m.seal], [width >= 960, width < 960, true], `${at}: the month ${width >= 960 ? 'at the right of the rest' : 'under the button'}, the seal beside the title`);
        assert.deepEqual([m.row, m.column, m.sides, m.days], [width >= 960, width < 960, true, group === 'M7A' ? 13 : 14], `${at}: the days of the classroom, each division on its side`);
      }
      if (size === '390x844') assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button, input')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${size} ${language}: 44px targets`);
      // Step 11: the labels of the sides under the top bar while the days go by, and gone with the part.
      if (width < 960) {
        const labels = async (selector, block) => { await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: '${block}', behavior: 'instant' })`); return evaluate(`(() => { const own = document.querySelector('.ci-sides').getBoundingClientRect(); const bar = document.querySelector('.topbar').getBoundingClientRect().bottom; const words = document.querySelector('.ci-sides .at-room').getBoundingClientRect(); return [words.top >= bar && own.top <= bar, own.bottom <= bar]; })()`); };
        assert.deepEqual(await labels('.ci-weeks > li:nth-child(4)', 'start'), [true, false], `${size} ${language}: the labels of the sides stay while the days go by`);
        assert.equal((await labels('#grilla', 'start'))[1], true, `${size} ${language}: and leave with the part`);
      }
    }
  }

  // Step 13: the copy of the capture that is loaded is the smallest that covers what it is drawn at, and `sizes` says that width.
  for (const size of ['960x900', '1320x900', '1920x1080', '390x844']) {
    await open({ size, path: CURSO });
    await evaluate(`document.querySelector('#original img').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await until(() => evaluate(`document.querySelector('#original img').complete && document.querySelector('#original img').currentSrc !== ''`), `${size}: the capture`);
    const drawn = await evaluate(`(() => { const image = document.querySelector('#original img'); const own = image.getAttribute('sizes').split(/,(?![^(]*\\))/).map((part) => /^\\s*(\\(min-width:[^)]*\\))?\\s*(.+)$/.exec(part)).find(([, query]) => !query || matchMedia(query).matches)[2];
      const ruler = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;width:' + own })); const said = ruler.getBoundingClientRect().width; ruler.remove();
      return { width: image.getBoundingClientRect().width, said, file: image.currentSrc.split('/').pop(), copies: image.srcset.split(', ').map((copy) => [copy.split(' ')[0].split('/').pop(), parseInt(copy.split(' ')[1])]) }; })()`);
    assert.ok(Math.abs(drawn.width - drawn.said) <= 1, `${size}: drawn at ${drawn.width}px, its sizes say ${drawn.said}px`);
    if (['960x900', '1320x900', '1920x1080'].includes(size)) assert.ok(Math.abs(drawn.width - (size === '960x900' ? 533 : 762)) <= 1, `${size}: drawn at ${drawn.width}px`);
    const wanted = drawn.copies.sort(([, one], [, two]) => one - two).find(([, width]) => width >= drawn.width - 1)[0];
    assert.equal(drawn.file, wanted, `${size}: the smallest copy that covers it`);
  }

  // Step 24: every part opens by its address with its title in view, and the last button leads back to the panel.
  for (const { id } of [COURSE.room, COURSE.grid, COURSE.code, COURSE.original, COURSE.contact]) {
    await open({ path: CURSO, hash: `#${id}` });
    await sleep(150);
    const place = await evaluate(`(() => { const title = document.querySelector('#${id} h2').getBoundingClientRect(); return title.top >= document.querySelector('.topbar').getBoundingClientRect().bottom && title.bottom <= innerHeight; })()`);
    assert.equal(place, true, `#${id}: its title in view`);
  }
  await open({ path: CURSO });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#curso-inicial');
}, { seconds: 90 });

flow('Flow 40 — Curso Inicial project page: the group and its month', async () => {
  for (const language of ['es', 'en']) {
    const tell = (text) => classIn(language, text);
    // Steps 4 and 5: the month of M7A, the first of the capture of the app.
    await openCourse(language);
    let now = await inGroup('M7A', language, `${language}: on arrival`);
    assert.equal(now.shared, { es: 'El mismo que de M6A a M10A, del 1 de febrero al 4 de marzo.', en: 'The same from M6A to M10A, 1 February to 4 March.' }[language]);
    assert.deepEqual(now.month[0], ['', `1 feb: COC teoría 8:00 a 10:00 ${ON_WEBEX} + MAT0 teoría 12:00 a 14:00 ${ON_WEBEX}`, `2: COC 8:30 a 10:30 ${IN_ROOM} + EPA teoría 12:00 a 14:00 ${ON_WEBEX}`,
      `3: EPA 8:30 a 10:30 ${ON_WEBEX} + MAT0 11:30 a 13:30 ${ON_WEBEX}`, `4: MAT0 teoría 8:00 a 10:00 ${ON_WEBEX} + EPA teoría 12:00 a 14:00 ${ON_WEBEX}`].map(tell), `${language}: its first week`);
    assert.deepEqual(now.month.flat().filter(Boolean).map((day) => day.split(':')[0]), [...Array(28).keys()].map((at) => at + 1).filter((day) => (day - 1) % 7 !== 4 && (day - 1) % 7 !== 5).map((day) => (day === 1 ? tell('1 feb') : String(day))).concat([1, 2, 3, 4].map((day) => tell(`${day} mar`))), `${language}: its days`);
    assert.deepEqual(now.gold, ['2 COC', '7 EPA', '7 MAT0', '14 EPA', '14 MAT0', '16 COC', '21 EPA', '21 MAT0', '28 EPA', '28 MAT0'], `${language}: what is in gold`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.ci-month .webex')].every((node) => getComputedStyle(node).borderTopColor.startsWith('rgba(211, 176, 234'))`), true, `${language}: the rest in lilac`);
    assert.equal(now.month[4][2], tell(`2 mar: EPA teoría 12:00 a 14:00 ${ON_WEBEX}`), `${language}: no COC in the last week`);
    for (const [size, both] of [['720x900', true], ['719x900', false], ['1440x900', true]]) {
      await viewport(size);
      assert.equal(await evaluate(`[...document.querySelectorAll('.ci-until')].every((node) => (getComputedStyle(node).clipPath === 'none' && node.getBoundingClientRect().width > 5) === ${both})`), true, `${size} ${language}: ${both ? 'both hours' : 'the first hour alone'}`);
    }
    assert.deepEqual([await textsOf('.ci-modes > span'), await count('.ci-modes svg'), await textsOf('.ci-subjects > div')], [[COURSE.modes.room, COURSE.modes.webex].map((text) => text[language]), 2, COURSE.subjects.map(({ id, name }) => `${id} ${name[language]}`)], `${language}: the keys and the subjects`);

    // Step 6: other names, each with its last letter and no Enter.
    for (const [typed, group, shared, days, gold] of [
      ['t18b', 'T18B', ['T16B', 'T20B'], { 1: `EPA 14:30 a 16:30 ${ON_WEBEX} + MAT0 17:30 a 19:30 ${ON_WEBEX}`, 4: `EPA 14:30 a 16:30 ${IN_ROOM} + MAT0 17:30 a 19:30 ${IN_ROOM}` }, ['9 COC', '23 COC']],
      ['M12A', 'M12A', ['M11A', 'M15A'], { 0: `EPA teoría 8:00 a 10:00 ${ON_WEBEX} + COC teoría 12:00 a 14:00 ${ON_WEBEX}`, 1: `MAT0 8:30 a 10:30 ${IN_ROOM} + EPA 11:30 a 13:30 ${IN_ROOM}`, 4: `MAT0 8:30 a 10:30 ${ON_WEBEX} + EPA 11:30 a 13:30 ${ON_WEBEX}` }, ['2 COC', '16 COC']],
      ['T4B', 'T4B', ['T1B', 'T5B'], { 0: `MAT0 14:30 a 16:30 ${ON_WEBEX} + EPA 17:30 a 19:30 ${ON_WEBEX}`, 3: `MAT0 14:30 a 16:30 ${IN_ROOM} + EPA 17:30 a 19:30 ${IN_ROOM}` }, ['9 COC', '23 COC']]
    ]) {
      await write(typed);
      now = await inGroup(group, language, `${language}: ${typed} typed`, { field: typed });
      assert.ok(shared.every((name) => now.shared.includes(name)), `${language}: ${group} shares its month with ${shared}`);
      for (const [at, day] of Object.entries(days)) assert.equal(now.month[1][at].split(': ')[1], tell(day), `${language}: ${group}, weekday ${Number(at) + 1}`);
      assert.deepEqual(now.gold.filter((day) => day.endsWith('COC')), gold, `${language}: ${group}'s practice of COC in the classroom`);
    }
    await write('M7A');
    const { month } = await courseNow();
    await write('M8A');
    assert.deepEqual([(await inGroup('M8A', language, `${language}: M8A`)).month], [month], `${language}: M8A has the month of M7A`);
    await write('m07b');
    await press('Tab');
    await inGroup('M7B', language, `${language}: m07b and Tab`);
    await write(' M20B ', { pasted: true });
    await inGroup('M20B', language, `${language}: " M20B " pasted`, { field: ' M20B ' });
    await press('Tab');
    await inGroup('M20B', language, `${language}: and the field left`);

    // Step 7: names that do not exist, said only once the visitor is done, until one that exists, an empty field or the button.
    await write('M7A');
    const still = await courseNow();
    for (const typed of ['m9x', 'M0A', 'M21A', 'X1A', 'M7C', 'M7', 'M 7A', '<b>']) for (const done of ['Enter', 'Tab']) {
      await write(typed);
      assert.deepEqual([(await courseNow()).line, (await courseNow()).month], [ASKED.hint[language], still.month], `${language}: ${typed} says nothing while it is typed`);
      await press(done);
      now = await inGroup('M7A', language, `${language}: ${typed} and ${done}`, { field: typed, line: wrongName(typed.toUpperCase(), language) });
      assert.deepEqual([now.month, await count('.ci-ask b')], [still.month, 0], `${language}: ${typed} leaves the month as it was, and is text`);
      await write('M9');
      assert.equal((await courseNow()).line, wrongName(typed.toUpperCase(), language), `${language}: the message stays while something else is typed`);
      await write('');
      await press('Enter');
      await inGroup('M7A', language, `${language}: an empty field takes back the group in view`);
    }

    await write('M9X');
    await press('Enter');
    await write('M8A');
    await inGroup('M8A', language, `${language}: a name that exists takes the message away`);

    // Step 8: the button, from one division to the other and back, with no scroll.
    await viewport('390x844');
    await write('M7A');
    await write('M9X');
    await press('Tab');
    const from = await evaluate('scrollY');
    for (const group of ['M7B', 'M7A', 'M7B']) {
      await clickOn('[data-role="swap"]');
      await inGroup(group, language, `${language}: the button passes to ${group}`);
      assert.equal(await evaluate('scrollY'), from, `${language}: the button does not scroll`);
    }

    // Step 10: everything follows the group.
    await write('T18B');
    now = await courseNow();
    assert.deepEqual([now.caption, now.bits, now.address], [{ es: 'Las prácticas de T18B: quién iba al aula cada día', en: "T18B's practice classes: who went to the classroom each day" }[language], { es: ['1 turno T', '1 división B', '11 del 16 al 20'], en: ['1 shift T', '1 division B', '11 16 to 20'] }[language], '/c/1111'], `${language}: the classroom and the bits of T18B`);
    assert.ok(now.lead.includes({ es: 'Está resaltado lo que le toca a T18B', en: 'What belongs to T18B is highlighted' }[language]), `${language}: the lead of the grid`);
    assert.equal(await evaluate(`document.body.textContent.includes('M7A')`), false, `${language}: no text says M7A any more`);
    assert.equal(await evaluate(`(() => { const looks = (letter, place) => new Set([...document.querySelectorAll('.ci-seat.' + place + '.is-' + letter + ' b')].map((node) => getComputedStyle(node).color + getComputedStyle(node).backgroundColor)); return ['in', 'out'].every((place) => looks('A', place).size === 1 && looks('B', place).size === 1 && [...looks('A', place)][0] !== [...looks('B', place)][0]); })()`), true, `${language}: B stands out from A`);
    // Step 12: the lines highlighted, two under each weekday, in the bands of the shift.
    assert.deepEqual(now.marked, [Array(5).fill(''), Array(5).fill(''), ['EPA 11–20', 'EPA 16–20', 'MAT0 11–20', 'EPA 11–20', 'EPA 16–20'], ['COC 11–20', 'MAT0 16–20', 'COC 11–20', 'MAT0 11–20', 'MAT0 16–20']], `${language}: the ten lines of T18B`);
    for (const group of ['M7A', 'M7B']) {
      await write(group);
      assert.deepEqual((await courseNow()).marked, [['EPA 6–10', 'COC 1–10', 'COC 1–10', 'EPA 6–10', 'MAT0 1–10'], ['MAT0 6–10', 'MAT0 1–10', 'EPA 1–10', 'MAT0 6–10', 'EPA 1–10'], Array(5).fill(''), Array(5).fill('')], `${language}: the ten lines of ${group}`);
    }

    // Step 9: on a phone Enter closes the keyboard and brings the month under the top bar, and Tab goes on to the button.
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    try {
      for (const reduced of [false, true]) for (const [size, phone] of [['390x844', true], ['959x900', true], ['960x900', false], ['1440x900', false]]) {
        await reduceMotion(reduced);
        await openCourse(language, { size });
        const at = `${size} ${language}${reduced ? ', reduced motion' : ''}`;
        const { left, top, height } = await rectOf(groupField);
        await tap(left + 60, top + height / 2);
        assert.deepEqual(await evaluate(`(() => { const field = document.querySelector('${groupField}'); return [document.activeElement === field, field.value.slice(field.selectionStart, field.selectionEnd), field.getAttribute('enterkeyhint')]; })()`), [true, 'M7A', 'go'], `${at}: a tap selects what the field holds`);
        const place = () => evaluate(`(() => { const title = document.querySelector('#mes-title').getBoundingClientRect(); return [document.activeElement === document.querySelector('${groupField}'), Math.round(title.top - document.querySelector('.topbar').getBoundingClientRect().bottom), scrollY]; })()`);
        for (const [typed, group] of [['T18B', 'T18B'], ['', 'T18B'], ['M20B', 'M20B']]) {
          await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
          await write(typed);
          const [, before] = await place();
          assert.equal((await place())[2], 0, `${at}: typing scrolls nothing`);
          await press('Enter');
          if (!reduced) await sleep(400);
          const [held, now] = await place();
          assert.deepEqual([held, phone ? now >= 0 && now <= 8 : now === before], [!phone, true], `${at}: Enter with "${typed}" leaves the title ${now}px under the bar, from ${before}px`);
          await inGroup(group, language, `${at}: "${typed}" and Enter`);
          if (!phone) continue;
          await press('Tab');
          assert.equal(await page.focused(), 'swap', `${at}: Tab goes on to the button`);
        }
        await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
        await write('M9X');
        await press('Enter');
        await sleep(100);
        assert.deepEqual([(await place())[0], (await place())[2]], [true, 0], `${at}: with M9X the field keeps the focus and nothing scrolls`);
        await evaluate('document.activeElement.blur()');
        assert.equal((await place())[2], 0, `${at}: leaving the field scrolls nothing`);
      }
    } finally {
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await reduceMotion(false);
    }

    // Step 16: the days that change arrive one after the other, and only them; none on arrival, on a switch or with reduced motion.
    const arriving = () => evaluate(`document.getAnimations().filter((animation) => animation.animationName === 'ci-arrive').map((animation) => [animation.effect.target.closest('td').querySelector('.ci-date').textContent, animation.effect.getTiming().delay])`);
    await openCourse(language);
    assert.deepEqual(await arriving(), [], `${language}: nothing moves on arrival`);
    for (const [group, days] of [['M8A', 0], ['M8B', 13], ['T8B', 24]]) {
      await write(group);
      const found = await arriving();
      assert.equal(found.length, days, `${language}: ${group}, the days that change`);
      assert.ok(found.every(([, delay], at) => !at || delay > found[at - 1][1]), `${language}: ${group}, one after the other`);
    }
    await sleep(900);
    await clickOn('[data-role="language-toggle"]');
    assert.deepEqual(await arriving(), [], `${language}: nothing moves on a change of language`);
    await reduceMotion(true);
    await write('M12A');
    assert.deepEqual(await arriving(), [], `${language}: nothing moves with reduced motion`);
    await reduceMotion(false);
  }
}, { seconds: 60 });

// Steps 14 and 15: what a group may not move, in pixels from the top of the page, and what may not be covered or cut.
const COURSE_STILL = `(() => { const found = new Set(); const field = document.querySelector('${groupField}'); let first;
  const at = (selector) => { const { left, top } = document.querySelector(selector).getBoundingClientRect(); return [left, top + scrollY].map(Math.round).join(); };
  const seen = (node) => { const range = document.createRange(); range.selectNodeContents(node); return [...range.getClientRects()].filter((box) => box.width > 1); };
  const judge = () => { field.dispatchEvent(new Event('input', { bubbles: true })); field.dispatchEvent(new Event('blur')); };
  const look = (what) => { const now = { field: at('${groupField}'), line: at('[data-role="hint"]'), button: at('[data-role="swap"]'), month: at('.ci-sheet'), table: at('.ci-month'), tall: Math.round(document.querySelector('.ci-sheet').getBoundingClientRect().height) }; first ??= now;
    for (const part in now) if (now[part] !== first[part]) found.add(what + ' moves the ' + part + ' from ' + first[part] + ' to ' + now[part]); };
  for (const name of ${JSON.stringify(ONE_OF_EACH)}) { field.value = name; judge(); look(name);
    for (const lesson of document.querySelectorAll('.ci-month .ci-class')) { const box = lesson.getBoundingClientRect(); const icon = lesson.querySelector('svg').getBoundingClientRect(); const walker = document.createTreeWalker(lesson, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) { const text = walker.currentNode; if (!text.textContent.trim() || text.parentElement.closest('.sr-only') || getComputedStyle(text.parentElement).clipPath !== 'none') continue;
        for (const line of seen(text)) { if (line.right > icon.left && line.left < icon.right && line.bottom > icon.top && line.top < icon.bottom) found.add(name + ': an icon over ' + text.textContent.trim()); if (line.right > box.right || line.left < box.left) found.add(name + ': ' + text.textContent.trim() + ' runs out of its class'); } }
      const day = lesson.closest('td').getBoundingClientRect(); if (box.right > day.right || box.bottom > day.bottom + 1 || icon.right > box.right) found.add(name + ': a class runs out of its day'); } }
  document.querySelector('[data-role="swap"]').click(); look('the button'); field.value = 'M9X'; judge(); look('M9X');
  for (const head of document.querySelectorAll('.ci-month thead th, .ci-grid thead th')) if (seen(head)[0].right > head.getBoundingClientRect().right) found.add(head.textContent + ' is cut');
  field.value = 'M7A'; judge(); return [...found]; })()`;
for (const language of ['es', 'en']) for (const [from, to] of [[360, 480], [960, 1110], [1111, 1250]]) {
  flow(`Flow 40 — Curso Inicial project page: nothing moves and nothing is covered, ${language}, ${from} to ${to}`, async () => {
    await reduceMotion(true);
    await openCourse(language);
    const widths = Array.from({ length: to - from + 1 }, (_, at) => from + at);
    const sizes = [...widths.map((width) => `${width}x800`), ...(from === 360 ? COURSE_SIZES : [])];
    for (const size of sizes) {
      await viewport(size);
      assert.deepEqual((await evaluate(COURSE_STILL)).filter((what) => widthOf(size) >= 360 || !what.includes(' moves ')), [], `${size} ${language}`);
    }
    await reduceMotion(false);
  }, { seconds: 60 });
}

flow('Flow 40 — Curso Inicial project page: every way back, keyboard, screen readers, contrast and no scripts', async () => {
  for (const language of ['es', 'en']) {
    const other = language === 'es' ? 'en' : 'es';
    const tell = (text) => classIn(language, text);
    // Steps 17 and 18: nothing is kept or sent, every way back opens the page as on arrival, and the toggle keeps the group.
    await openCourse(language);
    const kept = () => evaluate(`JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.length])`);
    await evaluate(`document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; })`);
    await settle();
    const [stored, asked] = [await kept(), requests.length];
    for (const group of ['T18B', 'M12A', 'M9X']) { await write(group); await press('Enter'); }
    await clickOn('[data-role="swap"]');
    assert.deepEqual([await kept(), requests.slice(asked)], [stored, []], `${language}: nothing stored, nothing sent`);
    const back = (leave, ways = ['back']) => async () => {
      await evaluate(`addEventListener('pageshow', ({ persisted }) => { window.__restored = persisted; })`);
      await leave();
      assert.notEqual(await evaluate(PATH_NAME), `/${CURSO}`, `${language}: it leaves the page`);
      for (const way of ways) {
        await evaluate(`history.${way}()`);
        await until(async () => ((await evaluate(PATH_NAME).catch(() => '')) === `/${CURSO}`) === (way === 'back'), `${language}: ${way}`);
        await settle();
        await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the transition ${way} ends`);
      }
      assert.equal(await evaluate('window.__restored'), true, `${language}: Back brings the page whole from the browser's cache`);
    };
    const away = async () => { const loaded = once('Page.loadEventFired'); await evaluate(`location.href = '/${language}/menu/'`); await loaded; await settle(); };
    const portfolio = () => follow('.topbar .back');
    for (const wrong of [false, true]) for (const [way, go] of [['a reload', reload], ['the portfolio', back(portfolio)], ['another address', back(away)], ['Back, Forward and Back', back(away, ['back', 'forward', 'back'])]]) {
      await write('T18B');
      if (wrong) { await write('M9X'); await press('Enter'); }
      await go();
      const what = `${language}: as on arrival after ${way}${wrong ? ', with M9X in the field' : ''}`;
      const now = await inGroup('M7A', language, what);
      assert.deepEqual([now.address, now.gold.length, now.caption.includes('M7A'), now.announced], ['/c/0001', 10, true, ''], what);
      await write('M20B');
      await inGroup('M20B', language, `${what}, and it answers`);
    }
    for (const wrong of [false, true]) {
      await write('T18B');
      if (wrong) { await write('M9X'); await press('Enter'); }
      for (const reads of [other, language]) {
        await clickOn('[data-role="language-toggle"]');
        assert.equal((await inGroup('T18B', reads, `${language}: the toggle to ${reads} keeps T18B${wrong ? ' and drops M9X' : ''}`)).announced, '');
      }
    }

    // Step 19: what is announced, once each and politely.
    await openCourse(language);
    assert.deepEqual(await saidNow(), [], `${language}: nothing is announced on arrival`);
    for (const [typed, done, said] of [['T18B', null, [groupSaid('T18B', language)[0]]], ['T18B', 'Enter', []], ['M9X', 'Enter', [wrongName('M9X', language)]], ['', 'Enter', [groupSaid('T18B', language)[0]]], ['M9X', 'Enter', [wrongName('M9X', language)]], ['T18B', null, [groupSaid('T18B', language)[0]]]]) {
      await write(typed);
      if (done) await press(done);
      assert.deepEqual(await saidNow(), said, `${language}: "${typed}"${done ? ` and ${done}` : ''}`);
    }
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"], output')].map((node) => [node.dataset.role, node.getAttribute('aria-live') ?? node.getAttribute('role')])`), [['announced', 'status']], `${language}: one live region, polite`);

    // Step 20: what a screen reader finds, on a phone.
    await openCourse(language, { size: '390x844' });
    const exposed = async () => (await send('Accessibility.getFullAXTree')).nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: plain(String(node.name?.value ?? '')).trim(), description: plain(String(node.description?.value ?? '')).trim(), ...Object.fromEntries((node.properties ?? []).map(({ name, value }) => [name, value.value])) }));
    let nodes = await exposed();
    const read = (role) => nodes.filter((node) => node.role === role).map(({ name }) => name);
    const headings = (level) => nodes.filter((node) => node.role === 'heading' && node.level === level).map(({ name }) => name);
    // Chromium gives a title as it is drawn, in capitals.
    assert.deepEqual([read('main').length, headings(1), headings(2)], [1, [COURSE.title[language]], [groupSaid('M7A', language)[0], ...[COURSE.room, COURSE.grid, COURSE.code, COURSE.original, COURSE.contact].map(({ title }) => title[language])]].map((part) => (Array.isArray(part) ? part.map((title) => title.toUpperCase()) : part)), `${language}: one main and the headings`);
    assert.deepEqual(read('image'), [panel('curso-inicial').seal.alt[language], COURSE.capture.alt[language]], `${language}: the seal and the capture are described, and no other`);
    const box = () => nodes.filter(({ role }) => role === 'textbox').map(({ name, description, invalid }) => [name, description, invalid]);
    assert.deepEqual(box(), [[ASKED.label[language], ASKED.hint[language], 'false']], `${language}: the field`);
    assert.deepEqual(read('table'), [groupSaid('M7A', language)[0].toUpperCase(), COURSE.grid.caption[language]], `${language}: the two tables`);
    assert.deepEqual(read('columnheader').slice(0, 5), COURSE.weekdays.map((weekday) => weekday[language]), `${language}: the weekdays head the month`);
    const heard = await readInOrder();
    const together = (text) => heard.includes(tell(text));
    assert.ok(together(`COC teoría 8:00 a 10:00 ${ON_WEBEX}`) && together(`COC 8:30 a 10:30 ${IN_ROOM}`), `${language}: a class with both its hours and how it is given`);
    assert.ok(together({ es: 'Mié 2 En el aula: A COC Por Webex: B', en: 'Wed 2 In the classroom: A COC On Webex: B' }[language]), `${language}: who is where each day`);
    assert.ok(together(`MAT0 1–5 A ${IN_ROOM} B ${ON_WEBEX}`) && together({ es: 'COC 1–10 A se turnan cada semana B se turnan cada semana', en: 'COC 1–10 A they take turns every week B they take turns every week' }[language]), `${language}: the marks of the grid, once each`);
    // What is read in the grid: its texts in order, however the browser splits them, and no role that marks one.
    const gridRead = async () => {
      const { nodes: tree } = await send('Accessibility.getFullAXTree');
      const byId = new Map(tree.map((node) => [node.nodeId, node]));
      const inside = (node) => [node, ...(node.childIds ?? []).flatMap((id) => (byId.has(id) ? inside(byId.get(id)) : []))];
      const found = inside(tree.find((node) => node.role?.value === 'table' && node.name?.value === COURSE.grid.caption[language]));
      return [found.filter((node) => node.role?.value === 'StaticText').map((node) => String(node.name?.value ?? '')).join(' ').replace(/\s+/g, ' '), found.filter((node) => !node.ignored && node.role?.value === 'mark').length];
    };
    const [mine, marked] = [await gridRead(), (await courseNow()).marked];
    await write('T18B');
    assert.notDeepEqual((await courseNow()).marked, marked, `${language}: T18B highlights other lines`);
    assert.deepEqual(await gridRead(), mine, `${language}: the highlight of the grid is not read`);
    for (const drawn of ['.ci-modes', '.ci-key', '.ci-sides', '.ci-class svg', '.ci-modes svg']) assert.equal(await roleOf(drawn), 'ignored', `${language}: ${drawn} is not read`);
    await write('M9X');
    await press('Enter');
    nodes = await exposed();
    assert.deepEqual(box(), [[ASKED.label[language], wrongName('M9X', language), 'true']], `${language}: the field with a name that does not exist`);

    // Step 21: Tab in its order, each stop with its ring.
    await openCourse(language);
    await press('Escape');
    await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); })()`);
    const visited = [];
    for (let step = 0; step < 6; step++) {
      await press('Tab');
      visited.push(await evaluate(`(() => { const node = document.activeElement; const style = getComputedStyle(node); return [node.id || node.dataset.role || node.textContent, style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 ? style.outlineColor : 'none']; })()`));
    }
    assert.deepEqual(visited, [[COURSE.back.label[language], GOLD], ['language-toggle', GOLD], ['comision', 'rgb(255, 255, 255)'], ['swap', GOLD], ...COURSE.contact.actions.map(({ label }) => [label[language], GOLD])], `${language}: the order of Tab and the rings`);

    // Steps 22 and 23: as painted, with T18B and with M9X, and with the module held back; then it answers and nothing moves.
    await reduceMotion(true);
    const module = /\/pages\/curso-inicial\.mjs$/;
    const places = () => evaluate(`[...document.querySelectorAll('main *')].map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return [x, y + scrollY, width, height].join(); }).join('|')`);
    const off = () => evaluate(`[...document.querySelectorAll('.ci-ask :is(input, button)')].map((node) => node.disabled)`);
    const look = () => evaluate(`[...document.querySelectorAll('.ci-ask :is(input, button)')].map((node) => { const { color, backgroundColor, borderTopColor, opacity, webkitTextFillColor } = getComputedStyle(node); return [color, backgroundColor, borderTopColor, opacity, webkitTextFillColor].join(); })`);
    const unlit = async (what) => {
      const rest = await look();
      for (const selector of [groupField, '[data-role="swap"]']) {
        await pointAt(selector);
        assert.deepEqual(await evaluate(`(() => { const node = document.querySelector('${selector}'); return [node.matches(':hover'), ['default', 'auto'].includes(getComputedStyle(node).cursor)]; })()`), [true, true], `${language}: ${what}, the ordinary pointer over ${selector}`);
        assert.deepEqual(await look(), rest, `${language}: ${what}, ${selector} does not light up`);
      }
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    };
    for (const size of PAINTED_SIZES) {
      await openCourse(language, { size });
      const alive = await look();
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, on arrival`);
      for (const typed of ['T18B', 'M9X']) {
        await write(typed);
        await press('Enter');
        await evaluate('document.activeElement.blur()');
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, ${typed}`);
      }
      await network(true, '*pages/curso-inicial.mjs*');
      try {
        hold(module);
        const loaded = once('Page.loadEventFired');
        await send('Page.navigate', { url: `${ORIGIN}/${language}/${CURSO}` });
        await loaded;
        await requested(module);
        await evaluate(SETTLE);
        assert.deepEqual([await off(), await look()], [[true, true], alive], `${size} ${language}: the field and the button off, with their look, while the module is held`);
        await inGroup('M7A', language, `${size} ${language}: M7A while the module is held`);
        await unlit(`${size}, the module held`);
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the controls off`);
        const before = await places();
        await arrive(module);
        await settle();
        assert.deepEqual([await off(), before === await places()], [[false, false], true], `${size} ${language}: the module arrives, the controls answer and nothing moves`);
      } finally {
        await network(false);
      }
    }
    await reduceMotion(false);

    // Step 22: with scripts off the page reads whole, with M7A's month.
    await openCourse(language, { size: '1440x900' });
    const arrived = await look();
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    try {
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/${language}/${CURSO}` });
      await loaded;
      await sleep(400);
      const now = await inGroup('M7A', language, `${language}: scripts off`);
      assert.deepEqual([await off(), now.month.flat().filter(Boolean).length, now.days.length, now.address], [[true, true], 24, 5, '/c/0001'], `${language}: scripts off, the page whole`);
      assert.deepEqual(await look(), arrived, `${language}: scripts off, the field and the button with the look they have on arrival`);
      await unlit('scripts off');
      // The floor of the classroom is painted by a layer this reading does not see: it is read above, as painted.
      assert.deepEqual(await evaluate(contrastAudit('main :not(.ci-seat.in, .ci-seat.in *)', { hidden: true })), [], `${language}: scripts off, contrast`);
    } finally {
      await send('Emulation.setScriptExecutionDisabled', { value: false });
    }
  }
}, { seconds: 70 });

flow('Flow 41 — Cinema CEFI project page', async () => {
  const PATH = 'cinema/';
  const data = projectPage('cinema');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const HEADER = 'Cinema CEFI';
  const AMBER = 'rgb(255, 198, 92)';
  const billboard = part('billboard');

  // Steps 1 and 15: first visit in Spanish, midnight blue with its glow and amber accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.cn-advisor .stages b')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Cinema CEFI — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(5, 9, 21)', AMBER]);
  assert.ok(first.glow.includes('rgb(20, 36, 79)'), 'the blue glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's amber button in the bar under the screen, at every size, with the panel still on one screen; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#cinema', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#cinema .to-page a'); const own = link.getBoundingClientRect(); const lead = document.querySelector('#cinema .lead').getBoundingClientRect();
      return [${SEEN}(link), innerWidth >= 960 ? own.left >= lead.right : lead.bottom <= own.top, document.querySelectorAll('#cinema a').length,
        document.querySelectorAll('#cinema img').length, document.querySelectorAll('#cinema .chips').length]; })()`);
    // From 960px the bar sets the button at the right of the title and lead; narrower, it goes under the lead.
    assert.deepEqual(shown, [true, true, 1, 1, 0], `${size}: the detail button shows in the bar, the only link, the projected results the only capture`);
    await panelFits('cinema', `${size} en`);
  }
  await openIn('en', '#cinema');
  const button = await evaluate(`(() => { const link = document.querySelector('#cinema .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#cinema a').length }; })()`);
  assert.deepEqual(button, { text: panel('cinema').page.label.en, fill: AMBER, ink: 'rgb(26, 18, 5)', links: 1 });
  await follow('#cinema .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/cinema/', 'en']);
  assert.equal(await evaluate('document.title'), 'Cinema CEFI — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#cinema', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('cinema').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#cinema .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 12: every text of the data in this language, none of the other; no name, phone, endpoint, repository or Instagram post.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of shownStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|instagram|cine_cefi|\/callback|\/votacion|\/login|\/logout/i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    // Step 5: seven sections, each opening on its ticket and its heading, with no number anywhere; the contact closes the page.
    const programme = await evaluate(`[...document.querySelectorAll('.cn-programme > .part')].map((section) => { const [ticket, heading] = section.querySelectorAll('.tag, h2'); const style = getComputedStyle(ticket);
      return [ticket.textContent, heading.textContent, ticket.matches('.tag') && heading.matches('h2') && ticket.getBoundingClientRect().bottom <= heading.getBoundingClientRect().top, style.backgroundColor, style.maskImage !== 'none']; })`);
    assert.deepEqual(programme, data.sections.map((section) => [sectionName(section)[language], section.title[language], true, AMBER, true]), `${language}: the seven sections open on their tickets`);
    assert.equal(programme.length, 7);
    assert.doesNotMatch(await evaluate('document.body.textContent'), /0[1-7] ·/, `${language}: no section number`);
    assert.deepEqual(await evaluate(`[document.querySelector('main').lastElementChild.id, document.querySelectorAll('#contacto .tag').length]`), ['contacto', 0], `${language}: the contact closes the page, with no number`);
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.cn-bar .kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      screen: [document.querySelectorAll('.cn-screen .screen').length, document.querySelectorAll('.cn-screen .screen img').length,
        document.querySelectorAll('.cn-screen :is(a, button)').length, document.querySelectorAll('.cn-hero :is(.android, .tv, .browser)').length],
      bezel: [getComputedStyle(document.querySelector('.cn-screen .screen')).backgroundColor, getComputedStyle(document.querySelector('.cn-screen .screen')).boxShadow.includes('rgba(255, 226, 168')],
      stage: [document.querySelector('.cn-stage').getAttribute('aria-hidden'), document.querySelectorAll('.cn-stage .cn-curtain').length, document.querySelectorAll('.cn-stage .cn-beam').length],
      board: [document.querySelector('.cn-marquee').tagName, getComputedStyle(document.querySelector('.cn-marquee')).backgroundImage.includes('radial-gradient')],
      figures: [...document.querySelectorAll('.cn-marquee > li')].map((line) => { const number = line.querySelector('b'); const style = getComputedStyle(line);
        return [number.textContent, line.textContent, line.firstChild === number, getComputedStyle(number).color, style.color, style.backgroundColor, style.textTransform, parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth) + parseFloat(style.borderBottomWidth)]; }),
      films: [document.querySelectorAll('.cn-advisor .browser img').length, document.querySelector('.cn-advisor .browser .addr').textContent, document.querySelectorAll('.cn-advisor :is(.android, .tv, .avatar, .screen)').length],
      steps: document.querySelectorAll('.cn-advisor ol.stages > li').length,
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: document.querySelectorAll('.stages code').length,
      cards: [...document.querySelectorAll('.cn-tickets > li')].map((node) => [node.querySelector('h3').textContent, getComputedStyle(node).borderStyle]),
      pass: [...document.querySelectorAll('.cn-strip > li h3')].map((node) => node.textContent), sprockets: getComputedStyle(document.querySelector('.cn-strip')).backgroundImage.includes('radial-gradient'),
      views: [...document.querySelectorAll('.cn-app .views > li')].map((item) => [item.querySelector('h3').textContent, item.querySelector('.browser .addr')?.textContent, item.querySelectorAll('img').length, item.querySelectorAll('a, button').length]),
      posters: [...document.querySelectorAll('.cn-posters > li')].map((item) => [item.querySelector('figcaption b').textContent, item.querySelector('figcaption span').textContent, item.querySelector('img').alt,
        Number(getComputedStyle(item.querySelector('figcaption b')).fontWeight) >= 600, getComputedStyle(item.querySelector('img')).boxShadow.includes('rgba(255, 226, 168'), item.querySelectorAll('a, button').length]),
      call: [document.querySelector('.cn-call figcaption').textContent, document.querySelector('.cn-call img').alt, document.querySelectorAll('.cn-call :is(a, button)').length],
      chips: [...document.querySelectorAll('.cn-stack .chips li')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.title, [data.title[language], 'CEFI', AMBER], `${language}: the title with its amber "CEFI"`);
    assert.deepEqual([content.screen, content.bezel], [[1, 1, 0, 0], ['rgb(0, 0, 0)', true]], `${language}: the results alone on their black bezel with its glow, no window, not a control`);
    assert.deepEqual(content.stage, ['true', 2, 1], `${language}: two curtains and the beam, hidden`);
    // Step 4: one board of bulbs, the figures as its lines.
    assert.deepEqual(content.board, ['UL', true], `${language}: one letter board framed in bulbs`);
    assert.deepEqual(content.figures, data.figures.map((figure) => [figure.value[language], `${figure.value[language]} ${figure.label[language]}`, true, 'rgb(179, 38, 30)', 'rgb(21, 17, 10)', 'rgb(247, 241, 227)', 'uppercase', 0]),
      `${language}: each figure a line of dark capitals, its number in red first`);
    assert.deepEqual(content.figures.map(([number]) => number), ['3', '1', '3', '1']);
    assert.deepEqual([content.films, content.steps], [[1, HEADER, 0], 4], `${language}: four steps and the films capture in its window, untranslated header, no other frame`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.equal(content.mono, 0, `${language}: no monospace in the steps`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => [card.title[language], 'dashed']), `${language}: the four rules as tickets`);
    assert.deepEqual([content.pass, content.sprockets], [part('safety').cuts.map((cut) => cut.title[language]), true], `${language}: the four frames of the film strip`);
    assert.deepEqual(content.views, part('app').screens.map((screen) => [screen.title[language], HEADER, 1, 0]), `${language}: the two screens of section 05 in windows headed "Cinema CEFI", still`);
    // Step 10: the billboard, its three posters and the card that sent students to the vote.
    assert.deepEqual(content.posters, billboard.posters.map((poster) => [poster.caption[language], poster.when[language], poster.alt[language], true, true, 0]), `${language}: the three lit posters, still`);
    assert.deepEqual(content.posters.map(([film]) => film), ['Dragon Ball Super: Broly', 'The Animatrix', 'Moonfall']);
    assert.deepEqual(content.call, [billboard.call.caption[language], billboard.call.alt[language], 0], `${language}: the card, still`);
    assert.deepEqual(content.chips, ['Python', 'Flask', 'Jinja', 'SQLite', 'Google OAuth', 'Trello', 'Bootstrap']);
    assert.deepEqual(content.anchors, ['../#cinema', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#cinema'], `${language}: five links, all in this tab`);

    // Steps 3, 4, 6 to 10, 13 and 14: the layout by width, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const wide = width >= 960;
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const beside = (left, right) => box(left).right <= box(right).left && box(left).bottom > box(right).top;
        const under = (above, below) => box(below).top >= box(above).bottom;
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        const [left, right] = [...document.querySelectorAll('.cn-curtain')].map((node) => node.getBoundingClientRect()), beam = box('.cn-beam'), screen = box('.cn-screen .screen'), call = box('.cn-call img');
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          stage: [Math.abs(left.left) <= 1, Math.abs(right.right - innerWidth) <= 1, left.right < right.left, beam.top <= screen.top && beam.bottom > screen.top],
          screenWidth: screen.width, screenOnTop: under('.cn-screen', '.cn-bar'), buttons: [beside('.cn-bar > div', '.cn-bar .actions'), under('.cn-bar > div', '.cn-bar .actions')],
          board: under('.cn-hero', '.cn-marquee'), figures: inFirstRow('.cn-marquee > li'),
          films: [beside('.cn-advisor .stages', '.cn-advisor .browser'), under('.cn-advisor .stages', '.cn-advisor .browser')],
          tickets: inFirstRow('.cn-tickets > li'), strip: inFirstRow('.cn-strip > li'), views: inFirstRow('.cn-app .views > li'), posters: inFirstRow('.cn-posters > li'),
          call: [beside('.cn-posters', '.cn-call'), under('.cn-posters', '.cn-call')], square: Math.abs(call.width - call.height) < 1 };
      })()`);
      assert.deepEqual([m.wide, m.past], [0, []], `${at}: no sideways scroll, nothing past the sides`);
      assert.deepEqual(m.stage, [true, true, true, true], `${at}: a curtain at each side of the window, the beam over the screen`);
      assert.ok(m.screenWidth <= 900.5, `${at}: the screen is ${m.screenWidth}px wide`);
      assert.deepEqual([m.screenOnTop, m.buttons], [true, [wide, !wide]], `${at}: the screen on top, the buttons ${wide ? 'at the right of' : 'under'} the copy`);
      assert.deepEqual([m.board, m.figures], [true, 1], `${at}: the letter board under the hero, one figure under the other`);
      assert.deepEqual(m.films, [wide, !wide], `${at}: the films window beside or under the steps`);
      assert.deepEqual([m.tickets, m.strip, m.views, m.posters], [width >= 720 ? 2 : 1, wide ? 4 : 1, width >= 720 ? 2 : 1, 3], `${at}: the tickets, the strip, the screens and the posters`);
      assert.deepEqual([m.call, m.square], [[wide, !wide], true], `${at}: the square card beside or under the posters`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '960x900', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Steps 3, 9 and 10: a click on any image opens nothing.
    await viewport('1440x900');
    await settle();
    for (const selector of ['.cn-screen img', '.cn-app .views img', '.cn-posters img', '.cn-call img']) {
      await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      await clickOn(selector);
      assert.deepEqual(await evaluate(`[${ADDRESS}, document.querySelectorAll('dialog[open], .viewer:not([hidden])').length]`), ['/cinema/', 0], `${language}: clicking ${selector} opens nothing`);
    }

    // Step 14: one main landmark, every image described, the windows' controls, the curtains and the beam out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), [data.capture.alt[language], part('advisor').capture.alt[language], ...part('app').screens.map((screen) => screen.alt[language]),
      ...billboard.posters.map((poster) => poster.alt[language]), billboard.call.alt[language]].sort(), `${language}: the results, the films, the two screens, the three posters and the card`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.browser .ctl')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the windows' controls are not read`);
    await viewport('1440x900');
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 6; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(6).keys()], `${language}: Tab reaches every control`);
  }

  // Steps 3 and 12: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.cn-bar .actions a:first-child', '#contacto', '#contacto h2'], ['.cn-bar .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[${PATH_NAME}, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/cinema/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#cinema');
});

// ---------- Flow 42: Pyzza!'s page, the bill cut from the pizza and the menu a price moves ----------

const PYZZA = 'pyzza/';
// Flow 42's "every size": those of Flow 7, the edges of the layout and the windows too short for what stays in view.
const PIZZA_SIZES = [...new Set([...ALL_SIZES, '375x667', '412x915', '440x900', '470x900', '640x360', '959x900', '960x900', '960x540', '1050x800'])];
const [APP_BAR, SAUCE, CHEESE, SLIP] = ['rgb(33, 37, 41)', 'rgb(143, 32, 25)', 'rgb(244, 183, 63)', 'rgb(255, 255, 255)'];
const { prices: PRICED } = projectPage('pyzza');
const saysOf = (language, moved) => (moved === 0 ? PRICED.says.same : moved === 1 ? PRICED.says.one : moved === 11 ? PRICED.says.all : PRICED.says.many)[language].replace('{n}', moved);
const supplyRadio = (id) => `[name="supply"][value="${id}"]`;
const priceSlider = '[data-role="price"]';
// The menu part as it is seen: what is in the accent is told by its colour, and what shows by its box.
const menuNow = () => evaluate(`(() => { const all = (selector) => [...document.querySelectorAll('#precios ' + selector)]; const texts = (selector) => all(selector).map((node) => node.textContent);
  const { min, value, max } = all('${priceSlider}')[0]; const picked = all('[name="supply"]').filter((radio) => radio.checked);
  return { picked: picked.map((radio) => radio.value).join(), supplies: texts('.pz-supplies label').join(' '), now: texts('.pz-now').join(), slider: [min, value, max].map(Number), says: texts('.pz-says').join(),
    costs: texts('.pz-costs dl div').join(' '), menu: texts('.pz-price b').join(' '), was: all('.pz-price small').filter(${SEEN}).map((node) => node.closest('li').querySelector('h4').textContent + ' ' + node.textContent),
    accent: all('[data-supply], [data-cost], .pz-price b').filter((node) => getComputedStyle(node).color === '${CHEESE}').map((node) => node.dataset.supply ?? node.dataset.cost ?? node.closest('li').dataset.dish), reset: all('[data-role="reset"]').some(${SEEN}) }; })()`);
const menuOnArrival = (language) => ({
  picked: 'flour',
  supplies: { es: 'Harina$45 Papa$48 Tomate$98 Limón$150 Levadura nutricional$385 Aceite de oliva$290', en: 'Flour$45 Potato$48 Tomato$98 Lemon$150 Nutritional yeast$385 Olive oil$290' }[language],
  now: { es: '$45 Harina, el kilo', en: '$45 Flour, a kilo' }[language],
  slider: [23, 45, 135],
  says: { es: 'Estos son los precios de 2021, en pesos.', en: 'These are the 2021 prices, in Argentine pesos.' }[language],
  costs: { es: 'Prepizza$21,40 Queso de papa$41,66 Una Margarita$166,82', en: 'Pizza base$21.40 Potato cheese$41.66 One Margarita$166.82' }[language],
  menu: '$500 $550 $550 $550 $550 $600 $600 $600 $600 $600 $650',
  was: [], accent: [], reset: false
});
// Picks an ingredient and takes its slider to a price, a whole move.
const priceAt = (id, value) => evaluate(`(() => { const radio = document.querySelector('${supplyRadio(id)}'); if (!radio.checked) radio.click(); const slider = document.querySelector('${priceSlider}');
  slider.value = ${typeof value === 'number' ? value : `slider.${value}`}; for (const type of ['input', 'change']) slider.dispatchEvent(new Event(type, { bubbles: true })); })()`);
const sixAt = async (end) => { for (const { id } of PRICED.supplies) await priceAt(id, end); };
const pressReset = () => evaluate(`document.querySelector('[data-role="reset"]').click()`);
const openMenu = async (language, options = {}) => projectPageAt(PYZZA)(language, { scripts: [ANNOUNCED], ...options });
// Opened with reduced motion, so that a focus or a jump stands where it ends.
const openPageStill = async (language, options) => { await reduceMotion(true); await projectPageAt(PYZZA)(language, options); };
const pointAt = async (selector) => {
  const [x, y] = await evaluate(`(() => { const node = document.querySelector(${JSON.stringify(selector)}); const { left, top, width, height } = node.getBoundingClientRect(); return [left + width / 2, top + height / 2]; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
};

flow('Flow 42 — Pyzza! project page', async () => {
  const data = projectPage('pyzza');
  const { served, bill, made, contact } = data;
  const openPage = projectPageAt(PYZZA);
  const later = [PRICED.supplies[4].pack, PRICED.supplies[5].pack, PRICED.says.same, PRICED.says.one, PRICED.says.many, PRICED.says.all].map(({ es }) => es);

  // Step 1: a first visit, in Spanish and dark, on the app's bar; nothing from outside the site.
  await open({ fresh: true, path: PYZZA });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, bar: [...document.querySelector('.topbar').children].map((node) => node.textContent.trim()) })`);
  assert.deepEqual(first, { lang: 'es', title: 'Pyzza! — reimon.dev', icon: '/assets/icon.svg', bar: [data.back.label.es, 'EN'] });
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);
  assert.equal(await evaluate(`Math.round(document.querySelector('.topbar').getBoundingClientRect().top)`), 0, 'the top bar is always in view');

  // Step 2: the panel's light blue button under its lead, at every size, the panel's only link; the panel still fits one screen;
  // it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#pyzza', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#pyzza .to-page a'); const own = link.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#pyzza .lead').getBoundingClientRect().bottom <= own.top, document.querySelectorAll('#pyzza a').length,
        [...document.querySelectorAll('#pyzza img')].filter(${SEEN}).length, document.querySelectorAll('#pyzza .browser img').length]; })()`);
    assert.deepEqual(shown, [true, true, 1, 1, 1], `${size}: the detail button shows under the lead, the only link, the costing window the only capture`);
    await panelFits('pyzza', `${size} en`);
  }
  await openIn('en', '#pyzza');
  const button = await evaluate(`(() => { const link = document.querySelector('#pyzza .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#pyzza a').length }; })()`);
  assert.deepEqual(button, { text: panel('pyzza').page.label.en, fill: 'rgb(139, 188, 232)', ink: 'rgb(15, 26, 36)', links: 1 });
  await follow('#pyzza .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], [`/${PYZZA}`, 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  const switched = (await evaluate(`[document.title, document.querySelector('#page').textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
  assert.deepEqual(pageStrings(data).filter((pair) => !later.includes(pair.es) && !switched.includes(pair.es) && pair !== data.description).map(({ es }) => es), [], 'the toggle switches every string');
  assert.deepEqual(pageStrings(data).filter(({ es, en }) => en.length > 20 && en !== es && switched.includes(en)).map(({ en }) => en), [], 'the toggle leaves no English string');
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#pyzza', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('pyzza').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    const say = (text) => text[language];
    // Every text of the data in this language but the six of a moved price or another ingredient, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.querySelector('#page').textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      if (later.includes(pair.es)) { assert.ok(!body.includes(say(pair)), `${language}: "${say(pair)}" waits for a price to move`); continue; }
      assert.ok(body.includes(say(pair)), `${language}: shows "${say(pair)}"`);
      if (pair[other].length > 20 && pair[other] !== say(pair)) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|reimonlp|imgur|\/admin|\/login|\/logout|\/recetas/i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);

    // Step 1: the grounds, from side to side, and the typeface, the site's own files.
    assert.deepEqual(await evaluate(`['body', '.topbar', '#precios', '.pz-slip', '.pz-totals', '#contacto'].map((part) => getComputedStyle(document.querySelector(part)).backgroundColor)`), [APP_BAR, APP_BAR, SAUCE, SLIP, CHEESE, CHEESE], `${language}: the grounds`);
    assert.deepEqual(await systemGlyphs('(node.textContent.match(/[←→↗↓]/g) ?? []).length'), [], `${language}: no text falls back to another typeface`);
    assert.deepEqual(await evaluate(`(() => { const family = (node) => getComputedStyle(node).fontFamily.split(',')[0].replaceAll('"', '');
      const texts = [...document.querySelectorAll('body *:not(script, style)')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()));
      return { others: texts.filter((node) => !node.closest('.lang-code, h1, .browser .bar') && family(node) !== 'Archivo').map((node) => node.textContent.slice(0, 30) + ': ' + family(node)),
        own: texts.filter((node) => node.closest('.lang-code, h1, .browser .bar') && family(node) === 'Archivo').length, code: family(document.querySelector('.lang-code')), mark: family(document.querySelector('h1')) }; })()`),
      { others: [], own: 0, code: 'JetBrains Mono', mark: 'Inter' }, `${language}: everything in Archivo but the wordmark, the language code and the headers of the windows`);
    for (const [selector, face] of [['.pitch', /^Archivo/], ['#cuenta h2', /^Archivo/], ['.topbar .back', /^Archivo/], ['.pz-now b', /^Archivo/], ['.lang-code', /^JetBrainsMono/], ['h1 .zza', /^Inter/]]) {
      const drawn = (await facesDrawn(selector)).filter(([, served]) => served);
      assert.ok(drawn.length && drawn.every(([name]) => face.test(name)), `${language}: ${selector} is drawn with ${JSON.stringify(drawn)}`);
    }

    // Steps 3, 5, 6, 7, 20 and 21: what each part holds, in order.
    const content = await evaluate(`(() => { const text = (selector) => [...document.querySelectorAll(selector)].map((node) => node.textContent); const style = (selector) => getComputedStyle(document.querySelector(selector)); const size = (node) => parseFloat(getComputedStyle(node).fontSize);
      return { copy: [...document.querySelector('.pz-copy').children].map((node) => node.classList[0] ?? node.localName), label: [document.querySelector('.kicker').textContent, style('.kicker').color, style('.kicker .chapter').color, style('.kicker').textTransform],
        title: [document.querySelector('h1').textContent, style('h1 .py').color, style('h1 .zza').color, document.querySelectorAll('h1 svg.slice').length], buttons: [...document.querySelectorAll('.pz-copy .actions a')].map((link) => [link.textContent, link.getAttribute('href'), getComputedStyle(link).backgroundColor]),
        card: [...document.querySelector('.pz-served .pz-card').childNodes].map((node) => node.textContent), parts: [...document.querySelectorAll('main > section')].slice(1).map((part) => [part.id, part.querySelector('h2').textContent]),
        gone: document.querySelectorAll('main :is(.tag, .figures, .callout, .chips, .ticket, .cards, .stages, .bdd-mark)').length, lead: text('#cuenta .pz-lead')[0],
        lines: [...document.querySelectorAll('.pz-slip dl:first-child > div')].map((row) => [...row.children].map((node) => node.textContent)), totals: [...document.querySelectorAll('.pz-totals > div')].map((row) => [...row.children].map((node) => node.textContent.replace(/\\s+/g, ' ').trim())),
        largest: (() => { const [last, ...rest] = [...document.querySelectorAll('.pz-slip :is(dt, dd, small)')].map((node) => [node.textContent, size(node)]).sort((a, b) => b[1] - a[1]); return [last[0], last[1] > rest[0][1]]; })(),
        portions: [...document.querySelectorAll('.pz-cut svg [data-portion]')].map((node) => node.dataset.portion), cards: [...document.querySelectorAll('.pz-cut .pz-card')].map((node) => [...node.childNodes].map((child) => child.textContent)),
        made: text('#app .pz-lead'), with: text('.pz-with'), windows: [...document.querySelectorAll('#app .browser')].map((frame) => [frame.querySelector('.addr').textContent, frame.querySelector('img').alt]), top: getComputedStyle(document.querySelectorAll('#app .browser img')[1]).objectPosition,
        broken: [...document.images].filter((image) => !image.naturalWidth).length, buttonsInMain: [...document.querySelectorAll('main button')].map((node) => node.dataset.role),
        anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)) }; })()`);
    assert.deepEqual([content.copy, content.label], [['kicker', 'wordmark', 'pitch', 'actions'], [say(data.eyebrow ?? panel('pyzza').eyebrow), 'rgb(201, 204, 206)', CHEESE, 'none']], `${language}: the copy in order, the label as written with its chapter in yellow`);
    assert.deepEqual(content.title, ['Pyzza!', 'rgb(55, 118, 171)', 'rgb(108, 117, 125)', 1], `${language}: the title is the wordmark, in its two colours, with the slice`);
    assert.deepEqual(content.buttons, [[say(data.actions[0].label), '#contacto', CHEESE], [say(data.actions[1].label), '#cuenta', NO_FILL]], `${language}: the first button filled, the second outlined`);
    assert.deepEqual(content.card, [served.name, served.price, served.when].map(say), `${language}: the card of the pizza`);
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.pz-served img')).borderTopLeftRadius`), '50%', `${language}: the pizza of the hero is drawn round`);
    assert.deepEqual(content.parts, [bill, PRICED, made, contact].map((part) => [part.id, say(part.title)]), `${language}: the parts in order`);
    assert.deepEqual([content.gone, content.broken, content.lead], [0, 0, say(bill.lead)], `${language}: nothing of the shared skeleton, and every image loads`);
    const amounts = ['41,66', '41,26', '23,00', '21,40', '17,50', '11,78', '5,80', '2,96', '1,06', '0,40'].map((amount) => `$${language === 'es' ? amount : amount.replace(',', '.')}`);
    assert.deepEqual(content.lines, bill.portions.map((portion, at) => [say(portion.name), amounts[at], ...(portion.note ? [say(portion.note)] : [])]), `${language}: the ten lines of the bill`);
    assert.deepEqual(bill.portions.flatMap(({ note }, at) => (note ? [at + 1] : [])), [1, 2, 4, 9], 'a rule of the app under four of them');
    const decimals = (amount) => (language === 'es' ? amount : amount.replace(',', '.'));
    assert.deepEqual(content.totals, [[say(bill.totals[0].label), decimals('$166,82')], [say(bill.totals[1].label), decimals('$500,46')], [`${say(bill.totals[2].label)} ${say(bill.totals[2].note)}`, '$500']], `${language}: the three totals`);
    assert.deepEqual(content.largest, ['$500', true], `${language}: the price of the menu is the largest of the bill`);
    assert.deepEqual(content.portions, bill.portions.map(({ id }) => id), `${language}: ten portions in the order of the bill`);
    assert.deepEqual(content.cards, bill.portions.slice(0, 6).map((portion, at) => [say(portion.tag), amounts[at]]), `${language}: a card on the six widest`);
    assert.deepEqual([content.made, content.with], [made.texts.map(say), ['Python · Flask · Jinja · MySQL · Bootstrap · JavaScript']], `${language}: how it is made`);
    assert.deepEqual([content.windows, content.top], [made.windows.map((capture) => [say(capture.caption), say(capture.alt)]), '50% 0%'], `${language}: the two windows, the list from its top`);
    assert.deepEqual([content.buttonsInMain, content.anchors], [['reset'], ['../#pyzza', '#contacto', '#cuenta', `mailto:${PROFILE.email}`, '../#pyzza']], `${language}: no capture is a button, and five links, all in this tab`);
    // Step 9: the menu part on arrival, its toppings with the olives the app's menu names.
    assert.deepEqual(await menuNow(), menuOnArrival(language), `${language}: the menu part on arrival`);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.pz-menu li')].map((dish) => [dish.querySelector('h4').textContent, dish.querySelector('p').textContent])`), PRICED.menu.map((dish) => [say(dish.name), say(dish.toppings)]), `${language}: the eleven pizzas and their toppings`);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.pz-menu li')].map((dish) => [...dish.querySelectorAll('img')].filter(${SEEN}).map((image) => image.getAttribute('src').split('/').pop()).join())`), PRICED.menu.map(({ id }) => `pyzza-carta-${id}.webp`), `${language}: each pizza with its own photo`);
    assert.deepEqual([5, 7].map((at) => say(PRICED.menu[at].toppings).endsWith([{ es: 'aceitunas negras', en: 'black olives' }, { es: 'aceitunas verdes', en: 'green olives' }][at === 5 ? 0 : 1][language])), [true, true]);

    // Steps 4, 7, 9, 20 and 22: the layout by width, on arrival.
    for (const size of PIZZA_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const wide = widthOf(size) >= 960;
      const m = await evaluate(`(() => { const of = (node) => (typeof node === 'string' ? document.querySelector(node) : node).getBoundingClientRect(); const words = (node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); };
        const beside = (left, right) => of(left).right <= of(right).left && of(left).bottom > of(right).top && of(right).bottom > of(left).top; const under = (above, below) => of(below).top >= of(above).bottom;
        const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
        const pizza = of('.pz-served img'); const card = of('.pz-served .pz-card'); const cards = [...document.querySelectorAll('.pz-cut .pz-card')]; const [costing, list] = [...document.querySelectorAll('#app .browser')].map(of);
        const copy = [...document.querySelectorAll('.pz-copy :is(.kicker, .pitch)')].map(words).concat([...document.querySelectorAll('.pz-copy :is(h1 .slice, h1 .zza, .actions a)')].map(of));
        return { wide: document.documentElement.scrollWidth - innerWidth, past: [...document.body.querySelectorAll('*')].filter((node) => { const own = of(node); return !node.closest('.pz-served, .sr-only') && !node.matches('.pz-portion, .pz-portion image') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          round: Math.abs(pizza.width - pizza.height) < .1, wider: pizza.width > innerWidth, off: pizza.right > innerWidth, beside: copy.every((box) => box.right <= pizza.left), below: copy.every((box) => box.bottom <= pizza.top), card: copy.some((box) => over(box, card)),
          clash: cards.flatMap((one) => cards.filter((other) => other !== one && [...other.childNodes].some((child) => over(words(child), of(one)))).map((other) => one.textContent + ' over ' + other.textContent)),
          stuck: cards.map((one, at) => { const portion = document.querySelectorAll('.pz-cut .pz-portion')[at]; const box = of(one); const point = new DOMPoint(box.left + box.width / 2, box.top + box.height / 2).matrixTransform(portion.getScreenCTM().inverse()); return portion.querySelector('clipPath path, path.plain').isPointInFill(point); }),
          cut: [beside('.pz-cut', '.pz-slip'), under('#cuenta .pz-lead', '.pz-cut') && under('.pz-cut', '.pz-slip')], menu: [beside('.pz-dial', '.pz-menu'), under('.pz-costs', '.pz-menu')],
          windows: [costing.right <= list.left && Math.abs(costing.height - list.height) < 4, list.top >= costing.bottom], bands: ['#precios', '#contacto'].every((band) => of(band).left <= 0 && of(band).right >= document.documentElement.clientWidth) }; })()`);
      // A portion's photo is cut by its wedge: its own box is wider than what shows, and the crust drawn over it is measured.
      assert.deepEqual([m.wide, m.past, m.bands], [0, [], true], `${at}: no sideways scroll, nothing past the sides but the pizza, the bands from side to side`);
      assert.deepEqual([m.round, m.beside, m.below, m.card], [true, wide, !wide, false], `${at}: the pizza is round, beside the copy with nothing over it or under it, and its card covers no text`);
      if (!wide) assert.deepEqual([m.wider, m.off], [true, true], `${at}: the pizza is wider than the screen and runs off its right edge`);
      assert.deepEqual(m.stuck, Array(6).fill(true), `${at}: each card is stuck on its own portion`);
      assert.deepEqual([m.clash, m.cut, m.menu, m.windows], [[], [wide, !wide], [wide, !wide], [wide, !wide]], `${at}: no card over another's words; the cut pizza, the menu and the two windows, beside or under`);
      if (size === '390x844') {
        await priceAt('flour', 109);
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, main button, .pz-supplies label, ${priceSlider}')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
        await pressReset();
      }
    }
    // Step 4: nothing of the copy over the pizza at the widths between, up to 1920px; the edges of the screens under 960px.
    for (const width of [...new Set([960, 1000, 1015, 1024, ...Array.from({ length: 33 }, (_, at) => 960 + 5 * at), ...Array.from({ length: 20 }, (_, at) => 1160 + 40 * at)])]) {
      await viewport(`${width}x900`);
      const over = await evaluate(`(() => { const { left } = document.querySelector('.pz-served img').getBoundingClientRect(); return [...document.querySelectorAll('.pz-copy :is(.kicker, .pitch)')].map((node) => { const range = document.createRange(); range.selectNodeContents(node); return [node, range.getBoundingClientRect()]; })
        .concat([...document.querySelectorAll('.pz-copy :is(h1 .slice, h1 .zza, .actions a)')].map((node) => [node, node.getBoundingClientRect()])).filter(([, box]) => box.right > left).map(([node]) => node.textContent.slice(0, 20)); })()`);
      assert.deepEqual(over, [], `${width} ${language}: nothing of the copy is over the pizza, the "!" of the wordmark included`);
    }
    for (const size of ['719x900', '720x900']) {
      await viewport(size);
      assert.ok(await evaluate(`document.querySelector('.pz-served img').getBoundingClientRect().width > innerWidth`), `${size} ${language}: the pizza is wider than the screen`);
    }
    // Step 7: beside the bill it stays in view, whole, while the bill goes by.
    for (const size of ['960x900', '1024x768', '1440x900']) {
      await viewport(size);
      for (const share of [.7, 1]) {
        await evaluate(`(() => { const { top, height } = document.querySelector('.pz-slip').getBoundingClientRect(); scrollTo({ top: scrollY + top + height * ${share} - innerHeight, behavior: 'instant' }); })()`);
        await sleep(80);
        assert.ok(await evaluate(`(() => { const { top, bottom } = document.querySelector('.pz-cut').getBoundingClientRect(); return top >= document.querySelector('.topbar').getBoundingClientRect().bottom && bottom <= innerHeight; })()`), `${size} ${language}: the cut pizza stays in view with ${share} of the bill gone by`);
      }
    }
  }

  // Step 8: one portion at a time comes out with its line underlined, from the line and from the portion, and none once the pointer leaves.
  await openPage('es');
  await viewport('1440x900');
  const pulled = () => evaluate(`(() => { const box = document.querySelector('.pz-slip'); return { out: [...document.querySelectorAll('.pz-portion')].filter((node) => { const { e, f } = new DOMMatrix(getComputedStyle(node).transform); return Math.hypot(e, f) > 20; }).map((node) => node.dataset.portion),
    lines: [...document.querySelectorAll('.pz-slip [data-portion]')].filter((row) => { const style = getComputedStyle(row.querySelector('dt')); return style.textDecorationLine === 'underline' && style.textDecorationColor === '${CHEESE}'; }).map((row) => row.dataset.portion) }; })()`);
  await evaluate(`document.querySelector('.pz-slip').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  let from = 0;
  for (const { id, amount } of bill.portions) {
    // A point of the portion near its crust, half way of what it takes of the turn, as the pizza stands still.
    const turn = 2 * Math.PI * (from + amount / 2) / 166.82;
    from += amount;
    await pointAt(`.pz-slip [data-portion="${id}"] dt`);
    await until(async () => JSON.stringify(await pulled()) === JSON.stringify({ out: [id], lines: [id] }), `the portion of ${id} comes out from its line`);
    await pointAt('.pz-totals dt');
    await until(async () => (await pulled()).out.length === 0, 'no portion is out over the totals');
    const [x, y] = await evaluate(`(() => { const { left, top, width } = document.querySelector('.pz-cut svg').getBoundingClientRect(); const at = (value) => value * width / 600; return [left + at(300 + 250 * ${Math.sin(turn)}), top + at(300 - 250 * ${Math.cos(turn)})]; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await until(async () => JSON.stringify(await pulled()) === JSON.stringify({ out: [id], lines: [id] }), `the portion of ${id} comes out as it is pointed at`);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 450 });
  await until(async () => JSON.stringify(await pulled()) === JSON.stringify({ out: [], lines: [] }), 'none is out once the pointer leaves the bill');
  // The portions come apart as the pizza comes into view; with reduced motion it is cut from the start and nothing takes time.
  const apart = () => evaluate(`(() => { const { e, f } = new DOMMatrix(getComputedStyle(document.querySelector('.pz-portion')).transform); return Math.hypot(e, f); })()`);
  const stand = async (share) => { await evaluate(`(() => { const { top, height } = document.querySelector('.pz-cut').getBoundingClientRect(); scrollTo({ top: scrollY + top - innerHeight + ${share} * height, behavior: 'instant' }); })()`); await sleep(120); return apart(); };
  await openPage('es', { size: '390x844' });
  const [whole, cutting, cut] = [await stand(.3), await stand(.9), await stand(1.4)];
  assert.ok(whole < .1 && cutting > .1 && cutting < cut && Math.abs(cut - 7) < .1, `the pizza is cut as it scrolls into view: ${whole}, ${cutting}, ${cut}`);
  // Such a browser drops what the styles ask only of one that has them: the same is done to this one.
  await openPage('es', { size: '390x844' });
  await evaluate(`(() => { const drop = (list, owner) => { for (let at = list.length - 1; at >= 0; at--) { const rule = list[at]; if (rule instanceof CSSSupportsRule && rule.conditionText.includes('animation-timeline')) owner.deleteRule(at); else if (rule.cssRules?.length) drop(rule.cssRules, rule); } }; for (const sheet of document.styleSheets) drop(sheet.cssRules, sheet); })()`);
  const without = await stand(.3);
  assert.ok(Math.abs(without - 7) < .1, `with no scroll-driven animations the pizza is cut from the start: ${without}`);
  await reduceMotion(true);
  try {
    await openPage('es');
    assert.ok(Math.abs(await stand(.3) - 7) < .1, 'with reduced motion it is cut from the start');
    await stand(1);
    await pointAt('.pz-slip [data-portion="tomate"] dt');
    assert.deepEqual(await pulled(), { out: ['tomate'], lines: ['tomate'] }, 'with reduced motion the portion is out at once');
    assert.equal(await evaluate('document.getAnimations().length'), 0, 'with reduced motion nothing is animated');
  } finally {
    await reduceMotion(false);
  }

  // Steps 3, 20 and 21: the last button leads back to the panel, the address opens the email, and a window opens nothing.
  await openPage('es');
  for (const at of [0, 1]) {
    await evaluate(`document.querySelectorAll('#app .browser')[${at}].scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await clickOn(`#app figure:nth-of-type(${at + 1}) .browser`);
    assert.deepEqual([await evaluate(ADDRESS), await count('dialog[open], .viewer:not([hidden])')], [`/${PYZZA}`, 0], `window ${at + 1} opens nothing`);
  }
  await evaluate(`document.querySelector('.cta a[href^="mailto:"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  const mail = once('Page.frameRequestedNavigation');
  await clickOn('.cta a[href^="mailto:"]');
  assert.equal((await mail).url, `mailto:${PROFILE.email}`, 'the button opens the email');
  await openPage('es');
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#pyzza');

  // Step 23: the photos of the menu are files of twice what they show, and no wider.
  await openPage('es', { size: '390x844', density: 3 });
  const photos = await evaluate(`[...document.querySelectorAll('.pz-menu img')].map((image) => [new URL(image.currentSrc || image.src).href, image.getBoundingClientRect().width])`);
  for (const [file, width] of photos) assert.deepEqual([await fileWidth(file), width], [144, 72], `${file}: its width and the width it shows at`);
}, { seconds: 20 });

flow('Flow 42 — Pyzza! project page: nothing moves under the slider', async () => {
  // Step 12: where the slider, the costs, the menu and each of its rows start, how tall the page is and how far it has scrolled,
  // after each ingredient is picked, each price is at its two ends and past a thousand, the six are at theirs, and the reset.
  const moves = () => evaluate(`(() => { const all = (selector) => [...document.querySelectorAll('#precios ' + selector)]; const [slider] = all('${priceSlider}'); const radios = all('[name="supply"]'); const watched = [slider, ...all('.pz-says, .pz-costs, .pz-costs dl div, .pz-menu, .pz-menu li'), document.querySelector('#app')];
    const words = (node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); }; const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
    const stand = () => [...watched.map((node) => (node.getBoundingClientRect().top + scrollY).toFixed(1)), document.documentElement.scrollHeight, scrollY].join(); const arrived = stand(); const found = [];
    const note = (what) => { if (stand() !== arrived) found.push(what + ' moves it'); };
    const read = (what) => { const pairs = [...all('.pz-supplies label').map((node) => [...node.querySelectorAll('span')]), [...all('.pz-now')[0].children], ...all('.pz-menu li').flatMap((dish) => ['b', 'small'].flatMap((amount) => ['h4', 'p'].map((text) => [dish.querySelector(text), dish.querySelector('.pz-price ' + amount)])))];
      for (const [one, other] of pairs) if (over(words(one), words(other))) found.push(what + ': "' + one.textContent + '" runs into "' + other.textContent + '"');
      if (document.documentElement.scrollWidth > innerWidth) found.push(what + ': sideways scroll');
      for (const node of all('.pz-now, .pz-says, .pz-price b, .pz-reset, .pz-supplies span')) { const own = words(node); if (own.right > innerWidth || own.bottom > node.getBoundingClientRect().bottom + 6) found.push(what + ': "' + node.textContent + '" is cut'); } };
    const put = (value) => { slider.value = value; for (const type of ['input', 'change']) slider.dispatchEvent(new Event(type, { bubbles: true })); };
    for (const radio of radios) { radio.click(); note('picking ' + radio.value); for (const value of [Number(slider.value) + 1, slider.min, slider.max, 1000]) { put(value); note(radio.value + ' at ' + slider.value); } read(radio.value + ' at its highest'); all('[data-role="reset"]')[0].click(); note('the reset'); }
    for (const end of ['min', 'max']) { for (const radio of radios) { radio.click(); put(slider[end]); note('the six at their ' + end); } read('the six at their ' + end); }
    all('[data-role="reset"]')[0].click(); note('the reset of the six'); radios[0].click(); note('picking the first'); return found; })()`);
  const between = (first, last) => Array.from({ length: last - first + 1 }, (_, at) => `${first + at}x${first < 960 ? 844 : 900}`);
  for (const language of ['es', 'en']) {
    await openPageStill(language);
    for (const size of [...PIZZA_SIZES, ...between(360, 480), ...between(960, 1100)]) {
      await viewport(size);
      // Going back to 2021 brings the slider into view: from here it already is.
      await evaluate(`document.querySelector('.pz-dial').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      assert.deepEqual(await moves(), [], `${size} ${language}: nothing under the slider moves, and no text is cut or runs into another`);
    }
  }

  // Step 13: what stays in view while the menu goes by, and what scrolls with the page.
  const goesBy = () => evaluate(`(() => { const of = (selector) => document.querySelector(selector).getBoundingClientRect(); const whole = (selector) => of(selector).top >= of('.topbar').bottom - 5 && of(selector).bottom <= innerHeight;
    const list = of('.pz-menu ul'); scrollTo({ top: scrollY + list.top + list.height * .5 - innerHeight / 2, behavior: 'instant' }); const slider = ['.pz-now', '${priceSlider}', '.pz-says'].map(whole); const column = ['.pz-supplies', '.pz-costs dl', '.pz-reset'].map(whole);
    scrollTo({ top: scrollY + of('#app').top - 60, behavior: 'instant' }); return { slider: slider.every(Boolean), column: column.every(Boolean), left: of('${priceSlider}').bottom <= of('.topbar').bottom }; })()`);
  await openPageStill('es');
  await priceAt('flour', 109);
  for (const [size, slider, column] of [['360x640', true, false], ['390x844', true, false], ['768x1024', true, false], ['959x900', true, false], ['390x480', true, false], ['390x479', false, false], ['844x390', false, false], ['640x360', false, false],
    ['1024x768', true, true], ['1440x900', true, true], ['1920x1080', true, true], ['960x540', false, false]]) {
    await viewport(size);
    assert.deepEqual(await goesBy(), { slider, column, left: true }, `${size}: what stays in view half way down the menu, and nothing once the part ends`);
  }

  // Step 13: with Tab and Shift+Tab through the page, neither the bar nor the slider covers any part of the control in focus.
  const covered = () => evaluate(`(() => { const node = document.activeElement; const own = (node.matches('[name="supply"]') ? node.closest('label') : node).getBoundingClientRect(); const dial = document.querySelector('.pz-dial');
    const over = (box) => Math.min(own.right, box.right) - Math.max(own.left, box.left) > .5 && Math.min(own.bottom, box.bottom) - Math.max(own.top, box.top) > .5;
    return [(node.dataset.role ?? node.name ?? '') || node.textContent, !node.closest('.topbar') && over(document.querySelector('.topbar').getBoundingClientRect()), !dial.contains(node) && over(dial.getBoundingClientRect()), own.bottom > innerHeight + .5 || own.top < 0].join(); })()`);
  const modified = async (key) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, modifiers: 8, ...KEYS[key] }); await sleep(60); };
  for (const language of ['es', 'en']) {
    await openPageStill(language);
    await priceAt('flour', 109);
    const { actions, back, contact } = projectPage('pyzza');
    const order = [back.label[language], 'language-toggle', ...actions.map(({ label }) => label[language]), 'supply', 'price', 'reset', ...contact.actions.map(({ label }) => label[language])].map((stop) => `${stop},false,false,false`);
    for (const size of PIZZA_SIZES) {
      await viewport(size);
      await press('Escape');
      await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); })()`);
      const down = []; for (const _ of order) { await press('Tab'); down.push(await covered()); }
      const up = [down.at(-1)]; for (const _ of order.slice(1)) { await modified('Tab'); up.push(await covered()); }
      assert.deepEqual([down, up.reverse()], [order, order], `${size} ${language}: no control in focus is covered, down and back up`);
      // From the slider with the menu half way: the button and the ingredients stand behind what stays in view.
      for (const top of [20, 70, 130, 190, 240]) {
        for (const [key, stop] of [['Tab', 'reset'], ['Shift', 'supply']]) {
          await evaluate(`(() => { document.querySelector('${priceSlider}').focus({ preventScroll: true }); const next = document.querySelector('${stop === 'reset' ? '[data-role="reset"]' : '.pz-supplies label'}'); scrollTo({ top: scrollY + next.getBoundingClientRect().top - ${top}, behavior: 'instant' }); })()`);
          await (key === 'Tab' ? press('Tab') : modified('Tab'));
          assert.equal(await covered(), `${stop},false,false,false`, `${size} ${language}: the ${stop} in focus from ${top}px down the window is not covered`);
        }
      }
    }
  }
  await reduceMotion(false);
}, { seconds: 165 });

flow('Flow 42 — Pyzza! project page: what a price moves and what the page forgets', async () => {
  for (const language of ['es', 'en']) {
    const amount = (value) => (language === 'es' ? value : value.replace(',', '.'));
    const nameOf = (id) => PRICED.menu.find((dish) => dish.id === id).name[language];
    const before = (id) => `${nameOf(id)} ${PRICED.before[language]} $${PRICED.menu.find((dish) => dish.id === id).price}`;
    const costsAre = (base, cheese, margarita) => PRICED.costs.map((cost, at) => cost.name[language] + amount([base, cheese, margarita][at])).join(' ');
    await openMenu(language);
    const arrival = menuOnArrival(language);
    const billOf = () => evaluate(`document.querySelector('#cuenta').textContent`);
    const bill = await billOf();
    const others = (...moved) => PRICED.menu.map(({ id }) => id).filter((id) => !moved.includes(id));

    // Step 10: one price at a time.
    const all = others();
    for (const [supply, value, costs, moved, prices] of [
      ['flour', 46, ['$21,65', '$41,66', '$167,07'], [], {}], ['tomato', 104, ['$21,40', '$41,66', '$169,35'], [], {}], ['tomato', 105, ['$21,40', '$41,66', '$169,77'], ['tomate-ajo'], { 'tomate-ajo': '$650' }],
      ['potato', 24, ['$21,40', '$38,33', '$163,49'], ['fugazza', 'brocoli'], { fugazza: '$500', brocoli: '$600' }], ['flour', 108, ['$37,15', '$41,66', '$182,57'], others('brocoli'), { margarita: '$550' }], ['flour', 109, ['$37,40', '$41,66', '$182,82'], all, { brocoli: '$700' }],
      ['lemon', 398, null, null, { escabeche: '$650' }], ['lemon', 399, null, null, { escabeche: '$700' }]
    ]) {
      await priceAt(supply, value);
      const now = await menuNow();
      const at = `${language}: ${supply} at $${value}`;
      if (costs) assert.equal(now.costs, costsAre(...costs), `${at}: the three costs`);
      if (moved) assert.deepEqual([now.was, now.says], [moved.map(before), saysOf(language, moved.length)], `${at}: only what moved says what it was, and the sentence counts it`);
      const amounts = Object.fromEntries(PRICED.menu.map((dish, index) => [dish.id, now.menu.split(' ')[index]]));
      for (const [id, price] of Object.entries(prices)) assert.equal(amounts[id], price, `${at}: ${id}`);
      const changedCosts = PRICED.costs.filter((cost, index) => now.costs.split(/(?<=\d) /)[index] !== arrival.costs.split(/(?<=\d) /)[index]).map(({ id }) => id);
      assert.deepEqual([...now.accent].sort(), [supply, ...changedCosts, ...PRICED.menu.filter((dish) => amounts[dish.id] !== `$${dish.price}`).map(({ id }) => id)].sort(), `${at}: what moved is in yellow, and only that`);
      assert.equal(now.reset, true, `${at}: the way back to 2021 shows`);
      await pressReset();
      assert.deepEqual((await menuNow()).menu, arrival.menu, `${at}: back to 2021`);
    }
    assert.equal(await billOf(), bill, `${language}: the bill does not move`);

    // Step 11: they add up, the reset keeps the ingredient, a price taken back by hand has not moved, and the two ends of the six.
    await priceAt('flour', 135);
    await clickOn('.pz-supplies label:nth-of-type(3)');
    let now = await menuNow();
    assert.deepEqual([now.picked, now.supplies.includes('$135'), now.slider], ['tomato', true, [49, 98, 294]], `${language}: another ingredient keeps the first one's price`);
    await priceAt('tomato', 294);
    now = await menuNow();
    assert.deepEqual([now.costs.endsWith(amount('$271,85')), now.menu.split(' ')[0]], [true, '$800'], `${language}: two prices add up`);
    await pressReset();
    const tomato = { ...arrival, picked: 'tomato', now: { es: '$98 Tomate, el kilo', en: '$98 Tomato, a kilo' }[language], slider: [49, 98, 294] };
    assert.deepEqual(await menuNow(), tomato, `${language}: back to 2021 with the tomato still picked`);
    await priceAt('tomato', 99);
    await priceAt('tomato', 98);
    assert.deepEqual(await menuNow(), tomato, `${language}: a price taken back by hand has not moved`);
    for (const [end, menu, cost] of [['min', '$350 $450 $450 $500 $400 $550 $550 $450 $550 $550 $550', '$121,17'], ['max', '$1050 $800 $950 $800 $1100 $650 $850 $1200 $1000 $950 $1000', '$349,99']]) {
      await sixAt(end);
      now = await menuNow();
      assert.deepEqual([now.menu, now.costs.endsWith(amount(cost)), now.says], [menu, true, saysOf(language, 11)], `${language}: the six at their ${end}`);
      assert.deepEqual(await evaluate(`[...document.querySelectorAll('.pz-menu h4')].map((name) => name.textContent)`), PRICED.menu.map(({ name }) => name[language]), `${language}: the pizzas keep their order`);
    }
    assert.ok(now.supplies.includes('$1155'), `${language}: no thousands separator`);

    // Steps 10 and 16: dragged with the mouse, the menu follows at once and the sentence is announced only on release.
    await openMenu(language);
    await evaluate(`document.querySelector('.pz-dial').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const said = () => evaluate('window.__said.splice(0)');
    const { left, top, width, height } = await rectOf(priceSlider);
    const along = (price) => ({ x: left + 17 + (width - 34) * (price - 23) / 112, y: top + height / 2 });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...along(45), button: 'left', clickCount: 1 });
    const dragged = [];
    for (const price of [60, 80, 108, 130]) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...along(price), button: 'left', buttons: 1 });
      await sleep(40);
      dragged.push((await menuNow()).slider[1]);
    }
    assert.ok(dragged.every((price, at) => Math.abs(price - [60, 80, 108, 130][at]) <= 1), `${language}: the slider follows the pointer: ${dragged}`);
    assert.deepEqual(await said(), [], `${language}: a drag announces nothing`);
    const held = await menuNow();
    assert.deepEqual([held.says, held.menu === menuOnArrival(language).menu], [saysOf(language, 11), false], `${language}: the menu follows while the slider is still held`);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...along(130), button: 'left', clickCount: 1 });
    await sleep(60);
    assert.deepEqual(await said(), [saysOf(language, 11)], `${language}: its sentence once it is let go`);

    // Step 14: nothing is kept or sent, and every way back opens the page as on arrival, and it answers.
    const other = language === 'es' ? 'en' : 'es';
    await openMenu(language);
    const kept = () => evaluate(`JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href, history.length])`);
    // The photos of the menu are asked for as they come near.
    await evaluate(`document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; })`);
    await settle();
    const [stored, asked] = [await kept(), requests.length];
    await priceAt('tomato', 294);
    await sixAt('max');
    await pressReset();
    assert.deepEqual([await kept(), requests.slice(asked)], [stored, []], `${language}: nothing stored, nothing sent`);
    const back = (leave) => async () => {
      await evaluate(`addEventListener('pageshow', ({ persisted }) => { window.__restored = persisted; })`);
      await leave();
      assert.notEqual(await evaluate(PATH_NAME), `/${PYZZA}`, `${language}: it leaves the page`);
      await evaluate('history.back()');
      await until(async () => (await evaluate(PATH_NAME).catch(() => '')) === `/${PYZZA}`, `${language}: Back`);
      await settle();
      await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the transition back ends`);
      assert.equal(await evaluate('window.__restored'), true, `${language}: Back brings the page whole from the browser's cache`);
    };
    const away = async () => { const loaded = once('Page.loadEventFired'); await evaluate(`location.href = '/${language}/menu/'`); await loaded; await settle(); };
    const toggle = () => clickOn('[data-role="language-toggle"]');
    for (const [way, go, reads] of [['a reload', reload, language], ['the toggle', toggle, other], ['the toggle back', toggle, language], ['the portfolio', back(() => follow('.topbar .back')), language], ['another address', back(away), language]]) {
      await priceAt('tomato', 294);
      await go();
      assert.deepEqual([await menuNow(), await evaluate(`document.querySelector('[data-role="announced"]').textContent`)], [menuOnArrival(reads), ''], `${language}: as on arrival after ${way}`);
      await evaluate(`document.querySelector('${priceSlider}').focus()`);
      await press('ArrowRight');
      now = await menuNow();
      assert.deepEqual([now.slider[1], now.says], [46, saysOf(reads, 0)], `${language}: the slider answers its key after ${way}`);
    }
  }
}, { seconds: 12 });

// How far the ring of the focused slider reaches out of it, and how far the ink of the words over and under it is.
const RING_ROOM = `(() => { const slider = document.activeElement; const style = getComputedStyle(slider); const box = slider.getBoundingClientRect();
  const spread = (style.boxShadow.match(/-?[\\d.]+px/g) ?? []).slice(3, 4).map(parseFloat);
  const reach = Math.max(style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth), ...spread, 0);
  const ink = (node) => { const own = getComputedStyle(node); const context = document.createElement('canvas').getContext('2d'); context.font = own.fontStyle + ' ' + own.fontWeight + ' ' + own.fontSize + ' ' + own.fontFamily;
    const range = document.createRange(); range.selectNodeContents(node); const lines = range.getClientRects(); const drawn = context.measureText(node.textContent);
    return [lines[0].top + drawn.fontBoundingBoxAscent - drawn.actualBoundingBoxAscent, lines[lines.length - 1].top + drawn.fontBoundingBoxAscent + drawn.actualBoundingBoxDescent]; };
  return { reach, over: box.top - Math.max(...[...document.querySelector('.pz-now').children].map((node) => ink(node)[1])), under: ink(document.querySelector('.pz-says'))[0] - box.bottom }; })()`;

flow('Flow 42 — Pyzza! project page: keyboard, screen readers, contrast and no scripts', async () => {
  const data = projectPage('pyzza');
  const focusedNow = () => evaluate(`(() => { const node = document.activeElement; return node.matches('[name="supply"]') ? node.value : node.dataset.role ?? node.textContent; })()`);
  const ringNow = () => evaluate(`(() => { const node = document.activeElement; const style = getComputedStyle(node.matches('[name="supply"]') ? node.closest('label') : node); return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 ? style.outlineColor : 'none'; })()`);
  const said = () => evaluate('window.__said.splice(0)');
  for (const language of ['es', 'en']) {
    const [start, same] = [PRICED.says.start[language], saysOf(language, 0)];
    // Step 15: the order of Tab, each stop with its ring on its ground, with the button and without it.
    await openMenu(language);
    const goes = async (menu) => {
      const order = [data.back.label[language], 'language-toggle', ...data.actions.map(({ label }) => label[language]), ...menu, ...data.contact.actions.map(({ label }) => label[language])];
      await press('Escape');
      await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' }); document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); })()`);
      const visited = [];
      for (let step = 0; step < order.length; step++) {
        await press('Tab');
        visited.push(await focusedNow());
        assert.equal(await ringNow(), step >= order.length - 2 ? APP_BAR : CHEESE, `${language}: the ring stands on its ground, "${visited.at(-1)}"`);
      }
      assert.deepEqual(visited, order, `${language}: the order of Tab`);
    };
    await goes(['flour', 'price']);
    await priceAt('flour', 109);
    await goes(['flour', 'price', 'reset']);
    // Step 15: the ring of the slider is drawn over no letter of the price above it nor of the sentence under it.
    for (const size of PIZZA_SIZES) {
      await viewport(size);
      await evaluate(`document.querySelector('.pz-supplies input:checked').focus()`);
      await press('Tab');
      const room = await evaluate(RING_ROOM);
      assert.ok(room.over > room.reach && room.under > room.reach, `${size} ${language}: the ring of the slider, ${room.reach}px out of it, is over the words ${room.over}px above or ${room.under}px below`);
    }
    await viewport(ALL_SIZES[0]);

    // Steps 15 and 16: the arrows, Home, End and Enter, and what is said, once and only when it is new.
    await openMenu(language);
    assert.deepEqual(await said(), [], `${language}: nothing is announced on arrival`);
    for (const _ of [1, 2]) await clickOn('[data-role="language-toggle"]');
    assert.deepEqual(await said(), [], `${language}: nor on a change of language`);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"], output')].map((node) => [node.dataset.role, node.getAttribute('aria-live') ?? node.getAttribute('role'), getComputedStyle(node).display !== 'none'])`), [['announced', 'status', true]], `${language}: one live region, polite`);
    await evaluate(`document.querySelector('${supplyRadio('flour')}').focus()`);
    for (const [key, id] of [['ArrowDown', 'potato'], ['ArrowRight', 'tomato'], ['ArrowUp', 'potato'], ['ArrowLeft', 'flour'], ['ArrowUp', 'olive'], ['ArrowDown', 'flour']]) {
      await press(key);
      assert.deepEqual([await focusedNow(), (await menuNow()).picked, await said()], [id, id, []], `${language}: ${key} picks ${id}, keeps the focus on it and says nothing`);
    }
    await press('Tab');
    assert.equal(await focusedNow(), 'price');
    for (const [key, value, announced] of [['ArrowRight', 46, [same]], ['ArrowRight', 47, []], ['ArrowUp', 48, []], ['ArrowRight', 49, []], ['ArrowRight', 50, [saysOf(language, 1)]], ['ArrowLeft', 49, [same]], ['Home', 23, [saysOf(language, 4)]], ['End', 135, [saysOf(language, 11)]], ['ArrowDown', 134, []]]) {
      await press(key);
      assert.deepEqual([(await menuNow()).slider[1], await said()], [value, announced], `${language}: ${key} takes the slider to $${value}`);
    }
    // Enter on the way back to 2021 with the slider in view, and with it out of view on a window too short to keep it.
    for (const [size, inView] of [['390x844', true], ['1440x900', true], ['844x390', false]]) {
      await viewport(size);
      await priceAt('flour', 109);
      await said();
      await evaluate(`(() => { const button = document.querySelector('[data-role="reset"]'); button.focus({ preventScroll: true }); scrollTo({ top: scrollY + button.getBoundingClientRect().top - ${inView ? 'innerHeight + 60' : 120}, behavior: 'instant' }); })()`);
      const [from, seenBefore] = await evaluate(`[scrollY, document.querySelector('${priceSlider}').getBoundingClientRect().top >= 60]`);
      assert.equal(seenBefore, inView, `${size} ${language}: where the slider stands before`);
      await press('Enter');
      await sleep(500);
      const after = await evaluate(`(() => { const { top, bottom } = document.querySelector('${priceSlider}').getBoundingClientRect(); return [scrollY === ${from}, top >= document.querySelector('.topbar').getBoundingClientRect().bottom && bottom <= innerHeight]; })()`);
      assert.deepEqual([await focusedNow(), await said(), after], ['price', [start], [inView, true]], `${size} ${language}: Enter goes back to 2021, says so, and the slider has the focus in view, with no scroll if it was`);
    }

    // Step 17: what a screen reader finds.
    await openMenu(language);
    await priceAt('tomato', 105);
    await priceAt('flour', 45);
    const exposed = (await send('Accessibility.getFullAXTree')).nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: plain(String(node.name?.value ?? '')).trim(), ...Object.fromEntries((node.properties ?? []).map(({ name, value }) => [name, value.value])) }));
    const read = (role) => exposed.filter((node) => node.role === role).map(({ name }) => name);
    assert.deepEqual([read('main').length, read('alert').length], [1, 0], `${language}: one main and nothing that interrupts`);
    const headings = (level) => exposed.filter((node) => node.role === 'heading' && node.level === level).map(({ name }) => name);
    assert.deepEqual([headings(1), headings(2), headings(4)], [['Pyzza!'], [data.bill, PRICED, data.made, data.contact].map(({ title }) => title[language]), PRICED.menu.map(({ name }) => name[language])], `${language}: the headings`);
    assert.deepEqual(read('image'), [data.served.alt[language], ...data.made.windows.map(({ alt }) => alt[language])], `${language}: the pizza and the two windows are described, and nothing else is`);
    assert.ok(read('group').includes(PRICED.pick[language]), `${language}: the ingredients are a named group`);
    assert.deepEqual(read('radio').map((name) => name.replace(/\s+/g, ' ')), PRICED.supplies.map(({ id, name, price }) => `${name[language]} $${id === 'tomato' ? 105 : price}`), `${language}: each ingredient by its name and its price`);
    assert.deepEqual([read('slider'), await evaluate(`document.querySelector('${priceSlider}').getAttribute('aria-valuetext')`)], [[PRICED.supplies[0].name[language]], `$45 ${PRICED.supplies[0].pack[language]}`], `${language}: the slider by its ingredient, with its price and pack`);
    const tree = await readerTree();
    const sliderSays = () => evaluate(`['aria-label', 'aria-valuetext'].map((name) => document.querySelector('${priceSlider}').getAttribute(name))`);
    await evaluate(`document.querySelector('${supplyRadio('tomato')}').click()`);
    assert.deepEqual(await sliderSays(), [PRICED.supplies[2].name[language], `$105 ${PRICED.supplies[2].pack[language]}`], `${language}: the slider takes the name and the value of the ingredient picked`);
    const dish = PRICED.menu.find(({ id }) => id === 'tomate-ajo');
    assert.ok(readTogether(tree, [dish.name[language], dish.toppings[language], `${PRICED.before[language]} $600`, '$650']), `${language}: a pizza that moved reads what it was and then its price`);
    assert.ok(readTogether(tree, [PRICED.menu[0].name[language], PRICED.menu[0].toppings[language], '$500']), `${language}: one that did not, only its price`);
    for (const { name, value } of data.bill.portions) assert.ok(readTogether(tree, [name[language], value[language]]), `${language}: the bill reads "${name[language]}" with its amount`);
    for (const list of ['.pz-slip dl', '.pz-menu ul']) assert.notEqual(await roleOf(list), 'ignored', `${language}: ${list} is read`);
    assert.equal(await roleOf('.pz-cut'), 'ignored', `${language}: the cut pizza is not read`);

    // Step 19: as painted, with the six at their highest and a line of the bill pointed at. Flow 8 reads the page as it opens.
    await reduceMotion(true);
    const module = /\/pages\/pyzza\.mjs$/;
    const places = () => evaluate(`[...document.querySelectorAll('main *')].map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return [x, y + scrollY, width, height].join(); }).join('|')`);
    const off = () => evaluate(`[...document.querySelectorAll('#precios input')].map((node) => node.disabled)`);
    for (const size of PAINTED_SIZES) {
      await openMenu(language, { size });
      await sixAt('max');
      await evaluate(`document.querySelector('.pz-slip [data-portion="tomate"]').dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))`);
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the six at their highest`);
      // Until the module arrives the controls are off and still read; then they answer, and nothing moves.
      await network(true, '*pages/pyzza.mjs*');
      try {
        hold(module);
        const loaded = once('Page.loadEventFired');
        await send('Page.navigate', { url: `${ORIGIN}/${language}/${PYZZA}` });
        await loaded;
        await requested(module);
        await evaluate(SETTLE);
        assert.deepEqual([[...new Set(await off())], await menuNow()], [[true], menuOnArrival(language)], `${size} ${language}: the menu whole and its controls off while the module is held`);
        assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the controls off`);
        const before = await places();
        await arrive(module);
        await settle();
        assert.deepEqual([[...new Set(await off())], before === await places()], [[false], true], `${size} ${language}: the module arrives, the controls answer and nothing moves`);
      } finally {
        await network(false);
      }
    }
    await reduceMotion(false);

    // Step 18: with scripts off the menu reads whole, its controls are off and do not look as if they answered, and the rest works.
    await viewport('1440x900');
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    try {
      const visit = async () => { const loaded = once('Page.loadEventFired'); await send('Page.navigate', { url: `${ORIGIN}/${language}/${PYZZA}` }); await loaded; await sleep(400); };
      await visit();
      await evaluate(`document.querySelector('.pz-bench').scrollIntoView({ block: 'center', behavior: 'instant' })`);
      for (const selector of ['.pz-supplies label:nth-of-type(3)', priceSlider]) {
        await clickOn(selector);
        await pointAt(selector);
        const hovered = await evaluate(`(() => { const node = document.querySelector('${selector}'); return [node.matches(':hover'), [node, ...node.querySelectorAll('*')].map((each) => getComputedStyle(each)).every((style) => ['default', 'auto'].includes(style.cursor) && style.textDecorationLine === 'none')]; })()`);
        assert.deepEqual(hovered, [true, true], `${language}: scripts off, the ordinary pointer and no underline over ${selector}`);
      }
      const range = await rectOf(priceSlider);
      const middle = range.top + range.height / 2;
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: range.left + 20, y: middle, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: range.left + range.width * .8, y: middle, button: 'left', buttons: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: range.left + range.width * .8, y: middle, button: 'left', clickCount: 1 });
      assert.deepEqual([[...new Set(await off())], await menuNow()], [[true], menuOnArrival(language)], `${language}: scripts off, the menu at the 2021 prices and its controls off`);
      assert.deepEqual(await evaluate(`['aria-label', 'aria-valuetext'].map((name) => document.querySelector('${priceSlider}').getAttribute(name))`), [PRICED.supplies[0].name[language], `$45 ${PRICED.supplies[0].pack[language]}`], `${language}: scripts off, the slider's name and value are in the HTML`);
      const heard = await readerText();
      assert.ok(!heard.includes(PRICED.reset[language]) && !new RegExp(`^${PRICED.before[language]} \\$`, 'm').test(heard), `${language}: scripts off, neither the way back to 2021 nor what a price was is read`);
      assert.deepEqual(await evaluate(contrastAudit('main *')), [], `${language}: scripts off, contrast`);
      const other = language === 'es' ? 'en' : 'es';
      const here = `/${language}/${PYZZA}`;
      for (const [selector, address] of [['.pz-hero .actions a:first-child', `${here}#contacto`], ['.pz-hero .actions a:last-child', `${here}#cuenta`], ['.topbar .back', `/${language}/#pyzza`], ['.cta .actions a:last-child', `/${language}/#pyzza`], ['[data-role="language-toggle"]', `/${other}/${PYZZA}`]]) {
        await visit();
        await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await clickOn(selector);
        await until(async () => (await evaluate('location.pathname + location.hash').catch(() => '')) === address, `${language}: scripts off, ${selector} leads to ${address}`);
      }
    } finally {
      await send('Emulation.setScriptExecutionDisabled', { value: false });
    }
  }
}, { seconds: 40 });

flow('Flow 43 — Centro de Estudiantes project page', async () => {
  const PATH = 'centro-estudiantes/';
  const data = projectPage('centro-estudiantes');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const playlists = part('lessons').courses.map((course) => course.link);
  const election = part('election');
  // The header's card holds the panel's two figures; the lead of +888 is the election's margin note (R56).
  const [share, lead, views] = data.figures;

  // Steps 1 and 12: first visit in Spanish, the night violet ground with its violet and gold glows and lilac accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.cs-margin .tag')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Centro de Estudiantes — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(16, 13, 24)', 'rgb(197, 155, 255)']);
  assert.ok(first.glow.includes('rgba(124, 58, 237') && first.glow.includes('rgba(245, 197, 24'), 'the violet and the gold glows');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's lilac button under its lead, at every size, with no chips, playlist links or class frames, and the panel still on one screen;
  // it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#centro-estudiantes', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#centro-estudiantes .to-page a'); const own = link.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#centro-estudiantes .lead').getBoundingClientRect().bottom <= own.top,
        document.querySelectorAll('#centro-estudiantes .chips, #centro-estudiantes .lessons, #centro-estudiantes .frames').length, [...document.querySelectorAll('#centro-estudiantes a')].map((node) => node.getAttribute('href'))]; })()`);
    assert.deepEqual(shown, [true, true, 0, ['centro-estudiantes/']], `${size}: the detail button shows under the lead, with no chips, playlists or frames`);
    await panelFits('centro-estudiantes', `${size} en`);
  }
  await openIn('en', '#centro-estudiantes');
  const button = await evaluate(`(() => { const link = document.querySelector('#centro-estudiantes .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color }; })()`);
  assert.deepEqual(button, { text: panel('centro-estudiantes').page.label.en, fill: 'rgb(197, 155, 255)', ink: 'rgb(22, 13, 38)' });
  await follow('#centro-estudiantes .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language()], ['/centro-estudiantes/', 'en']);
  assert.equal(await evaluate('document.title'), 'Student Union — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#centro-estudiantes', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('centro-estudiantes').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#centro-estudiantes .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 8: every text of the data in this language, none of the other; no name, phone, endpoint, repository or the reel's host.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of shownStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|reimonlp|instagram|\/admin|\/login/i, `${language}: no author's name, phone, repository, endpoint or the reel's host`);
    assert.equal(hasForbiddenText(source), false);
    // Step 4: three names with no number, then the contact.
    const names = await evaluate(`[...document.querySelectorAll('main .tag')].map((node) => node.textContent)`);
    assert.deepEqual(names, data.sections.map((section) => sectionName(section)[language]), `${language}: the three names`);
    assert.ok(names.every((name) => !/\d/.test(name)) && !/\b0[1-3] ·/.test(body), `${language}: no section number`);
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.cs-hero .kicker .chapter')).color, logo: document.querySelectorAll('.cs-hero svg, .bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      photo: [document.querySelectorAll('.cs-hero img').length, document.querySelector('.cs-photo img').alt, parseFloat(getComputedStyle(document.querySelector('.cs-photo')).borderTopLeftRadius) > 0,
        document.querySelectorAll('.cs-hero :is(.android, .browser, .tv, .screen)').length, document.querySelector('.cs-photo img').closest('a, button') === null],
      stats: [...document.querySelectorAll('.cs-stats > li')].map((node) => [node.querySelector('b').textContent, node.textContent.slice(node.querySelector('b').textContent.length).trim()]),
      cardsOfFigures: document.querySelectorAll('.cs-hero dl').length,
      tally: [...document.querySelectorAll('.cs-tally > div')].map((node) => [node.querySelector('dt').textContent, node.querySelector('dd').textContent]),
      rows: [...document.querySelectorAll('.cs-count > li')].map((row) => [row.querySelector('.cs-list').textContent.replace(/\\s+/g, ' ').trim(), row.querySelector('.cs-share').textContent,
        row.querySelector('.cs-votes').textContent.replace(/\\s+/g, ' ').trim(),
        Math.round(1000 * row.querySelector('.fill').getBoundingClientRect().width / row.querySelector('.track').getBoundingClientRect().width) / 1000]),
      votesShown: (document.querySelector('main').textContent.match(new RegExp(${JSON.stringify(election.lists[0].count[language].replace('.', '\\.'))}, 'g')) ?? []).length,
      cards: [...document.querySelectorAll('.apps > li')].map((card) => [card.querySelector('h3').textContent, card.querySelector('a').getAttribute('href'), card.querySelector('a').target]),
      courses: [...document.querySelectorAll('.course-taught h3')].map((head) => [head.querySelector('a').textContent, head.querySelector('a').getAttribute('href'), head.querySelector('a').target, head.querySelector('a').relList.contains('noopener')]),
      frames: [...document.querySelectorAll('.class-frames figure')].map((figure) => [figure.querySelector('img').alt, figure.querySelector('figcaption').textContent, figure.querySelector('img').closest('a, button') === null]),
      anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: the chapter in its colour, no logo, still pictures`);
    assert.deepEqual(content.title, [data.title[language], data.highlight[language], 'rgb(197, 155, 255)'], `${language}: the title with its lilac word`);
    assert.deepEqual(content.photo, [1, data.capture.alt[language], true, 0, true], `${language}: the team photo, rounded, unframed, not a control`);
    assert.deepEqual(content.stats, [share, views].map((figure) => [figure.value[language], figure.label[language]]), `${language}: the panel's two figures as the header's figure lines`);
    assert.equal(content.cardsOfFigures, 0, `${language}: no card of figures in the header`);
    assert.deepEqual(content.tally, [[lead.value[language], lead.label[language]]], `${language}: the lead as the count's margin note`);
    assert.deepEqual(content.rows, election.lists.map((list) => [`${list.name[language]} ${list.note[language]}`, list.percent[language], `${list.count[language]} ${election.votesWord[language]}`, Math.round(1000 * list.share) / 1000]),
      `${language}: the two rows of the count, each bar its votes over 1670`);
    assert.equal(content.votesShown, 1, `${language}: ${election.lists[0].count[language]} shows only under Franja Morada's bar`);
    assert.deepEqual(content.cards, [['reiBOT', '../reibot/', ''], ['Cinema CEFI', '../cinema/', ''], ['Curso Inicial 2022', '../curso-inicial/', '']], `${language}: the three systems in this tab`);
    assert.deepEqual(content.courses, part('lessons').courses.map((course) => [course.title[language], course.link, '_blank', true]), `${language}: each course title opens its playlist`);
    assert.deepEqual(content.frames, part('lessons').courses.flatMap((course) => course.shots.map((shot) => [shot.alt[language], shot.caption[language], true])), `${language}: the nine frames, none a control`);
    assert.deepEqual(content.anchors, ['../#centro-estudiantes', '#contacto', '#election-title', '../reibot/', '../cinema/', '../curso-inicial/', ...playlists.map((link) => `${link} _blank`), `mailto:${PROFILE.email}`, '../#centro-estudiantes'],
      `${language}: ten links, the playlists in a new tab`);

    // Steps 3 to 7, 10 and 11: the poster by width, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900', '1920x1080']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const wide = widthOf(size) >= 960;
      const m = await evaluate(`(() => {
        const box = (node) => (typeof node === 'string' ? document.querySelector(node) : node).getBoundingClientRect();
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        const photo = box('.cs-photo img'), hero = box('.cs-hero'), band = box('.cs-band'), copy = box('.cs-copy'), stats = box('.cs-stats');
        const order = ['.cs-copy .kicker', '.cs-copy h1', '.cs-copy .pitch', '.cs-copy .actions'].map((selector) => box(selector));
        const spreads = [...document.querySelectorAll('.cs-spread')].map((spread) => { const margin = box(spread.querySelector('.cs-margin')), body = box(spread.querySelector('.cs-body')), own = box(spread);
          return { id: spread.querySelector('h2').id, rule: parseFloat(getComputedStyle(spread).borderTopWidth) > 0, beside: margin.right <= body.left && margin.top < body.bottom, above: margin.bottom <= body.top + 1,
            spans: Math.abs(body.width - own.width) <= 1, sticky: getComputedStyle(spread.querySelector('.cs-margin')).position }; });
        const sizes = [...new Set([...document.querySelectorAll('.class-frames img')].map((node) => { const own = node.getBoundingClientRect(); return Math.round(own.width) + 'x' + Math.round(own.height); }))];
        const font = (node) => parseFloat(getComputedStyle(node).fontSize);
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.apps > li'), frames: inFirstRow('.course-taught:first-of-type .class-frames figure'), sizes,
          spans: Math.abs(photo.width - hero.width) <= 1 && photo.bottom <= band.top, ratio: photo.width / photo.height, height: photo.height / innerHeight,
          copyOrder: order.every((own, index) => !index || own.top >= order[index - 1].bottom - 1),
          card: { beside: stats.left >= copy.right, under: stats.top >= copy.bottom }, lines: ${FIGURE_LINES}(document.querySelector('.cs-stats')), spreads,
          shares: [...document.querySelectorAll('.cs-share')].every((node) => font(node) >= font(document.getElementById('election-title'))),
          frameUnder: [...document.querySelectorAll('.course-taught')].every((course) => course.querySelector('.class-frames').getBoundingClientRect().top >= course.querySelector('h3').getBoundingClientRect().bottom) };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards, m.frames, m.sizes.length], [0, [], widthOf(size) >= 720 ? 3 : 1, wide ? 5 : 2, 1], `${at}: the layout, every frame the same size (${m.sizes})`);
      assert.equal(m.spans, true, `${at}: the photo spans the column above the band`);
      // On laptops the cap never drops under 360px, so the whole team is in the photo.
      const cap = Math.max(0.44, heightOf(size) <= 880 ? 360 / heightOf(size) : 0);
      if (wide) assert.ok(m.height <= cap + 0.001 && (Math.abs(m.ratio - 21 / 9) < 0.03 || m.height > cap - 0.005), `${at}: the photo is a 21:9 strip at most ${(100 * cap).toFixed(0)} % of the screen (${m.ratio.toFixed(2)}, ${(100 * m.height).toFixed(1)} %)`);
      else assert.ok(Math.abs(m.ratio - 16 / 9) < 0.03, `${at}: the photo is 16:9 (${m.ratio.toFixed(2)})`);
      assert.equal(m.copyOrder, true, `${at}: the label, the title, the pitch and the buttons in order`);
      assert.deepEqual(m.card, { beside: wide, under: !wide }, `${at}: the figure lines beside or under the copy`);
      assert.equal(m.lines.bare, true, `${at}: no border, background or divider around the figure lines`);
      for (const line of m.lines.lines) assert.deepEqual([line.bare, line.first, line.colour, line.larger, line.oneLine], [true, true, 'rgb(197, 155, 255)', true, true], `${at}: "${line.number}" a line of text in the accent, larger than its words, on one line`);
      for (const spread of m.spreads) {
        const margin = wide && spread.id !== 'lessons-title';
        assert.equal(spread.rule, true, `${at} ${spread.id}: a lilac rule over it`);
        assert.equal(margin ? spread.beside : spread.above, true, `${at} ${spread.id}: the name and heading ${margin ? 'in the margin' : 'above the body'}`);
        assert.equal(spread.sticky, margin ? 'sticky' : 'static', `${at} ${spread.id}: the margin ${margin ? 'stays' : 'does not stay'} in view`);
        if (wide && spread.id === 'lessons-title') assert.equal(spread.spans, true, `${at}: the classes span the spread`);
      }
      assert.equal(m.shares, true, `${at}: the shares no smaller than the election's heading`);
      assert.equal(m.frameUnder, true, `${at}: each course's frames under its heading`);
      if (wide) {
        // Step 4: while the election scrolls, its margin stays in view under the top bar.
        const held = await evaluate(`(() => { const spread = document.querySelector('.cs-election'); scrollTo({ top: scrollY + spread.getBoundingClientRect().top + 160, behavior: 'instant' });
          const margin = spread.querySelector('.cs-margin').getBoundingClientRect(); return [Math.round(margin.top) >= Math.round(document.querySelector('.topbar').getBoundingClientRect().bottom) - 1, margin.bottom < innerHeight, spread.getBoundingClientRect().top < 0]; })()`);
        assert.deepEqual(held, [true, true, true], `${at}: the election's margin stays in view while its body scrolls`);
        await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
      }
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, the photo and the frames described, the bars out of the tree, the votes and shares read, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [data.capture.alt[language], ...part('lessons').courses.flatMap((course) => course.shots.map((shot) => shot.alt[language]))],
      `${language}: the photo and the nine frames`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.cs-count .track')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the bars are not read`);
    const read = tree.filter(({ role }) => role === 'StaticText').map(({ name }) => name).join(' ');
    for (const list of election.lists) for (const text of [list.percent[language], list.count[language], election.votesWord[language]]) assert.ok(read.includes(text), `${language}: "${text}" is read`);
    await viewport('1440x900');
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 11; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(11).keys()], `${language}: Tab reaches every control`);
  }

  // Steps 3 and 8: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.cs-copy .actions a:first-child', '#contacto', '#contacto h2'], ['.cs-copy .actions a:last-child', '#election-title', '#election-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[${PATH_NAME}, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/centro-estudiantes/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate(ADDRESS), '/#centro-estudiantes');

  // Step 9: the printable CV does not give the election figures.
  const cv = readFileSync(join(DIST, 'cv.html'), 'utf8');
  for (const text of ['1.670', '1,670', '61,92', '61.92', 'La Fuente', '+888']) assert.ok(!cv.includes(text), `cv.html gives "${text}"`);
});

// The buttons of a page's header that lead somewhere: its `actions` or, on Tareas Hogar's, those of the two rows of its start.
// Curso Inicial's has none (R53).
const headerButtons = ({ actions, start }) => actions ?? (start ? [start.minimum.action, start.first.action] : []);

flow('Flow 44 — Section jumps clear the top bar', async () => {
  // Every in-page jump to a section lands with its name line, with no number, if it has one, and its title whole below the sticky top bar.
  const jumps = PAGES.flatMap((page) => headerButtons(page).filter(({ href }) => /^#.+-title$/.test(href) || ['#produccion', '#tarea', '#cuenta'].includes(href)).map(({ href }) => [page.id, href])).concat([['pyzza', '#contacto']]);
  assert.equal(jumps.length, 7, 'every page with a section jump');
  for (const size of ['1440x900', '390x844']) {
    for (const [id, href] of jumps) {
      // Fresh, so in Spanish: the flow before it in the same browser may have left English kept.
      await open({ fresh: true, size, path: `${id}/` });
      // The hero of each page that jumps to a section (R50, R52, R54 to R56, R64).
      const jump = `:is(.rb-hero, .pz-hero, .cs-hero, .cn-hero, .md-hero, .th-hero) :is(.actions, .th-start) a[href="${href}"]`;
      // On a phone a hero may be taller than the screen: its button is reached by scrolling.
      await evaluate(`document.querySelector(${JSON.stringify(jump)}).scrollIntoView({ block: 'nearest', behavior: 'instant' })`);
      await clickOn(jump);
      await sleep(300);
      const place = await evaluate(`(() => { const section = document.querySelector('${href}').closest('section'); const title = section.querySelector('h2'); const label = section.querySelector('.tag');
        return { hash: location.hash, bar: Math.round(document.querySelector('.topbar').getBoundingClientRect().bottom), name: label?.textContent ?? null,
          label: label && Math.round(label.getBoundingClientRect().top), title: Math.round(title.getBoundingClientRect().top),
          whole: title.getBoundingClientRect().bottom <= innerHeight }; })()`);
      assert.equal(place.hash, href, `${size} ${id}: the jump`);
      // The parts of Tareas Hogar (R50) and of Pyzza! (R55) have no name line.
      if (['tareas-hogar', 'pyzza'].includes(id)) {
        assert.deepEqual([place.name, place.title >= place.bar, place.whole], [null, true, true], `${size} ${id}: the title at ${place.title}px shows whole below the top bar at ${place.bar}px`);
        continue;
      }
      assert.ok(place.label >= place.bar && place.title > place.label && place.whole, `${size} ${id}: the name line at ${place.label}px and its title show whole below the top bar at ${place.bar}px`);
      // The mark of a moment is its number in the meeting (R64), not a section's.
      if (id === 'disparate') assert.equal(place.name, projectPage(id).moments.production.mark.es);
      else assert.doesNotMatch(place.name, /\d+\s*·/, `${size} ${id}: the name line carries no number`);
    }
  }
});

flow('Flow 45 — Menú panel and project page', async () => {
  const PATH = 'menu/';
  const data = projectPage('menu');
  const home = panel('menu');
  const openPage = projectPageAt(PATH);
  const [TERRACOTTA, GOLD, SOFT] = ['rgb(245, 142, 91)', 'rgb(247, 212, 134)', 'rgb(210, 196, 182)'];

  // Steps 1 and 2: the panel after Tareas Hogar, its label, lead, no bullets or tags, badge, terracotta button as its only link, and one capture in a phone.
  await openIn('es', '#menu');
  const shown = await evaluate(`(() => { const section = document.getElementById('menu'); const link = section.querySelector('.to-page a'); const style = getComputedStyle(link);
    const copy = section.querySelector('.spot-copy, .lead').getBoundingClientRect(); const phone = section.querySelector('.android').getBoundingClientRect(); const badge = section.querySelector('.built-badge').getBoundingClientRect();
    return { before: section.previousElementSibling.id, after: section.nextElementSibling.id, label: section.querySelector('.kicker, .eyebrow').textContent.replace(/\\s+/g, ' ').trim(),
      ground: getComputedStyle(section).backgroundImage, lead: section.querySelector('.lead').textContent.replace(/\\s+/g, ' ').trim(),
      bullets: section.querySelectorAll('ul:not(.chips) li, .why, .feats').length, chips: section.querySelectorAll('.chips').length, logo: section.querySelectorAll('h2 svg, h2 img').length,
      badge: section.querySelector('.built-badge').textContent.replace(/\\s+/g, ''), badgeAt: [badge.left - section.getBoundingClientRect().left < innerWidth / 2, section.getBoundingClientRect().bottom - badge.bottom < 80],
      links: [...section.querySelectorAll('a')].map((node) => node.getAttribute('href')), button: [link.textContent, style.backgroundColor, style.color],
      phones: section.querySelectorAll('.android').length, captures: section.querySelectorAll('[data-role="zoom"]').length, phoneRight: phone.left >= copy.right - 1,
      captions: [...section.querySelectorAll('figcaption')].filter(${SEEN}).length, text: section.innerText,
      yaw: Math.round(${YAW}(section.querySelector('.hero-phone .droid'))), glow: ${GLOW}(section.querySelector('.hero-phone')) }; })()`);
  // The other way from Tareas Hogar's, which is turned 12deg toward its copy (Flow 32).
  assert.deepEqual([shown.yaw, shown.glow], [-12, true], 'the phone turned about 12deg toward the copy, with a soft glow behind it');
  assert.deepEqual([shown.before, shown.after], ['tareas-hogar', 'disparate'], 'Menú after Tareas Hogar and before Mate, Tinta y Disparate');
  assert.equal(shown.label, home.eyebrow.es);
  assert.ok(shown.ground.includes('linear-gradient') && shown.ground.includes('rgb(22, 19, 17)') && shown.ground.includes('rgb(74, 42, 26)'), `the warm gradient from #161311 to #4a2a1a: ${shown.ground}`);
  assert.equal(shown.lead, home.lead.es, 'the lead of R34');
  assert.deepEqual([shown.bullets, shown.chips, shown.logo], [0, 0, 0], 'no bullets, no tags, no logo');
  assert.ok(shown.badge.startsWith('92'), `the badge counts 92: ${shown.badge}`);
  assert.deepEqual(shown.badgeAt, [true, true], 'the badge at the panel\'s bottom left');
  assert.deepEqual(shown.links, ['menu/'], 'the detail button is the panel\'s only link');
  assert.deepEqual(shown.button, [home.page.label.es, 'rgb(245, 142, 91)', 'rgb(28, 18, 12)']);
  assert.deepEqual([shown.phones, shown.captures, shown.phoneRight, shown.captions], [1, 1, true, 0], 'one capture in a phone at the right of the copy, its caption not shown');
  assert.doesNotMatch(shown.text, /github|menu\.reimon\.dev/i, 'the panel shows neither the repository nor the live app');
  assert.ok(!(await readerTree()).some(({ role, name }) => role === 'StaticText' && name === home.shots[0].caption.es), 'the caption is not read');
  await clickOn('#menu [data-role="zoom"]');
  await sleep(250);
  assert.equal(await evaluate(`document.querySelector('[data-role="viewer"] img')?.getAttribute('src')`), onSite(home.shots[0].src), 'the capture opens in the viewer');
  assert.equal((await viewerNow()).title, home.shots[0].caption.es, 'the viewer is captioned with the capture\'s caption');
  await press('Escape');
  await sleep(250);
  assert.equal(await evaluate(`document.activeElement?.closest('#menu [data-role="zoom"]') !== null`), true, 'Escape returns focus to the capture');

  // Step 3: below 960px the copy, then the phone; the button and the capture stay whole; the panel fits every size in both languages.
  for (const language of ['es', 'en']) {
    for (const size of FIT_SIZES) {
      await openIn(language, '#menu', size);
      const m = await evaluate(`(() => { const section = document.getElementById('menu'); const img = section.querySelector('[data-role="zoom"] img'); const own = img.getBoundingClientRect();
        const copy = section.querySelector('.lead').getBoundingClientRect();
        return { title: section.querySelector('h2').textContent.trim(), button: ${SEEN}(section.querySelector('.to-page a')), capture: ${SEEN}(img) && Math.abs(own.width / own.height - img.naturalWidth / img.naturalHeight) < 0.03,
          order: innerWidth >= 960 ? own.left >= copy.right : own.top >= copy.bottom }; })()`);
      // Step 1's title is the same in both languages.
      assert.deepEqual(m, { title: 'Menú', button: true, capture: true, order: true }, `${size} ${language}: what the Menú panel shows`);
      await panelFits('menu', `${size} ${language}`);
    }
  }

  // Step 4: the page opens in the stored language, its ground, glow and accent; the toggle and the way back.
  await openIn('en', '#menu');
  await follow('#menu .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language(), await evaluate('document.title')], ['/menu/', 'en', 'Menú — reimon.dev']);
  const look = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('main .tag')).color,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname })`);
  assert.deepEqual([look.ground, look.accent, look.icon], ['rgb(22, 19, 17)', TERRACOTTA, '/assets/icon.svg']);
  assert.ok(look.glow.includes('at 82% 0px, rgba(245, 142, 91'), `the terracotta glow at the top right: ${look.glow}`);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#menu', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('menu').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const portfolio = await evaluate(`({ software: getComputedStyle(document.querySelector('#menu .chapter')).color, hero: new URL(document.querySelector('#menu [data-role="zoom"] img').getAttribute('src'), location.href).pathname,
    images: [...document.images].map((image) => new URL(image.getAttribute('src'), location.href).pathname) })`);

  const part = (id) => data.sections.find((section) => section.id === id);
  const { merge } = part('gates');
  const CAPTURES = [data.capture, part('advisor').capture, part('app').month, part('app').day];
  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 5 to 14: every text of the data in this language, none of the other; no author, endpoint, key or private detail.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of shownStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|Agus|service_role|supabase\.co|\/admin|\/login/i, `${language}: no author, phone, endpoint, key or private detail`);
    assert.deepEqual([...new Set(source.match(/github\.com\/[\w.\/-]+/g))], ['github.com/neurohogar/meal-planner'], `${language}: the one repository`);
    assert.equal(hasForbiddenText(source), false);

    // Step 7: seven sections with their name and no number, then the contact; no progress section.
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > .part')].map((section) => [section.querySelector('.tag').textContent, section.querySelector('h2').textContent])`),
      data.sections.map((section) => [sectionName(section)[language], section.title[language]]), `${language}: the seven sections`);
    assert.equal(data.sections.length, 7);
    assert.doesNotMatch(await evaluate('document.body.textContent'), /0[1-7] ·/, `${language}: no section number`);
    assert.deepEqual(await evaluate(`[document.querySelector('main').lastElementChild.id, document.querySelectorAll('#contacto .tag').length]`), ['contacto', 0], `${language}: the contact closes the page, with no name line`);
    // Step 13: what must not be searched for in vain. Without the page's scripts: the build's version in their addresses may hold any digits.
    const read = await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.querySelector('#app').textContent, ...[...document.images].map((image) => image.alt)].join(' ')`);
    for (const gone of ['92', '145', 'pronto', 'soon', 'en desarrollo', 'in progress', 'Cómo avanza', 'How it is going']) assert.ok(!read.includes(gone), `${language}: "${gone}" is nowhere on the page`);

    const content = await evaluate(`(() => { const plain = (node) => { const style = getComputedStyle(node); return style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.backgroundImage === 'none' && style.boxShadow === 'none' && ['Top', 'Right', 'Bottom', 'Left'].every((side) => !parseFloat(style['border' + side + 'Width']))
        && ['::before', '::after'].every((mark) => ['none', 'normal'].includes(getComputedStyle(node, mark).content)); };
      const bold = (node) => Number(getComputedStyle(node).fontWeight) >= 600;
      const row = (item) => [item.firstChild.textContent, item.querySelector('small')?.textContent ?? null];
      const side = (selector) => { const node = document.querySelector(selector); return { who: node.querySelector('h3').textContent, ink: getComputedStyle(node.querySelector('h3')).color, rows: [...node.querySelectorAll('li')].map((item) => [...row(item), Boolean(item.querySelector('s'))]) }; };
      const form = document.querySelector('.mn-form');
      return { software: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark, h1 :is(svg, img)').length,
        copy: [...document.querySelector('.mn-copy').children].map((node) => node.classList[0] ?? node.localName), title: document.querySelector('.mn-copy h1').textContent,
        words: [...document.querySelectorAll('.mn-copy .actions a, #contacto .actions a')].map((link) => link.textContent),
        band: ((style) => [style.backgroundImage.match(/rgb\\([^)]*\\)/g), /^linear-gradient\\(.*rgba\\(0, 0, 0, 0\\)\\)$/.test(style.maskImage)])(getComputedStyle(document.querySelector('.mn-hero'), '::before')),
        figures: document.querySelectorAll('main dl').length, list: [document.querySelector('.mn-facts').localName, plain(document.querySelector('.mn-facts'))],
        facts: [...document.querySelectorAll('.mn-facts > li')].map((line) => { const number = line.querySelector('b'); const own = getComputedStyle(number);
          return [number.textContent, line.textContent, line.firstChild === number, bold(number), own.color, own.fontFamily.includes('Space Grotesk'), getComputedStyle(line).color, plain(line) && plain(number) && getComputedStyle(line).listStyleType === 'none']; }),
        steps: [...document.querySelectorAll('.mn-how ol.stages > li')].map((step) => { const square = getComputedStyle(step, '::before'); return [step.querySelector('b').textContent, bold(step.querySelector('b')), square.content, square.borderTopColor, square.width === square.height && parseFloat(square.borderTopLeftRadius) > 0 && parseFloat(square.borderTopLeftRadius) < parseFloat(square.width) / 2]; }),
        window: [document.querySelector('.mn-window .addr').textContent, ...['.min', '.max', '.cls'].map((control) => document.querySelectorAll('.mn-window ' + control).length)],
        frames: ['.mn-phone .android img', '.mn-tilt .android img', '.mn-window .browser img', '.mn-day .android img'].map((selector) => [...document.querySelectorAll(selector)].map((image) => [new URL(image.getAttribute('src'), location.href).pathname, image.alt])),
        note: (({ borderLeftStyle, borderLeftColor }) => [document.querySelector('.mn-note').textContent, borderLeftStyle, borderLeftColor])(getComputedStyle(document.querySelector('.mn-note'))),
        needs: [...document.querySelectorAll('.mn-list > li')].map((item) => { const [box, line, meals] = item.children; const square = getComputedStyle(box);
          return { total: line.textContent, bold: bold(line.firstChild), box: box.matches('.mn-box') && !box.childNodes.length && box.getAttribute('aria-hidden') === 'true' && square.width === square.height && parseFloat(square.borderTopWidth) > 0 && square.backgroundColor === 'rgba(0, 0, 0, 0)',
            meals: [...meals.children].map((meal) => meal.textContent), plus: [...meals.children].map((meal) => getComputedStyle(meal, '::after').content) }; }),
        yours: side('.mn-side.yours'), theirs: side('.mn-side.theirs'),
        form: { reads: [...form.children].map((node) => node.localName === 'ul' ? node.children.length : node.textContent), notice: getComputedStyle(form.querySelector('.mn-notice')).color, rows: [...form.querySelectorAll('li')].map(row), marks: [...form.querySelectorAll('small')].map((mark) => getComputedStyle(mark).color) },
        rules: [...document.querySelectorAll('.mn-rules > li')].map((rule) => [rule.querySelector('h3').textContent, rule.querySelector('p').textContent]),
        areas: [...document.querySelectorAll('ul.mn-areas > li')].map((area) => { const style = getComputedStyle(area); return [area.textContent, area.children.length, parseFloat(style.borderBottomWidth) > 0 && style.borderBottomStyle]; }),
        tested: [document.querySelector('.mn-tested').textContent, document.querySelectorAll('.mn-tested :is(.track, .bars, progress, meter)').length],
        chips: [...document.querySelectorAll('.mn-stack .chips li')].map((node) => node.textContent),
        built: ((list, paragraph) => [paragraph.textContent, paragraph.getBoundingClientRect().top >= list.getBoundingClientRect().bottom])(document.querySelector('.mn-stack .chips'), document.querySelector('.mn-stack .chips ~ p')),
        shopping: [...document.querySelectorAll('.mn-shopping p:not(.tag)')].filter((node) => !node.closest('.mn-list')).map((node) => node.textContent),
        email: (({ backgroundColor, color }) => [backgroundColor, color])(getComputedStyle(document.querySelector('#contacto a[href^="mailto:"]'))),
        anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target + ' ' + link.rel)), buttons: document.querySelectorAll('main :is(button, input, [role="checkbox"], [tabindex])').length };
    })()`);
    // Step 5: the copy in order over the warm band, which fades at its foot.
    assert.deepEqual([content.software, content.logo, content.buttons, content.title], [portfolio.software, 0, 0, 'Menú'], `${language}: "Software" in its colour, no logo, no control but the links`);
    assert.deepEqual(content.copy, ['kicker', 'h1', 'pitch', 'mn-facts', 'actions'], `${language}: the copy in order`);
    assert.deepEqual(content.band, [['rgb(22, 19, 17)', 'rgb(42, 29, 22)', 'rgb(74, 42, 26)'], true], `${language}: the warm band, fading into the page at its foot`);
    assert.deepEqual(content.words, language === 'es' ? ['Hablemos', 'Abrir Menú ↗', 'Ver el código en GitHub ↗', PROFILE.email, 'Volver al portfolio']
      : ["Let's talk", 'Open Menú ↗', 'View the code on GitHub ↗', PROFILE.email, 'Back to the portfolio'], `${language}: the buttons`);
    // Step 6: one list of three quiet lines, no box of figures; the second is the number of areas of step 13.
    assert.deepEqual([content.figures, content.list], [0, ['ul', true]], `${language}: no row of figures`);
    assert.deepEqual(content.facts, data.figures.map((figure) => [figure.value[language], `${figure.value[language]} ${figure.label[language]}`, true, true, TERRACOTTA, true, SOFT, true]), `${language}: each fact a line, its number in bold terracotta`);
    assert.deepEqual(content.facts.map(([number]) => number), ['1', '5', '0']);
    assert.equal(content.facts[1][0], String(content.areas.length), `${language}: the second fact counts the areas`);
    // Steps 5, 8 and 9: the four captures, each in its frame; only the hero's is on the portfolio.
    assert.deepEqual(content.steps, part('advisor').steps.map((step) => [step.lead[language], true, 'counter(stage)', TERRACOTTA, true]), `${language}: the four steps in rounded terracotta squares`);
    assert.deepEqual(content.window, ['menu.reimon.dev', 1, 1, 1], `${language}: the month in the site's window`);
    assert.deepEqual(content.frames, CAPTURES.map((shot) => [[`/${shot.src}`, shot.alt[language]]]), `${language}: each capture in its frame`);
    assert.deepEqual(content.frames.map(([[path]]) => [path === portfolio.hero, portfolio.images.includes(path)]), [[true, true], [false, false], [false, false], [false, false]], `${language}: only the hero's capture is the panel's`);
    // Step 10: the list, its totals added up from the meals as they read, the empty boxes, the "+" and the note.
    assert.deepEqual(content.note, [part('shopping').note[language], 'solid', GOLD], `${language}: the note, its rule in pale gold`);
    assert.deepEqual(content.needs.map(({ total }) => total), language === 'es' ? ['Cebolla 6', 'Huevos 9', 'Papa 8', 'Queso cremoso 300 g'] : ['Onion 6', 'Eggs 9', 'Potato 8', 'Soft cheese 300 g'], `${language}: the four items`);
    for (const [index, { total, bold, box, meals, plus }] of content.needs.entries()) {
      assert.deepEqual([bold, box], [true, true], `${language} ${total}: in bold, beside an empty box`);
      assert.deepEqual(meals, part('shopping').needs[index].uses.map((use) => `${use.recipe[language]} ${use.amount}`), `${language} ${total}: the meals behind it`);
      const amount = (text) => Number(text.match(/(\d+)(?: g)?$/)[1]);
      assert.equal(meals.reduce((sum, meal) => sum + amount(meal), 0), amount(total), `${language} ${total}: the sum of its meals`);
      assert.deepEqual(plus, meals.map((_, at) => (at < meals.length - 1 ? '" +" / ""' : 'none')), `${language} ${total}: joined by "+", none after the last`);
    }
    // Step 11: the merge: each side in its colour, the struck row, and the form with whose each row is.
    const rowsOf = (side) => side.rows.map((row) => [row.text[language], row.lost?.[language] ?? null, Boolean(row.lost)]);
    assert.deepEqual(content.yours, { who: merge.yours.who[language], ink: TERRACOTTA, rows: rowsOf(merge.yours) }, `${language}: the editor's side`);
    assert.deepEqual(content.theirs, { who: merge.theirs.who[language], ink: GOLD, rows: rowsOf(merge.theirs) }, `${language}: the other person's side`);
    assert.deepEqual(content.theirs.rows[0], language === 'es' ? ['Porciones: 6', 'queda la tuya', true] : ['Servings: 6', 'yours wins', true], `${language}: the row that loses`);
    assert.deepEqual(content.form.reads, [merge.result.who, merge.result.notice, merge.result.title].map((text) => text[language]).concat(7), `${language}: the form, its notice, the recipe and seven rows`);
    assert.equal(content.form.notice, GOLD, `${language}: the notice in pale gold`);
    assert.deepEqual(content.form.rows.map(([text, mark]) => (mark ? `${text.trim()} (${mark})` : text.trim())), language === 'es'
      ? ['Porciones: 8 (tuyo)', 'Zapallo 1,5 kg (tuyo)', 'Cebolla 3 (del otro)', 'Queso cremoso 200 g', 'Huevos 3', 'Sal a gusto', 'Nuez moscada (del otro)']
      : ['Servings: 8 (yours)', 'Pumpkin 1.5 kg (yours)', 'Onion 3 (theirs)', 'Soft cheese 200 g', 'Eggs 3', 'Salt to taste', 'Nutmeg (theirs)'], `${language}: the form's rows`);
    assert.deepEqual(content.form.marks, [TERRACOTTA, TERRACOTTA, GOLD, GOLD], `${language}: the marks in each side's colour`);
    // Steps 12 to 14: the rules, the areas by name only, the chips, the contact's button and the seven anchors.
    assert.deepEqual(content.rules, part('gates').cards.map((card) => [card.title[language], card.text[language]]), `${language}: the four rules`);
    assert.deepEqual(content.areas, part('tested').uses.map((area) => [area.name[language], 0, 'solid']), `${language}: the five areas, ruled`);
    assert.deepEqual([/\d/.test(content.tested[0]), content.tested[1]], [false, 0], `${language}: no count, bar, percentage or total`);
    assert.deepEqual(content.chips, part('stack').chips.map((chip) => chip[language]));
    assert.deepEqual([content.chips[0], content.chips.at(-1)], ['Svelte 5', 'AGPL-3.0']);
    assert.deepEqual(content.built, [part('stack').body[language], true], `${language}: the paragraph under the chips`);
    // Step 10: no other text in the section, so none says that the app shows the meals behind an amount.
    assert.deepEqual(content.shopping, [part('shopping').lead[language], part('shopping').note[language]], `${language}: the shopping section's lead and note, and no other paragraph`);
    assert.deepEqual(content.email, [TERRACOTTA, 'rgb(28, 18, 12)'], `${language}: the contact button's terracotta`);
    assert.deepEqual(content.anchors, ['../#menu', '#contacto', 'https://menu.reimon.dev/ _blank noopener noreferrer', 'https://github.com/neurohogar/meal-planner _blank noopener noreferrer', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#menu'], `${language}: seven links, two in a new tab`);

    // Steps 5 to 12, 15 and 16: the layout by width, day 17 and the texts clear of the open day's phone, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const m = await evaluate(`(() => {
        const of = (node) => node.getBoundingClientRect();
        const box = (selector) => of(document.querySelector(selector));
        const beside = (left, right) => box(left).right <= box(right).left && box(left).bottom > box(right).top && box(left).top < box(right).bottom;
        const under = (above, below) => box(below).top >= box(above).bottom;
        const middle = (rect) => (rect.left + rect.right) / 2;
        const place = (first, second, holder) => [beside(first, second), under(first, second) && (!holder || Math.abs(middle(box(second)) - middle(box(holder))) <= 1)];
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(of(node).top)); return tops.filter((top) => top === tops[0]).length; };
        const stacked = (selector) => { const all = [...document.querySelectorAll(selector)].map(of); return all.every((own, index) => !index || (own.left === all[0].left && own.top >= all[index - 1].bottom)); };
        const band = getComputedStyle(document.querySelector('.mn-hero'), '::before');
        const left = box('.mn-hero').left + parseFloat(band.left);
        const [month, day, window] = [box('.mn-window img'), box('.mn-day .droid'), box('.mn-window .browser')];
        // The marked day's cell ends at 666/1000 of the calendar's width and 611/920 of its height.
        const cell = { right: month.left + month.width * 0.666, bottom: month.top + month.height * 611 / 920 };
        const covered = [...document.querySelectorAll('main *')].filter((node) => !node.closest('.mn-screens') && [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()))
          .filter((node) => { const own = of(node); return own.width && own.left < day.right && own.right > day.left && own.top < day.bottom && own.bottom > day.top; }).map((node) => node.textContent);
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = of(node); return own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          band: [Math.abs(left) <= 1, Math.abs(left + parseFloat(band.width) - innerWidth) <= 1],
          turns: ['.mn-phone .droid', '.mn-tilt .droid', '.mn-day .droid', '.mn-window .browser'].map((selector) => Math.round(${YAW}(document.querySelector(selector)))),
          straight: ['.mn-phone .droid', '.mn-tilt .droid', '.mn-day .droid', '.mn-window .browser'].map((selector) => getComputedStyle(document.querySelector(selector)).transform === 'none'),
          hero: place('.mn-copy', '.mn-phone', '.mn-hero'), how: place('.mn-how .stages', '.mn-tilt', '.mn-how'), problem: place('.mn-problem > div', '.mn-problem > p'), shopping: place('.mn-shopping > div', '.mn-list'),
          facts: stacked('.mn-facts > li'), rules: inFirstRow('.mn-rules > li'),
          window: Math.round(window.width), flush: Math.abs(window.left - box('.mn-month').left) <= 0.5, over: [day.top < window.bottom && day.left < window.right, day.bottom > window.bottom, day.right - window.right],
          marked: day.left >= cell.right || day.top >= cell.bottom, covered,
          form: [beside('.mn-side.yours', '.mn-form') && beside('.mn-form', '.mn-side.theirs'), under('.mn-side.yours', '.mn-side.theirs') && under('.mn-side.theirs', '.mn-form')] };
      })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.band], [0, [], [true, true]], `${at}: the band edge to edge, no sideways scroll, nothing past the sides`);
      assert.deepEqual([m.hero, m.how, m.problem, m.shopping], Array(4).fill([wide, !wide]), `${at}: the hero, the steps, the problem and the shopping beside or under`);
      assert.deepEqual(m.turns.slice(0, 2), wide ? [-12, 10] : [0, 0], `${at}: the hero's phone turned toward the copy, the steps' the other way (${m.turns})`);
      assert.deepEqual(m.straight, [!wide, !wide, true, true], `${at}: the phones straight below 960px, the open day and the window always`);
      assert.deepEqual([m.facts, m.rules], [true, tablet ? 2 : 1], `${at}: the facts in one column, the rules two by two or one under the other`);
      // The page's column, less the open day's room from 960px.
      const column = Math.min(width, 1120) - (tablet ? 80 : 40);
      assert.deepEqual([m.window, m.flush], [wide ? column - 120 : column, true], `${at}: the month's window`);
      assert.deepEqual([m.over[0], m.over[1], wide ? m.over[2] > 0 : Math.abs(m.over[2]) <= 1], [true, true, true], `${at}: the open day over the window's foot, ${wide ? 'past' : 'flush with'} its right edge, hanging below it`);
      assert.deepEqual([m.marked, m.covered], [true, []], `${at}: Thursday 17 whole in view, no text under the open day's phone`);
      assert.deepEqual(m.form, [wide, !wide], `${at}: the form between the two sides or under them`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
      // Step 16: the audit above reads the declared colours; over the band, the notice and the phones' shadows the pixels themselves are read.
      if (['360x640', '390x844', '720x900', '960x900', '1366x768', '1920x1080'].includes(size)) {
        assert.deepEqual(await paintedContrast(), [], `${at}: contrast on the painted pixels`);
        await openPage(language, { size });
      }
    }

    // Step 9: on dense screens the calendar comes from a file at least as wide as the pixels it is drawn on.
    for (const [size, density] of [['1440x900', 1.5], ['1440x900', 2], ['390x844', 2], ['390x844', 3]]) {
      const [wide, high] = size.split('x').map(Number);
      await send('Emulation.setDeviceMetricsOverride', { width: wide, height: high, deviceScaleFactor: density, mobile: wide < 720 });
      // The browser picks the file as the page loads.
      await reload();
      const [drawn, file] = [await evaluate(`document.querySelector('.mn-window img').getBoundingClientRect().width`), await fileWidth(await evaluate(`document.querySelector('.mn-window img').currentSrc`))];
      assert.ok(file >= drawn * density, `${size} ${language} at density ${density}: the calendar, drawn on ${drawn * density}px, comes from a file of ${file}px`);
    }

    // Steps 10 and 14: a click on a box or a capture does nothing.
    await viewport('1440x900');
    await settle();
    const before = await evaluate(`document.querySelector('main').outerHTML`);
    for (const [selector, count] of [['.mn-box', 4], ['main img', 4]]) {
      assert.equal(await evaluate(`document.querySelectorAll('${selector}').length`), count, `${language}: ${selector}`);
      for (let index = 0; index < count; index++) {
        await evaluate(`document.querySelectorAll('[data-qa]').forEach((node) => node.removeAttribute('data-qa')); document.querySelectorAll('${selector}')[${index}].setAttribute('data-qa', ''); document.querySelector('[data-qa]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await clickOn('[data-qa]');
        assert.deepEqual(await evaluate(`(() => { document.querySelector('[data-qa]').removeAttribute('data-qa'); return [${ADDRESS}, document.querySelectorAll('dialog[open], .viewer:not([hidden])').length, document.querySelector('main').contains(document.activeElement)]; })()`), ['/menu/', 0, false], `${language}: clicking ${selector} ${index + 1} opens nothing`);
      }
    }
    assert.ok(before === await evaluate(`document.querySelector('main').outerHTML`), `${language}: the boxes stay empty`);

    // Step 16: one main landmark, the captures described, the lists read as lists, the merge in its order at both layouts, the decorations out of the tree, and every control by keyboard.
    for (const size of ['390x844', '1440x900']) {
      await viewport(size);
      await settle();
      const tree = await readerTree();
      assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
      assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), CAPTURES.map((shot) => shot.alt[language]).sort(), `${size} ${language}: the captures`);
      assert.deepEqual(tree.filter(({ role, name }) => role === 'checkbox' || /\+/.test(name)), [], `${size} ${language}: the boxes and the "+" are not read`);
      const said = tree.filter(({ role }) => role === 'StaticText').map(({ name }) => name.trim().toLowerCase());
      // Lower case: the tree gives the sides' names in the capitals the style draws.
      const order = [merge.yours.who, merge.theirs.who, merge.result.who, part('gates').cards[0].title].map((text) => said.indexOf(text[language].toLowerCase()));
      assert.ok(order.every((place, index) => place > (order[index - 1] ?? -1)), `${size} ${language}: the merge reads yours, theirs, the form, the rules (${order})`);
    }
    for (const [list, tag, items] of [['.mn-facts', 'UL', 3], ['.mn-how .stages', 'OL', 4], ['.mn-list', 'UL', 4], ['.mn-list > li ul', 'UL', 5], ['.mn-side.yours ul', 'UL', 2], ['.mn-side.theirs ul', 'UL', 3], ['.mn-form ul', 'UL', 7], ['.mn-rules', 'UL', 4], ['.mn-areas', 'UL', 5]]) {
      assert.deepEqual([await evaluate(`[document.querySelector('${list}').tagName, document.querySelector('${list}').children.length]`), await roleOf(list), await roleOf(`${list} > li:last-child`)], [[tag, items], 'list', 'listitem'], `${language}: ${list} reads as a list`);
    }
    await press('Escape');
    await evaluate(`scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.topbar .back').focus()`);
    const reached = [];
    for (let step = 0; step < 8; step++) {
      if (step) await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring`);
      reached.push(await evaluate(`[...document.querySelectorAll('a, button')].indexOf(document.activeElement)`));
    }
    assert.deepEqual([...reached].sort((a, b) => a - b), [...Array(8).keys()], `${language}: Tab reaches every control and nothing else`);
  }

  // Steps 5, 13 and 14: the two new tabs cannot reach back, the jump stays here, and the bdd-pipeline link and the last button lead inside the site.
  await open({ fresh: true, path: PATH });
  for (const [position, address] of [[2, 'https://menu.reimon.dev/'], [3, 'https://github.com/neurohogar/meal-planner']]) {
    const selector = `.mn-copy .actions a:nth-child(${position})`;
    await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const tab = await clickOpensTab(selector);
    assert.equal(tab.canAccessOpener, false, `${selector} cannot reach back`);
    assert.equal(await evaluate(`document.querySelector('${selector}').href`), address, `${selector} leads to ${address}`);
  }
  await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
  await clickOn('.mn-copy .actions a:first-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[${PATH_NAME}, location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight]`), ['/menu/', '#contacto', true]);
  for (const [selector, address] of [['.mn-tested .more', '/bdd-pipeline/'], ['#contacto .actions a:last-child', '/#menu']]) {
    await open({ path: PATH });
    await follow(selector);
    assert.equal(await evaluate(ADDRESS), address, `${selector} leads to ${address}`);
  }

  // Step 18: the CV entry after Mate, Tinta y Disparate, with no count and nothing unfinished, and the bdd-pipeline entry names Menú.
  const cv = readFileSync(join(DIST, 'cv.html'), 'utf8');
  const entry = cv.slice(cv.indexOf('Menú — recetas compartidas en tiempo real'), cv.indexOf('bdd-pipeline — CLI BDD'));
  for (const text of ['menu.reimon.dev', 'github.com/neurohogar/meal-planner', '2026', 'Svelte 5', 'TypeScript', 'Supabase', 'campo por campo. Con calendario del mes y lista de compras; probada con escenarios BDD y pgTAP.</p>']) assert.ok(entry.includes(text), `the Menú entry of cv.html names "${text}"`);
  assert.doesNotMatch(entry, /\d+ (?:escenarios|pruebas)|en desarrollo/, 'the Menú entry gives no count and nothing unfinished');
  for (const text of ['Gobierna Tareas Hogar, Menú, Germinator', 'reiBOT — bot de WhatsApp para grupos estudiantiles']) assert.ok(cv.includes(text), `cv.html names "${text}"`);
  assert.ok(cv.indexOf('Mate, Tinta y Disparate — sitio') < cv.indexOf('Menú — recetas'), 'the Menú entry follows Mate, Tinta y Disparate');
  // cv.pdf says the same, on two A4 pages.
  const pdf = join(profile, 'cv-menu.pdf');
  writeFileSync(pdf, Buffer.from(await (await fetch(`${ORIGIN}/${DELIVERY.cvPdf.es}`)).arrayBuffer()));
  // By lines of the sheet: the plain order may put the year, at the end of the title's line, before the title.
  const converted = spawnSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' });
  if (converted.status === 0) {
    const printed = converted.stdout.slice(converted.stdout.indexOf('Menú — recetas compartidas en tiempo real'), converted.stdout.indexOf('bdd-pipeline — CLI BDD')).replace(/\s+/g, ' ');
    for (const text of ['menu.reimon.dev', 'github.com/neurohogar/meal-planner', '2026', 'Svelte 5', 'TypeScript', 'Supabase', 'campo por campo. Con calendario del mes y lista de compras; probada con escenarios BDD y pgTAP.']) assert.ok(printed.includes(text), `the Menú entry of cv.pdf names "${text}"`);
    assert.doesNotMatch(printed, /\d+ (?:escenarios|pruebas)|en desarrollo/, 'the Menú entry of cv.pdf gives no count and nothing unfinished');
    assert.equal(converted.stdout.split('\f').filter((sheet) => sheet.trim()).length, 2, 'cv.pdf is two pages');
  }
  // `npm run check:cv`: two A4 sheets, the contact data and the QR.
  const checked = spawnSync(process.execPath, ['scripts/check-cv.mjs'], { encoding: 'utf8' });
  assert.equal(checked.status, 0, `check:cv: ${checked.stdout}${checked.stderr}`);
}, { seconds: 60, pdf: true });

flow('Flow 46 — Panels variety', async () => {
  // Each project panel's protagonist, and the copy it is set against.
  const HERO = { 'tareas-hogar': '.hero-phone .android', menu: '.hero-phone .android', disparate: '.mtd-desk', germinator: '.hero-phone .android', turnero: '.work-photo',
    reibot: '.art-figure', cinema: '.screen', 'curso-inicial': '.browser', 'centro-estudiantes': '.poster-photo', fau: '.bench-photo', friends: '.rb-frame', pyzza: '.browser' };
  const PROJECTS = ['bdd-pipeline', 'tareas-hogar', 'menu', 'disparate', 'germinator', 'ventiladores', ...Object.keys(HERO).slice(4)];
  const CHIPS = { 'bdd-pipeline': ['TypeScript', 'BDD / Gherkin', 'Mutation Testing'], ventiladores: ['Arch Linux', 'bcachefs', 'Docker', 'Tailscale', 'KiCad', 'Arduino', 'C++', 'PWM'],
    turnero: ['React', 'MySQL', 'Docker', 'Java'], reibot: ['Node.js', 'Express', 'MongoDB', 'Puppeteer'] };
  const measure = () => evaluate(`(() => { const HERO = ${JSON.stringify(HERO)}; const out = {};
    const box = (node) => node.getBoundingClientRect(); const mid = (rect) => (rect.left + rect.right) / 2;
    for (const [id, selector] of Object.entries(HERO)) {
      const section = document.getElementById(id); const own = box(section); const hero = box(section.querySelector(selector)); const title = box(section.querySelector('h2'));
      const lead = box(section.querySelector('.lead')); const button = section.querySelector('.to-page a');
      out[id] = { side: mid(hero) < mid(title) ? 'left' : 'right', above: hero.bottom <= title.top + 1, below: hero.top >= lead.bottom - 1,
        height: hero.height / own.height, width: hero.width / own.width,
        button: button ? [box(button).left >= lead.right - 1, box(button).top >= lead.bottom - 1] : null };
    }
    const card = box(document.querySelector('#turnero .work-copy')); const turnero = box(document.getElementById('turnero'));
    // The kiosk photo is read as the image: its box spans the panel from 960px. What it touches, its fades, its ground and what lies over it.
    const kiosk = document.querySelector('#turnero .work-photo img'); const photo = box(kiosk); const [holder, wash] = [getComputedStyle(kiosk.parentElement), getComputedStyle(kiosk.parentElement, '::after')];
    out.turnero.card = [card.left < mid(turnero), turnero.bottom - card.bottom < 120];
    out.turnero.photo = { left: Math.abs(photo.left - turnero.left) <= 1, right: Math.abs(photo.right - turnero.right) <= 1, foot: Math.abs(photo.bottom - turnero.bottom) <= 1, top: photo.top <= turnero.top + 1,
      // Its room reaches the card, and its foot too or, on a tall phone, no further from it than the fade it ends in, 16 % of its height.
      meetsCard: box(kiosk.parentElement).bottom >= card.top - 1 && photo.bottom >= card.top - .16 * photo.height, fades: getComputedStyle(kiosk).maskImage, washed: wash.backgroundImage !== 'none' || wash.backgroundColor !== 'rgba(0, 0, 0, 0)',
      ground: holder.backgroundImage, panel: getComputedStyle(document.getElementById('turnero')).backgroundColor };
    const stats = box(document.querySelector('#centro-estudiantes .poster-stats')); const copy = box(document.querySelector('#centro-estudiantes .poster-copy'));
    out['centro-estudiantes'].stats = [stats.left >= copy.right - 1, stats.top >= box(document.querySelector('#centro-estudiantes .lead')).bottom - 1];
    out.fau.proof = mid(box(document.querySelector('#fau .bench-proof'))) < mid(box(document.querySelector('#fau .order'))) ? 'left' : 'right';
    out.reibot.rises = box(document.querySelector('#reibot .rb-phone')).top >= box(document.querySelector('#reibot .to-page')).bottom - 1;
    return out; })()`);

  for (const language of ['es', 'en']) {
    await openIn(language, '');
    // Step 1: no bullets, feature lists, receipts or polaroids on any project panel; chips only where the spec keeps them.
    const less = await evaluate(`${JSON.stringify(PROJECTS)}.map((id) => { const section = document.getElementById(id);
      return [id, section.querySelectorAll('.why, .feats, .feature, .gains, .ticket, .polaroid, .polaroids, .screens, .strip, .thumbs, .lessons, .rb-prints').length,
        [...section.querySelectorAll('.chips li')].map((node) => node.textContent)]; })`);
    for (const [id, extra, chips] of less) {
      assert.equal(extra, 0, `${language} ${id}: no bullets, feature list, receipt, polaroids or thumbnails`);
      if (id === 'friends') assert.equal(chips.length, 5, `${language}: Restobar Friends keeps its five areas of work`);
      else assert.deepEqual(chips, CHIPS[id] ?? [], `${language} ${id}: its chips`);
    }

    // Step 2: at most one capture per panel, its protagonist shown.
    const one = await evaluate(`${JSON.stringify(PROJECTS)}.map((id) => [id, document.querySelectorAll('#' + id + ' [data-role="zoom"]').length]).concat(Object.entries(${JSON.stringify(HERO)}).map(([id, selector]) => [id + ' hero', ${SEEN}(document.querySelector('#' + id + ' ' + selector)) ? 1 : 0]))`);
    for (const [id, count] of one) {
      if (id.endsWith(' hero')) assert.equal(count, 1, `${language} ${id}: the protagonist shows`);
      else assert.ok(count <= 1, `${language} ${id}: ${count} captures`);
    }
    assert.ok(await evaluate(`${SEEN}(document.querySelector('#bdd-pipeline .loop')) && ${SEEN}(document.querySelector('#ventiladores .half-nas .art-figure svg')) && ${SEEN}(document.querySelector('#ventiladores .board'))`), `${language}: bdd-pipeline keeps its case, archnas and the fan controller their figures`);

    // Step 3: side by side from 960px; no two neighbours set the same kind of figure on the same side.
    for (const size of ['960x900', '1440x900']) {
      await viewport(size);
      await settle();
      const m = await measure();
      const at = `${size} ${language}`;
      assert.deepEqual(Object.fromEntries(['tareas-hogar', 'menu', 'disparate', 'germinator', 'reibot', 'curso-inicial', 'friends', 'pyzza'].map((id) => [id, m[id].side])),
        { 'tareas-hogar': 'left', menu: 'right', disparate: 'left', germinator: 'right', reibot: 'left', 'curso-inicial': 'right', friends: 'right', pyzza: 'left' }, `${at}: the figure's side`);
      const { photo } = m.turnero;
      assert.deepEqual([m.turnero.card, photo.left, photo.right, photo.foot, photo.washed], [[true, true], false, true, true, false], `${at}: the Turnero card at the bottom left, the photo at the right, on the panel's foot, with no wash`);
      assert.match(photo.fades, /^linear-gradient\(90deg, rgba\(0, 0, 0, 0\), rgb\(0, 0, 0\) \d+%\), linear-gradient\(rgba\(0, 0, 0, 0\), rgb\(0, 0, 0\) \d+%\)$/, `${at}: the Turnero photo fades at its left and at its top`);
      assert.ok(PLUM_GROUND.every((piece) => photo.ground.includes(piece)), `${at}: the Turnero's plum ground: ${photo.ground}`);
      const { areas, card } = await kioskOnPanel();
      assert.ok(areas.queues.left >= card.right, `${at}: the queues at the right of the Turnero's card`);
      assert.deepEqual([m.cinema.above, m.cinema.button[0]], [true, true], `${at}: the Cinema CEFI screen on top, the button at the right of the lead`);
      assert.deepEqual([m['centro-estudiantes'].above, m['centro-estudiantes'].stats[0]], [true, true], `${at}: the Student Union photo on top, the figures at the right of the copy`);
      assert.equal(m.fau.proof, 'left', `${at}: the Soporte técnico photo and tiles at the left of the work order`);
      const kinds = [['tareas-hogar', 'phone'], ['menu', 'phone'], ['disparate', 'window'], ['germinator', 'phone'], ['reibot', 'phone'], ['curso-inicial', 'window'], ['fau', 'photo'], ['friends', 'photo'], ['pyzza', 'window']];
      for (let index = 1; index < kinds.length; index++) {
        const [[before, kind], [after, next]] = [kinds[index - 1], kinds[index]];
        const sides = [before === 'fau' ? m.fau.proof : m[before].side, after === 'fau' ? m.fau.proof : m[after].side];
        if (kind === next && PROJECTS.indexOf(after) - PROJECTS.indexOf(before) === 1) assert.notEqual(sides[0], sides[1], `${at}: ${before} and ${after} put their ${kind} on different sides`);
      }
    }

    // Step 4: below 960px the copy and figure stack in each panel's order.
    for (const size of ['959x900', '768x1024', '390x844']) {
      await viewport(size);
      await settle();
      const m = await measure();
      const at = `${size} ${language}`;
      for (const id of ['tareas-hogar', 'menu', 'germinator']) assert.equal(m[id].below, true, `${at} ${id}: the copy, then the phone`);
      for (const id of ['disparate', 'curso-inicial', 'friends', 'pyzza', 'cinema', 'centro-estudiantes']) assert.equal(m[id].above, true, `${at} ${id}: the figure on top`);
      assert.equal(await evaluate(`document.querySelector('#fau .bench-photo').getBoundingClientRect().bottom <= document.querySelector('#fau h2').getBoundingClientRect().top + 1`), true, `${at} fau: the photo on top`);
      const { photo } = m.turnero;
      assert.deepEqual([photo.left, photo.right, photo.top, photo.meetsCard, photo.washed, photo.ground, photo.panel], [true, true, true, true, false, 'none', 'rgb(18, 10, 22)'], `${at}: the Turnero photo on top, edge to edge, down to its card`);
      assert.match(photo.fades, /^linear-gradient\(rgb\(0, 0, 0\) \d+%, rgba\(0, 0, 0, 0\)\)$/, `${at}: the Turnero photo fades at its foot`);
      const { areas, card } = await kioskOnPanel();
      assert.ok(areas.queues.bottom <= card.top, `${at}: the queues above the Turnero's card`);
      assert.equal(m.reibot.rises, true, `${at}: the reiBOT phone rises under the copy`);
      assert.equal(m.cinema.button[1], true, `${at}: Cinema CEFI: screen, title, lead, then the button`);
      assert.equal(m['centro-estudiantes'].stats[1], true, `${at}: Student Union: photo, copy, figures`);
    }

    // Step 5: the protagonist's share of its panel.
    const SHARES = { desktop: { 'tareas-hogar': 0.75, menu: 0.75, germinator: 0.5, pyzza: 0.4, cinema: 0.45, 'curso-inicial': 0.6 },
      tablet: { 'tareas-hogar': 0.4, menu: 0.35, germinator: 0.4, pyzza: 0.35, cinema: 0.35 }, phone: { 'tareas-hogar': 0.25, menu: 0.25, germinator: 0.25, pyzza: 0.25, cinema: 0.25, 'curso-inicial': 0.25 } };
    for (const [size, kind] of [['1024x768', 'desktop'], ['1440x900', 'desktop'], ['1920x1080', 'desktop'], ['768x1024', 'tablet'], ['390x844', 'phone'], ['360x640', 'phone']]) {
      await viewport(size);
      await settle();
      const m = await measure();
      for (const [id, least] of Object.entries(SHARES[kind])) assert.ok(m[id].height >= least - 0.005, `${size} ${language} ${id}: the protagonist is ${Math.round(100 * m[id].height)} % of the panel's height, at least ${100 * least} %`);
      if (kind === 'desktop') assert.ok(m.pyzza.width >= 0.55 - 0.005, `${size} ${language}: the Pyzza! window is ${Math.round(100 * m.pyzza.width)} % of the panel's width`);
    }
    await viewport('1440x900');
    await settle();

    // Step 7: one short page button per panel, each its own words, in this tab.
    const buttons = await evaluate(`${JSON.stringify(PAGE_BUTTON_PANELS)}.map((id) => { const link = document.querySelector('#' + id + ' .to-page a'); return [link.textContent, link.getAttribute('href'), link.target, link.classList.contains('btn')]; })`);
    assert.deepEqual(buttons, PAGE_BUTTON_PANELS.map((id) => [panel(id).page.label[language], panel(id).page.href, '', true]), `${language}: the page buttons`);
    assert.deepEqual(PAGE_BUTTON_PANELS.map((id) => panel(id).page.href), ['bdd-pipeline/', 'tareas-hogar/', 'menu/', 'disparate/', 'germinator/', 'turnero/', 'reibot/', 'cinema/', 'curso-inicial/', 'centro-estudiantes/', 'pyzza/']);
    for (const [text] of buttons) {
      assert.ok([...text].length <= 20 && text.endsWith('→'), `${language}: "${text}" is at most 20 characters with its arrow`);
      assert.doesNotMatch(text, /Ver el proyecto en detalle|See the project in detail/, `${language}: no generic label`);
    }
    assert.equal(new Set(buttons.map(([text]) => text)).size, buttons.length, `${language}: no two buttons read the same`);
  }

  // Steps 8 and 9: what left the panels lives on the project pages as still images, none on the portfolio; the polaroids, the phone version and the prints are gone.
  const GONE = /pizza-paparella|pizza-primera-venta|mtd-mobile|friends-sound|friends-show|menu-escritorio|polaroid|turnero-(monitor|puesto)/;
  await openIn('es', '');
  const portfolio = await evaluate(`Object.fromEntries([...document.querySelectorAll('section[id]')].map((section) => [section.id, [...section.querySelectorAll('img')].map((image) => new URL(image.src).pathname)]))`);
  const anywhere = Object.values(portfolio).flat();
  assert.doesNotMatch(await evaluate('document.documentElement.outerHTML'), GONE, 'the portfolio shows nothing that left the site');
  for (const [path, home] of [['tareas-hogar/', 'tareas-hogar'], ['menu/', 'menu'], ['disparate/', 'disparate'], ['germinator/', 'germinator'], ['turnero/', 'turnero'], ['cinema/', 'cinema'], ['pyzza/', 'pyzza'], ['centro-estudiantes/', 'centro-estudiantes'], ['reibot/', 'reibot'], ['curso-inicial/', 'curso-inicial'], ['bdd-pipeline/', 'bdd-pipeline']]) {
    await open({ path });
    const own = await evaluate(`({ images: [...document.querySelectorAll('main img')].map((image) => new URL(image.src).pathname), zoom: document.querySelectorAll('[data-role="zoom"], main button:not([data-role="chore"] button, [data-role="reset"], [data-role="swap"], .tn-queues button, .tn-desk button)').length,
      html: document.documentElement.outerHTML })`);
    // Only the panel's own capture may show again on its page.
    const shared = own.images.filter((src) => anywhere.includes(src) && !portfolio[home].includes(src));
    assert.deepEqual([shared, own.zoom], [[], 0], `${path}: its images are still, and none but its panel's capture is on the portfolio`);
    assert.doesNotMatch(own.html, GONE, `${path}: nothing that left the site`);
  }
  await open({ path: 'cinema/' });
  assert.deepEqual(await evaluate(`['cine-pelicula', 'cine-estadisticas'].map((name) => [...document.querySelectorAll('.cn-app .views img')].some((image) => image.src.includes(name)))`), [true, true], 'cinema/: the vote and the stats in "Las pantallas"');
  await open({ path: 'pyzza/' });
  // Step 8: the list of ingredients in the second window of how it is made, the Margarita's amounts as the bill, and the receipt, the recipes and the preparations nowhere (R55).
  assert.deepEqual(await evaluate(`[[...document.querySelectorAll('#app .browser img')].map((image) => image.getAttribute('src').includes('pyzza-ingredientes-lista')), document.querySelectorAll('.pz-slip dl:first-child > div').length, document.querySelectorAll('.ticket').length, /pyzza-(recetas|preparaciones)/.test(document.documentElement.outerHTML)]`),
    [[false, true], 10, 0, false], 'pyzza/: the list of ingredients and the bill, and nothing of what left the site');

  // Step 10: the printed portfolio keeps each protagonist and page button.
  await openIn('es', '');
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await evaluate(`Object.entries(${JSON.stringify(HERO)}).filter(([id, selector]) => !${SEEN}(document.querySelector('#' + id + ' ' + selector))).map(([id]) => id)
    .concat(${JSON.stringify(PAGE_BUTTON_PANELS)}.filter((id) => !${SEEN}(document.querySelector('#' + id + ' .to-page a'))).map((id) => id + ' button'))`);
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(printed, [], 'the print keeps every protagonist and page button');
});

// Step 11: what each size asks for.
const BOTH_IN_SIGHT = [...FIT_SIZES, '390x664', '430x932', '820x1180', '960x900', '1100x800', '1279x720', '1536x730', '2560x1440'];
const TITLE_ON_THE_PANEL = ['960x540', '1024x600', '1279x620'];
const QUEUES_IN_SIGHT = ['320x568', '768x768', '800x900', '900x1000', '959x1280', '960x480'];
flow('Flow 46 — Panels variety: the six queues of the Turnero in sight', async () => {
  const hidden = [];
  for (const language of ['es', 'en']) {
    await openIn(language, '#turnero');
    for (const size of [...BOTH_IN_SIGHT, ...TITLE_ON_THE_PANEL, ...QUEUES_IN_SIGHT]) {
      await viewport(size);
      await settle();
      await evaluate(`document.getElementById('turnero').scrollIntoView({ behavior: 'instant' })`);
      const kiosk = await kioskOnPanel();
      const at = `${size} ${language}`;
      assert.ok(kioskPart(widthOf(size)).every((side, index) => Math.abs(side - kiosk.part[index]) <= 1), `${at}: the photo shows x ${kiosk.part.join(' to ')} of the picture`);
      if (kiosk.hidden.queues) hidden.push(`${at}: the queues ${kiosk.hidden.queues}`);
      if (!QUEUES_IN_SIGHT.includes(size) && kiosk.hidden.title) hidden.push(`${at}: the title ${kiosk.hidden.title}`);
    }
  }
  assert.deepEqual(hidden, [], 'the queues and the title of the kiosk are in sight');
});

// Step 12: the photo's place while its file is on the way, and the file each screen downloads.
flow('Flow 46 — Panels variety: the kiosk photo while it loads', async () => {
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await network(true);
  try {
    // Where the photo is in its panel or its page, and on the page the buttons of its queues, once everything else that could move them is there.
    const placed = (selector, within) => evaluate(`(async () => { await document.fonts.ready; await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const photo = document.querySelector('${selector}'); const from = document.querySelector('${within}').getBoundingClientRect();
      return { loaded: photo.complete && photo.naturalWidth > 0, boxes: [photo, ...document.querySelectorAll('.tn-queues button')].map((node) => node.getBoundingClientRect()).map((own) => [own.left - from.left, own.top - from.top, own.width, own.height].map((value) => Math.round(value * 10) / 10)) }; })()`);
    for (const size of ['390x844', '1024x768', '1440x900']) for (const [address, selector, within, ready, shape] of [
      ['#turnero', KIOSK_IN.photo, '#turnero', KIOSK_IN.card, kioskShape(widthOf(size))], [TURNERO, '.tn-photo img', '.tn-hero', '.tn-desk', KIOSK_FILE[0] / KIOSK_FILE[1]]]) {
      const at = `${size} ${address}`;
      await open({ size });
      await send('Page.navigate', { url: 'about:blank' });
      hold(KIOSK_FILES);
      await send('Page.navigate', { url: `${ORIGIN}/es/${address}` });
      await requested(KIOSK_FILES);
      await until(() => evaluate(`document.readyState !== 'loading' && Boolean(document.querySelector('${ready}'))`), at);
      const before = await placed(selector, within);
      const [[, , width, height]] = before.boxes;
      assert.equal(before.loaded, false, `${at}: the photo's file is still on the way`);
      assert.ok(width > 300 && Math.abs(width / height - shape) < 0.01, `${at}: the photo has its shape before its file arrives: ${before.boxes[0]}`);
      await arrive(KIOSK_FILES);
      await until(async () => (await placed(selector, within)).loaded, 'the photo');
      assert.deepEqual((await placed(selector, within)).boxes, before.boxes, `${at}: the photo and the rows of its queues stay where they were when its file arrives`);
    }
  } finally {
    await network(false);
  }
  try {
    for (const [size, density, file] of [['390x844', 3, 'turnero-kiosk-1000.webp'], ['1440x900', 1, 'turnero-kiosk.webp']]) {
      for (const address of [{ hash: '#turnero' }, { path: 'turnero/' }]) {
        const before = requests.length;
        await open({ ...address, size, density });
        const asked = requests.slice(before).filter((url) => KIOSK_FILES.test(url)).map((url) => url.split('/').pop());
        assert.deepEqual([...new Set(asked)], [file], `${size} at ${density} pixels per point, ${address.path ?? address.hash}: the file it downloads`);
      }
    }
  } finally {
    await send('Network.setCacheDisabled', { cacheDisabled: false });
  }
});

// Every arrival of a page, recorded where the page reveals itself (R59): whether a view transition runs, the
// view-transition groups it animates with their durations, whether the module was loaded when it started, how it ended.
// The listener outlives a stay in the back/forward cache, so a page restored by the browser's back records too.
const TRANSITIONS = `(() => {
  window.__reveals = [];
  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    const entry = /import\\("([^"]+)"\\)/.exec(document.getElementById('arrival')?.textContent ?? '')?.[1];
    const loaded = () => Boolean(entry) && performance.getEntriesByName(new URL(entry, location.href).href).length > 0;
    const chain = () => [...document.querySelectorAll('.bd-case [data-row]')].map((row) => row.dataset.state);
    // The kiosk photo as it travels (step 3f), at the start, the middle and the end: the size of its group and of the two pictures of it that
    // cross inside, as pictures of their own proportion, and where the group stands. Read by moving its clock and putting it back, with no frame
    // drawn in between.
    const kiosk = () => {
      const moving = document.documentElement.getAnimations({ subtree: true }).filter((animation) => animation.effect?.pseudoElement === '::view-transition-group(tn-photo)');
      const clocks = moving.map((animation) => animation.currentTime);
      const places = [];
      const sizes = moving.length ? [0, 300, 599].map((time) => { moving.forEach((animation) => { animation.currentTime = time; });
        const { e, f } = new DOMMatrix(getComputedStyle(document.documentElement, '::view-transition-group(tn-photo)').transform); places.push([e, f]);
        return ['group', 'old', 'new'].map((piece) => { const { width, height } = getComputedStyle(document.documentElement, '::view-transition-' + piece + '(tn-photo)'); return [parseFloat(width), parseFloat(height)]; }); }) : [];
      moving.forEach((animation, index) => { animation.currentTime = clocks[index]; });
      const photo = ([...document.querySelectorAll('.tn-photo, .tn-photo img')].find((node) => getComputedStyle(node).viewTransitionName === 'tn-photo') ?? document.querySelector('#turnero .work-photo img'))?.getBoundingClientRect();
      return { sizes, places, end: photo && [photo.width, photo.height], stands: photo && [photo.left, photo.top] };
    };
    const record = { at: Date.now(), from: navigation.activation?.from?.url ?? null, transition: Boolean(transition), animations: [], flowing: [], done: !transition };
    window.__reveals.push(record);
    if (!transition) return;
    transition.ready.then(() => {
      record.animations = document.documentElement.getAnimations({ subtree: true }).filter((animation) => animation.effect?.pseudoElement)
        .map((animation) => [animation.effect.pseudoElement, animation.effect.getComputedTiming().duration]);
      record.flowing = [...document.querySelectorAll('.flowing')].map((node) => node.id);
      record.kiosk = kiosk();
      record.moduleAtStart = loaded();
      record.chainAtStart = chain();
    }, () => { record.skipped = true; });
    transition.finished.catch(() => {}).then(() => { record.chainAtEnd = chain(); record.done = true; });
  });
})()`;

// The network's delay, as DevTools' throttling sets it.
const latency = (delay) => send('Network.emulateNetworkConditions', { offline: false, latency: delay, downloadThroughput: -1, uploadThroughput: -1 });

// Flow 47 waits for hundreds of real transitions, so it runs in parts: for each language and size, one for
// each half of the pages and one for the trips from the hero's seal (steps 3i to 3k), and a last one, with no size, for step 6.
const HALVES = [1, 2];
const BY_THE_SEAL = 'by the seal';
const transitions = async (languages, sizes, half) => {
  const SHARED = {
    germinator: ['gm-caption', 'gm-kicker', 'gm-phone', 'gm-specs', 'gm-title'],
    reibot: ['rb-eye', 'rb-kicker', 'rb-phone', 'rb-rings', 'rb-title'],
    pyzza: ['pz-kicker', 'pz-title'],
    'centro-estudiantes': ['cs-kicker', 'cs-photo', 'cs-stats', 'cs-title'],
    'curso-inicial': ['ci-kicker', 'ci-seal', 'ci-title', 'ci-window'],
    cinema: ['cn-curtain-left', 'cn-curtain-right', 'cn-kicker', 'cn-screen', 'cn-title'],
    'bdd-pipeline': ['bd-ghost', 'bd-kicker', 'bd-logo', 'bd-loop', 'bd-title'],
    turnero: ['tn-card', 'tn-kicker', 'tn-photo', 'tn-title'],
    'tareas-hogar': ['th-kicker', 'th-phone', 'th-title'],
    menu: ['mn-kicker', 'mn-phone', 'mn-title'],
    disparate: ['md-kicker', 'md-title', 'md-window']
  };
  // The arrival after `since`, once its transition is over.
  const arrival = async (since, how) => {
    let last;
    await until(async () => { last = await evaluate(`window.__reveals?.at(-1) ?? null`).catch(() => null); return last && last.at >= since && last.done; }, `the arrival ${how}`, 8000);
    await settle();
    return last;
  };
  const groups = (record) => [...new Set(record.animations.map(([pseudo]) => /^::view-transition-group\((.+)\)$/.exec(pseudo)?.[1]).filter((name) => name && name !== 'root'))].sort();
  const durations = (record) => Object.fromEntries(record.animations.map(([pseudo, duration]) => [pseudo, duration]));
  // A transition with exactly these shared elements, travelling in 0.6 s while the rest crosses in 0.35 s.
  const travels = (record, names, how) => {
    assert.equal(record.transition && !record.skipped, true, `${how}: a view transition runs`);
    // A panel or a page that lost its names and a browser that dropped them give the same empty list: the rest tells them apart.
    assert.deepEqual(groups(record), names, `${how}: the shared elements, arriving from ${record.from} with ${record.flowing.join() || 'no panel'} named and these animations: ${record.animations.map(([pseudo]) => pseudo).join(' ') || 'none'}`);
    const timing = durations(record);
    assert.deepEqual([timing['::view-transition-old(root)'], timing['::view-transition-new(root)']], [350, 350], `${how}: the rest crosses in 0.35 s`);
    for (const name of names) assert.equal(timing[`::view-transition-group(${name})`], 600, `${how}: ${name} travels in 0.6 s`);
  };
  // Step 3f: the kiosk photo is never stretched, and it ends as the page has it. From 1280px both sides show it whole, so it only moves and scales.
  const keepsItsShape = ({ kiosk: { sizes, places, end, stands } }, size, how) => {
    assert.equal(sizes.length, 3, `${how}: the kiosk photo travels`);
    const shapes = sizes.map((pieces) => pieces.map(([width, height]) => width / height));
    for (const piece of [1, 2]) assert.ok(shapes.every((shape) => Math.abs(shape[piece] - shapes[0][piece]) < 0.01), `${how}: neither picture of the kiosk is stretched: ${shapes.map((shape) => shape[piece].toFixed(3))}`);
    if (widthOf(size) >= 1280) for (const shape of [...shapes.flat(), end[0] / end[1]]) assert.ok(Math.abs(shape - KIOSK_FILE[0] / KIOSK_FILE[1]) < 0.01, `${how}: the whole photo, at ${shape.toFixed(3)}`);
    for (const [width] of sizes.at(-1)) assert.ok(Math.abs(width - end[0]) < 2, `${how}: the kiosk photo ends ${width}px wide, and the page has it at ${end[0]}px`);
    assert.ok(stands.every((at, axis) => Math.abs(places.at(-1)[axis] - at) < 2), `${how}: the kiosk photo ends at ${places.at(-1)}, and the page has it at ${stands}: no jump`);
  };
  const via = async (how, go) => { const since = await evaluate('Date.now()'); await go(); return arrival(since, how); };
  const history = (step) => via(step < 0 ? 'back' : 'forward', () => evaluate(`history.go(${step})`));
  // Headless Chromium skips some cross-document transitions on its own (the arriving page gets none, and an
  // unhandled "Transition was skipped" no page code can catch), often several in a row. Served with no delay, some
  // ways skip more than with 30 ms of it and others less (in trials of 40 to 45 visits: the Germinator contact button 16
  // against 1, the bdd-pipeline panel button 2 against 18), so each way starts over from its first page, at most
  // eight times, switching between the two delays, before it counts. How many were skipped is printed, for the
  // manual run of this flow to weigh.
  const skips = [];
  const across = async (how, start, go) => {
    try {
      for (let tries = 1; ; tries++) {
        await latency(tries % 2 ? 0 : 30);
        await start();
        await sleep(1000);
        const record = await via(how, go);
        if (record.transition || tries === 8) return record;
        skips.push(how);
      }
    } finally {
      await latency(0);
    }
  };
  // The portfolio, placed on the panel, with no panel left carrying the shared names.
  const placedOn = async (home, how) => {
    const at = await evaluate(`({ path: ${PATH_NAME}, hash: location.hash, top: Math.round(document.getElementById(${JSON.stringify(home)}).getBoundingClientRect().top),
      flowing: document.querySelectorAll('.flowing').length })`);
    assert.deepEqual([at.path, at.hash, Math.abs(at.top) <= 2, at.flowing], ['/', `#${home}`, true, 0], `${how}: the portfolio placed on #${home}, nothing left lifted`);
  };
  const usable = async (id, language, how) => {
    const state = await evaluate(`({ path: ${PATH_NAME}, lang: document.documentElement.lang, sections: document.querySelectorAll('main section').length })`);
    assert.deepEqual([state.path, state.lang, state.sections > 3], [`/${id}/`, language, true], `${how}: the page whole, in the same tab`);
  };

  // Steps 3i to 3k: the pages cross with the fade alone wherever the bdd-pipeline panel is out of view, and its shared
  // elements still travel on every way back to it.
  const fromTheHero = async (language, size) => {
    const { back, sections } = projectPage('bdd-pipeline');
    const names = widthOf(size) < 720 ? SHARED['bdd-pipeline'].filter((name) => name !== 'bd-ghost') : SHARED['bdd-pipeline'];
    const home = back.href.split('#')[1];
    const at = `${language} ${size} the seal`;
    await openIn(language, '', size);
    const onHero = () => open({ size, scripts: [TRANSITIONS] });
    // Clicked where it stands: the visitor is on the hero.
    const seal = async () => { const loaded = once('Page.loadEventFired'); await clickOn('[data-role="site-seal"]'); await loaded; await settle(); };
    const onPage = async () => { await onHero(); await seal(); };
    const fades = (record, how) => { travels(record, [], how); assert.deepEqual(record.flowing, [], `${how}: no panel carries the names`); };
    const onPanel = async (id, how) => assert.deepEqual(await evaluate(`({ path: ${PATH_NAME}, top: Math.abs(Math.round(document.getElementById(${JSON.stringify(id)}).getBoundingClientRect().top)) <= 2, flowing: document.querySelectorAll('.flowing').length })`),
      { path: '/', top: true, flowing: 0 }, `${how}: the portfolio on ${id}`);

    // Step 3i: there, back and forward again.
    const there = await across(`${at} to the page`, onHero, seal);
    fades(there, `${at} to the page`);
    assert.equal(there.moduleAtStart, false, `${at}: the module loads once the transition is over`);
    assert.deepEqual(there.chainAtEnd, there.chainAtStart, `${at}: the chain stays as first painted while the pages cross`);
    await usable('bdd-pipeline', language, `${at} to the page`);
    fades(await across(`${at} browser back`, onPage, () => history(-1)), `${at} browser back`);
    await onPanel('hero', `${at} browser back`);
    fades(await across(`${at} forward`, async () => { await onPage(); await sleep(1000); await history(-1); }, () => history(1)), `${at} forward`);
    // Step 3j: the page's links to the other panels, and to the site itself.
    const uses = sections.find((section) => section.uses).uses;
    for (const [name, id] of [['Este sitio', 'hero'], ['Germinator', 'germinator'], ['Tareas Hogar', 'tareas-hogar'], ['Mate, Tinta y Disparate', 'disparate'], ['Menú', 'menu']]) {
      const row = uses.findIndex((use) => use.name.es === name) + 1;
      assert.ok(row, `the page links to ${name}`);
      fades(await across(`${at} ${name}`, () => open({ size, path: 'bdd-pipeline/', scripts: [TRANSITIONS] }), () => follow(`.bd-runs > li:nth-child(${row}) a`)), `${at} ${name}`);
      await onPanel(id, `${at} ${name}`);
    }
    // Step 3k: the page's ways back to its panel.
    for (const [way, selector] of [['back link', '.topbar .back'], ['contact button', `.cta a[href="${back.href}"]`]]) {
      const returned = await across(`${at} ${way}`, onPage, () => follow(selector));
      travels(returned, names, `${at} ${way}`);
      assert.deepEqual(returned.flowing, [home], `${at} ${way}: only its panel carries the names`);
      await placedOn(home, `${at} ${way}`);
    }
  };

  for (const language of languages) {
    for (const size of sizes) {
      if (half === BY_THE_SEAL) { await fromTheHero(language, size); continue; }
      for (const [id, shared] of Object.entries(SHARED).filter((_, at) => at % HALVES.length === half - 1)) {
        // The phones drop the panel's ghost (Flow 17), so on them the page's has nothing to travel from: it fades with the rest.
        const names = widthOf(size) < 720 ? shared.filter((name) => name !== 'bd-ghost') : shared;
        const { back } = projectPage(id);
        const home = back.href.split('#')[1];
        const at = `${language} ${size} ${id}`;
        await openIn(language, '', size);
        const onPanel = () => open({ size, hash: `#${home}`, scripts: [TRANSITIONS] });
        const onPage = async () => { await onPanel(); await follow(`#${home} .to-page a`); };
        // Steps 1, 3 and 3a to 3h: the panel's button; the module waits for the transition to end.
        const there = await across(`${at} panel button`, onPanel, () => follow(`#${home} .to-page a`));
        travels(there, names, `${at} to the page`);
        if (id === 'turnero') keepsItsShape(there, size, `${at} to the page`);
        assert.equal(there.moduleAtStart, false, `${at}: the module loads once the transition is over`);
        await usable(id, language, `${at} to the page`);
        // Step 3e: the role chain travels as the page first paints it, and plays only once the transition is over.
        if (id === 'bdd-pipeline') {
          assert.deepEqual(there.chainAtEnd, there.chainAtStart, `${at}: the chain stays as first painted while it travels`);
          assert.ok(there.chainAtStart.length && !there.chainAtStart.includes('working'), `${at}: the chain does not play while it travels`);
          await evaluate(`document.querySelector('.bd-case').scrollIntoView({ block: 'center', behavior: 'instant' })`);
          await until(() => evaluate(`Boolean(document.querySelector('.bd-case [data-row][data-state="working"]'))`), `${at}: the chain plays after the transition`);
        }
        // Step 2: every way back puts the same elements into their panel; forward travels again.
        const ways = [['back link', () => follow('.topbar .back')], ['contact button', () => follow(`.cta a[href="${back.href}"]`)], ['browser back', () => history(-1)]].map(([way, go]) => [way, onPage, go]);
        // Step 3c: and, on Curso Inicial's, the same ways with another group in view.
        if (id === 'curso-inicial') {
          const another = async () => { await onPage(); await write('T18B'); await inGroup('T18B', language, `${at}: T18B in view`); };
          ways.push(...ways.map(([way, , go]) => [`${way} with T18B in view`, another, go]));
        }
        // Step 3f: and, on the Turnero's, after taking a ticket and calling.
        if (id === 'turnero') {
          const served = async () => { await onPage(); await inRoom('F', 'call'); };
          ways.push(...ways.map(([way, , go]) => [`${way} after a ticket and a call`, served, go]));
        }
        for (const [way, start, go] of ways) {
          const returned = await across(`${at} ${way}`, start, go);
          travels(returned, names, `${at} ${way}`);
          if (id === 'turnero') keepsItsShape(returned, size, `${at} ${way}`);
          assert.deepEqual(returned.flowing, [home], `${at} ${way}: only its panel carries the names`);
          await placedOn(home, `${at} ${way}`);
          // Step 4: another panel and back: nothing out of place.
          await evaluate(`document.querySelector('section[id]').scrollIntoView({ behavior: 'instant' })`);
          await sleep(300);
          await evaluate(`document.getElementById(${JSON.stringify(home)}).scrollIntoView({ behavior: 'instant' })`);
          await until(async () => (await evaluate('location.hash')) === `#${home}`, `the address back on #${home}`);
          await placedOn(home, `${at} ${way}, scrolled away and back`);
        }
        const again = await across(`${at} forward`, async () => { await onPage(); await sleep(1000); await history(-1); }, () => history(1));
        travels(again, names, `${at} forward`);
        if (id === 'turnero') keepsItsShape(again, size, `${at} forward`);
        await usable(id, language, `${at} forward`);
        // Step 8: right after the transition, the toggle and the page's own jumps work (its links are the ways back above).
        await clickOn('[data-role="language-toggle"]');
        assert.notEqual(await page.language(), language, `${at}: the toggle works after the transition`);
        for (const { href } of headerButtons(projectPage(id)).filter((action) => action.href.startsWith('#'))) {
          const jump = `main :is(.actions, .th-start) a[href="${href}"]`;
          await evaluate(`document.querySelector(${JSON.stringify(jump)}).scrollIntoView({ block: 'center', behavior: 'instant' })`);
          await clickOn(jump);
          await until(async () => (await evaluate('location.hash')) === href, `${at}: the jump to ${href} works after the transition`);
        }
      }
    }
  }
  if (skips.length) console.log(`Flow 47: the browser skipped ${skips.length} transitions, each retried: ${skips.join('; ')}`);
  if (sizes.length) return;
  assert.deepEqual(Object.keys(SHARED).sort(), PAGES.map(({ id }) => id).sort(), 'every page shares elements with its panel: none is left with a plain crossfade');

  // Step 6: a direct visit runs no transition, and the page is whole at once.
  for (const id of Object.keys(SHARED)) {
    await open({ fresh: true, path: `${id}/`, scripts: [TRANSITIONS] });
    const direct = await evaluate('window.__reveals.at(-1)');
    assert.equal(direct.transition, false, `${id}/: a direct visit runs no transition`);
    await usable(id, 'es', `${id}/ direct`);
  }

  // Step 6: the panel's button opened in a new tab (a middle click): the page is there whole, with nothing animating and
  // no earlier page to travel from, and the portfolio stays where it was.
  for (const id of Object.keys(SHARED)) {
    const home = projectPage(id).back.href.split('#')[1];
    await open({ fresh: true, hash: `#${home}` });
    const { seen: opened } = await clickOpensTab(`#${home} .to-page a`, { button: 'middle', read: `({ path: ${PATH_NAME}, lang: document.documentElement.lang,
      sections: document.querySelectorAll('main section').length, earlier: history.length - 1,
      travelling: document.documentElement.getAnimations({ subtree: true }).filter((animation) => animation.effect?.pseudoElement?.startsWith('::view-transition')).length })` });
    assert.deepEqual([opened.path, opened.lang, opened.sections > 3, opened.earlier, opened.travelling], [`/${id}/`, 'es', true, 0, 0], `${id}/ in a new tab: whole, with no transition`);
    assert.equal(await evaluate(ADDRESS), `/#${home}`, `${id}/ in a new tab: the portfolio stays`);
  }
};
for (const language of ['es', 'en']) {
  for (const size of ['1440x900', '768x1024', '390x844']) {
    for (const half of HALVES) {
      flow(`Flow 47 — Transitions between a panel and its page: ${language} ${size}, ${half} of ${HALVES.length}`, () => transitions([language], [size], half), { seconds: 150 });
    }
    flow(`Flow 47 — Transitions between a panel and its page: ${language} ${size}, ${BY_THE_SEAL}`, () => transitions([language], [size], BY_THE_SEAL), { seconds: 45 });
  }
}
flow('Flow 47 — Transitions between a panel and its page: a direct visit and a new tab', () => transitions([], []));

// What a page shows in its first frame (R60): read in the last callback before the first paint, before any module runs.
const FIRST_FRAME = `(() => {
  requestAnimationFrame(() => {
    window.__first = { lang: document.documentElement.lang, title: document.title, toggle: Boolean(document.querySelector('[data-role="language-toggle"]:not([hidden])')), step: document.querySelector('[data-role="chore-step"]')?.textContent };
  });
})()`;

flow('Flow 48 — Language from the first frame', async () => {
  const titleOf = (id, language) => (id ? projectPage(id).documentTitle[language] : UI.title[language]);
  const pathOf = (id) => (id ? `${id}/` : '');
  // The first frame and the page once its module runs: the same language, the one the visit expects.
  const arrivesIn = async (language, id, how) => {
    const [first, now] = [await evaluate('window.__first'), await evaluate(`({ lang: document.documentElement.lang, title: document.title })`)];
    assert.ok(first, `${how}: the first frame was read`);
    assert.deepEqual([first.lang, first.title, first.toggle], [language, titleOf(id, language), true], `${how}: the first frame`);
    assert.deepEqual([now.lang, now.title], [language, titleOf(id, language)], `${how}: the language never changes in view`);
    // Step 2: the row of Tareas Hogar arrives at its first step, already in the language of the page.
    if (id === 'tareas-hogar') assert.equal(first.step, choreWords(language).steps[0], `${how}: the row in the first frame`);
  };

  for (const size of ['1440x900', '390x844']) {
    // Step 1: a clean profile arrives in Spanish.
    for (const id of [null, 'germinator', 'reibot', 'pyzza']) {
      await open({ fresh: true, size, path: pathOf(id), scripts: [FIRST_FRAME] });
      await arrivesIn('es', id, `${size} ${id ?? 'portfolio'} clean`);
    }

    // Step 2: English stored on the portfolio: every page, by its panel's button, directly and on reload, arrives in English.
    await openIn('en', '', size);
    await open({ size, scripts: [FIRST_FRAME] });
    await arrivesIn('en', null, `${size} portfolio direct`);
    await reload();
    await arrivesIn('en', null, `${size} portfolio reload`);
    for (const { id, back } of PAGES) {
      const home = back.href.split('#')[1];
      await open({ size, hash: `#${home}`, scripts: [FIRST_FRAME] });
      await follow(`#${home} .to-page a`);
      await arrivesIn('en', id, `${size} ${id} from its panel`);
      await open({ size, path: pathOf(id), scripts: [FIRST_FRAME] });
      await arrivesIn('en', id, `${size} ${id} direct`);
      await reload();
      await arrivesIn('en', id, `${size} ${id} reload`);
    }
  }

  // Step 3: a switch on a page is the language the portfolio arrives in, by the back link and by the browser's back button.
  await openIn('en');
  await open({ path: 'cinema/', scripts: [FIRST_FRAME] });
  await clickOn('[data-role="language-toggle"]');
  await follow('.topbar .back');
  await arrivesIn('es', null, 'back link from cinema/');
  await open({ hash: '#reibot', scripts: [FIRST_FRAME] });
  await follow('#reibot .to-page a');
  await clickOn('[data-role="language-toggle"]');
  const back = once('Page.loadEventFired');
  await evaluate('history.back()');
  await Promise.race([back, sleep(1500)]);
  await settle();
  await sleep(300);
  assert.deepEqual([await evaluate(PATH_NAME), await page.language(), await evaluate('document.title')], ['/', 'es', UI.title.es], 'the browser\'s back button returns to the address left, in its language');

  // Step 4: a browser that refuses storage: the links keep the language switched to.
  await open({ fresh: true, hash: '#reibot', scripts: [NO_STORAGE, FIRST_FRAME] });
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  await follow('#reibot .to-page a');
  await arrivesIn('en', 'reibot', 'refused storage');

  // Step 5: scripts off: each address in its language, whole and static, with the case still and the toggle a plain link.
  await openIn('en');
  await send('Emulation.setScriptExecutionDisabled', { value: true });
  try {
    for (const [language, id] of ['es', 'en'].flatMap((each) => [null, 'reibot', 'pyzza', 'bdd-pipeline', 'disparate', 'tareas-hogar', 'curso-inicial', 'turnero'].map((id) => [each, id]))) {
      // Not open(): its settling waits on the page's own scripts and frames, which never come with scripts off.
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/${language}/${pathOf(id)}` });
      await loaded;
      await sleep(300);
      const still = await evaluate(`({ lang: document.documentElement.lang, title: document.title, toggles: [...document.querySelectorAll('[data-role="language-toggle"]')].filter(${SEEN}).length,
        content: document.querySelectorAll('main section').length, images: [...document.querySelectorAll('main img')].length,
        case: [...document.querySelectorAll('[data-row]')].every((row) => row.dataset.state && row.dataset.state !== 'working') })`);
      assert.deepEqual([still.lang, still.title, still.toggles, still.content > 3, still.case], [language, titleOf(id, language), 1, true, true], `${language} ${id ?? 'portfolio'}: scripts off`);
      if (id) assert.ok(still.images > 0, `${language} ${id}: its images`);
      if (id === 'tareas-hogar') assert.deepEqual(await choreNow(), openRow(language, 0), `${language} ${id}: the row at its first step`);
      if (id === 'pyzza') assert.deepEqual(await menuNow(), menuOnArrival(language), `${language} ${id}: the menu at the 2021 prices`);
      if (id === 'curso-inicial') assert.equal((await inGroup('M7A', language, `${language} ${id}: the month of M7A`)).month.flat().filter(Boolean).length, 24, `${language} ${id}: its days`);
      if (id === 'turnero') { const { paper, large, list, date } = await roomNow(); assert.deepEqual([paper, large, list.length, date], ['L38', ['2', 'F11'], 6, ''], `${language} ${id}: the room as on arrival`); }
      // The case's own rows read as on the live page before any script: the approval in its dashed pill, no empty item left between rows.
      if (!id || id === 'bdd-pipeline') {
        assert.deepEqual(await evaluate(`[getComputedStyle(document.querySelector('.loop [data-row="approval"] span')).borderTopStyle, [...document.querySelectorAll('.loop > li')].filter((item) => !item.textContent.trim() && item.getClientRects().length).length]`),
          ['dashed', 0], `${language} ${id ?? 'portfolio'}: the case's rows as the page first paints them`);
      }
    }
    // The toggle followed as a link, and the address with no language sent to Spanish by its refresh.
    const linked = once('Page.loadEventFired');
    await send('Page.navigate', { url: `${ORIGIN}/en/reibot/` });
    await linked;
    await clickOn('[data-role="language-toggle"]');
    await until(async () => (await evaluate('location.pathname')) === '/es/reibot/', 'the toggle leads to the other address');
    for (const id of [null, 'menu']) {
      await send('Page.navigate', { url: `${ORIGIN}/${pathOf(id)}` });
      await until(async () => (await evaluate('location.pathname')) === `/es/${pathOf(id)}`, `/${pathOf(id)} sends to Spanish with scripts off`);
    }
  } finally {
    await send('Emulation.setScriptExecutionDisabled', { value: false });
  }

  // Step 6: the stylesheets arrive after the whole page, as on a slow first visit. Several times: what it guards against is a race.
  await openIn('en');
  await open({ scripts: [FIRST_FRAME] });
  const styles = /\.css$/;
  await network(true, '*.css*');
  try {
    for (const id of [null, 'tareas-hogar', 'turnero', null, 'tareas-hogar', 'turnero']) {
      hold(styles);
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/en/${pathOf(id)}` });
      await until(() => held.length === (id ? 2 : 1), 'the stylesheets asked for');
      await sleep(200);
      await arrive(styles);
      await loaded;
      await settle();
      await arrivesIn('en', id, `${id ?? 'portfolio'} with late stylesheets`);
      await clickOn('[data-role="language-toggle"]');
      assert.equal(await page.language(), 'es', `${id ?? 'portfolio'} with late stylesheets: the page is alive`);
      await clickOn('[data-role="language-toggle"]');
    }
  } finally {
    await network(false);
  }
}, { seconds: 70 });

flow('Flow 49 — Addresses with no language', async () => {
  // Opens an address as typed and waits for the page it sends to; what it asked for comes from the browser's own history.
  const sentFrom = async (address, target) => {
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: ORIGIN + address });
    await until(async () => (await evaluate(`document.readyState === 'complete' ? location.pathname + location.search + location.hash : ''`).catch(() => '')) === target, `${address} sent to ${target}`);
    await settle();
  };
  // Step 1: a first visit goes to Spanish, on the portfolio and on every project page, and keeps the query and the panel.
  await open({ fresh: true });
  await sentFrom('/', '/es/');
  for (const { id } of PAGES) await sentFrom(`/${id}/`, `/es/${id}/`);
  await sentFrom('/?from=card#germinator', '/es/?from=card#germinator');
  assert.ok(await evaluate(`Math.abs(document.getElementById('germinator').getBoundingClientRect().top) < 2`), 'the panel of the address is in view');

  // Step 2: with English picked they go to English, and an address with a language keeps its own.
  await clickOn('[data-role="language-toggle"]');
  await sentFrom('/', '/en/');
  for (const { id } of PAGES) await sentFrom(`/${id}/`, `/en/${id}/`);
  await sentFrom('/#menu', '/en/#menu');
  await sentFrom('/es/menu/', '/es/menu/');
  assert.equal(await page.language(), 'es', 'a Spanish address opens in Spanish');
  await sentFrom('/', '/en/');

  // Step 3: Back leaves the site at once: the address with no language is not in the way.
  const { entries, currentIndex } = await send('Page.getNavigationHistory');
  assert.deepEqual(entries.slice(currentIndex - 1).map(({ url }) => url), ['about:blank', `${ORIGIN}/en/`]);
});

// The words with a hyphen that must stay whole, and whether the end of a line cuts them in two, among the texts that show: any word
// of a title, and in the other texts the names that go on with a capital or a number (R14).
const HYPHENATED = '[\\p{L}\\d][\\p{L}\\d.]*(?:-[\\p{L}\\d.]*[\\p{L}\\d])+';
const WHOLE_WORDS = `(() => {
  const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  const words = [];
  while (walk.nextNode()) {
    const text = walk.currentNode;
    if (text.parentElement.closest('.sr-only')) continue;
    const title = text.parentElement.closest('h1, h2, h3, h4');
    for (const { index, 0: word } of text.data.matchAll(/${HYPHENATED}/gu)) {
      if (!title && !/-[\\p{Lu}\\d]/u.test(word)) continue;
      const range = document.createRange();
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      const lines = new Set([...range.getClientRects()].filter((box) => box.width > 1).map((box) => Math.round(box.top)));
      if (lines.size) words.push({ word, cut: lines.size > 1 });
    }
  }
  return words;
})()`;

flow('Flow 50 — Words with a hyphen', async () => {
  await open({ fresh: true });
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const path of ['', ...PAGES.map(({ id }) => `${id}/`)]) {
      await open({ path });
      for (const size of ['360x640', '390x844', '820x1180', '1280x720', '1440x900']) {
        await viewport(size);
        const words = await evaluate(WHOLE_WORDS);
        if (!path) assert.ok(words.length >= 3, `${size} ${language}: the portfolio shows ${words.length} words that stay whole`);
        assert.deepEqual(words.filter(({ cut }) => cut).map(({ word }) => word), [], `${size} ${language}/${path}: words cut at the hyphen`);
      }
    }
  }
  // Step 2: the word is copied as it is written.
  await open({ path: 'cinema/' });
  const copied = await evaluate(`(() => { const title = document.querySelector('#advisor-title'); getSelection().selectAllChildren(title); return getSelection().toString(); })()`);
  assert.equal(copied, 'From the line-up to the podium');
});

// The Mate, Tinta y Disparate page (R64): one of the workshop's meetings, on paper, whose fourth moment the visitor writes.
flow('Flow 51 — Mate, Tinta y Disparate project page', async () => {
  const PATH = 'disparate/';
  const data = projectPage('disparate');
  const { reading, debate, production, line } = data.moments;
  const FORMER = production.answer;
  const [CREAM, CREAM_DARK, MATE, MUSTARD] = ['rgb(240, 235, 216)', 'rgb(232, 224, 200)', 'rgb(45, 74, 45)', 'rgb(201, 146, 42)'];
  const openPage = projectPageAt(PATH);
  const EDGES = ['719x900', '720x900', '959x900', '960x900'];
  // Wider than the pieces of the clothesline take: its rope still reaches both sides.
  const WIDE = '2560x1440';
  // The four places of the answer: the field, the lines of the file with their class, the site's sheet and "Lo tuyo".
  const places = () => evaluate(`({ field: document.querySelector('[data-role="answer"]').value,
    file: [...document.querySelectorAll('[data-role="answer-file"] > span')].map((line) => [line.className, line.textContent, getComputedStyle(line).textDecorationLine === 'line-through']),
    shown: ['.md-reply', '.md-yours p'].map((place) => document.querySelector(place).textContent) })`);
  const formerly = (language) => ({ field: FORMER[language], file: [['kept', FORMER[language], false]], shown: [FORMER[language], FORMER[language]] });
  const published = (language, answer) => ({ file: [['removed', `- ${FORMER[language]}`, true], ['added', `+ ${answer}`, false]], shown: [answer, answer] });
  // The three places that show the answer, without the field.
  const besidesField = ({ field, ...others }) => others;
  const whatShows = async () => besidesField(await places());
  const emptied = async () => {
    await evaluate(`(() => { const field = document.querySelector('[data-role="answer"]'); field.scrollIntoView({ block: 'center', behavior: 'instant' }); field.focus(); field.select(); })()`);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
    assert.equal(await evaluate(`document.querySelector('[data-role="answer"]').value`), '', 'the field is empty');
  };
  const write = (text) => send('Input.insertText', { text });

  // Where each piece and sheet hangs: how far the rope passes from the paper's top edge at the middle of the piece
  // (negative above it), and whether its peg is there to hold both.
  const HANGS = `((piece, rope) => { const held = rope.getBoundingClientRect(); const { top } = piece.offsetParent.getBoundingClientRect(); const box = piece.getBoundingClientRect();
    const share = (box.left + box.width / 2 - held.left) / held.width; const peg = getComputedStyle(piece, '::before');
    return { from: held.top + held.height * 4 * share * (1 - share) - (top + piece.offsetTop), peg: [parseFloat(peg.top), parseFloat(peg.height)] }; })`;
  // The rope crosses the peg, above the paper's edge or a few pixels into it: no gap between them.
  const loose = (hung) => hung.filter(({ from, peg: [top, height] }) => !(top < 0 && from >= top && from <= Math.min(3, top + height))).map(({ what, from }) => `${what} ${from.toFixed(1)}px`);

  // Steps 1 and 2: from a clean profile, in Spanish and light; from the portfolio in English, the toggle and the way back.
  await openPage('es');
  assert.deepEqual(await evaluate(`[document.querySelector('.topbar .back').textContent.trim(), document.querySelector('.topbar [data-role="language-toggle"]').textContent.trim()]`), [data.back.label.es, 'EN']);
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  assert.deepEqual(await evaluate(`(() => { const box = document.querySelector('.topbar').getBoundingClientRect(); const toggle = document.querySelector('[data-role="language-toggle"]').getBoundingClientRect(); return [Math.round(box.top), toggle.top >= 0 && toggle.bottom <= innerHeight]; })()`), [0, true], 'the top bar is always in view');
  // All the words and descriptions of the page, to compare what the toggle leaves with a visit in that language.
  const everything = () => evaluate(`[document.title, document.querySelector('#app').textContent, ...[...document.images].map((image) => image.alt), ...[...document.querySelectorAll('[aria-label]')].map((node) => node.getAttribute('aria-label'))].join('|')`);
  const spanish = await everything();
  assert.deepEqual([await evaluate('document.title'), await evaluate(`document.querySelector('link[rel="icon"]').getAttribute('href').split('/').pop()`)], [data.documentTitle.es, 'icon.svg']);
  await openIn('en', '#disparate');
  assert.equal(await evaluate(`document.querySelector('#disparate .to-page a').textContent.trim()`), 'To the clothesline →');
  await follow('#disparate .to-page a');
  assert.deepEqual([await evaluate(PATH_NAME), await page.language(), await evaluate('document.title')], [`/${PATH}`, 'en', data.documentTitle.en]);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  assert.equal(await everything(), spanish, 'the toggle switches every string');
  await follow('.topbar .back');
  assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#disparate', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('disparate').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Every text of the data in this language, none of the other; no author, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    const own = pageStrings(data).filter((pair) => !pair.es.startsWith('El tendal, se desliza'));
    for (const pair of own) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github\.com|\/admin|\/login/i, `${language}: no author, phone, endpoint or repository`);
    assert.equal(hasForbiddenText(source), false);

    // Step 1: the grounds, the rings and the typefaces, drawn by the site's own files.
    const look = await evaluate(`(() => { const of = (selector) => { const { backgroundColor, backgroundImage } = getComputedStyle(document.querySelector(selector)); return [backgroundColor, backgroundImage.includes('repeating-radial-gradient')]; };
      return [['body'], ['.topbar'], ['.md-hero'], ['.md-debate'], ['.md-production'], ['.cta']].map(([selector]) => of(selector)); })()`);
    assert.deepEqual(look, [[CREAM, false], [MATE, false], [MATE, true], [CREAM_DARK, false], [MATE, true], [MATE, true]], `${language}: the grounds`);
    assert.deepEqual(await evaluate(`['.md-reading', '.md-tendal', '.md-colophon'].map((part) => { const { backgroundColor, backgroundImage } = getComputedStyle(document.querySelector(part)); return backgroundColor + ' ' + backgroundImage; })`), Array(3).fill(`${NO_FILL} none`), `${language}: the rest is on the cream`);
    // The typefaces hold no arrows nor the star of a mark: those few glyphs, and no letter, may come from the system.
    assert.deepEqual(await systemGlyphs(`(node.textContent.match(/[←→↗]/g) ?? []).length + (node.matches('.md-mark') ? 1 : 0)`), [], `${language}: no text falls back to another typeface`);
    // Step 5: the sentence struck stands over the other; the round logo, the closed palette, its colours and typefaces, in that order.
    assert.deepEqual(await evaluate(`(() => { const box = (node) => document.querySelector(node).getBoundingClientRect(); const logo = box('.md-logo img');
      const parts = ['.md-never', '.md-always', '.md-logo', '.md-closed', '.md-colours', '.md-letters'].map((part) => document.querySelector(part));
      return [parts.every((part, at) => !at || parts[at - 1].compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING), box('.md-never').bottom <= box('.md-always').top, Math.abs(logo.width - logo.height) < 1, getComputedStyle(document.querySelector('.md-logo img')).borderRadius]; })()`),
      [true, true, true, '50%'], `${language}: reading aloud`);
    for (const [selector, face] of [['.md-hero h1', /^PlayfairDisplay/], ['#lectura-title', /^PlayfairDisplay/], ['.md-always', /^PlayfairDisplay/], ['.md-draft', /^PlayfairDisplay/], ['.md-hero .pitch', /^DMSans/], ['.md-lead', /^DMSans/], ['.md-file pre code', /^JetBrainsMono/], ['.md-commit', /^JetBrainsMono/], ['.md-path', /^JetBrainsMono/], ['.md-colours code', /^JetBrainsMono/]]) {
      const drawn = await facesDrawn(selector);
      assert.ok(drawn.length && drawn.every(([name, served]) => served && face.test(name)), `${language}: ${selector} is drawn with ${JSON.stringify(drawn)}`);
    }

    // Steps 3 and 5 to 11: what each moment holds, in order.
    const content = await evaluate(`(() => { const text = (selector) => [...document.querySelectorAll(selector)].map((node) => node.textContent.trim());
      const size = (node) => parseFloat(getComputedStyle(node).fontSize); const always = document.querySelector('.md-always');
      return { marks: text('.md-mark'), titles: text('main h2'), copy: [...document.querySelector('.md-copy').children].map((node) => node.localName + '.' + (node.classList[0] ?? '')),
        label: [...document.querySelectorAll('.md-copy .kicker, .md-copy .kicker *')].map((node) => getComputedStyle(node).color), em: [document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).fontStyle],
        struck: getComputedStyle(document.querySelector('.md-never s')).textDecorationLine, largest: [...document.querySelectorAll('.md-reading *')].every((node) => node === always || size(node) < size(always)),
        colours: [...document.querySelectorAll('.md-colours li')].map((item) => [...item.children].map((part) => part.textContent || getComputedStyle(part).backgroundColor)), letters: text('.md-letters li'),
        draft: [...document.querySelector('.md-draft').children].map((node) => [node.localName, node.textContent]),
        tally: text('.md-tally'), sheets: text('.md-where'), commit: text('.md-commit, .md-path'), file: document.querySelector('.md-file pre').textContent, note: text('.md-note'),
        yours: text('.md-yours small'), pieces: [...document.querySelectorAll('.md-line li img')].map((image) => image.alt), made: text('.md-made'), region: document.querySelector('.md-line').getAttribute('aria-label'),
        broken: [...document.images].filter((image) => !image.naturalWidth).length,
        anchors: [...document.querySelectorAll('a:not([data-role="language-toggle"])')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target + ' ' + link.rel)), controls: document.querySelectorAll('main :is(button, input, textarea, [tabindex])').length,
        hidden: [...document.querySelectorAll('.md-rope')].every((rope) => rope.getAttribute('aria-hidden') === 'true'), live: document.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"], output').length }; })()`);
    assert.deepEqual(content.marks, Object.values(data.moments).map(({ mark }) => mark[language]), `${language}: the five marks`);
    assert.deepEqual(content.titles, [reading, debate, production, line, data.colophon, data.contact].map(({ title }) => title[language]), `${language}: the headings`);
    assert.deepEqual(content.copy, ['p.tag', 'p.kicker', 'h1.', 'p.pitch', 'p.actions'], `${language}: the first moment in order`);
    assert.equal(new Set(content.label).size, 1, `${language}: the label in one colour`);
    assert.deepEqual(content.em, ['y Disparate', 'italic']);
    assert.deepEqual([content.struck, content.largest], ['line-through', true], `${language}: the sentence struck, the other the largest`);
    assert.deepEqual(content.colours, reading.colours.map(({ name, hex, use }, at) => [[CREAM, MATE, MUSTARD][at], name[language], hex, use[language]]), `${language}: the three drops`);
    assert.deepEqual(content.letters, reading.letters.map(({ name, use }) => `${name[language]} ${use[language]}`), `${language}: the two typefaces`);
    assert.deepEqual(content.draft, debate.draft.flatMap(({ struck, now }) => [['del', struck[language]], ['ins', now[language]]]), `${language}: each struck part before what replaced it`);
    assert.deepEqual(content.tally, [language === 'es' ? 'Fue un solo commit: 126 líneas nuevas, 1.766 borradas.' : 'It was a single commit: 126 lines added, 1,766 deleted.']);
    assert.deepEqual(content.sheets, language === 'es' ? ['En el panel', 'En el repositorio', 'En el sitio'] : ['In the panel', 'In the repository', 'On the site']);
    assert.deepEqual(content.commit, ['CMS: editar Duda "duracion"', 'src/content/dudas/duracion.md'], `${language}: the commit and the path, the same in both`);
    assert.equal(content.file, `---\npregunta: ${production.question[language]}\norden: 4\n---\n${FORMER[language]}`, `${language}: the file`);
    assert.deepEqual([content.note, content.yours, content.region], [[production.note[language]], [line.yours[language]], line.region[language]]);
    assert.deepEqual(content.pieces, line.pieces.map(({ alt }) => alt[language]), `${language}: the clothesline in order`);
    assert.deepEqual(content.made, ['Astro · TypeScript · Decap CMS · Cloudflare Workers · GitHub Actions · GitHub Pages · Vitest · fast-check · Playwright']);
    assert.deepEqual([content.broken, content.controls, content.hidden, content.live], [0, 2, true, 0], `${language}: every image loads; the field and the clothesline are the only controls besides the links; the ropes are hidden, and nothing is a live region`);
    assert.deepEqual(content.anchors, ['../#disparate', '#contacto', 'https://disparate.com.ar/ _blank noopener noreferrer', '#produccion', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#disparate'], `${language}: seven links, one in a new tab`);

    // Steps 3, 4, 6, 7, 10 and 15: the layout at every size.
    for (const size of [...ALL_SIZES, ...EDGES, WIDE]) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      const m = await evaluate(`(() => { scrollTo({ top: 0, behavior: 'instant' });
        const of = (node) => (typeof node === 'string' ? document.querySelector(node) : node).getBoundingClientRect();
        const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        const lines = (node) => { const range = document.createRange(); range.selectNodeContents(node); return [...range.getClientRects()].filter((box) => box.width > 1); };
        const pieces = ['.md-flyer', '.md-window', '.md-card'].filter((piece) => ${SEEN}(document.querySelector(piece)));
        const texts = [...document.querySelectorAll('main *')].filter((node) => !node.closest('.sr-only, .md-hung, svg') && ${SEEN}(node) && [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim()));
        // How far the middle of a piece's top is from the rope above it: the curve hangs 4x(1 − x) of its sag.
        const gap = (piece, rope) => { const [own, held] = [document.querySelector(piece), of(rope)]; const x = parseFloat(getComputedStyle(own).getPropertyValue('--x')); const { top, height } = own.offsetParent.getBoundingClientRect();
          return Math.abs(top + own.offsetTop - (held.top + held.height * 4 * x * (1 - x))); };
        const strip = document.querySelector('.md-line'); const sheets = [...document.querySelectorAll('.md-sheet')].map(of);
        return { pieces: pieces.sort((a, b) => of(a).left + of(a).width / 2 - of(b).left - of(b).width / 2), gaps: pieces.map((piece) => gap(piece, '.md-hung .md-rope')),
          overlaps: pieces.flatMap((one, index) => pieces.slice(index + 1).filter((two) => over(of(one), of(two))).map((two) => one + ' ' + two)),
          address: pieces.filter((piece) => piece !== '.md-window' && over(of(piece), lines(document.querySelector('.md-window .addr'))[0])),
          covered: texts.filter((node) => pieces.some((piece) => lines(node).some((box) => over(box, of(piece))))).map((node) => node.textContent.slice(0, 30)), bar: pieces.every((piece) => of(piece).top >= of('.topbar').bottom - 1),
          wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = of(node); return own.width > 1 && !node.closest('.sr-only') && !node.parentElement.closest('.md-line') && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          strip: [of(strip).left, of(strip).right - innerWidth, strip.scrollWidth > strip.clientWidth],
          strung: ((held) => [held.left - of(strip).left + strip.scrollLeft, held.width - strip.scrollWidth])(of('.md-line .md-rope')),
          sheets: [sheets.every((box, index) => !index || box.left >= sheets[index - 1].right - 2), sheets.every((box, index) => !index || box.top >= sheets[index - 1].bottom)],
          row: ((node) => parseFloat(getComputedStyle(node).lineHeight) / parseFloat(getComputedStyle(node).fontSize))(document.querySelector('.md-draft')),
          small: [...document.querySelectorAll('a, button, textarea')].filter((node) => of(node).width < 44 || of(node).height < 44).map((node) => node.outerHTML.slice(0, 60)),
          // Step 3: the first rope runs from side to side, and the words go under what hangs from it, "y Disparate" on its own line.
          rope: [of('.md-hung .md-rope').left <= 1, of('.md-hung .md-rope').right >= document.documentElement.clientWidth - 1],
          under: pieces.every((piece) => of(piece).bottom <= of('.md-copy .md-mark').top + 1), line: of('.md-hero h1 em').top >= of('.md-hero h1').top + of('.md-hero h1').height / 3,
          // Step 4: what hangs on the sheets and on the clothesline; the title of the site inside the capture ends at
          // seven tenths of its width.
          hung: [...[...document.querySelectorAll('.md-line li')].map((piece, at) => ({ what: 'piece ' + (at + 1), ...${HANGS}(piece, document.querySelector('.md-line .md-rope')) })),
            ...(innerWidth >= 960 ? [...document.querySelectorAll('.md-sheet')].map((sheet, at) => ({ what: 'sheet ' + (at + 1), ...${HANGS}(sheet, document.querySelector('.md-production .md-rope')) })) : [])],
          ropes: [getComputedStyle(document.querySelector('.md-production .md-rope')).display !== 'none',
            [...document.querySelectorAll('.md-sheet')].map((sheet) => { const own = getComputedStyle(sheet, '::after'); return own.display !== 'none' && own.content !== 'none' && parseFloat(own.top) === 0 && parseFloat(own.borderTopWidth) > 0; }),
            [...document.querySelectorAll('.md-sheet')].every((sheet) => parseFloat(getComputedStyle(sheet, '::before').top) < 0)],
          lineOverlaps: [...document.querySelectorAll('.md-line li')].filter((piece, at, all) => at && over(of(all[at - 1]), of(piece))).length,
          cut: [strip.scrollHeight - strip.clientHeight, [...document.querySelectorAll('.md-line li img, .md-flyer img, .md-card img')].filter((image) => ${SEEN}(image.closest('figure, li'))).filter((image) => Math.abs(image.clientWidth / image.clientHeight / (image.naturalWidth / image.naturalHeight) - 1) > 0.02).map((image) => image.alt.slice(0, 30))],
          title: of('.md-flyer').left >= of('.md-window .browser img').left + of('.md-window .browser img').width * 0.7 || !over(of('.md-flyer'), of('.md-window')) }; })()`);
      assert.deepEqual(m.pieces, width >= 720 ? ['.md-flyer', '.md-window', '.md-card'] : ['.md-window', '.md-flyer'], `${at}: what hangs, from left to right`);
      assert.ok(m.gaps.every((gap) => gap < 2), `${at}: each piece on its rope (${m.gaps})`);
      assert.deepEqual([m.overlaps, m.address], [width >= 720 ? [] : ['.md-window .md-flyer'], []], `${at}: the flyer laps the window on phones only, never its address`);
      assert.deepEqual([m.covered, m.bar], [[], true], `${at}: no piece over a text or under the top bar`);
      assert.deepEqual([m.wide, m.past], [0, []], `${at}: no sideways scroll, nothing past the sides but what slides in the clothesline`);
      assert.ok(Math.abs(m.strip[0]) <= 1 && Math.abs(m.strip[1]) <= 1 && m.strip[2] === width < 1890, `${at}: the clothesline from side to side, sliding where it does not fit (${m.strip})`);
      assert.ok(m.strung.every((short) => Math.abs(short) <= 1), `${at}: the rope of the clothesline from one end of it to the other (${m.strung})`);
      assert.deepEqual(m.sheets, [width >= 960, width < 960], `${at}: the sheets side by side or one under the other`);
      assert.ok(m.row >= 1.3, `${at}: the lines of the corrected paragraph stay apart`);
      assert.deepEqual([m.rope, m.under, m.line], [[true, true], true, true], `${at}: the rope from side to side, the words under it, "y Disparate" on its own line`);
      assert.deepEqual(loose(m.hung), [], `${at}: each piece and sheet on its rope by its peg`);
      assert.deepEqual(m.ropes, [width >= 960, Array(3).fill(width < 960), true], `${at}: one rope for the three sheets, or a stretch for each`);
      assert.deepEqual([m.lineOverlaps, m.cut, m.title], [0, [0, []], true], `${at}: no piece over another on the clothesline, none cut, the flyer clear of the site's title`);
      if (size === '390x844') assert.deepEqual(m.small, [], `${at}: every target takes a finger`);
      assert.deepEqual(await evaluate(contrastAudit('main *')), [], `${at}: contrast`);
    }

    // Step 8: the live answer, with the keyboard.
    await viewport('1440x900');
    await settle();
    assert.deepEqual(await places(), formerly(language), `${language}: it opens on the former answer`);
    const asked = requests.length;
    await emptied();
    // Where the rest stands: what is over the sheets does not move, and the note stays at the same distance under them.
    const stands = () => evaluate(`(() => { const top = (part) => document.querySelector(part).getBoundingClientRect().top + scrollY; const sheets = document.querySelector('.md-sheets').getBoundingClientRect();
      return [...['#produccion-title', '.md-production .md-lead', '[data-role="answer"]', '.md-sheet'].map((part) => Math.round(top(part))), ...[...document.querySelectorAll('.md-sheet')].map((sheet) => Math.round(sheet.offsetLeft) + ' ' + Math.round(sheet.offsetWidth)), Math.round(top('.md-note') - (sheets.bottom + scrollY))]; })()`);
    const still = await stands();
    let soFar = '';
    for (const letter of 'Tres horas.') {
      await send('Input.dispatchKeyEvent', { type: 'char', text: letter });
      soFar += letter;
      assert.deepEqual(await whatShows(), published(language, soFar.trim()), `${language}: "${soFar}"`);
    }
    await emptied();
    await write('  Tres   horas,');
    await press('Enter');
    await write('con mate.  ');
    assert.deepEqual(await whatShows(), published(language, 'Tres horas, con mate.'), `${language}: line breaks and spaces joined`);
    for (const [what, text] of [['empty', ''], ['spaces', '   '], ['the former answer', FORMER[language]]]) {
      await emptied();
      if (text) await write(text);
      if (what === 'spaces') await press('Enter');
      assert.deepEqual(await whatShows(), besidesField(formerly(language)), `${language}, ${what}: the former answer, nothing struck`);
    }
    for (const size of ['1440x900', '390x844', '360x640']) {
      await viewport(size);
      await settle();
      for (const letter of ['a', 'W']) {
        await emptied();
        await write(letter.repeat(200));
        // Every line of what was typed stays inside its paper, and nothing widens the page.
        const long = await evaluate(`({ kept: document.querySelector('[data-role="answer"]').value.length, wide: document.documentElement.scrollWidth - innerWidth, out: ['.md-file .added', '.md-reply', '.md-yours p'].filter((place) => { const node = document.querySelector(place); const range = document.createRange(); range.selectNodeContents(node);
          const paper = node.closest('.md-sheet, .md-piece').getBoundingClientRect(); return [...range.getClientRects()].some((line) => line.left < paper.left - 1 || line.right > paper.right + 1 || line.bottom > paper.bottom + 1); }) })`);
        assert.deepEqual(long, { kept: 140, wide: 0, out: [] }, `${size} ${language}: 140 letters at most, inside every sheet`);
      }
    }
    await viewport('1440x900');
    await settle();
    await emptied();
    await write('Depende del grupo: a veces dos horas, a veces tres, y si el mate está bueno nadie mira el reloj.');
    assert.deepEqual(await stands(), still, `${language}: nothing moves but what the sheets grow`);
    await emptied();
    await write('<b>Hola</b>');
    assert.deepEqual([await whatShows(), await count('.md-production b, .md-yours b')], [published(language, '<b>Hola</b>'), 0], `${language}: typed characters, never HTML`);

    // Step 9: neither kept nor sent. Back is asked of the browser's own cache of whole pages, and a page it restores says so.
    assert.deepEqual(requests.slice(asked).filter((url) => !url.startsWith('data:')), [], `${language}: typing asks for nothing`);
    assert.doesNotMatch(await evaluate(`JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href])`), /Hola|Depende/, `${language}: typing stores nothing`);
    const typeAgain = async () => { await emptied(); await write('Tres horas.'); assert.deepEqual(await whatShows(), published(await page.language(), 'Tres horas.')); };
    await typeAgain();
    await reload();
    assert.deepEqual(await places(), formerly(language), `${language}: after a reload`);
    await typeAgain();
    await clickOn('[data-role="language-toggle"]');
    assert.deepEqual([await page.language(), await places()], [other, formerly(other)], `${language}: after a change of language`);
    await clickOn('[data-role="language-toggle"]');
    assert.deepEqual([await page.language(), await places()], [language, formerly(language)]);
    for (const way of ['.topbar .back', '.md-colophon .more']) {
      await typeAgain();
      await evaluate(`addEventListener('pageshow', ({ persisted }) => { window.__restored = persisted; })`);
      await follow(way);
      // Step 11: the colophon's link opens the page of bdd-pipeline.
      assert.equal(await evaluate(PATH_NAME), way === '.topbar .back' ? '/' : '/bdd-pipeline/', `${language}: where ${way} leads`);
      await evaluate('history.back()');
      await until(async () => (await evaluate(PATH_NAME).catch(() => '')) === `/${PATH}`, `${language}: Back from ${way}`);
      await settle();
      // The transition takes the clicks until it is over.
      await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: the transition back from ${way} ends`);
      assert.equal(await evaluate('window.__restored'), true, `${language}: Back from ${way} brings the page whole from the browser's cache`);
      assert.deepEqual(await places(), formerly(language), `${language}: after Back from ${way}`);
    }

    // Step 10: the clothesline with the keyboard: the page stays still.
    const strip = () => evaluate(`(() => { const strip = document.querySelector('.md-line'); const last = strip.querySelector('li:last-child').getBoundingClientRect(); return { left: strip.scrollLeft, whole: last.left >= 0 && last.right <= innerWidth, page: scrollX, ring: document.activeElement === strip }; })()`);
    await evaluate(`document.querySelector('[data-role="answer"]').focus()`);
    await press('Tab');
    assert.deepEqual([(await strip()).ring, await focusRingNow()], [true, true], `${language}: Tab reaches the clothesline`);
    for (let presses = 0; presses < 60 && !(await strip()).whole; presses++) { await press('ArrowRight'); await sleep(60); }
    await sleep(400);
    const there = await strip();
    assert.deepEqual([there.whole, there.left > 0, there.page], [true, true, 0], `${language}: the last piece whole in view, the page still`);
    for (let presses = 0; presses < 60 && (await strip()).left > 0; presses++) { await press('ArrowLeft'); await sleep(60); }
    assert.equal((await strip()).left, 0, `${language}: and back`);
    // The wheel and a finger slide it too, and the page does not move sideways.
    const overStrip = () => evaluate(`(() => { const node = document.querySelector('.md-line'); node.scrollLeft = 0; node.scrollIntoView({ block: 'center', behavior: 'instant' }); const box = node.getBoundingClientRect(); return { x: Math.round(box.width * 0.75), y: Math.round(box.top + box.height / 2) }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', ...await overStrip(), deltaX: 500, deltaY: 0 });
    await until(async () => (await strip()).left > 100, `${language}: the wheel slides the clothesline`);
    assert.equal((await strip()).page, 0, `${language}: the wheel leaves the page still`);
    await viewport('390x844');
    await settle();
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    try {
      const { y } = await overStrip();
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touchPoints([320, y]) });
      for (let x = 300; x >= 40; x -= 20) {
        await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touchPoints([x, y]) });
        await sleep(16);
      }
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await until(async () => (await strip()).left > 100, `${language}: a finger slides the clothesline`);
      assert.equal((await strip()).page, 0, `${language}: a finger leaves the page still`);
    } finally {
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }

    // Step 11: the contact's two buttons.
    await openPage(language);
    await evaluate(`document.querySelector('.cta a[href^="mailto:"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const mail = once('Page.frameRequestedNavigation');
    await clickOn('.cta a[href^="mailto:"]');
    assert.equal((await mail).url, `mailto:${PROFILE.email}`, `${language}: the button opens the email`);
    await follow('.cta a[href="../#disparate"]');
    assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#disparate', language]);

    // Step 13: the contrast as painted once something is typed, with the struck line and the highlighted one of the file.
    // Flow 8 measures the page as it opens.
    await reduceMotion(true);
    for (const size of PAINTED_SIZES) {
      await open({ path: PATH, size });
      await emptied();
      await write('Tres horas.');
      await evaluate('document.activeElement.blur()');
      assert.deepEqual(await paintedContrast(), [], `${size} ${language}: contrast as painted, the answer changed`);
    }
    await reduceMotion(false);

    // Step 14: the order of Tab, each with its ring, and what is read at the phone.
    await openPage(language);
    await open({ path: PATH, size: '390x844' });
    const visited = [];
    for (let step = 0; step < 10; step++) {
      await press('Tab');
      assert.equal(await focusRingNow(), true, `${language}: a visible focus ring, stop ${step + 1}`);
      // Mustard on the green grounds, the deep green on the cream ones (the clothesline and the colophon).
      assert.equal(await evaluate('getComputedStyle(document.activeElement).outlineColor'), step === 6 || step === 7 ? 'rgb(26, 46, 26)' : MUSTARD, `${language}: the ring stands on its ground, stop ${step + 1}`);
      visited.push(await evaluate(`(({ dataset, className, textContent }) => dataset.role ?? (className === 'md-line' ? className : textContent))(document.activeElement)`));
    }
    assert.deepEqual(visited, [data.back.label[language], 'language-toggle', ...data.actions.map(({ label }) => label[language]), 'answer', 'md-line', data.colophon.more.label[language], PROFILE.email, language === 'es' ? 'Volver al portfolio' : 'Back to the portfolio'], `${language}: the order of Tab`);
    const tree = await readerTree();
    const read = (role) => tree.filter((node) => node.role === role).map(({ name }) => name);
    assert.deepEqual([read('main').length, read('heading').length, await count('h1')], [1, 7, 1], `${language}: one main, a heading of the first level and one per part after it`);
    assert.ok(read('textbox').some((name) => name.startsWith(production.editor.answer[language])), `${language}: the field is named by its label`);
    assert.ok(read('region').includes(line.region[language]), `${language}: the clothesline is a region with a name`);
    for (const piece of [...Object.values(data.hung), reading.logo, ...line.pieces]) assert.ok(read('image').includes(piece.alt[language]), `${language}: "${piece.alt[language]}" is read, out of view or not`);
    assert.ok(tree.some(({ name }) => name === 'disparate.com.ar'), `${language}: the header of the window is read`);
    assert.deepEqual([read('deletion').length, read('insertion').length], [5, 4], `${language}: the struck sentence, the struck words and what replaced them`);
  }

  // Step 12: a piece and a sheet sway once under the pointer; with reduced motion they do not.
  for (const still of [false, true]) {
    await reduceMotion(still);
    await openPage('es');
    for (const selector of ['.md-flyer', '.md-window', '.md-card', '.md-editor', '.md-file', '.md-published', '.md-line li:nth-of-type(1)', '.md-line li:nth-of-type(3)']) {
      const { x, y } = await evaluate(`(() => { const node = document.querySelector('${selector}'); node.scrollIntoView({ block: 'center', behavior: 'instant' }); const box = node.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await sleep(100);
      assert.deepEqual(await evaluate(`document.querySelector('${selector}').getAnimations().map((animation) => animation.effect.getTiming().iterations)`), still ? [] : [1], `${selector} ${still ? 'stays still with reduced motion' : 'sways once'}`);
      // Once: it is over by itself, with the pointer still on it.
      await until(() => evaluate(`document.querySelector('${selector}').getAnimations().every((animation) => animation.playState === 'finished')`), `${selector} stops`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    }
  }
  await reduceMotion(false);
  await openPage('es');
  await emptied();
  const sheet = await evaluate(`(() => { const box = document.querySelector('.md-editor .md-where').getBoundingClientRect(); return { x: box.x + 10, y: box.y + box.height / 2 }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...sheet });
  await sleep(100);
  assert.equal(await evaluate(`document.querySelector('.md-editor').getAnimations().some((animation) => animation.playState === 'running')`), true, 'the sheet sways');
  await write('Tres horas.');
  assert.deepEqual(await places(), { field: 'Tres horas.', ...published('es', 'Tres horas.') }, 'its field can be typed in while it sways');

  // Steps 3 and 11: the links lead where they say; a piece opens nothing.
  await openPage('es');
  const tab = await clickOpensTab(`.md-copy a[href="${data.actions[1].href}"]`);
  assert.equal(tab.canAccessOpener, false, 'the live site cannot reach back');
  assert.ok(tab.url === '' || tab.url === 'about:blank' || tab.url.startsWith('https://disparate.com.ar'), `it goes to disparate.com.ar (${tab.url})`);
  await openPage('es');
  await clickOn('.md-copy a[href="#produccion"]');
  await until(() => evaluate(`Math.abs(document.querySelector('#produccion').getBoundingClientRect().top) < 80`), '"Colgar algo tuyo" goes to the fourth moment');
  await openPage('es');
  const visits = await evaluate('history.length');
  for (const piece of ['.md-flyer', '.md-window', '.md-card', '.md-logo', '.md-yours', ...[2, 3, 4, 5, 6].map((at) => `.md-line li:nth-of-type(${at})`)]) {
    await evaluate(`document.querySelector('${piece}').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })`);
    await clickOn(piece);
    assert.deepEqual([await evaluate(ADDRESS), await count('dialog[open]'), await evaluate('history.length'), await evaluate(`document.querySelector('${piece}').closest('a, button')`)], [`/${PATH}`, 0, visits, null], `${piece} opens nothing`);
  }
  await openPage('es');
  await clickOn('.md-copy a[href="#contacto"]');
  await sleep(300);
  assert.ok(await evaluate(`document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight`), '"Hablemos" goes to the contact');

  // Step 16: with scripts off the former answer stands, and typing changes nothing else.
  await send('Emulation.setScriptExecutionDisabled', { value: true });
  try {
    for (const language of ['es', 'en']) {
      const loaded = once('Page.loadEventFired');
      await send('Page.navigate', { url: `${ORIGIN}/${language}/${PATH}` });
      await loaded;
      await sleep(300);
      assert.deepEqual(await places(), formerly(language), `${language}: scripts off`);
      const shown = (await evaluate('document.body.textContent')).replace(/\s+/g, ' ');
      const texts = await evaluate(`[...document.querySelectorAll('main :is(h1, h2, p, li, a, small, b, code, del, ins)')].filter((node) => !node.closest('.sr-only, .md-card') && node.textContent.trim() && !(${SEEN})(node)).map((node) => node.textContent.slice(0, 30))`);
      assert.deepEqual(texts, [], `${language}: scripts off, every text shows`);
      for (const part of [data.pitch, reading.lead, debate.lead, production.note, line.lead, data.colophon.text, data.contact.title]) assert.ok(shown.includes(part[language]), `${language}: scripts off, "${part[language].slice(0, 30)}"`);
      await emptied();
      await write('Tres horas.');
      assert.deepEqual(await places(), { ...formerly(language), field: 'Tres horas.' }, `${language}: scripts off, typing changes the field alone`);
      const go = async (selector) => {
        await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        const arrived = once('Page.loadEventFired');
        await clickOn(selector);
        await arrived;
        // The transition takes the clicks until it is over.
        await until(() => evaluate(`!document.documentElement.matches(':active-view-transition')`), `${language}: scripts off, the transition ends`);
        await sleep(300);
      };
      const other = language === 'es' ? 'en' : 'es';
      await go('[data-role="language-toggle"]');
      assert.deepEqual([await evaluate(PATH_NAME), await page.language()], [`/${PATH}`, other], `${language}: scripts off, the language button`);
      await go('.topbar .back');
      assert.deepEqual([await evaluate(ADDRESS), await page.language()], ['/#disparate', other], `${language}: scripts off, the way back`);
    }
  } finally {
    await send('Emulation.setScriptExecutionDisabled', { value: false });
  }
}, { seconds: 75 });

// ---------- Run ----------

let passed = false;
try {
  await connect();
  passed = await workFlows(flows);
  // Each worker sees only the requests and errors of its own flows, so each one checks them, once the last has settled.
  await sleep(200);
  assert.deepEqual(foreignRequests(), [], 'the page fetched something outside the site');
  assert.deepEqual(problems, [], 'console errors or failed requests');
} catch (error) {
  passed = false;
  console.error(error);
} finally {
  socket?.close();
  server.close();
  await closeBrowser();
}
process.exit(passed ? 0 : 1);
