// The queue of the CED copy centre, as the system runs it (R51): each queue numbers its own tickets, a desk calls whoever
// arrived first among the queues it attends, and the room's monitor reads the calls. Pure rules with no clock: `now` and every
// `at` are minutes counted from the visitor's arrival. Nothing is stored.

// The letters of the six queues, in the kiosk's order.
export const QUEUES = ['L', 'P', 'F', 'E', 'A', 'R'];
// The desk the visitor works at.
export const DESK = 3;

// A ticket's name: the letter of its queue and its number, in two digits at least.
export const ticketName = ({ queue, number }) => `${queue}${String(number).padStart(2, '0')}`;

const waiting = (queue, number, at) => ({ queue, number, at });
const called = (queue, number, at, calledAt, desk) => ({ queue, number, at, calledAt, desk });

// The room as the visitor finds it: who waits, by arrival, and the calls, the latest first.
export const OPENING = {
  waiting: [waiting('F', 12, -9), waiting('L', 37, -8), waiting('P', 13, -6), waiting('F', 13, -5), waiting('R', 3, -3), waiting('L', 38, -2)],
  called: [called('F', 11, -10, -1, 2), called('L', 36, -10, -3, 1), called('P', 12, -11, -5, DESK), called('E', 2, -12, -7, 1), called('A', 3, -11, -8, 2)],
  last: { L: 38, P: 13, F: 13, E: 2, A: 3, R: 3 },
  attends: ['P', 'F']
};

// A new ticket of a queue: the number after its last one. It is the visitor's.
export function take(room, queue, now) {
  const ticket = waiting(queue, room.last[queue] + 1, now);
  return { ...room, waiting: [...room.waiting, ticket], last: { ...room.last, [queue]: ticket.number }, mine: ticketName(ticket) };
}

// The desk starts or stops attending a queue, its queues kept in the kiosk's order.
export const attend = (room, queue) => ({
  ...room,
  attends: QUEUES.filter((letter) => (letter === queue) !== room.attends.includes(letter))
});

// Whoever the desk calls next: the first to arrive among its queues; undefined when none of them has anyone.
const nextOf = ({ waiting: tickets, attends }) => tickets.find(({ queue }) => attends.includes(queue));

export function callNext(room, now) {
  const next = nextOf(room);
  if (!next) return room;
  return { ...room, waiting: room.waiting.filter((ticket) => ticket !== next), called: [{ ...next, calledAt: now, desk: DESK }, ...room.called] };
}

// The desk's last call again, on the monitor as if it were new.
export function callAgain(room, now) {
  const again = room.called.find(({ desk }) => desk === DESK);
  return { ...room, called: [{ ...again, calledAt: now }, ...room.called.filter((ticket) => ticket !== again)] };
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

// Everything the page says of the room at a moment (R51).
export function roomOf(room, now) {
  const mine = mineOf(room);
  const next = nextOf(room);
  return {
    mine,
    // The paper in the printer: the visitor's, or that of the last person who took one.
    printed: mine ?? named(room.waiting.at(-1)),
    monitor: monitorOf(room),
    next: next && named(next),
    attends: room.attends,
    waiting: room.waiting.map((ticket) => ({
      ...named(ticket),
      minutes: Math.max(0, Math.floor(now - ticket.at)),
      served: room.attends.includes(ticket.queue),
      mine: ticketName(ticket) === mine?.name
    }))
  };
}
