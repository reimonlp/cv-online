// Browser QA for the built site: serves dist/ over HTTP, drives a headless Chromium through the
// DevTools protocol with real keys and clicks, and checks the flows of qa/online-cv.md.
// Run `npm run build` first. Set CHROME_PATH to pick the browser binary.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { PANELS, PROFILE, UI, panel } from '../src/core/panels.mjs';
import { PAGES, pageStrings, projectPage } from '../src/core/pages.mjs';
import { caseRows } from '../src/core/pipeline.mjs';
import { BUILD, DELIVERY, FIT_SIZES, PUBLIC_LINKS, hasForbiddenText } from '../src/core/rules.mjs';
import { FIT_MEASURE, SETTLE, fitProblems, serve, startChromium } from '../scripts/browser.mjs';
import { assertFreshDist } from '../scripts/fresh-dist.mjs';

const DIST = resolve(BUILD.outputDir);

assertFreshDist();

// ---------- Static server ----------

const server = await serve(DIST);
const ORIGIN = server.origin;

// ---------- Browser ----------

const { browser, profile, port: devtoolsPort } = await startChromium('cv-qa-');

const problems = [];
const requests = [];
let socket;
let lastId = 0;
const pending = new Map();
const listeners = new Map();

function send(method, params = {}) {
  return new Promise((done, failed) => {
    pending.set(++lastId, (message) => (message.error ? failed(new Error(`${method}: ${message.error.message}`)) : done(message.result)));
    socket.send(JSON.stringify({ id: lastId, method, params }));
  });
}

function once(event) {
  return new Promise((done) => listeners.set(event, done));
}

async function evaluate(expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (exceptionDetails) throw new Error(`${exceptionDetails.exception?.description ?? exceptionDetails.text}\n${expression}`);
  return result.value;
}

async function connect() {
  const targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
  socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) pending.get(message.id)?.(message);
    listeners.get(message.method)?.(message.params);
    listeners.delete(message.method);
    if (message.method === 'Runtime.exceptionThrown') problems.push(message.params.exceptionDetails.exception?.description);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') problems.push(JSON.stringify(message.params.args));
    if (message.method === 'Fetch.requestPaused') intercept(message.params);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    if (message.method === 'Network.loadingFailed' && !message.params.canceled) problems.push(`failed request ${message.params.errorText}`);
  };
  await Promise.all(['Runtime.enable', 'Page.enable', 'Network.enable'].map((method) => send(method)));
}

// ---------- Page helpers ----------

async function viewport(size) {
  const [width, height] = size.split('x').map(Number);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 720 });
}

const settle = () => evaluate(SETTLE);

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
// A browser that refuses local storage (private browsing).
const NO_STORAGE = `(() => {
  const refuse = () => { throw new DOMException('denied', 'SecurityError'); };
  Object.defineProperty(window, 'localStorage', { get: refuse });
})()`;

// `path` is the page under the site's origin: the portfolio by default, a project page as 'bdd-pipeline/'.
async function open({ size = '1440x900', fresh = false, path = '', hash = '', scripts = [] } = {}) {
  await viewport(size);
  while (injected.length) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected.pop() });
  for (const source of scripts) injected.push((await send('Page.addScriptToEvaluateOnNewDocument', { source })).identifier);
  if (fresh) await send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'local_storage' });
  // Moving only the hash of the open page loads nothing, so leave it first.
  if (hash) {
    const left = once('Page.loadEventFired');
    await send('Page.navigate', { url: 'about:blank' });
    await left;
  }
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: `${ORIGIN}/${path}${hash}` });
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
  Plus: { key: '+', code: 'Equal', windowsVirtualKeyCode: 187, text: '+' },
  Zero: { key: '0', code: 'Digit0', windowsVirtualKeyCode: 48, text: '0' }
};

async function press(name) {
  const { text, ...key } = KEYS[name];
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key, ...(text ? { text } : {}) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  await sleep(60);
}

async function clickOn(selector) {
  const box = await evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  })()`);
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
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
  return nodes.filter((node) => !node.ignored).map((node) => ({ role: node.role?.value, name: String(node.name?.value ?? '') }));
}
const readerText = async () => (await readerTree()).map(({ name }) => name).join('\n');

// Seen on screen: laid out, and not squeezed into the one-pixel box that only screen readers use.
const SEEN = `((element) => { if (!element) return false; const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 2 && box.height > 2 && style.clipPath !== 'inset(50%)' && !element.closest('[hidden]'); })`;
const seen = (selector, index = 0) => evaluate(`${SEEN}(document.querySelectorAll(${JSON.stringify(selector)})[${index}])`);
const seenAll = (selector) => evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map(${SEEN})`);
const count = (selector) => evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`);

// A finger: touch events the way a phone sends them.
const touchPoints = (...points) => points.map(([x, y], id) => ({ x, y, id: id + 1 }));
async function tap(x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touchPoints([x, y]) });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// ---------- Flows ----------

const flows = [];
const flow = (name, check) => flows.push([name, check]);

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
  assert.deepEqual(['Asesor Informático', 'Desarrollo Web, Sistemas Linux & IoT', '25 años', '3 sistemas', 'Open source', 'Ver proyectos', 'Contactame'].filter((text) => !hero.includes(text)), []);
  assert.equal(await seen('#hero .portrait'), true, 'the 3D figure shows');
  const download = await evaluate(`(() => { const link = document.querySelector('#hero [data-role="cv-download"]');
    return { text: link.textContent.trim(), href: link.getAttribute('href'), download: link.hasAttribute('download') }; })()`);
  assert.deepEqual(download, { text: 'Descargar CV', href: DELIVERY.cvPdf, download: true });
  const pdf = await fetch(`${ORIGIN}/${DELIVERY.cvPdf}`);
  assert.equal(pdf.status, 200);
  assert.ok(Buffer.from(await pdf.arrayBuffer()).equals(readFileSync(DELIVERY.cvPdf)), 'served cv.pdf differs from the source');
  const broken = await evaluate(`[...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)`);
  assert.deepEqual(broken, []);
});

const panelAt = (id) => PANELS.findIndex((item) => item.id === id);

flow('Flow 2 — Language toggle', async () => {
  await open({ fresh: true });
  const label = () => evaluate(`document.querySelector('[data-role="language-toggle"]').getAttribute('aria-label')`);
  assert.equal(await label(), UI.language.label.es);
  assert.equal(await label(), 'Switch language to English');
  await scrollToPanel(panelAt('cinema'));
  const scrolled = await evaluate('scrollY');
  const spanishText = await evaluate('document.body.innerText');
  const spanishAlts = await evaluate(`[...document.images].map((image) => image.alt)`);
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  assert.equal(await label(), 'Cambiar el idioma a español');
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
  assert.ok(englishAlts.filter((alt, index) => alt && alt !== spanishAlts[index]).length >= 20, 'image descriptions switch to English');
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
  assert.deepEqual(phone, { title: 'reiBOT', status: panel('reibot').chat.status.es, input: panel('reibot').chat.input.es, pills: ['disparate.com.ar', 'disparate.com.ar'] }, 'reiBOT\'s phone and the Mate window read as in Spanish');
  assert.deepEqual([panel('reibot').chat.status.es, panel('reibot').chat.input.es], ['en línea', 'Mensaje']);
  // The Student Union class frame captions that are code-like names read the same in English; the other three translate.
  const captions = await evaluate(`[...document.querySelectorAll('#leadership .frames figcaption')].map((caption) => caption.textContent)`);
  const frames = panel('leadership').lessons.flatMap((course) => course.shots.map((shot) => shot.caption));
  assert.deepEqual(captions, frames.map((caption) => caption.en), 'the class frame captions in English');
  assert.deepEqual(frames.filter((caption) => caption.es === caption.en).map((caption) => caption.es), ['Git', 'Commits', 'CSS', 'WebSocket', 'socket.io', 'NAND'], 'captions that read the same in both languages');
  assert.deepEqual(captions.slice(5), ['Binary', 'Gates', 'NAND', 'Memory'], 'Binario, Compuertas and Memoria translate');
  await reload();
  assert.equal(await page.language(), 'en', 'English was not restored');
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'es');
  assert.equal(await label(), 'Switch language to English');
  await reload();
  assert.equal(await page.language(), 'es', 'Spanish was not restored');
});

flow('Flow 3 — One theme, dark', async () => {
  await open({ fresh: true });
  // Step 1: the corner holds the globe button only.
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('[data-role$="-toggle"]')].map((button) => button.dataset.role)`), ['language-toggle'], 'the globe button is the only corner control');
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
    assert.equal(await evaluate('location.href'), index === 0 ? `${ORIGIN}/` : `${ORIGIN}/#${PANELS[index].id}`, `address for panel ${index}`);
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
  for (const id of ['bdd-pipeline', 'neurohogar', 'disparate', 'proyectos', 'ventiladores', 'turnero', 'reibot', 'cinema', 'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas', 'conocimientos', 'formacion', 'contacto']) {
    await open({ hash: `#${id}` });
    await sleep(250);
    assert.equal(await evaluate(`Math.abs(document.getElementById(${JSON.stringify(id)}).getBoundingClientRect().top) < 2`), true, `#${id} starts on its panel`);
    assert.equal(await evaluate('location.hash'), `#${id}`);
  }
  assert.match(await evaluate(`document.querySelector('#neurohogar h2').textContent`), /Tareas Hogar/);
  assert.match(await evaluate(`document.querySelector('#proyectos h2').textContent`), /Germinator/);

  // Unknown or first-panel addresses start on the hero and keep the hash.
  for (const hash of ['#hero', '#no-panel']) {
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
});

flow('Flow 5 — Keyboard', async () => {
  await open({ fresh: true });
  await press('Tab');
  assert.equal(await page.focused(), 'language-toggle');
  const ring = await evaluate(`(() => { const style = getComputedStyle(document.activeElement); return style.outlineStyle + ' ' + style.outlineWidth; })()`);
  assert.equal(ring, 'solid 3px');
  await press('Enter');
  assert.equal(await page.language(), 'en');
  assert.equal(await page.focused(), 'language-toggle');
  await press('Space');
  assert.equal(await page.language(), 'es');
  await press('Tab');
  assert.notEqual(await page.focused(), 'language-toggle', 'the next Tab leaves the corner');
  assert.equal(await evaluate(`document.activeElement.closest('main') !== null`), true, 'and goes into the page');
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
  // Step 2: on both phones the nine Student Union class frames, the two course titles and the detail link measure at least 44 by 44, and the panel fits.
  for (const size of ['360x640', '390x844']) {
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('leadership'));
    const targets = await evaluate(`[...document.querySelectorAll('#leadership .frames [data-role="zoom"], #leadership .taught h3 a, #leadership .to-page a')]
      .map((control) => { const box = control.getBoundingClientRect(); return [control.tagName, Math.round(box.width), Math.round(box.height)]; })`);
    assert.equal(targets.length, 12, `${size}: nine frames, two titles and the detail link`);
    assert.deepEqual(targets.filter(([, width, height]) => width < 44 || height < 44), [], `${size}: every class frame and course title is at least 44 by 44`);
    assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `${size}: the panel fits one screen`);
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
        for (const [id, selector, expected] of [['proyectos', '#proyectos .phone [data-role="zoom"]', 6], ['neurohogar', '#neurohogar .to-page a', 1]]) {
          await scrollToPanel(panelAt(id));
          assert.deepEqual(await evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((control) => { const box = control.getBoundingClientRect();
            return ${SEEN}(control) && box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight; })`), Array(expected).fill(true), `${id} at 360x640 ${language}`);
        }
      }
    }
  }
  await viewport('844x390');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'landscape phone scrolls sideways');
  assert.equal(await seen('#proyectos .phone [data-role="zoom"]'), true, 'the landscape phone shows the captures');
  assert.equal(await count('#proyectos .phone [data-role="zoom"]'), 6);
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
// Every text under `root` that has less than 4.5 to 1 against what is painted behind it.
// `hidden` also audits the aria-hidden drawing, except the decorative outlined ghost.
const contrastAudit = (root, { hidden = false } = {}) => `(() => {
    ${COLOUR_TOOLS}
    return [...document.querySelectorAll(${JSON.stringify(root)})]
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()))
      // The Pyzza! wordmark is a logotype in its own colours, exempt from contrast (R11, R27).
      .filter((element) => !element.closest(${hidden ? "'#pizzas h2.wordmark, .ghost'" : `'[aria-hidden="true"], #pizzas h2.wordmark'`}) && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && !element.matches('.skip-link'))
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

flow('Flow 8 — Contrast', async () => {
  await open({ fresh: true });
  const audit = contrastAudit('main *');
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.deepEqual(await evaluate(audit), [], language);
  }
  await clickOn('[data-role="language-toggle"]');
});

flow('Flow 9 — Browser print', async () => {
  const notPrinted = ['.corner-controls', '[data-role="progress"]', '.hero .controls', '.hero .portrait', '.art-bg', '.ghost', '.fan', '.seam', '.contact .mark', '#reibot .eye', '#reibot .wa-head', '#reibot .wa-input'];
  const printed = ['#ventiladores .board', '#neurohogar .to-page a',
    '#fau .order li', '#fau .chips li', '#fau .scope li', '#fau .bench-photo img',
    '#disparate .mtd-flow li', '#disparate .chips li', '#disparate .gains li > span', '#disparate .mtd-desk img', '#disparate .mtd-phone img', '#disparate .mtd-desk .bar', '#disparate .mtd-phone .android',
    '#curso-inicial [data-role="zoom"] img', '#curso-inicial .bar', '#curso-inicial .chips li', '#curso-inicial .gains li > span',
    '#bdd-pipeline .chips', '#bdd-pipeline .roles span', '#turnero figcaption', '#cinema figcaption', '#pizzas .screens figcaption', '#pizzas .polaroid figcaption',
    '#pizzas .gains li > strong', '#pizzas .gains li > span', '#pizzas .ticket', '#pizzas .ticket dd', '#pizzas .polaroid img',
    '#reibot .feats li', '#reibot .chips li', '#reibot .to-page a', '#curso-inicial .to-page a', '#cinema .to-page a', '#pizzas .to-page a', '#leadership .to-page a', '#reibot .android', '#reibot .chat li', '#reibot .chat blockquote', '#neurohogar .chips', '#neurohogar .android', '#neurohogar .why li > span', '#bdd-pipeline .to-page a', '#proyectos .to-page a', '#proyectos .chips', '#proyectos .phone [data-role="zoom"]',
    '#leadership .taught h3', '#leadership .taught-meta', '#leadership .frames figure', '#leadership .frames figcaption', '#leadership .chips',
    '.bdd-mark.insignia', '#hero .bdd-mark.mini', '.built-badge', '.built-badge .count'];
  const sample = `({
    hidden: ${JSON.stringify(notPrinted)}.map((selector) => [selector, [...document.querySelectorAll(selector)].every((node) => node.getClientRects().length === 0)]).filter(([, hidden]) => !hidden).map(([selector]) => selector),
    panels: [...document.querySelectorAll('main > section')].filter((section) => getComputedStyle(section).display !== 'none').length,
    paper: getComputedStyle(document.body).backgroundColor,
    ink: getComputedStyle(document.querySelector('#turnero h2')).color,
    cut: ${JSON.stringify(printed)}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN})),
    costing: [...document.querySelectorAll('#pizzas [data-role="zoom"]')].filter((control) => control.getClientRects().length && ${SEEN}(control) && control.getAttribute('aria-label').includes(${JSON.stringify(panel('pizzas').app.alt.es)})).length,
    bullets: [...document.querySelectorAll('#neurohogar .why li, #proyectos .why li')].filter((item) => !(${SEEN})(item)).length,
    taught: { headings: [...document.querySelectorAll('#leadership .taught h3')].map((heading) => heading.textContent.replace(/\\s+/g, ' ').trim()),
      frames: document.querySelectorAll('#leadership .frames figure').length, captions: [...document.querySelectorAll('#leadership .frames figcaption')].map((caption) => caption.innerText) },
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
    assert.equal(result.bullets, 0, `${size}: every bullet prints`);
    assert.equal(result.costing, 1, `${size}: the Margarita costing capture prints once`);
    assert.deepEqual(result.taught.headings, panel('leadership').lessons.map((course) => `${course.title.es} · ${course.meta.es}`), `${size}: both course headings print with their meta`);
    assert.equal(result.taught.frames, 9, `${size}: the nine class frames print`);
    assert.deepEqual(result.taught.captions, panel('leadership').lessons.flatMap((course) => course.shots.map((shot) => shot.caption.es)), `${size}: with their captions`);
    assert.equal(result.rowsGreen, true, `${size}: the printed case is the finished one, every row green`);
    assert.equal(result.callouts, 0, `${size}: the FAU photo prints with no callout`);
    assert.equal(result.terminal, false, `${size}: nothing printed in the bdd-pipeline panel names a terminal`);
    assert.deepEqual(result.badges, ['neurohogar', 'menu', 'disparate', 'proyectos'].map((id) => [id, `${panel(id).scenarios}${UI.badge.scenarios.es}${UI.badge.verified.es}`, 'none', 'none', 'rgb(17, 17, 17)'].join(' | ')), `${size}: each badge prints its count and two lines in dark ink, with no box or shadow`);
    await send('Emulation.setEmulatedMedia', { media: '' });
  }
  assert.deepEqual(entries[0], entries[1], 'the result is the same from a desktop and a phone window');
  const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  const pdf = Buffer.from(data, 'base64').toString('latin1');
  const pages = pdf.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  assert.ok(pages >= PANELS.length / 2, `only ${pages} printed pages`);
  const sizes = new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(([, width, height]) => `${Math.round(width)}x${Math.round(height)}`));
  assert.deepEqual([...sizes], ['595x842'], 'pages are not A4 portrait');
  // Printing is not the distributed CV: the download link is.
  assert.equal(await evaluate(`document.querySelector('[data-role="cv-download"]').getAttribute('href')`), DELIVERY.cvPdf);
});

flow('Flow 10 — Contact, facts and links', async () => {
  await open({ fresh: true });
  for (const language of ['es', 'en']) {
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    const contact = await evaluate(`(() => { const section = document.querySelector('#contacto');
      return { lead: section.querySelector('.lead').textContent, mail: section.querySelector('[data-role="contact-email"]').getAttribute('href'),
        location: section.querySelector('.location').textContent, github: [...section.querySelectorAll('a[href*="github"]')].map((link) => link.getAttribute('href')) }; })()`);
    assert.deepEqual(contact, { lead: panel('contacto').lead[language], mail: `mailto:${PROFILE.email}`, location: panel('contacto').location[language], github: [PROFILE.github] });
    assert.equal(hasForbiddenText(await evaluate('document.documentElement.outerHTML')), false, `forbidden fact in ${language}`);
    assert.doesNotMatch(await evaluate('document.body.innerText'), /\bPHP\b|Clojure|27[- ](celdas|cell)|licenciado/i);
    const links = await evaluate(`[...document.querySelectorAll('a[href^="http"]')].map((link) => [link.getAttribute('href'), link.target, link.rel])`);
    assert.deepEqual(links.map(([href]) => href), PUBLIC_LINKS);
    // Independent of the data: eight in all, and neither the bdd-pipeline nor the Tareas Hogar repository (their project pages link them, the panels do not).
    assert.equal(links.length, 8, `${language}: eight links leave the site`);
    assert.ok(!links.some(([href]) => /bdd-pipeline|tareas-hogar/.test(href)), `${language}: no link to the bdd-pipeline or Tareas Hogar repository on the portfolio`);
    for (const id of ['bdd-pipeline', 'neurohogar']) assert.ok(!(await evaluate(`document.querySelector('#${id}').innerHTML`)).includes('github.com'), `${language}: the ${id} panel names no repository`);
    for (const [href, target, rel] of links) assert.ok(target === '_blank' && /\bnoopener\b/.test(rel), href);
  }
  await clickOn('[data-role="language-toggle"]');
  const channels = await evaluate(`(() => { const section = document.querySelector('#contacto');
    return { mail: section.querySelector('[data-role="contact-email"]').textContent, cv: section.querySelector('[data-role="contact-cv"]').getAttribute('href'),
      download: section.querySelector('[data-role="contact-cv"]').hasAttribute('download'), github: section.querySelector('[data-role="contact-github"]').textContent }; })()`);
  assert.equal(channels.mail.includes(PROFILE.email), true);
  assert.equal(PROFILE.email, 'contacto@reimon.dev');
  assert.equal(channels.cv, DELIVERY.cvPdf);
  assert.equal(channels.download, true);
  assert.ok(channels.github.includes('github.com/reimonlp'));
  // Each outside link opens a new tab that cannot reach back to the portfolio.
  await send('Target.setDiscoverTargets', { discover: true });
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
    assert.equal(targetInfo.type, 'page', PUBLIC_LINKS[index]);
    assert.equal(targetInfo.canAccessOpener, false, `${PUBLIC_LINKS[index]} can reach back to the portfolio`);
    await send('Target.closeTarget', { targetId: targetInfo.targetId });
  }
  await send('Target.setDiscoverTargets', { discover: false });
  // The detail links lead inside the site, in the same tab.
  assert.deepEqual(await evaluate(`['#bdd-pipeline', '#proyectos', '#neurohogar', '#menu', '#turnero', '#reibot', '#curso-inicial', '#cinema', '#pizzas', '#leadership'].map((id) => { const link = document.querySelector(id + ' .to-page a'); return [link.getAttribute('href'), link.hasAttribute('target')]; })`),
    [['bdd-pipeline/', false], ['germinator/', false], ['tareas-hogar/', false], ['menu/', false], ['turnero/', false], ['reibot/', false], ['curso-inicial/', false], ['cinema/', false], ['pyzza/', false], ['centro-estudiantes/', false]]);
  assert.equal(panel('contacto').lead.es, '25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.');
});

flow('Flow 11 — Static delivery', async () => {
  for (const file of ['index.html', 'bdd-pipeline/index.html', 'src/main.mjs', 'src/project.mjs', 'src/ui/project.css', 'src/ui/styles.css', 'assets/site/turnero-ced.webp', 'assets/fonts/space-700.woff2']) {
    assert.ok(existsSync(join(DIST, file)), `dist/${file} missing`);
  }
  assert.equal(readFileSync(join(DIST, 'CNAME'), 'utf8').trim(), BUILD.cname);
  assert.ok(!existsSync(join(DIST, 'server.mjs')));
  // The project pages and no other: the only folders are the pages', the code and the assets.
  assert.deepEqual(readdirSync(DIST, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort(), ['assets', 'bdd-pipeline', 'centro-estudiantes', 'cinema', 'curso-inicial', 'germinator', 'menu', 'pyzza', 'reibot', 'src', 'tareas-hogar', 'turnero']);
  assert.deepEqual(readdirSync(join(DIST, 'bdd-pipeline')), ['index.html']);
  for (const file of [DELIVERY.cvPdf, DELIVERY.cvHtml]) {
    assert.ok(readFileSync(join(DIST, file)).equals(readFileSync(file)), `dist/${file} differs from the source`);
  }
  // Opened here, so the flow also checks something when it runs alone.
  await open({ fresh: true });
  await evaluate('document.fonts.ready.then(() => true)');
  const foreign = requests.filter((url) => !url.startsWith(ORIGIN) && !url.startsWith('data:'));
  assert.deepEqual(foreign, [], 'the page fetched something outside the site');
  const fonts = await evaluate(`[...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '')))].sort()`);
  assert.deepEqual(fonts, ['Inter', 'JetBrains Mono', 'Space Grotesk']);
});

flow('Flow 12 — Title, link preview and favicon', async () => {
  await open({ fresh: true });
  const head = await evaluate(`(() => { const meta = (selector) => document.querySelector(selector)?.getAttribute('content');
    return { title: document.title, description: meta('meta[name="description"]'), image: meta('meta[property="og:image"]'),
      card: meta('meta[name="twitter:card"]'), icon: document.querySelector('link[rel="icon"]').href,
      touch: document.querySelector('link[rel="apple-touch-icon"]').href }; })()`);
  assert.equal(head.title, UI.title.es);
  assert.equal(head.description, UI.description.es);
  assert.equal(head.card, 'summary_large_image');
  assert.ok(head.image.startsWith(`https://${BUILD.cname}/`));
  for (const [url, type] of [[head.image.replace(`https://${BUILD.cname}`, ORIGIN), 'image/jpeg'], [head.icon, 'image/svg+xml'], [head.touch, 'image/png']]) {
    const response = await fetch(url);
    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get('content-type'), type, url);
  }
});

