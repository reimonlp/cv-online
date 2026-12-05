// Browser QA for the built site: serves dist/ over HTTP, drives a headless Chromium through the
// DevTools protocol with real keys and clicks, and checks the flows of qa/online-cv.md.
// Run `npm run build` first. Set CHROME_PATH to pick the browser binary.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { PANELS, PROFILE, UI, panel } from '../src/core/panels.mjs';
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

async function open({ size = '1440x900', fresh = false, hash = '' } = {}) {
  await viewport(size);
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

// ---------- Flows ----------

const flows = [];
const flow = (name, check) => flows.push([name, check]);

flow('Flow 1 — First visit', async () => {
  await open({ fresh: true });
  assert.equal(await page.language(), 'es');
  assert.equal(await page.theme(), 'dark');
  assert.equal(await evaluate('document.title'), UI.title.es);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => section.id)`), PANELS.map((item) => item.id));
  assert.equal(await evaluate('document.querySelectorAll("main").length'), 1);
  const hero = await evaluate(`document.querySelector('#hero').innerText`);
  for (const fact of [panel('hero').role.es, panel('hero').subtitle.es]) assert.ok(hero.includes(fact), fact);
  const download = await evaluate(`(() => { const link = document.querySelector('#hero [data-role="cv-download"]');
    return { text: link.textContent.trim(), href: link.getAttribute('href'), download: link.hasAttribute('download') }; })()`);
  assert.deepEqual(download, { text: 'Descargar CV', href: DELIVERY.cvPdf, download: true });
  const pdf = await fetch(`${ORIGIN}/${DELIVERY.cvPdf}`);
  assert.equal(pdf.status, 200);
  assert.ok(Buffer.from(await pdf.arrayBuffer()).equals(readFileSync(DELIVERY.cvPdf)), 'served cv.pdf differs from the source');
  const broken = await evaluate(`[...document.images].filter((image) => !image.naturalWidth).map((image) => image.src)`);
  assert.deepEqual(broken, []);
});

flow('Flow 2 — Language toggle', async () => {
  await open({ fresh: true });
  await scrollToPanel(4);
  const scrolled = await evaluate('scrollY');
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'en');
  assert.equal(await evaluate('document.title'), UI.title.en);
  assert.equal(await evaluate(`document.querySelector('meta[name="description"]').content`), UI.description.en);
  assert.equal(await evaluate(`document.querySelector('#turnero .work-copy h2').textContent`), panel('turnero').title.en);
  assert.equal(await page.focused(), 'language-toggle');
  assert.equal(await evaluate('scrollY'), scrolled, 'switching language moved the page');
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('main > section')].map((section) => section.id)`), PANELS.map((item) => item.id));
  await reload();
  assert.equal(await page.language(), 'en', 'English was not restored');
  await clickOn('[data-role="language-toggle"]');
  assert.equal(await page.language(), 'es');
  await reload();
  assert.equal(await page.language(), 'es', 'Spanish was not restored');
});

flow('Flow 3 — Theme toggle', async () => {
  await open({ fresh: true });
  const background = () => evaluate(`getComputedStyle(document.querySelector('#contacto')).backgroundColor`);
  const dark = await background();
  await clickOn('[data-role="theme-toggle"]');
  assert.equal(await page.theme(), 'light');
  assert.notEqual(await background(), dark);
  assert.equal(await evaluate(`document.querySelector('[data-role="theme-toggle"]').getAttribute('aria-label')`), UI.theme.light.es);
  assert.equal(await page.focused(), 'theme-toggle');
  await reload();
  assert.equal(await page.theme(), 'light', 'light theme was not restored');
  await clickOn('[data-role="theme-toggle"]');
  assert.equal(await page.theme(), 'dark');
});

