// The rules of the copy centre's queue (R51), with the values of the spec's tables and not the module's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DESK, OPENING, QUEUES, attend, callAgain, callNext, passTo, roomOf, take, ticketName } from '../../src/core/queue.mjs';

// The room after what the visitor does, in the words of the scenarios: "take F, add L, call 3 times, let 2 min pass".
function roomAfter(acts) {
  let now = 0;
  const ACTS = [
    [/^take (\w)(?: (\d+) times)?$/, (room, [, queue, times = 1]) => repeated(times, room, (one) => take(one, queue, now))],
    [/^call(?: (\d+) times)?$/, (room, [, times = 1]) => repeated(times, room, (one) => callNext(one, now))],
    [/^repeat$/, (room) => callAgain(room, now)],
    [/^(?:add|drop) (\w)$/, (room, [, queue]) => attend(room, queue)],
    [/^let ([\d.]+) (min|s) pass$/, (room, [, time, unit]) => { now += unit === 's' ? time / 60 : Number(time); return passTo(room, now); }],
    [/^set the clock back (\d+) min$/, (room, [, minutes]) => { now -= minutes; return passTo(room, now); }]
  ];
  const repeated = (times, room, act) => Array.from({ length: Number(times) }).reduce(act, room);
  return acts.split(', ').filter(Boolean).reduce((room, said) => {
    const [pattern, act] = ACTS.find(([words]) => words.test(said)) ?? assert.fail(`No act reads "${said}"`);
    return act(room, said.match(pattern));
  }, OPENING);
}
const after = (acts) => roomOf(roomAfter(acts));
const names = (tickets) => tickets.map(({ name }) => name).join(', ');
const called = ({ monitor }) => monitor.previous.map(({ name, desk }) => `${name} at ${desk}`).join(', ');
const minutes = ({ waiting }) => waiting.map((ticket) => `${ticket.name} ${ticket.minutes}`).join(', ');
const ON_ARRIVAL = 'F12 9, L37 8, P13 6, F13 5, R03 3, L38 2';

test('R51 (S10, S11): the room on arrival: six queues, desk 3 with P and F, who waits and since when, the five calls and the last number of each queue', () => {
  assert.deepEqual(QUEUES, ['L', 'P', 'F', 'E', 'A', 'R']);
  assert.equal(DESK, 3);
  const sheet = after('');
  assert.deepEqual(sheet.attends, ['P', 'F']);
  assert.equal(minutes(sheet), ON_ARRIVAL);
  assert.equal(called(sheet), 'F11 at 2, L36 at 1, P12 at 3, E02 at 1, A03 at 2');
  // How long ago each was called, and what it had waited until then.
  assert.deepEqual(sheet.monitor.previous.map(({ at, calledAt }) => [-calledAt, calledAt - at]), [[1, 9], [3, 7], [5, 6], [7, 5], [8, 3]]);
  assert.deepEqual([sheet.monitor.current.name, sheet.monitor.current.desk, sheet.monitor.average], ['F11', 2, 6]);
  assert.deepEqual([sheet.printed.name, sheet.printed.at], ['L38', -2]);
  assert.deepEqual([sheet.next.name, sheet.next.minutes, sheet.line, sheet.more, sheet.mine], ['F12', 9, 'next', 0, undefined]);
  assert.ok(sheet.waiting.every(({ mine }) => !mine), 'nobody who waits is the visitor');
});

test('R51 (S12): a ticket is its queue\'s letter and its last number plus one, each queue numbering its own, and it is the visitor\'s', () => {
  for (const [acts, ticket] of [
    ['take L', 'L39'], ['take P', 'P14'], ['take F', 'F14'], ['take E', 'E03'], ['take A', 'A04'], ['take R', 'R04'],
    ['take F, take L', 'L39'], ['take F, take L, take F', 'F15'], ['call 3 times, take F', 'F14'], ['take F, call 4 times, take F', 'F15']
  ]) {
    const { mine, printed } = after(acts);
    assert.deepEqual([mine.name, printed.name], [ticket, ticket], acts);
  }
});

