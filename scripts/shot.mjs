// Screenshot a page at an exact viewport. `chromium --window-size` clamps to 500px wide,
// so the viewport is emulated through the DevTools protocol instead.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const [target, output, size = '1366x768'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
if (!target || !output || !width || !height) {
  console.error('usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT]');
  process.exit(1);
}
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;
const profile = mkdtempSync(join(tmpdir(), 'shot-'));
const browser = spawn(process.env.CHROMIUM ?? 'chromium',
  ['--headless', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' });
let launchError;
browser.on('error', (error) => { launchError = error; });
const running = () => !launchError && browser.exitCode === null && browser.signalCode === null;

try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && running() && !existsSync(portFile); i += 1) await sleep(100);
  if (!existsSync(portFile)) {
    throw new Error(`Chromium did not start: ${launchError?.message ?? `exit ${browser.exitCode ?? browser.signalCode ?? 'timeout'}`}`);
  }
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });

  const pending = new Map();
  let nextId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
  };
  const send = (method, params = {}) => new Promise((done, fail) => {
    nextId += 1;
    pending.set(nextId, ({ result, error }) => (error ? fail(new Error(error.message)) : done(result)));
    socket.send(JSON.stringify({ id: nextId, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 720 });
  const { errorText } = await send('Page.navigate', { url });
  if (errorText) throw new Error(`${url}: ${errorText}`);
  await sleep(1500);
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(output, Buffer.from(data, 'base64'));
  console.log(`${output} ${width}x${height}`);
  socket.close();
} finally {
  if (running()) {
    const exited = new Promise((done) => browser.once('exit', done));
    browser.kill();
    await exited;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
