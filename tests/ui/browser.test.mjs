import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const DAY = 24 * 60 * 60 * 1000;

/** The process groups to end after each test, whatever became of them: a failed one must not leave its browser running. */
const owners = [];

/** A process that opens a browser with `startChromium` on an empty temp folder, then runs `then`. Chromium is a stand-in. */
async function open(work, then = 'setInterval(() => {}, 1000)', chromiumSetup = '') {
  const temp = join(work, 'temp');
  mkdirSync(temp, { recursive: true });
  const chromium = join(work, 'chromium');
  writeFileSync(chromium, `#!${process.execPath}
const { writeFileSync } = require('node:fs');
const folder = process.argv.find((arg) => arg.startsWith('--user-data-dir='))?.slice(16);
if (folder) { ${chromiumSetup} writeFileSync(folder + '/DevToolsActivePort', '9222\\n'); setInterval(() => {}, 1000); }
`);
  chmodSync(chromium, 0o755);
  const script = join(work, 'script.mjs');
  writeFileSync(script, `import { startChromium } from ${JSON.stringify(resolve('scripts/browser.mjs'))};
const { browser, profile, close } = await startChromium('cv-qa-');
console.log(JSON.stringify({ pid: browser.pid, profile }));
${then}
`);
  const owner = spawn(process.execPath, [script], { detached: true, env: { ...process.env, TMPDIR: temp, CHROME_PATH: chromium }, stdio: ['ignore', 'pipe', 'pipe'] });
  const ended = new Promise((done) => owner.once('close', (code, signal) => done(code ?? signal)));
  owners.push(owner.pid);
  let output = '';
  const opened = await new Promise((done, failed) => {
    owner.stdout.on('data', (chunk) => { output += chunk; if (output.includes('\n')) done(JSON.parse(output.split('\n')[0])); });
    owner.stderr.on('data', (chunk) => { output += chunk; });
    owner.once('close', () => failed(new Error(output)));
  });
  return { ...opened, owner, ended, temp };
}

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const gone = async (pid) => { for (let i = 0; i < 50 && alive(pid); i++) await new Promise((done) => setTimeout(done, 20)); return !alive(pid); };

async function inTemp(run) {
  const work = mkdtempSync(join(tmpdir(), 'cv-browser-test-'));
  try { await run(work); } finally {
    for (const pid of owners.splice(0)) { try { process.kill(-pid, 'SIGKILL'); } catch { /* Already gone, as it should be. */ } }
    rmSync(work, { recursive: true, force: true, maxRetries: 5 });
  }
}

for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) {
  test(`a run cut by ${signal} takes its browser and its profile with it`, () => inTemp(async (work) => {
    const { pid, profile, owner, ended } = await open(work);
    assert.ok(existsSync(profile) && alive(pid));
    owner.kill(signal);
    assert.equal(await ended, code);
    assert.ok(await gone(pid), 'the browser is still running');
    assert.equal(existsSync(profile), false);
  }));
}

test('so does one that exits or throws half way', () => inTemp(async (work) => {
  for (const [then, code] of [['process.exit(3);', 3], ['throw new Error("half way");', 1]]) {
    const { pid, profile, ended } = await open(work, then);
    assert.equal(await ended, code);
    assert.ok(await gone(pid), 'the browser is still running');
    assert.equal(existsSync(profile), false);
  }
}));

test('close ends the browser and deletes the profile, and the process goes on', () => inTemp(async (work) => {
  const { pid, profile, ended } = await open(work, `await close();
const { existsSync } = await import('node:fs');
process.exit(browser.signalCode && !existsSync(profile) ? 0 : 4);`);
  assert.equal(await ended, 0);
  assert.ok(await gone(pid));
  assert.equal(existsSync(profile), false);
}));

test('no process of the browser is left to write the profile again', () => inTemp(async (work) => {
  // Like Chromium's network service: a child that outlives the browser and keeps the profile on disk.
  const child = "require('node:child_process').spawn(process.execPath, ['-e', 'setInterval(() => require(`node:fs`).mkdirSync(process.argv[1] + `/Default`, { recursive: true }), 5)', folder], { stdio: 'ignore' });";
  for (const [then, code] of [['await close(); process.exit(0);', 0], ['process.exit(3);', 3]]) {
    const { profile, ended } = await open(work, then, child);
    assert.equal(await ended, code);
    await new Promise((done) => setTimeout(done, 300));
    assert.equal(existsSync(profile), false);
  }
}));

test('a new browser deletes the profiles of dead runs, ends their browsers and leaves those that may be in use', () => inTemp(async (work) => {
  const temp = join(work, 'temp');
  const dead = spawn(process.execPath, ['-e', '']);
  await new Promise((done) => dead.once('close', done));
  const folder = (name, age = 0) => {
    mkdirSync(join(temp, name, 'Default'), { recursive: true });
    const when = new Date(Date.now() - age);
    utimesSync(join(temp, name), when, when);
    return name;
  };
  folder(`cv-qa-${dead.pid}-aaaaaa`);
  folder(`cv-browser-${dead.pid}-aaaaaa`);
  // Profiles from before their name carried the owner: only their age tells.
  folder('cv-qa-0AvfEN', 2 * DAY);
  folder('cv-browser-123456', 2 * DAY);
  const kept = [
    folder(`cv-qa-${process.pid}-aaaaaa`, 2 * DAY),
    folder('cv-qa-Ip2pTA', DAY / 2),
    folder('cv-compare-zzzzzz', 2 * DAY),
    folder(`other-${dead.pid}-aaaaaa`, 2 * DAY)
  ];
  // A browser that outlived the run that opened it.
  const orphan = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', join(temp, `cv-qa-${dead.pid}-aaaaaa`)], { detached: true, stdio: 'ignore' });
  owners.push(orphan.pid);
  const { profile, owner, ended } = await open(work);
  await new Promise((done) => (orphan.signalCode ? done() : orphan.once('exit', done)));
  assert.deepEqual(readdirSync(temp).filter((name) => join(temp, name) !== profile).sort(), kept.sort());
  assert.match(profile, new RegExp(`/cv-qa-${owner.pid}-\\w{6}$`));
  owner.kill();
  await ended;
}));