test('R51 (S12): a number has two digits at least; after F99 comes F100, and it never goes back to 1', () => {
  assert.deepEqual([1, 9, 10, 99, 100, 101].map((number) => ticketName({ queue: 'F', number })), ['F01', 'F09', 'F10', 'F99', 'F100', 'F101']);
  for (const [acts, ticket, number] of [
    ['take A 6 times', 'A09', 9], ['take A 7 times', 'A10', 10], ['take F 86 times', 'F99', 99], ['take F 87 times', 'F100', 100],
    ['take F 88 times', 'F101', 101], ['take L 62 times', 'L100', 100]
  ]) {
    const { printed } = after(acts);
    assert.deepEqual([printed.name, printed.number], [ticket, number], acts);
  }
});

test('R51 (S16): the people before the visitor are those of their queue who still wait, an earlier ticket of theirs included; a call of another queue brings them no nearer', () => {
  for (const [acts, ticket, ahead] of [
    ['take L', 'L39', 2], ['take P', 'P14', 1], ['take F', 'F14', 2], ['take E', 'E03', 0], ['take R', 'R04', 1],
    ['take F, take F', 'F15', 3], ['take A 3 times', 'A06', 2], ['take F, take L, take F', 'F15', 3], ['take F 87 times', 'F100', 88],
    ['take F, call', 'F14', 1], ['take F, call 2 times', 'F14', 1], ['take F, call 3 times', 'F14', 0], ['take L, call', 'L39', 2],
    ['take F, take F, call 4 times', 'F15', 0], ['take F, call 4 times, take F', 'F15', 0]
  ]) {
    const { mine } = after(acts);
    assert.deepEqual([mine.name, mine.called, mine.ahead], [ticket, false, ahead], acts);
  }
  for (const [acts, ticket] of [['take F, call 4 times', 'F14'], ['take F, call 4 times, repeat', 'F14'], ['take E, add E, drop P, drop F, call', 'E03'], ['take F, call 4 times, take E, add E, call, repeat', 'E03']]) {
    const { mine } = after(acts);
    assert.deepEqual([mine.name, mine.called, mine.desk], [ticket, true, 3], acts);
  }
});

test('R51 (S13): the desk calls, of the queues it takes, whoever arrived first, at desk 3, and they wait no more', () => {
  for (const [acts, ticket] of [
    ['call', 'F12'], ['call 2 times', 'P13'], ['call 3 times', 'F13'], ['drop F, call', 'P13'], ['drop P, call 2 times', 'F13'],
    ['add L, call 2 times', 'L37'], ['drop P, drop F, add L, add R, call 2 times', 'R03'], ['add L, add R, call 5 times', 'R03'],
    ['take P, take F, call 4 times', 'P14'], ['take F, take P, call 4 times', 'F14'], ['call, add L, call', 'L37'], ['call, repeat, call', 'P13']
  ]) {
    const { monitor: { current }, waiting } = after(acts);
    assert.deepEqual([current.name, current.desk], [ticket, 3], acts);
    assert.ok(waiting.every(({ name }) => name !== ticket), acts);
  }
  assert.equal(names(after('call').waiting), 'L37, P13, F13, R03, L38');
});

test('R51 (S21): the desk starts and stops taking a queue, always in the kiosk\'s order, and the rows it does not take are told', () => {
  for (const [acts, queues] of [
    ['add L', 'L,P,F'], ['drop P', 'F'], ['add R, add E', 'P,F,E,R'], ['drop F, drop P', ''], ['add A, drop P', 'F,A'],
    ['add L, drop L', 'P,F'], ['add R, add A, add E, add L', 'L,P,F,E,A,R']
  ]) assert.equal(after(acts).attends.join(), queues, acts);
  const dimmed = (acts) => names(after(acts).waiting.filter(({ served }) => !served));
  assert.deepEqual(['add L', 'drop P', 'add L, add R'].map(dimmed), ['R03', 'L37, P13, R03, L38', '']);
});

test('R51 (S13, S19): a repeat passes the desk\'s last call to the first place, once and not twice, with its wait up to the new call', () => {
  for (const [acts, previous, average] of [
    ['repeat', 'P12 at 3, F11 at 2, L36 at 1, E02 at 1, A03 at 2', 7],
    ['repeat, repeat', 'P12 at 3, F11 at 2, L36 at 1, E02 at 1, A03 at 2', 7],
    ['call, repeat', 'F12 at 3, F11 at 2, L36 at 1, P12 at 3, E02 at 1', 7],
    ['let 4 min pass, repeat', 'P12 at 3, F11 at 2, L36 at 1, E02 at 1, A03 at 2', 8],
    ['call, let 3 min pass, repeat', 'F12 at 3, F11 at 2, L36 at 1, P12 at 3, E02 at 1', 8]
  ]) {
    const sheet = after(acts);
    assert.deepEqual([called(sheet), sheet.monitor.average], [previous, average], acts);
  }
  const [again] = after('repeat').monitor.previous;
  assert.equal(again.calledAt - again.at, 11, "P12's 6 minutes become 11");
});