flow('Flow 13 — Screenshot viewer', async () => {
  const viewer = () => evaluate(`(() => { const dialog = document.querySelector('[data-role="viewer"]'); const image = dialog?.querySelector('.viewer-image');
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
  const shot = '#neurohogar [data-role="zoom"]';
  const full = panel('neurohogar').shots[0].src;

  await open({ fresh: true, hash: '#neurohogar' });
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
  assert.equal(state.src, panel('cinema').app.src);
  await press('Escape');
  await clickOn('[data-role="language-toggle"]');
  await scrollToPanel(panelAt('neurohogar'));
  await clickOn(shot);
  await sleep(250);
  state = await viewer();
  assert.equal(state.title, panel('neurohogar').shots[0].caption.en);
  assert.equal(state.hint, UI.viewer.hint.en);
  assert.deepEqual(state.buttons, ['−|Zoom out', '+|Zoom in', '×|Close']);
  await press('Escape');
  await clickOn('[data-role="language-toggle"]');

  // Step 7: which pictures open the viewer. The Pyzza! costing capture is drawn in two places, one per size: count the one shown.
  const openers = await evaluate(`[...document.querySelectorAll('[data-role="zoom"]')].filter((button) => button.getClientRects().length).map((button) => button.closest('section').id)`);
  assert.equal(openers.length, 32, 'thirty-two screenshots in all');
  assert.deepEqual(Object.fromEntries([...new Set(openers)].map((id) => [id, openers.filter((other) => other === id).length])),
    { turnero: 3, neurohogar: 3, menu: 2, proyectos: 6, cinema: panel('cinema').shots.length + 1, 'curso-inicial': 1, leadership: 9, pizzas: panel('pizzas').shots.length + 1 });
  assert.equal(await count('.work-photo [data-role="zoom"], .polaroid [data-role="zoom"], .seal [data-role="zoom"], .board [data-role="zoom"], #formacion [data-role="zoom"], #hero [data-role="zoom"]'), 0);
  assert.equal(await evaluate(`[...document.querySelectorAll('.work-photo img, .polaroid img, .seal, .board, .avatar, #formacion img, #hero img')].filter((image) => image.closest('[data-role="zoom"]')).length`), 0, 'photos, logos, polaroids, the board render and the figure do not open');

  // Step 6: on a phone, a pinch zooms, a tap beside a zoomed screenshot keeps it open, a double tap fits it, a tap beside closes it.
  await open({ fresh: true, size: '390x844', hash: '#proyectos' });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await clickOn('#proyectos .phone [data-role="zoom"]');
  await sleep(250);
  state = await viewer();
  assert.equal(state.src, panel('proyectos').shots[0].src, 'the tapped phone opens');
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
});

flow('Flow 14 — Germinator captures', async () => {
  const captures = panel('proyectos').shots;
  const onScreen = `[...document.querySelectorAll('#proyectos .phone [data-role="zoom"]')].map((control) => { const box = control.getBoundingClientRect();
    return ${SEEN}(control) && box.left >= 0 && box.right <= innerWidth; })`;
  // Step 1: all six at every size of Flow 7 and on the landscape phone.
  await open({ fresh: true });
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('proyectos'));
    assert.deepEqual(await evaluate(onScreen), Array(6).fill(true), `six captures at ${size}`);
  }

  // Steps 2 and 3, with and without reduced motion.
  const motion = `(() => { const phones = [...document.querySelectorAll('#proyectos .phone')];
    return JSON.stringify({ phones: phones.map((phone) => [getComputedStyle(phone).opacity, getComputedStyle(phone).transform, getComputedStyle(phone).visibility, getComputedStyle(phone).display,
      phone.querySelector('img').getAttribute('src')]), running: document.getAnimations().filter((animation) => animation.effect?.target?.closest?.('#proyectos .phones')).length,
      indicators: document.querySelectorAll('#proyectos [role="tablist"], #proyectos .dots, #proyectos .indicator, #proyectos [aria-roledescription], #proyectos [aria-live]').length,
      sets: document.querySelectorAll('#proyectos .phone-set').length }); })()`;
  for (const reduced of [false, true]) {
    await reduceMotion(reduced);
    await open({ fresh: true, size: '1440x900', hash: '#proyectos', scripts: [CLOCK] });
    const before = await evaluate(motion);
    for (let second = 0; second < 30; second++) {
      await advance(1000);
      if (second === 10) await evaluate(`document.querySelector('#proyectos .phones').scrollIntoView({ behavior: 'instant' })`);
      if (second === 12) {
        const box = await evaluate(`(() => { const { x, y, width, height } = document.querySelector('#proyectos .phones').getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
      }
      if (second === 14) await evaluate(`document.querySelectorAll('#proyectos [data-role="zoom"]')[3].focus()`);
      if (second % 5 === 0) assert.equal(await evaluate(motion), before, `no capture alternates, fades or pauses (second ${second}, reduced motion ${reduced})`);
    }
    assert.equal(await evaluate(motion), before);
    const parsed = JSON.parse(before);
    assert.equal(parsed.indicators + parsed.sets, 0, 'there is no set indicator');
    assert.deepEqual(parsed.phones.map((phone) => phone[4]), captures.map((capture) => capture.src), 'six captures in reading order');
    assert.ok(parsed.phones.every(([opacity, , visibility, display]) => opacity === '1' && visibility === 'visible' && display !== 'none'));
  }
  await reduceMotion(false);

  // Step 3: Tab visits the six in reading order, Enter opens each.
  await open({ fresh: true, hash: '#proyectos' });
  await sleep(300);
  // The panel's detail button comes before the captures; Tab goes on from it.
  await evaluate(`document.querySelector('#proyectos .to-page a').focus()`);
  for (const [index, capture] of captures.entries()) {
    await press('Tab');
    assert.equal(await evaluate(`document.activeElement.querySelector('img')?.getAttribute('src')`), capture.src, `Tab ${index + 1} reaches ${capture.caption.es}`);
    await press('Enter');
    await sleep(250);
    assert.equal(await evaluate(`document.querySelector('[data-role="viewer"] .viewer-image').getAttribute('src')`), capture.src, `Enter opens ${capture.caption.es}`);
    assert.equal(await evaluate(`document.querySelector('[data-role="viewer"]').open`), true);
    await press('Escape');
    await sleep(150);
  }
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
  assert.ok(!names.split('\n').includes(narration), 'the narration line is hidden from the tree');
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
  await evaluate(`document.getElementById('neurohogar').scrollIntoView({ behavior: 'instant' })`);
  await clickOn('#neurohogar [data-role="zoom"]');
  await sleep(250);
  await press('Plus');
  const transition = await evaluate(`(() => { const style = getComputedStyle(document.querySelector('.viewer-image')); return [style.transitionDuration, new DOMMatrix(style.transform).a]; })()`);
  assert.equal(transition[0], '0s', 'the zoom has no transition');
  assert.ok(transition[1] > 1, 'the zoom jumps at once');
  await press('Escape');
  await reduceMotion(false);
});

