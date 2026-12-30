import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const WORKERS = JSON.stringify(resolve('e2e/workers.mjs'));

// A suite as e2e/online-cv.mjs is one, with flows that write down who ran them instead of driving a browser.
function suite(flows, { teardown = '' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cv-workers-'));
  const script = join(dir, 'suite.mjs');
  writeFileSync(script, `
    import { appendFileSync } from 'node:fs';
    import { setTimeout as sleep } from 'node:timers/promises';
    import { isWorker, shareFlows, workFlows } from ${WORKERS};
    if (!isWorker()) process.exit(await shareFlows(import.meta.filename, process.argv.slice(2)));
    const note = (text) => appendFileSync(${JSON.stringify(join(dir, 'log'))}, text + '\\n');
    process.on('exit', () => note('exit ' + process.pid));
    note('start ' + process.pid);
    const flows = [];
    const flow = (name, check, options) => flows.push({ name, check, ...options });
    const ran = (name, wait = 60) => async () => { note('run ' + process.pid + ' ' + name); await sleep(wait); };
    ${flows}
    let ok = await workFlows(flows);
    ${teardown}
    process.exit(ok ? 0 : 1);
  `);
  const notes = (word) => (existsSync(join(dir, 'log')) ? readFileSync(join(dir, 'log'), 'utf8').trim().split('\n') : []).filter((line) => line.startsWith(word)).map((line) => line.slice(word.length + 1));
  const env = (browsers) => ({ ...process.env, QA_BROWSERS: String(browsers) });
  return {
    run(browsers, ...args) {
      const { status, stdout, stderr } = spawnSync('node', [script, ...args], { encoding: 'utf8', env: env(browsers), timeout: 20000 });
      return { status, out: stdout.trim().split('\n'), err: stderr, ran: notes('run').map((line) => line.split(' ').slice(1).join(' ')), workers: notes('start').length };
    },
    start: (browsers) => spawn('node', [script], { env: env(browsers), stdio: 'ignore' }),
    notes,
    remove: () => rmSync(dir, { recursive: true, force: true })
  };
}

const numbered = (count) => `for (let n = 1; n <= ${count}; n++) flow('Flow ' + n + ' — a', ran('Flow ' + n));`;

const withSlowOnes = `${numbered(8)} flow('Flow 9 — b, es', ran('9 es'), { seconds: 60 }); flow('Flow 9 — b, en', ran('9 en'), { seconds: 60 });`;

test('every flow runs once, shared out among the browsers', (t) => {
  const site = suite(withSlowOnes);
  t.after(site.remove);
  const { status, out, ran, workers } = site.run(3);
  assert.equal(status, 0);
  assert.equal(workers, 3);
  assert.deepEqual([...ran].sort(), ['9 en', '9 es', ...Array.from({ length: 8 }, (_, n) => `Flow ${n + 1}`)]);
  assert.equal(out.filter((line) => line.startsWith('OK Flow ')).length, 10);
  assert.equal(out.at(-1), 'QA: 9 flujos corridos en el navegador', 'the parts of a flow count as one');
});

test('the longest flows are handed out first', (t) => {
  const site = suite(withSlowOnes);
  t.after(site.remove);
  // One browser: several write down what they run in any order.
  assert.deepEqual(site.run(1).ran, ['9 es', '9 en', ...Array.from({ length: 8 }, (_, n) => `Flow ${n + 1}`)]);
});

test('a flow with no length given goes after the ones known to be longer, and before the ones known to be shorter', (t) => {
  const site = suite(`flow('Flow 1 — a', ran('5'), { seconds: 5 }); flow('Flow 2 — a', ran('none')); flow('Flow 3 — a', ran('40'), { seconds: 40 }); flow('Flow 4 — a', ran('90'), { seconds: 90 });`);
  t.after(site.remove);
  assert.deepEqual(site.run(1).ran, ['90', '40', 'none', '5']);
});

test('numbers pick their flows, with no more browsers than flows to run', (t) => {
  const site = suite(numbered(12));
  t.after(site.remove);
  const { status, ran, workers } = site.run(3, '1', '12');
  assert.deepEqual([status, [...ran].sort(), workers], [0, ['Flow 1', 'Flow 12'], 2]);
  assert.equal(site.run(3, '99').status, 1, 'a number no flow has is an error, not a green run');
});

test('the shards of a run take every flow once between them, the slow ones shared out', (t) => {
  const ran = [1, 2, 3].map((shard) => {
    const site = suite(withSlowOnes);
    t.after(site.remove);
    const result = site.run(2, `--shard=${shard}/3`);
    assert.equal(result.status, 0);
    return result.ran;
  });
  assert.deepEqual(ran.flat().sort(), ['9 en', '9 es', ...Array.from({ length: 8 }, (_, n) => `Flow ${n + 1}`)]);
  assert.deepEqual(ran.map((names) => names.filter((name) => name.startsWith('9')).length), [1, 1, 0]);
});

// What each of the shards of a run of `flows` ran.
const shared = (t, flows, shards) => Array.from({ length: shards }, (_, at) => {
  const site = suite(flows);
  t.after(site.remove);
  return site.run(1, `--shard=${at + 1}/${shards}`).ran;
});

test('each shard gets about the same length of flows, and not the same number', (t) => {
  const lengths = [100, 60, 50, 40, 30, 20];
  const flows = lengths.map((seconds, at) => `flow('Flow ${at} — a', ran('${seconds}'), { seconds: ${seconds} });`).join(' ');
  assert.deepEqual(shared(t, flows, 3), [['100'], ['60', '30', '20'], ['50', '40']]);
});

test('the flows that read a PDF are all in the first shard, which gets less of the rest', (t) => {
  const flows = `flow('Flow 1 — a', ran('long'), { seconds: 90 }); ${[2, 3].map((n) => `flow('Flow ${n} — a', ran('pdf ${n}'), { seconds: 50, pdf: true });`).join(' ')} flow('Flow 4 — a', ran('short'), { seconds: 40 });`;
  assert.deepEqual(shared(t, flows, 2), [['long', 'pdf 2', 'pdf 3'], ['short']]);
  assert.deepEqual(shared(t, flows, 1), [['long', 'pdf 2', 'pdf 3', 'short']], 'a run in one part takes them all');
});

test('a shard that is not one of the run is an error, not a green run', (t) => {
  const site = suite(numbered(4));
  t.after(site.remove);
  for (const shard of ['0/3', '4/3', '1', '1/0', 'x/3', '']) {
    const { status, err, ran } = site.run(1, `--shard=${shard}`);
    assert.deepEqual([status, ran], [1, []], shard);
    assert.match(err, /--shard/, shard);
  }
});

test('a failed flow says why, the rest still run, and the suite fails', (t) => {
  const site = suite(`${numbered(4)} flow('Flow 5 — bad', () => { throw new Error('the reason'); });`);
  t.after(site.remove);
  const { status, out, err, ran } = site.run(2);
  assert.equal(status, 1);
  assert.equal(ran.length, 4);
  assert.match(err, /FAIL Flow 5 — bad\nthe reason/);
  assert.equal(out.at(-1), 'QA: 5 flujos corridos en el navegador, con fallas');
});

test('a browser that ends in the middle of a flow fails that flow, and the others take the rest', (t) => {
  const site = suite(`flow('Flow 1 — dies', () => process.exit(0)); ${numbered(6).replace('n = 1', 'n = 2')}`);
  t.after(site.remove);
  const { status, err, ran } = site.run(2);
  assert.deepEqual([status, [...ran].sort()], [1, ['Flow 2', 'Flow 3', 'Flow 4', 'Flow 5', 'Flow 6']]);
  assert.match(err, /FAIL Flow 1 — dies\n/);
});

test('flows no browser was left to run are named and fail the suite', (t) => {
  const site = suite(`flow('Flow 1 — dies', () => process.exit(0)); flow('Flow 2 — a', ran('2'));`);
  t.after(site.remove);
  const { status, err, ran } = site.run(1);
  assert.deepEqual([status, ran], [1, []]);
  assert.match(err, /FAIL Flow 2 — a\n/);
});

test('what a worker finds wrong once its flows are over fails the suite', (t) => {
  const site = suite(numbered(3), { teardown: "console.error('console errors'); ok = false;" });
  t.after(site.remove);
  const { status, out } = site.run(2);
  assert.equal(status, 1);
  assert.equal(out.at(-1), 'QA: 3 flujos corridos en el navegador, con fallas');
});

test('the workers end when the suite is killed', async (t) => {
  const site = suite(`for (const n of [1, 2]) flow('Flow ' + n + ' — a', ran(String(n), 15000));`);
  t.after(site.remove);
  const parent = site.start(2);
  for (let waited = 0; site.notes('run').length < 2 && waited < 10000; waited += 50) await new Promise((done) => setTimeout(done, 50));
  assert.equal(site.notes('run').length, 2);
  parent.kill('SIGKILL');
  await once(parent, 'exit');
  for (let waited = 0; site.notes('exit').length < 2 && waited < 5000; waited += 50) await new Promise((done) => setTimeout(done, 50));
  assert.deepEqual(site.notes('exit').sort(), site.notes('start').sort());
});
