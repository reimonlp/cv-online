// Browser QA for the built site: serves dist/ over HTTP, drives a headless Chromium through the
// DevTools protocol with real keys and clicks, and checks the flows of qa/online-cv.md.
// Run `npm run build` first. Set CHROME_PATH to pick the browser binary.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { PANELS, PROFILE, UI, panel } from '../src/core/panels.mjs';
import { caseRows } from '../src/core/pipeline.mjs';
import { BUILD, DELIVERY, FIT_SIZES, PUBLIC_LINKS, hasForbiddenText } from '../src/core/rules.mjs';
import { FIT_MEASURE, SETTLE, chromiumBinary, fitProblems, serve } from '../scripts/browser.mjs';

const DIST = resolve(BUILD.outputDir);

assert.ok(existsSync(join(DIST, 'index.html')), 'dist/index.html missing; run npm run build first');

// ---------- Static server ----------

const server = await serve(DIST);
const ORIGIN = server.origin;

// ---------- Browser ----------

const binary = chromiumBinary();

const profile = mkdtempSync(join(tmpdir(), 'cv-qa-'));
const browser = spawn(binary, [
  '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'
], { stdio: 'ignore' });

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
  const portFile = join(profile, 'DevToolsActivePort');
  for (let waited = 0; !existsSync(portFile); waited += 100) {
    assert.ok(waited < 20000, 'Chromium did not start');
    await sleep(100);
  }
  await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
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