flow('Flow 4 — Address follows the panel in view', async () => {
  await open({ fresh: true });
  assert.equal(await page.noDots(), true, 'no progress dots');
  const entries = await evaluate('history.length');
  for (const index of [6, PANELS.length - 1, 0]) {
    await scrollToPanel(index);
    assert.equal(await evaluate('location.href'), index === 0 ? `${ORIGIN}/` : `${ORIGIN}/#${PANELS[index].id}`, `address for panel ${index}`);
    const expected = index / (PANELS.length - 1);
    assert.ok(Math.abs(await page.progress() - expected) < 0.02, `progress bar for panel ${index}`);
  }
  assert.equal(await evaluate('history.length'), entries, 'scrolling adds history entries');

  // A shared address opens on its panel.
  await open({ hash: '#formacion' });
  await sleep(250);
  assert.equal(await evaluate(`Math.abs(document.getElementById('formacion').getBoundingClientRect().top) < 2`), true, 'education panel at the top');
  assert.equal(await evaluate('location.hash'), '#formacion');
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
    }
  }
  await viewport('844x390');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, 'landscape phone scrolls sideways');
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
      .filter((element) => !element.closest('[aria-hidden="true"]') && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && !element.matches('.skip-link'))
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
  await open({ fresh: true });
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  const printed = await evaluate(`({
    hidden: ['.corner-controls', '.hero .portrait'].every((selector) => [...document.querySelectorAll(selector)].every((node) => getComputedStyle(node).display === 'none')),
    panels: [...document.querySelectorAll('main > section')].filter((section) => getComputedStyle(section).display !== 'none').length,
    paper: getComputedStyle(document.body).backgroundColor,
    ink: getComputedStyle(document.querySelector('#turnero h2')).color
  })`);
  assert.deepEqual(printed, { hidden: true, panels: PANELS.length, paper: 'rgb(255, 255, 255)', ink: 'rgb(17, 17, 17)' });
  await send('Emulation.setEmulatedMedia', { media: '' });
  const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  const pdf = Buffer.from(data, 'base64').toString('latin1');
  const pages = pdf.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  assert.ok(pages >= PANELS.length / 2, `only ${pages} printed pages`);
  const sizes = new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(([, width, height]) => `${Math.round(width)}x${Math.round(height)}`));
  assert.deepEqual([...sizes], ['595x842'], 'pages are not A4 portrait');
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
    return { open: Boolean(dialog?.open), src: image?.getAttribute('src'), natural: image?.naturalWidth, scale: matrix?.a ?? 1, x: matrix?.e ?? 0, y: matrix?.f ?? 0,
      focus: document.activeElement?.dataset.role ?? document.activeElement?.tagName }; })()`);
  const stage = () => evaluate(`(() => { const box = document.querySelector('[data-role="viewer-stage"]').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  const shot = '#neurohogar [data-role="zoom"]';
  const full = panel('neurohogar').shots[0].src;

  await open({ fresh: true, hash: '#neurohogar' });
  await clickOn(shot);
  await sleep(250);
  let state = await viewer();
  assert.equal(state.open, true, 'a click on a screenshot opens the viewer');
  assert.equal(state.src, full, 'the viewer shows the full file');
  assert.ok(state.natural > 1000, 'the full file is the large one');
  assert.equal(state.focus, 'viewer-close');

  const centre = await stage();
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: centre.x, y: centre.y - 150, deltaX: 0, deltaY: -400 });
  await sleep(200);
  state = await viewer();
  assert.ok(state.scale > 1.5, `the wheel zooms in (${state.scale})`);
  const before = state.y;
  await mouse('mousePressed', centre.x, centre.y);
  await mouse('mouseMoved', centre.x, centre.y - 60, { buttons: 1 });
  await mouse('mouseMoved', centre.x, centre.y - 120, { buttons: 1 });
  await mouse('mouseReleased', centre.x, centre.y - 120);
  await sleep(100);
  assert.ok((await viewer()).y < before, 'dragging moves the screenshot');
  await press('Zero');
  await sleep(300);
  assert.equal((await viewer()).scale, 1, '0 fits it back');
  await clickOn('[data-role="viewer-zoom-in"]');
  await sleep(300);
  assert.ok((await viewer()).scale > 1, 'the + button zooms in');
  await press('Zero');
  for (const clickCount of [1, 2]) await mouse('mousePressed', centre.x, centre.y, { clickCount }), await mouse('mouseReleased', centre.x, centre.y, { clickCount });
  await sleep(300);
  assert.equal((await viewer()).scale, 2.5, 'a double click zooms to 2.5x');
  await press('Escape');
  await sleep(150);
  state = await viewer();
  assert.equal(state.open, false, 'Escape closes the viewer');
  assert.equal(state.focus, 'zoom', 'focus returns to the screenshot');

  // Keyboard: the screenshot is a button; Enter opens it and × closes it.
  await press('Enter');
  await sleep(250);
  assert.equal((await viewer()).open, true, 'Enter opens the viewer');
  await press('Plus');
  await sleep(250);
  assert.ok((await viewer()).scale > 1, 'the + key zooms in');
  await clickOn('[data-role="viewer-close"]');
  await sleep(150);
  assert.equal((await viewer()).open, false, 'the × button closes the viewer');

  // Phone: a pinch zooms, and a tap beside the screenshot closes it.
  await open({ fresh: true, size: '390x844', hash: '#proyectos' });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await clickOn('#proyectos .phone-set [data-role="zoom"]');
  await sleep(250);
  state = await viewer();
  assert.equal(state.src, panel('proyectos').shots[0].src, 'the visible phone opens');
  const middle = await stage();
  const touch = (type, spread) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [
    { x: middle.x - spread, y: middle.y, id: 1 }, { x: middle.x + spread, y: middle.y, id: 2 }] });
  await touch('touchStart', 40);
  for (const spread of [60, 90, 120]) await touch('touchMove', spread);
  await touch('touchEnd', 120);
  await sleep(200);
  assert.ok((await viewer()).scale > 2, 'a pinch zooms in');
  await press('Zero');
  await sleep(250);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 20, y: middle.y, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(600);
  assert.equal((await viewer()).open, false, 'a tap beside the screenshot closes the viewer');
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
});

// ---------- Run ----------

let failed = false;
try {
  await connect();
  for (const [name, check] of flows) {
    await check();
    console.log(`OK ${name}`);
  }
  assert.deepEqual(problems, [], 'console errors or failed requests');
  console.log(`QA: ${flows.length} flujos verificados en el navegador`);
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