flow('Flow 17 — What drops by screen size', async () => {
  const everywhere = { email: '.hero [data-role="hero-email"]', ghost: '#bdd-pipeline .ghost', chips: '#bdd-pipeline .chips', does: '#bdd-pipeline .roles span',
    pyzzaPolaroids: '#pizzas .polaroids', pyzzaDetails: '#pizzas .gains li > span',
    leadershipChips: '#leadership .chips', leadershipCaptions: '#leadership .frames figcaption',
    fauTiles: '#fau .scope', fauChips: '#fau .chips', mateFlow: '#disparate .mtd-flow', mateChips: '#disparate .chips', mateDetails: '#disparate .gains li > span',
    cursoChips: '#curso-inicial .chips', cursoDetails: '#curso-inicial .gains li > span', tareasDetails: '#neurohogar .why li > span', logos: '.bdd-mark, .built-badge',
    tareasHeads: '#neurohogar .why li:nth-child(-n + 2) > strong', menuDetails: '#menu .why li > span', menuHeads: '#menu .why li:nth-child(-n + 2) > strong', chatHeader: '#reibot .wa-head', quotes: '#reibot .chat blockquote' };
  const short = { tareasBullets: '#neurohogar .why li:nth-child(n + 3)', tareasChips: '#neurohogar .chips', menuBullets: '#menu .why li:nth-child(n + 3)', menuChips: '#menu .chips', germinatorBullets: '#proyectos .why li:nth-child(n + 3)', germinatorChips: '#proyectos .chips',
    turneroCaptions: '#turnero figcaption', cinemaCaptions: '#cinema figcaption', pizzaCaptions: '#pizzas .screens figure:nth-child(-n+3) figcaption', germinatorCaptions: '#proyectos figcaption',
    pyzzaReceipt: '#pizzas .ticket', reibotFeats: '#reibot .feats', reibotChips: '#reibot .chips', board: '#ventiladores .board' };
  const phone = new Set(['email', 'tareasDetails', 'menuDetails', 'ghost', 'chips', 'does', 'pyzzaPolaroids', 'pyzzaDetails', 'leadershipChips', 'leadershipCaptions',
    'fauTiles', 'fauChips', 'mateFlow', 'mateChips', 'mateDetails', 'cursoChips', 'cursoDetails']);
  const hiddenAt = (size) => {
    if (size === '844x390') return new Set();
    if (size === '360x640') return new Set([...phone, ...Object.keys(short)]);
    if (size === '390x844') return phone;
    return new Set();
  };
  const everything = { ...everywhere, ...short };
  const texts = {
    chips: panel('bdd-pipeline').stack.map((item) => item.es),
    fauTiles: panel('fau').tiles.map((tile) => tile.name.es), fauChips: panel('fau').tags.map((item) => item.es),
    mateFlow: panel('disparate').flow.map((step) => step.es), mateChips: panel('disparate').stack.map((item) => item.es),
    mateDetails: panel('disparate').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')),
    tareasDetails: panel('neurohogar').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')), reibotChips: panel('reibot').stack.map((item) => item.es), reibotFeats: panel('reibot').bullets.map((item) => item.es),
    cursoChips: panel('curso-inicial').stack.map((item) => item.es), cursoDetails: panel('curso-inicial').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')),
    menuDetails: panel('menu').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')), menuBullets: panel('menu').bullets.slice(2).map((item) => item.es.split(': ')[0]), menuChips: panel('menu').tags.map((item) => item.es),
    tareasBullets: panel('neurohogar').bullets.slice(2).map((item) => item.es.split(': ')[0]), tareasChips: (panel('neurohogar').stack ?? panel('neurohogar').tags).map((item) => item.es),
    germinatorBullets: panel('proyectos').bullets.slice(2).map((item) => item.es), germinatorChips: panel('proyectos').stack.map((item) => item.es),
    turneroCaptions: panel('turnero').shots.map((shot) => shot.caption.es), cinemaCaptions: panel('cinema').shots.map((shot) => shot.caption.es),
    pizzaCaptions: panel('pizzas').shots.map((shot) => shot.caption.es), germinatorCaptions: panel('proyectos').shots.map((shot) => shot.caption.es),
    pyzzaPolaroids: panel('pizzas').polaroids.flatMap((item) => [item.caption.es, item.alt.es]),
    pyzzaDetails: panel('pizzas').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')),
    pyzzaReceipt: [panel('pizzas').receipt.title.es, ...panel('pizzas').receipt.rows.map((row) => row.label.es), panel('pizzas').receipt.note.es], quotes: panel('reibot').chat.messages.filter((message) => message.quote).map((message) => message.quote.replace(/[*`]/g, '').split('\n')[0]),
    leadershipChips: panel('leadership').tags.map((item) => item.es),
    leadershipCaptions: panel('leadership').lessons.flatMap((course) => course.shots.map((shot) => shot.caption.es)),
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
    // Step 5: every link out and every app screenshot is on screen, wherever the page is scrolled to.
    // The Pyzza! costing capture is drawn twice, one copy per size: the copy a size does not render is not counted.
    const links = await evaluate(`[...document.querySelectorAll('a[href^="http"], [data-role="zoom"]')].filter((control) => !control.closest('#pizzas') || control.getClientRects().length).map((control) => { control.scrollIntoView({ block: 'center', behavior: 'instant' }); return ${SEEN}(control); })`);
    assert.equal(links.length, PUBLIC_LINKS.length + 32);
    assert.ok(links.every(Boolean), `links and screenshots on screen at ${size}`);
  }
  // The Tareas Hogar detail link shows at every size, and the panel names no repository (R41, R50).
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    assert.deepEqual(await seenAll('#neurohogar a'), [true], `${size}: the Tareas Hogar detail link shows`);
    assert.equal(await evaluate(`document.querySelector('#neurohogar a').getAttribute('href')`), 'tareas-hogar/');
    assert.equal(await evaluate(`document.querySelector('#neurohogar .repo')`), null, `${size}: no repository address`);
    assert.deepEqual(await seenAll('#bdd-pipeline a'), [true], `${size}: the bdd-pipeline detail link shows`);
  }

  // Step 6: what a trimmed size drops is still read by screen readers.
  await viewport('360x640');
  await settle();
  const tree = await readerTree();
  const names = tree.map(({ name }) => name).join('\n');
  const missing = Object.entries(texts).flatMap(([name, list]) => list.filter((text) => !names.toLowerCase().includes(text.trim().toLowerCase())).map((text) => `${name}: ${text}`));
  assert.deepEqual(missing, [], 'screen readers still get every trimmed text');
  assert.ok(!tree.some(({ role, name }) => role === 'link' && name.includes(panel('hero').jumps.contact.es)), 'the hero email button is not in the tree');
  for (const size of [...FIT_SIZES, '844x390']) {
    await viewport(size);
    const text = await readerText();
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
  assert.equal(await page.language(), 'es', 'the page opens again in Spanish');
  assert.equal(await page.theme(), undefined, 'and dark, the one theme');
  assert.deepEqual(problems.slice(reported), [], 'still no console errors');
});

// What the CV says about Pyzza! (R28): the claims, and the panel's worked examples that stay out of it.
const PYZZA_LINE = ['Pyzza!', 'costo real de cada receta', 'sus ingredientes (con su merma)', 'recetas dentro de recetas', 'cada una con su costo por unidad', 'la caja y el gas del horno',
  'los precios llevan fecha', 'se recalculan todas las recetas', 'margen ajustable', 'precio redondeado a $50', 'carta pública con foto y precio', 'las once pizzas'];
// What the CV says about the Student Union classes (R30): the claims of the presidency entry, case-exact.
const CLASSES_LINE = ['2023', 'Git', 'HTML/CSS', 'WebSocket', 'socket.io', 'Express', 'React', 'Organización de Computadoras', 'fullstack', 'más de 3.500 vistas'];
const PYZZA_EXAMPLES = ['Margarita', '165,76', '165.76', '500,46', '67,92', '74,84', '80 %', 'harina', 'cebolla'];

flow('Flow 19 — Printable CV', async () => {
  const line = 'credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)';
  const html = await fetch(`${ORIGIN}/${DELIVERY.cvHtml}`);
  assert.equal(html.status, 200);
  await open({ fresh: true });
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: `${ORIGIN}/${DELIVERY.cvHtml}` });
  await loaded;
  const cv = await evaluate(`({ text: document.body.innerText.replace(/\\s+/g, ' '), links: [...document.querySelectorAll('a')].map((link) => link.textContent + ' ' + link.href),
    presidency: [...document.querySelectorAll('.mini-card')].filter((card) => card.querySelector('.mini-title').textContent.includes('Presidente — Centro de Estudiantes'))
      .map((card) => ({ text: card.innerText.replace(/\\s+/g, ' '), links: card.querySelectorAll('a').length, lines: card.querySelectorAll('p').length })) })`);
  assert.ok(cv.text.includes(line), 'cv.html reads the masseur line');
  assert.ok(!cv.links.some((link) => /Aguas Grandes|instagram/i.test(link)), 'with no link on Aguas Grandes');
  // Step 2: the pizza venture entry has one line on what Pyzza! does, and none of the panel's worked examples.
  assert.ok(cv.text.includes('Emprendimiento propio de pizzas veganas'), 'the pizza venture entry');
  assert.ok(PYZZA_LINE.every((claim) => cv.text.includes(claim)), 'cv.html names what Pyzza! does');
  assert.ok(!PYZZA_EXAMPLES.some((example) => cv.text.includes(example)), 'cv.html names no Margarita figure, no onion at 80 % and no flour');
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
  const CLAIMS = ['TS, Flutter o Python', 'por rol', 'reabre la cadena', 'lo que cambió', 'Tareas Hogar, Menú, Germinator, Mate, Tinta y Disparate y este sitio'];
  assert.deepEqual(CLAIMS.filter((claim) => !entry.text.includes(claim)), [], 'cv.html: the bdd-pipeline entry claims');
  assert.ok(!entry.text.includes('integrada en Tareas Hogar'), 'cv.html: no longer "integrada en Tareas Hogar"');
  assert.deepEqual([entry.links, entry.mono], [0, ['github.com/reimonlp/bdd-pipeline']], 'cv.html: the repository in the unlinked monospaced style');
  const pdf = await fetch(`${ORIGIN}/${DELIVERY.cvPdf}`);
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
    assert.ok(!PYZZA_EXAMPLES.some((example) => converted.stdout.includes(example)), 'cv.pdf names no panel example');
    assert.ok(CLASSES_LINE.every((claim) => converted.stdout.replace(/\s+/g, ' ').includes(claim)), 'cv.pdf says the same about the classes');
    // The layout mode interleaves the two columns, so the entry's lines are read in the file's own order.
    const flat = spawnSync('pdftotext', [file, '-'], { encoding: 'utf8' }).stdout.replace(/\s+/g, ' ');
    assert.deepEqual([...CLAIMS, 'github.com/reimonlp/bdd-pipeline'].filter((claim) => !flat.includes(claim)), [], 'cv.pdf says the same about bdd-pipeline');
    assert.ok(!flat.includes('integrada en Tareas Hogar'), 'cv.pdf: no longer "integrada en Tareas Hogar"');
    assert.equal(converted.stdout.split('\f').filter((page) => page.trim()).length, 2, 'cv.pdf is still two pages');
    for (const kept of [PROFILE.email, 'Ligorria']) assert.ok(converted.stdout.includes(kept), `the CV still reads ${kept}`);
  }
});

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
async function network(on) {
  if (on) await send('Fetch.enable', { patterns: [{ urlPattern: '*/assets/site/*', requestStage: 'Request' }] });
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

const SHOTS = {
  pending: { name: 'th-pending', caption: panel('neurohogar').shots[0].caption.es, alt: panel('neurohogar').shots[0].alt.es },
  panel: { name: 'th-panel', caption: panel('neurohogar').shots[1].caption.es, alt: panel('neurohogar').shots[1].alt.es },
  history: { name: 'th-history', caption: panel('neurohogar').shots[2].caption.es, alt: panel('neurohogar').shots[2].alt.es }
};
const shotCentre = (caption, scope) => evaluate(`(() => { const figure = [...document.querySelectorAll(${JSON.stringify(`${scope} figure`)})].find((item) => item.querySelector('figcaption')?.textContent.trim() === ${JSON.stringify(caption)});
  const control = figure.querySelector('[data-role="zoom"]'); control.scrollIntoView({ block: 'center', behavior: 'instant' });
  const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
async function clickAt({ x, y }) {
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  await sleep(60);
}
const openShot = async (caption, scope = '#neurohogar') => clickAt(await shotCentre(caption, scope));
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

// Steps 1 and 9: the viewer opens at once with the blurry copy, and the sharp file takes its place in place.
async function blurryThenSharp(shot, what) {
  await hash('neurohogar');
  await until(() => evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the three screenshots on the page');
  hold(fullOf(shot.name));
  await mark();
  await openShot(shot.caption);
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
    await hash('neurohogar');
    await until(() => evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the screenshots');
    hold(fullOf('th-pending'), fullOf('th-panel'), fullOf('th-history'));
    await openShot(SHOTS.pending.caption);
    await requested(fullOf('th-pending'));
    await press('Escape');
    await mark();
    await openShot(SHOTS.panel.caption);
    await requested(fullOf('th-panel'));
    let state = await viewerNow();
    assert.equal(state.title, SHOTS.panel.caption);
    const first = await lastFrames();
    assert.ok(showing(first, 'th-panel').every((kind) => kind === 'blurry'), 'step 2: the blurry Panel shows');
    await arrive(fullOf('th-pending'));
    await sleep(400);
    assert.deepEqual(showing(await frames(), 'th-panel').filter((kind) => kind !== 'blurry'), [], 'step 2: no frame shows the previous screenshot, not even when its file arrives late');
    await arrive(fullOf('th-panel'));
    await until(async () => showing(await lastFrames(1), 'th-panel')[0] === 'sharp', 'the sharp Panel');
    assert.deepEqual(showing(await frames(), 'th-panel').filter((kind) => kind === 'none' || kind.startsWith('other')), [], 'step 2: only its own files');
    await press('Escape');

    // Step 3: open, close at once, open another; the first one's file arrives and changes nothing.
    await hash('neurohogar');
    await until(() => evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the screenshots');
    hold(fullOf('th-pending'), fullOf('th-panel'), fullOf('th-history'));
    await openShot(SHOTS.pending.caption);
    await press('Escape');
    await mark();
    await openShot(SHOTS.history.caption);
    await requested(fullOf('th-pending'));
    await requested(fullOf('th-history'));
    await arrive(fullOf('th-pending'));
    await sleep(500);
    state = await viewerNow();
    assert.equal(state.title, SHOTS.history.caption, 'step 3: the viewer stays on Historial');
    assert.deepEqual(showing(await frames(), 'th-history').filter((kind) => kind !== 'blurry'), [], 'step 3: it never turns into Pendientes');
    await press('Escape');
    await mark();
    await openShot(SHOTS.history.caption);
    await sleep(300);
    assert.deepEqual(showing(await frames(), 'th-history').filter((kind) => kind !== 'blurry'), [], 'step 3: reopened Historial shows only that screenshot');
    await press('Escape');

    // Step 4: Pendientes already loaded its sharp file in step 3: sharp from the first frame.
    await mark();
    await openShot(SHOTS.pending.caption);
    await sleep(300);
    assert.deepEqual(showing(await frames(), 'th-pending').filter((kind) => kind !== 'sharp'), [], 'step 4: sharp from the first frame, with no blurry step');
    assert.ok((await frames()).length > 0);
    await press('Escape');
    await arrive(filesOf('th-history'));
    await arrive(filesOf('th-panel'));

    // Step 5: zoom and drag while it downloads; the view survives the arrival; × / Escape / a tap beside close.
    await hash('neurohogar');
    await until(() => evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the screenshots');
    hold(fullOf('th-history'));
    await openShot(SHOTS.history.caption);
    await requested(fullOf('th-history'));
    await press('Plus');
    await sleep(350);
    await dragAside({ x: -90, y: -70 });
    const moved = await viewerNow();
    assert.ok(moved.scale > 1, 'step 5: + zooms while it downloads');
    assert.ok(moved.x !== 0 || moved.y !== 0, 'step 5: dragging moves it while it downloads');
    await arrive(fullOf('th-history'));
    await until(async () => showing(await lastFrames(1), 'th-history')[0] === 'sharp', 'the sharp Historial');
    same(moved, await viewerNow(), 'step 5: the sharp file keeps the zoom and position');
    await press('Escape');
    hold(fullOf('th-panel'));
    const closing = async (close, what) => {
      await openShot(SHOTS.panel.caption);
      await requested(fullOf('th-panel'));
      assert.equal((await viewerNow()).open, true);
      await close();
      await sleep(600);
      assert.equal((await viewerNow()).open, false, `step 5: ${what} closes the viewer while it downloads`);
    };
    await closing(() => clickOn('[data-role="viewer-close"]'), '×');
    await closing(() => press('Escape'), 'Escape');
    await closing(() => clickAt({ x: 8, y: 450 }), 'a tap beside the screenshot');
    await arrive(filesOf('th-panel'));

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

    // Step 7: thumbnails held too, opened before anything shows on the page.
    const phones = panel('proyectos').shots;
    const [one, two] = phones.map(({ src }) => src.split('/').pop().replace('.webp', ''));
    hold(filesOf(one), filesOf(two));
    await send('Page.navigate', { url: 'about:blank' });
    await sleep(200);
    const dom = once('Page.domContentEventFired');
    await send('Page.navigate', { url: `${ORIGIN}/#proyectos` });
    await dom;
    await until(() => evaluate(`document.querySelectorAll('#proyectos .phone [data-role="zoom"]').length >= 2 && document.querySelector('[data-role="viewer"]') !== null`), 'the page script');
    await evaluate(`document.querySelector('#proyectos .phone [data-role="zoom"]').scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await sleep(300);
    await mark();
    await clickAt(await shotCentre(phones[0].caption.es, '#proyectos'));
    await requested(filesOf(one));
    await sleep(300);
    state = await viewerNow();
    assert.equal(state.open, true);
    assert.equal(state.title, phones[0].caption.es, 'step 7: its caption');
    assert.equal(state.hint, UI.viewer.hint.es, 'step 7: its hint');
    assert.equal(state.text, `− + × ${state.title} ${UI.viewer.hint.es}`, 'step 7: caption, hint and buttons');
    assert.deepEqual(showing(await frames(), one).filter((kind) => kind !== 'none'), [], 'step 7: no image, never another screenshot');
    await arrive(thumbOf(one));
    await until(async () => showing(await lastFrames(1), one)[0] === 'blurry', 'the thumbnail');
    await press('Escape');
    await arrive(fullOf(one));
    // A sharp file that arrives first is not replaced by the small copy.
    await mark();
    await clickAt(await shotCentre(phones[1].caption.es, '#proyectos'));
    await requested(fullOf(two));
    await arrive(fullOf(two));
    await until(async () => showing(await lastFrames(1), two)[0] === 'sharp', 'the sharp second capture');
    await arrive(thumbOf(two));
    await sleep(400);
    assert.deepEqual(showing(await frames(), two).filter((kind) => kind === 'blurry' || kind.startsWith('other')), [], 'step 7: the small copy never replaces the sharp one');
    await press('Escape');
    rules.length = 0;

    // Step 8: the viewer is named after the screenshot, the same from the first frame to the sharp file.
    await hash('neurohogar');
    await until(() => evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"] img')].every((image) => image.complete && image.naturalWidth > 0)`), 'the screenshots');
    hold(fullOf('th-history'));
    await openShot(SHOTS.history.caption);
    await requested(fullOf('th-history'));
    const treeOf = async () => { const tree = await readerTree(); return { dialogs: tree.filter(({ role }) => role === 'dialog').map(({ name }) => name), images: tree.filter(({ role, name }) => role === 'image' && name === SHOTS.history.alt).length, live: tree.filter(({ role }) => ['status', 'alert', 'log'].includes(role)).length }; };
    const before = await treeOf();
    assert.deepEqual(before.dialogs, [SHOTS.history.alt], 'step 8: the dialog is named after the screenshot');
    assert.equal(before.images, 1, 'step 8: its image is described the same');
    assert.equal(before.live, 0, 'step 8: nothing is announced about the loading');
    state = await viewerNow();
    assert.equal(state.live, 0);
    await arrive(fullOf('th-history'));
    await until(async () => showing(await lastFrames(1), 'th-history')[0] === 'sharp', 'the sharp Historial');
    assert.deepEqual(await treeOf(), before, 'step 8: nothing changes when the sharp file arrives');
    await press('Escape');

    // Step 9: reduced motion, step 1 again.
    await reduceMotion(true);
    try {
      await blurryThenSharp(SHOTS.history, 'step 9 (reduced motion)');
    } finally {
      await reduceMotion(false);
    }
  } finally {
    await network(false);
    await send('Network.setCacheDisabled', { cacheDisabled: false });
  }
});

flow('Flow 21 — Pyzza! panel', async () => {
  // The expected figures come from the spec (R25), not from the page: the receipt as the app computes it.
  const RECEIPT = {
    es: { title: 'Margarita · costo real', rows: [['Ingredientes (5)', '$67,92'], ['Preparaciones (3)', '$74,84'], ['Caja', '$23,00'], ['Costo', '$165,76'], ['Gas · 20 min de horno', '$1,06'], ['Con margen de 200 %', '$500,46'], ['Precio de venta', '$500']], note: 'Redondeado a $50 · precios de 2021' },
    en: { labels: ['Ingredients (5)', 'Preparations (3)', 'Box', 'Cost', 'Gas · 20 oven minutes', 'With a 200% margin', 'Sale price'], title: 'Margarita · real cost', values: ['$67.92', '$74.84', '$23.00', '$165.76', '$1.06', '$500.46', '$500'], note: 'Rounded to $50 · Argentine pesos, 2021 prices' }
  };
  const KICKER = { es: 'Gastronomía · Negocio propio · 2018–2022', en: 'Food · My own business · 2018–2022' };
  const THUMBS = { es: ['Recetas', 'Preparaciones', 'Ingredientes', 'Costeo'], en: ['Recipes', 'Preparations', 'Ingredients', 'Costing'] };
  const spanish = panel('pizzas');
  const labelsOf = (language) => spanish.receipt.rows.map((row) => row.label[language]);
  const ARIA_SHOT = (language) => spanish.app.alt[language];
  const measure = () => evaluate(`(() => {
    const root = document.querySelector('#pizzas');
    const visible = (element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
    const box = (element) => { const { x, y, width, height, right, bottom } = element.getBoundingClientRect(); return { x, y, width, height, right, bottom }; };
    const title = root.querySelector('h2');
    const wordmark = { text: title.innerText.replace(/\\s+/g, ''), slice: Boolean(title.querySelector('svg.slice')), sliceHidden: title.querySelector('svg.slice')?.getAttribute('aria-hidden'),
      py: getComputedStyle(title.querySelector('.py')).color, pyText: title.querySelector('.py').textContent, zza: getComputedStyle(title.querySelector('.zza')).color, zzaText: title.querySelector('.zza').textContent,
      style: getComputedStyle(title).fontStyle, weight: getComputedStyle(title).fontWeight, size: parseFloat(getComputedStyle(title).fontSize), family: getComputedStyle(title).fontFamily,
      otherFamily: getComputedStyle(document.querySelector('#turnero h2')).fontFamily };
    const kicker = root.querySelector('.kicker');
    const chapter = kicker.querySelector('.chapter');
    const before = (li) => getComputedStyle(li, '::before').backgroundColor;
    const lis = [...root.querySelectorAll('.gains li')];
    const copyChildren = [...root.querySelectorAll('.art-copy > *')];
    const browser = root.querySelector('.browser');
    const bar = root.querySelector('.browser .bar');
    const ticket = root.querySelector('.ticket');
    const polaroids = [...root.querySelectorAll('.polaroid')];
    const strip = [...root.querySelectorAll('.screens figure')].filter(visible);
    let covered = null;
    if (browser && visible(browser)) {
      const image = browser.querySelector('img').getBoundingClientRect();
      covered = [[.1, .1], [.5, .5], [.9, .1], [.1, .9], [.9, .9]].map(([u, v]) => { const hit = document.elementFromPoint(image.x + image.width * u, image.y + image.height * v); return Boolean(hit && browser.contains(hit)); });
    }
    return {
      wordmark, kicker: kicker.textContent.replace(/\\s+/g, ' ').trim(), chapterColour: getComputedStyle(chapter).color, kickerColour: getComputedStyle(kicker).color,
      background: getComputedStyle(root).backgroundImage, light: document.documentElement.dataset.theme,
      lead: root.querySelector('.lead').innerText, links: [...root.querySelectorAll('a')].map((link) => link.getAttribute('href')),
      bullets: lis.map((li) => li.innerText.replace(/\\s+/g, ' ').trim()), bold: lis.map((li) => Number(getComputedStyle(li.querySelector('strong')).fontWeight)),
      boldHeads: lis.map((li) => li.querySelector('strong').innerText), dots: lis.map(before), listStyle: getComputedStyle(root.querySelector('.gains')).listStyleType,
      rules: lis.map((li) => getComputedStyle(li).borderBottomWidth), ruleTop: getComputedStyle(root.querySelector('.gains')).borderTopWidth,
      boxed: copyChildren.filter((element) => { const style = getComputedStyle(element); return style.boxShadow !== 'none' || style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderLeftWidth) > 0; }).map((element) => element.className),
      accent: root.querySelector('.screens figcaption') ? getComputedStyle(root.querySelector('.screens figcaption')).color : null,
      browser: browser && visible(browser) ? { box: box(browser), bar: { title: bar.querySelector('.addr').textContent, controls: [...bar.querySelectorAll('.ctl i')].map((glyph) => glyph.className), dots: [...bar.querySelectorAll('i')].filter((glyph) => getComputedStyle(glyph).borderRadius === '50%').length, hidden: bar.querySelector('.ctl').getAttribute('aria-hidden') }, radius: getComputedStyle(browser).borderTopLeftRadius,
        transform: getComputedStyle(browser).transform, covered, imageVisible: visible(browser.querySelector('img')), ratio: browser.querySelector('img').naturalWidth / browser.querySelector('img').naturalHeight } : null,
      ticket: visible(ticket) && ticket.getBoundingClientRect().width > 2 && getComputedStyle(ticket).clipPath !== 'inset(50%)' ? { box: box(ticket), background: getComputedStyle(ticket).backgroundColor, title: ticket.querySelector('figcaption').innerText,
        rows: [...ticket.querySelectorAll('dl > div')].map((row) => [row.querySelector('dt').textContent, row.querySelector('dd').textContent]), note: ticket.querySelector('p').innerText,
        totalBackground: getComputedStyle(ticket.querySelector('.total')).backgroundColor, totalLabel: ticket.querySelector('.total dt').textContent } : null,
      polaroids: polaroids.filter((item) => visible(item) && item.parentElement.getBoundingClientRect().width > 2 && getComputedStyle(item.parentElement).clipPath !== 'inset(50%)').map((item) => ({ box: box(item), alt: item.querySelector('img').alt, caption: item.querySelector('figcaption').innerText, captionShown: visible(item.querySelector('figcaption')) })),
      strip: strip.map((figure) => ({ caption: figure.querySelector('figcaption').innerText, captionShown: figure.querySelector('figcaption').getBoundingClientRect().height > 2 })),
      stripTop: strip.length ? Math.min(...strip.map((figure) => figure.getBoundingClientRect().top)) : null, bulletsBottom: box(root.querySelector('.gains')).bottom, copyBox: box(root.querySelector('.art-copy')),
      details: [...root.querySelectorAll('.gains li > span')].map((span) => span.getBoundingClientRect().width > 2 && getComputedStyle(span).clipPath !== 'inset(50%)'),
      heads: [...root.querySelectorAll('.gains li > strong')].map((head) => head.getBoundingClientRect().width > 2)
    };
  })()`);
  const rgb = (hex) => `rgb(${[1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
  const viewerOn = async (what) => {
    // Click the capture's visible opener, wherever this size draws it.
    const centre = await evaluate(`(() => { const control = [...document.querySelectorAll('#pizzas [data-role="zoom"]')].find((item) => item.getClientRects().length && item.getAttribute('aria-label').includes(${JSON.stringify(spanish.app.alt.es)}) || item.getClientRects().length && item.getAttribute('aria-label').includes(${JSON.stringify(spanish.app.alt.en)}));
      control.scrollIntoView({ block: 'center', behavior: 'instant' }); const { x, y, width, height } = control.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }; })()`);
    await clickAt(centre);
    await sleep(300);
    const state = await viewerNow();
    assert.equal(state.open, true, `${what}: the costing capture opens the viewer`);
    return state;
  };
  const desktop = async (size, language) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    const m = await measure();
    // Step 1: the wordmark and the label.
    assert.equal(m.wordmark.text, 'Pyzza!', `${at}: the title is Pyzza!`);
    assert.ok(m.wordmark.slice, `${at}: a pizza slice before the name`);
    assert.deepEqual([m.wordmark.pyText, m.wordmark.zzaText], ['Py', 'zza!'], at);
    assert.equal(m.wordmark.py, rgb('#3776AB'), `${at}: Py in Python blue`);
    assert.equal(m.wordmark.zza, rgb('#6c757d'), `${at}: zza! in grey`);
    assert.equal(m.wordmark.style, 'italic', at);
    assert.ok(Number(m.wordmark.weight) >= 700, `${at}: bold`);
    assert.notEqual(m.wordmark.family, m.wordmark.otherFamily, `${at}: not the heading font`);
    assert.ok(m.wordmark.size >= 48, `${at}: large (${m.wordmark.size}px)`);
    assert.ok(!/pizzas veganas|vegan pizzas/i.test(await evaluate(`document.querySelector('#pizzas h2').innerText`)), `${at}: the title does not say vegan pizzas`);
    assert.equal(m.kicker, KICKER[language], `${at}: the label`);
    assert.equal(m.chapterColour, rgb('#ff8f66'), `${at}: Gastronomía keeps its chapter colour`);
    // Step 2: the app's dark palette.
    assert.ok(m.background.includes('rgb(43, 48, 53)') && m.background.includes('rgb(20, 23, 25)'), `${at}: dark grey #2b3035 to #141719`);
    assert.ok(/radial-gradient\(.*rgba\(220, 53, 69/.test(m.background), `${at}: a soft red glow`);
    assert.ok(m.dots.every((dot) => dot === rgb('#5cc98a')), `${at}: basil green dots`);
    assert.equal(m.accent, rgb('#8bbce8'), `${at}: light blue accents`);
    // Step 3: lead, five bullets as "Head: detail", a plain list, no card, no link.
    assert.equal(m.lead, spanish.lead[language], `${at}: the lead`);
    assert.ok(m.lead.startsWith(language === 'es' ? 'Elaboré y vendí pizzas veganas en La Plata' : 'I made and sold vegan pizzas in La Plata'), at);
    assert.deepEqual(m.bullets, spanish.bullets.map((bullet) => bullet[language]), `${at}: five bullets, head then detail`);
    assert.equal(m.bullets.length, 5);
    assert.deepEqual(m.boldHeads, spanish.bullets.map((bullet) => bullet[language].split(': ')[0]), `${at}: the heads are the strong text`);
    assert.ok(m.bold.every((weight) => weight >= 600), `${at}: heads in bold`);
    assert.equal(m.listStyle, 'none', `${at}: a plain list`);
    assert.ok(m.rules.every((width) => width === '1px') && m.ruleTop === '1px', `${at}: thin rules between the bullets`);
    assert.deepEqual(m.boxed, [], `${at}: no boxed card around the text`);
    assert.deepEqual(m.links, ['pyzza/'], `${at}: its one link is its detail page, none to the app (R55)`);
    // Step 4: the browser window, the receipt and the polaroids.
    assert.ok(m.browser, `${at}: the browser window shows`);
    assert.deepEqual(m.browser.bar, { title: spanish.app.caption[language], controls: ['min', 'max', 'cls'], dots: 0, hidden: 'true' }, `${at}: the shared window header, caption on the left, three glyphs on the right, no coloured dots`);
    assert.ok(parseFloat(m.browser.radius) > 0, `${at}: rounded corners`);
    const matrix = m.browser.transform.match(/matrix\(([^)]+)\)/)[1].split(',').map(Number);
    const angle = Math.atan2(matrix[1], matrix[0]) * 180 / Math.PI;
    assert.ok(Math.abs(Math.abs(angle) - 1) < 0.3, `${at}: tilted about one degree (${angle})`);
    assert.deepEqual(m.browser.covered, [true, true, true, true, true], `${at}: nothing over the capture`);
    assert.ok(m.browser.imageVisible && m.browser.box.width > 400, `${at}: large (${m.browser.box.width}px)`);
    assert.ok(m.ticket, `${at}: the receipt shows`);
    assert.ok(m.ticket.box.y >= m.browser.box.bottom - 12, `${at}: the receipt is below the window`);
    assert.equal(m.ticket.background, 'rgb(255, 255, 255)', `${at}: a white receipt`);
    assert.equal(m.polaroids.length, 2, `${at}: two polaroids`);
    for (const [index, polaroid] of m.polaroids.entries()) {
      assert.equal(polaroid.alt, spanish.polaroids[index].alt[language], at);
      assert.equal(polaroid.caption, spanish.polaroids[index].caption[language], at);
      assert.ok(polaroid.captionShown, `${at}: its caption shows`);
      assert.ok(polaroid.box.x >= m.ticket.box.right - 8, `${at}: beside the receipt`);
    }
    assert.deepEqual(m.strip.map(({ caption }) => caption), THUMBS[language].slice(0, 3), `${at}: the strip under the text`);
    assert.ok(m.stripTop >= m.bulletsBottom, `${at}: under the text`);
    // Step 5: the receipt.
    if (language === 'es') {
      assert.deepEqual(m.ticket.rows, RECEIPT.es.rows, `${at}: the receipt rows, in order`);
      assert.equal(m.ticket.title, RECEIPT.es.title);
      assert.equal(m.ticket.note, RECEIPT.es.note);
    } else {
      assert.deepEqual(m.ticket.rows.map(([, value]) => value), RECEIPT.en.values, `${at}: decimal points`);
      assert.deepEqual(m.ticket.rows.map(([label]) => label), RECEIPT.en.labels, at);
      assert.equal(m.ticket.title, RECEIPT.en.title);
      assert.equal(m.ticket.note, RECEIPT.en.note);
    }
    // The figures add up as the app computes them: the three costs give Cost; Cost and gas with a 200 % margin give $500,46, rounded to $50.
    const [ingredients, preparations, box, cost, gas, margin, price] = m.ticket.rows.map(([, value]) => Number(value.replace('$', '').replace(language === 'es' ? ',' : '', language === 'es' ? '.' : '')));
    assert.equal(Math.round((ingredients + preparations + box) * 100), Math.round(cost * 100), `${at}: the three costs give Cost`);
    assert.equal(Math.round((cost + gas) * 3 * 100), Math.round(margin * 100), `${at}: a 200 % margin on cost and gas`);
    assert.equal(Math.round(margin / 50) * 50, price, `${at}: rounded to $50`);
    assert.equal(m.ticket.totalLabel, language === 'es' ? 'Precio de venta' : 'Sale price', `${at}: the price row`);
    assert.equal(m.ticket.totalBackground, rgb('#198754'), `${at}: the sale price on green`);
    // Step 5, the viewer.
    const state = await viewerOn(at);
    assert.equal(state.title, THUMBS[language][3], `${at}: the viewer is captioned ${THUMBS[language][3]}`);
    assert.equal(state.alt, ARIA_SHOT(language), at);
    await press('Escape');
    assert.equal((await viewerNow()).open, false);
  };
  const smaller = async (size, language, { tablet, phone, tiny }) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    const m = await measure();
    assert.equal(m.browser, null, `${at}: no browser window`);
    assert.deepEqual(m.strip.map(({ caption }) => caption), THUMBS[language], `${at}: four thumbnails`);
    assert.equal(m.wordmark.text, 'Pyzza!', at);
    if (tablet) {
      assert.ok(m.ticket && m.polaroids.length === 2, `${at}: the receipt with the two polaroids`);
      assert.ok(m.polaroids.every((polaroid) => polaroid.box.x >= m.ticket.box.right - 8), `${at}: beside the receipt`);
      assert.ok(m.details.every(Boolean) && m.heads.every(Boolean), `${at}: the bullets show whole`);
      assert.ok(m.strip.every(({ captionShown }) => captionShown), `${at}: thumbnails captioned`);
    }
    if (phone) {
      assert.equal(m.polaroids.length, 0, `${at}: no polaroids`);
      assert.ok(m.details.every((shown) => !shown) && m.heads.every(Boolean) && m.heads.length === 5, `${at}: only the five heads`);
    }
    if (phone && !tiny) assert.ok(m.ticket, `${at}: the receipt shows`);
    if (tiny) {
      assert.equal(m.ticket, null, `${at}: no receipt`);
      assert.ok(m.strip.every(({ captionShown }) => !captionShown), `${at}: no captions under the thumbnails`);
    }
    const state = await viewerOn(at);
    assert.equal(state.title, THUMBS[language][3], `${at}: Costeo opens the viewer`);
    await press('Escape');
  };

  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#pizzas' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.equal(await page.language(), language);
    // Steps 1 to 6.
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080']) await desktop(size, language);
    // Steps 7 to 9.
    await smaller('768x1024', language, { tablet: true });
    await smaller('844x390', language, { tablet: true });
    await smaller('390x844', language, { phone: true });
    await smaller('360x640', language, { phone: true, tiny: true });
    // Step 10: every size fits one screen.
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${size} ${language}`);
    }
  }

  // Step 11: what screen readers get.
  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#pizzas' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['360x640', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const at = `a11y ${size} ${language}`;
      const tree = await readerTree();
      const headings = tree.filter(({ role, name }) => role === 'heading' && name.includes('Pyzza'));
      assert.deepEqual(headings.map(({ name }) => name), ['Pyzza!'], `${at}: the title is Pyzza! and the slice is absent`);
      assert.equal(tree.filter(({ role, name }) => ['button', 'link'].includes(role) && name.includes(ARIA_SHOT(language))).length, 1, `${at}: the costing capture once`);
      assert.equal(tree.filter(({ role, name }) => role === 'image' && name === ARIA_SHOT(language)).length, 1, `${at}: its image once`);
      // The receipt's term and definition nodes, found by its first label, in document order. A definition's text is in its child node.
      // The dotted leader the page draws after each label is not announced: labels are compared exactly, and no node is made only of dots.
      const { nodes } = await send('Accessibility.getFullAXTree');
      const byId = new Map(nodes.map((node) => [node.nodeId, node]));
      const textOf = (node) => (node.name?.value ? String(node.name.value) : (node.childIds ?? []).map((id) => textOf(byId.get(id))).join(''));
      const live = nodes.filter((node) => !node.ignored && (node.role?.value === 'term' || node.role?.value === 'definition'));
      const first = live.findIndex((node) => node.role.value === 'term' && textOf(node).startsWith(labelsOf(language)[0]));
      assert.ok(first >= 0, `${at}: the receipt is in the tree`);
      const pairs = live.slice(first, first + 14).map((node) => ({ role: node.role.value, name: textOf(node) }));
      const terms = pairs.filter(({ role }) => role === 'term').map(({ name }) => name);
      const definitions = pairs.filter(({ role }) => role === 'definition').map(({ name }) => name);
      assert.deepEqual(pairs.map(({ role }) => role), Array.from({ length: 14 }, (_, index) => (index % 2 ? 'definition' : 'term')), `${at}: label and value pairs`);
      assert.deepEqual(terms, labelsOf(language), `${at}: receipt labels read exactly, without dots`);
      // The receipt is the list that holds its first label; the text nodes under it must be none made only of dots.
      const under = (node) => [node, ...(node.childIds ?? []).flatMap((id) => under(byId.get(id)))];
      let list = byId.get(live[first].parentId);
      while (list && !under(list).includes(live[first + 13])) list = byId.get(list.parentId);
      const dotOnly = under(list).filter((node) => !node.ignored && /^[\s.]*\.[\s.]*$/.test(String(node.name?.value ?? '')));
      assert.ok(under(list).includes(live[first + 13]), `${at}: the receipt's whole subtree is checked`);
      assert.deepEqual(dotOnly.map((node) => node.name.value), [], `${at}: no text node made only of dots`);
      assert.deepEqual(definitions, spanish.receipt.rows.map((row) => row.value[language]), `${at}: receipt values`);
      assert.ok(definitions[0] === (language === 'es' ? '$67,92' : '$67.92'), `${at}: in the page language`);
      if (size === '360x640') {
        const text = (await readerText()).toLowerCase();
        const needed = [...spanish.bullets.map((bullet) => bullet[language].split(': ').slice(1).join(': ')), spanish.receipt.title[language], spanish.receipt.note[language],
          ...spanish.polaroids.flatMap((item) => [item.alt[language], item.caption[language]])];
        assert.deepEqual(needed.filter((item) => !text.includes(item.toLowerCase())), [], `${at}: hidden details still read`);
      }
    }
  }
});

flow('Flow 22 — Student Union classes', async () => {
  const spanish = panel('leadership');
  const courses = spanish.lessons;
  const rgb = (hex) => `rgb(${[1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
  const headingOf = (course, language) => `${course.title[language]} · ${course.meta[language]}`;
  const framesOf = (language) => courses.flatMap((course) => course.shots.map((shot) => ({ ...shot, label: `${UI.viewer.open[language]}: ${shot.alt[language]}`, caption: shot.caption[language] })));
  const FILES = /^assets\/site\/clase-[a-z0-9-]+\.webp$/;
  const measure = () => evaluate(`(() => {
    const root = document.querySelector('#leadership');
    const box = (element) => { const { x, y, width, height, left, right, top, bottom } = element.getBoundingClientRect(); return { x, y, width, height, left, right, top, bottom }; };
    const shown = ${SEEN};
    const photo = root.querySelector('.work-photo');
    const copy = root.querySelector('.work-copy');
    const eyebrow = root.querySelector('.eyebrow');
    return {
      title: root.querySelector('h2').textContent, label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), chapterColour: getComputedStyle(eyebrow.querySelector('.chapter')).color,
      lines: root.querySelectorAll('.place, .note').length, lead: root.querySelector('.lead').textContent, background: getComputedStyle(root).backgroundColor,
      photo: { box: box(photo), natural: photo.querySelector('img').naturalWidth / photo.querySelector('img').naturalHeight, image: box(photo.querySelector('img')) },
      copyOverPhoto: Math.min(copy.getBoundingClientRect().right, photo.getBoundingClientRect().right) - Math.max(copy.getBoundingClientRect().left, photo.getBoundingClientRect().left) > 0
        && Math.min(copy.getBoundingClientRect().bottom, photo.getBoundingClientRect().bottom) - Math.max(copy.getBoundingClientRect().top, photo.getBoundingClientRect().top) > 0,
      photoIsButton: photo.querySelector('button, [data-role="zoom"]') !== null,
      chips: shown(root.querySelector('.chips')),
      embeds: root.querySelectorAll('iframe, video, embed, object').length,
      lessonsBox: box(root.querySelector('.lessons')), lessonsGap: parseFloat(getComputedStyle(root.querySelector('.lessons')).rowGap),
      cards: [...root.querySelectorAll('.taught')].map((card) => {
        const head = card.querySelector('h3'); const link = head.querySelector('a'); const meta = head.querySelector('.taught-meta'); const separator = head.querySelector('.sr-only');
        const list = card.querySelector('.frames');
        const figures = [...list.querySelectorAll('figure')];
        return {
          heading: head.textContent, anchors: head.querySelectorAll('a').length, linkText: link.textContent, href: link.getAttribute('href'), target: link.target, rel: link.rel,
          after: getComputedStyle(link, '::after').content, afterColour: getComputedStyle(link, '::after').color, linkColour: getComputedStyle(link).color,
          separator: separator.textContent, separatorShown: shown(separator), metaInLink: link.contains(meta), metaText: meta.textContent,
          metaTransform: getComputedStyle(meta).textTransform, metaSize: parseFloat(getComputedStyle(meta).fontSize), metaWeight: getComputedStyle(meta).fontWeight, metaSpacing: getComputedStyle(meta).letterSpacing,
          linkBox: box(link), metaBox: box(meta), cardBox: box(card), headMargin: parseFloat(getComputedStyle(head).marginBottom), cardPadding: parseFloat(getComputedStyle(card).paddingTop), cardRadius: getComputedStyle(card).borderTopLeftRadius,
          isList: list.tagName === 'UL', listBox: box(list), rowTop: new Set(figures.map((figure) => Math.round(figure.getBoundingClientRect().top))).size,
          frames: figures.map((figure) => {
            const zoom = figure.querySelector('[data-role="zoom"]'); const image = zoom.querySelector('img'); const caption = figure.querySelector('figcaption');
            return { label: zoom.getAttribute('aria-label'), alt: image.alt, src: image.getAttribute('src'), srcset: image.getAttribute('srcset') ?? '', natural: [image.naturalWidth, image.naturalHeight], loaded: image.complete && image.naturalWidth > 0,
              figure: box(figure), zoom: box(zoom), image: box(image), radius: getComputedStyle(zoom).borderTopLeftRadius, clips: getComputedStyle(zoom).overflow, shadow: getComputedStyle(figure).boxShadow,
              caption: caption.textContent, captionShown: shown(caption), captionBox: box(caption), captionPosition: getComputedStyle(caption).position, captionBackground: getComputedStyle(caption).backgroundImage,
              captionColour: getComputedStyle(caption).color, sourceFrames: [...figure.querySelectorAll('img')].length };
          })
        };
      })
    };
  })()`);
  const focusRing = () => evaluate(`(() => { const style = getComputedStyle(document.activeElement); return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0; })()`);
  // The panel at one size and language, steps 1 and 2 (and, where the size drops nothing, 7 and 10).
  const look = async (size, language) => {
    const at = `${size} ${language}`;
    await viewport(size);
    await settle();
    await scrollToPanel(panelAt('leadership'));
    const m = await measure();
    const wide = Number(size.split('x')[0]) >= 720;
    const desktop = Number(size.split('x')[0]) >= 960 && size !== '844x390';
    // Step 1: title, label in the UNLP colour, no place or note line, lead, dark panel, copy card clear of the photo.
    assert.equal(m.title, spanish.title[language], `${at}: the title`);
    assert.equal(m.title, language === 'es' ? 'Centro de Estudiantes' : 'Student Union');
    assert.equal(m.label, 'UNLP · CEFI · 2023–2024', `${at}: the label`);
    assert.equal(m.chapterColour, rgb('#c9a2ff'), `${at}: UNLP in its chapter colour`);
    assert.equal(m.lines, 0, `${at}: no place line and no note line`);
    assert.ok(m.lead.endsWith(language === 'es' ? 'También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas.' : 'I also taught open classes, recorded on the group\'s channel: over 3,500 views.'), `${at}: the lead`);
    assert.equal(m.lead, spanish.lead[language]);
    assert.equal(m.background, 'rgb(16, 13, 24)', `${at}: dark`);
    if (size !== '844x390') assert.equal(m.copyOverPhoto, false, `${at}: the copy card does not cover the photo`);
    assert.equal(m.photoIsButton, false, `${at}: the team photo does not enlarge`);
    // Step 2: two cards in order, heading read as "title · meta", the separator not drawn, only the title a link.
    assert.equal(m.cards.length, 2, `${at}: two course cards`);
    assert.equal(m.embeds, 0, `${at}: no video player`);
    for (const [index, card] of m.cards.entries()) {
      const course = courses[index];
      assert.equal(card.heading, headingOf(course, language), `${at}: heading ${index + 1} reads title, separator and meta`);
      assert.equal(card.anchors, 1, `${at}: one link in the heading`);
      assert.equal(card.linkText, course.title[language], `${at}: only the title is the link`);
      assert.equal(card.metaInLink, false, `${at}: the meta is plain text`);
      assert.equal(card.metaText, course.meta[language]);
      assert.equal(card.href, course.link);
      assert.deepEqual([card.target, /\bnoopener\b/.test(card.rel)], ['_blank', true], `${at}: new tab, no opener`);
      assert.equal(card.separator, ' · ', `${at}: the separator is there for readers`);
      assert.equal(card.separatorShown, false, `${at}: the separator is not drawn`);
      assert.ok(card.after.includes('↗'), `${at}: an arrow after the title`);
      assert.equal(card.afterColour, rgb('#c59bff'), `${at}: an accent arrow`);
      assert.equal(card.metaTransform, 'uppercase', `${at}: meta in small capitals`);
      assert.ok(card.metaSize <= 11 && Number(card.metaWeight) >= 600 && card.metaSpacing !== 'normal', `${at}: small, spaced meta (${card.metaSize}px)`);
      // The meta sits at the right on the title's line, or, where the card is too narrow for both, on its own line right under the title (the link's 14px padding overlaps its box), never over it.
      const beside = card.metaBox.left >= card.linkBox.right;
      if (beside) assert.ok(wide ? card.cardBox.right - card.metaBox.right < 24 : true, `${at}: course ${index + 1}: beside the title, the meta sits at the right edge (${card.cardBox.right - card.metaBox.right})`);
      else assert.ok(card.metaBox.top >= card.linkBox.bottom - 15 && card.metaBox.top - card.linkBox.bottom < 12 && Math.abs(card.metaBox.left - card.linkBox.left) < 2, `${at}: course ${index + 1}: the meta wraps to its own line right under the title`);
      if (desktop && size !== '1024x768') assert.ok(beside, `${at}: course ${index + 1}: the meta sits to the right of the title`);
      if (size !== '844x390') assert.ok(card.cardBox.top >= m.photo.box.bottom - 4 || card.cardBox.left >= m.photo.box.right - 4 || card.cardBox.right <= m.photo.box.left + 4 || card.cardBox.bottom <= m.photo.box.top + 4, `${at}: the card is not over the photo`);
      assert.notEqual(card.cardRadius, '0px', `${at}: a card with rounded corners`);
      assert.equal(card.isList, true, `${at}: the frames are a list`);
      assert.equal(card.frames.length, course.shots.length, `${at}: ${course.shots.length} frames`);
      assert.equal(card.rowTop, 1, `${at}: the frames share one row`);
      const first = card.frames[0].figure; const last = card.frames.at(-1).figure;
      assert.ok(Math.abs(first.left - card.listBox.left) <= 1 && Math.abs(last.right - card.listBox.right) <= 1, `${at}: the row fills its width`);
      for (const [number, frame] of card.frames.entries()) {
        const shot = course.shots[number];
        assert.equal(frame.label, `${UI.viewer.open[language]}: ${shot.alt[language]}`, `${at}: the button`);
        assert.equal(frame.alt, shot.alt[language]);
        assert.ok(FILES.test(frame.src) && frame.srcset.split(',').filter(Boolean).every((entry) => FILES.test(entry.trim().split(' ')[0])), `${at}: a file of the site ${frame.src} / ${frame.srcset}`);
        assert.ok(frame.loaded && frame.natural[0] / frame.natural[1] > 1.7, `${at}: the picture loads, 16:9 before the crop`);
        assert.ok(Math.abs(frame.image.width / frame.image.height - 1.6) < 0.03 || !wide, `${at}: cropped to 16:10 (${frame.image.width / frame.image.height})`);
        assert.ok(frame.zoom.width >= 44 && frame.zoom.height >= 44, `${at}: a 44 pixel target (${frame.zoom.width}x${frame.zoom.height})`);
        assert.notEqual(frame.radius, '0px', `${at}: rounded corners`);
        assert.equal(frame.clips, 'hidden', `${at}: the frame clips its picture`);
        assert.notEqual(frame.shadow, 'none', `${at}: a shadow`);
        assert.equal(frame.caption, shot.caption[language], `${at}: the caption`);
        if (wide) {
          assert.ok(frame.captionShown, `${at}: the caption shows`);
          assert.equal(frame.captionPosition, 'absolute', `${at}: the caption sits over the frame`);
          assert.ok(Math.abs(frame.captionBox.bottom - frame.figure.bottom) <= 1 && Math.abs(frame.captionBox.width - frame.figure.width) <= 1, `${at}: on a band across the lower edge`);
          assert.ok(/linear-gradient\(.*rgba?\(11, 9, 17/.test(frame.captionBackground), `${at}: the band is dark`);
          assert.equal(frame.captionColour, 'rgb(255, 255, 255)', `${at}: white caption`);
        }
      }
    }
    return m;
  };
  // Step 4: the course titles open the playlists in a tab that cannot reach back; nothing comes from YouTube while browsing.
  const tabs = new WebSocket((await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/version`)).json()).webSocketDebuggerUrl);
  await new Promise((done) => { tabs.onopen = done; });
  const created = [];
  let tabId = 0;
  const tabSend = (method, params = {}) => new Promise((done) => { const id = ++tabId; const listen = ({ data }) => { const message = JSON.parse(data); if (message.id === id) { tabs.removeEventListener('message', listen); done(message.result); } }; tabs.addEventListener('message', listen); tabs.send(JSON.stringify({ id, method, params })); });
  tabs.addEventListener('message', ({ data }) => { const message = JSON.parse(data); if (message.method === 'Target.targetCreated') created.push(message.params.targetInfo); });
  await tabSend('Target.setDiscoverTargets', { discover: true });
  const playlistTab = async (index) => {
    const before = created.length;
    await clickOn(`#leadership .taught:nth-child(${index + 1}) h3 a`);
    for (let waited = 0; created.length === before && waited < 5000; waited += 100) await sleep(100);
    const info = created.slice(before).find(({ type }) => type === 'page');
    assert.ok(info, `the title of course ${index + 1} opens a new tab`);
    await sleep(200);
    await tabSend('Target.closeTarget', { targetId: info.targetId });
    return info;
  };
  // Step 5: the viewer, zoom and pan, Escape, and the tab order with its focus rings.
  const viewerCheck = async (language, { touch = false, size }) => {
    const at = `${size} ${language}`;
    const first = framesOf(language)[0];
    const centre = await shotCentre(first.caption, '#leadership');
    if (touch) { await tap(centre.x, centre.y); await sleep(300); } else { await clickAt(centre); await sleep(300); }
    let state = await viewerNow();
    assert.equal(state.open, true, `${at}: the frame opens the viewer`);
    assert.equal(state.title, first.caption, `${at}: captioned ${first.caption}`);
    assert.equal(state.alt, first.alt[language], `${at}: described`);
    assert.ok(state.hasImage && !state.broken, `${at}: the picture shows`);
    assert.equal(state.focus, 'viewer-close', `${at}: focus on ×`);
    if (!touch) {
      for (let step = 0; step < 3; step++) await press('Plus');
      await sleep(300);
      const zoomed = await viewerNow();
      assert.ok(zoomed.scale > 1, `${at}: + zooms in`);
      for (const arrow of ['ArrowRight', 'ArrowDown']) await press(arrow);
      await sleep(300);
      const moved = await viewerNow();
      assert.ok(moved.x !== zoomed.x || moved.y !== zoomed.y, `${at}: the arrows move it`);
      await press('Zero');
      await sleep(300);
      assert.equal((await viewerNow()).scale, 1, `${at}: 0 fits it back`);
    }
    await press('Escape');
    state = await viewerNow();
    assert.equal(state.open, false, `${at}: Escape closes it`);
    assert.equal(await evaluate(`document.activeElement.getAttribute('aria-label')`), first.label, `${at}: focus returns to the frame`);
  };
  const tabOrder = async (language, size) => {
    const at = `${size} ${language}`;
    await evaluate(`(() => { const controls = [...document.querySelector('#leadership').previousElementSibling.querySelectorAll('a[href], button')].filter((control) => control.getClientRects().length); controls.at(-1).focus(); })()`);
    const visited = [];
    for (let step = 0; step < 14; step++) {
      await press('Tab');
      const inside = await evaluate(`document.activeElement.closest('#leadership') !== null`);
      if (!inside) break;
      visited.push(await evaluate(`document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent`));
      assert.equal(await focusRing(), true, `${at}: a visible focus ring on ${visited.at(-1)}`);
    }
    assert.deepEqual(visited, [panel('leadership').page.label[language], courses[0].title[language], ...framesOf(language).slice(0, 5).map(({ label }) => label), courses[1].title[language], ...framesOf(language).slice(5).map(({ label }) => label)], `${at}: focus visits the detail link, the titles and the nine frames in reading order`);
  };

  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#leadership' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    assert.equal(await page.language(), language);
    // Steps 1 to 6 at the desktops.
    for (const size of ['1440x900', '1024x768', '1280x720', '1366x768', '1920x1080']) {
      const m = await look(size, language);
      assert.ok(m.chips, `${size} ${language}: the chips show`);
      assert.ok(m.photo.natural > 0);
      await scrollToPanel(panelAt('leadership'));
      for (const index of [0, 1]) {
        const info = await playlistTab(index);
        assert.ok(info.canAccessOpener === false, `${size} ${language}: the tab for course ${index + 1} cannot reach back (canAccessOpener ${info.canAccessOpener})`);
        assert.ok(info.url.includes(courses[index].link.split('?list=')[1]) || info.url === '' || info.url === 'about:blank', `${size} ${language}: the playlist ${info.url}`);
      }
      assert.deepEqual(requests.filter((url) => /youtu|ytimg|googlevideo|ggpht/.test(url) && !/playlist/.test(url)), [], `${size} ${language}: the page requests nothing from YouTube`);
      await viewerCheck(language, { size });
      await tabOrder(language, size);
    }
    // Step 1: the one dark theme.
    await viewport('1440x900');
    assert.ok(paintsDark((await measure()).background), `${language}: the panel is dark`);
    assert.deepEqual(await evaluate(contrastAudit('#leadership *')), [], `${language}: contrast`);
    // Step 7: the tablet drops nothing and has a shorter photo.
    const desktop = await look('1440x900', language);
    const tablet = await look('768x1024', language);
    assert.ok(tablet.chips, `${language}: the tablet shows the chips`);
    assert.ok(tablet.cards.flatMap((card) => card.frames).every((frame) => frame.captionShown), `${language}: the tablet shows the nine captions`);
    assert.ok(tablet.photo.box.width / tablet.photo.box.height > tablet.photo.natural * 1.1, `${language}: the tablet photo is cropped shorter than its picture (${tablet.photo.box.width / tablet.photo.box.height} against ${tablet.photo.natural})`);
    assert.ok(desktop.photo.box.width / desktop.photo.box.height < tablet.photo.box.width / tablet.photo.box.height, `${language}: shorter than on the desktop`);
    await viewerCheck(language, { size: '768x1024' });
    // Step 10: the landscape phone shows the chips, the note and the captions.
    const landscape = await look('844x390', language);
    assert.ok(landscape.chips && landscape.cards.flatMap((card) => card.frames).every((frame) => frame.captionShown), `${language}: the landscape phone shows chips and captions`);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, `${language}: no sideways scroll on the landscape phone`);
    // Steps 8 and 9: the phones.
    const phone = await look('390x844', language);
    await viewerCheck(language, { size: '390x844', touch: true });
    const tiny = await look('360x640', language);
    await viewerCheck(language, { size: '360x640', touch: true });
    for (const [size, m] of [['390x844', phone], ['360x640', tiny]]) {
      assert.equal(m.chips, false, `${size} ${language}: the chips are not shown`);
      assert.ok(m.cards.flatMap((card) => card.frames).every((frame) => !frame.captionShown), `${size} ${language}: the captions are not shown`);
      assert.equal(m.cards.flatMap((card) => card.frames).length, 9, `${size} ${language}: nine frames`);
      assert.ok(m.cards.flatMap((card) => card.frames).every((frame) => frame.zoom.width >= 44 && frame.zoom.height >= 44), `${size} ${language}: nine frames at 44 by 44 or more`);
    }
    assert.ok(tiny.photo.box.height < phone.photo.box.height, `${language}: a shorter photo at 360x640 (${tiny.photo.box.height} against ${phone.photo.box.height})`);
    assert.ok(tiny.lessonsGap < phone.lessonsGap && tiny.cards[0].headMargin < phone.cards[0].headMargin, `${language}: a tighter card at 360x640`);
    // Step 11: every size fits one screen, and every text keeps its contrast.
    for (const size of FIT_SIZES) {
      await viewport(size);
      await settle();
      assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${size} ${language}`);
      assert.deepEqual(await evaluate(contrastAudit('#leadership *')), [], `contrast ${size} ${language}`);
    }
  }
  tabs.close();

  // Step 12: what screen readers get.
  for (const language of ['es', 'en']) {
    await open({ fresh: true, hash: '#leadership' });
    if (language === 'en') await clickOn('[data-role="language-toggle"]');
    for (const size of ['360x640', '768x1024', '1440x900']) {
      await viewport(size);
      await settle();
      const at = `a11y ${size} ${language}`;
      const tree = await readerTree();
      for (const course of courses) {
        // Chrome's tree gives the name as drawn, in capitals; the page text (step 2) is read exactly.
        assert.equal(tree.filter(({ role, name }) => role === 'heading' && name.toLowerCase() === headingOf(course, language).toLowerCase()).length, 1, `${at}: heading "${headingOf(course, language)}" exactly`);
        assert.equal(tree.filter(({ role, name }) => role === 'link' && name === course.title[language]).length, 1, `${at}: the title is a link`);
      }
      for (const frame of framesOf(language)) assert.equal(tree.filter(({ role, name }) => role === 'button' && name === frame.label).length, 1, `${at}: button "${frame.label}"`);
      const text = (await readerText());
      for (const frame of framesOf(language)) assert.ok(text.split('\n').includes(frame.caption), `${at}: the caption ${frame.caption} is read`);
      assert.deepEqual(spanish.tags.map((item) => item[language]).filter((item) => !text.toLowerCase().includes(item.toLowerCase())), [], `${at}: the chips are read`);
    }
  }

  // Step 13: print preview.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#leadership' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const printed = await evaluate(`(() => { const shown = ${SEEN};
      return { headings: [...document.querySelectorAll('#leadership .taught h3')].map((head) => [head.textContent, shown(head)]),
        frames: [...document.querySelectorAll('#leadership .frames figure')].map((figure) => [figure.querySelector('figcaption').textContent, shown(figure), shown(figure.querySelector('figcaption'))]),
        chips: shown(document.querySelector('#leadership .chips')) }; })()`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(printed.headings, courses.map((course) => [headingOf(course, 'es'), true]), `${size}: both course headings print with their meta`);
    assert.deepEqual(printed.frames, framesOf('es').map(({ caption }) => [caption, true, true]), `${size}: the nine frames print with their captions`);
    assert.equal(printed.chips, true, `${size}: the chips print`);
  }
});

// ---------- Flows 23 to 29: the panel format, FAU, Mate, Curso Inicial, Restobar Friends, skills and the logo ----------

const ALL_SIZES = [...FIT_SIZES, '844x390'];
// On the landscape phone a panel may scroll (R14), so only the portrait phones, tablets and desktops are measured for fit.
const fitsAt = (size) => size !== '844x390';
const CHAPTER_COLOUR = { software: 'rgb(111, 214, 255)', hardware: 'rgb(255, 201, 77)', unlp: 'rgb(201, 162, 255)', food: 'rgb(255, 143, 102)' };
const widthOf = (size) => Number(size.split('x')[0]);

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
async function clickOpensTab(selector) {
  const port = devtoolsPort;
  const link = new WebSocket((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl);
  await new Promise((done) => { link.onopen = done; });
  const created = [];
  let lastTab = 0;
  const ask = (method, params = {}) => new Promise((done) => { const id = ++lastTab; const listen = ({ data }) => { const message = JSON.parse(data); if (message.id === id) { link.removeEventListener('message', listen); done(message.result); } }; link.addEventListener('message', listen); link.send(JSON.stringify({ id, method, params })); });
  link.addEventListener('message', ({ data }) => { const message = JSON.parse(data); if (message.method === 'Target.targetCreated') created.push(message.params.targetInfo); });
  await ask('Target.setDiscoverTargets', { discover: true });
  await sleep(200);
  created.length = 0;
  await clickOn(selector);
  for (let waited = 0; !created.some(({ type }) => type === 'page') && waited < 5000; waited += 100) await sleep(100);
  const info = created.find(({ type }) => type === 'page');
  assert.ok(info, `${selector} opens a new tab`);
  await sleep(200);
  await ask('Target.closeTarget', { targetId: info.targetId });
  link.close();
  return info;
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
    assert.equal(m.order[m.order.indexOf('fau') - 1], 'leadership', `${at}: after Centro de Estudiantes`);
    assert.equal(m.order[m.order.indexOf('fau') + 1], 'friends', `${at}: before Restobar Friends`);
    assert.equal(m.label, 'UNLP · CEFAU · 2022–2024', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.unlp, `${at}: in the UNLP colour`);
    assert.equal(m.title, language === 'es' ? 'Soporte técnico' : 'Technical support');
    assert.equal(m.lines, 0, `${at}: no place line and no note`);
    // Step 2: the lead.
    assert.equal(m.lead, language === 'es'
      ? 'Estuve a cargo del soporte técnico de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): renové y mantuve sus puestos de trabajo, el servidor de archivos y los plotters, y dejé la red lista para atender a estudiantes y docentes.'
      : 'I was in charge of technical support for the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU): I renewed and maintained its workstations, file server and plotters, and left the network ready to serve students and teachers.', `${at}: the lead`);
    // Step 3: the work order with five ticked rows, then the chips.
    assert.equal(m.checkTitle, language === 'es' ? 'Trabajo realizado' : 'Work done', `${at}: the checklist title`);
    assert.deepEqual(m.rows, language === 'es'
      ? ['Migración de los discos a SATA', 'Reinstalación de los sistemas operativos en todos los equipos', 'Mantenimiento preventivo: pasta térmica y limpieza de gabinetes', 'Reorganización de las conexiones de red', 'Tendido Ethernet de los puestos de atención al público']
      : ['Drives migrated to SATA', 'Operating systems reinstalled on every machine', 'Preventive maintenance: thermal paste and case cleaning', 'Network connections reorganised', 'Ethernet cabling for the public service stations'], `${at}: the five rows, in order`);
    assert.deepEqual(m.ticks, [true, true, true, true, true], `${at}: every row ticked`);
    assert.deepEqual(m.chips, language === 'es' ? ['Hardware', 'Redes', 'Cableado Ethernet', 'Mantenimiento preventivo', 'Atención al público'] : ['Hardware', 'Networking', 'Ethernet cabling', 'Preventive maintenance', 'Customer service'], `${at}: the chips`);
    // Step 4: the photo framed as proof with no callout and no caption, not enlarged; four tiles with decorative icons.
    assert.deepEqual([m.captions, m.photoText], [0, ''], `${at}: no callout and no caption on or under the photo`);
    assert.equal(m.alt, language === 'es' ? 'Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé' : "The copy centre's public PC stations, with the Ethernet cabling I installed", `${at}: the photo's description`);
    assert.equal(m.loaded, true, `${at}: the photo loads`);
    assert.equal(m.photoControls, 0, `${at}: the photo opens nothing`);
    assert.deepEqual(m.tiles, language === 'es' ? ['Puestos de trabajo', 'Puestos de librería', 'Servidor de archivos', 'Plotters'] : ['Workstations', 'Bookshop stations', 'File server', 'Plotters'], `${at}: the four tiles`);
    assert.deepEqual(m.icons, [true, true, true, true], `${at}: each tile has a decorative icon`);
    // Step 5: no Samba, no count of machines, no link.
    assert.ok(!/samba/i.test(m.outside), `${at}: no server software named`);
    assert.ok(!/\d/.test(m.outside), `${at}: no number, so no count of machines`);
    assert.equal(m.links + m.buttons, 0, `${at}: no link and no button`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 8 to 11: what drops where.
    assert.equal(m.chipsShown && m.tilesShown, wide, `${at}: tiles and chips ${wide ? 'show' : 'are not shown'}`);
    if (widthOf(size) < 960) assert.ok(m.photoTop.bottom <= m.leadBox.top + 1, `${at}: the photo goes on top`);
    else assert.ok(m.photoTop.left >= m.copyBox.right - 1, `${at}: the photo beside the work order`);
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
  const cvHtml = await (await fetch(`${ORIGIN}/${DELIVERY.cvHtml}`)).text();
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
      for (const text of [fau.lead[language], fau.checklist.title[language], ...fau.checklist.rows.map((row) => row[language]), ...fau.tags.map((tag) => tag[language]), ...fau.tiles.map((tile) => tile.name[language])]) {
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
    const cut = await evaluate(`${JSON.stringify(['#fau .order li', '#fau .chips li', '#fau .scope li', '#fau .bench-photo img'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    const callouts = await count('#fau .callout, #fau .bench-photo figcaption');
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the checklist, chips, tiles and the photo print`);
    assert.equal(callouts, 0, `${size}: with no callout`);
  }
});

flow('Flow 24 — Panel labels', async () => {
  const LABELS = {
    'bdd-pipeline': ['Software · Proyecto propio · 2026', 'Software · My own project · 2026'], neurohogar: ['Software · Proyecto propio · 2026', 'Software · My own project · 2026'],
    disparate: ['Software · Taller literario · 2026', 'Software · Writing workshop · 2026'],
    proyectos: ['Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'],
    turnero: ['UNLP · CED · 2023', 'UNLP · CED · 2023'], reibot: ['UNLP · CEFI · 2023', 'UNLP · CEFI · 2023'], cinema: ['UNLP · CEFI · 2022', 'UNLP · CEFI · 2022'],
    'curso-inicial': ['UNLP · CEFI · 2022', 'UNLP · CEFI · 2022'], leadership: ['UNLP · CEFI · 2023–2024', 'UNLP · CEFI · 2023–2024'], fau: ['UNLP · CEFAU · 2022–2024', 'UNLP · CEFAU · 2022–2024'],
    friends: ['Gastronomía · Negocio familiar · 2014–2016', 'Food · Family business · 2014–2016'], pizzas: ['Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022']
  };
  const chapterOf = { 'bdd-pipeline': 'software', neurohogar: 'software', disparate: 'software', proyectos: 'hardware', turnero: 'unlp', reibot: 'unlp', cinema: 'unlp', 'curso-inicial': 'unlp', leadership: 'unlp', fau: 'unlp', friends: 'food', pizzas: 'food' };
  const leadsOf = { 'bdd-pipeline': 'bdd-pipeline', neurohogar: 'neurohogar', disparate: 'disparate', turnero: 'turnero', reibot: 'reibot', cinema: 'cinema', 'curso-inicial': 'curso-inicial', leadership: 'leadership', fau: 'fau', friends: 'friends', pizzas: 'pizzas' };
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
      assert.deepEqual(halves, [LABELS.proyectos[language], LABELS.proyectos[language]], `${at}: both halves of the fans panel`);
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
    for (const [id, needles] of Object.entries({ turnero: ['(CED)', code === 'es' ? 'Centro de Estudiantes de Derecho' : 'Law School Student Union'], neurohogar: ['AGPL-3.0'], proyectos: ['edge'],
      reibot: ['(CEFI)'], cinema: ['(CEFI)', 'CEFI'], 'curso-inicial': ['(CEFI)'], leadership: ['(CEFI)', '2024'], friends: ['La Plata'] })) {
      for (const needle of needles) assert.ok(leads[id].includes(needle), `${code}: the lead of ${id} says ${needle}`);
    }
    assert.ok(leads.cinema.includes('Sala CEFI') || leads.cinema.includes('CEFI room'), `${code}: Cinema CEFI keeps its room`);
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


flow('Flow 25 — Mate, Tinta y Disparate panel', async () => {
  const mate = panel('disparate');
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#disparate'); const shown = ${SEEN};
    const text = (selector) => [...root.querySelectorAll(selector)].map((node) => node.textContent.trim());
    const eyebrow = root.querySelector('.eyebrow'); const live = root.querySelector('.mtd-live'); const figure = root.querySelector('.mtd-figure'); const copy = root.querySelector('.mtd-copy');
    const badge = root.querySelector('.built-badge'); const desk = root.querySelector('.mtd-desk'); const phone = root.querySelector('.mtd-phone');
    const box = (node) => { const { left, right, top, bottom, width, height } = node.getBoundingClientRect(); return { left, right, top, bottom, width, height }; };
    return { order: [...document.querySelectorAll('main > section')].map((section) => section.id), label: eyebrow.textContent.replace(/\\s+/g, ' ').trim(), colour: getComputedStyle(eyebrow.querySelector('.chapter')).color,
      title: root.querySelector('h2').textContent, markInTitle: root.querySelector('h2 .bdd-mark, h2 .built-badge, h2 img') !== null, badge: badge && [badge.querySelector('.count b').textContent, shown(badge), badge.title],
      words: root.innerText + ' ' + [...root.querySelectorAll('img')].map((image) => image.alt).join(' '),
      window: { address: desk.querySelector('.bar .addr').textContent, controls: desk.querySelectorAll('.bar .ctl i').length, dots: [...desk.querySelectorAll('.bar i')].filter((glyph) => getComputedStyle(glyph).borderRadius === '50%').length },
      phone: { address: phone.querySelector('.omni').textContent.trim(), android: phone.querySelector('.android') !== null, bar: phone.querySelector('.bar') !== null },
      deskBox: box(desk), phoneBox: box(phone.querySelector('.android')), lead: root.querySelector('.lead').textContent,
      heads: text('.gains li > strong'), headWeight: [...root.querySelectorAll('.gains li > strong')].map((node) => getComputedStyle(node).fontWeight), bullets: text('.gains li'), details: [...root.querySelectorAll('.gains li > span')].map(shown),
      flow: text('.mtd-flow li'), flowShown: shown(root.querySelector('.mtd-flow')), chips: text('.chips li'), chipsShown: shown(root.querySelector('.chips')),
      live: live.textContent.trim(), href: live.getAttribute('href'), target: live.target, rel: live.rel, liveShown: shown(live), links: root.querySelectorAll('a').length, pulse: live.querySelector('.mtd-pulse') !== null,
      captures: [...root.querySelectorAll('.mtd-desk, .mtd-phone')].map((node) => [String(node.closest('[aria-hidden="true"]') !== null), node.querySelector('img').alt, node.querySelector('img').complete && node.querySelector('img').naturalWidth > 0]),
      zoomers: root.querySelectorAll('button, [data-role="zoom"]').length, background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage,
      figureBox: box(figure), copyBox: box(copy), leadBox: box(root.querySelector('.lead')) };
  })()`);
  const check = async (size, language) => {
    const at = `${size} ${language}`;
    const m = await read();
    const width = widthOf(size);
    const phone = width < 720 && size !== '844x390';
    // Step 1: order, label, title with the mark inside its emphasised part, the R34 lead.
    assert.equal(m.order[m.order.indexOf('disparate') - 1], 'menu', `${at}: after Menú`);
    assert.equal(m.order[m.order.indexOf('menu') - 1], 'neurohogar', `${at}: Menú after Tareas Hogar`);
    assert.equal(m.order[m.order.indexOf('disparate') + 1], 'proyectos', `${at}: before Germinator`);
    assert.equal(m.label, language === 'es' ? 'Software · Taller literario · 2026' : 'Software · Writing workshop · 2026', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.software, `${at}: the Software colour`);
    assert.equal(m.title, 'Mate, Tinta y Disparate');
    assert.equal(m.markInTitle, false, `${at}: no logo inside the title`);
    assert.deepEqual(m.badge, [String(mate.scenarios), true, UI.builtWith[language]], `${at}: the badge counts ${mate.scenarios} scenarios`);
    assert.equal(m.lead, mate.lead[language]);
    assert.ok(m.lead.startsWith(language === 'es' ? 'Diseñé, construí y puse en producción el sitio del taller' : 'I designed, built and shipped the site of'), `${at}: the lead opens as R34 says`);
    // Step 2: three bullets, head in bold; no quality bullet.
    assert.deepEqual(m.heads, language === 'es' ? ['Autonomía total', 'Publicación automática', 'Acceso seguro'] : ['Full autonomy', 'Automatic publishing', 'Secure access'], `${at}: the three heads`);
    assert.ok(m.headWeight.every((weight) => Number(weight) >= 600), `${at}: heads in bold`);
    assert.equal(m.bullets[0], language === 'es' ? 'Autonomía total: edita todo desde su panel con Decap CMS, y cada cambio queda como commit en el repositorio.' : 'Full autonomy: she edits everything from her panel with Decap CMS, and every change lands as a commit in the repository.', `${at}: the autonomy bullet`);
    assert.ok(!/bdd-pipeline/i.test(m.bullets.join(' ')), `${at}: no bullet names bdd-pipeline`);
    // Step 3: the publish flow and the chips.
    assert.deepEqual(m.flow, language === 'es' ? ['Edita en Decap', 'Commit', 'GitHub Actions', 'Publicado'] : ['Edits in Decap', 'Commit', 'GitHub Actions', 'Live'], `${at}: the flow`);
    assert.ok(!m.words.includes('/admin'), `${at}: no endpoint named`);
    assert.deepEqual(m.chips, ['Astro', 'Decap CMS', 'Cloudflare Workers', 'GitHub Actions', 'TypeScript'], `${at}: the chips`);
    // Step 4: the one live link, safe.
    assert.equal(m.live, language === 'es' ? 'En producción · disparate.com.ar ↗' : 'Live · disparate.com.ar ↗', `${at}: the live link`);
    assert.equal(m.href, 'https://disparate.com.ar/');
    assert.equal(m.target, '_blank');
    assert.ok(/\bnoopener\b/.test(m.rel), `${at}: no opener`);
    assert.equal(m.links, 1, `${at}: it is the panel's only link`);
    assert.equal(m.liveShown, true, `${at}: the live link shows`);
    // Step 5: two decorative captures, nothing enlarges.
    assert.deepEqual(m.captures, [['true', '', true], ['true', '', true]], `${at}: two decorative captures`);
    assert.equal(m.zoomers, 0, `${at}: the captures open nothing`);
    assert.deepEqual(m.window, { address: 'disparate.com.ar', controls: 3, dots: 0 }, `${at}: the window wears the shared header`);
    assert.deepEqual(m.phone, { address: 'disparate.com.ar', android: true, bar: false }, `${at}: the phone version in the Android phone, with no window header`);
    const overlap = Math.min(m.phoneBox.right, m.deskBox.right) - Math.max(m.phoneBox.left, m.deskBox.left);
    assert.ok(overlap > 4 && Math.min(m.phoneBox.bottom, m.deskBox.bottom) - Math.max(m.phoneBox.top, m.deskBox.top) > 4, `${at}: the phone overlaps the window`);
    assert.ok(m.phoneBox.left > m.deskBox.left + m.deskBox.width / 2 && m.phoneBox.right >= m.deskBox.right - 8, `${at}: over the window's right edge`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 8 to 11: where the figure goes and what drops.
    if (width < 960 && size !== '844x390') assert.ok(m.figureBox.bottom <= m.leadBox.top + 1, `${at}: the figure goes on top`);
    else if (width >= 960) assert.ok(m.figureBox.left >= m.copyBox.right - 1 || m.copyBox.left >= m.figureBox.right - 1, `${at}: the figure beside the copy`);
    assert.equal(m.flowShown, !phone, `${at}: the flow ${phone ? 'is not shown' : 'shows'}`);
    assert.equal(m.chipsShown, !phone, `${at}: the chips ${phone ? 'are not shown' : 'show'}`);
    assert.deepEqual(m.details, mate.bullets.map(() => !phone), `${at}: the bullet details ${phone ? 'are not shown' : 'show'}`);
    await panelFits('disparate', at);
  };
  for (const language of ['es', 'en']) {
    await openIn(language, '#disparate');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      await check(size, language);
    }
    await viewport('1440x900');
    await settle();
    await scrollToPanel(panelAt('disparate'));
    // Step 4: the click opens the live site in a tab that cannot reach back.
    const tab = await clickOpensTab('#disparate .mtd-live');
    assert.equal(tab.canAccessOpener, false, `${language}: the live site cannot reach back`);
    assert.ok(tab.url === '' || tab.url === 'about:blank' || tab.url.startsWith('https://disparate.com.ar'), `${language}: it goes to disparate.com.ar (${tab.url})`);
    // Step 5: clicking a capture opens nothing.
    for (const selector of ['#disparate .mtd-desk img', '#disparate .mtd-phone img']) {
      await clickOn(selector);
      assert.equal((await viewerNow()).open, false, `${language}: ${selector} opens nothing`);
    }
    assert.ok(paintsDark((await read()).background), `${language}: the panel is dark`);
  }
  // Steps 12 and 13: what screen readers get at the phones; the captures have no name.
  for (const language of ['es', 'en']) {
    await openIn(language, '#disparate');
    for (const size of ['360x640', '390x844']) {
      await viewport(size);
      await settle();
      const tree = await readerTree();
      const names = tree.map(({ name }) => name.toLowerCase());
      for (const text of [...mate.flow.map((step) => step[language]), ...mate.stack.map((item) => item[language]), ...mate.bullets.map((bullet) => bullet[language].split(': ').slice(1).join(': '))]) {
        assert.ok(names.some((name) => name.includes(text.toLowerCase())), `a11y ${size} ${language}: ${text}`);
      }
      assert.ok(!tree.some(({ role, name }) => role === 'img' && /mtd-|captura|capture/i.test(name)), `a11y ${size} ${language}: the captures carry no name`);
    }
  }
  // Step 14: print.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#disparate' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const cut = await evaluate(`${JSON.stringify(['#disparate .mtd-flow li', '#disparate .chips li', '#disparate .gains li > strong', '#disparate .gains li > span', '#disparate .mtd-desk img', '#disparate .mtd-desk .bar', '#disparate .mtd-phone .android', '#disparate .mtd-phone img'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the flow, chips, three bullets whole and both captures, in their window and phone, print`);
  }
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
      seal: { alt: seal.alt, inZoom: zoom.contains(seal), box: box(seal), parentButton: seal.closest('button') !== null }, background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage,
      figureBox: box(root.querySelector('.art-figure') ?? zoom), leadBox: box(root.querySelector('.lead')), copyBox: box(root.querySelector('.art-copy') ?? root.querySelector('.lead')), headingNames: root.textContent,
      header: (() => { const bar = root.querySelector('.browser .bar'); return bar && { title: bar.querySelector('.addr').textContent, controls: bar.querySelectorAll('.ctl i').length, hidden: bar.getAttribute('aria-hidden'), shown: shown(bar), background: getComputedStyle(bar).backgroundColor }; })() };
  })()`);
  const check = async (size, language) => {
    const at = `${size} ${language}`;
    const m = await read();
    const width = widthOf(size);
    const phone = width < 720 && size !== '844x390';
    // Step 1: label, title, lead; no old screenshot, rotation chips, repository link or note; the one link leads to its page.
    assert.equal(m.label, 'UNLP · CEFI · 2022', `${at}: the label`);
    assert.equal(m.colour, CHAPTER_COLOUR.unlp);
    assert.equal(m.title, language === 'es' ? 'Curso Inicial 2022' : 'Intro Course 2022');
    assert.equal(m.lead, curso.lead[language]);
    assert.ok(m.lead.includes(language === 'es' ? '16 comisiones' : '16 groups'), `${at}: sixteen groups`);
    assert.deepEqual(m.links, ['curso-inicial/'], `${at}: its one link is its detail page (R53)`);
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
    // Step 5: bullets, chips, seal.
    assert.deepEqual(m.heads, language === 'es' ? ['Un buscador por comisión', 'Alternancia automática', 'Todo el ingreso en una página'] : ['One search per group', 'Automatic rotation', 'The whole intake on one page'], `${at}: the bullet heads`);
    assert.deepEqual(m.chips, ['Python', 'Flask', 'FullCalendar', 'JavaScript'], `${at}: the chips`);
    assert.equal(m.seal.alt, language === 'es' ? 'Ingreso 2022' : '2022 intake', `${at}: the seal`);
    assert.equal(m.seal.parentButton, false, `${at}: the seal is not a button`);
    assert.ok(paintsDark(m.background), `${at}: dark`);
    // Steps 7 to 10: the capture goes on top below 960px; the phones drop the chips and details.
    if (width < 960 && size !== '844x390') assert.ok(m.zoom.bottom <= m.leadBox.top + 1, `${at}: the capture goes on top`);
    assert.equal(m.chipsShown, !phone, `${at}: the chips ${phone ? 'are not shown' : 'show'}`);
    assert.deepEqual(m.details, curso.bullets.map(() => !phone), `${at}: the bullet details ${phone ? 'are not shown' : 'show'}`);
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
      for (const text of [...curso.stack.map((item) => item[language]), ...curso.bullets.map((bullet) => bullet[language].split(': ').slice(1).join(': '))]) assert.ok(names.some((name) => name.includes(text.toLowerCase())), `a11y ${size} ${language}: ${text}`);
    }
  }
  // Step 13: print.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#curso-inicial' });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const cut = await evaluate(`${JSON.stringify(['#curso-inicial [data-role="zoom"] img', '#curso-inicial .browser', '#curso-inicial .browser .bar', '#curso-inicial .chips li', '#curso-inicial .gains li > strong', '#curso-inicial .gains li > span'])}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN}))`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(cut, [], `${size}: the capture in its window, the chips and the bullets whole print`);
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
      assert.deepEqual(m.chips, language === 'es' ? ['Servicio', 'Cocina', 'Barra', 'Soporte técnico', 'Música'] : ['Service', 'Kitchen', 'Bar', 'Technical support', 'Music'], `${at}: the chips`);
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
      else if (widthOf(size) >= 960) assert.ok(m.frame.left >= m.copy.right - 1 || m.copy.left >= m.frame.right - 1, `${at}: the photo beside the copy`);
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
      langs: [...root.querySelectorAll('.langs figcaption')].map((node) => node.textContent), spoken: root.querySelector('.spoken').textContent,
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
  // The three project badges (R40) and the hero's quality seal (D37); Contacto carries none.
  const BADGED = ['neurohogar', 'menu', 'disparate', 'proyectos'];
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
      seal: { box: box(seal), name: seal.getAttribute('aria-label'), role: seal.getAttribute('role'), title: seal.getAttribute('title'), plate: plate(seal), filter: getComputedStyle(seal).filter, focusable: focusable(seal), shown: seen(seal), section: box(seal.closest('section')) },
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
          assert.ok(badge.box.right <= badge.section.right && badge.box.bottom <= badge.section.bottom && badge.box.right > badge.section.right - width / 4, `${at}: ${id} at the panel's bottom right`);
        }
        assert.ok(badge.box.left >= 0 && badge.box.right <= width, `${at}: ${id} not cut sideways`);
        // Step 7: clear of the panel's content.
        assert.deepEqual(badge.covers, [], `${at}: ${id} badge covers nothing`);
      }
      // Step 5: the hero's seal, larger, with a soft shadow, named.
      const sealSide = width <= 600 ? 56 : 72;
      assert.deepEqual([m.seal.box.width, m.seal.box.height], [sealSide, sealSide], `${at}: the seal ${sealSide}px`);
      assert.deepEqual([m.seal.role, m.seal.name, m.seal.title], ['img', BUILT[language], BUILT[language]], `${at}: the seal named, with its tooltip`);
      assert.match(m.seal.filter, /drop-shadow/, `${at}: the seal's soft shadow`);
      assert.ok(m.seal.shown && m.seal.box.right <= m.seal.section.right + 1 && m.seal.box.bottom <= m.seal.section.bottom + 1, `${at}: the seal inside the hero`);
      // Step 6: clear of the hero's content.
      assert.ok(m.hero.length >= 5 && clear(m.seal.box, m.hero), `${at}: the seal sits clear of every text and button of the hero`);
      // Step 8: none takes focus.
      assert.equal(m.insignia.focusable + m.seal.focusable, 0, `${at}: no logo takes focus`);
      // Step 9: plates.
      assert.deepEqual(m.insignia.plate, [LIGHT_PLATE], `${at}: the insignia, light plate`);
      assert.deepEqual(m.seal.plate, [LIGHT_PLATE], `${at}: the seal, light plate`);
      // Step 13: the panels still fit one screen.
      assert.ok(m.scroll <= 0, `${at}: no sideways scroll`);
      if (fitsAt(size) && sizes.indexOf(size) < ALL_SIZES.length) assert.deepEqual(fitProblems(await evaluate(FIT_MEASURE)), [], `fit ${at}`);
    }
  }
  // Steps 8: clicks and Tab skip the logos.
  await openIn('es');
  for (const id of ['bdd-pipeline', 'hero', ...BADGED]) {
    await scrollToPanel(panelAt(id));
    await clickOn(`#${id} :is(.bdd-mark, .built-badge)`);
    assert.equal((await viewerNow()).open, false, `${id}: the logo opens nothing`);
    assert.equal(await evaluate(`document.activeElement.closest('.bdd-mark, .built-badge')`), null, `${id}: the logo takes no focus`);
  }
  await evaluate(`document.querySelector('main').firstElementChild.querySelector('a, button')?.focus()`);
  for (let step = 0; step < 120; step++) {
    await press('Tab');
    assert.equal(await evaluate(`Boolean(document.activeElement?.closest('.bdd-mark, .built-badge'))`), false, 'Tab never lands on a logo');
  }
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
      assert.equal(tree.filter(({ role, name }) => (role === 'img' || role === 'image') && name === BUILT[language]).length, 1, `a11y ${size} ${language}: the seal, once`);
      for (const id of BADGED) {
        const parts = [String(panel(id).scenarios), UI.badge.scenarios[language], UI.badge.verified[language]];
        // The tree lists nodes in no guaranteed order: each part is read, as text; the DOM keeps them in order.
        assert.deepEqual(parts.filter((part) => !names.includes(part)), [], `a11y ${size} ${language}: ${id} read as "${parts.join(' ')}"`);
      }
      assert.equal(names.filter((name) => name === UI.badge.verified[language]).length, 4, `a11y ${size} ${language}: each badge's second line once`);
    }
  }
  // Step 15: print, with the dark plate on every logo; badges in the flow with no box.
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const printed = await read();
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.equal(printed.seal.filter, 'none', `${size}: the seal prints without its shadow`);
    assert.ok(printed.insignia.shown && printed.seal.shown, `${size}: the insignia and the seal print`);
    assert.deepEqual([printed.insignia.plate, printed.seal.plate], [[DARK_PLATE], [DARK_PLATE]], `${size}: dark plates`);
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
});