async function open({ size = '1440x900', fresh = false, hash = '', scripts = [] } = {}) {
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
  await send('Page.navigate', { url: `${ORIGIN}/${hash}` });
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
  assert.equal(await page.theme(), 'dark');
  assert.equal(await evaluate('document.title'), UI.title.es);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => section.id)`), PANELS.map((item) => item.id));
  assert.equal(PANELS.length, 16, 'sixteen full-screen panels');
  assert.equal(await evaluate('document.querySelectorAll("main").length'), 1);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => Math.round(section.getBoundingClientRect().height))`), PANELS.map(() => 900), 'each panel is one screen tall');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('#ventiladores .half')].map((half) => half.querySelector('h2').textContent)`), [panel('ventiladores').nas.title.es, panel('ventiladores').title.es], 'archnas and its fan controller share one panel');
  assert.equal(await evaluate('document.querySelector("#hero h1").innerText.replace(/\\s+/g, " ")'), panel('hero').title.es);
  const hero = await evaluate(`document.querySelector('#hero').innerText`);
  for (const fact of [panel('hero').role.es, panel('hero').subtitle.es, ...panel('hero').facts.flatMap(({ value, label }) => [value.es, label.es]),
    panel('hero').jumps.projects.es, panel('hero').jumps.contact.es]) assert.ok(hero.includes(fact), fact);
  assert.deepEqual(['Asesor Informático', 'Desarrollo Web, Sistemas Linux & IoT', '25 años', '3 sistemas', 'Open source', 'Ver proyectos', 'Escribime'].filter((text) => !hero.includes(text)), []);
  assert.equal(await seen('#hero .portrait'), true, 'the portrait shows');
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
  for (const same of ['gherkin-writer', 'bdd-pipeline acceptance-mutate', 'TypeScript', 'PlatformIO']) assert.ok(body.includes(same) || (await readerText()).includes(same), same);
  await reload();
  assert.equal(await page.language(), 'en', 'English was not restored');
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'es');
  assert.equal(await label(), 'Switch language to English');
  await reload();
  assert.equal(await page.language(), 'es', 'Spanish was not restored');
});

flow('Flow 3 — Theme toggle', async () => {
  await open({ fresh: true });
  await scrollToPanel(panelAt('cinema'));
  const paint = (id) => evaluate(`getComputedStyle(document.getElementById(${JSON.stringify(id)})).backgroundColor`);
  const chapters = () => evaluate(`[...document.querySelectorAll('.chapter')].map((chapter) => chapter.dataset.chapter + ' ' + getComputedStyle(chapter).color)`);
  const lightPanels = ['hero', 'conocimientos', 'formacion', 'contacto'];
  const darkPanels = PANELS.map((item) => item.id).slice(panelAt('turnero'), panelAt('pizzas') + 1);
  const before = Object.fromEntries(await Promise.all(PANELS.map(async ({ id }) => [id, await paint(id)])));
  const chapterColours = await chapters();
  assert.deepEqual([...new Set(chapterColours.map((entry) => entry.split(' ')[0]))].sort(), ['food', 'hardware', 'software', 'unlp'], 'four chapters');
  await clickOn('[data-role="theme-toggle"]');
  assert.equal(await page.theme(), 'light');
  assert.equal(await evaluate(`Math.abs(document.getElementById('cinema').getBoundingClientRect().top) < 2`), true, 'the Cinema CEFI panel stays in view');
  assert.equal(await evaluate(`document.querySelector('[data-role="theme-toggle"]').getAttribute('aria-label')`), UI.theme.light.es);
  assert.equal(await page.focused(), 'theme-toggle');
  for (const id of lightPanels) assert.notEqual(await paint(id), before[id], `${id} turns light`);
  for (const id of darkPanels) assert.equal(await paint(id), before[id], `${id} keeps its dark palette`);
  assert.deepEqual(await chapters(), chapterColours, 'each chapter keeps its colour');
  await reload();
  assert.equal(await page.theme(), 'light', 'light theme was not restored');
  await clickOn('[data-role="theme-toggle"]');
  assert.equal(await page.theme(), 'dark');
  assert.equal(await evaluate(`document.querySelector('[data-role="theme-toggle"]').getAttribute('aria-label')`), UI.theme.dark.es);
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
  for (const id of ['turnero', 'neurohogar', 'bdd-pipeline', 'proyectos', 'ventiladores', 'reibot', 'cinema', 'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas', 'conocimientos', 'formacion', 'contacto']) {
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
  assert.equal(await evaluate(`Math.abs(document.getElementById('turnero').getBoundingClientRect().top) < 2`), true, 'the page moved to the Turnero del CED panel');
  assert.equal(await evaluate('location.hash'), '#turnero');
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
  assert.equal(await page.focused(), 'theme-toggle');
  await press('Enter');
  assert.equal(await page.theme(), 'light');
  await press('Space');
  assert.equal(await page.theme(), 'dark');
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
        for (const [id, selector, expected] of [['proyectos', '#proyectos .phone [data-role="zoom"]', 6], ['neurohogar', '#neurohogar .note a', 1]]) {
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

flow('Flow 8 — Contrast', async () => {
  await open({ fresh: true });
  const audit = `(() => {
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
    return [...document.querySelectorAll('main *')]
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()))
      // The Pyzza! wordmark is a logotype in its own colours, exempt from contrast (R11, R27).
      .filter((element) => !element.closest('[aria-hidden="true"], #pizzas h2.wordmark') && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && !element.matches('.skip-link'))
      .map((element) => {
        const under = backdrop(element);
        const ink = blend(parse(getComputedStyle(element).color), under);
        const [a, b] = [luminance(ink), luminance(under)];
        return { text: element.closest('section')?.id + ': ' + element.textContent.trim().slice(0, 30), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      })
      .filter(({ ratio }) => ratio < 4.5)
      .map(({ text, ratio }) => text + ' ' + ratio.toFixed(2));
  })()`;
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await clickOn('[data-role="theme-toggle"]');
    for (const language of ['es', 'en']) {
      if (language === 'en') await clickOn('[data-role="language-toggle"]');
      assert.deepEqual(await evaluate(audit), [], `${theme} ${language}`);
    }
    await clickOn('[data-role="language-toggle"]');
  }
  await clickOn('[data-role="theme-toggle"]');
});

flow('Flow 9 — Browser print', async () => {
  const notPrinted = ['.corner-controls', '[data-role="progress"]', '.hero .controls', '.hero .portrait', '.art-bg', '.ghost', '.fan', '.seam', '.contact .mark', '.term'];
  const printed = ['#ventiladores .board', '#neurohogar .note-text', '#neurohogar .note a', '#turnero .note', '#proyectos .note',
    '#bdd-pipeline .chips', '#bdd-pipeline .roles span', '#turnero figcaption', '#cinema figcaption', '#pizzas .screens figcaption', '#pizzas .polaroid figcaption',
    '#pizzas .gains li > strong', '#pizzas .gains li > span', '#pizzas .ticket', '#pizzas .ticket dd', '#pizzas .polaroid img',
    '#reibot .wa-head', '#reibot .chat blockquote', '#neurohogar .chips', '#proyectos .chips', '#proyectos .phone [data-role="zoom"]'];
  const sample = `({
    hidden: ${JSON.stringify(notPrinted)}.map((selector) => [selector, [...document.querySelectorAll(selector)].every((node) => node.getClientRects().length === 0)]).filter(([, hidden]) => !hidden).map(([selector]) => selector),
    panels: [...document.querySelectorAll('main > section')].filter((section) => getComputedStyle(section).display !== 'none').length,
    paper: getComputedStyle(document.body).backgroundColor,
    ink: getComputedStyle(document.querySelector('#turnero h2')).color,
    cut: ${JSON.stringify(printed)}.filter((selector) => !document.querySelectorAll(selector).length || ![...document.querySelectorAll(selector)].every(${SEEN})),
    costing: [...document.querySelectorAll('#pizzas [data-role="zoom"]')].filter((control) => control.getClientRects().length && ${SEEN}(control) && control.getAttribute('aria-label').includes(${JSON.stringify(panel('pizzas').app.alt.es)})).length,
    bullets: [...document.querySelectorAll('#neurohogar .why li, #proyectos .why li')].filter((item) => !(${SEEN})(item)).length,
    rowsGreen: window.__printed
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
    assert.equal(result.panels, PANELS.length, `${size}: all sixteen panels print`);
    assert.equal(result.paper, 'rgb(255, 255, 255)');
    assert.equal(result.ink, 'rgb(17, 17, 17)');
    assert.deepEqual(result.cut, [], `${size}: everything that should print does`);
    assert.equal(result.bullets, 0, `${size}: every bullet prints`);
    assert.equal(result.costing, 1, `${size}: the Margarita costing capture prints once`);
    assert.equal(result.rowsGreen, true, `${size}: the printed case is the finished one, every row green`);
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
  assert.equal(panel('contacto').lead.es, 'Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.');
});

