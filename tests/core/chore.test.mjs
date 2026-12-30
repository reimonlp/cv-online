import test from 'node:test';
import assert from 'node:assert/strict';
import { FRESH, choreTexts, hourOf, nextChore, returnDate } from '../../src/core/chore.mjs';
import { projectPage } from '../../src/core/pages.mjs';

// The rules of the row of Tareas Hogar's page (R50): its steps, the day it comes back and the hour of the history.

const STEPS = projectPage('tareas-hogar').chore.steps.length;
const after = (...actions) => actions.reduce((state, action) => nextChore(state, action, STEPS), FRESH);
const open = (step) => ({ step, done: undefined });
const [FIRST, SECOND, THIRD] = [[], ['done'], ['done', 'done']];

test('R50 (S8, S9): the row arrives open at the first of three steps, "done" moves to the next one, and on the third completes the chore whole', () => {
  assert.equal(STEPS, 3);
  assert.deepEqual(FRESH, open(0));
  assert.deepEqual(after('done'), open(1));
  assert.deepEqual(after('done', 'done'), open(2));
  assert.deepEqual(after('done', 'done', 'done'), { step: 2, done: 'whole' });
});

test('R50 (S9): "previous" goes back one step, and never under the first', () => {
  assert.deepEqual(after(...THIRD, 'previous'), open(1));
  assert.deepEqual(after(...THIRD, 'previous', 'previous'), open(0));
  assert.deepEqual(after('previous'), open(0));
  assert.deepEqual(after('previous', 'done'), open(1), 'going back from the first step is not remembered');
});

test('R50 (S9): at any step the box completes the chore whole and the minimum completes it as one, and undoing opens it at that step', () => {
  for (const [step, path] of [FIRST, SECOND, THIRD].entries()) {
    for (const [action, done] of [['complete', 'whole'], ['minimum', 'minimum']]) {
      assert.deepEqual(after(...path, action), { step, done }, `${action} at step ${step + 1}`);
      assert.deepEqual(after(...path, action, 'undo'), open(step), `undoing ${action} at step ${step + 1}`);
    }
  }
  assert.deepEqual(after(...THIRD, 'done', 'undo'), open(2), 'the third step, completed with "done", is the one that comes back');
});

test('R50 (S9): a completed row answers only to undo, and an open one has nothing to undo', () => {
  for (const [completion, done] of [['complete', 'whole'], ['minimum', 'minimum']]) {
    for (const action of ['done', 'previous', 'complete', 'minimum']) assert.deepEqual(after(...SECOND, completion, action), { step: 1, done }, `${action} after ${completion}`);
  }
  assert.deepEqual(after(...SECOND, 'undo'), open(1));
});

test('R50 (S9): completed again after undoing, the row is what the last completion made it', () => {
  assert.deepEqual(after('complete', 'undo', 'minimum'), { step: 0, done: 'minimum' });
  assert.deepEqual(after('minimum', 'undo', 'complete'), { step: 0, done: 'whole' });
});

