// Headless Chromium and a static server for the scripts that look at the built site
// (shot, fit, compare), plus the page measurement the browser QA shares with them.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { STORAGE_KEYS } from '../src/core/rules.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf'
};

// Serves a folder over HTTP on a free local port.
export async function serve(folder) {
  const root = resolve(folder);
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, `.${path.endsWith('/') ? `${path}index.html` : path}`);
    if (!file.startsWith(root + sep) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

export function chromiumBinary() {
  const candidates = [process.env.CHROME_PATH, process.env.CHROMIUM, 'chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'].filter(Boolean);
  const binary = candidates.find((name) => spawnSync(name, ['--version'], { stdio: 'ignore' }).status === 0);
  if (!binary) throw new Error(`No Chromium found; tried ${candidates.join(', ')}`);
  return binary;
}

const DAY = 24 * 60 * 60 * 1000;

// The browsers this process has open, by profile.
const opened = new Map();
let closing = false;

// Ends a browser and deletes its profile. All its processes at once, not only the first one: the network service
// outlives it for a moment and would write the profile again.
function discard(profile, browser) {
  browser?.kill('SIGKILL');
  spawnSync('pkill', ['-KILL', '-f', '--', profile]);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* The next start deletes it. */ }
}

// Whatever ends this process takes its browsers and their profiles with it. Only SIGKILL gets past this.
function closeOnExit() {
  process.on('exit', () => {
    for (const [profile, browser] of opened) discard(profile, browser);
  });
  for (const [signal, code] of [['SIGHUP', 129], ['SIGINT', 130], ['SIGTERM', 143]]) process.once(signal, () => process.exit(code));
}

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (error) { return error.code === 'EPERM'; }
};

