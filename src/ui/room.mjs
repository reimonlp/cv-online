// The copy centre of Turnero's page (R51): the visitor takes a ticket at the kiosk of the photo and calls it from a desk, and
// what the page says of the room is worked out again (core/queue). Nothing is stored, and nothing leaves the browser.
import { attend, callAgain, callNext, OPENING, roomOf, take } from '../core/queue.mjs';
import { calledSaid, onPageShow, ROOM_PARTS, takenSaid } from './project.mjs';

const MINUTE = 60000;
// The room and when the visitor arrived, kept when the page is drawn again in the other language.
let room = OPENING;
let arrived;

// The date and time as the printer writes them: a short date and the time to the second.
const stamp = (time, language) => `${time.toLocaleDateString(language === 'es' ? 'es' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replaceAll(' ', '\u00a0')} ${time.toLocaleTimeString('en-GB', { hour12: false })}`;

export function enableRoom(document, page, language) {
  const kiosk = document.querySelector('.tn-queues');
  if (!kiosk) return;
  arrived ??= Date.now();
  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const each = (name, act) => document.querySelectorAll(`[data-${name}]`).forEach((button) => act(button, button.dataset[name]));
  const now = () => (Date.now() - arrived) / MINUTE;

  // Redraws the named parts; the one that has news arrives moving.
  const draw = (parts, moving) => {
    const sheet = roomOf(room, now());
    for (const part of parts) {
      const after = ROOM_PARTS[part](document, page, sheet, language, stamp(new Date(arrived + sheet.printed.at * MINUTE), language));
      if (part === moving) after.classList.add('is-new');
      document.querySelector(`[data-part="${part}"]`).replaceWith(after);
    }
    each('attend', (button, letter) => button.setAttribute('aria-pressed', String(sheet.attends.includes(letter))));
    find('call').disabled = !sheet.next;
    return sheet;
  };
  const everything = Object.keys(ROOM_PARTS);
  const say = (text) => { find('announced').textContent = text; };

  each('queue', (button, letter) => {
    button.disabled = false;
    button.addEventListener('click', () => {
      room = take(room, letter, now());
      each('queue', (other) => other.classList.toggle('is-taken', other === button));
      say(takenSaid(page, draw(everything, 'ticket'), language));
    });
  });
  each('attend', (button, letter) => {
    button.disabled = false;
    button.addEventListener('click', () => {
      room = attend(room, letter);
      draw(['waiting']);
    });
  });
  const onCall = (role, act) => {
    find(role).disabled = false;
    find(role).addEventListener('click', () => {
      room = act(room, now());
      say(calledSaid(page, draw(['turn', 'monitor', 'status', 'waiting'], 'monitor'), language));
    });
  };
  onCall('call', callNext);
  onCall('again', callAgain);

  // Nothing of the room outlives the visit: Back brings the whole page as it was found.
  onPageShow(document, ({ persisted }) => {
    if (!persisted) return;
    room = OPENING;
    arrived = Date.now();
    each('queue', (button) => button.classList.remove('is-taken'));
    draw(everything);
    say('');
  });
  draw(everything);
}
