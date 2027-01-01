// The steps of the Turnero del CED project page (R51): a page that does what its system does, a kiosk that gives a ticket, a desk
// that calls it and a monitor that shows it. Its pieces are found by what they are and hold, and what the room holds after the
// visitor's acts is worked out by oracle.ts from the spec, never read from the page's own code: a sentence is checked against
// the page and against that room. The photo's own steps are photo.ts's; what this page says in the same words as the other pages
// that answer the visitor is own-page.ts's; the steps every project page shares are project.ts's.
import { existsSync } from 'node:fs';
import { normalize } from 'node:path';
import { pageStrings } from '../../src/core/pages.mjs';
import {
  HOME_ZONE, KIOSK_AREAS, KIOSK_PHOTO, TURN_COLOURS, TURN_GOLD, TURN_LATER_TEXTS, TURN_PARTS, TURN_QUEUES, TURN_TYPEFACE_FILE,
  coloursIn, columnsOf, hexOf, splitSpaces, turnArrival, turnAverage, turnCall, turnClock, turnDate, turnFilled, turnList, turnNext,
  turnPrevious, turnQueue, turnRepeat, turnRow, turnStanding, turnTake, turnToggle, type TurnRoom
} from '../oracle';
import { boxIn, pixels } from './layout';
import {
  after, all, announcedSinceBack, code, fail, holding, inTree, lastAct, liveOf, measures, nth, one, ownPageSteps, pageKit,
  perform, ringOf, same, seen, sheetValue, shown, text, textPieces, words, type Helpers, type Language, type Scroll, type StepDefinition, type World
} from './own-page';
import { spokenText } from './pieces';
import { typesetting } from './typeset';

const ID = 'turnero';
const kit = pageKit(ID, 'Turnero');
const { P, open, data, main, part, hero } = kit;
type Data = Record<string, any>;
const own = () => data() as unknown as Data;
const say = (w: World, pair: Record<Language, string>) => pair[code(w)];
const MINUTE = 60000;
const TICKET = /^[LPFEAR]\d{2,}$/;
const DATE = /^\d{1,2} \w{3} \d{4} \d\d:\d\d:\d\d$/;
const escaped = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- The hero, its kiosk and its printer ----------

const kiosk = (w: World) => open(w).getElementById('totem') ?? fail('The page has no #totem');
const queueButtons = (w: World) => {
  const found = all(kiosk(w), 'button') as HTMLButtonElement[];
  return found.length === 6 ? found : fail(`The kiosk has ${found.length} buttons`);
};
const queueButton = (w: World, letter: string) => queueButtons(w)[TURN_QUEUES.findIndex((queue) => queue.letter === letter)] ?? fail(`"${letter}" is no queue of the kiosk`);
const photoOf = (w: World) => one(kiosk(w), 'img') as HTMLImageElement;
const askOf = (w: World) => {
  const pitch = one(hero(w), '.pitch');
  return all(hero(w), 'p').find((node) => after(pitch, node) && !kiosk(w).contains(node)) ?? fail('The hero has no line after the pitch');
};
const textHoldersIn = (root: Element) => [root, ...all(root, '*')].filter((node) => Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')));
const shownHolders = (w: World, root: Element) => textHoldersIn(root).filter((node) => shown(w, node));
const pieces = (w: World, root: Element) => textPieces(root, (holder) => shown(w, holder));

// The paper that comes out of the printer: the smallest box that holds its logo line and its number.
const paperLogo = (w: World) => shownHolders(w, hero(w)).find((node) => !node.closest('h1') && text(node) === say(w, own().ticket.logo)) ?? fail('The hero shows no logo line of a paper');
const paperNumber = (w: World) => {
  const found = shownHolders(w, hero(w)).filter((node) => TICKET.test(text(node)));
  return found.length === 1 ? found[0] : fail(`The hero shows ${found.length} ticket numbers`);
};
const paperOf = (w: World) => holding([paperLogo(w), paperNumber(w)]);
// The place kept for the date and time: what stands between the logo line and the number.
const datePlace = (w: World) => {
  const [logo, number] = [paperLogo(w), paperNumber(w)];
  const found = all(paperOf(w), '*').filter((node) => !node.children.length && node.tagName !== 'BR' && after(logo, node) && after(node, number));
  return found.length === 1 ? found[0] : fail(`The paper has ${found.length} places for a date`);
};
// What the page says beside the paper: what the hero shows after it, out of the kiosk's photo.
const besideHolders = (w: World) => {
  const paper = paperOf(w);
  return shownHolders(w, hero(w)).filter((node) => after(paper, node));
};
const beside = (w: World) => besideHolders(w).flatMap((node) => Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => words(child.textContent ?? ''))).filter(Boolean);

// ---------- The room ----------

const roomOf = (w: World) => part(w, '#sala');
const deskOf = (w: World) => {
  const found = all(roomOf(w), '[role="group"]').filter((node) => node.querySelector('button'));
  return found.length === 1 ? found[0] : fail(`The room has ${found.length} desks`);
};
const monitorOf = (w: World) => {
  const found = all(roomOf(w), '[role="group"]').filter((node) => !node.querySelector('button') && node !== deskOf(w));
  return found.length === 1 ? found[0] : fail(`The room has ${found.length} monitors`);
};
// The visitor's own paper in the room: what it shows between the monitor and the desk.
const visitorPaper = (w: World) => {
  const [monitor, desk] = [monitorOf(w), deskOf(w)];
  const found = shownHolders(w, roomOf(w)).filter((node) => after(monitor, node) && after(node, desk));
  return found.length ? holding(found) : fail('Nothing stands between the monitor and the desk');
};
const deskQueues = (w: World) => {
  const found = all(deskOf(w), 'button[aria-pressed]') as HTMLButtonElement[];
  return found.length === 6 ? found : fail(`The desk has ${found.length} queues`);
};
const deskQueue = (w: World, letter: string) => deskQueues(w)[TURN_QUEUES.findIndex((queue) => queue.letter === letter)] ?? fail(`"${letter}" is no queue of the desk`);
const deskActions = (w: World) => {
  const found = all(deskOf(w), 'button:not([aria-pressed])') as HTMLButtonElement[];
  return found.length === 2 ? found : fail(`The desk has ${found.length} buttons besides its queues`);
};
const callButton = (w: World) => deskActions(w)[0];
const repeatButton = (w: World) => deskActions(w)[1];
const allButtons = (w: World) => [...queueButtons(w), ...deskQueues(w), ...deskActions(w)];
const unavailable = (button: HTMLButtonElement) => button.disabled || button.getAttribute('aria-disabled') === 'true';
const listOf = (w: World) => {
  const found = all(deskOf(w), 'table').filter((node) => shown(w, node));
  return found.length > 1 ? fail(`The desk has ${found.length} lists`) : found[0];
};
const rowsOf = (w: World) => {
  const table = listOf(w);
  return table ? all(table, 'tbody tr').filter((node) => shown(w, node)) : [];
};
const rowText = (w: World, row: Element) => pieces(w, row).join(' ');
// What the desk says of who waits, after its buttons.
const waitingSaid = (w: World) => textPieces(deskOf(w), (holder) => shown(w, holder) && after(repeatButton(w), holder) && !holder.closest('button'));
const underList = (w: World) => {
  const table = listOf(w) ?? fail('The desk has no list');
  return textPieces(deskOf(w), (holder) => shown(w, holder) && after(table, holder));
};
const nextLine = (w: World) => waitingSaid(w)[0] ?? fail('The desk says nothing of who waits');
const monitorPieces = (w: World) => pieces(w, monitorOf(w));
const pieceAfter = (found: string[], label: string) => {
  const at = found.indexOf(label);
  return at >= 0 && at + 1 < found.length ? found[at + 1] : fail(`The monitor shows nothing under "${label}": ${found.join(' | ')}`);
};
const holderReading = (w: World, root: Element, spoken: string) => shownHolders(w, root).find((node) => words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('')) === spoken)
  ?? fail(`Nothing reads "${spoken}"`);
const monitorTicket = (w: World) => holderReading(w, monitorOf(w), pieceAfter(monitorPieces(w), say(w, own().room.monitor.ticket)));
const previousOnMonitor = (w: World) => {
  const list = one(monitorOf(w), 'ol');
  return all(list, 'li').map((item) => {
    const read = pieces(w, item).join(' ') || text(item);
    const ticket = /[LPFEAR]\d{2,}/.exec(read)?.[0] ?? fail(`"${read}" names no ticket`);
    const desk = /\d+/.exec(read.replace(ticket, ''))?.[0] ?? fail(`"${read}" names no desk`);
    return `${ticket} at ${desk}`;
  });
};

// ---------- The printer's way and the settings ----------

const printer = (w: World) => part(w, '#impresora');
const stopsOf = (w: World) => {
  const found = all(one(printer(w), 'ol'), ':scope > li');
  return found.length === 4 ? found : fail(`The way has ${found.length} stops`);
};
const stopRead = (w: World, at: number) => {
  const found = pieces(w, stopsOf(w)[at]);
  if (found.length < 3) fail(`Stop ${at + 1} reads only "${found.join(' ')}"`);
  return { name: found[0], handed: found.slice(1, -1), line: found[found.length - 1] };
};
const leadOf = (w: World) => {
  const heading = one(printer(w), 'h2');
  return all(printer(w), 'p').find((node) => after(heading, node)) ?? fail('The printer has no lead');
};
const settings = (w: World) => part(w, '#configuracion');

// ---------- The visit: its clock and the room the spec gives it ----------

