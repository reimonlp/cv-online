// The copy centre of Turnero's page (R51): the visitor takes a ticket at the kiosk of the photo and calls it from a desk, and
// what the page says of the room is worked out again (core/queue). Nothing is stored, and nothing leaves the browser.
import { attend, callAgain, callNext, OPENING, passTo, roomOf, take } from '../core/queue.mjs';
import { calledSaid, onPageShow, ROOM_PARTS, takenSaid } from './project.mjs';

const MINUTE = 60000;
const EVERY_PART = Object.keys(ROOM_PARTS);
// The figures that time changes: who is next, and the minutes of the list.
const FIGURES = '.tn-next, td:last-child';
// The room, when the visitor arrived and the queue they touched last, kept when the page is drawn again in the other language.
let room = OPENING;
let arrived;
let touched;

// The date and time as the printer writes them: a short date and the time to the second.
const stamp = (time, language) => `${time.toLocaleDateString(language === 'es' ? 'es' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replaceAll(' ', '\u00a0')} ${time.toLocaleTimeString('en-GB', { hour12: false })}`;

// Writes only what differs: a text that stays is not touched.
const write = (node, text) => {
  if (node.textContent !== text) node.textContent = text;
};

export function enableRoom(document, page, language) {
  if (!document.querySelector('.tn-queues')) return;
  const view = document.defaultView;
  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const standing = (part) => document.querySelector(`[data-part="${part}"]`);
  const drawn = (part) => ROOM_PARTS[part](document, page, roomOf(room), language);
  const each = (name, act) => document.querySelectorAll(`[data-${name}]`).forEach((button) => act(button, button.dataset[name]));
  const now = () => (Date.now() - arrived) / MINUTE;

  const writeDate = () => {
    write(find('printed-at'), stamp(new Date(arrived + roomOf(room).printed.at * MINUTE), language));
  };
  // Draws the named parts again, and sets every button as the room has it.
  const draw = (parts) => {
    for (const part of parts) standing(part).replaceWith(drawn(part));
    const { attends, next } = roomOf(room);
    writeDate();
    each('queue', (button, letter) => button.classList.toggle('is-taken', letter === touched));
    each('attend', (button, letter) => button.setAttribute('aria-pressed', String(attends.includes(letter))));
    // Not `disabled`, which would take the focus from whoever has just called the last one.
    find('call').setAttribute('aria-disabled', String(!next));
  };
  // The same words twice would be told once: the second time they end in a space, which is not read.
  const say = (text) => {
    const region = find('announced');
    region.textContent = region.textContent === text ? `${text}\u00a0` : text;
  };

  // Brings the minutes up to date, each written where it stands: nothing is drawn again, and the focus stays.
  let timer;
  const keepTime = () => {
    room = passTo(room, now());
    const fresh = drawn('waiting').querySelectorAll(FIGURES);
    standing('waiting').querySelectorAll(FIGURES).forEach((figure, index) => write(figure, fresh[index].textContent));
    clearTimeout(timer);
    timer = setTimeout(keepTime, MINUTE - ((Date.now() - arrived) % MINUTE));
  };

  // A ticket that comes out below the screen brings the page down just enough to read it and what is said beside it.
  const showTicket = () => {
    const foot = Math.max(...['.tn-number', '.tn-turn'].map((piece) => document.querySelector(piece).getBoundingClientRect().bottom));
    const below = Math.ceil(foot - view.innerHeight);
    if (below > 0) view.scrollBy({ top: below, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  each('queue', (button, letter) => button.addEventListener('click', () => {
    room = take(room, letter, now());
    touched = letter;
    draw(['ticket', 'turn', 'status', 'waiting', 'path']);
    // Measured before it moves: the paper starts coming out from above its place.
    showTicket();
    standing('ticket').classList.add('is-new');
    say(takenSaid(page, roomOf(room), language));
  }));
  each('attend', (button, letter) => button.addEventListener('click', () => {
    room = attend(room, letter);
    draw(['waiting']);
  }));
  const onCall = (role, act) => find(role).addEventListener('click', () => {
    const before = room;
    room = act(room, now());
    if (room === before) return;
    draw(['turn', 'monitor', 'status', 'waiting']);
    standing('monitor').classList.add('is-new');
    say(calledSaid(page, roomOf(room), language));
  });
  onCall('call', callNext);
  onCall('again', callAgain);

  // Nothing of the room outlives the visit: Back brings the whole page as it was left.
  onPageShow(document, ({ persisted }) => {
    if (!persisted) return;
    room = OPENING;
    arrived = Date.now();
    touched = undefined;
    draw(EVERY_PART);
    say('');
    keepTime();
  });
  document.addEventListener('visibilitychange', keepTime);
  document.addEventListener('project:change', () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', keepTime);
  }, { once: true });

  // The page arrives with the room as found: only its date is missing. In the other language, the room is the one it was.
  if (arrived === undefined) {
    arrived = Date.now();
    writeDate();
  } else {
    room = passTo(room, now());
    draw(EVERY_PART);
  }
  keepTime();
  for (const button of document.querySelectorAll('main button')) button.disabled = false;
}