flow('Flow 11 — Static delivery', async () => {
  for (const file of ['index.html', 'src/main.mjs', 'src/ui/styles.css', 'assets/site/turnero-ced.webp', 'assets/fonts/space-700.woff2']) {
    assert.ok(existsSync(join(DIST, file)), `dist/${file} missing`);
  }
  assert.equal(readFileSync(join(DIST, 'CNAME'), 'utf8').trim(), BUILD.cname);
  assert.ok(!existsSync(join(DIST, 'server.mjs')));
  for (const file of [DELIVERY.cvPdf, DELIVERY.cvHtml]) {
    assert.ok(readFileSync(join(DIST, file)).equals(readFileSync(file)), `dist/${file} differs from the source`);
  }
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
  assert.equal(openers.length, 30, 'thirty screenshots in all');
  assert.deepEqual(Object.fromEntries([...new Set(openers)].map((id) => [id, openers.filter((other) => other === id).length])),
    { turnero: 3, neurohogar: 3, proyectos: 6, cinema: panel('cinema').shots.length + 1, 'curso-inicial': 1, leadership: 9, pizzas: panel('pizzas').shots.length + 1 });
  assert.equal(await count('.work-photo [data-role="zoom"], .polaroid [data-role="zoom"], .seal [data-role="zoom"], .board [data-role="zoom"], .avatar [data-role="zoom"], #formacion [data-role="zoom"], #hero [data-role="zoom"]'), 0);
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
  await evaluate(`[...document.querySelectorAll('#neurohogar [data-role="zoom"], #neurohogar a')].at(-1).focus()`);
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
  const [blue, red, amber, green] = await Promise.all(['working', 'fail', 'escalate', 'pass'].map(colour));
  const hue = (value) => { const [r, g, b] = value.match(/[\d.]+/g).map(Number);
    if (r > 200 && g > 160 && b < 120) return 'amber'; if (r > 200 && g < 140 && b < 140) return 'red'; if (g > 180 && r < 140) return 'green'; if (b > r && b > g) return 'blue'; return value; };
  assert.deepEqual([blue, red, amber, green].map(hue), ['blue', 'red', 'amber', 'green']);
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
  assert.ok(!names.includes(panel('bdd-pipeline').commands[0]), 'the terminal window is hidden from the accessibility tree');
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
  const everywhere = { email: '.hero [data-role="hero-email"]', term: '#bdd-pipeline .term', ghost: '#bdd-pipeline .ghost', chips: '#bdd-pipeline .chips', does: '#bdd-pipeline .roles span',
    germinatorNote: '#proyectos .note', tareasNote: '#neurohogar .note-text', pyzzaPolaroids: '#pizzas .polaroids', pyzzaDetails: '#pizzas .gains li > span',
    leadershipChips: '#leadership .chips', leadershipNote: '#leadership .note', leadershipCaptions: '#leadership .frames figcaption' };
  const short = { tareasBullets: '#neurohogar .why li:nth-child(n + 3)', tareasChips: '#neurohogar .chips', germinatorBullets: '#proyectos .why li:nth-child(n + 3)', germinatorChips: '#proyectos .chips',
    turneroNote: '#turnero .note', turneroCaptions: '#turnero figcaption', cinemaCaptions: '#cinema figcaption', pizzaCaptions: '#pizzas .screens figure:nth-child(-n+3) figcaption', germinatorCaptions: '#proyectos figcaption',
    pyzzaReceipt: '#pizzas .ticket', chatHeader: '#reibot .wa-head', quotes: '#reibot .chat blockquote', board: '#ventiladores .board', avatar: '.skills .avatar' };
  const phone = new Set(['email', 'term', 'ghost', 'chips', 'does', 'germinatorNote', 'tareasNote', 'pyzzaPolaroids', 'pyzzaDetails', 'leadershipChips', 'leadershipNote', 'leadershipCaptions']);
  const hiddenAt = (size) => {
    if (size === '844x390') return new Set(['term']);
    if (size === '360x640') return new Set([...phone, ...Object.keys(short)]);
    if (size === '390x844') return phone;
    return new Set();
  };
  const everything = { ...everywhere, ...short };
  const texts = {
    chips: panel('bdd-pipeline').stack.map((item) => item.es),
    germinatorNote: [panel('proyectos').note.es], tareasNote: [panel('neurohogar').note.es.replace(/ ·\s*$/, '')],
    tareasBullets: panel('neurohogar').bullets.slice(2).map((item) => item.es), tareasChips: (panel('neurohogar').stack ?? panel('neurohogar').tags).map((item) => item.es),
    germinatorBullets: panel('proyectos').bullets.slice(2).map((item) => item.es), germinatorChips: panel('proyectos').stack.map((item) => item.es),
    turneroNote: [panel('turnero').note.es], turneroCaptions: panel('turnero').shots.map((shot) => shot.caption.es), cinemaCaptions: panel('cinema').shots.map((shot) => shot.caption.es),
    pizzaCaptions: panel('pizzas').shots.map((shot) => shot.caption.es), germinatorCaptions: panel('proyectos').shots.map((shot) => shot.caption.es),
    pyzzaPolaroids: panel('pizzas').polaroids.flatMap((item) => [item.caption.es, item.alt.es]),
    pyzzaDetails: panel('pizzas').bullets.map((bullet) => bullet.es.split(': ').slice(1).join(': ')),
    pyzzaReceipt: [panel('pizzas').receipt.title.es, ...panel('pizzas').receipt.rows.map((row) => row.label.es), panel('pizzas').receipt.note.es], quotes: panel('reibot').chat.messages.filter((message) => message.quote).map((message) => message.quote.replace(/[*`]/g, '').split('\n')[0]),
    leadershipChips: panel('leadership').tags.map((item) => item.es), leadershipNote: [panel('leadership').note.es],
    leadershipCaptions: panel('leadership').lessons.flatMap((course) => course.shots.map((shot) => shot.caption.es)),
    board: [panel('ventiladores').shots[0].alt.es], avatar: [panel('conocimientos').avatar.alt.es]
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
    assert.equal(links.length, PUBLIC_LINKS.length + 30);
    assert.ok(links.every(Boolean), `links and screenshots on screen at ${size}`);
  }
  assert.equal(await evaluate(`${SEEN}(document.querySelector('#neurohogar .note a'))`), true);
  // The Tareas Hogar repository link shows alone on phones, and the note shows whole on tablets and desktops.
  for (const size of ['360x640', '390x844']) {
    await viewport(size);
    assert.equal(await evaluate(`${SEEN}(document.querySelector('#neurohogar .note a'))`), true, `${size}: the repository link shows`);
    assert.equal(await evaluate(`document.querySelector('#neurohogar .note a').getAttribute('href')`), 'https://github.com/neurohogar/tareas-hogar');
  }
  await viewport('768x1024');
  assert.ok((await evaluate(`document.querySelector('#neurohogar .note').innerText`)).includes(panel('neurohogar').note.es.slice(0, 20)), 'the note shows whole on a tablet');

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
    assert.ok(!text.includes(panel('bdd-pipeline').commands[0]), `${size}: the terminal window is not in the tree`);
    assert.ok(!(await readerTree()).some(({ name }) => name === 'Given' || name === 'When' || name === 'Then'), `${size}: the ghost is not in the tree`);
  }
});

flow('Flow 18 — Private browsing', async () => {
  await open({ fresh: true, scripts: [NO_STORAGE] });
  assert.equal(await evaluate(`(() => { try { localStorage.getItem('x'); return 'allowed'; } catch { return 'refused'; } })()`), 'refused');
  const reported = problems.length;
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  await clickOn('[data-role="theme-toggle"]');
  assert.equal(await page.theme(), 'light');
  await scrollToPanel(3);
  assert.equal(await evaluate('location.hash'), `#${PANELS[3].id}`, 'the page keeps working');
  assert.deepEqual(problems.slice(reported), [], 'no console errors');
  await reload();
  assert.equal(await page.language(), 'es', 'the page opens again in Spanish');
  assert.equal(await page.theme(), 'dark', 'and dark');
  assert.deepEqual(problems.slice(reported), [], 'still no console errors');
});

// What the CV says about Pyzza! (R28): the claims, and the panel's worked examples that stay out of it.
const PYZZA_LINE = ['Pyzza!', 'costo real de cada receta', 'sus ingredientes (con su merma)', 'recetas dentro de recetas', 'cada una con su costo por unidad', 'la caja y el gas del horno',
  'los precios llevan fecha', 'se recalculan todas las recetas', 'margen ajustable', 'precio redondeado a $50', 'carta pública con foto y precio', 'las once pizzas'];
const PYZZA_EXAMPLES = ['Margarita', '165,76', '165.76', '500,46', '67,92', '74,84', '80 %', 'harina', 'cebolla'];

flow('Flow 19 — Printable CV', async () => {
  const line = 'credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)';
  const html = await fetch(`${ORIGIN}/${DELIVERY.cvHtml}`);
  assert.equal(html.status, 200);
  await open({ fresh: true });
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: `${ORIGIN}/${DELIVERY.cvHtml}` });
  await loaded;
  const cv = await evaluate(`({ text: document.body.innerText.replace(/\\s+/g, ' '), links: [...document.querySelectorAll('a')].map((link) => link.textContent + ' ' + link.href) })`);
  assert.ok(cv.text.includes(line), 'cv.html reads the masseur line');
  assert.ok(!cv.links.some((link) => /Aguas Grandes|instagram/i.test(link)), 'with no link on Aguas Grandes');
  // Step 2: the pizza venture entry has one line on what Pyzza! does, and none of the panel's worked examples.
  assert.ok(cv.text.includes('Emprendimiento propio de pizzas veganas'), 'the pizza venture entry');
  assert.ok(PYZZA_LINE.every((claim) => cv.text.includes(claim)), 'cv.html names what Pyzza! does');
  assert.ok(!PYZZA_EXAMPLES.some((example) => cv.text.includes(example)), 'cv.html names no Margarita figure, no onion at 80 % and no flour');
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
    const dot = root.querySelector('.browser .bar i');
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
      lead: root.querySelector('.lead').innerText, links: root.querySelectorAll('a').length,
      bullets: lis.map((li) => li.innerText.replace(/\\s+/g, ' ').trim()), bold: lis.map((li) => Number(getComputedStyle(li.querySelector('strong')).fontWeight)),
      boldHeads: lis.map((li) => li.querySelector('strong').innerText), dots: lis.map(before), listStyle: getComputedStyle(root.querySelector('.gains')).listStyleType,
      rules: lis.map((li) => getComputedStyle(li).borderBottomWidth), ruleTop: getComputedStyle(root.querySelector('.gains')).borderTopWidth,
      boxed: copyChildren.filter((element) => { const style = getComputedStyle(element); return style.boxShadow !== 'none' || style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderLeftWidth) > 0; }).map((element) => element.className),
      accent: root.querySelector('.screens figcaption') ? getComputedStyle(root.querySelector('.screens figcaption')).color : null,
      browser: browser && visible(browser) ? { box: box(browser), bar: { height: bar.offsetHeight }, dot: { width: dot.offsetWidth, height: dot.offsetHeight }, radius: getComputedStyle(browser).borderTopLeftRadius,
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
    assert.ok(m.lead.startsWith(language === 'es' ? 'Hacía y vendía pizzas veganas en La Plata' : 'I made and sold vegan pizzas in La Plata'), at);
    assert.deepEqual(m.bullets, spanish.bullets.map((bullet) => bullet[language]), `${at}: five bullets, head then detail`);
    assert.equal(m.bullets.length, 5);
    assert.deepEqual(m.boldHeads, spanish.bullets.map((bullet) => bullet[language].split(': ')[0]), `${at}: the heads are the strong text`);
    assert.ok(m.bold.every((weight) => weight >= 600), `${at}: heads in bold`);
    assert.equal(m.listStyle, 'none', `${at}: a plain list`);
    assert.ok(m.rules.every((width) => width === '1px') && m.ruleTop === '1px', `${at}: thin rules between the bullets`);
    assert.deepEqual(m.boxed, [], `${at}: no boxed card around the text`);
    assert.equal(m.links, 0, `${at}: no link to the app`);
    // Step 4: the browser window, the receipt and the polaroids.
    assert.ok(m.browser, `${at}: the browser window shows`);
    assert.equal(m.browser.bar.height, 16, `${at}: 16px bar`);
    assert.deepEqual([m.browser.dot.width, m.browser.dot.height], [6, 6], `${at}: 6px dots`);
    assert.equal(m.browser.radius, '8px', `${at}: 8px radius`);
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
    // Step 2, light theme: the same dark panel.
    await viewport('1440x900');
    const dark = await measure();
    await clickOn('[data-role="theme-toggle"]');
    assert.equal(await page.theme(), 'light');
    const light = await measure();
    assert.deepEqual([light.background, light.dots, light.wordmark.py, light.accent], [dark.background, dark.dots, dark.wordmark.py, dark.accent], `${language}: the panel is the same in the light theme`);
    await clickOn('[data-role="theme-toggle"]');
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

// ---------- Run ----------

let failed = false;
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