// A completion as its place's clock reads it. The process goes back to its own time zone, also when the check fails.
function completedAt(zone, now, check) {
  const before = process.env.TZ;
  process.env.TZ = zone;
  try {
    const date = new Date(now);
    const there = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' }).format(date);
    assert.equal(there, now.replace('T', ' '), `the clock is that of ${zone}`);
    check(date);
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}

const HERE = 'America/Argentina/Buenos_Aires';

test('R50 (S11): the chore comes back seven days later, with the month and the year only when they are not those of the completion, and no commas', () => {
  for (const [zone, now, es, en] of [
    [HERE, '2026-11-10T14:05', 'martes 17', 'Tuesday 17'],
    [HERE, '2026-10-26T09:00', 'lunes 2 de noviembre', 'Monday 2 November'],
    [HERE, '2026-12-30T23:50', 'miércoles 6 de enero de 2027', 'Wednesday 6 January 2027'],
    [HERE, '2026-12-25T21:15', 'viernes 1 de enero de 2027', 'Friday 1 January 2027'],
    ['Europe/Madrid', '2026-11-23T00:00', 'lunes 30', 'Monday 30'],
    // The day there is not yet the day in UTC.
    ['Asia/Tokyo', '2026-11-24T08:00', 'martes 1 de diciembre', 'Tuesday 1 December'],
    ['Asia/Tokyo', '2026-12-24T07:30', 'jueves 31', 'Thursday 31'],
    // Another year than the one these tests run in: what counts is the completion, not today.
    [HERE, '2031-05-05T10:00', 'lunes 12', 'Monday 12'],
    // A leap day in between.
    [HERE, '2028-02-23T10:00', 'miércoles 1 de marzo', 'Wednesday 1 March']
  ]) {
    completedAt(zone, now, (date) => assert.deepEqual([returnDate(date, 'es'), returnDate(date, 'en')], [es, en], `${now} in ${zone}`));
  }
});

test('R50 (S11): the seven days are of the calendar and not 168 hours, so a change of clocks between the two moves nothing', () => {
  for (const [zone, now, es, en] of [
    // An hour less in between: 168 hours later it is already the next day.
    ['America/New_York', '2027-03-08T23:30', 'lunes 15', 'Monday 15'],
    ['Europe/Madrid', '2027-03-22T23:30', 'lunes 29', 'Monday 29'],
    // An hour more in between: 168 hours later it is still the day before.
    ['America/New_York', '2026-10-26T00:15', 'lunes 2 de noviembre', 'Monday 2 November'],
    ['Europe/Madrid', '2026-10-19T00:30', 'lunes 26', 'Monday 26'],
    // The clocks change at midnight, so the day it comes back has no 00:00.
    ['America/Santiago', '2026-08-30T08:00', 'domingo 6 de septiembre', 'Sunday 6 September']
  ]) {
    completedAt(zone, now, (date) => assert.deepEqual([returnDate(date, 'es'), returnDate(date, 'en')], [es, en], `${now} in ${zone}`));
  }
});

test('R50 (S8, S11): the hour of a completion is in 24 hours with two figures each, midnight being 00:00, on the clock of the place', () => {
  for (const [now, hour] of [['2026-11-10T14:05', '14:05'], ['2026-11-23T00:00', '00:00'], ['2026-11-23T00:07', '00:07'], ['2026-11-23T09:30', '09:30'], ['2026-11-23T12:00', '12:00'], ['2026-11-23T23:59', '23:59']]) {
    for (const zone of [HERE, 'Asia/Tokyo']) completedAt(zone, now, (date) => assert.equal(hourOf(date), hour, `${now} in ${zone}`));
  }
});

test('R50 (S11): asking for the day or the hour does not change the date it is given', () => {
  const date = new Date(2026, 11, 30, 23, 50);
  returnDate(date, 'es');
  hourOf(date);
  assert.equal(date.getTime(), new Date(2026, 11, 30, 23, 50).getTime());
});

test('R50 (S8, S11): an open row says its step and why it is alone, and a completed one the day it comes back, why it is quiet and its entry in the history', () => {
  const { chore } = projectPage('tareas-hogar');
  const at = new Date(2026, 10, 10, 14, 5);
  assert.deepEqual(choreTexts(chore, FRESH, 'es'), { step: 'Primer paso: Separar la ropa blanca', back: '', reason: chore.reasons.steps[0].es, entry: '' });
  assert.deepEqual(choreTexts(chore, open(2), 'en'), { step: 'Step: Hang the clothes', back: '', reason: chore.reasons.steps[2].en, entry: '' });
  assert.deepEqual(choreTexts(chore, { step: 1, done: 'whole' }, 'es', at), { step: '', back: 'Vuelve el martes 17 · en 7 días', reason: chore.reasons.whole.es, entry: '14:05' });
  assert.deepEqual(choreTexts(chore, { step: 0, done: 'minimum' }, 'en', at), { step: '', back: 'Back on Tuesday 17 · in 7 days', reason: chore.reasons.minimum.en, entry: '14:05 Minimum' });
});