test('R51 (S19): the monitor shows the last five calls, the latest first and large, and what those five waited on average, to the nearest minute', () => {
  for (const [acts, previous, average] of [
    ['call', 'F12 at 3, F11 at 2, L36 at 1, P12 at 3, E02 at 1', 7],
    ['call 2 times', 'P13 at 3, F12 at 3, F11 at 2, L36 at 1, P12 at 3', 7],
    ['add L, add R, call 6 times', 'L38 at 3, R03 at 3, F13 at 3, P13 at 3, L37 at 3', 5],
    ['take E, add E, drop P, drop F, call', 'E03 at 3, F11 at 2, L36 at 1, P12 at 3, E02 at 1', 5],
    ['let 10 min pass', 'F11 at 2, L36 at 1, P12 at 3, E02 at 1, A03 at 2', 6],
    ['let 10 min pass, call', 'F12 at 3, F11 at 2, L36 at 1, P12 at 3, E02 at 1', 9]
  ]) {
    const sheet = after(acts);
    assert.deepEqual([called(sheet), sheet.monitor.average], [previous, average], acts);
    assert.deepEqual(sheet.monitor.current, sheet.monitor.previous[0], acts);
  }
});

test('R51 (S22): the line of who is next: how long they have waited, or that they have just arrived, or that the queues of the desk have nobody, or that nobody waits in any', () => {
  for (const [acts, line, next, waited] of [
    ['call', 'next', 'P13', 6], ['drop P, drop F, add L', 'next', 'L37', 8],
    ['take E, drop P, drop F, add E', 'justNow', 'E03', 0], ['take E, drop P, drop F, add E, let 59 s pass', 'justNow', 'E03', 0],
    ['take E, drop P, drop F, add E, let 1 min pass', 'next', 'E03', 1],
    ['call 3 times', 'nobody'], ['drop P, drop F', 'nobody'], ['drop P, drop F, add E', 'nobody'], ['add L, add R, call 6 times, take A', 'nobody'],
    ['add L, add R, call 6 times', 'empty'], ['add L, add R, add E, add A, call 6 times', 'empty']
  ]) {
    const sheet = after(acts);
    assert.deepEqual([sheet.line, sheet.next?.name, sheet.next?.minutes], [line, next, waited], acts);
  }
  // Who is next may be one of those the list does not show.
  const hidden = after('take E, take L 2 times, add E, drop P, drop F');
  assert.ok(!names(hidden.waiting).includes('E03'));
  assert.deepEqual([hidden.line, hidden.next.name, hidden.next.minutes], ['justNow', 'E03', 0]);
});

test('R51 (S13, S22): with nobody to call, a call changes nothing', () => {
  for (const acts of ['call 3 times', 'drop P, drop F', 'add L, add R, call 6 times']) assert.deepEqual(after(`${acts}, call`), after(acts), acts);
});

test('R51 (S12, S15): everybody who waits can be called, and with no ticket of the visitor\'s the paper is L38\'s to the end', () => {
  for (const acts of ['call', 'add L, add R, call 5 times', 'add L, add R, call 6 times', 'add L, add R, call 6 times, repeat', 'let 10 min pass, call']) {
    const { printed, mine } = after(acts);
    assert.deepEqual([printed.name, printed.queue, printed.number, printed.at, mine], ['L38', 'L', 38, -2, undefined], acts);
  }
  const { monitor, waiting, more } = after('add L, add R, call 6 times');
  assert.deepEqual([monitor.current.name, waiting, more], ['L38', [], 0]);
});

test('R51 (S15): the paper keeps the moment its ticket was taken, whatever happens after', () => {
  for (const [acts, ticket, at] of [
    ['let 4 min pass, take E, let 10 min pass', 'E03', 4], ['take F, let 3 min pass, take L', 'L39', 3], ['let 45 s pass, take F', 'F14', 0.75],
    ['let 2 min pass, take F, let 2 min pass, call 4 times, repeat', 'F14', 2]
  ]) {
    const { printed } = after(acts);
    assert.deepEqual([printed.name, printed.at], [ticket, at], acts);
  }
});