flow('Flow 30 — bdd-pipeline panel: the detail button, no repository link, no terminal', async () => {
  const REPO = 'github.com/reimonlp/bdd-pipeline';
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#bdd-pipeline'); const link = root.querySelector('a'); const lead = root.querySelector('.lead'); const loop = root.querySelector('.loop');
    const box = (node) => { const { left, right, top, bottom } = node.getBoundingClientRect(); return { left, right, top, bottom }; };
    // How much of a link's own box a finger reaches: nothing else answers inside it.
    const reach = (node) => { node.scrollIntoView({ block: 'center', behavior: 'instant' }); const { left, top, bottom } = node.getBoundingClientRect(); let own = 0;
      for (let y = top + 0.5; y < bottom; y += 1) if (node.contains(document.elementFromPoint(left + 20, y))) own += 1; return own; };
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
    assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/bdd-pipeline/', language], `${language}: the project page opens in the same tab`);
    const back = once('Page.loadEventFired');
    await evaluate('history.back()');
    await Promise.race([back, sleep(1500)]);
    await sleep(300);
    assert.equal(await evaluate('location.pathname'), '/', `${language}: Back returns to the portfolio`);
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
        inner: [radius(bar.querySelector('.ctl i')), radius(frame.querySelector('img')), radius(frame.querySelector('[data-role="zoom"]'))] }; });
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
      assert.deepEqual(ids, widthOf(size) >= 1024 ? ['disparate', 'curso-inicial', 'pizzas'] : ['disparate', 'curso-inicial'], `${at}: the window frames`);
      const titles = { disparate: 'disparate.com.ar', 'curso-inicial': 'Curso Inicial 2022 - UNLP Informática', pizzas: panel('pizzas').app.caption[language] };
      for (const bar of bars) {
        assert.equal(bar.title, titles[bar.id], `${at}: ${bar.id} header`);
        assert.deepEqual([bar.controls, bar.dots], [['min', 'max', 'cls'], 0], `${at}: ${bar.id} glyphs, no dots`);
        assert.ok(bar.frameRadius > 0 && bar.inner.every((radius) => radius === 0), `${at}: ${bar.id} only the outer corners are rounded`);
        heights[`${bar.id} ${size}`] = [bar.height, bar.frameWidth];
      }
      assert.equal(new Set(bars.map((bar) => bar.paint)).size, 1, `${at}: one header style`);
      assert.deepEqual(await evaluate(contrastAudit('.bar *', { hidden: true })), [], `${at}: the header text contrasts`);
    }
    // The header scales with its figure.
    for (const id of ['disparate', 'curso-inicial']) {
      const [wide, narrow] = [heights[`${id} 1440x900`], heights[`${id} 360x640`]];
      if (wide[1] > narrow[1] + 20) assert.ok(wide[0] > narrow[0], `${language}: ${id} header smaller on a narrower figure (${wide} / ${narrow})`);
    }
  }
  await open({ fresh: true });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await evaluate(`[...document.querySelectorAll('.bar')].filter(${SEEN}).map((bar) => bar.closest('section').id)`);
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.deepEqual(printed, ['disparate', 'curso-inicial'], 'the Mate and Curso Inicial windows print with their headers; the Pyzza! browser does not');
});