interface Session {
  room: TurnRoom;
  /** When the visitor arrived, by their clock. */
  arrival: number;
  /** When the ticket on the paper was taken, by their clock then. */
  printedAt: number;
  /** What the acts wrote in a live region: each sentence once for each act. */
  said: { said: string; politeness: string }[];
  announcedLast: string[];
  /** What the last act set moving. */
  moved: { node: Element; name: string; timing: string }[] | null;
  /** Where the last step of acts left the window, and what it asked for to get there. */
  top: number;
  asked: unknown[];
  /** The control the last act was done on, and what may have moved the window during it. */
  control?: Element;
  scrolls: Scroll[];
  /** The pieces of the room above the list before the first act. */
  asArrived?: string;
}
const sessions = new WeakMap<Document, Session>();
// With no script run nothing reads the visitor's clock: any time is the arrival's.
const STILL = { zone: HOME_ZONE, now: 0 };
const clockOf = (w: World) => w.clock ?? (w.scriptsOff || w.moduleHeld ? STILL : fail('The page has no clock'));
function session(w: World) {
  open(w);
  let found = sessions.get(w.document);
  if (!found) {
    const arrival = clockOf(w).now;
    found = { room: turnArrival(), arrival, printedAt: arrival - 2 * MINUTE, said: [], announcedLast: [], moved: null, top: 0, asked: [], scrolls: [] };
    sessions.set(w.document, found);
  }
  return found;
}
// The room at the visitor's clock's time.
const room = (w: World) => {
  const found = session(w);
  turnClock(found.room, clockOf(w).now - found.arrival);
  return found.room;
};
// A sentence states what the spec gives, and the page shows it.
const agrees = (stated: string, worked: string, what: string) => { if (stated !== worked) fail(`The spec's room gives ${what} as "${worked}", not "${stated}"`); };

// ---------- What is announced, and what moves ----------

// What the writes from `from` on put in a live region that was not there before: the same sentence written over itself is not told again.
const announcedBy = (w: World, from: number) => w.writes().slice(from).flatMap((record) => {
  const live = liveOf(record.target.nodeType === 3 ? record.target.parentElement : (record.target as Element));
  if (!live || !inTree(w, live.region)) return [];
  const read = (nodes: NodeList) => Array.from(nodes, (node) => node.textContent ?? '').join('');
  const [before, now] = record.type === 'childList' ? [read(record.removedNodes), read(record.addedNodes)] : [record.oldValue ?? '', record.target.textContent ?? ''];
  return words(now) && now !== before ? [{ said: words(now), politeness: live.politeness }] : [];
});

const animationOf = (w: World, node: Element) => {
  const shorthand = sheetValue(w, node, 'animation') ?? '';
  const name = sheetValue(w, node, 'animation-name') ?? splitSpaces(shorthand).find((item) => /^[a-z][\w-]*$/i.test(item) && w.cssSource.includes(`@keyframes ${item}`));
  if (!name || name === 'none') return undefined;
  if (!new RegExp(`@keyframes\\s+${name}\\s*\\{`).test(w.cssSource)) fail(`No frames are named "${name}"`);
  const duration = sheetValue(w, node, 'animation-duration') ?? splitSpaces(shorthand).find((item) => /^\d*\.?\d+m?s$/.test(item));
  if (!duration || !parseFloat(duration)) return undefined;
  return { name, timing: `${shorthand} ${sheetValue(w, node, 'animation-timing-function') ?? ''}` };
};
const animated = (w: World) => all(open(w), 'main *').flatMap((node) => {
  const found = animationOf(w, node);
  return found ? [{ node, ...found }] : [];
});
// What moves: after an act, what it set moving; on arrival, whatever is animated.
const moves = (w: World) => {
  const found = session(w).moved ?? animated(w);
  const paper = paperOf(w);
  const ticket = monitorTicket(w);
  return [...new Set(found.map(({ node, timing }) => {
    if (node === paper) return /steps\(\s*\d+/.test(timing) ? 'the paper, line by line' : 'the paper, all at once';
    if (node === ticket) return 'the tile of the ticket called';
    return `${node.tagName.toLowerCase()}.${node.className}`;
  }))];
};

// ---------- What the visitor does ----------

// The timers a page sets for what follows an act at once, run without moving its clock.
const soon = (w: World) => {
  const at = w.timers.now;
  for (let count = 0; count < 50 && w.timers.queue.some((timer) => timer.at <= at + 1000); count += 1) w.withTimers(() => w.runTimer());
  w.timers.now = at;
};
// Time goes by: each timer runs when it falls due, with the visitor's clock at that moment.
function pass(w: World, long: number) {
  const target = w.timers.now + long;
  const advance = (to: number) => {
    w.clock = { zone: clockOf(w).zone, now: clockOf(w).now + (to - w.timers.now) };
    w.timers.now = to;
  };
  if (w.document.visibilityState !== 'hidden') {
    for (let count = 0; ; count += 1) {
      const due = w.timers.queue.filter((timer) => timer.at <= target).sort((a, b) => a.at - b.at || a.id - b.id)[0];
      if (!due) break;
      if (count > 50000) fail('The page never stops setting timers');
      advance(Math.max(due.at, w.timers.now));
      w.withTimers(() => w.runTimer());
    }
  }
  advance(target);
}
// A tab in the background runs nothing; back in view, what the page does then it does at once, and its timers count again.
function tab(w: World, state: 'hidden' | 'visible') {
  if ((w.document.visibilityState === 'hidden') === (state === 'hidden')) fail(`The tab is ${state} already`);
  Object.defineProperty(w.document, 'visibilityState', { configurable: true, get: () => state });
  Object.defineProperty(w.document, 'hidden', { configurable: true, get: () => state === 'hidden' });
  if (state === 'visible') for (const timer of w.timers.queue) timer.at = Math.max(timer.at, w.timers.now + timer.delay);
  perform(w, () => w.document.dispatchEvent(new w.dom.window.Event('visibilitychange', { bubbles: true })), soon);
  session(w).scrolls = lastAct(w).scrolls;
}

// Where a scroll the page asks for leaves the window, from where it was.
const scrolledTo = (w: World, scroll: Scroll, top: number) => {
  const height = w.media.height;
  const [first, second] = scroll.args as [unknown, number?];
  if (scroll.kind === 'window') {
    const given = typeof first === 'object' && first ? (first as ScrollToOptions).top : second;
    if (given === undefined) return top;
    return scroll.name === 'scrollBy' ? top + given : given;
  }
  const node = scroll.on!;
  const box = node.getBoundingClientRect();
  const margin = (side: 'top' | 'bottom') => pixels(w, splitSpaces(sheetValue(w, node, `scroll-margin-${side}`) ?? sheetValue(w, node, 'scroll-margin') ?? '0px')[0], height);
  // A focus moves the window only for what is not in view.
  const block = scroll.kind === 'focus' ? 'nearest' : first === false ? 'end' : typeof first === 'object' && first ? (first as ScrollIntoViewOptions).block ?? 'start' : 'start';
  if (block === 'start') return box.top - margin('top');
  if (block === 'end') return box.bottom + margin('bottom') - height;
  if (block === 'center') return (box.top + box.bottom) / 2 - height / 2;
  if (box.bottom - top > height) return box.bottom + margin('bottom') - height;
  return box.top - top < 0 ? box.top - margin('top') : top;
};

// One act on a control of the page, as a visitor does it: the focus goes to it, then it is activated.
function press(w: World, control: HTMLElement) {
  if (!shown(w, control)) fail(`"${text(control) || control.getAttribute('aria-label')}" is not shown`);
  control.focus({ preventScroll: true });
  const visit = session(w);
  visit.control = control;
  perform(w, () => control.click(), soon);
  visit.scrolls = lastAct(w).scrolls;
}

type Act = (w: World) => void;
const ACT = /^(?:take ([LPFEAR])(?: (\d+) times)?|(call)(?: (\d+) times)?|(repeat)|(add|drop) ([LPFEAR])|let (\d+) (min|s) pass|set the clock back (\d+) min|(hide|show) the tab|(change the language))(?:, |$)/;
const actsOf = (found: RegExpExecArray): Act[] => {
  const [, letter, takes, call, calls, repeat, toggle, queue, long, unit, back, seenTab, translate] = found;
  const times = (count: string | undefined, act: Act) => Array.from({ length: Number(count ?? 1) }, () => act);
  if (letter) return times(takes, (w) => {
    const button = queueButton(w, letter);
    if (unavailable(button)) fail(`Queue ${letter} of the kiosk is off`);
    turnTake(room(w), letter);
    session(w).printedAt = clockOf(w).now;
    press(w, button);
  });
  if (call) return times(calls, (w) => {
    const button = callButton(w);
    if (unavailable(button)) fail('The call button is off');
    if (!turnCall(room(w))) fail('The spec\'s room has nobody to call');
    press(w, button);
  });
  if (repeat) return [(w) => {
    const button = repeatButton(w);
    if (unavailable(button)) fail('The repeat button is off');
    turnRepeat(room(w));
    press(w, button);
  }];
  if (toggle) return [(w) => {
    const button = deskQueue(w, queue);
    const pressed = button.getAttribute('aria-pressed') === 'true';
    if (pressed === (toggle === 'add')) fail(`The desk ${pressed ? 'already takes' : 'does not take'} ${queue}`);
    turnToggle(room(w), queue);
    press(w, button);
  }];
  if (long) return [(w) => pass(w, Number(long) * (unit === 'min' ? MINUTE : 1000))];
  if (back) return [(w) => { w.clock = { zone: clockOf(w).zone, now: clockOf(w).now - Number(back) * MINUTE }; }];
  if (seenTab) return [(w) => tab(w, seenTab === 'hide' ? 'hidden' : 'visible')];
  return translate ? [(w) => press(w, one(open(w), '[data-role="language-toggle"]') as HTMLElement)] : [];
};

// What the room shows above its list: everything up to the line of who is next, its words and inline marks aside.
const aboveList = (w: World) => {
  const line = shownHolders(w, deskOf(w)).find((node) => after(repeatButton(w), node) && !node.closest('button')) ?? fail('The desk says nothing of who waits');
  return all(roomOf(w), '*').filter((node) => (node === line || (after(node, line) && !node.contains(line))) && !node.matches('br, em, strong, b, small, mark, span, a'))
    .map((node) => `${node.tagName}${shown(w, node) ? '' : ' hidden'}`).join(', ');
};

function acts(w: World, list: string) {
  const visit = session(w);
  visit.asArrived ??= aboveList(w);
  visit.top = 0;
  visit.asked = [];
  let rest = list;
  do {
    const found = ACT.exec(rest) ?? fail(`Unknown act "${rest}"`);
    rest = rest.slice(found[0].length);
    for (const act of actsOf(found)) {
      const { window } = w.dom;
      room(w);
      const moving = new Map(animated(w).map((item) => [item.node, item.name]));
      const restyled = new window.MutationObserver(() => {});
      restyled.observe(w.document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
      const animate = window.Element.prototype.animate;
      const called: Element[] = [];
      window.Element.prototype.animate = function moved(this: Element) {
        called.push(this);
        return { cancel() {}, finish() {}, finished: Promise.resolve(), addEventListener() {} } as unknown as Animation;
      };
      const from = w.writes().length;
      visit.scrolls = [];
      visit.control = undefined;
      try {
        act(w);
      } finally {
        window.Element.prototype.animate = animate;
      }
      const changed = new Set(restyled.takeRecords().map((record) => record.target as Element));
      restyled.disconnect();
      visit.moved = [...animated(w).filter((item) => moving.get(item.node) !== item.name || changed.has(item.node)), ...called.map((node) => ({ node, name: 'animate()', timing: '' }))];
      const written = announcedBy(w, from);
      const once = written.filter((item, at) => written.findIndex((other) => other.said === item.said) === at);
      visit.said.push(...once);
      visit.announcedLast = once.map((item) => item.said);
      for (const scroll of visit.scrolls) {
        // The control the visitor is on stays in view: focusing it again moves nothing.
        if (scroll.kind === 'focus' && scroll.on === visit.control) continue;
        const top = scrolledTo(w, scroll, visit.top);
        if (top !== visit.top) visit.asked.push(scroll.args[0]);
        visit.top = top;
      }
    }
  } while (rest);
}

// ---------- Where the printer stands on the screen ----------

// jsdom lays nothing out: the number and what is said beside it are given the boxes a sentence names, at the foot of the screen,
// what comes before them is above and what comes after them far below.
const PLACES: Record<string, { number: [number, number]; words: [number, number] }> = {
  'whole in view': { number: [-300, -230], words: [-220, -150] },
  'below the screen': { number: [100, 170], words: [180, 260] },
  'with its number cut by the foot of the screen': { number: [-40, 30], words: [-120, -60] },
  'with the words beside it cut by the foot of the screen': { number: [-140, -70], words: [-40, 40] }
};
const placed = new WeakMap<Document, string>();
function placePrinter(w: World, where: string) {
  const at = PLACES[where] ?? fail(`Unknown place "${where}"`);
  placed.set(w.document, where);
  const { window } = w.dom;
  Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => w.media.height });
  Object.defineProperty(w.document.documentElement, 'clientHeight', { configurable: true, get: () => w.media.height });
  window.Element.prototype.getBoundingClientRect = function place(this: Element) {
    const height = w.media.height;
    const number = paperNumber(w);
    const words_ = besideHolders(w);
    const boxes: [number, number][] = [];
    if (this.contains(number) || number.contains(this)) boxes.push([height + at.number[0], height + at.number[1]]);
    if (words_.some((node) => this.contains(node) || node.contains(this))) boxes.push([height + at.words[0], height + at.words[1]]);
    if (!boxes.length) boxes.push(after(this, paperOf(w)) ? [100, 150] : [height + 2000, height + 2040]);
    const [top, bottom] = [Math.min(...boxes.map((box) => box[0])), Math.max(...boxes.map((box) => box[1]))];
    return { x: 0, y: top, top, left: 0, right: w.media.width, bottom, width: w.media.width, height: bottom - top, toJSON() { return this; } } as DOMRect;
  };
}