test('R51 (S23): the list shows seven at most, the visitor\'s latest ticket always among them while it waits, and counts the rest', () => {
  for (const [acts, tickets, mine, more] of [
    ['call', 'L37, P13, F13, R03, L38', '', 0],
    ['take F', 'F12, L37, P13, F13, R03, L38, F14', 'F14', 0],
    ['take F, take L', 'F12, L37, P13, F13, R03, L38, L39', 'L39', 1],
    ['take L, take F, take E', 'F12, L37, P13, F13, R03, L38, E03', 'E03', 2],
    ['take F, take L, call', 'L37, P13, F13, R03, L38, F14, L39', 'L39', 0],
    ['take F, take L, take R, call', 'L37, P13, F13, R03, L38, F14, R04', 'R04', 1],
    ['take L, take R, take E, add E, drop P, drop F, call', 'F12, L37, P13, F13, R03, L38, L39', '', 1],
    ['take F, call 4 times', 'L37, R03, L38', '', 0],
    ['take F 87 times', 'F12, L37, P13, F13, R03, L38, F100', 'F100', 86]
  ]) {
    const sheet = after(acts);
    assert.deepEqual([names(sheet.waiting), names(sheet.waiting.filter((ticket) => ticket.mine)), sheet.more], [tickets, mine, more], acts);
  }
});

test('R51 (S14): a wait is the whole minutes gone by since the ticket arrived', () => {
  for (const [acts, waits] of [
    ['let 59 s pass', ON_ARRIVAL],
    ['let 60 s pass', 'F12 10, L37 9, P13 7, F13 6, R03 4, L38 3'],
    ['let 25 min pass', 'F12 34, L37 33, P13 31, F13 30, R03 28, L38 27'],
    ['let 3 min pass, take E, let 2 min pass', 'F12 14, L37 13, P13 11, F13 10, R03 8, L38 7, E03 2'],
    ['call, let 1 min pass', 'L37 9, P13 7, F13 6, R03 4, L38 3']
  ]) assert.equal(minutes(after(acts)), waits, acts);
});

test('R51 (S14): a minute is whole at its last millisecond, at whatever second the ticket was taken', () => {
  const waited = (taken, now) => roomOf(passTo(take(OPENING, 'E', taken / 60000), now / 60000)).waiting.at(-1).minutes;
  for (let second = 0; second < 600; second += 1) {
    for (const whole of [1, 2, 7, 34]) {
      const taken = second * 1000;
      assert.deepEqual([waited(taken, taken + whole * 60000 - 1), waited(taken, taken + whole * 60000)], [whole - 1, whole], `taken at second ${second}`);
    }
  }
});

test('R51 (S14): a clock set back takes no minute off a wait and makes none negative, neither in the list, nor in a new ticket, nor in the average', () => {
  for (const [acts, waits] of [
    ['set the clock back 60 min', ON_ARRIVAL],
    ['let 5 min pass, set the clock back 60 min', 'F12 14, L37 13, P13 11, F13 10, R03 8, L38 7'],
    ['set the clock back 60 min, take E', `${ON_ARRIVAL}, E03 0`],
    ['let 5 min pass, set the clock back 60 min, take E', 'F12 14, L37 13, P13 11, F13 10, R03 8, L38 7, E03 0'],
    ['let 5 min pass, set the clock back 60 min, drop P', 'F12 14, L37 13, P13 11, F13 10, R03 8, L38 7']
  ]) assert.equal(minutes(after(acts)), waits, acts);
  assert.equal(after('set the clock back 60 min, call').monitor.average, after('call').monitor.average);
  assert.equal(after('let 4 min pass, set the clock back 60 min, repeat').monitor.average, after('let 4 min pass, repeat').monitor.average);
});

test('R51 (S29): an act gives a new room and leaves the one it was given as it was, so the page can open again as on arrival', () => {
  const arrival = structuredClone(OPENING);
  const before = after('');
  roomAfter('take F, take L, add L, add R, call 8 times, repeat, let 3 min pass, drop P');
  assert.deepEqual(OPENING, arrival);
  assert.deepEqual(after(''), before);
});