flow('Flow 32 — Tareas Hogar and Germinator copy', async () => {
  const read = () => evaluate(`(() => { const seen = ${SEEN};
    const tareas = [...document.querySelectorAll('#neurohogar .why li')]; const germinator = [...document.querySelectorAll('#proyectos .why li')];
    return { heads: tareas.map((item) => item.querySelector('strong')?.textContent), headsShown: tareas.map((item) => seen(item) && seen(item.querySelector('strong'))), details: tareas.map((item) => seen(item.querySelector('span'))),
      whole: tareas.map((item) => item.textContent.replace(/\\s+/g, ' ').trim()), germinator: germinator.map((item) => item.textContent.trim()), bold: germinator.filter((item) => item.querySelector('strong, b')).length,
      detail: (() => { const link = document.querySelector('#proyectos a'); const own = link.getBoundingClientRect(); return [link.textContent, link.getAttribute('href'), seen(link), getComputedStyle(link).backgroundColor, own.width >= 44 && own.height >= 44, document.querySelectorAll('#proyectos a').length]; })(),
      body: document.body.innerText };
  })()`);
  for (const language of ['es', 'en']) {
    await openIn(language, '#neurohogar');
    for (const size of ALL_SIZES) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const m = await read();
      assert.deepEqual(m.whole, panel('neurohogar').bullets.map((bullet) => bullet[language].replace(/\s+/g, ' ')), `${at}: the six Tareas Hogar bullets`);
      assert.deepEqual(m.heads, panel('neurohogar').bullets.map((bullet) => bullet[language].split(': ')[0]), `${at}: the bold heads`);
      assert.deepEqual(m.germinator, panel('proyectos').bullets.map((bullet) => bullet[language]), `${at}: the three Germinator bullets`);
      assert.equal(m.bold, 0, `${at}: Germinator has no bold head`);
      assert.deepEqual(m.detail, [panel('proyectos').page.label[language], 'germinator/', true, 'rgb(0, 217, 122)', true, 1], `${at}: the detail button, the panel's only link`);
      assert.ok(!/Calidad verificable|Verifiable quality/.test(m.body), `${at}: no quality bullet anywhere`);
      const phone = widthOf(size) < 720 && size !== '844x390';
      assert.deepEqual(m.details, m.details.map(() => !phone), `${at}: the details ${phone ? 'are not shown' : 'show'}`);
      assert.deepEqual(m.headsShown, m.heads.map((_, index) => size !== '360x640' || index < 2), `${at}: the heads shown`);
      await panelFits('neurohogar', at);
      await panelFits('proyectos', at);
    }
  }
  assert.equal(panel('neurohogar').bullets.length, 6);
  assert.equal(panel('proyectos').bullets.length, 3);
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
        { neurohogar: 3, menu: 2, disparate: 1, proyectos: 6, reibot: 1 }, `${at}: 13 phones`);
      assert.equal(await count('.device, .notch'), 0, `${at}: no other phone mockup`);
      for (const [index, phone] of phones.entries()) {
        const name = `${at}: ${phone.id} phone ${index}`;
        assert.deepEqual(phone.parts, [], `${name}: every part`);
        assert.equal(phone.omni, phone.id === 'disparate' ? 'disparate.com.ar' : null, `${name}: the address pill on Mate only`);
        assert.equal(phone.bar, false, `${name}: no window header`);
        assert.ok(phone.hidden, `${name}: the bars are hidden from readers`);
        // On the short phone reiBOT's phone takes the height left and runs past the panel's edge (R46), so it has no phone proportions to keep.
        if (phone.id === 'reibot') assert.ok(Math.abs(phone.phoneRatio - 19.5 / 9) < 0.15 || !phone.shown || ['844x390', '360x640'].includes(size), `${name}: phone proportions (${phone.phoneRatio.toFixed(2)})`);
        else assert.ok(phone.ratio > (phone.id === 'menu' ? 1.95 : 2) && phone.ratio < 2.3, `${name}: a tall, narrow screen (${phone.ratio.toFixed(2)})`);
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
  for (const [scope, item] of [['#neurohogar', panel('neurohogar')], ['#proyectos', panel('proyectos')]]) {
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
  for (const shot of [...panel('neurohogar').shots.slice(0, 3), ...panel('proyectos').shots]) assert.ok(tree.some(({ role, name }) => role === 'button' && name === `Ampliar captura: ${shot.alt.es}`), `the button for ${shot.alt.es}`);
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await seenAll('.android');
  await send('Emulation.setEmulatedMedia', { media: '' });
  assert.ok(printed.length === 13 && printed.every(Boolean), 'every phone prints');
});