// ---------- The photo and its queues, worked out from the stylesheet ----------

interface Rect { left: number; top: number; width: number; height: number }
const positioned = (w: World, node: Element) => ['absolute', 'fixed'].includes(sheetValue(w, node, 'position') ?? '');
/** The box the photo shows in, the picture inside it and the box of the six queues, from the screen's left and the photo's top. */
function photoGeometry(w: World) {
  const image = photoOf(w);
  const holder = image.parentElement!;
  const box = boxIn(w, holder);
  const height = pixels(w, sheetValue(w, holder, 'height') ?? fail('The photo\'s box declares no height'), 0);
  const size = (node: Element, property: string, whole: number) => {
    const found = sheetValue(w, node, property);
    return found === undefined || found === 'auto' ? undefined : pixels(w, found, whole);
  };
  const place = (node: Element, shape?: number): Rect => {
    if (!positioned(w, node)) fail(`"${node.className}" is not placed on the photo`);
    const [left, right, width] = [size(node, 'left', box.width), size(node, 'right', box.width), size(node, 'width', box.width) ?? fail(`"${node.className}" declares no width`)];
    const tall = size(node, 'height', height) ?? (shape ? width * shape : fail(`"${node.className}" declares no height`));
    const x = left ?? box.width - width - (right ?? fail(`"${node.className}" declares neither side`));
    return { left: box.left + x, top: size(node, 'top', height) ?? fail(`"${node.className}" declares no top`), width, height: tall };
  };
  const group = holding(queueButtons(w));
  if (group.parentElement !== holder) fail('The six queues are not a box of their own on the photo');
  const picture = place(image, KIOSK_PHOTO.height / KIOSK_PHOTO.width);
  const queues = place(group);
  const scale = picture.width / KIOSK_PHOTO.width;
  // A point of the picture, in its own pixels, on the screen.
  const x = (pixel: number) => picture.left + pixel * scale;
  const y = (pixel: number) => picture.top + pixel * scale;
  return { box: { left: box.left, top: 0, width: box.width, height }, picture, queues, group, scale, x, y };
}
/** The box of each queue's button, the six sharing the group's evenly and in order. */
function queueBoxes(w: World) {
  const { group, queues } = photoGeometry(w);
  const display = sheetValue(w, group, 'display') ?? '';
  const rows = sheetValue(w, group, 'grid-template-rows') ?? '';
  const even = (/grid$/.test(display) && /^repeat\(\s*6\s*,\s*(minmax\(\s*0(px)?\s*,\s*1fr\s*\)|1fr)\s*\)$/.test(rows))
    || (/flex$/.test(display) && /^column/.test(sheetValue(w, group, 'flex-direction') ?? '') && queueButtons(w).every((node) => /^1( |$)/.test(sheetValue(w, node, 'flex') ?? '')));
  if (!even) fail(`The six queues do not share their box evenly (${display} ${rows})`);
  for (const property of ['gap', 'row-gap', 'padding']) if (!['0', '0px', undefined].includes(sheetValue(w, group, property))) fail(`The queues stand apart by ${property}`);
  for (const node of queueButtons(w)) {
    for (const property of ['order', 'grid-row', 'grid-area', 'position']) if (![undefined, 'relative', 'static'].includes(sheetValue(w, node, property))) fail(`A queue is moved by ${property}`);
    if (!['0', '0px', undefined].includes(sheetValue(w, node, 'margin'))) fail('A queue has a margin');
  }
  return queueButtons(w).map((_, at) => ({ left: queues.left, width: queues.width, top: queues.top + (at * queues.height) / 6, height: queues.height / 6 }));
}
/** The height of a button of the kiosk, which its row of the photo gives it; none for any other control. */
export function kioskRow(w: World, node: Element) {
  if (w.kind !== 'page' || !w.document.querySelector('#totem')?.contains(node) || node.tagName !== 'BUTTON') return undefined;
  const boxes = queueBoxes(w);
  return Math.min(boxes[queueButtons(w).indexOf(node as HTMLButtonElement)].height, boxes[0].width);
}

// ---------- Small readings for sentences ----------