// Deletes the profiles that killed runs left, and ends their browsers if they are still there. The name carries the
// owner's pid; one without it is from an older version of this script, and a day untouched means nobody uses it.
function discardOrphans() {
  for (const name of readdirSync(tmpdir())) {
    const owner = name.match(/^cv-(?:qa|browser)-(?:(\d+)-)?\w{6}$/);
    if (!owner) continue;
    const profile = join(tmpdir(), name);
    const untouched = Date.now() - (statSync(profile, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
    if (owner[1] ? !alive(Number(owner[1])) : untouched > DAY) discard(profile);
  }
}

// Starts headless Chromium on a fresh profile and returns it once its DevTools port is open.
// A cold CI machine now and then never brings Chromium up, so each attempt waits up to a minute,
// a failed one is retried on a new profile, and the error keeps Chromium's last output.
// `close` ends the browser and deletes its profile.
export async function startChromium(prefix, attempts = 3) {
  const binary = chromiumBinary();
  const failures = [];
  if (!closing) closeOnExit();
  closing = true;
  discardOrphans();
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const profile = mkdtempSync(join(tmpdir(), `${prefix}${process.pid}-`));
    const browser = spawn(binary, [
      '--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      '--remote-debugging-port=0', `--user-data-dir=${profile}`, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    opened.set(profile, browser);
    const close = async () => {
      const exited = running(browser) && new Promise((done) => browser.once('exit', done));
      discard(profile, browser);
      opened.delete(profile);
      await exited;
    };
    let output = '';
    browser.stderr.on('data', (chunk) => { output = (output + chunk).slice(-2000); });
    const portFile = join(profile, 'DevToolsActivePort');
    for (let waited = 0; !existsSync(portFile) && running(browser) && waited < 60000; waited += 100) await sleep(100);
    if (existsSync(portFile)) {
      await sleep(100);
      const port = readFileSync(portFile, 'utf8').split('\n')[0];
      if (port) return { browser, profile, port, close };
    }
    failures.push(`attempt ${attempt}: ${running(browser) ? 'no DevTools port after 60s' : `exited (${browser.exitCode ?? browser.signalCode})`}\n${output.trim()}`);
    await close();
  }
  throw new Error(`Chromium did not start (${binary})\n${failures.join('\n')}`);
}

const running = (browser) => browser.exitCode === null && browser.signalCode === null;

// Opens one headless tab. `chromium --window-size` clamps to 500px wide, so the viewport is
// emulated through the DevTools protocol instead.
export async function launch() {
  const { port, close } = await startChromium('cv-browser-');
  try {
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
    await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });

    const pending = new Map();
    const waiting = new Map();
    const handlers = new Map();
    let lastId = 0;
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) pending.get(message.id)?.(message);
      waiting.get(message.method)?.(message.params);
      waiting.delete(message.method);
      handlers.get(message.method)?.(message.params);
    };
    const send = (method, params = {}) => new Promise((done, fail) => {
      pending.set(++lastId, ({ result, error }) => (error ? fail(new Error(`${method}: ${error.message}`)) : done(result)));
      socket.send(JSON.stringify({ id: lastId, method, params }));
    });
    const once = (event) => new Promise((done) => waiting.set(event, done));
    await send('Page.enable');

    const tab = {
      send,
      // Calls `handler` on every `event` from the page, e.g. Fetch.requestPaused to answer requests.
      on: (event, handler) => handlers.set(event, handler),
      async evaluate(expression) {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (exceptionDetails) throw new Error(`${exceptionDetails.exception?.description ?? exceptionDetails.text}\n${expression}`);
        return result.value;
      },
      // `scale` is device pixels per CSS pixel: 3 captures a phone screen at the detail of a modern phone.
      viewport(size, scale = 1) {
        const [width, height] = size.split('x').map(Number);
        return send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: width < 720 });
      },
      // Stores the visitor's language before any page script runs, as if they had picked it earlier.
      async prefer({ language } = {}) {
        if (!language) return;
        // Refs older than the cookie read it from the local storage (scripts/compare.mjs).
        const write = `localStorage.setItem(${JSON.stringify(STORAGE_KEYS.language)}, ${JSON.stringify(language)});`;
        await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { ${write} } catch {}` });
      },
      // Loads a page and waits until its images and fonts have arrived.
      async open(url) {
        await tab.blank();
        const loaded = once('Page.loadEventFired');
        const { errorText } = await send('Page.navigate', { url });
        if (errorText) throw new Error(`${url}: ${errorText}`);
        await loaded;
        await tab.evaluate(SETTLE);
      },
      // Moving only the hash of an open page loads nothing, so leave it first.
      async blank() {
        const left = once('Page.loadEventFired');
        await send('Page.navigate', { url: 'about:blank' });
        await left;
      },
      async screenshot() {
        const { data } = await send('Page.captureScreenshot', { format: 'png' });
        return Buffer.from(data, 'base64');
      },
      close: async () => { socket.close(); await close(); }
    };
    return tab;
  } catch (error) {
    await close();
    throw error;
  }
}

// Loads every image and font now, so measurements do not change while they arrive.
// Lazy images that never scrolled into view would otherwise measure 10x10.
export const SETTLE = `(async () => {
  document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; });
  await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
  await document.fonts.ready;
})()`;

// One row per panel: its height, how far down its content reaches, and what breaks the
// one-panel-per-screen rule (R14). The page-level `horizontal` flag is sideways scroll.
export const FIT_MEASURE = `(() => {
  const panels = [...document.querySelectorAll('main > section')].map((section) => {
    const box = section.getBoundingClientRect();
    const visible = [...section.querySelectorAll('h1, h2, h3, p, li, figcaption, a, button, img, dt, dd, code')]
      .filter((element) => !element.closest('[aria-hidden="true"], .sr-only') && element.getClientRects().length);
    const cut = visible.filter((element) => { const own = element.getBoundingClientRect();
      return own.width && !(element.tagName === 'IMG') && (own.right > innerWidth + 1 || own.left < -1 || own.bottom > box.bottom + 1 || own.top < box.top - 1); });
    const used = Math.max(0, ...visible.map((element) => element.getBoundingClientRect().bottom - box.top));
    const problems = [];
    if (box.height > innerHeight + 1) problems.push(section.id + ' is ' + Math.round(box.height) + 'px tall');
    if (cut.length) problems.push(section.id + ' cuts ' + cut[0].textContent.trim().slice(0, 30));
    // A group photo shows every face: the copy card never sits on top of it.
    if (section.id === 'centro-estudiantes') {
      const copy = section.querySelector('.poster-band').getBoundingClientRect();
      const photo = section.querySelector('.poster-photo').getBoundingClientRect();
      const overlap = Math.min(copy.right, photo.right) - Math.max(copy.left, photo.left) > 0
        && Math.min(copy.bottom, photo.bottom) - Math.max(copy.top, photo.top) > 0;
      if (overlap) problems.push('centro-estudiantes copy covers the group photo');
    }
    return { id: section.id, height: Math.round(box.height), used: Math.round(used), problems };
  });
  return { screen: innerHeight, panels, horizontal: document.documentElement.scrollWidth > innerWidth };
})()`;

export const fitProblems = ({ panels, horizontal }) =>
  panels.flatMap((panel) => panel.problems).concat(horizontal ? ['horizontal scroll'] : []);