flow('Flow 34 — reiBOT panel', async () => {
  const read = () => evaluate(`(() => {
    const root = document.querySelector('#reibot'); const phone = root.querySelector('.rb-phone'); const head = root.querySelector('.wa-head'); const seen = ${SEEN};
    const box = (node) => { const { left, right, top, bottom, width } = node.getBoundingClientRect(); return { left, right, top, bottom, width }; };
    return { width: Math.round(phone.getBoundingClientRect().width), phone: box(phone), panel: box(root), lead: box(root.querySelector('.lead')),
      head: [head.querySelector('.back') !== null, head.querySelector('img') !== null, head.querySelector('b').textContent, head.querySelector('small').textContent, head.querySelectorAll('.acts i').length],
      headBox: box(head), first: box(root.querySelector('.chat > li')), input: root.querySelector('.wa-input span').textContent, send: root.querySelector('.wa-input i') !== null,
      eye: seen(root.querySelector('.eye')), columns: getComputedStyle(root.querySelector('.feats')).gridTemplateColumns.split(' ').length, chips: seen(root.querySelector('.chips')),
      feats: seen(root.querySelector('.feats')), inputBox: box(root.querySelector('.wa-input')), last: box(root.querySelector('.chat > li:last-child')),
      named: (() => { const { left, top, width, height } = head.querySelector('b').getBoundingClientRect(); return head.contains(document.elementFromPoint(left + width / 2, top + height / 2)); })(),
      chatBox: box(root.querySelector('.chat')),
      messages: [...root.querySelectorAll('.chat li')].map(seen), quotes: [...root.querySelectorAll('.chat blockquote')].map(seen), background: getComputedStyle(root).backgroundColor + ' ' + getComputedStyle(root).backgroundImage };
  })()`);
  const desktopWidth = { '1024x768': 262, '1280x720': 262, '1366x768': 262, '1440x900': 262, '1920x1080': 262, '768x1024': 196, '390x844': 216, '360x640': 216 };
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
      assert.ok(m.messages.every(Boolean) && m.quotes.every(Boolean), `${at}: the whole conversation, quotes included`);
      assert.ok(m.first.top >= m.headBox.bottom - 1, `${at}: the chat stays under the phone's header`);
      if (widthOf(size) >= 720) {
        assert.equal(m.eye, true, `${at}: the eye behind the phone`);
        assert.equal(m.columns, 2, `${at}: the features in two columns`);
      } else {
        assert.ok(m.phone.top >= m.lead.bottom - 1, `${at}: the copy stays on top`);
        assert.ok(m.phone.bottom >= m.panel.bottom - 1 && m.headBox.top >= m.panel.top && m.headBox.bottom <= m.panel.bottom, `${at}: the phone rises from the bottom edge, its header in view`);
        assert.equal(m.chips, size !== '360x640', `${at}: the chips ${size === '360x640' ? 'are not shown' : 'show'}`);
        assert.equal(m.feats, size !== '360x640', `${at}: the feature list ${size === '360x640' ? 'is not shown' : 'shows'}`);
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
const projectPageAt = (path) => async (language, options = {}) => {
  await open({ fresh: true, path, ...options });
  if (language === 'en') await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), language);
};

flow('Flow 35 — bdd-pipeline project page', async () => {
  const PATH = 'bdd-pipeline/';
  const data = projectPage('bdd-pipeline');
  const plain = (text) => text.replaceAll('`', '').replace(/\s+/g, ' ').trim();
  const openPage = projectPageAt(PATH);
  const rows = () => evaluate(`[...document.querySelectorAll('main .loop [data-row]')].map((row) => row.dataset.state)`);

  // Step 1: first visit in Spanish, dark slate, with its title, description and favicon.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, description: document.querySelector('meta[name="description"]').content,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('h1 em')).color })`);
  assert.deepEqual([first.lang, first.title, first.description, first.icon], ['es', 'bdd-pipeline — reimon.dev', data.description.es, '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(2, 6, 23)', 'rgb(52, 211, 153)']);
  assert.ok(first.glow.includes('rgb(30, 41, 59)'), 'the slate glow');

  // Step 2: one stored language for both pages, switched on either.
  await openIn('en', '#bdd-pipeline');
  await follow('#bdd-pipeline .to-page a');
  assert.equal(await page.language(), 'en', 'the page opens in the portfolio\'s language');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused(), await evaluate('document.activeElement.ariaLabel')], ['es', 'language-toggle', 'Switch language to English']);
  await reload();
  assert.equal(await page.language(), 'es', 'the language holds');
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#bdd-pipeline', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('bdd-pipeline').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3, 4, 6, 7, 11 to 16: every text of the data in this language, none of the other, and no name, phone or endpoint.
    const body = plain(await evaluate(`document.title + ' ' + document.querySelector('meta[name="description"]').content + ' ' + document.body.textContent`));
    for (const pair of pageStrings(data)) {
      assert.ok(body.includes(plain(pair[language])), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(plain(pair[other])), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:/i, `${language}: neither the author's name nor a phone`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.stages code')].map((node) => node.textContent)`), ['analyst', 'spec-writer', 'gherkin-writer', 'core', 'qa']);
    // Step 13: each bar is its count over 1100, the largest.
    const bars = await evaluate(`[...document.querySelectorAll('.bars li')].map((row) => [Number(row.querySelector('b').textContent), row.querySelector('.fill').getBoundingClientRect().width / row.querySelector('.track').getBoundingClientRect().width])`);
    assert.deepEqual(bars.map(([uses]) => uses), [1100, 889, 590, 93, 92, 48]);
    for (const [uses, share] of bars) assert.ok(Math.abs(share - uses / 1100) < 0.005, `${language}: the bar of ${uses} is ${share}`);
    // Step 16: eleven links; only the two to GitHub open a new tab.
    const links = await evaluate(`[...document.querySelectorAll('a')].map((link) => [link.getAttribute('href'), link.target])`);
    assert.deepEqual(links.map(([href, target]) => `${href}${target && ` ${target}`}`), ['../#bdd-pipeline', 'https://github.com/reimonlp/bdd-pipeline _blank', '#contacto',
      '../#proyectos', '../#neurohogar', '../', '../#disparate', '../#menu', 'https://github.com/reimonlp/bdd-pipeline _blank', `mailto:${PROFILE.email}`, '../#bdd-pipeline']);

    // Step 4: the Software colour, the light plate, the emerald word. Step 7: the bold lead words and the frame's header, whose glyphs do nothing.
    const head = await evaluate(`(() => { const shown = (node) => getComputedStyle(node).display !== 'none';
      return { chapter: getComputedStyle(document.querySelector('.kicker .chapter')).color, plates: [...document.querySelectorAll('.intro .bdd-mark img')].map((img) => [img.src.split('/').at(-1), shown(img)]),
        word: document.querySelector('h1 em').textContent, bold: [...document.querySelectorAll('.stages b')].map((node) => node.textContent), bolder: [...document.querySelectorAll('.stages b')].every((node) => Number(getComputedStyle(node).fontWeight) >= 600),
        bar: [document.querySelector('.case-frame .addr').textContent, [...document.querySelectorAll('.case-frame .ctl i')].map((glyph) => glyph.className), document.querySelectorAll('.case-frame .bar i[style*="radius"]').length] };
    })()`);
    await open({ hash: '#neurohogar' });
    assert.equal(head.chapter, await evaluate(`getComputedStyle(document.querySelector('#bdd-pipeline .chapter')).color`), `${language}: "Software" in the portfolio's Software colour`);
    await openPage(language);
    assert.deepEqual(head.plates.filter(([, shown]) => shown), [['bdd-logo-light.svg', true]], `${language}: the light plate on screen`);
    assert.equal(head.word, 'pipeline');
    assert.deepEqual(head.bold, data.sections.find((section) => section.steps).steps.map((step) => step.lead[language]));
    assert.ok(head.bolder, `${language}: the lead words are bold`);
    assert.deepEqual(head.bar, [data.sections.find((section) => section.steps).caption[language], ['min', 'max', 'cls'], 0], `${language}: the frame's header, glyphs and no dots`);
    const before = await evaluate(`location.href + document.body.innerHTML.length`);
    for (const glyph of ['min', 'max', 'cls']) await clickOn(`.case-frame .ctl .${glyph}`);
    await sleep(150);
    assert.equal(await evaluate(`location.href + document.body.innerHTML.length`), before, `${language}: the frame's glyphs do nothing`);
    // Steps 4, 7, 11, 12, 18: the layout by width, the bar in view to the foot, nothing past the sides.
    for (const size of [...FIT_SIZES, '719x900', '720x900', '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const width = widthOf(size);
      await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        const [tag, line] = [box('.rows code'), box('.rows p')]; const [steps, frame] = [box('.stages'), box('.case-frame')];
        return { wide: document.documentElement.scrollWidth - innerWidth, scrolls: document.documentElement.scrollHeight > innerHeight, bar: box('.topbar').top, foot: scrollY + innerHeight - document.documentElement.scrollHeight,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && !node.closest('.sr-only') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          logo: box('.bdd-mark').width, figures: inFirstRow('.figures > div'), cards: inFirstRow('.cards li'), tagBeside: tag.right <= line.left, frameBeside: steps.right <= frame.left, frameUnder: frame.top >= steps.bottom };
      })()`);
      assert.deepEqual([m.wide, m.scrolls, m.bar, m.past], [0, true, 0, []], `${at}: it scrolls, only down, under its bar`);
      assert.ok(Math.abs(m.foot) < 2, `${at}: no snapping holds the scroll`);
      assert.deepEqual([m.logo, m.figures, m.cards, m.tagBeside], [width >= 960 ? 96 : 72, width >= 720 ? 4 : 2, width >= 960 ? 3 : width >= 720 ? 2 : 1, width >= 720], `${at}: the layout`);
      assert.deepEqual([m.frameBeside, m.frameUnder], [width >= 960, width < 960], `${at}: the frame beside or under the steps`);
      if (width >= 960) {
        // Step 7: scrolling through the steps, the frame stays in view beside them.
        for (let step = 0; step < 4; step++) {
          await evaluate(`document.querySelectorAll('.stages li')[${step}].scrollIntoView({ block: 'center', behavior: 'instant' })`);
          await sleep(100);
          assert.ok(await evaluate(`(() => { const box = document.querySelector('.case-frame').getBoundingClientRect(); return (Math.min(box.bottom, innerHeight) - Math.max(box.top, 0)) / box.height > 0.5; })()`), `${at}: the frame stays in view at step ${step + 1}`);
        }
      }
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      // Step 19: contrast.
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 19: one main landmark, the decoration out of the tree, the case and the counts read.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.ok(!tree.some(({ role }) => role === 'image' || role === 'img'), `${language}: the logo and the drawing are decoration`);
    for (const text of [panel('bdd-pipeline').loop.label[language], '889']) assert.ok(tree.some(({ name }) => name === text), `${language}: "${text}" is read`);
    await viewport('1440x900');
    // From the first control, so a toggle clicked earlier is not where Tab starts.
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

  // Steps 5 and 13: the jump, the two new tabs and the usage rows that open the portfolio on their panel.
  await openPage('es');
  for (const selector of ['.intro .actions a', '.bars li:last-child a']) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: 'center', behavior: 'instant' })`);
    const tab = await clickOpensTab(selector);
    assert.equal(tab.canAccessOpener, false, `${selector} cannot reach back`);
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(selector)}).href`), 'https://github.com/reimonlp/bdd-pipeline', `${selector} leads to the repository`);
  }
  await evaluate(`scrollTo({ top: 0, behavior: 'instant' })`);
  await clickOn('.intro .actions a:last-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight && document.querySelector('#contacto h2').getBoundingClientRect().top >= document.querySelector('.topbar').getBoundingClientRect().bottom]`), ['#contacto', true]);
  for (const [index, hash] of ['#proyectos', '#neurohogar', '', '#disparate'].entries()) {
    await open({ path: PATH });
    await follow(`.bars li:nth-child(${index + 1}) a`);
    assert.equal(await evaluate('location.pathname + location.hash'), `/${hash}`);
    assert.ok(await evaluate(`Math.abs(document.querySelector('${hash || '#hero'}').getBoundingClientRect().top) < 2`), `${hash || 'the portfolio'} is in view`);
  }

  // Step 8: at one same width each row is drawn inside the frame as on the panel.
  const drawn = (scope) => evaluate(`[...document.querySelectorAll('${scope} .loop [data-row]')].map((row) => [row, ...row.querySelectorAll('.gate, svg, code, span')].map((node) => { const style = getComputedStyle(node);
    return ['display', 'color', 'fontSize', 'fontFamily', 'fontWeight', 'padding', 'borderTop', 'borderRadius', 'backgroundColor', 'backgroundImage', 'stroke', 'gap', 'alignItems'].map((name) => style[name]).join('|'); }))`);
  for (const size of ['1440x900', '390x844']) {
    await open({ fresh: true, size, hash: '#bdd-pipeline', scripts: [CLOCK] });
    await evaluate(`dispatchEvent(new Event('beforeprint'))`);
    await sleep(600);
    const onPanel = await drawn('#bdd-pipeline');
    await open({ fresh: true, size, path: PATH, scripts: [CLOCK] });
    assert.deepEqual(await drawn('main'), onPanel, `${size}: the rows keep their panel styling`);
  }

  // Step 9: the case plays while a third of the frame shows, stops at a tenth and starts over.
  await open({ fresh: true, path: PATH, scripts: [CLOCK] });
  const show = async (share) => { await evaluate(`(() => { const box = document.querySelector('.case-frame').getBoundingClientRect(); scrollBy({ top: box.top - innerHeight + box.height * ${share}, behavior: 'instant' }); })()`); await sleep(250); };
  assert.ok((await rows()).every((state) => state === 'pass'), 'off screen it shows finished');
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

  // Step 10: reduced motion.
  await reduceMotion(true);
  await open({ fresh: true, path: PATH, scripts: [CLOCK] });
  await show(1);
  await advance(20000);
  assert.ok((await rows()).every((state) => state === 'pass'), 'reduced motion: the finished case');
  assert.equal(await evaluate('document.getAnimations().length'), 0, 'reduced motion: nothing moves');
  await reduceMotion(false);

  // Step 17: nothing from outside the site.
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 20: print from a desktop and a phone window, the case mid-play.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size, scripts: [CLOCK] });
      await show(0.5);
      await advance(9000);
      assert.ok(!(await rows()).every((state) => state === 'pass'), 'the case is mid-play');
      await evaluate(`window.__printed = null; addEventListener('beforeprint', () => { window.__printed = [...document.querySelectorAll('main .loop [data-row]')].every((row) => row.dataset.state === 'pass'); }); true`);
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const { data: file } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: false });
      const media = [...Buffer.from(file, 'base64').toString('latin1').matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(([, width, height]) => `${Math.round(width)}x${Math.round(height)}`);
      assert.deepEqual([...new Set(media)], ['595x842'], 'A4 portrait');
      const paper = await evaluate(`({ green: window.__printed, ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, bar: ${SEEN}(document.querySelector('.case-frame .bar')),
        logo: [...document.querySelectorAll('.bdd-mark img')].filter((node) => node.getClientRects().length).map((node) => node.src.split('/').at(-1)),
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, code, a)')].filter((node) => !node.closest('figure')).map((node) => getComputedStyle(node).color))],
        frame: getComputedStyle(document.querySelector('.case-frame .phase > b')).color })`);
      assert.deepEqual(paper, { green: true, ground: 'rgb(255, 255, 255)', controls: 0, sections: 8, bar: true, logo: ['bdd-logo.svg'], ink: ['rgb(17, 17, 17)'], frame: 'rgb(245, 243, 238)' }, `${size} ${language}: the printed page`);
      await send('Emulation.setEmulatedMedia', { media: '' });
    }
  }
});

flow('Flow 36 — Germinator project page', async () => {
  const PATH = 'germinator/';
  const data = projectPage('germinator');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);

  // Steps 1 and 13: first visit in Spanish, near-black green, with its title, description and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, description: document.querySelector('meta[name="description"]').content,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname, ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.description, first.icon], ['es', 'Germinator — reimon.dev', data.description.es, '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(7, 11, 8)', 'rgb(56, 226, 141)']);
  assert.ok(first.glow.includes('rgb(18, 48, 31)'), 'the green glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: one stored language for both pages, switched on either, and the way back.
  await openIn('en', '#proyectos');
  await follow('#proyectos .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/germinator/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#proyectos', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('proyectos').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const hardware = await evaluate(`getComputedStyle(document.querySelector('#proyectos .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 10: every text of the data in this language, none of the other, and no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github/i, `${language}: no author's name, phone or repository`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => { const box = (node) => node.getBoundingClientRect(); const bar = (row) => box(row.querySelector('.fill')).width / box(row.querySelector('.track')).width;
      return { hardware: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length, titles: [...document.querySelectorAll('.tier h3')].map((node) => node.textContent),
        links: [...document.querySelectorAll('.tiers > .wire')].map((node) => node.textContent), parts: document.querySelectorAll('.tier.core .outs li').length,
        bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
        cycle: document.querySelectorAll('.safety figure').length, bars: [...document.querySelectorAll('.areas li')].map((row) => [Number(row.querySelector('b').textContent), bar(row)]),
        anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length };
    })()`);
    assert.deepEqual([content.hardware, content.logo, content.buttons], [hardware, 0, 0], `${language}: "Hardware" in its colour, no logo, still captures`);
    assert.deepEqual([content.titles, content.links, content.parts], [part('layers').layers.map((layer) => layer.title[language]), part('layers').layers.slice(0, 2).map((layer) => layer.link[language]), 4], `${language}: the layers and their links`);
    assert.deepEqual(content.bold, [...part('cabinet').parts, ...part('advisor').steps].map((step) => step.lead[language]));
    // Step 4a: six numbered markers, each over the render, where the data puts its part.
    const cabinet = await evaluate(`(() => { const shot = document.querySelector('.cabinet .shot img').getBoundingClientRect();
      return [...document.querySelectorAll('.cabinet .pin')].map((pin) => { const own = pin.getBoundingClientRect(); const [x, y] = [own.left + own.width / 2, own.top + own.height / 2];
        return [pin.textContent, Math.round((x - shot.left) / shot.width * 1000) / 10, Math.round((y - shot.top) / shot.height * 1000) / 10, pin.getAttribute('aria-hidden')]; }); })()`);
    assert.equal(cabinet.length, 6, `${language}: six markers`);
    cabinet.forEach(([number, x, y, hidden], index) => {
      const { marker } = part('cabinet').parts[index];
      assert.deepEqual([number, hidden], [String(index + 1), 'true'], `${language}: marker ${index + 1}`);
      assert.ok(Math.abs(x - marker.x) < 0.6 && Math.abs(y - marker.y) < 0.6, `${language}: marker ${index + 1} lies at ${x}%, ${y}%`);
    });
    // Step 6: the cuts with no drawing under them. Step 9: each bar is its count over 298, and the counts are the first figure.
    assert.equal(content.cycle, 0, `${language}: no heater cycle`);
    assert.deepEqual(content.bars.map(([count]) => count), [298, 188, 145, 137, 102, 64, 63, 62, 41]);
    assert.equal(content.bars.reduce((sum, [count]) => sum + count, 0), 1100);
    for (const [count, share] of content.bars) assert.ok(Math.abs(share - count / 298) < 0.005, `${language}: the bar of ${count} is ${share}`);
    assert.deepEqual(content.anchors, ['../#proyectos', '#contacto', '../bdd-pipeline/', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#proyectos'], `${language}: six links, all in this tab`);

    // Steps 3, 5, 7, 8, 9, 11, 12: the layout by width, nothing past the sides, targets and contrast.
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
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg, .leaf') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          figures: inFirstRow('.figures > div'), views: inFirstRow('.views > li'), bars: [...document.querySelectorAll('.areas .fill')].every((node) => node.getBoundingClientRect().width > 20 && node.getBoundingClientRect().height > 4),
          phone: [beside('.intro h1', '.intro .android'), under('.intro .actions', '.intro .android')], advisor: [beside('.advisor .stages', '.advisor .android'), under('.advisor .stages', '.advisor .android')],
          cabinet: [beside('.cabinet .stages', '.cabinet .model'), under('.cabinet .model', '.cabinet .stages'), under('.cabinet h2', '.cabinet .model')],
          note: [beside('.tier h3', '.tier .fails'), under('.tier h3', '.tier .fails')], view: [beside('.views .android', '.views h3'), under('.views .android', '.views h3')] };
      })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.figures, m.views, m.bars], [0, [], tablet ? 4 : 2, tablet ? 4 : 1, true], `${at}: the layout`);
      assert.deepEqual([m.phone, m.advisor, m.note, m.view], [[wide, !wide], [wide, !wide], [tablet, !tablet], [!tablet, tablet]], `${at}: the phones and the notes beside or under their text`);
      assert.deepEqual(m.cabinet, [wide, !wide, !wide], `${at}: the render beside the list, or first under the heading`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 12: one main landmark, the captures described, the drawings out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), [data.capture, part('cabinet').figure, part('advisor').capture, ...part('app').screens].map((shot) => shot.alt[language]).sort(), `${language}: the captures and the render`);
    assert.ok(tree.some(({ name }) => name === '298'), `${language}: the counts are read`);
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
  await evaluate(`document.querySelector('.cabinet .model').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await sleep(400);
  assert.match(await evaluate(`document.querySelector('.cabinet .model img').currentSrc`), /germinator-gabinete-600\.webp$/, '390x844: the narrower copy');

  // Steps 3, 9 and 10: the jump stays here, and both bdd-pipeline links and the last button lead inside the site.
  await open({ fresh: true, path: PATH });
  await clickOn('.intro .actions a:first-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight]`), ['#contacto', true]);
  for (const [selector, address] of [['.intro .actions a:last-child', '/bdd-pipeline/'], ['.tested .more', '/bdd-pipeline/'], ['#contacto .actions a:last-child', '/#proyectos']]) {
    await open({ path: PATH });
    await follow(selector);
    assert.equal(await evaluate('location.pathname + location.hash'), address, `${selector} leads to ${address}`);
  }

  // Step 14: print from a desktop and a phone window.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a, .leaf')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, phones: [...document.querySelectorAll('.android')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption)')].filter((node) => !node.closest('.android')).map((node) => getComputedStyle(node).color))],
        bezel: getComputedStyle(document.querySelector('.android')).backgroundColor })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 10, phones: 6, ink: ['rgb(17, 17, 17)'], bezel: 'rgb(10, 12, 11)' }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 37 — Tareas Hogar project page', async () => {
  const PATH = 'tareas-hogar/';
  const data = projectPage('tareas-hogar');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';
  const COUNTS = [173, 135, 135, 125, 99, 85, 81, 56];

  // Steps 1 and 13: first visit in Spanish, deep green with its glow and its stones, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color,
    stones: getComputedStyle(document.querySelector('.leaf')).backgroundImage })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Tareas Hogar — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(11, 34, 26)', 'rgb(158, 208, 180)']);
  assert.ok(first.glow.includes('rgb(38, 84, 62)'), 'the green glow');
  assert.match(first.stones, /stones-bg\.webp/, 'the panel\'s stones behind the header');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's sage button, with no repository address, opens the page in the stored language; the toggle and the way back.
  await openIn('en', '#neurohogar');
  const button = await evaluate(`(() => { const link = document.querySelector('#neurohogar .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, repository: document.getElementById('neurohogar').innerHTML.includes('github.com/neurohogar') }; })()`);
  assert.deepEqual(button, { text: panel('neurohogar').page.label.en, fill: 'rgb(158, 208, 180)', ink: 'rgb(11, 34, 26)', repository: false });
  await follow('#neurohogar .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/tareas-hogar/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#neurohogar', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('neurohogar').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const software = await evaluate(`getComputedStyle(document.querySelector('#neurohogar .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 10: every text of the data in this language, none of the other; no name, phone or endpoint, and the one repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:/i, `${language}: no author's name or phone`);
    assert.deepEqual([...new Set(source.match(/github\.com\/[\w.\/-]+/g))], ['github.com/neurohogar/tareas-hogar'], `${language}: the one repository`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => { const box = (node) => node.getBoundingClientRect(); const bar = (row) => box(row.querySelector('.fill')).width / box(row.querySelector('.track')).width;
      return { software: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
        rules: [...document.querySelectorAll('.safety li h3')].map((node) => node.textContent), screens: [...document.querySelectorAll('.views h3')].map((node) => node.textContent),
        bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
        dates: [...document.querySelectorAll('.rows code')].map((node) => node.textContent), bars: [...document.querySelectorAll('.areas li')].map((row) => [Number(row.querySelector('b').textContent), bar(row)]),
        anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target + ' ' + link.rel)), buttons: document.querySelectorAll('main button').length };
    })()`);
    assert.deepEqual([content.software, content.logo, content.buttons], [software, 0, 0], `${language}: "Software" in its colour, no logo, still captures`);
    assert.deepEqual(content.rules, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four rules`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.deepEqual(content.screens, part('app').screens.map((screen) => screen.title[language]), `${language}: the three screens`);
    assert.deepEqual(content.dates, part('speed').rows.map((row) => row.tag[language]), `${language}: the evolution's dates`);
    // Step 9: each bar is its count over 173, and the counts are the first figure.
    assert.deepEqual(content.bars.map(([count]) => count), COUNTS);
    assert.equal(content.bars.reduce((sum, [count]) => sum + count, 0), 889);
    for (const [count, share] of content.bars) assert.ok(Math.abs(share - count / 173) < 0.005, `${language}: the bar of ${count} is ${share}`);
    assert.deepEqual(content.anchors, ['../#neurohogar', '#contacto', `${REPOSITORY} _blank noopener noreferrer`, '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#neurohogar'], `${language}: six links, only the repository in a new tab`);

    // Steps 3, 6, 7, 8, 9, 11, 12: the layout by width, nothing past the sides, targets and contrast.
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
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg, .leaf') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          figures: inFirstRow('.figures > div'), views: inFirstRow('.views > li'), bars: [...document.querySelectorAll('.areas .fill')].every((node) => node.getBoundingClientRect().width > 20 && node.getBoundingClientRect().height > 4),
          phone: [beside('.intro h1', '.intro .android'), under('.intro .actions', '.intro .android')], advisor: [beside('.advisor .stages', '.advisor .android'), under('.advisor .stages', '.advisor .android')],
          view: [beside('.views .android', '.views h3'), under('.views .android', '.views h3')], date: [beside('.rows code', '.rows p'), under('.rows code', '.rows p')] };
      })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.figures, m.views, m.bars], [0, [], tablet ? 4 : 2, tablet ? 3 : 1, true], `${at}: the layout`);
      assert.deepEqual([m.phone, m.advisor, m.view, m.date], [[wide, !wide], [wide, !wide], [!tablet, tablet], [tablet, !tablet]], `${at}: the phones and the dates beside or under their text`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 12: one main landmark, the captures described, the bars and the stones out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), [data.capture, part('advisor').capture, ...part('app').screens].map((shot) => shot.alt[language]).sort(), `${language}: the captures`);
    assert.ok(tree.some(({ name }) => name === '173'), `${language}: the counts are read`);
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

  // Steps 3, 9 and 10: the jump stays here, and the bdd-pipeline link and the last button lead inside the site.
  await open({ fresh: true, path: PATH });
  await clickOn('.intro .actions a:first-child');
  await sleep(200);
  assert.deepEqual(await evaluate(`[location.hash, document.querySelector('#contacto h2').getBoundingClientRect().top < innerHeight]`), ['#contacto', true]);
  for (const [selector, address] of [['.tested .more', '/bdd-pipeline/'], ['#contacto .actions a:last-child', '/#neurohogar']]) {
    await open({ path: PATH });
    await follow(selector);
    assert.equal(await evaluate('location.pathname + location.hash'), address, `${selector} leads to ${address}`);
  }

  // Step 14: print from a desktop and a phone window.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a, .leaf')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, phones: [...document.querySelectorAll('.android')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('.android')).map((node) => getComputedStyle(node).color))],
        bezel: getComputedStyle(document.querySelector('.android')).backgroundColor })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 9, phones: 5, ink: ['rgb(17, 17, 17)'], bezel: 'rgb(10, 12, 11)' }, `${size} ${language}: the printed page`);
    }
  }
});