// A queue is highlighted by what it paints with the focus away: the focus has its own look, which is no highlight.
const highlighted = (w: World) => {
  const focused = w.document.activeElement as HTMLElement | null;
  const buttons = queueButtons(w);
  const held = focused && buttons.includes(focused as HTMLButtonElement);
  if (held) focused.blur();
  const found = buttons.flatMap((button, at) => {
    const paint = ['background', 'background-color'].some((property) => coloursIn(sheetValue(w, button, property) ?? '').some((colour) => colour[3] > 0))
      || !['none', undefined].includes(sheetValue(w, button, 'box-shadow'));
    return paint ? [TURN_QUEUES[at].letter] : [];
  });
  if (held) focused.focus({ preventScroll: true });
  return found;
};
const taken = (w: World) => deskQueues(w).flatMap((button, at) => (button.getAttribute('aria-pressed') === 'true' ? [TURN_QUEUES[at].letter] : []));
const listed = (items: string[]) => items.join(', ') || 'none';
const background = (w: World, node: Element) => {
  const found = coloursIn(sheetValue(w, node, 'background') ?? sheetValue(w, node, 'background-color') ?? '').find((colour) => colour[3] > 0);
  return found ? hexOf(found) : 'none';
};
const inkOfNode = (w: World, node: Element) => hexOf(coloursIn(w.sheet.resolve(node, w.sheet.inherited(node, 'color', w.media) ?? '', w.media))[0] ?? fail(`"${text(node)}" has no colour`));
// The size of text a node is set in, in px; a share of its container's width is taken as the same share of the screen's.
const fontPx = (w: World, node: Element | null): number => {
  if (!node) return 16;
  const shorthand = sheetValue(w, node, 'font');
  const found = sheetValue(w, node, 'font-size') ?? (shorthand && splitSpaces(shorthand).map((item) => item.split('/')[0]).find((item) => /\d(px|r?em|vw|cqw|cqi)$|^(clamp|min|max|calc)\(/.test(item)));
  if (!found || found === 'inherit') return fontPx(w, node.parentElement);
  return pixels(w, found.replace(/cq[wi]\b/g, 'vw'), 0, fontPx(w, node.parentElement));
};
const isOff = (w: World) => {
  const button = callButton(w);
  const gold = background(w, button) === TURN_GOLD;
  if (unavailable(button) === gold) fail(`The call button is ${unavailable(button) ? 'unavailable and looks on' : 'available and looks off'} (${background(w, button)})`);
  return unavailable(button);
};
const visitorRead = (w: World) => pieces(w, visitorPaper(w));
const jumpTo = (w: World, root: Element, address: string, label: string) => {
  const found = all(root, `a[href="${address}"]`).filter((node) => shown(w, node));
  if (found.length !== 1) fail(`${found.length} jumps to ${address}`);
  same(seen(w, found[0]), label, 'The jump');
};
const noJump = (w: World, root: Element) => { if (all(root, 'a').some((node) => shown(w, node))) fail('There is a jump'); };
const asOnArrival = (w: World) => {
  same(paperNumber(w).textContent!, 'L38', 'The paper');
  same(listed(taken(w)), 'P, F', 'What the desk takes');
  same(text(monitorTicket(w)), 'F11', 'The monitor');
  same(listed(highlighted(w)), 'none', 'What is highlighted');
  const said = announcedSinceBack(w);
  if (said.length) fail(`The page announced "${said[0].said}"`);
};

// ---------- What the shared steps need of this page's texts (§7, R51) ----------

/** What the page writes from its data and the room: the values that fill the gaps of its texts, and the numbers and dates it makes. */
export function turneroTexts(language: Language) {
  const queues = TURN_QUEUES.flatMap((queue) => [queue.full[language], queue.short[language]]);
  const gaps: Record<string, string> = { ticket: '[LPFEAR]\\d{2,}', desk: '\\d', ahead: '\\d+', minutes: '\\d+', count: '\\d+', queue: `(?:${queues.map(escaped).join('|')})` };
  const shape = (wanted: string) => wanted.split(/\{(\w+)\}/).map((piece, at) => (at % 2 ? gaps[piece] ?? fail(`The text "${wanted}" has an unknown gap`) : escaped(piece))).join('');
  const clean = (value: string) => words(value.replaceAll('`', ''));
  const templates = (pageStrings(data()) as Record<Language, string>[]).map((pair) => clean(pair[language])).filter((value) => value.includes('{'));
  const made = [TICKET, /^\d+ \+ 1$/, /^\d$/, DATE, new RegExp(`^${escaped(own().made.chips.map((chip: Record<Language, string>) => chip[language]).join(' · '))}$`)];
  const shapes = templates.map((wanted) => new RegExp(`^${shape(wanted)}$`));
  return {
    matches: (spoken: string) => [...made, ...shapes].some((pattern) => pattern.test(spoken)),
    holds: (read: string, wanted: string) => wanted.includes('{') && new RegExp(shape(wanted)).test(read)
  };
}
/** How the page as it arrives holds a text of its data; null for the twelve only a later moment shows. */
export const turneroArriving = (wanted: string, language: Language) => (TURN_LATER_TEXTS[language].includes(wanted) ? null : turnFilled(wanted, language));
/** The moments of the room that show the twelve texts the arrival does not, `look` reading the page at each, and the arrival again. */
export function turneroMoments(w: World, look: () => void) {
  const again = () => w.openPage(ID, w.dom.window.location.href, 'reload');
  for (const list of ['take F', 'take E', 'take P', 'take F, take L', 'take E, add E, drop P, drop F, call', 'drop P, drop F', 'take E, drop P, drop F, add E', 'add L, add R, call 6 times']) {
    again();
    acts(w, list);
    look();
  }
  again();
}

export function turneroSteps(h: Helpers): StepDefinition[] {
  const typeset = typesetting(h);
  const { textHolders } = typeset;
  const { inPlace, inkColour } = measures(h);
  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });

  const CONTROLS: Record<string, (w: World) => Element[]> = {
    'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
    'first queue of the kiosk': (w) => [queueButtons(w)[0]],
    'jump to the kiosk': (w) => all(roomOf(w), 'a[href="#totem"]'),
    'first queue of the desk': (w) => [deskQueues(w)[0]],
    'call button': (w) => [callButton(w)],
    'repeat button': (w) => [repeatButton(w)],
    'address button of the contact': (w) => all(part(w, '#contacto'), 'a[href^="mailto:"]'),
    'way back of the contact': (w) => all(part(w, '#contacto'), 'a[href="../#turnero"]')
  };
  const controlNamed = (w: World, name: string) => {
    const found = (CONTROLS[name] ?? fail(`Unknown control "${name}"`))(w);
    return (found.length === 1 ? found[0] : fail(`The page has ${found.length} of the ${name}`)) as HTMLElement;
  };
  const tabName = (w: World, node: Element) => {
    if (node.matches('[data-role="language-toggle"]')) return 'the language toggle';
    if (node.closest('.topbar')) return 'the back link';
    if (kiosk(w).contains(node) && node.tagName === 'BUTTON') return 'the six queues of the kiosk';
    if (node.tagName === 'BUTTON') {
      if (node.hasAttribute('aria-pressed')) return 'the six queues of the desk';
      return node === callButton(w) ? 'the call button' : node === repeatButton(w) ? 'the repeat button' : `"${text(node)}"`;
    }
    if (node.matches('a[href^="mailto:"]')) return 'the address button';
    return node.matches('a[href="../#turnero"]') ? 'the way back' : `"${text(node)}"`;
  };

  const shared = ownPageSteps(h, kit, {
    parts: TURN_PARTS,
    groundOf: (w, name) => {
      const read: Record<string, () => Element> = {
        'top bar': () => one(open(w), '.topbar'), hero: () => hero(w), "printer's paper": () => paperOf(w), monitor: () => monitorOf(w),
        "visitor's paper": () => visitorPaper(w), 'bar of the desk': () => one(deskOf(w), 'h2, h3, h4'), printer: () => printer(w),
        settings: () => settings(w), contact: () => part(w, '#contacto')
      };
      return (read[name] ?? fail(`Unknown part "${name}"`))();
    },
    colours: TURN_COLOURS,
    pieceColours: {
      'chapter of the label': (w) => inkColour(w, one(hero(w), '.kicker .chapter')),
      'rest of the label': (w) => {
        const label = one(hero(w), '.kicker');
        const found = new Set(textHolders(label.parentElement!).filter((node) => label.contains(node) && !node.closest('.chapter')).map((node) => inkColour(w, node)));
        return found.size === 1 ? [...found][0] : fail(`The rest of the label is in ${[...found].join(' and ') || 'nothing'}`);
      },
      '"CED" of the title': (w) => inkColour(w, textHolders(one(hero(w), 'h1')).find((node) => text(node) === 'CED') ?? fail('The title has no "CED" of its own')),
      '"CED" of the monitor': (w) => inkColour(w, textHolders(monitorOf(w)).find((node) => text(node) === 'CED') ?? fail('The monitor has no "CED" of its own')),
      'ticket called on the monitor': (w) => inkOfNode(w, monitorTicket(w)),
      'number on the paper': (w) => inkOfNode(w, paperNumber(w))
    },
    typefaces: ['Overpass', 'JetBrains Mono'],
    typefaceFiles: [TURN_TYPEFACE_FILE],
    pieces: {
      'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
      label: (w) => all(hero(w), '.kicker'),
      title: (w) => all(hero(w), 'h1'),
      pitch: (w) => all(hero(w), '.pitch'),
      'line of what to do': (w) => [askOf(w)],
      'names over the kiosk': (w) => queueButtons(w).flatMap((button) => shownHolders(w, button)),
      'number on the paper': (w) => [paperNumber(w)],
      'words beside the paper': besideHolders,
      'headings of the parts': (w) => all(main(w), 'h2'),
      monitor: (w) => [monitorOf(w)],
      "visitor's paper": (w) => [visitorPaper(w)],
      'title of the desk': (w) => all(deskOf(w), 'h2, h3, h4'),
      'queues of the desk': deskQueues,
      'buttons of the desk': deskActions,
      'list of who waits': (w) => [listOf(w) ?? fail('The desk has no list')],
      // The paper stop's logo line is the printer's, in its own typeface.
      'stops of the printer': (w) => stopsOf(w).flatMap((stop) => textHolders(stop)).filter((node) => text(node) !== say(w, own().ticket.logo)),
      technologies: (w) => [textHolders(settings(w)).find((node) => text(node).includes(' · ')) ?? fail('No line names the technologies')],
      'buttons of the contact': (w) => all(part(w, '#contacto'), '.actions a'),
      'logo line of the paper': (w) => [paperLogo(w)],
      'date and time of the paper': (w) => [datePlace(w)],
      'logo line of the printer\'s way': (w) => [holderReading(w, stopsOf(w)[3], say(w, own().ticket.logo))],
      'header of the settings\' window': (w) => all(settings(w), '.browser .addr'),
      'code of the language toggle': (w) => all(open(w), '[data-role="language-toggle"] > span')
    },
    pieceCounts: { 'names over the kiosk': 6, 'headings of the parts': 4, 'queues of the desk': 6, 'buttons of the desk': 2, 'stops of the printer': 4, 'buttons of the contact': 2 },
    made: '#configuracion',
    outside: { name: 'kiosk', node: kiosk },
    later: TURN_LATER_TEXTS,
    carried: 'the twelve of a later moment',
    exceptions: (language) => {
      const ofData = (pageStrings(data()) as Record<Language, string>[]).map((pair) => words(pair[language].replaceAll('`', '')));
      for (const spoken of TURN_LATER_TEXTS[language]) if (!ofData.includes(spoken)) fail(`"${spoken}" is no text of the page data`);
      return TURN_LATER_TEXTS[language];
    },
    htmlMayRead: (found, language) => {
      const filled = language === 'es'
        ? /Tu turno es [LPFEAR]\d|Sos el próximo en|antes que vos en|Te toca: pasá|, recién llegado|y \d+ más|Turno [LPFEAR]\d+, puesto/
        : /Your ticket is [LPFEAR]\d|You are next in|ahead of you in|It's your turn|is next, just arrived|and \d+ more|Ticket [LPFEAR]\d+, desk/;
      if (filled.test(found)) fail(`The HTML reads "${found}"`);
    },
    filled: turnFilled,
    rings: CONTROLS,
    oneFile: true,
    said: (w) => session(w).said,
    captures: { count: 1, of: (w) => all(settings(w), 'img') },
    tabName,
    tabRuns: { 'the six queues of the kiosk': 6, 'the six queues of the desk': 6 },
    scriptOnly: datePlace,
    returned: (w) => sessions.delete(w.document)
  });

  const steps: StepDefinition[] = [
    // ---------- The visitor's acts ----------
    step(`I (?!activate |come back )(.+) on the ${P}`, acts),
    step(`focus is on the (first queue of the kiosk|jump to the kiosk|first queue of the desk|call button|repeat button|back link|address button of the contact|<control>) of the ${P}`, (w, name) => {
      const control = controlNamed(w, name);
      control.focus({ preventScroll: true });
      if (w.document.activeElement !== control) fail(`The ${name} does not take the focus`);
    }),
    step(`focus is still on the (.+) of the ${P}`, (w, name) => {
      if (w.document.activeElement !== controlNamed(w, name)) fail(`The focus left the ${name}`);
    }),
    step(`focus is on queue (\\S+) of the kiosk of the ${P}`, (w, letter) => {
      if (w.document.activeElement !== queueButton(w, letter)) fail(`The focus is not on queue ${letter} of the kiosk`);
    }),
    step(`focus is on the call button of the ${P}, with its ring`, (w) => {
      const button = callButton(w);
      // A browser takes the focus from a button that is disabled under it.
      if (w.document.activeElement !== button || button.disabled) fail('The focus is not on the call button');
      same(ringOf(w, button), '#7a1030', 'The ring of the call button');
    }),
    step(`pressing the call button of the ${P} changes nothing and announces nothing`, (w) => {
      const button = callButton(w);
      const before = [main(w).innerHTML, w.writes().length];
      button.focus({ preventScroll: true });
      perform(w, () => button.click(), soon);
      if (main(w).innerHTML !== before[0] || announcedBy(w, before[1] as number).length) fail('The call button does something');
    }),
    step(`the next ticket of the ${P} comes out (whole in view|below the screen|with its number cut by the foot of the screen|with the words beside it cut by the foot of the screen|<where>)`, placePrinter),
    step(`the ${P} has (not scrolled|gone down just enough to show the ticket|gone down just enough to show the ticket at once|<scrolled>)`, (w, scrolled) => {
      const { top, asked } = session(w);
      if (scrolled === 'not scrolled') { if (top !== 0) fail(`The page moved the window to ${top}`); return; }
      const atOnce = scrolled === 'gone down just enough to show the ticket at once';
      if (!atOnce && scrolled !== 'gone down just enough to show the ticket') fail(`Unknown scroll "${scrolled}"`);
      const where = placed.get(w.document) ?? fail('No place was given to the ticket');
      const needed = Math.max(PLACES[where].number[1], PLACES[where].words[1]);
      if (needed <= 0) fail('The ticket is whole in view: there is nowhere to go');
      if (top < needed || top > needed + 32) fail(`The page went ${top}px down, and ${needed}px shows the ticket`);
      if (!atOnce) return;
      for (const first of asked) {
        const behaviour = typeof first === 'object' && first ? (first as ScrollToOptions).behavior : undefined;
        if (behaviour === 'smooth' || (behaviour !== 'instant' && sheetValue(w, w.document.documentElement, 'scroll-behavior') === 'smooth')) fail('The scroll glides');
      }
    }),
    step(`the scripts of the ${P} load`, (w) => {
      if (!w.moduleHeld) fail('The scripts were not held back');
      const everyNode = () => {
        const found: Node[] = [];
        const walker = w.document.createTreeWalker(w.document.body, 5);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeType === 1 || words(node.textContent ?? '')) found.push(node);
        return found;
      };
      const before = new Set(everyNode());
      w.loadModule();
      soon(w);
      redrawn.set(w.document, () => {
        const now = everyNode();
        const date = datePlace(w);
        const gone = [...before].filter((node) => !node.isConnected);
        const added = now.filter((node) => !before.has(node) && !date.contains(node));
        if (gone.length || added.length) fail(`${gone.length} nodes were taken off the page and ${added.length} put on it: "${words((added[0] ?? gone[0]).textContent ?? '').slice(0, 40)}"`);
      });
    }),
    step(`nothing of the ${P} has been drawn again`, (w) => (redrawn.get(w.document) ?? fail('The scripts have not loaded'))()),

    // ---------- The kiosk ----------
    step(`the kiosk of the ${P} shows the photo "(.+)", which is not a button`, (w, photo) => {
      const image = photoOf(w);
      same(image.getAttribute('alt') ?? '', photo, 'The photo');
      if (!shown(w, image) || !inTree(w, image)) fail('The photo is not shown');
      const file = normalize(new URL(image.getAttribute('src')!, w.dom.window.location.href).pathname.slice(1));
      if (file !== normalize(KIOSK_PHOTO.file) || !existsSync(file)) fail(`The photo is ${file}`);
      if (image.closest('a, button, [role="button"], [role="link"], [tabindex], [onclick], [data-zoom], summary')) fail('The photo is a button');
      perform(w, () => image.click(), soon);
      if (w.document.querySelector('dialog[open], [role="dialog"]')) fail('A click on the photo opens something');
    }),
    step(`the six queues of the kiosk of the ${P} are a group named "(.+)"`, (w, name) => {
      const group = holding(queueButtons(w));
      if (group.getAttribute('role') !== 'group') fail('The queues are no group');
      const by = group.getAttribute('aria-labelledby');
      same(words(by ? by.split(/\s+/).map((id) => text(w.document.getElementById(id))).join(' ') : group.getAttribute('aria-label') ?? ''), name, 'The group\'s name');
    }),
    step(`queue (\\S+) of the kiosk of the ${P} is a native button named "(.+)"`, (w, position, name) => {
      const button = nth(queueButtons(w), position, 'queue');
      if (button.tagName !== 'BUTTON' || button.getAttribute('type') !== 'button' || button.hasAttribute('role')) fail('The queue is no native button');
      same(words(button.getAttribute('aria-label') ?? spokenText(w.sheet, button, w.media)), name, `The name of queue ${position}`);
      for (const piece of pieces(w, button)) if (!name.includes(piece)) fail(`The name does not hold "${piece}", which is seen`);
    }),
    step(`queue (\\S+) of the kiosk of the ${P} has the subtitle "(.+)" over the photo`, (w, position, subtitle) => {
      const button = nth(queueButtons(w), position, 'queue');
      same(pieces(w, button).join(' '), subtitle, `The subtitle of queue ${position}`);
      photoGeometry(w);
    }),
    step(`no queue of the kiosk of the ${P} has a subtitle`, (w) => {
      for (const button of queueButtons(w)) if (pieces(w, button).length) fail(`A queue reads "${pieces(w, button).join(' ')}" over the photo`);
    }),
    step(`the six queues of the kiosk of the ${P} lie, in order and evenly, over the six rows of its photo`, (w) => {
      const { scale, picture } = photoGeometry(w);
      queueBoxes(w).forEach((box, at) => {
        const row = turnRow(at);
        const got = { left: (box.left - picture.left) / scale, right: (box.left + box.width - picture.left) / scale, top: (box.top - picture.top) / scale, bottom: (box.top + box.height - picture.top) / scale };
        const where = `Queue ${at + 1} lies on x ${Math.round(got.left)} to ${Math.round(got.right)}, y ${Math.round(got.top)} to ${Math.round(got.bottom)}`;
        if (got.left > row.left + 4 || got.right < row.right - 4) fail(`${where}, and does not cover its name, x ${row.left} to ${row.right}`);
        if (Math.abs(got.top - row.top) > 4 || Math.abs(got.bottom - row.bottom) > 4) fail(`${where}, and its row is y ${row.top} to ${row.bottom}`);
      });
    }),
    step(`no queue of the kiosk of the ${P} is under 44 pixels tall`, (w) => {
      for (const box of queueBoxes(w)) if (box.height < 43.99 || box.width < 43.99) fail(`A queue is ${box.width.toFixed(1)} by ${box.height.toFixed(1)}px`);
    }),
    step(`the photo of the ${P} shows the icons and names of the six queues whole across`, (w) => {
      const { box, x } = photoGeometry(w);
      const area = KIOSK_AREAS['icons and names of the six queues'];
      const [from, to] = [x(area.left), x(area.right)];
      if (from < Math.max(0, box.left) - 0.5 || to > Math.min(w.media.width, box.left + box.width) + 0.5) fail(`The queues go from x ${Math.round(from)} to ${Math.round(to)} on a ${w.media.width}px screen`);
    }),
    step(`the kiosk's title on the photo of the ${P} is (in sight|out of sight|<title>)`, (w, state) => {
      const { box, x, y } = photoGeometry(w);
      const area = KIOSK_AREAS["kiosk's title"];
      const across = x(area.left) >= Math.max(0, box.left) - 0.5 && x(area.right) <= Math.min(w.media.width, box.left + box.width) + 0.5;
      const found = y(area.top) >= -0.5 && y(area.bottom) <= box.height + 0.5 && across ? 'in sight' : y(area.bottom) <= 0.5 ? 'out of sight' : 'cut';
      same(found, state, 'The kiosk\'s title');
    }),
    step(`the copy of the hero of the ${P} stands (above the kiosk|at the left, beside the kiosk|<place>)`, (w, place) => {
      const copy = kit.copyOf(w);
      const inFlow = !positioned(w, copy);
      if (!after(copy, kiosk(w))) fail('The copy does not come before the kiosk');
      if (inFlow) { inPlace(w, [copy, kiosk(w)]); same('above the kiosk', place, 'The copy stands'); return; }
      const { x } = photoGeometry(w);
      const size = (property: string) => pixels(w, sheetValue(w, copy, property) ?? fail(`The copy declares no ${property}`), w.media.width);
      const right = size('left') + size('width');
      same(right <= x(KIOSK_AREAS['icons and names of the six queues'].left) ? 'at the left, beside the kiosk' : 'over the queues', place, 'The copy stands');
    }),
    step(`the queue highlighted on the kiosk of the ${P} is (\\S+|<queue>), and no other`, (w, letter) => same(listed(highlighted(w)), letter, 'What is highlighted')),
    step(`no queue of the kiosk of the ${P} is highlighted`, (w) => same(listed(highlighted(w)), 'none', 'What is highlighted')),

    // ---------- The ticket ----------
    step(`the number on the printer's paper of the ${P} is (\\S+)`, (w, ticket) => {
      agrees(ticket, room(w).printed.name, 'the number on the paper');
      same(text(paperNumber(w)), ticket, 'The number on the paper');
      if (pieces(w, paperOf(w)).at(-1) !== ticket) fail('The paper does not end on its number');
      if (!(fontPx(w, paperNumber(w)) >= 2 * fontPx(w, paperLogo(w)))) fail('The number is not in large type');
    }),
    step(`the printer's paper of the ${P} reads, in order and only, "(.+)", "(.+)" and "(.+)"`, (w, logo, date, ticket) => {
      agrees(ticket, room(w).printed.name, 'the number on the paper');
      agrees(date, turnDate(session(w).printedAt, clockOf(w).zone, code(w)), 'the date');
      same(pieces(w, paperOf(w)).join(' | '), [logo, date, ticket].join(' | '), 'The paper');
    }),
    step(`the date and time on the printer's paper of the ${P} read "(.+)"`, (w, date) => {
      agrees(date, turnDate(session(w).printedAt, clockOf(w).zone, code(w)), 'the date');
      same(seen(w, datePlace(w)), date, 'The date and time');
    }),
    step(`the place of the date and time on the printer's paper of the ${P} is empty`, (w) => {
      const place = datePlace(w);
      if (text(place) || !shown(w, place)) fail(`The place reads "${text(place)}"`);
    }),
    step(`beside the paper the ${P} reads "([^"]+)" and "([^"]+)"`, (w, last, invite) => {
      if (room(w).mine) fail('The spec\'s room has a ticket of the visitor\'s');
      same(beside(w).join(' | '), [last, invite].join(' | '), 'Beside the paper');
    }),
    step(`beside the paper the ${P} reads "([^"]+)" and "([^"]+)", with the jump "(.+)" to #sala`, (w, yours, standing, jump) => {
      agrees(standing, turnStanding(room(w), code(w)) ?? 'no ticket', 'where the ticket stands');
      same(beside(w).join(' | '), [yours, standing, jump].join(' | '), 'Beside the paper');
      jumpTo(w, hero(w), '#sala', jump);
    }),
    step(`beside the paper the ${P} says that the ticket stands "(.+)"`, (w, standing) => {
      agrees(standing, turnStanding(room(w), code(w)) ?? 'no ticket', 'where the ticket stands');
      same(beside(w)[1] ?? 'nothing', standing, 'Where the ticket stands, beside the paper');
    }),

    // ---------- The visitor's paper and the monitor ----------
    step(`the visitor's paper of the ${P} reads "([^"]+)", with the jump "(.+)" to #totem`, (w, none, jump) => {
      if (room(w).mine) fail('The spec\'s room has a ticket of the visitor\'s');
      same(visitorRead(w).join(' | '), [none, jump].join(' | '), 'The visitor\'s paper');
      jumpTo(w, visitorPaper(w), '#totem', jump);
    }),
    step(`the visitor's paper of the ${P} reads "([^"]+)" and "([^"]+)", with no jump`, (w, ticket, standing) => {
      agrees(ticket, room(w).mine ?? 'no ticket', 'the visitor\'s ticket');
      agrees(standing, turnStanding(room(w), code(w)) ?? 'no ticket', 'where the ticket stands');
      same(visitorRead(w).join(' | '), [ticket, standing].join(' | '), 'The visitor\'s paper');
      noJump(w, visitorPaper(w));
    }),
    step(`the monitor of the ${P} is a group named "(.+)", headed "(.+)"`, (w, name, head) => {
      const monitor = monitorOf(w);
      same(monitor.getAttribute('aria-label') ?? text(w.document.getElementById(monitor.getAttribute('aria-labelledby') ?? '')), name, 'The monitor\'s name');
      const sign = all(monitor, '*').find((node) => shown(w, node) && seen(w, node) === head);
      if (!sign || !after(sign, monitorTicket(w))) fail(`The monitor is not headed "${head}"`);
    }),
    step('it shows, large, "(.+)" under "(.+)" and "(.+)" under "(.+)"', (w, desk, deskLabel, ticket, ticketLabel) => {
      agrees(`${ticket} at ${desk}`, `${room(w).calls[0].name} at ${room(w).calls[0].desk}`, 'the latest call');
      for (const [value, label] of [[desk, deskLabel], [ticket, ticketLabel]]) {
        same(pieceAfter(monitorPieces(w), label), value, `What stands under "${label}"`);
        const [big, small] = [fontPx(w, holderReading(w, monitorOf(w), value)), fontPx(w, holderReading(w, monitorOf(w), label))];
        if (!(big >= 1.5 * small)) fail(`"${value}" is set at ${big}px, under "${label}" at ${small}px`);
      }
    }),
    step('under "(.+)" it lists, in order and only, (.+)', (w, heading, calls) => {
      agrees(calls, listed(turnPrevious(room(w)).map((call) => `${call.name} at ${call.desk}`)), 'the previous tickets');
      if (!after(holderReading(w, monitorOf(w), heading), one(monitorOf(w), 'ol'))) fail(`The list is not under "${heading}"`);
      same(listed(previousOnMonitor(w)), calls, 'The previous tickets');
    }),
    step('it reads "(.+)" with "(.+)", and the notice "(.+)"', (w, label, average, notice) => {
      agrees(average, `${turnAverage(room(w))} min`, 'the average wait');
      same(pieceAfter(monitorPieces(w), label), average, `What stands beside "${label}"`);
      if (!monitorPieces(w).includes(notice)) fail(`The monitor has no notice "${notice}"`);
    }),
    step(`the words of the monitor of the ${P} are drawn in capitals, and not written in them`, (w) => {
      for (const node of shownHolders(w, monitorOf(w))) {
        const written = words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join(''));
        if (!/\p{L}{2}/u.test(written)) continue;
        if (w.sheet.inherited(node, 'text-transform', w.media) !== 'uppercase') fail(`"${written}" is not drawn in capitals`);
        if (written === written.toUpperCase() && written !== 'CED' && !TICKET.test(written)) fail(`"${written}" is written in capitals`);
      }
    }),
    step(`the monitor of the ${P} shows, large, (\\S+) at desk (\\S+)`, (w, ticket, desk) => {
      agrees(`${ticket} at ${desk}`, `${room(w).calls[0].name} at ${room(w).calls[0].desk}`, 'the latest call');
      same(text(monitorTicket(w)), ticket, 'The ticket on the monitor');
      same(pieceAfter(monitorPieces(w), say(w, own().room.monitor.desk)), desk, 'The desk on the monitor');
    }),
    step(`the monitor of the ${P} shows, large, (\\S+)`, (w, ticket) => {
      agrees(ticket, room(w).calls[0].name, 'the latest call');
      same(text(monitorTicket(w)), ticket, 'The ticket on the monitor');
    }),
    step(`the previous tickets on the monitor of the ${P} are, in order and only, (.+)`, (w, calls) => {
      agrees(calls, listed(turnPrevious(room(w)).map((call) => `${call.name} at ${call.desk}`)), 'the previous tickets');
      same(listed(previousOnMonitor(w)), calls, 'The previous tickets');
    }),
    step(`the average wait on the monitor of the ${P} reads "(.+)"`, (w, average) => {
      agrees(average, `${turnAverage(room(w))} min`, 'the average wait');
      same(pieceAfter(monitorPieces(w), say(w, own().room.monitor.average)), average, 'The average wait');
    }),
    step(`the monitor, the visitor's paper and the desk of the ${P} stand (one under the other|with the desk at the right of the other two|<place>)`, (w, place) => {
      const [monitor, paper, desk] = [monitorOf(w), visitorPaper(w), deskOf(w)];
      if (!after(monitor, paper) || !after(paper, desk)) fail('The three do not come in that order');
      const floor = holding([monitor, desk]);
      inPlace(w, [monitor, paper, desk, monitor.parentElement!]);
      const columns = /grid$/.test(sheetValue(w, floor, 'display') ?? '') ? columnsOf(sheetValue(w, floor, 'grid-template-columns') ?? '') : 1;
      if (/flex$/.test(sheetValue(w, floor, 'display') ?? '') && !/^column/.test(sheetValue(w, floor, 'flex-direction') ?? '')) fail('The floor is a row of its own kind');
      const wall = Array.from(floor.children).find((node) => node.contains(monitor))!;
      const beside_ = columns >= 2 && wall.contains(paper) && !wall.contains(desk) && Array.from(floor.children).indexOf(wall) === 0;
      same(beside_ ? 'with the desk at the right of the other two' : columns < 2 ? 'one under the other' : 'otherwise', place, 'The three stand');
    }),

    step(`no anchor of the ${P} leads to (#[a-z-]+)`, (w, target) => {
      const found = all(open(w), `a[href="${target}"]`);
      if (found.length) fail(`${found.length} anchors lead to ${target}: "${text(found[0])}"`);
    }),

    // ---------- The desk ----------
    step(`the desk of the ${P} is titled "(.+)", with its six queues under "(.+)"`, (w, title, queues) => {
      same(seen(w, one(deskOf(w), 'h2, h3, h4')), title, 'The desk\'s title');
      const heading = holderReading(w, deskOf(w), queues);
      for (const button of deskQueues(w)) if (!after(heading, button)) fail(`The queues are not under "${queues}"`);
    }),
    step(`queue (\\S+) of the desk of the ${P} shows "(.+)" and is a native button named "(.+)", (pressed|not pressed|<state>)`, (w, position, shows, name, state) => {
      const button = nth(deskQueues(w), position, 'queue');
      if (button.tagName !== 'BUTTON' || button.getAttribute('type') !== 'button' || button.hasAttribute('role')) fail('The queue is no native button');
      same(pieces(w, button).join(' '), shows, `Queue ${position} of the desk`);
      same(words(button.getAttribute('aria-label') ?? spokenText(w.sheet, button, w.media)), name, `The name of queue ${position}`);
      same(button.getAttribute('aria-pressed') === 'true' ? 'pressed' : 'not pressed', state, `Queue ${position}`);
    }),
    step(`the letter of every queue of the desk of the ${P} stands over its name`, (w) => {
      for (const button of deskQueues(w)) {
        const [letter, name] = shownHolders(w, button);
        if (!name) fail('A queue has no letter apart from its name');
        const display = sheetValue(w, button, 'display') ?? 'inline-block';
        const over = /flex$/.test(display) ? sheetValue(w, button, 'flex-direction') === 'column' || /^column\b/.test(sheetValue(w, button, 'flex-flow') ?? '')
          : /grid$/.test(display) ? columnsOf(sheetValue(w, button, 'grid-template-columns') ?? '') < 2
            : [letter, name].some((node) => sheetValue(w, node, 'display') === 'block');
        if (!over || !after(letter, name)) fail(`"${text(letter)}" stands beside "${text(name)}"`);
      }
    }),
    step(`the desk of the ${P} takes, and takes only, (.+)`, (w, queues) => {
      agrees(queues, listed(TURN_QUEUES.map((queue) => queue.letter).filter((letter) => room(w).takes.has(letter))), 'what the desk takes');
      same(listed(taken(w)), queues, 'What the desk takes');
    }),
    step(`the buttons of the desk of the ${P} read "(.+)" and "(.+)"`, (w, call, again) => {
      same(deskActions(w).map((node) => seen(w, node)).join(' | '), [call, again].join(' | '), 'The buttons of the desk');
    }),
    step(`the line of who is next on the ${P} reads "(.+)"`, (w, line) => {
      agrees(line, turnNext(room(w), code(w)).line, 'who is next');
      same(nextLine(w), line, 'The line of who is next');
    }),
    step(`all that the desk of the ${P} says of who waits is "(.+)"`, (w, line) => {
      agrees(line, turnNext(room(w), code(w)).line, 'who is next');
      same(waitingSaid(w).join(' | '), line, 'What the desk says of who waits');
    }),
    step(`the call button of the ${P} is (on|off|<state>)`, (w, state) => {
      agrees(state, turnNext(room(w), code(w)).on ? 'on' : 'off', 'the call button');
      same(isOff(w) ? 'off' : 'on', state, 'The call button');
    }),
    step(`the call button of the ${P} is told as unavailable, and described by "(.+)"`, (w, line) => {
      if (!isOff(w) || !inTree(w, callButton(w))) fail('The call button is not told as unavailable');
      const described = (callButton(w).getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map((id) => text(w.document.getElementById(id))).join(' ');
      same(words(described), line, 'The description of the call button');
    }),

    // ---------- The list ----------
    step(`the list of the ${P} is a table named "(.+)", with the columns "(.+)"`, (w, name, columns) => {
      const table = listOf(w) ?? fail('The desk has no list');
      const by = table.getAttribute('aria-labelledby');
      same(words(by ? by.split(/\s+/).map((id) => text(w.document.getElementById(id))).join(' ') : table.getAttribute('aria-label') ?? text(table.querySelector('caption'))), name, 'The name of the list');
      same(all(table, 'thead th').map((node) => text(node)).join(', '), columns, 'The columns');
    }),
    step(`the list of the ${P} reads, in order and only, "(.+)"`, (w, rows) => {
      agrees(rows, turnList(room(w)).rows.map((row) => `${row.name} ${turnQueue(row.letter).short[code(w)]} ${row.minutes} min`).join(', '), 'the list');
      same(rowsOf(w).map((row) => rowText(w, row)).join(', '), rows, 'The list');
    }),
    step(`the list of the ${P} holds, in order and only, (.+)`, (w, tickets) => {
      agrees(tickets, listed(turnList(room(w)).rows.map((row) => row.name)), 'the tickets of the list');
      same(listed(rowsOf(w).map((row) => pieces(w, row)[0])), tickets, 'The tickets of the list');
    }),
    step(`the minutes in the list of the ${P} are, in order and only, (.+)`, (w, minutes) => {
      agrees(minutes, listed(turnList(room(w)).rows.map((row) => `${row.name} ${row.minutes} min`)), 'the minutes');
      same(listed(rowsOf(w).map((row) => `${pieces(w, row)[0]} ${pieces(w, row).at(-1)}`)), minutes, 'The minutes of the list');
    }),
    step(`the ticket marked as the visitor's in the list of the ${P} is (\\S+|<mine>)`, (w, mine) => {
      agrees(mine, listed(turnList(room(w)).rows.filter((row) => row.mine).map((row) => row.name)), 'the visitor\'s row');
      same(listed(rowsOf(w).filter((row) => pieces(w, row).includes(say(w, own().room.counter.you))).map((row) => pieces(w, row)[0])), mine, 'The ticket marked');
    }),
    step(`the row of (\\S+) in the list of the ${P} reads "(.+)"`, (w, ticket, read) => {
      const row = rowsOf(w).find((item) => pieces(w, item)[0] === ticket) ?? fail(`The list has no ${ticket}`);
      same(rowText(w, row), read, `The row of ${ticket}`);
    }),
    step(`under the list the ${P} reads (nothing|"[^"]+"|<more>)`, (w, more) => {
      const count = turnList(room(w)).more;
      agrees(more, count ? `"${code(w) === 'es' ? `y ${count} más` : `and ${count} more`}"` : 'nothing', 'what is not shown');
      same(underList(w).map((item) => `"${item}"`).join(' ') || 'nothing', more, 'Under the list');
    }),
    step(`the rows dimmed in the list of the ${P} are, and are only, (.+)`, (w, dimmed) => {
      agrees(dimmed, listed(turnList(room(w)).rows.filter((row) => row.dimmed).map((row) => row.name)), 'the dimmed rows');
      const plain = inkOfNode(w, listOf(w) ?? fail('The desk has no list'));
      const faded = (row: Element) => all(row, 'th, td').every((cell) => inkOfNode(w, cell) !== plain || Number(sheetValue(w, row, 'opacity') ?? 1) < 1);
      same(listed(rowsOf(w).filter(faded).map((row) => pieces(w, row)[0])), dimmed, 'The dimmed rows');
    }),
    step(`nothing has been added to the room of the ${P} above its list or taken from it`, (w) => {
      same(aboveList(w), session(w).asArrived ?? fail('Nothing was done'), 'The pieces of the room above the list');
    }),

    // ---------- The printer's way and the settings ----------
    step(`the way of the ${P} is an ordered list of four stops`, (w) => {
      stopsOf(w);
      if (all(printer(w), 'ol').length !== 1) fail('The printer has more than one list');
    }),
    step(`stop (\\S+) of the way of the ${P} is "(.+)", hands on "(.+)" and says "(.+)"`, (w, position, name, handed, line) => {
      nth(stopsOf(w), position, 'stop');
      const found = stopRead(w, Number(position) - 1);
      same([found.name, found.handed.join(' '), found.line].join(' | '), [name, handed, line].join(' | '), `Stop ${position}`);
    }),
    step(`stop (\\S+) of the way of the ${P} hands on "(.+)"`, (w, position, handed) => {
      nth(stopsOf(w), position, 'stop');
      if (position === '2') agrees(handed, `${room(w).printed.number - 1} + 1`, 'the sum');
      same(stopRead(w, Number(position) - 1).handed.join(' '), handed, `What stop ${position} hands on`);
    }),
    step(`the way of the ${P} hands on "(.+)", "(.+)", "(.+)" and, on its paper, "(.+)"`, (w, queue, sum, ticket, onPaper) => {
      const { printed } = room(w);
      agrees([queue, sum, ticket, onPaper].join(' | '), [turnQueue(printed.letter).short[code(w)], `${printed.number - 1} + 1`, printed.name, printed.name].join(' | '), 'the way');
      const found = [0, 1, 2].map((at) => stopRead(w, at).handed.join(' '));
      same([...found, stopRead(w, 3).handed.at(-1)].join(' | '), [queue, sum, ticket, onPaper].join(' | '), 'What the way hands on');
    }),
    step(`the lead of #impresora of the ${P} names (\\S+)`, (w, ticket) => {
      agrees(ticket, room(w).printed.name, 'the number on the paper');
      same((seen(w, leadOf(w)).match(/[LPFEAR]\d{2,}/g) ?? []).join(', '), ticket, 'The ticket the lead names');
    }),
    step(`the four stops of the way of the ${P} stand (one under the other|in a row|<place>)`, (w, place) => {
      const list = stopsOf(w)[0].parentElement!;
      inPlace(w, stopsOf(w));
      const display = sheetValue(w, list, 'display') ?? '';
      const columns = /grid$/.test(display) ? columnsOf(sheetValue(w, list, 'grid-template-columns') ?? '')
        : /flex$/.test(display) && !/^column/.test(sheetValue(w, list, 'flex-direction') ?? '') ? 4 : 1;
      same(columns === 4 ? 'in a row' : columns < 2 ? 'one under the other' : `in ${columns} columns`, place, 'The stops stand');
    }),
    step(`a red rule marks the bridge and the paper of the way of the ${P}, and no other stop, labelled "(.+)"`, (w, label) => {
      const red = (node: Element) => ['border', 'border-left', 'border-top', 'border-bottom'].some((property) => {
        const rule = sheetValue(w, node, property) ?? '';
        return /solid/.test(rule) && !/(^| )0(px)?( |$)/.test(rule) && coloursIn(rule).some((colour) => hexOf(colour) === '#c8102e');
      });
      const named = holderReading(w, printer(w), label);
      const marked = stopsOf(w).flatMap((node, at) => (red(node) ? [at + 1] : []));
      if (marked.length) same(marked.join(', '), '3, 4', 'The stops with a red rule');
      else {
        // One rule under the two stops: half the row, at its end.
        if (!red(named) || sheetValue(w, named, 'width') !== '50%' || sheetValue(w, named, 'justify-self') !== 'end') fail('No red rule marks the bridge and the paper');
      }
    }),
    step(`the settings of the ${P} show the capture "(.+)" in a window frame headed "(.+)"`, (w, capture, header) => {
      const frame = one(settings(w), '.browser');
      const image = one(frame, 'img');
      same(image.getAttribute('alt') ?? '', capture, 'The capture');
      if (!shown(w, image) || !inTree(w, image)) fail('The capture is not shown');
      same(seen(w, one(frame, '.bar')), header, 'The header of the window');
      const file = normalize(new URL(image.getAttribute('src')!, w.dom.window.location.href).pathname.slice(1));
      if (file !== normalize(own().capture.src) || !/turnero-config\.webp$/.test(file) || !existsSync(file)) fail(`The capture is ${file}`);
      h.sharedHeader(w, one(frame, '.bar'), 'window');
    }),
    step(`the capture of the ${P} stands (under|at the right of|<place>) the texts of the settings`, (w, place) => {
      const frame = one(settings(w), '.browser');
      const heading = one(settings(w), 'h2');
      const box = holding([heading, frame]);
      const items = Array.from(box.children);
      const [texts, capture] = [items.find((node) => node.contains(heading))!, items.find((node) => node.contains(frame))!];
      if (!after(texts, capture)) fail('The capture comes before the texts');
      inPlace(w, [texts, capture]);
      const columns = /grid$/.test(sheetValue(w, box, 'display') ?? '') ? columnsOf(sheetValue(w, box, 'grid-template-columns') ?? '')
        : /flex$/.test(sheetValue(w, box, 'display') ?? '') && !/^column/.test(sheetValue(w, box, 'flex-direction') ?? '') ? 2 : 1;
      same(columns >= 2 ? 'at the right of' : 'under', place, 'The capture stands');
    }),

    // ---------- The whole page ----------
    step(`the ${P} holds, in order and only, the hero, the room, the printer, the settings and the contact`, (w) => {
      const found = Array.from(main(w).children).filter((node) => shown(w, node));
      if (found.length !== TURN_PARTS.length || found.some((node) => node.tagName !== 'SECTION')) fail(`main shows ${found.map((node) => node.id || node.className || node.tagName).join(', ')}`);
      TURN_PARTS.forEach(({ name, address }, at) => { if (address ? `#${found[at].id}` !== address : !found[at].querySelector('h1')) fail(`Part ${at + 1} is not the ${name}`); });
      inPlace(w, found);
    }),
    step(`the hero of the ${P} holds, in order and only, the label, the title, the pitch, the line of what to do, the kiosk, the printer's paper and where the ticket stands`, (w) => {
      const found = [one(hero(w), '.kicker'), one(hero(w), 'h1'), one(hero(w), '.pitch'), askOf(w), photoOf(w).parentElement!, paperOf(w), holding(besideHolders(w))];
      found.forEach((node, at) => {
        if (!shown(w, node)) fail(`"${text(node).slice(0, 30)}" is not shown`);
        if (at && !after(found[at - 1], node)) fail(`"${text(node).slice(0, 30) || node.className}" is out of order`);
      });
      const stray = all(hero(w), '*').filter((node) => shown(w, node) && (node.matches('img, button, a[href], input, svg, video') || textHoldersIn(node)[0] === node))
        .find((node) => !found.some((item) => item.contains(node)));
      if (stray) fail(`The hero also holds "${text(stray) || stray.tagName}"`);
    }),
    step(`the room of the ${P} holds, in order and only, its heading, its lead, the monitor, the visitor's paper and the desk`, (w) => {
      const heading = one(roomOf(w), 'h2');
      const lead = all(roomOf(w), 'p').find((node) => after(heading, node)) ?? fail('The room has no lead');
      const found = [heading, lead, monitorOf(w), visitorPaper(w), deskOf(w)];
      found.forEach((node, at) => { if (at && !after(found[at - 1], node)) fail(`"${text(node).slice(0, 30)}" is out of order`); });
      const stray = shownHolders(w, roomOf(w)).find((node) => !found.some((item) => item.contains(node)));
      if (stray) fail(`The room also holds "${text(stray)}"`);
    }),
    step(`the address #totem of the ${P} is the kiosk`, (w) => {
      const found = kiosk(w);
      if (!hero(w).contains(found) || !found.contains(photoOf(w)) || queueButtons(w).length !== 6 || found.querySelector('h1, .pitch')) fail('#totem is not the kiosk');
    }),
    step(`the ${P} has no section name lines, no numbered sections, no figures and no button in the hero but the six queues`, (w) => {
      if (all(main(w), '.tag, .num, .figures, .steps, .card, .cards, .callout, [class*="facts"], [class*="stats"]').length) fail('The page has a name line, a numbered section or figures');
      for (const found of all(main(w), 'main > section:not(:first-child)')) {
        const first = shownHolders(w, found)[0] ?? fail(`${found.id} says nothing`);
        if (!first.closest('h2')) fail(`#${found.id} opens on "${text(first)}", above its heading`);
      }
      const buttons = all(hero(w), 'button, a.btn, [role="button"]').filter((node) => shown(w, node));
      if (buttons.length !== 6 || buttons.some((node) => !queueButtons(w).includes(node as HTMLButtonElement))) fail(`The hero has ${buttons.length} buttons`);
    }),
    step(`the line of what to do of the ${P} reads "(.+)"`, (w, ask) => same(seen(w, askOf(w)), ask, 'The line of what to do')),

    // ---------- What moves, and what is said ----------
    step(`what moves on the ${P} is, and is only, (the paper, line by line|the tile of the ticket called|<moves>)`, (w, wanted) => same(listed(moves(w)), wanted, 'What moves')),
    step(`nothing moves on the ${P}`, (w) => same(listed(moves(w)), 'none', 'What moves')),
    step(`the last act has announced nothing on the ${P}`, (w) => {
      const { announcedLast, moved } = session(w);
      if (!moved) fail('Nothing was done');
      if (announcedLast.length) fail(`The last act announced "${announcedLast[0]}"`);
    }),

    // ---------- Other visits, and no scripts ----------
    step(`the ${P} is as on arrival: L38 on the paper, P and F at the desk, F11 on the monitor, no queue highlighted and nothing announced`, asOnArrival),
    step(`every button of the kiosk and of the desk of the ${P} is disabled`, (w) => {
      for (const button of allButtons(w)) if (!button.disabled) fail(`"${text(button) || button.getAttribute('aria-label')}" is not disabled`);
    }),
    step(`every button of the kiosk and of the desk of the ${P} is on`, (w) => {
      for (const button of allButtons(w)) if (unavailable(button)) fail(`"${text(button) || button.getAttribute('aria-label')}" is off`);
    }),
    step(`the call button of the ${P} keeps its gold, and P and F are drawn as pressed`, (w) => {
      same(background(w, callButton(w)), TURN_GOLD, 'The fill of the call button');
      const plain = background(w, deskQueues(w)[0]);
      deskQueues(w).forEach((button, at) => {
        const pressed = ['P', 'F'].includes(TURN_QUEUES[at].letter);
        if ((button.getAttribute('aria-pressed') === 'true') !== pressed || (background(w, button) !== plain) !== pressed) fail(`Queue ${TURN_QUEUES[at].letter} is ${pressed ? 'not ' : ''}drawn as pressed`);
      });
    }),
    step(`pointing at a disabled button of the ${P} shows the ordinary pointer and lights nothing up`, (w) => {
      // The value at rest and under the pointer, read alike; one that draws nothing is the same written or not.
      const painted = (node: Element, property: string, state?: 'hover') => {
        const found = w.sheet.value(node, property, w.media, state ? { state } : undefined);
        const value = found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
        return value === 'none' || (value === 'transparent' && property.startsWith('background')) ? undefined : value;
      };
      for (const button of allButtons(w)) {
        if (!button.disabled) fail('A button is not disabled');
        const what = `"${text(button) || button.getAttribute('aria-label')}"`;
        const cursor = painted(button, 'cursor', 'hover');
        if (![undefined, 'default', 'auto'].includes(cursor)) fail(`Over ${what} the pointer is ${cursor}`);
        for (const property of ['background', 'background-color', 'border', 'border-color', 'color', 'box-shadow', 'filter', 'opacity', 'outline', 'text-decoration', 'transform']) {
          const [at, over] = [painted(button, property), painted(button, property, 'hover')];
          if (at !== over) fail(`Under the pointer ${what} changes its ${property}: ${over}`);
        }
      }
    })
  ];
  // All of them but the acts of the visitor only read the page.
  const reading = steps.map(({ pattern, run }) => (/^\^I |the scripts|pressing|kiosk of the .* shows the photo|focus is on the \(first/.test(pattern.source)
    ? { pattern, run }
    : { pattern, run: (w: World, ...values: string[]) => (w.sheet ? w.sheet.still(() => run(w, ...values)) : run(w, ...values)) }));
  return [...shared, ...reading];
}

// What "nothing has been drawn again" compares: set when the scripts load.
const redrawn = new WeakMap<Document, () => void>();
