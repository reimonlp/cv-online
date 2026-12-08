import test from 'node:test';
import assert from 'node:assert/strict';
import { panel } from '../../src/core/panels.mjs';
import { caseFrames, caseRows } from '../../src/core/pipeline.mjs';

const loop = panel('bdd-pipeline').loop;
const rows = [
  { id: 'a', kind: 'role', does: { es: 'A', en: 'A' } },
  { id: 'b', kind: 'role', does: { es: 'B', en: 'B' } }
];
const say = { es: 'x', en: 'x' };

test('the case rows run specify roles, my approval, build roles and the close, in order', () => {
  assert.deepEqual(caseRows(loop).map((row) => row.id), [
    'analyst', 'spec-writer', 'gherkin-writer', 'approval',
    'core', 'acceptance', 'ui', 'cleaner', 'architect', 'hardener', 'qa', 'done'
  ]);
  assert.deepEqual(caseRows(loop).map((row) => row.kind), ['role', 'role', 'role', 'approval', ...Array(7).fill('role'), 'done']);
  for (const row of caseRows(loop)) assert.ok(row.does.es && row.does.en, row.id);
});

test('each frame carries every row state, and the narration falls back to what the row does', () => {
  const frames = caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'a', state: 'pass', say }, { row: 'b', state: 'working' }, { row: 'b', state: 'pass' }]);
  assert.deepEqual(frames[0], { row: 'a', states: { a: 'working', b: 'pending' }, say: rows[0].does });
  assert.deepEqual(frames[1].states, { a: 'pass', b: 'pending' });
  assert.equal(frames[1].say, say);
  assert.deepEqual(frames.at(-1).states, { a: 'pass', b: 'pass' });
});

test('nothing moves on without a green gate', () => {
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'b', state: 'working' }]), /b starts before a passed/);
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'a', state: 'fail' }, { row: 'b', state: 'working' }]), /b starts before a passed/);
});

test('a gate only passes work it has just checked, and a passed row stays passed', () => {
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'pass' }]), /a passes without work/);
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'a', state: 'fail' }, { row: 'a', state: 'pass' }]), /a passes without work/);
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'a', state: 'pass' }, { row: 'a', state: 'working' }]), /a already passed/);
});

test('a stronger model takes over only after the second failure', () => {
  const fail = [{ row: 'a', state: 'working' }, { row: 'a', state: 'fail' }];
  assert.throws(() => caseFrames(rows, [...fail, { row: 'a', state: 'escalate' }]), /a escalates after 1 failure/);
  const twice = [...fail, { row: 'a', state: 'working' }, { row: 'a', state: 'fail' }, { row: 'a', state: 'escalate' }, { row: 'a', state: 'pass' }];
  assert.equal(caseFrames(rows, [...twice, { row: 'b', state: 'working' }, { row: 'b', state: 'pass' }]).at(-1).states.a, 'pass');
});

test('the case ends with every row green', () => {
  assert.throws(() => caseFrames(rows, [{ row: 'a', state: 'working' }, { row: 'a', state: 'pass' }]), /ends with b pending/);
});

test('the typical case shows each way the system corrects itself and ends all green', () => {
  const frames = caseFrames(caseRows(loop), loop.case);
  const reached = (row, state) => frames.some((frame) => frame.row === row && frame.states[row] === state);
  for (const row of ['analyst', 'approval', 'ui', 'qa']) assert.ok(reached(row, 'ask'), `${row} needs me`);
  for (const row of ['gherkin-writer', 'core', 'acceptance', 'cleaner', 'architect', 'hardener', 'qa']) assert.ok(reached(row, 'fail'), `${row} fails its gate`);
  assert.ok(reached('hardener', 'escalate'), 'hardener escalates');
  assert.ok(Object.values(frames.at(-1).states).every((state) => state === 'pass'));
  for (const frame of frames) assert.ok(frame.say.es && frame.say.en);
});
