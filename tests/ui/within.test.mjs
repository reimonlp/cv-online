import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { within } from '../../e2e/within.mjs';

test('what comes in time is handed over, a failure as it is', async () => {
  assert.equal(await within(Promise.resolve('the answer'), 5, 'Page.navigate'), 'the answer');
  await assert.rejects(within(Promise.reject(new Error('the reason')), 5, 'Page.navigate'), /^Error: the reason$/);
});

test('what never comes fails, and says what was awaited, for how long and from where', async () => {
  const helper = async () => { await within(new Promise(() => {}), 0.05, 'Page.loadEventFired'); };
  await assert.rejects(helper(), ({ message }) => {
    assert.match(message, /^Page\.loadEventFired: nothing in 0\.05 s\n\s+at helper .*within\.test\.mjs:\d+/);
    return true;
  });
});

test('a wait nobody looks at any more neither ends the process nor keeps it open', () => {
  const run = (code) => spawnSync('node', ['--input-type=module', '-e', `import { within } from ${JSON.stringify(resolve('e2e/within.mjs'))}; ${code}`], { encoding: 'utf8', timeout: 10000 });
  const late = run(`within(new Promise(() => {}), 0.05, 'late'); setTimeout(() => console.log('still here'), 300);`);
  assert.deepEqual([late.status, late.stdout], [0, 'still here\n']);
  const done = run(`await within(Promise.resolve(), 60, 'done');`);
  assert.equal(done.status, 0, 'the limit of a wait that is over holds nothing');
});