// ---------- Run ----------

let failed = false;
flow('Flow 38 — Turnero del CED project page', async () => {
  const PATH = 'turnero/';
  const data = projectPage('turnero');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.tv, .browser, .photo';

  // Steps 1 and 12: first visit in Spanish, near-black with its plum glow and orchid accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Turnero del CED — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(11, 8, 13)', 'rgb(217, 134, 207)']);
  assert.ok(first.glow.includes('rgb(58, 24, 56)'), 'the plum glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's orchid button under its captures, at every size, opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#turnero', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#turnero .to-page a'); const own = link.getBoundingClientRect(); const shots = [...document.querySelectorAll('#turnero [data-role="zoom"]')].filter(${SEEN});
      return [${SEEN}(link), shots.length > 0 && shots.every((shot) => shot.getBoundingClientRect().top < own.top)]; })()`);
    assert.deepEqual(shown, [true, true], `${size}: the detail button shows, under the captures`);
  }
  await openIn('en', '#turnero');
  const button = await evaluate(`(() => { const link = document.querySelector('#turnero .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#turnero a').length }; })()`);
  assert.deepEqual(button, { text: panel('turnero').page.label.en, fill: 'rgb(217, 134, 207)', ink: 'rgb(26, 11, 25)', links: 1 });
  await follow('#turnero .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/turnero/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#turnero', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('turnero').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#turnero .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github/i, `${language}: no author's name, phone or repository`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      tv: [document.querySelectorAll('.intro .tv').length, getComputedStyle(document.querySelector('.tv-panel')).aspectRatio, document.querySelectorAll('.intro .android, .intro .browser').length],
      photo: [document.querySelectorAll('.advisor .photo img').length, document.querySelectorAll('.advisor :is(.android, .browser, .tv)').length],
      windows: [...document.querySelectorAll('.views .browser .addr')].map((node) => node.textContent), screens: [...document.querySelectorAll('.views h3')].map((node) => node.textContent),
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      ticket: [...document.querySelectorAll('.safety li h3')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.tv, [1, '16 / 9', 0], `${language}: the monitor in a 16:9 television, alone`);
    assert.deepEqual(content.photo, [1, 0], `${language}: the kiosk photo with no frame`);
    assert.deepEqual(content.windows, part('app').screens.map((screen) => screen.caption[language]), `${language}: the windows titled by the captions`);
    assert.deepEqual(content.screens, part('app').screens.map((screen) => screen.title[language]), `${language}: the two screens`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.deepEqual(content.ticket, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four ticket steps`);
    assert.deepEqual(content.anchors, ['../#turnero', '#contacto', '#app-title', `mailto:${PROFILE.email}`, '../#turnero'], `${language}: five links, all in this tab`);

    // Steps 3, 5, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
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
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          figures: inFirstRow('.figures > div'), views: inFirstRow('.views > li'),
          tv: [beside('.intro h1', '.intro .tv'), under('.intro .actions', '.intro .tv')], photo: [beside('.advisor .stages', '.advisor .photo'), under('.advisor .stages', '.advisor .photo')] };
      })()`);
      const [wide, tablet] = [width >= 960, width >= 720];
      assert.deepEqual([m.wide, m.past, m.figures, m.views], [0, [], tablet ? 4 : 2, tablet ? 2 : 1], `${at}: the layout`);
      assert.deepEqual([m.tv, m.photo], [[wide, !wide], [wide, !wide]], `${at}: the television and the photo beside or under their text`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, the captures and the photo described, the stand out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name).sort(), [data.capture, part('advisor').capture, ...part('app').screens].map((shot) => shot.alt[language]).sort(), `${language}: the captures`);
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

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#app-title', '#app-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/turnero/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#turnero');

  // Step 13: print from a desktop and a phone window.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 7, frames: 4, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 39 — reiBOT project page', async () => {
  const PATH = 'reibot/';
  const data = projectPage('reibot');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.android, .avatar';

  // Steps 1 and 12: first visit in Spanish, near-black with its deep red glow and red accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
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
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/reibot/', 'en']);
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#reibot', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('reibot').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#reibot .chapter')).color`);
  const chat = panel('reibot').chat.messages.map((message) => message.text);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|\/action\//i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      phone: [document.querySelectorAll('.intro .android').length, document.querySelectorAll('.intro .wa-head, .intro .wa-input').length, document.querySelectorAll('.intro :is(.browser, .tv)').length],
      chat: [...document.querySelectorAll('.intro .chat > li')].map((item) => [item.lang, [...item.querySelectorAll('.text')].map((node) => node.textContent.replace(/\\s+/g, ' ').trim()).at(-1)]),
      avatar: [document.querySelectorAll('.advisor .avatar img').length, getComputedStyle(document.querySelector('.advisor .avatar img')).borderRadius, document.querySelectorAll('.advisor :is(.android, .browser, .tv)').length],
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: [...document.querySelectorAll('.stages code')].every((node) => getComputedStyle(node).fontFamily.includes('JetBrains Mono')),
      cards: [...document.querySelectorAll('.gates .cards h3')].map((node) => node.textContent), api: [...document.querySelectorAll('.safety li h3')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.title, ['reiBOT', 'i', 'rgb(255, 90, 69)'], `${language}: the title with its red "i"`);
    assert.deepEqual(content.phone, [1, 2, 0], `${language}: the chat in the phone, with its header and input bar, alone`);
    assert.deepEqual(content.chat.map(([lang]) => lang), chat.map(() => 'es'), `${language}: the chat in Spanish`);
    assert.equal(content.chat.at(-1)[1], chat.at(-1), `${language}: the panel's chat`);
    assert.deepEqual(content.avatar, [1, '50%', 0], `${language}: the round avatar with no frame`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.equal(content.mono, true, `${language}: the commands in monospace`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]), `${language}: the four cards`);
    assert.deepEqual(content.api, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four API items`);
    assert.deepEqual(content.anchors, ['../#reibot', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#reibot'], `${language}: five links, all in this tab`);

    // Steps 3, 5, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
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
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.gates .cards > li'),
          phone: [beside('.intro h1', '.intro .android'), under('.intro .actions', '.intro .android')], avatar: [beside('.advisor .stages', '.advisor .avatar'), under('.advisor .stages', '.advisor .avatar')] };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards], [0, [], wide ? 2 : 1], `${at}: the layout`);
      assert.deepEqual([m.phone, m.avatar], [[wide, !wide], [wide, !wide]], `${at}: the phone and the avatar beside or under their text`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, the chat announced as the panel's, the avatar described, the phone's chrome out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.ok(tree.some(({ role, name }) => role === 'list' && name === panel('reibot').chat.label[language]), `${language}: the chat is announced`);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [part('advisor').capture.alt[language]], `${language}: the avatar`);
    assert.ok(!tree.some(({ name }) => [panel('reibot').chat.status.es, panel('reibot').chat.input.es].includes(name)), `${language}: the phone's header and input bar are not in the tree`);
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

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/reibot/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#reibot');

  // Step 13: print from a desktop and a phone window: the chat in its phone without the app's header and input bar.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        messages: [...document.querySelectorAll('.intro .chat > li')].filter(${SEEN}).length, chrome: [...document.querySelectorAll('.wa-head, .wa-input')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 7, frames: 2, messages: chat.length, chrome: 0, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 40 — Curso Inicial project page', async () => {
  const PATH = 'curso-inicial/';
  const data = projectPage('curso-inicial');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.browser, .avatar';
  const HEADER = 'Curso Inicial 2022 - UNLP Informática';

  // Steps 1 and 12: first visit in Spanish, deep violet with its glow and gold accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Curso Inicial 2022 — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(22, 2, 31)', 'rgb(255, 197, 15)']);
  assert.ok(first.glow.includes('rgb(106, 26, 134)'), 'the violet glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's gold button under its copy, at every size, with the panel still on one screen; it opens the page in the stored language; the toggle and the way back.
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
  assert.deepEqual(button, { text: panel('curso-inicial').page.label.en, fill: 'rgb(255, 197, 15)', ink: 'rgb(28, 6, 40)', links: 1 });
  await follow('#curso-inicial .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/curso-inicial/', 'en']);
  assert.equal(await evaluate('document.title'), 'Intro Course 2022 — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#curso-inicial', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('curso-inicial').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#curso-inicial .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|ingreso_info_unlp|\/buscar|\/c\//i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      window: [document.querySelectorAll('.intro .browser').length, document.querySelector('.intro .browser .addr').textContent, document.querySelectorAll('.intro .browser img').length,
        document.querySelectorAll('.intro .browser :is(a, button)').length, document.querySelectorAll('.intro :is(.android, .tv)').length],
      seal: [document.querySelectorAll('.advisor .avatar img').length, getComputedStyle(document.querySelector('.advisor .avatar img')).borderRadius, document.querySelectorAll('.advisor :is(.android, .browser, .tv)').length],
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: [...document.querySelectorAll('.stages code')].map((node) => [node.textContent, getComputedStyle(node).fontFamily.includes('JetBrains Mono')]),
      cards: [...document.querySelectorAll('.gates .cards h3')].map((node) => node.textContent), pass: [...document.querySelectorAll('.safety ol li h3')].map((node) => node.textContent),
      chips: [...document.querySelectorAll('.stack .chips li')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.title, [data.title[language], '2022', 'rgb(255, 197, 15)'], `${language}: the title with its gold "2022"`);
    assert.deepEqual(content.window, [1, HEADER, 1, 0, 0], `${language}: the capture alone in its window, untranslated header, not a control`);
    assert.deepEqual(content.seal, [1, '50%', 0], `${language}: the round seal with no frame`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.deepEqual(content.mono, [['M7A', true]], `${language}: the group code alone in monospace`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]), `${language}: the four cards`);
    assert.deepEqual(content.pass, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four pass items`);
    assert.deepEqual(content.chips, ['Python', 'Flask', 'Jinja', 'FullCalendar', 'JavaScript', 'Bootstrap', 'jQuery']);
    assert.deepEqual(content.anchors, ['../#curso-inicial', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#curso-inicial'], `${language}: five links, all in this tab`);

    // Steps 3, 5, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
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
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.gates .cards > li'), windowWidth: box('.intro .browser').width,
          window: [beside('.intro h1', '.intro .browser'), under('.intro .actions', '.intro .browser')], seal: [beside('.advisor .stages', '.advisor .avatar'), under('.advisor .stages', '.advisor .avatar')] };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards], [0, [], wide ? 2 : 1], `${at}: the layout`);
      assert.deepEqual([m.window, m.seal], [[wide, !wide], [wide, !wide]], `${at}: the window and the seal beside or under their text`);
      if (wide) assert.ok(m.windowWidth <= 600.5, `${at}: the window is ${m.windowWidth}px wide`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, the capture and the seal described, the window's controls out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [data.capture.alt[language], part('advisor').capture.alt[language]], `${language}: the capture and the seal`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.intro .browser .ctl')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the window's controls are not read`);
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

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/curso-inicial/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#curso-inicial');

  // Step 13: print from a desktop and a phone window: the capture in its window with its header, and the seal.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        header: [...document.querySelectorAll('.intro .browser .bar')].filter(${SEEN}).length, images: [...document.querySelectorAll('main img')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 7, frames: 2, header: 1, images: 2, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 41 — Cinema CEFI project page', async () => {
  const PATH = 'cinema/';
  const data = projectPage('cinema');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.screen, .browser';
  const HEADER = 'Cinema CEFI';

  // Steps 1 and 12: first visit in Spanish, midnight blue with its glow and amber accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Cinema CEFI — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(5, 9, 21)', 'rgb(255, 198, 92)']);
  assert.ok(first.glow.includes('rgb(20, 36, 79)'), 'the blue glow');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's amber button under its copy, at every size, with the panel still on one screen; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#cinema', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#cinema .to-page a'); const own = link.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#cinema .lead').getBoundingClientRect().bottom <= own.top]; })()`);
    assert.deepEqual(shown, [true, true], `${size}: the detail button shows, under the copy`);
    await panelFits('cinema', `${size} en`);
  }
  await openIn('en', '#cinema');
  const button = await evaluate(`(() => { const link = document.querySelector('#cinema .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#cinema a').length }; })()`);
  assert.deepEqual(button, { text: panel('cinema').page.label.en, fill: 'rgb(255, 198, 92)', ink: 'rgb(26, 18, 5)', links: 1 });
  await follow('#cinema .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/cinema/', 'en']);
  assert.equal(await evaluate('document.title'), 'Cinema CEFI — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#cinema', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('cinema').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#cinema .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|cine_cefi|\/callback|\/votacion|\/login|\/logout/i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      screen: [document.querySelectorAll('.intro .screen').length, document.querySelectorAll('.intro .screen img').length,
        document.querySelectorAll('.intro .screen :is(a, button)').length, document.querySelectorAll('.intro :is(.android, .tv, .browser)').length],
      films: [document.querySelectorAll('.advisor .browser img').length, document.querySelector('.advisor .browser .addr').textContent, document.querySelectorAll('.advisor :is(.android, .tv, .avatar, .screen)').length],
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: [...document.querySelectorAll('.stages code')].map((node) => [node.textContent, getComputedStyle(node).fontFamily.includes('JetBrains Mono')]),
      cards: [...document.querySelectorAll('.gates .cards h3')].map((node) => node.textContent), pass: [...document.querySelectorAll('.safety ol li h3')].map((node) => node.textContent),
      chips: [...document.querySelectorAll('.stack .chips li')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: "UNLP" in its colour, no logo, still captures`);
    assert.deepEqual(content.title, [data.title[language], 'CEFI', 'rgb(255, 198, 92)'], `${language}: the title with its amber "CEFI"`);
    assert.deepEqual(content.screen, [1, 1, 0, 0], `${language}: the results alone on their projection screen, no window, not a control`);
    assert.deepEqual(content.films, [1, HEADER, 0], `${language}: the films capture in its window, untranslated header, no other frame`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.deepEqual(content.mono, [], `${language}: no monospace in the steps`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]), `${language}: the four cards`);
    assert.deepEqual(content.pass, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four pass items`);
    assert.deepEqual(content.chips, ['Python', 'Flask', 'Jinja', 'SQLite', 'Google OAuth', 'Trello', 'Bootstrap']);
    assert.deepEqual(content.anchors, ['../#cinema', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#cinema'], `${language}: five links, all in this tab`);

    // Steps 3, 5, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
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
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.gates .cards > li'), screenWidth: box('.intro .screen').width,
          screen: [beside('.intro h1', '.intro .screen'), under('.intro .actions', '.intro .screen')], films: [beside('.advisor .stages', '.advisor .browser'), under('.advisor .stages', '.advisor .browser')] };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards], [0, [], wide ? 2 : 1], `${at}: the layout`);
      assert.deepEqual([m.screen, m.films], [[wide, !wide], [wide, !wide]], `${at}: the screen and the films window beside or under their text`);
      if (wide) assert.ok(m.screenWidth <= 600.5, `${at}: the screen is ${m.screenWidth}px wide`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, both captures described, the window's controls out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [data.capture.alt[language], part('advisor').capture.alt[language]], `${language}: the results and the films`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.advisor .browser .ctl')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the window's controls are not read`);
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

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/cinema/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#cinema');

  // Step 13: print from a desktop and a phone window: the results on their screen and the films window with its header.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        header: [...document.querySelectorAll('.advisor .browser .bar')].filter(${SEEN}).length, images: [...document.querySelectorAll('main img')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 7, frames: 2, header: 1, images: 2, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 42 — Pyzza! project page', async () => {
  const PATH = 'pyzza/';
  const data = projectPage('pyzza');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const FRAMES = '.browser';

  // Steps 1 and 12: first visit in Spanish, the app's dark ground with its red and blue glows and light blue accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Pyzza! — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(20, 23, 25)', 'rgb(139, 188, 232)']);
  assert.ok(first.glow.includes('rgba(220, 53, 69') && first.glow.includes('rgba(55, 118, 171'), 'the red and the Python blue glows');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's light blue button after its bullets and above the strip, at every size, with the panel still on one screen;
  // the chips share its row from 1280px and leave the picture on phones; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#pizzas', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#pizzas .to-page a'); const own = link.getBoundingClientRect();
      const chips = document.querySelector('#pizzas .chips'); const row = chips.getBoundingClientRect();
      return [${SEEN}(link), document.querySelector('#pizzas .gains').getBoundingClientRect().bottom <= own.top, own.bottom <= document.querySelector('#pizzas .screens').getBoundingClientRect().top,
        row.width > 1 ? Math.abs((row.top + row.bottom) / 2 - (own.top + own.bottom) / 2) < 12 : 'hidden']; })()`);
    const phone = widthOf(size) < 720;
    assert.deepEqual(shown.slice(0, 3), [true, true, true], `${size}: the detail button shows, after the bullets and above the strip`);
    if (phone) assert.equal(shown[3], 'hidden', `${size}: the chips leave the picture on phones`);
    if (widthOf(size) >= 1280) assert.equal(shown[3], true, `${size}: the chips share the button's row`);
    await panelFits('pizzas', `${size} en`);
  }
  await openIn('en', '#pizzas', '390x844');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('#pizzas .chips li')].map((node) => node.textContent)`), ['Python', 'Flask', 'MySQL'], 'the phone keeps the chips for screen readers');
  await openIn('en', '#pizzas');
  const button = await evaluate(`(() => { const link = document.querySelector('#pizzas .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color, links: document.querySelectorAll('#pizzas a').length }; })()`);
  assert.deepEqual(button, { text: panel('pizzas').page.label.en, fill: 'rgb(139, 188, 232)', ink: 'rgb(15, 26, 36)', links: 1 });
  await follow('#pizzas .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/pyzza/', 'en']);
  assert.equal(await evaluate('document.title'), 'Pyzza! — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#pizzas', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('pizzas').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const food = await evaluate(`getComputedStyle(document.querySelector('#pizzas .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 9: every text of the data in this language, none of the other; no name, phone, endpoint or repository.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|reimonlp|imgur|\/admin|\/login|\/logout|\/recetas/i, `${language}: no author's name, phone, repository or endpoint`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ food: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      costing: [document.querySelectorAll('.intro .browser').length, document.querySelector('.intro .browser .addr').textContent, document.querySelectorAll('.intro .browser img').length,
        document.querySelectorAll('.intro .browser :is(a, button)').length, document.querySelectorAll('.intro :is(.android, .tv, .screen)').length],
      table: [document.querySelectorAll('.advisor .browser img').length, document.querySelector('.advisor .browser .addr').textContent, document.querySelector('.advisor .browser img').getAttribute('src').includes('pyzza-ingredientes-lista'),
        document.querySelectorAll('.advisor :is(.android, .tv, .avatar, .screen)').length],
      bold: [...document.querySelectorAll('.stages b')].filter((node) => Number(getComputedStyle(node).fontWeight) >= 600).map((node) => node.textContent),
      mono: [...document.querySelectorAll('.stages code')].map((node) => [node.textContent, getComputedStyle(node).fontFamily.includes('JetBrains Mono')]),
      cards: [...document.querySelectorAll('.gates .cards h3')].map((node) => node.textContent), pass: [...document.querySelectorAll('.safety ol li h3')].map((node) => node.textContent),
      chips: [...document.querySelectorAll('.stack .chips li')].map((node) => node.textContent),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.food, content.logo, content.buttons], [food, 0, 0], `${language}: the chapter in its colour, no logo, still captures`);
    assert.deepEqual(content.title, [data.title[language], 'Py', 'rgb(139, 188, 232)'], `${language}: the title with its light blue "Py"`);
    assert.equal(await evaluate(`document.querySelectorAll('.intro :is(svg, img):not(.browser *)').length`), 0, `${language}: no logo or slice in the header`);
    assert.deepEqual(content.costing, [1, data.capture.caption[language], 1, 0, 0], `${language}: the costing capture alone in its window, headed by its caption, not a control`);
    assert.deepEqual(content.table, [1, part('advisor').capture.caption[language], true, 0], `${language}: the cropped table in its window, headed by its caption, no other frame`);
    assert.deepEqual(content.bold, part('advisor').steps.map((step) => step.lead[language]));
    assert.deepEqual(content.mono, [], `${language}: no monospace in the steps`);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]), `${language}: the four cards`);
    assert.deepEqual(content.pass, part('safety').cuts.map((cut) => cut.title[language]), `${language}: the four recalculation items`);
    assert.deepEqual(content.chips, ['Python', 'Flask', 'Jinja', 'MySQL', 'Bootstrap', 'JavaScript']);
    assert.deepEqual(content.anchors, ['../#pizzas', '#contacto', '#advisor-title', `mailto:${PROFILE.email}`, '../#pizzas'], `${language}: five links, all in this tab`);

    // Steps 3, 5, 6, 10, 11: the layout by width, nothing past the sides, targets and contrast.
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
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.gates .cards > li'), costingWidth: box('.intro .browser').width, tableWidth: box('.advisor .browser').width,
          level: box('.intro .browser').top >= box('.intro h1').top - 1,
          costing: [beside('.intro h1', '.intro .browser'), under('.intro .actions', '.intro .browser')], table: [beside('.advisor .stages', '.advisor .browser'), under('.advisor .stages', '.advisor .browser')] };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards], [0, [], wide ? 2 : 1], `${at}: the layout`);
      assert.deepEqual([m.costing, m.table], [[wide, !wide], [wide, !wide]], `${at}: the costing and the ingredients windows beside or under their text`);
      if (wide) {
        const cap = widthOf(size) >= 1200 ? 600.5 : 440.5;
        assert.ok(m.costingWidth <= cap && m.level, `${at}: the costing window is ${m.costingWidth}px wide and starts level with the title`);
        assert.ok(m.tableWidth > 250 && m.tableWidth <= 420.5, `${at}: the ingredients window is ${m.tableWidth}px wide`);
      }
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, both captures described, the window's controls out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [data.capture.alt[language], part('advisor').capture.alt[language]], `${language}: the costing and the ingredients table`);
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

  // Steps 3 and 9: the two jumps stay here, and the last button leads back to the panel.
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#advisor-title', '#advisor-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/pyzza/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#pizzas');

  // Step 13: print from a desktop and a phone window: both windows with their headers.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, frames: [...document.querySelectorAll('${FRAMES}')].filter(${SEEN}).length,
        header: [...document.querySelectorAll('.browser .bar')].filter(${SEEN}).length, images: [...document.querySelectorAll('main img')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption, code)')].filter((node) => !node.closest('${FRAMES}')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 7, frames: 2, header: 2, images: 2, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 43 — Centro de Estudiantes project page', async () => {
  const PATH = 'centro-estudiantes/';
  const data = projectPage('centro-estudiantes');
  const part = (id) => data.sections.find((section) => section.id === id);
  const openPage = projectPageAt(PATH);
  const lessons = panel('leadership').lessons;
  const playlists = lessons.map((course) => course.link);

  // Steps 1 and 12: first visit in Spanish, the night violet ground with its violet and gold glows and lilac accent, its title and favicon; nothing from outside the site.
  await open({ fresh: true, path: PATH });
  const first = await evaluate(`({ lang: document.documentElement.lang, title: document.title, icon: new URL(document.querySelector('link[rel="icon"]').href).pathname,
    ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color })`);
  assert.deepEqual([first.lang, first.title, first.icon], ['es', 'Centro de Estudiantes — reimon.dev', '/assets/icon.svg']);
  assert.deepEqual([first.ground, first.accent], ['rgb(16, 13, 24)', 'rgb(197, 155, 255)']);
  assert.ok(first.glow.includes('rgba(124, 58, 237') && first.glow.includes('rgba(245, 197, 24'), 'the violet and the gold glows');
  await evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
  await sleep(300);
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => !name.startsWith(location.origin))`), []);

  // Step 2: the panel's lilac button after its chips and above the courses, at every size, with the panel still on one screen and its lead at 13px on the short phone;
  // the playlists stay; it opens the page in the stored language; the toggle and the way back.
  for (const size of FIT_SIZES) {
    await openIn('en', '#leadership', size);
    const shown = await evaluate(`(() => { const link = document.querySelector('#leadership .to-page a'); const own = link.getBoundingClientRect();
      // From the tablet's landscape on, the courses stand in the photo's column: the button tops them only when they share its column.
      const lessons = document.querySelector('#leadership .lessons').getBoundingClientRect(); const shared = lessons.left < own.right && own.left < lessons.right;
      return [${SEEN}(link), !shared || own.bottom <= lessons.top,
        [...document.querySelectorAll('#leadership .taught-head a')].map((node) => node.getAttribute('href')), parseFloat(getComputedStyle(document.querySelector('#leadership .lead')).fontSize)]; })()`);
    assert.deepEqual(shown.slice(0, 3), [true, true, playlists], `${size}: the detail button shows above the courses, and the playlists stay`);
    if (size === '360x640') assert.equal(shown[3], 13, `${size}: the lead is 13px`);
    await panelFits('leadership', `${size} en`);
  }
  await openIn('en', '#leadership');
  const button = await evaluate(`(() => { const link = document.querySelector('#leadership .to-page a'); const style = getComputedStyle(link);
    return { text: link.textContent, fill: style.backgroundColor, ink: style.color }; })()`);
  assert.deepEqual(button, { text: panel('leadership').page.label.en, fill: 'rgb(197, 155, 255)', ink: 'rgb(22, 13, 38)' });
  await follow('#leadership .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language()], ['/centro-estudiantes/', 'en']);
  assert.equal(await evaluate('document.title'), 'Student Union — reimon.dev');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#leadership', 'es']);
  assert.ok(await evaluate(`Math.abs(document.getElementById('leadership').getBoundingClientRect().top) < 2`), 'the way back lands on the panel');
  const unlp = await evaluate(`getComputedStyle(document.querySelector('#leadership .chapter')).color`);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 3 to 8: every text of the data in this language, none of the other; no name, phone, endpoint, repository or the reel's host.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      const wanted = pair[language].replaceAll('`', '');
      assert.ok(body.includes(wanted), `${language}: shows "${wanted}"`);
      const left = pair[other].replaceAll('`', '');
      if (left.length > 20 && left !== wanted) assert.ok(!body.includes(left), `${language}: "${left}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|github|reimonlp|instagram|\/admin|\/login/i, `${language}: no author's name, phone, repository, endpoint or the reel's host`);
    assert.equal(hasForbiddenText(source), false);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('main .num')].map((node) => node.textContent)`), data.sections.map((section) => section.name[language]));
    const content = await evaluate(`(() => ({ unlp: getComputedStyle(document.querySelector('.kicker .chapter')).color, logo: document.querySelectorAll('.intro svg, .bdd-mark').length,
      title: [document.querySelector('h1').textContent, document.querySelector('h1 em').textContent, getComputedStyle(document.querySelector('h1 em')).color],
      photo: [document.querySelectorAll('.intro img').length, document.querySelector('.intro img').alt, parseFloat(getComputedStyle(document.querySelector('.intro img')).borderTopLeftRadius) > 0,
        document.querySelectorAll('.intro :is(.android, .browser, .tv, .screen)').length, document.querySelector('.intro img').closest('a, button') === null],
      figures: [...document.querySelectorAll('.figures dt')].map((node) => node.textContent),
      rows: [...document.querySelectorAll('.votes > li')].map((row) => [row.querySelector('.name').textContent.replace(/\\s+/g, ' ').trim(), row.querySelector('b').textContent.replace(/\\s+/g, ' ').trim(),
        Math.round(1000 * row.querySelector('.fill').getBoundingClientRect().width / row.querySelector('.track').getBoundingClientRect().width) / 1000]),
      cards: [...document.querySelectorAll('.apps > li')].map((card) => [card.querySelector('h3').textContent, card.querySelector('a').getAttribute('href'), card.querySelector('a').target]),
      courses: [...document.querySelectorAll('.course-taught h3')].map((head) => [head.querySelector('a').textContent, head.querySelector('a').getAttribute('href'), head.querySelector('a').target, head.querySelector('a').relList.contains('noopener')]),
      frames: [...document.querySelectorAll('.class-frames figure')].map((figure) => [figure.querySelector('img').alt, figure.querySelector('figcaption').textContent]),
      anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target)), buttons: document.querySelectorAll('main button').length }))()`);
    assert.deepEqual([content.unlp, content.logo, content.buttons], [unlp, 0, 0], `${language}: the chapter in its colour, no logo, still pictures`);
    assert.deepEqual(content.title, [data.title[language], data.highlight[language], 'rgb(197, 155, 255)'], `${language}: the title with its lilac word`);
    assert.deepEqual(content.photo, [1, data.capture.alt[language], true, 0, true], `${language}: the team photo, rounded, unframed, not a control`);
    assert.deepEqual(content.figures, data.figures.map((figure) => figure.value[language]));
    assert.deepEqual(content.rows, part('election').lists.map((list) => [`${list.name[language]} ${list.note[language]}`, `${list.count[language]} ${list.percent[language]}`, Math.round(1000 * list.share) / 1000]),
      `${language}: the two lists, each bar its votes over 1670`);
    assert.deepEqual(content.cards, [['reiBOT', '../reibot/', ''], ['Cinema CEFI', '../cinema/', ''], ['Curso Inicial 2022', '../curso-inicial/', '']], `${language}: the three systems in this tab`);
    assert.deepEqual(content.courses, lessons.map((course) => [course.title[language], course.link, '_blank', true]), `${language}: each course title opens its playlist`);
    assert.deepEqual(content.frames, lessons.flatMap((course) => course.shots.map((shot) => [shot.alt[language], shot.caption[language]])), `${language}: the nine frames`);
    assert.deepEqual(content.anchors, ['../#leadership', '#contacto', '#election-title', '../reibot/', '../cinema/', '../curso-inicial/', ...playlists.map((link) => `${link} _blank`), `mailto:${PROFILE.email}`, '../#leadership'],
      `${language}: ten links, the playlists in a new tab`);

    // Steps 3, 6, 7, 10, 11: the layout by width, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const wide = widthOf(size) >= 960;
      const m = await evaluate(`(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        return { wide: document.documentElement.scrollWidth - innerWidth,
          past: [...document.body.querySelectorAll('*')].filter((node) => { const own = node.getBoundingClientRect(); return !node.matches('.grid-bg') && own.width && (own.right > innerWidth + 1 || own.left < -1); }).map((node) => node.className || node.tagName),
          cards: inFirstRow('.apps > li'), frames: inFirstRow('.course-taught:first-of-type .class-frames figure'), photoWidth: box('.intro .photo').width,
          beside: box('.intro h1').right <= box('.intro .photo').left && box('.intro h1').bottom > box('.intro .photo').top,
          under: box('.intro .photo').top >= box('.intro .actions').bottom, level: box('.intro .photo').top >= box('.intro h1').top - 1 };
      })()`);
      assert.deepEqual([m.wide, m.past, m.cards, m.frames], [0, [], wide ? 3 : 1, wide ? 5 : 2], `${at}: the layout`);
      assert.deepEqual([m.beside, m.under], [wide, !wide], `${at}: the photo beside or under the title`);
      if (wide) assert.ok(m.photoWidth <= 460.5 && m.level, `${at}: the photo is ${m.photoWidth}px wide and starts no higher than the title`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }

    // Step 11: one main landmark, the photo and the frames described, the bars out of the tree, and every control by keyboard.
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.deepEqual(tree.filter(({ role }) => role === 'image' || role === 'img').map(({ name }) => name), [data.capture.alt[language], ...lessons.flatMap((course) => course.shots.map((shot) => shot.alt[language]))],
      `${language}: the photo and the nine frames`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.votes .track')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the bars are not read`);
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
  for (const [selector, hash, target] of [['.intro .actions a:first-child', '#contacto', '#contacto h2'], ['.intro .actions a:last-child', '#election-title', '#election-title']]) {
    await open({ fresh: true, path: PATH });
    await clickOn(selector);
    await sleep(200);
    assert.deepEqual(await evaluate(`[location.pathname, location.hash, document.querySelector('${target}').getBoundingClientRect().top < innerHeight]`), ['/centro-estudiantes/', hash, true]);
  }
  await open({ path: PATH });
  await follow('#contacto .actions a:last-child');
  assert.equal(await evaluate('location.pathname + location.hash'), '/#leadership');

  // Step 9: the printable CV does not give the election figures.
  const cv = readFileSync(join(DIST, 'cv.html'), 'utf8');
  for (const text of ['1.670', '1,670', '61,92', '61.92', 'La Fuente', '+888']) assert.ok(!cv.includes(text), `cv.html gives "${text}"`);

  // Step 13: print from a desktop and a phone window: the photo, the bars and the frames print.
  for (const language of ['es', 'en']) {
    for (const size of ['1440x900', '390x844']) {
      await openPage(language, { size });
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
        controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
        sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, images: [...document.querySelectorAll('main img')].filter(${SEEN}).length,
        bars: [...document.querySelectorAll('.votes .fill')].filter(${SEEN}).length,
        ink: [...new Set([...document.querySelectorAll('.topbar a, main :is(h1, h2, h3, p, li, dt, dd, b, small, a, figcaption)')].filter((node) => !node.closest('figure')).map((node) => getComputedStyle(node).color))] })`);
      await send('Emulation.setEmulatedMedia', { media: '' });
      assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 5, images: 10, bars: 2, ink: ['rgb(17, 17, 17)'] }, `${size} ${language}: the printed page`);
    }
  }
});

flow('Flow 44 — Section jumps clear the top bar', async () => {
  // Every in-page jump to a numbered section lands with the section number and its title below the sticky top bar.
  const jumps = PAGES.flatMap((page) => page.actions.filter(({ href }) => /^#.+-title$/.test(href)).map(({ href }) => [page.id, href]));
  assert.ok(jumps.length >= 6, 'every page with a section jump');
  for (const size of ['1440x900', '390x844']) {
    for (const [id, href] of jumps) {
      await open({ size, path: `${id}/` });
      await clickOn(`.intro .actions a[href="${href}"]`);
      await sleep(300);
      const place = await evaluate(`(() => { const title = document.querySelector('${href}'); const label = title.closest('section').querySelector('.num');
        return { hash: location.hash, bar: Math.round(document.querySelector('.topbar').getBoundingClientRect().bottom),
          label: Math.round(label.getBoundingClientRect().top), title: Math.round(title.getBoundingClientRect().top) }; })()`);
      assert.equal(place.hash, href, `${size} ${id}: the jump`);
      assert.ok(place.label >= place.bar && place.title > place.label, `${size} ${id}: the section number at ${place.label}px sits below the top bar at ${place.bar}px`);
    }
  }
});

flow('Flow 45 — Menú panel and project page', async () => {
  const PATH = 'menu/';
  const data = projectPage('menu');
  const home = panel('menu');
  const openPage = projectPageAt(PATH);

  // Steps 1 and 2: the panel after Tareas Hogar, its label, five bullets, chips, badge, terracotta button as its only link, and two captures in phones.
  await openIn('es', '#menu');
  const shown = await evaluate(`(() => { const section = document.getElementById('menu'); const link = section.querySelector('.to-page a'); const style = getComputedStyle(link);
    return { before: section.previousElementSibling.id, after: section.nextElementSibling.id, label: section.querySelector('.kicker, .eyebrow').textContent.replace(/\\s+/g, ' ').trim(),
      ground: getComputedStyle(section).backgroundImage, bullets: section.querySelectorAll('.why li').length, heads: [...section.querySelectorAll('.why li > strong')].map((node) => Number(getComputedStyle(node).fontWeight) >= 600),
      chips: [...section.querySelectorAll('.chips li')].map((node) => node.textContent), badge: section.querySelector('.built-badge').textContent.replace(/\\s+/g, ''),
      links: [...section.querySelectorAll('a')].map((node) => node.getAttribute('href')), button: [link.textContent, style.backgroundColor, style.color],
      phones: section.querySelectorAll('.android').length, captions: [...section.querySelectorAll('figcaption')].map((node) => node.textContent),
      text: section.innerText }; })()`);
  assert.deepEqual([shown.before, shown.after], ['neurohogar', 'disparate'], 'Menú after Tareas Hogar and before Mate, Tinta y Disparate');
  assert.equal(shown.label, home.eyebrow.es);
  assert.ok(shown.ground.includes('linear-gradient') && shown.ground.includes('rgb(22, 19, 17)'), 'the warm gradient');
  assert.deepEqual([shown.bullets, shown.heads], [5, [true, true, true, true, true]], 'five bullets with bold heads');
  assert.deepEqual(shown.chips, home.tags.map((tag) => tag.es));
  assert.ok(shown.badge.startsWith('92'), `the badge counts 92: ${shown.badge}`);
  assert.deepEqual(shown.links, ['menu/'], 'the detail button is the panel\'s only link');
  assert.deepEqual(shown.button, [home.page.label.es, 'rgb(245, 142, 91)', 'rgb(28, 18, 12)']);
  assert.deepEqual([shown.phones, shown.captions], [2, home.shots.map((shot) => shot.caption.es)]);
  assert.doesNotMatch(shown.text, /github|menu\.reimon\.dev/i, 'the panel shows neither the repository nor the live app');
  await clickOn('#menu [data-role="zoom"]');
  await sleep(250);
  assert.equal(await evaluate(`document.querySelector('[data-role="viewer"] img')?.getAttribute('src')`), home.shots[0].src, 'a capture opens in the viewer');
  await press('Escape');

  // Step 3: phones show the bullet heads, the short phone two of them and no chips; the button and captures stay; the panel fits every size.
  for (const size of FIT_SIZES) {
    await openIn('en', '#menu', size);
    const m = await evaluate(`(() => { const section = document.getElementById('menu');
      return { details: [...section.querySelectorAll('.why li > span')].some(${SEEN}), heads: [...section.querySelectorAll('.why li')].filter((item) => ${SEEN}(item) && ${SEEN}(item.querySelector('strong'))).length,
        chips: ${SEEN}(section.querySelector('.chips')), button: ${SEEN}(section.querySelector('.to-page a')),
        captures: [...section.querySelectorAll('[data-role="zoom"] img')].map((img) => ${SEEN}(img) && Math.abs(img.getBoundingClientRect().width / img.getBoundingClientRect().height - 0.5) < 0.02) }; })()`);
    const phone = widthOf(size) < 720;
    const short = size === '360x640';
    assert.deepEqual(m, { details: !phone, heads: short ? 2 : 5, chips: !short, button: true, captures: [true, true] }, `${size}: what the Menú panel shows`);
    await panelFits('menu', `${size} en`);
  }

  // Step 4: the page opens in the stored language, its ground, glow and accent; the toggle and the way back.
  await openIn('en', '#menu');
  await follow('#menu .to-page a');
  assert.deepEqual([await evaluate('location.pathname'), await page.language(), await evaluate('document.title')], ['/menu/', 'en', 'Menú — reimon.dev']);
  const look = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor, glow: getComputedStyle(document.body).backgroundImage, accent: getComputedStyle(document.querySelector('.num')).color,
    icon: new URL(document.querySelector('link[rel="icon"]').href).pathname })`);
  assert.deepEqual([look.ground, look.accent, look.icon], ['rgb(22, 19, 17)', 'rgb(245, 142, 91)', '/assets/icon.svg']);
  assert.ok(look.glow.includes('rgba(245, 142, 91'), 'the terracotta glow');
  await clickOn('[data-role="language-toggle"]');
  assert.deepEqual([await page.language(), await page.focused()], ['es', 'language-toggle']);
  await follow('.topbar .back');
  assert.deepEqual([await evaluate('location.pathname + location.hash'), await page.language()], ['/#menu', 'es']);

  for (const language of ['es', 'en']) {
    await openPage(language);
    const other = language === 'es' ? 'en' : 'es';
    // Steps 5 to 11: every text of the data in this language; no author, endpoint, key or private detail.
    const body = (await evaluate(`[document.title, document.querySelector('meta[name="description"]').content, document.body.textContent, ...[...document.images].map((image) => image.alt)].join(' ')`)).replace(/\s+/g, ' ');
    for (const pair of pageStrings(data)) {
      assert.ok(body.includes(pair[language]), `${language}: shows "${pair[language]}"`);
      if (pair[other].length > 20 && pair[other] !== pair[language]) assert.ok(!body.includes(pair[other]), `${language}: "${pair[other]}" is translated`);
    }
    const source = await evaluate('document.documentElement.outerHTML');
    assert.doesNotMatch(source, /Ram[oó]n|Ligorria|tel:|Agus|service_role|supabase\.co|\/admin|\/login/i, `${language}: no author, phone, endpoint, key or private detail`);
    assert.equal(hasForbiddenText(source), false);
    const content = await evaluate(`(() => { const box = (node) => node.getBoundingClientRect(); const bar = (row) => box(row.querySelector('.fill')).width / box(row.querySelector('.track')).width;
      return { nums: [...document.querySelectorAll('main .num')].map((node) => node.textContent), logo: document.querySelectorAll('.intro svg, .bdd-mark').length,
        window: [document.querySelectorAll('.intro .browser').length, document.querySelector('.intro .browser .addr')?.textContent, document.querySelector('.intro .browser img')?.alt],
        figures: [...document.querySelectorAll('.figures dt')].map((node) => node.textContent), cards: [...document.querySelectorAll('.cards h3')].map((node) => node.textContent),
        views: [...document.querySelectorAll('.views h3')].map((node) => node.textContent), dates: [...document.querySelectorAll('.rows code')].map((node) => node.textContent),
        bars: [...document.querySelectorAll('.areas li')].map((row) => [Number(row.querySelector('b').textContent), Math.round(1000 * bar(row)) / 1000]),
        anchors: [...document.querySelectorAll('a')].map((link) => link.getAttribute('href') + (link.target && ' ' + link.target + ' ' + link.rel)), buttons: document.querySelectorAll('main button').length }; })()`);
    const part = (id) => data.sections.find((section) => section.id === id);
    assert.deepEqual(content.nums, data.sections.map((section) => section.name[language]), `${language}: seven sections`);
    assert.deepEqual([content.logo, content.buttons], [0, 0], `${language}: no logo, still captures`);
    assert.deepEqual(content.window, [1, 'menu.reimon.dev', data.capture.alt[language]], `${language}: the desktop capture in its window`);
    assert.deepEqual(content.figures, ['92', '145', '6', '0']);
    assert.deepEqual(content.cards, part('gates').cards.map((card) => card.title[language]));
    assert.deepEqual(content.views, part('app').screens.map((screen) => screen.title[language]));
    assert.deepEqual(content.dates, part('speed').rows.map((row) => row.tag[language]));
    assert.deepEqual(content.bars, [[32, 1], [28, 0.875], [18, 0.563], [14, 0.438]], `${language}: the areas over 32`);
    assert.deepEqual(content.anchors, ['../#menu', '#contacto', 'https://menu.reimon.dev/ _blank noopener noreferrer', 'https://github.com/neurohogar/meal-planner _blank noopener noreferrer', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#menu'], `${language}: seven links`);

    // Steps 5, 8, 12, 13: the window beside or under the title, the cards in three columns or one, nothing past the sides, targets and contrast.
    for (const size of [...FIT_SIZES, '959x900', '960x900']) {
      await viewport(size);
      await settle();
      const at = `${size} ${language}`;
      const wide = widthOf(size) >= 960;
      const m = await evaluate(`(() => { const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const inFirstRow = (selector) => { const tops = [...document.querySelectorAll(selector)].map((node) => Math.round(node.getBoundingClientRect().top)); return tops.filter((top) => top === tops[0]).length; };
        return { wide: document.documentElement.scrollWidth - innerWidth, cards: inFirstRow('.cards > li'),
          beside: box('.intro h1').right <= box('.intro .browser').left, under: box('.intro .browser').top >= box('.intro .actions').bottom }; })()`);
      assert.deepEqual([m.wide, m.cards, m.beside, m.under], [0, wide ? 3 : widthOf(size) >= 720 ? 2 : 1, wide, !wide], `${at}: the layout`);
      if (size === '390x844') {
        assert.deepEqual(await evaluate(`[...document.querySelectorAll('a, button')].filter((node) => { const own = node.getBoundingClientRect(); return own.width < 44 || own.height < 44; }).map((node) => node.textContent)`), [], `${at}: 44px targets`);
      }
      if (['390x844', '1440x900'].includes(size)) assert.deepEqual(await evaluate(contrastAudit('body *', { hidden: true })), [], `${at}: contrast`);
    }
    const tree = await readerTree();
    assert.equal(tree.filter(({ role }) => role === 'main').length, 1);
    assert.equal(await evaluate(`[...document.querySelectorAll('.areas .track')].every((node) => node.getAttribute('aria-hidden') === 'true')`), true, `${language}: the bars are not read`);
  }

  // Step 15: print: dark ink on white, no controls, every section, the window and the phones.
  for (const size of ['1440x900', '390x844']) {
    await openPage('es', { size });
    await send('Emulation.setEmulatedMedia', { media: 'print' });
    const paper = await evaluate(`({ ground: getComputedStyle(document.body).backgroundColor,
      controls: [...document.querySelectorAll('[data-role="language-toggle"], .actions a')].filter((node) => node.getClientRects().length).length,
      sections: [...document.querySelectorAll('main > section')].filter(${SEEN}).length, window: ${SEEN}(document.querySelector('.intro .browser')),
      phones: [...document.querySelectorAll('main .android')].filter(${SEEN}).length })`);
    await send('Emulation.setEmulatedMedia', { media: '' });
    assert.deepEqual(paper, { ground: 'rgb(255, 255, 255)', controls: 0, sections: 9, window: true, phones: 3 }, `${size}: the printed page`);
  }

  // Step 16: the CV entry after Mate, Tinta y Disparate, and the bdd-pipeline entry names Menú.
  const cv = readFileSync(join(DIST, 'cv.html'), 'utf8');
  for (const text of ['Menú — recetas compartidas en tiempo real', 'github.com/neurohogar/meal-planner', '92 escenarios BDD y 145 pruebas pgTAP', 'Gobierna Tareas Hogar, Menú, Germinator']) assert.ok(cv.includes(text), `cv.html names "${text}"`);
  assert.ok(cv.indexOf('Mate, Tinta y Disparate — sitio') < cv.indexOf('Menú — recetas'), 'the Menú entry follows Mate, Tinta y Disparate');
});

let ran = 0;
try {
  await connect();
  // `node e2e/online-cv.mjs 14 15` runs only those flows while developing; with no numbers it runs all.
  const wanted = process.argv.slice(2);
  for (const [name, check] of flows) {
    if (wanted.length && !wanted.some((number) => name.startsWith(`Flow ${number} `))) continue;
    try {
      await check();
      ran++;
      console.log(`OK ${name}`);
    } catch (error) {
      ran++;
      failed = true;
      console.error(`FAIL ${name}\n${error.message}\n`);
    }
  }
  assert.deepEqual(problems, [], 'console errors or failed requests');
  console.log(`QA: ${ran} flujos corridos en el navegador${failed ? ', con fallas' : ''}`);
} catch (error) {
  failed = true;
  console.error(error);
} finally {
  socket?.close();
  browser.kill();
  server.close();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
process.exitCode = failed ? 1 : 0;
