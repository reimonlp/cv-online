// The queue of the CED copy centre, as the system runs it (R51): each queue numbers its own tickets, a desk calls whoever
// arrived first among the queues it attends, and the room's monitor reads the calls. Pure rules with no clock: `now` and every
// `at` are minutes counted from the visitor's arrival, and who says them is ui/room. Nothing is stored.

// The letters of the six queues, in the kiosk's order.
export const QUEUES = ['L', 'P', 'F', 'E', 'A', 'R'];
// The desk the visitor works at.
export const DESK = 3;

// A ticket's name: the letter of its queue and its number, in two digits at least; after F99 comes F100.
export const ticketName = ({ queue, number }) => `${queue}${String(number).padStart(2, '0')}`;

const waiting = (queue, number, at) => ({ queue, number, at });
const called = (queue, number, at, calledAt, desk) => ({ queue, number, at, calledAt, desk });

const LAST_ISSUED = waiting('L', 38, -2);

// The room as the visitor finds it: the latest moment it has seen, who waits, by arrival, and the calls, the latest first. The
// last number of each queue and the ticket on the paper are facts of their own, whoever has been called since.
export const OPENING = {
  now: 0,
  waiting: [waiting('F', 12, -9), waiting('L', 37, -8), waiting('P', 13, -6), waiting('F', 13, -5), waiting('R', 3, -3), LAST_ISSUED],
  called: [called('F', 11, -10, -1, 2), called('L', 36, -10, -3, 1), called('P', 12, -11, -5, DESK), called('E', 2, -12, -7, 1), called('A', 3, -11, -8, 2)],
  last: { L: 38, P: 13, F: 13, E: 2, A: 3, R: 3 },
  printed: LAST_ISSUED,
  attends: ['P', 'F']
};

// Time goes by in the room, and never back: a clock set back leaves it at the latest moment it had seen.
export const passTo = (room, now) => ({ ...room, now: Math.max(room.now, now) });

// A new ticket of a queue: the number after its last one. It is the visitor's, and the one on the paper.
export function take(before, queue, now) {
  const room = passTo(before, now);
  const ticket = waiting(queue, room.last[queue] + 1, room.now);
  return { ...room, waiting: [...room.waiting, ticket], last: { ...room.last, [queue]: ticket.number }, printed: ticket, mine: ticketName(ticket) };
}

// The desk starts or stops attending a queue, its queues kept in the kiosk's order.
export const attend = (room, queue) => ({
  ...room,
  attends: QUEUES.filter((letter) => (letter === queue) !== room.attends.includes(letter))
});

// Whoever the desk calls next: the first to arrive among its queues; undefined when none of them has anyone.
const nextOf = ({ waiting: tickets, attends }) => tickets.find(({ queue }) => attends.includes(queue));

// The desk calls the next one; with nobody in its queues, nothing happens.
export function callNext(before, now) {
  const next = nextOf(before);
  if (!next) return before;
  const room = passTo(before, now);
  return { ...room, waiting: room.waiting.filter((ticket) => ticket !== next), called: [{ ...next, calledAt: room.now, desk: DESK }, ...room.called] };
}

// The desk's last call again, on the monitor as if it were new: it moves to the first place, and its wait counts up to now.
export function callAgain(before, now) {
  const room = passTo(before, now);
  const again = room.called.find(({ desk }) => desk === DESK);
  return { ...room, called: [{ ...again, calledAt: room.now }, ...room.called.filter((ticket) => ticket !== again)] };
}

const named = (ticket) => ({ ...ticket, name: ticketName(ticket) });
const PREVIOUS = 5;
// What the monitor shows: the ticket called and its desk, the last five and how long those five waited on average.
function monitorOf({ called: calls }) {
  const previous = calls.slice(0, PREVIOUS);
  const average = Math.round(previous.reduce((sum, { at, calledAt }) => sum + calledAt - at, 0) / previous.length);
  return { current: named(previous[0]), previous: previous.map(named), average };
}

// Where the visitor's ticket stands: how many of its queue go before it, or the desk that called it. Undefined with no ticket.
function mineOf({ waiting: tickets, called: calls, mine }) {
  if (!mine) return undefined;
  const call = calls.find((ticket) => ticketName(ticket) === mine);
  if (call) return { ...named(call), called: true };
  const ticket = tickets.find((one) => ticketName(one) === mine);
  return { ...named(ticket), called: false, ahead: tickets.filter(({ queue }) => queue === ticket.queue).indexOf(ticket) };
}

const MILLISECONDS = 60000;
// The whole minutes between two moments. Counted in milliseconds: a fraction of a minute would leave some a hair short.
const wholeMinutes = (from, to) => Math.floor(Math.round((to - from) * MILLISECONDS) / MILLISECONDS);

// The longest list the desk shows.
const LISTED = 7;
// Who the desk's list shows: the first to arrive, the visitor's ticket in the last place when it would not be among them.
function listed({ waiting: tickets, mine }) {
  const theirs = tickets.findIndex((ticket) => ticketName(ticket) === mine);
  return theirs < LISTED ? tickets.slice(0, LISTED) : [...tickets.slice(0, LISTED - 1), tickets[theirs]];
}

// What the desk says of who is next, by the name of its text in the page's `room.counter`.
function lineOf(next, { waiting: tickets }) {
  if (next) return next.minutes ? 'next' : 'justNow';
  return tickets.length ? 'nobody' : 'empty';
}

// Everything the page says of the room at the moment it is in (R51). `waiting` is the desk's list, seven at most, and `more`
// those it does not show: `next` may be one of them, so it says its own minutes.
export function roomOf(room) {
  const waited = (ticket) => ({ ...named(ticket), minutes: wholeMinutes(ticket.at, room.now) });
  const first = nextOf(room);
  const next = first && waited(first);
  const rows = listed(room);
  return {
    mine: mineOf(room),
    printed: named(room.printed),
    monitor: monitorOf(room),
    next,
    line: lineOf(next, room),
    attends: [...room.attends],
    waiting: rows.map((ticket) => ({ ...waited(ticket), served: room.attends.includes(ticket.queue), mine: ticketName(ticket) === room.mine })),
    more: room.waiting.length - rows.length
  };
}
