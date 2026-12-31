// The steps of the Curso Inicial project page (R53): a page that behaves as its app, with a group the visitor types and the month,
// the classroom, the grid and the four bits that come of it. Its pieces are found by what they are and hold, and what a group gets
// is worked out by oracle.ts from the tables of the spec, never read from the page's own code. What this page says in the same
// words as the other pages that answer the visitor is own-page.ts's; the steps every project page shares are project.ts's.
import { existsSync } from 'node:fs';
import { normalize } from 'node:path';
import { panel } from '../../src/core/panels.mjs';
import { pageStrings } from '../../src/core/pages.mjs';
import {
  CURSO_APP_HEADER, CURSO_COLOURS, CURSO_GOLD, CURSO_GRID, CURSO_LILAC, CURSO_OTHER_LETTER, CURSO_PARTS, CURSO_SAYS,
  CURSO_TYPEFACE_FILE, CURSO_WEEKDAYS, CURSO_WEEKS, CURSO_WITH_GAPS, CURSO_WRONG, coloursIn, columnsOf, cursoBand, cursoBits, cursoDate,
  cursoGroup, cursoHours, cursoLine, cursoMine, cursoMonth, cursoName, cursoOther, cursoShared, hexOf, ratio, splitList,
  type CursoClass, type CursoGroup
} from '../oracle';
import { parseStylesheet, specificity, mediaMatches } from './css';
import { pixels, promisedBy, sidesIn } from './layout';
import {
  after, all, announcedSinceBack, announcements, code, fail, inTree, lastAct, liveRegions, measures, noAssertiveRegion, nth, one, ownPageSteps,
  outsideOf, pageKit, perform, same, seen, sheetValue, shown, text, words, type Helpers, type Language, type Scroll, type StepDefinition, type World
} from './own-page';
import { reachableByTab } from './pieces';
import { typesetting } from './typeset';
import { createWorld } from './world';

const ID = 'curso-inicial';
const kit = pageKit(ID, 'Curso Inicial');
const { P, open, data, main, part, hero } = kit;

// ---------- Small readings ----------

// The texts of a node's pieces that pass, one space apart: what is drawn on lines of its own reads as words of its own.
const pieces = (node: Element, keep: (holder: Element) => boolean) => {
  const found: string[] = [];
  const walker = node.ownerDocument.createTreeWalker(node, 4);
  for (let item = walker.nextNode(); item; item = walker.nextNode()) {
    const value = words(item.textContent ?? '');
    if (value && keep(item.parentElement!)) found.push(value);
  }
  return found.join(' ');
};
const spoken = (w: World, node: Element) => pieces(node, (holder) => inTree(w, holder));
const drawn = (w: World, node: Element) => pieces(node, (holder) => shown(w, holder));
const says = (w: World) => CURSO_SAYS[code(w)];
const groupOf = (name: string) => cursoGroup(name) ?? fail(`"${name}" is no group of the course`);
const listed = (items: string[]) => items.join(', ');

// ---------- The pieces of the page ----------

const fieldOf = (w: World) => one(hero(w), 'input') as HTMLInputElement;
const lineOf = (w: World) => {
  const ids = (fieldOf(w).getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
  if (ids.length !== 1) fail(`The field is described by ${ids.length} elements`);
  return w.document.getElementById(ids[0]) ?? fail('The field is described by no element');
};
const buttonOf = (w: World) => one(hero(w), 'button') as HTMLButtonElement;
const monthOf = (w: World) => one(hero(w), 'table');
const titleOf = (w: World) => w.document.getElementById(monthOf(w).getAttribute('aria-labelledby') ?? '') ?? fail('The month is named by no title');
const sharedOf = (w: World) => one(titleOf(w).parentElement!, 'p');
const classroom = (w: World) => part(w, '#aula');
const gridPart = (w: World) => part(w, '#grilla');
const bitsPart = (w: World) => part(w, '#codigo');
const appPart = (w: World) => part(w, '#original');

// ---------- The month ----------

const cellsOf = (w: World) => {
  const rows = all(monthOf(w), 'tbody tr');
  if (rows.length !== 5 || rows.some((row) => row.children.length !== 5)) fail(`The month has ${rows.length} weeks`);
  return rows.map((row) => Array.from(row.children));
};
const classesIn = (cell: Element) => all(cell, 'p');
// The weekday a sentence names, in either language, from 0.
const weekdayAt = (name: string) => {
  const at = [...CURSO_WEEKDAYS.es, ...CURSO_WEEKDAYS.en].indexOf(name);
  return at >= 0 ? at % 5 : fail(`"${name}" is no weekday of the course`);
};
const cellAt = (w: World, weekday: string, week: string) => nth(cellsOf(w), week, 'week')[weekdayAt(weekday)];
const dateOf = (w: World, cell: Element) => (cell.firstElementChild ? seen(w, cell.firstElementChild) : '');
const icon = (node: Element) => one(node, 'svg');

// A class as its own text gives it, hidden pieces included: the case of the words of how it is given is another step's.
const classOf = (w: World, node: Element): CursoClass => {
  const own = says(w);
  const read = pieces(node, () => true);
  const found = new RegExp(`^(MAT0|EPA|COC)( ${own.lecture})? (\\d{1,2}:\\d\\d) ${own.until} (\\d{1,2}:\\d\\d) (${own.room}|${own.webex})$`, 'i').exec(read)
    ?? fail(`"${read}" does not read as a class`);
  return { subject: found[1], lecture: Boolean(found[2]), from: found[3], to: found[4], room: found[5].toLowerCase() === own.room.toLowerCase() };
};
const classKey = (item: CursoClass) => `${item.subject}${item.lecture ? ' lecture' : ''} ${item.from}-${item.to} ${item.room ? 'classroom' : 'Webex'}`;
// As the tables of the features write a class: its subject, whether it is a lecture, the hour it starts and where.
const shortKey = (item: CursoClass) => `${item.subject}${item.lecture ? ' lecture' : ''} ${item.from} ${item.room ? 'classroom' : 'Webex'}`;
const dayClasses = (w: World, cell: Element) => classesIn(cell).map((node) => classOf(w, node));
const allClasses = (w: World) => cellsOf(w).flat().flatMap((cell) => dayClasses(w, cell));

const monthIs = (w: World, group: CursoGroup) => {
  const found = cellsOf(w);
  cursoMonth(group).forEach((week, at) => week.forEach((day, weekday) => {
    const cell = found[at][weekday];
    const where = `${CURSO_WEEKDAYS.en[weekday]} of week ${at + 1} of ${cursoName(group)}`;
    if (!day) {
      if (text(cell) || cell.children.length) fail(`${where} is not an empty cell`);
      return;
    }
    same(dateOf(w, cell), cursoDate(day, code(w)), `The date of ${where}`);
    same(listed(dayClasses(w, cell).map(classKey)), listed(day.classes.map(classKey)), where);
  }));
};

// ---------- The classroom ----------

const weeksOf = (w: World) => all(classroom(w), 'h3').map((heading) => {
  const item = heading.parentElement!;
  return { item, name: seen(w, heading), days: all(item, 'li') };
});
const dayOf = (w: World, node: Element) => {
  const own = says(w);
  const read = spoken(w, node);
  const months = 'feb|Feb|mar|Mar';
  const label = new RegExp(`^\\S+ \\d+(?: (?:${months}))?(?= )`).exec(read)?.[0] ?? fail(`"${read}" names no day`);
  const rest = read.slice(label.length);
  const who = (mode: string) => (new RegExp(`${mode}:? ([AB])(?![\\w])`, 'i').exec(rest) ?? new RegExp(`(?:^| )([AB]),? ${mode}`, 'i').exec(rest))?.[1]
    ?? fail(`"${read}" does not say who is ${mode}`);
  return { node, label, room: who(own.room), away: who(own.webex), subjects: rest.match(/MAT0|EPA|COC/g) ?? [] };
};
const daysOf = (w: World) => weeksOf(w).flatMap((week) => week.days.map((node) => dayOf(w, node)));
const dayLine = (day: ReturnType<typeof dayOf>) => `${day.label}: ${day.room} ${day.subjects.join(' ')}`;

// The days of the classroom the course gives a name, week by week, as dayLine writes them.
const turnsFor = (group: CursoGroup, language: Language) => cursoMonth(group).map((week) => week.flatMap((day) => (day?.turn
  ? [`${CURSO_SAYS[language].days[day.weekday]} ${cursoDate(day, language)}: ${day.turn.room} ${day.turn.subjects.join(' ')}`] : [])));

const captionOf = (w: World) => nth(all(classroom(w), 'p'), 2, 'paragraph of the classroom');

const classroomIs = (w: World, group: CursoGroup) => {
  same(seen(w, captionOf(w)), says(w).caption(cursoName(group)), 'The line over the days');
  const found = weeksOf(w);
  same(listed(found.map((week) => week.name)), listed([1, 2, 3, 4, 5].map((week) => says(w).week(week))), 'The weeks');
  turnsFor(group, code(w)).forEach((wanted, at) => same(listed(found[at].days.map((node) => dayLine(dayOf(w, node)))), listed(wanted), `Week ${at + 1} of the classroom`));
  for (const day of daysOf(w)) same(day.away, cursoOther(day.room as 'A' | 'B'), `Who is on Webex on ${day.label}`);
};

// ---------- The grid ----------

const gridOf = (w: World) => one(gridPart(w), 'table');
// A band is a row with its one heading across the five days, then the row of its five cells.
const bandsOf = (w: World) => {
  const rows = all(gridOf(w), 'tbody tr');
  const found = rows.flatMap((row, at) => (row.children.length === 1 && row.firstElementChild!.getAttribute('colspan') === '5'
    ? [{ head: row.firstElementChild!, cells: Array.from(rows[at + 1]?.children ?? []) }] : []));
  if (found.length !== 4 || found.some((band) => band.cells.length !== 5)) fail(`The grid has ${found.length} bands`);
  return found;
};
const linesIn = (cell: Element) => Array.from(cell.children);
const gridLines = (w: World) => bandsOf(w).flatMap((band) => band.cells.flatMap(linesIn));
// A line as the spec's table writes it, with what each mark says of its division.
const lineRead = (w: World, node: Element) => {
  const own = says(w);
  const read = spoken(w, node);
  const state = `${own.room}|${own.webex}|${own.weekly}`;
  const found = new RegExp(`^(MAT0|EPA|COC) (\\d+–\\d+) (?:(${own.lecture})|A (${state}) B (${state}))$`, 'i').exec(read) ?? fail(`"${read}" does not read as a line of the grid`);
  const [, subject, numbers, lecture, a, b] = found;
  const name = `${subject} ${numbers}`;
  if (lecture) return { name, line: `${name} lecture`, a: '', b: '' };
  const is = (value: string, mode: string) => value.toLowerCase() === mode.toLowerCase();
  const turn = is(a, own.room) && is(b, own.webex) ? 'A' : is(a, own.webex) && is(b, own.room) ? 'B' : is(a, own.weekly) && is(b, own.weekly) ? 'turns'
    : fail(`The marks of "${read}" do not agree`);
  return { name, line: `${name} (${turn})`, a, b };
};
const lit = (w: World, node: Element) => coloursIn(['background', 'background-color', 'background-image'].map((property) => sheetValue(w, node, property) ?? '').join(' '))
  .some((colour) => colour[3] > 0);
// The lines highlighted, by weekday: the first time and then the second of each shift.
const highlighted = (w: World) => bandsOf(w).map((band) => band.cells.map((cell) => linesIn(cell).filter((node) => lit(w, node)).map((node) => lineRead(w, node).name)));

const gridIs = (w: World, group: CursoGroup) => {
  const lead = all(gridPart(w), 'p').find((node) => !gridOf(w).contains(node)) ?? fail('The grid has no lead');
  same(seen(w, lead), says(w).lead(cursoName(group)), 'The lead of the grid');
  const found = highlighted(w);
  const mine = group.shift === 'M' ? 0 : 2;
  found.forEach((days, band) => days.forEach((lines, weekday) => {
    const wanted = band === mine || band === mine + 1 ? cursoMine(band - mine, weekday, group.number) : [];
    same(listed(lines), listed(wanted), `The highlight of band ${band + 1} on ${CURSO_WEEKDAYS.en[weekday]}`);
  }));
};

// ---------- The four bits ----------

const bitsOf = (w: World) => Array.from(one(bitsPart(w), 'dl').children).map((item) => ({ item, bit: one(item, 'dd'), label: one(item, 'dt') }));
const bitLine = (w: World) => listed(bitsOf(w).map(({ bit, label }) => `${seen(w, bit)} ${seen(w, label)}`));
const bitsWanted = (group: CursoGroup, language: Language) => {
  const [first, last] = cursoShared(group).map((name) => groupOf(name).number);
  const labels = CURSO_SAYS[language].parts(group.shift, group.division, first, last);
  return listed(cursoBits(group).map((bit, at) => `${bit} ${labels[at]}`));
};
const addressOf = (w: World) => seen(w, one(bitsPart(w), 'code'));
const addressWanted = (group: CursoGroup) => `/c/${cursoBits(group).join('')}`;

// ---------- The group in view ----------

/** Every part of the page says it of this group. */
function groupInView(w: World, name: string) {
  const group = groupOf(name);
  const own = says(w);
  same(seen(w, titleOf(w)), own.title(cursoName(group)), 'The title of the month');
  const [first, last] = cursoShared(group);
  same(seen(w, sharedOf(w)), own.shared(first, last), 'The line beside the title');
  same(seen(w, buttonOf(w)), own.button(cursoOther(group.division)), 'The button');
  monthIs(w, group);
  classroomIs(w, group);
  gridIs(w, group);
  same(bitLine(w), bitsWanted(group, code(w)), 'The four bits');
  same(addressOf(w), addressWanted(group), 'The address of the timetable');
}

const nothingWrong = (w: World) => {
  same(seen(w, lineOf(w)), says(w).help, 'The line under the field');
  if (fieldOf(w).getAttribute('aria-invalid') === 'true') fail('The field is marked invalid');
};

// ---------- What moves in the month ----------

const milliseconds = (value: string) => {
  const time = /^(\d*\.?\d+)(m?s)$/;
  const plain = time.exec(value);
  if (plain) return Number(plain[1]) * (plain[2] === 's' ? 1000 : 1);
  const times = /^calc\(\s*(\d*\.?\d+)\s*\*\s*(\d*\.?\d+m?s)\s*\)$/.exec(value);
  return times ? Number(times[1]) * milliseconds(times[2]) : fail(`"${value}" is no time the steps read`);
};
// The animation the cascade gives a node, if it runs at all: a name with its frames and some duration, and when it starts.
const animationOf = (w: World, node: Element) => {
  const name = sheetValue(w, node, 'animation-name');
  if (!name || name === 'none') return undefined;
  if (!new RegExp(`@keyframes\\s+${name}\\s*\\{`).test(w.cssSource)) fail(`No frames are named "${name}"`);
  const times = (sheetValue(w, node, 'animation') ?? '').split(/\s+(?![^()]*\))/).filter((item) => /^(\d*\.?\d+m?s|calc\(.*\))$/.test(item));
  const duration = sheetValue(w, node, 'animation-duration') ?? times[0];
  if (!duration || !milliseconds(duration)) return undefined;
  return { name, delay: milliseconds(sheetValue(w, node, 'animation-delay') ?? times[1] ?? '0s') };
};
const moving = (w: World) => [monthOf(w), ...all(monthOf(w), '*')].flatMap((node) => {
  const found = animationOf(w, node);
  return found ? [{ node, ...found }] : [];
});
const still = (w: World) => {
  const found = moving(w);
  if (found.length) fail(`${found.length} pieces of the month move, "${text(found[0].node).slice(0, 30)}" among them`);
};

// ---------- The visitor's acts ----------

interface Session {
  /** The field's value at its last `change`, and whether the visitor has edited it since. */
  committed: string;
  dirty: boolean;
  /** What the acts wrote in a live region: each sentence once for each act. */
  said: { said: string; politeness: string }[];
  /** What the last step of acts asked for that may move the page. */
  scrolls: Scroll[];
  moved: ReturnType<typeof moving>;
  /** The hero and the grid as they were before the first act. */
  hero: string;
  lines: string[];
}
const sessions = new WeakMap<Document, Session>();

const heroPieces = (w: World) => all(hero(w), '*').filter((node) => !monthOf(w).contains(node)).map((node) => `${node.tagName} ${shown(w, node) ? 'shown' : 'hidden'}`).join(', ');
const lineTexts = (w: World) => gridLines(w).map((node) => `${spoken(w, node)} ${[node, ...all(node, '*')].map((item) => `${item.getAttribute('aria-label') ?? ''}${item.getAttribute('aria-describedby') ?? ''}`).join('')}`);

// The window a scenario's screen stands for, with a top bar 60px tall and the title of the month 482px down, out of sight (D27).
const TITLE_TOP = 482;
function placePage(w: World) {
  const { window } = w.dom;
  Object.defineProperty(window, 'innerWidth', { get: () => w.media.width, configurable: true });
  Object.defineProperty(window, 'innerHeight', { get: () => w.media.height, configurable: true });
  Object.defineProperty(w.document.documentElement, 'clientWidth', { get: () => w.media.width, configurable: true });
  window.requestAnimationFrame = (run: FrameRequestCallback) => { run(0); return 0; };
  window.Element.prototype.getBoundingClientRect = function place(this: Element) {
    const [top, height] = this.matches('.topbar') ? [0, 60] : this.querySelector(':scope > h2[id], :scope > * > h2[id]') || this.matches('h2[id]') ? [TITLE_TOP, 40] : [0, 0];
    return { x: 0, y: top, top, left: 0, right: w.media.width, bottom: top + height, width: w.media.width, height, toJSON() { return this; } } as DOMRect;
  };
}

function session(w: World) {
  let found = sessions.get(w.document);
  if (!found) {
    placePage(w);
    found = w.sheet.still(() => ({ committed: fieldOf(w).value, dirty: false, said: [], scrolls: [], moved: [], hero: heroPieces(w), lines: lineTexts(w) }));
    sessions.set(w.document, found);
  }
  return found;
}

const fire = (w: World, node: Element, type: string, extra: object = {}) =>
  node.dispatchEvent(Object.assign(new w.dom.window.Event(type, { bubbles: true, cancelable: true }), extra));
const focused = (w: World) => w.document.activeElement === fieldOf(w);

function goToField(w: World) {
  const field = fieldOf(w);
  if (field.disabled || !shown(w, field)) fail('The field cannot be reached');
  if (focused(w)) return;
  field.focus({ preventScroll: true });
  const own = session(w);
  own.committed = field.value;
  own.dirty = false;
}
// What a browser does when the visitor is done with a text field they edited.
function change(w: World) {
  const own = session(w);
  const field = fieldOf(w);
  const fires = own.dirty && field.value !== own.committed;
  own.committed = field.value;
  own.dirty = false;
  if (fires) fire(w, field, 'change');
}
// Puts text over the selection, cut by `maxlength` as a browser cuts it.
function insert(w: World, data: string, inputType: string) {
  const field = fieldOf(w);
  if (!fire(w, field, 'beforeinput', { inputType, data })) return;
  const [start, end] = [field.selectionStart ?? field.value.length, field.selectionEnd ?? field.value.length];
  const most = field.maxLength >= 0 ? field.maxLength : Infinity;
  const put = data.slice(0, Math.max(0, most - (field.value.length - (end - start))));
  if (!put && start === end) return;
  field.value = field.value.slice(0, start) + put + field.value.slice(end);
  field.setSelectionRange(start + put.length, start + put.length);
  session(w).dirty = true;
  fire(w, field, 'input', { inputType, data: put });
}
function typeIn(w: World, value: string) {
  goToField(w);
  const field = fieldOf(w);
  field.setSelectionRange(0, field.value.length);
  for (const key of value) {
    if (fire(w, field, 'keydown', { key })) insert(w, key, 'insertText');
    fire(w, field, 'keyup', { key });
  }
}
function paste(w: World, value: string) {
  goToField(w);
  const field = fieldOf(w);
  field.setSelectionRange(0, field.value.length);
  if (fire(w, field, 'paste', { clipboardData: { getData: () => value } })) insert(w, value, 'insertFromPaste');
}
function clearField(w: World) {
  goToField(w);
  const field = fieldOf(w);
  field.setSelectionRange(0, field.value.length);
  if (fire(w, field, 'keydown', { key: 'Backspace' }) && fire(w, field, 'beforeinput', { inputType: 'deleteContentBackward' })) {
    field.value = '';
    session(w).dirty = true;
    fire(w, field, 'input', { inputType: 'deleteContentBackward' });
  }
  fire(w, field, 'keyup', { key: 'Backspace' });
}
// Enter in the one text field of a form: `change`, then the implicit submission.
function enter(w: World) {
  if (!focused(w)) fail('Enter needs the focus in the field');
  const field = fieldOf(w);
  if (fire(w, field, 'keydown', { key: 'Enter' })) {
    change(w);
    const form = field.form;
    if (form) {
      const submitter = form.querySelector<HTMLButtonElement>('button[type="submit"], button:not([type]), input[type="submit"]');
      let reloads = false;
      const watch = (event: Event) => { reloads = !event.defaultPrevented; event.preventDefault(); };
      form.addEventListener('submit', watch);
      if (submitter) submitter.click();
      else if (form.querySelectorAll('input').length === 1) form.requestSubmit();
      form.removeEventListener('submit', watch);
      if (reloads) fail('Enter would reload the page: the form is submitted');
    }
  }
  fire(w, field, 'keyup', { key: 'Enter' });
}
function leave(w: World) {
  if (!focused(w)) fail('The focus is not in the field to leave it');
  change(w);
  fieldOf(w).blur();
}
function divide(w: World) {
  if (focused(w)) leave(w);
  const button = buttonOf(w);
  if (button.disabled || !shown(w, button)) fail('The button of the division cannot be pressed');
  button.focus({ preventScroll: true });
  button.click();
}
function translate(w: World) {
  if (focused(w)) leave(w);
  (one(open(w), '[data-role="language-toggle"]') as HTMLElement).click();
  const own = session(w);
  own.committed = fieldOf(w).value;
  own.dirty = false;
}

const ACT = /^(?:(type|paste) "([^"]*)"|(clear the field|go to the field|press Enter|leave the field|press the button of the division|change the language))(?:, |$)/;
const PLAIN: Record<string, (w: World) => void> = {
  'clear the field': clearField, 'go to the field': goToField, 'press Enter': enter, 'leave the field': leave,
  'press the button of the division': divide, 'change the language': translate
};
function acts(w: World, list: string) {
  open(w);
  const own = session(w);
  own.scrolls = [];
  let rest = list;
  do {
    const found = ACT.exec(rest) ?? fail(`Unknown act "${rest}"`);
    const [whole, verb, value, plain] = found;
    rest = rest.slice(whole.length);
    const before = new Set(moving(w).map((item) => item.node));
    const from = w.writes().length;
    perform(w, () => (plain ? PLAIN[plain](w) : verb === 'type' ? typeIn(w, value) : paste(w, value)));
    const written = announcements(w, from);
    own.said.push(...written.filter((item, at) => written.findIndex((other) => other.said === item.said) === at));
    own.scrolls.push(...lastAct(w).scrolls);
    own.moved = moving(w).filter((item) => !before.has(item.node));
  } while (rest);
}

// ---------- Where the page is taken ----------

// What keeps a box clear of the top of the window when the browser scrolls to it.
const clearance = (w: World, node: Element) => {
  const read = (item: Element, names: string[]) => names.map((name) => sheetValue(w, item, name)).find((value) => value !== undefined)?.split(/\s+/)[0] ?? '0px';
  return pixels(w, read(w.document.documentElement, ['scroll-padding-top', 'scroll-padding-block', 'scroll-padding']), w.media.height)
    + pixels(w, read(node, ['scroll-margin-top', 'scroll-margin-block', 'scroll-margin']), w.media.height);
};
const barHeight = (w: World) => {
  const bar = one(open(w), '.topbar');
  const padding = sidesIn(w, bar, 'padding');
  const tallest = Math.max(...Array.from(bar.children, (node) => pixels(w, sheetValue(w, node, 'min-height') ?? '0px', 0)));
  return pixels(w, padding.top, 0) + tallest + pixels(w, padding.bottom, 0);
};
// Whether what a box starts with is the title: no piece of it stands above.
const startsAt = (box: Element, title: Element) => {
  if (!box.contains(title)) return false;
  for (let at = title; at !== box; at = at.parentElement!) if (at.parentElement!.firstElementChild !== at) return false;
  return true;
};
const behaviourOf = (scroll: Scroll) => {
  const first = scroll.args[0];
  return typeof first === 'object' && first ? (first as ScrollToOptions).behavior : undefined;
};
// The scroll that brought the title of the month under the top bar: the last thing the page asked for, with nothing else that moves it elsewhere.
function broughtTitle(w: World) {
  const found = session(w).scrolls;
  const moves = found.filter((scroll) => scroll.kind !== 'focus');
  if (!moves.length || found.at(-1) !== moves.at(-1)) fail(`The page did not scroll to the title of the month: ${found.length ? found.map((item) => item.kind).join(', ') : 'it did not move'}`);
  const [title, bar] = [titleOf(w), barHeight(w)];
  for (const scroll of moves) {
    let top: number;
    if (scroll.kind === 'into') {
      if (!startsAt(scroll.on!, title)) fail(`The page scrolled to "${text(scroll.on).slice(0, 30)}", not to the title of the month`);
      const first = scroll.args[0] as boolean | ScrollIntoViewOptions | undefined;
      if (first === false || (typeof first === 'object' && (first.block ?? 'start') !== 'start')) fail('The title is not brought to the top');
      top = clearance(w, scroll.on!);
    } else {
      const [first, second] = scroll.args as [number | ScrollToOptions, number?];
      top = TITLE_TOP - (typeof first === 'object' ? first.top ?? 0 : second ?? 0);
    }
    if (top < bar || top > bar + 32) fail(`The title of the month lands ${top}px down, and the top bar is ${bar}px tall`);
  }
  return moves.at(-1)!;
}

// ---------- The colours of the page's texts ----------

const colourOf = (w: World, node: Element) => coloursIn(w.sheet.resolve(node, w.sheet.inherited(node, 'color', w.media) ?? '', w.media))[0]
  ?? fail(`"${text(node) || node.tagName}" has no colour`);
const fieldInk = (w: World) => {
  const field = fieldOf(w);
  const fill = sheetValue(w, field, '-webkit-text-fill-color');
  if (fill !== undefined && !/^currentcolor$/i.test(fill)) fail(`The text of the field is filled with ${fill}`);
  return colourOf(w, field);
};
// What is painted behind the field: the brush its box draws.
const brush = (w: World) => {
  const box = fieldOf(w).parentElement!;
  const value = w.sheet.value(box, 'background', w.media, { pseudo: 'before' }) ?? fail('No brush is drawn behind the field');
  return coloursIn(w.sheet.resolve(box, value, w.media)).filter((colour) => colour[3] === 1);
};

// ---------- Where the days of the classroom stand ----------

/** The row and the column a node, or what it draws before itself, is placed at: grid-area, grid-row and grid-column in the cascade's order. */
function placeIn(w: World, node: Element, pseudo?: 'before') {
  const rules = parseStylesheet(w.cssSource).filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media))).flatMap((rule) => {
    const matching = rule.selectors.filter((selector) => {
      const drawnBy = /::?(before|after)\s*$/.exec(selector)?.[1];
      if (drawnBy !== pseudo) return false;
      try { return node.matches(selector.replace(/::?(before|after)\s*$/, '')); } catch { return false; }
    });
    return matching.length ? [{ rule, weight: Math.max(...matching.map(specificity)) }] : [];
  });
  const found = rules.flatMap(({ rule, weight }) => Array.from(rule.declarations, ([name, declaration]) => ({ name, declaration, weight, order: rule.order })))
    .filter(({ name }) => /^grid-(area|row|column|row-start|column-start)$/.test(name))
    .sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
  const at = { row: 'auto', column: 'auto' };
  for (const { name, declaration } of found) {
    const [first, second] = declaration.value.split('/').map((item) => item.trim());
    if (name === 'grid-area') Object.assign(at, { row: first, column: second ?? first });
    else at[/row/.test(name) ? 'row' : 'column'] = first;
  }
  return at;
}
// The pieces of a day: the lit floor, what stands on it and what hangs on its sides, each with the letter of its division.
const seatsOf = (w: World, day: Element) => {
  const floor = placeIn(w, day, 'before');
  const floorColour = coloursIn(w.sheet.resolve(day, w.sheet.value(day, 'background', w.media, { pseudo: 'before' }) ?? '', w.media))[0] ?? fail('A day has no lit floor');
  const seats = Array.from(day.children).flatMap((item) => {
    const letter = [item, ...all(item, '*')].find((node) => /^[AB]$/.test(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('').trim()));
    if (!letter) return [];
    const at = placeIn(w, item);
    return [{ item, letter, division: text(letter), onFloor: at.row === floor.row && at.column === floor.column, row: at.row }];
  });
  if (seats.length !== 2 || seats.filter((seat) => seat.onFloor).length !== 1) fail(`A day has ${seats.length} divisions, ${seats.filter((seat) => seat.onFloor).length} of them in the classroom`);
  return { floor, floorColour, seats };
};
const filledColour = (w: World, node: Element) => coloursIn(sheetValue(w, node, 'background') ?? sheetValue(w, node, 'background-color') ?? '').find((colour) => colour[3] === 1);

// A week of COC's practice as a sentence gives it: its hour and where, or none.
const PRACTICE = '(none|\\d{1,2}:\\d\\d (?:classroom|Webex)|<\\w+>)';

/** Every text of a box reaches 4.5 to 1; those on the lit floor of the classroom are read against it, and the field against its brush. */
export function courseContrast(h: Helpers) {
  const { textHolders } = typesetting(h);
  const { fadedTextsReach } = measures(h);
  const read = (w: World, container: Element) => {
    const days = all(container, '*').filter((node) => node.matches('li') && classroom(w).contains(node) && !node.querySelector('li'));
    const onFloor = days.flatMap((day) => {
      const { floorColour, seats } = seatsOf(w, day);
      const seat = seats.find((item) => item.onFloor)!.item;
      return textHolders(seat).filter((node) => shown(w, node)).map((node) => ({ node, floorColour }));
    });
    const probe = 'data-acc-floor';
    onFloor.forEach(({ node }) => node.setAttribute(probe, ''));
    try {
      h.textsReachContrast(w, container, 'The page', `[${probe}]`);
    } finally {
      onFloor.forEach(({ node }) => node.removeAttribute(probe));
    }
    for (const { node, floorColour } of onFloor) {
      const got = ratio(colourOf(w, node), floorColour);
      if (got < 4.5) fail(`"${text(node)}" reaches ${got.toFixed(2)} to 1 on the lit floor of the classroom`);
    }
    if (container.contains(fieldOf(w))) {
      for (const behind of brush(w)) {
        const got = ratio(fieldInk(w), behind);
        if (got < 4.5) fail(`The group in the field reaches ${got.toFixed(2)} to 1 on its brush`);
      }
    }
    fadedTextsReach(w, container);
  };
  return (w: World, container: Element) => w.sheet.still(() => read(w, container));
}

export function cursoSteps(h: Helpers): StepDefinition[] {
  const { declared, laysInRow } = h;
  const typeset = typesetting(h);
  const { textHolders } = typeset;
  const { inPlace, inkColour } = measures(h);
  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });

  const contrast = courseContrast(h);
  const contrastEverywhere = (w: World) => contrast(w, open(w).body);

  const RINGS: Record<string, (w: World) => Element[]> = {
    'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
    field: (w) => [fieldOf(w)],
    'button of the division': (w) => [buttonOf(w)],
    'address button of the contact': (w) => all(part(w, '#contacto'), 'a[href^="mailto:"]'),
    'way back of the contact': (w) => all(part(w, '#contacto'), 'a[href="../#curso-inicial"]')
  };

  const own = ownPageSteps(h, kit, {
    parts: CURSO_PARTS,
    groundOf: (w, name) => {
      const read: Record<string, () => Element> = {
        'top bar': () => one(open(w), '.topbar'), hero: () => hero(w), grid: () => gridPart(w), 'four bits': () => bitsPart(w),
        app: () => appPart(w), contact: () => part(w, '#contacto')
      };
      return (read[name] ?? fail(`Unknown part "${name}"`))();
    },
    colours: CURSO_COLOURS,
    pieceColours: {
      'chapter of the label': (w) => inkColour(w, one(hero(w), '.kicker .chapter')),
      'rest of the label': (w) => {
        const label = one(hero(w), '.kicker');
        const found = new Set(textHolders(label.parentElement!).filter((node) => label.contains(node) && !node.closest('.chapter')).map((node) => inkColour(w, node)));
        return found.size === 1 ? [...found][0] : fail(`The rest of the label is in ${[...found].join(' and ') || 'nothing'}`);
      },
      '"2022" of the title': (w) => inkColour(w, textHolders(one(hero(w), 'h1')).find((node) => text(node) === '2022') ?? fail('The title has no "2022" of its own')),
      'group in the field': (w) => hexOf(fieldInk(w))
    },
    typefaces: ['Saira', 'JetBrains Mono'],
    typefaceFiles: [CURSO_TYPEFACE_FILE],
    pieces: {
      'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
      label: (w) => all(hero(w), '.kicker'),
      title: (w) => all(hero(w), 'h1'),
      pitch: (w) => all(hero(w), '.pitch'),
      field: (w) => [fieldOf(w)],
      'line under the field': (w) => [lineOf(w)],
      'button of the division': (w) => [buttonOf(w)],
      'headings of the parts': (w) => all(main(w), 'h2').filter((node) => node !== titleOf(w)),
      'classes of the month': (w) => cellsOf(w).flat().flatMap(classesIn),
      'days of the classroom': (w) => daysOf(w).map((day) => day.node),
      'lines of the grid': gridLines,
      'four bits': (w) => bitsOf(w).map((item) => item.item),
      technologies: (w) => [textHolders(appPart(w)).find((node) => text(node).includes(' · ')) ?? fail('No line names the technologies')],
      'buttons of the contact': (w) => all(part(w, '#contacto'), '.actions a'),
      'address of the timetable': (w) => [one(bitsPart(w), 'code')],
      'header of the app\'s window': (w) => all(appPart(w), '.browser .addr'),
      'code of the language toggle': (w) => all(open(w), '[data-role="language-toggle"] > span')
    },
    pieceCounts: { 'headings of the parts': 5, 'classes of the month': 47, 'days of the classroom': 13, 'lines of the grid': 56, 'four bits': 3, 'buttons of the contact': 2 },
    made: '#original',
    outside: { name: 'field and the button', node: (w) => fieldOf(w) },
    later: {
      es: [CURSO_WRONG.es, CURSO_SAYS.es.wrong('M7A')],
      en: [CURSO_WRONG.en, CURSO_SAYS.en.wrong('M7A')]
    },
    carried: 'the message for a name that does not exist',
    exceptions: (language) => [CURSO_WRONG[language]],
    htmlMayRead: (found) => {
      if (/no existe\. Probá con|does not exist\. Try/.test(found)) fail(`The HTML reads "${found}"`);
    },
    filled: (wanted, language) => [cursoTexts(language).filled(wanted) ?? fail(`"${wanted}" is excepted`)],
    rings: RINGS,
    oneFile: true,
    said: (w) => session(w).said,
    captures: { count: 1, of: (w) => all(appPart(w), 'img') },
    forms: true
  });

  const keyBoxes = (w: World, table: string, wanted: string) => {
    const [scope, except] = table === 'month' ? [hero(w), monthOf(w)] : table === 'grid' ? [gridPart(w), gridOf(w)] : fail(`Unknown table "${table}"`);
    const itemText = (item: Element) => pieces(item, (holder) => shown(w, holder) && !holder.closest('i, svg'));
    const found = all(scope, '*').filter((node) => !except.contains(node) && !node.contains(except) && node.children.length > 1 && listed(Array.from(node.children, itemText)) === wanted);
    return found.length === 1 ? found[0] : fail(`${found.length} sets of keys of the ${table} read "${wanted}"`);
  };
  const sidesBox = (w: World, a: string, room: string, b: string) => {
    const wanted = [a, room, b].join(' | ');
    const found = all(classroom(w), '*').filter((node) => !node.closest('li') && node.children.length === 3 && Array.from(node.children, (item) => seen(w, item)).join(' | ') === wanted);
    return found.length === 1 ? found[0] : fail(`${found.length} sets of labels read "${wanted}"`);
  };
  const sidesOfPage = (w: World) => sidesBox(w, says(w).home('A'), code(w) === 'es' ? 'El aula' : 'The classroom', says(w).home('B'));
  // The controls of the page, by the names a sentence gives them.
  const named = (w: World, node: Element) => {
    if (node === fieldOf(w)) return 'the field';
    if (node === buttonOf(w)) return 'the button of the division';
    if (node.matches('[data-role="language-toggle"]')) return 'the language toggle';
    if (node.closest('.topbar')) return 'the back link';
    if (node.matches('a[href^="mailto:"]')) return 'the address button';
    return node.matches('a[href="../#curso-inicial"]') ? 'the way back' : `"${text(node)}"`;
  };
  const room = (w: World, mode: string) => (mode === 'in the classroom' ? true : mode === 'on Webex' ? false : fail(`Unknown way to give a class "${mode}"`));

  const steps: StepDefinition[] = [
    // ---------- Data ----------
    step(`the page data of the ${P} in src/core holds neither sections, figures nor actions`, (w) => {
      open(w);
      for (const key of ['sections', 'figures', 'actions']) if (key in data()) fail(`The data holds ${key}`);
    }),
    step(`the part "(.+)" of the page data of the ${P} in src/core has no "(.+)"`, (w, name, key) => {
      open(w);
      const found = (data() as unknown as Record<string, Record<string, unknown>>)[name] ?? fail(`The page data has no ${name}`);
      if (key in found) fail(`The ${name} of the data has a ${key}`);
      if (pageStrings(data()).some((pair: Record<Language, string>) => pair.es === 'División {division}' || pair.en === 'Division {division}')) fail('The data holds "División {division}"');
    }),

    // ---------- The parts and the hero ----------
    step(`the headings of the ${P} are drawn in capitals, and not written in them`, (w) => {
      for (const node of all(main(w), 'h1, h2')) {
        if (w.sheet.inherited(node, 'text-transform', w.media) !== 'uppercase') fail(`"${text(node)}" is not drawn in capitals`);
        if (text(node) === text(node).toUpperCase()) fail(`"${text(node)}" is written in capitals`);
      }
    }),
    step(`the ${P} holds, in order and only, the hero, the classroom, the grid, the four bits, the app and the contact`, (w) => {
      const found = Array.from(main(w).children);
      if (found.length !== CURSO_PARTS.length || found.some((node) => node.tagName !== 'SECTION')) fail(`main holds ${found.map((node) => node.id || node.className || node.tagName).join(', ')}`);
      CURSO_PARTS.forEach(({ name, address }, at) => {
        if (address ? `#${found[at].id}` !== address : !found[at].querySelector('h1')) fail(`Part ${at + 1} is not the ${name}`);
        if (!shown(w, found[at])) fail(`The ${name} is not shown`);
      });
      inPlace(w, found);
    }),
    step(`the hero of the ${P} holds, in order and only, the label, the title with its seal, the pitch, the field, the line under it, the button of the division and the month`, (w) => {
      const [label, title, pitch, field, line, button] = [one(hero(w), '.kicker'), one(hero(w), 'h1'), one(hero(w), '.pitch'), fieldOf(w), lineOf(w), buttonOf(w)];
      const seal = one(hero(w), 'img');
      const month = monthOf(w);
      // The month goes with its title, the line beside it, its keys and its subjects.
      let box: Element = month;
      while (box.parentElement !== hero(w) && !box.parentElement!.contains(field)) box = box.parentElement!;
      if (!box.contains(titleOf(w)) || box.contains(button)) fail('The month is not a piece of its own, with its title');
      const found = [label, title, pitch, field, line, button, box];
      found.forEach((node, at) => { if (at && !after(found[at - 1], node)) fail(`"${text(node).slice(0, 30) || node.tagName}" is out of order`); });
      if (title.parentElement !== seal.parentElement) fail('The seal is not with the title');
      inPlace(w, [...found, seal]);
      const stray = [...textHolders(hero(w)), ...all(hero(w), 'input, button, a[href], select, textarea, img')].find((node) =>
        !node.closest('[aria-live], [role="status"]') && ![...found, seal, ...Array.from(field.labels ?? [])].some((item) => item.contains(node)));
      if (stray) fail(`The hero also holds "${text(stray) || stray.tagName}"`);
      for (const node of [...found, seal]) if (!shown(w, node)) fail(`"${text(node).slice(0, 30) || node.tagName}" is not shown`);
    }),
    step(`the ${P} has no section name lines, no figures, no numbered steps and no cards`, (w) => {
      if (all(main(w), '.tag, .num, .figures, .steps, .card, .cards, .callout, [class*="facts"]').length) fail('The page has a name line, figures, steps or cards');
      for (const list of all(main(w), 'ol')) {
        if (w.sheet.inherited(list, 'list-style', w.media) !== 'none' && w.sheet.inherited(list, 'list-style-type', w.media) !== 'none') fail('The page numbers its steps');
      }
      for (const found of Array.from(main(w).children).slice(1)) {
        const first = textHolders(found).find((node) => shown(w, node)) ?? fail(`${found.id} says nothing`);
        if (!first.closest('h2')) fail(`#${found.id} opens on "${text(first)}", above its heading`);
      }
    }),
    step('"2022" in the title of the Curso Inicial project page stands on a line of its own', (w) => {
      const title = one(hero(w), 'h1');
      const mark = textHolders(title).find((node) => text(node) === '2022') ?? fail('The title does not mark "2022"');
      if (!/^(block|flex|grid|list-item)$/.test(declared(w, mark, 'display') ?? '')) fail(`"2022" is ${declared(w, mark, 'display') ?? 'inline'}, so it shares a line with the title`);
      if (!text(title).replace('2022', '').trim()) fail('"2022" is all the title says');
    }),
    step(`the title of the ${P} has the panel's round seal "(.+)" beside it, and no logo`, (w, name) => {
      const title = one(hero(w), 'h1');
      const image = one(hero(w), 'img') as HTMLImageElement;
      same(image.getAttribute('alt') ?? '', name, 'The seal');
      if (!shown(w, image) || !inTree(w, image)) fail('The seal is not shown');
      const file = normalize(new URL(image.getAttribute('src')!, w.dom.window.location.href).pathname.slice(1));
      if (file !== normalize(panel(ID).seal.src) || !existsSync(file)) fail(`The seal is ${file}, not the panel's`);
      same(declared(w, image, 'border-radius') ?? 'none', '50%', 'The rounding of the seal');
      if (title.parentElement !== image.parentElement || !laysInRow(w, title.parentElement!)) fail('The seal is not beside the title');
      if (title.querySelector('img, svg, .bdd-mark')) fail('The title has a logo');
    }),
    step(`the month of the ${P} stands (under the button of the division|at the right of the rest of the hero|<place>)`, (w, place) => {
      const box = hero(w);
      const items = Array.from(box.children);
      const mine = items.findIndex((item) => item.contains(monthOf(w)));
      const rest = items.findIndex((item) => item.contains(fieldOf(w)));
      if (mine < 0 || rest < 0 || mine === rest) fail('The month and the rest of the hero are not two pieces of it');
      if (!after(buttonOf(w), monthOf(w))) fail('The month comes before the button');
      inPlace(w, [items[mine], items[rest]]);
      const columns = /grid$/.test(declared(w, box, 'display') ?? '') ? columnsOf(declared(w, box, 'grid-template-columns') ?? '') : 1;
      const found = columns >= 2 ? (rest === 0 && mine === 1 ? 'at the right of the rest of the hero' : 'elsewhere') : 'under the button of the division';
      same(found, place, 'Where the month stands');
    }),

    // ---------- The field, its line and the button ----------
    step(`the field of the ${P}, labelled "(.+)", holds "(.*)"`, (w, label, value) => {
      same(Array.from(fieldOf(w).labels ?? [], text).join(' '), label, 'The label of the field');
      same(fieldOf(w).value, value, 'The field');
    }),
    step(`the field of the ${P} holds "(.*)"`, (w, value) => same(fieldOf(w).value, value, 'The field')),
    step(`the line under the field of the ${P} reads "(.+)"`, (w, line) => {
      const found = lineOf(w);
      if (!shown(w, found) || !after(fieldOf(w), found)) fail('The line is not shown under the field');
      same(seen(w, found), line, 'The line under the field');
    }),
    step(`nothing is wrong with the field of the ${P}`, nothingWrong),
    step(`the field of the ${P} is (marked invalid|not marked invalid|<state>)`, (w, state) => {
      if (state !== 'marked invalid' && state !== 'not marked invalid') fail(`Unknown state "${state}"`);
      if ((fieldOf(w).getAttribute('aria-invalid') === 'true') !== (state === 'marked invalid')) fail(`The field is not ${state}`);
    }),
    step(`the field of the ${P} is marked invalid, and described by that line`, (w) => {
      if (fieldOf(w).getAttribute('aria-invalid') !== 'true') fail('The field is not marked invalid');
      const line = lineOf(w);
      if (!shown(w, line) || !inTree(w, line) || !text(line)) fail('The line that describes the field is not there');
    }),
    step(`nothing has been added to the hero of the ${P} or taken from it`, (w) => same(heroPieces(w), session(w).hero, 'The pieces of the hero')),
    step(`all that the field of the ${P} holds, "(.*)", is selected`, (w, held) => {
      const field = fieldOf(w);
      same(field.value, held, 'The field');
      if (!focused(w)) fail('The focus is not in the field');
      if (field.selectionStart !== 0 || field.selectionEnd !== field.value.length) fail(`Selected from ${field.selectionStart} to ${field.selectionEnd}`);
    }),
    step(`the field of the ${P} still answers`, (w) => {
      acts(w, 'type "T4B"');
      groupInView(w, 'T4B');
    }),
    step(`the field of the ${P} is a native text field named "(.+)" and described by "(.+)"`, (w, label, help) => {
      const field = fieldOf(w);
      if (!['text', ''].includes(field.getAttribute('type') ?? '') || field.hasAttribute('role') || field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby')) fail('The field is not a native text field named by its label');
      same(Array.from(field.labels ?? [], (node) => spoken(w, node)).join(' '), label, 'The name of the field');
      same(spoken(w, lineOf(w)), help, 'The description of the field');
    }),
    step(`the button of the division of the ${P} is a native button named "(.+)"`, (w, name) => {
      const button = buttonOf(w);
      if (button.getAttribute('type') !== 'button' || button.hasAttribute('role') || button.hasAttribute('aria-label') || button.hasAttribute('aria-labelledby')) fail('The button is not a native button named by its text');
      same(spoken(w, button), name, 'The name of the button');
    }),
    step(`the button of the division of the ${P} reads "(.+)"`, (w, name) => same(seen(w, buttonOf(w)), name, 'The button')),
    step(`Tab goes through the ${P} in this order and no other: (.+)`, (w, controls) => {
      if (all(open(w), '[tabindex]').some((node) => Number(node.getAttribute('tabindex')) > 0)) fail('The page sets an order of its own for Tab');
      const found = all(open(w).body, 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]').filter((node) => reachableByTab(w.sheet, node, w.media));
      inPlace(w, found);
      same(listed(found.map((node) => named(w, node))), controls, 'What Tab goes through');
    }),

    // ---------- The visitor's acts, and what they do to the page ----------
    // One act with its group, or a list of acts, which a column of the Examples may give whole.
    step(`I type "([^"]*)" on the ${P}`, (w, value) => acts(w, `type "${value}"`)),
    step(`I (?!type "[^"]*" on )(.+) on the ${P}`, acts),
    step(`the group in view on the ${P} is (\\S+)`, (w, name) => groupInView(w, name)),
    step(`the ${P} is as on arrival: M7A in the field and in every part, nothing wrong and nothing announced`, (w) => {
      same(fieldOf(w).value, 'M7A', 'The field');
      groupInView(w, 'M7A');
      nothingWrong(w);
      const said = [...liveRegions(w).map(text).filter(Boolean), ...announcedSinceBack(w).map((item) => item.said)];
      if (said.length) fail(`The page announces "${said[0]}"`);
      noAssertiveRegion(w);
    }),
    step(`the focus of the ${P} is (in the field|out of the field|<focus>)`, (w, focus) => {
      if (focus !== 'in the field' && focus !== 'out of the field') fail(`Unknown focus "${focus}"`);
      same(focused(w) ? 'in the field' : 'out of the field', focus, 'The focus');
    }),
    step(`the ${P} has (not scrolled|brought the title of the month under the top bar|<scrolled>)`, (w, scrolled) => {
      if (scrolled === 'brought the title of the month under the top bar') { broughtTitle(w); return; }
      if (scrolled !== 'not scrolled') fail(`Unknown outcome "${scrolled}"`);
      const found = session(w).scrolls;
      if (found.length) fail(`The page asked to move: ${found.map((item) => `${item.kind} ${text(item.on).slice(0, 30)}`).join(', ')}`);
    }),
    step(`the ${P} has brought the title of the month under the top bar at once`, (w) => {
      const behaviour = behaviourOf(broughtTitle(w));
      if (behaviour === 'smooth' || (behaviour !== 'instant' && sheetValue(w, w.document.documentElement, 'scroll-behavior') === 'smooth')) fail('The scroll glides');
    }),

    // ---------- The month ----------
    step(`the title of the month of the ${P} reads "(.+)"`, (w, title) => same(seen(w, titleOf(w)), title, 'The title of the month')),
    step(`the line beside the title of the month of the ${P} reads "(.+)"`, (w, line) => same(seen(w, sharedOf(w)), line, 'The line beside the title')),
    step(`the month of the ${P} is a table of five weeks, named by its title "(.+)"`, (w, title) => {
      cellsOf(w);
      if (monthOf(w).tagName !== 'TABLE') fail('The month is no table');
      same(seen(w, titleOf(w)), title, 'The name of the month');
    }),
    step('its weekdays read, in order and only, "(.+)"', (w, list) => same(listed(all(monthOf(w), 'thead th').map((node) => seen(w, node))), list, 'The weekdays')),
    step(`(\\S+|<weekday>) of week (\\S+|<week>) of the month of the ${P} is the day "(.+)", with its classes`, (w, weekday, week, date) => {
      const cell = cellAt(w, weekday, week);
      same(dateOf(w, cell), date, 'The date');
      const day = cursoMonth(groupOf('M7A'))[Number(week) - 1][weekdayAt(weekday)] ?? fail(`${weekday} of week ${week} has no day`);
      same(listed(dayClasses(w, cell).map(classKey)), listed(day.classes.map(classKey)), `The classes of ${weekday}`);
      for (const node of classesIn(cell)) if (!shown(w, node)) fail('A class is not shown');
    }),
    step(`Monday of week 1 of the month of the ${P} is an empty cell, and no other is`, (w) => {
      cellsOf(w).forEach((row, week) => row.forEach((cell, weekday) => {
        const empty = !text(cell) && !cell.children.length;
        if (empty !== (week === 0 && weekday === 0)) fail(`${CURSO_WEEKDAYS.en[weekday]} of week ${week + 1} is ${empty ? '' : 'not '}an empty cell`);
      }));
      if (CURSO_WEEKS[0][0] !== null) fail('The course has no empty day');
    }),
    step(`the classes of (\\S+|<weekday>) of week 1 of the month of the ${P} read, in order and only, "(.+)"`, (w, weekday, list) => {
      same(listed(classesIn(cellAt(w, weekday, '1')).map((node) => spoken(w, node))), list, `The classes of ${weekday}`);
    }),
    step(`class (\\S+) of (\\S+|<weekday>) of week 2 of the month of the ${P} reads "(.+)"`, (w, position, weekday, read) => {
      same(spoken(w, nth(classesIn(cellAt(w, weekday, '2')), position, 'class')), read, `Class ${position} of ${weekday}`);
    }),
    step(`(Monday|Tuesday|Wednesday|Thursday|Friday|<weekday>) of week 2 of the month of the ${P} holds, in order and only, (.+)`, (w, weekday, day) => {
      same(dayClasses(w, cellAt(w, weekday, '2')).map(shortKey).join(' + '), day, `${weekday} of week 2`);
    }),
    step(`COC's practice in the month of the ${P} is, week by week, ${PRACTICE}, ${PRACTICE}, ${PRACTICE}, ${PRACTICE} and ${PRACTICE}`, (w, ...weeks) => {
      const found = cellsOf(w).map((row) => {
        const practice = row.flatMap((cell) => dayClasses(w, cell)).filter((item) => item.subject === 'COC' && !item.lecture);
        if (practice.length > 1) fail(`A week has ${practice.length} practice classes of COC`);
        return practice.length ? `${practice[0].from} ${practice[0].room ? 'classroom' : 'Webex'}` : 'none';
      });
      same(listed(found), listed(weeks), 'COC\'s practice');
    }),
    step(`every day of week (\\S+) of the month of the ${P} has the classes of the same day of week 2, COC's practice aside`, (w, week) => {
      const rows = cellsOf(w);
      const row = nth(rows, week, 'week');
      const plain = (cell: Element) => listed(dayClasses(w, cell).filter((item) => item.subject !== 'COC' || item.lecture).map(classKey));
      let compared = 0;
      row.forEach((cell, weekday) => {
        if (!classesIn(cell).length && Number(week) === 1 && weekday === 0) return;
        compared += 1;
        same(plain(cell), plain(rows[1][weekday]), `${CURSO_WEEKDAYS.en[weekday]} of week ${week}`);
      });
      if (compared < 4) fail(`Only ${compared} days of week ${week}`);
    }),
    step(`the month of the ${P} holds (\\S+) classes, (\\S+) of them lectures and (\\S+) in the classroom`, (w, total, lectures, inRoom) => {
      const found = allClasses(w);
      same(`${found.length}, ${found.filter((item) => item.lecture).length}, ${found.filter((item) => item.room).length}`, `${total}, ${lectures}, ${inRoom}`, 'The classes, the lectures and those in the classroom');
    }),
    step(`a class (in the classroom|on Webex|<mode>) in the month of the ${P} is drawn in (#[0-9a-f]{6}|<colour>), with its own icon, and says "(.+)" to assistive technology`, (w, mode, colour, wanted) => {
      const inRoom = room(w, mode);
      if (colour !== (inRoom ? CURSO_GOLD : CURSO_LILAC)) fail(`${colour} is not the colour of a class ${mode}`);
      const classes = cellsOf(w).flat().flatMap(classesIn);
      const mine = classes.filter((node) => classOf(w, node).room === inRoom);
      if (!mine.length) fail(`No class is ${mode}`);
      const shape = (node: Element) => icon(node).innerHTML;
      const others = new Set(classes.filter((node) => !mine.includes(node)).map(shape));
      for (const node of mine) {
        const fill = coloursIn(sheetValue(w, node, 'background') ?? sheetValue(w, node, 'background-color') ?? '');
        const edge = coloursIn(sheetValue(w, node, 'border-color') ?? sheetValue(w, node, 'border') ?? '');
        const painted = inRoom ? fill.filter((found) => found[3] === 1) : [...edge, ...fill].filter((found) => found[3] > 0);
        if (!painted.map(hexOf).includes(colour)) fail(`A class ${mode} is painted ${painted.map(hexOf).join(' and ') || 'with nothing'}, not ${colour}`);
        const mark = icon(node);
        if (!shown(w, mark) || inTree(w, mark)) fail('The icon of a class is not decoration that shows');
        if (others.has(shape(node))) fail('The classroom and Webex share an icon');
        if (!spoken(w, node).endsWith(` ${wanted}`)) fail(`A class ${mode} reads "${spoken(w, node)}", not "${wanted}"`);
      }
    }),
    step(`the keys of the (month|grid|<table>) of the ${P} read, in order and only, "(.+)"`, (w, table, keys) => {
      const box = keyBoxes(w, table, keys);
      for (const item of Array.from(box.children)) {
        if (!item.querySelector('svg, i')) fail(`The key "${text(item)}" has no icon or mark`);
        if (!shown(w, item)) fail(`The key "${text(item)}" is not shown`);
      }
    }),
    step(`subject (\\S+) of the ${P} is "(.+)", "(.+)"`, (w, position, subject, name) => {
      const list = one(hero(w), 'dl');
      const [ids, names] = [all(list, 'dt'), all(list, 'dd')];
      if (ids.length !== 3 || names.length !== 3) fail(`${ids.length} subjects`);
      if (!after(monthOf(w), list)) fail('The subjects are not under the month');
      same(seen(w, nth(ids, position, 'subject')), subject, `Subject ${position}`);
      same(seen(w, nth(names, position, 'subject')), name, `The name of subject ${position}`);
    }),
    step(`the first class of Lunes of week 2 of the month of the ${P} shows the hours "(.+)", and assistive technology gets "(.+)"`, (w, visible, read) => {
      const node = classesIn(cellAt(w, 'Lunes', '2'))[0] ?? fail('Monday has no class');
      const hours = (value: string) => /\d{1,2}:\d\d(?: (?:a|to) \d{1,2}:\d\d)?/.exec(value)?.[0] ?? '';
      same(hours(drawn(w, node)), visible, 'The hours shown');
      same(hours(spoken(w, node)), read, 'The hours read');
    }),
    step(`the icon of every class in the month of the ${P} has a place of its own, beside its hours or under them`, (w) => {
      for (const node of cellsOf(w).flat().flatMap(classesIn)) {
        const mark = icon(node);
        const time = textHolders(node).find((item) => /^\d{1,2}:\d\d/.test(text(item))) ?? fail('A class shows no hour');
        if (!['absolute', 'fixed'].includes(declared(w, mark, 'position') ?? '')) {
          if (!after(time, mark)) fail('The icon of a class comes before its hours');
          const margins = sidesIn(w, mark, 'margin');
          if ([margins.top, margins.left].some((value) => value.startsWith('-')) || ![undefined, 'none'].includes(declared(w, mark, 'translate'))) fail('The icon of a class is pulled over its hours');
          continue;
        }
        const size = (side: string) => pixels(w, declared(w, mark, side) ?? fail(`The icon declares no ${side}`), 0);
        const room = (side: 'right' | 'bottom' | 'left' | 'top', long: number) => {
          const offset = declared(w, mark, side);
          return offset !== undefined && pixels(w, sidesIn(w, node, 'padding')[side], 0) >= pixels(w, offset, 0) + long;
        };
        if (!room('right', size('width')) && !room('left', size('width')) && !room('bottom', size('height')) && !room('top', size('height'))) {
          fail('The icon of a class is laid over it with no room kept for it');
        }
      }
    }),
    step(`the days that move in the month of the ${P} are, one after the other and only, (.+)`, (w, days) => {
      const moved = session(w).moved;
      const found = cellsOf(w).flat().flatMap((cell) => {
        const delays = moved.filter((item) => cell.contains(item.node)).map((item) => item.delay);
        return delays.length ? [{ date: dateOf(w, cell), delay: Math.min(...delays) }] : [];
      });
      same(listed(found.map((item) => item.date)) || 'none', days, 'The days that move');
      found.forEach((item, at) => { if (at && !(item.delay > found[at - 1].delay)) fail(`${item.date} does not start after ${found[at - 1].date}`); });
    }),
    step(`no day of the month of the ${P} moves`, still),

    // ---------- The classroom ----------
    step(`the days of the classroom of the ${P} are headed "(.+)"`, (w, caption) => same(seen(w, captionOf(w)), caption, 'The line over the days')),
    step(`the classroom of the ${P} shows under "(.+)", in order and only, "(.+)"`, (w, week, days) => {
      const found = weeksOf(w).find((item) => item.name === week) ?? fail(`The classroom has no "${week}"`);
      for (const node of found.days) if (!shown(w, node)) fail('A day is not shown');
      same(listed(found.days.map((node) => dayLine(dayOf(w, node)))), days, week);
    }),
    step(`"(.+)" in the classroom of the ${P} reads that (A|B|<inside>) is in the classroom and (A|B|<away>) is on Webex`, (w, day, inside, away) => {
      const found = daysOf(w).filter((item) => item.label === day);
      if (found.length !== 1) fail(`${found.length} days read "${day}"`);
      same(found[0].room, inside, 'Who is in the classroom');
      same(found[0].away, away, 'Who is on Webex');
    }),
    step(`(A|B|<mine>) stands out from (A|B|<theirs>) in the days of the classroom of the ${P}, in the classroom and on Webex`, (w, mine, theirs) => {
      if (mine === theirs) fail('A division cannot stand out from itself');
      const looks = new Map<string, number>();
      for (const day of daysOf(w)) {
        const { floorColour, seats } = seatsOf(w, day.node);
        for (const seat of seats) {
          const fill = filledColour(w, seat.letter);
          const behind = fill ?? (seat.onFloor ? floorColour : filledColour(w, classroom(w)) ?? fail('The classroom has no ground'));
          // A filled letter outweighs any that is only written.
          const weight = (fill ? 100 : 0) + ratio(colourOf(w, seat.letter), behind);
          const key = `${seat.division === mine ? 'mine' : 'theirs'} ${seat.onFloor ? 'room' : 'away'}`;
          if (looks.has(key) && Math.abs(looks.get(key)! - weight) > 0.01) fail(`${seat.division} is not drawn the same way every day`);
          looks.set(key, weight);
        }
      }
      for (const where of ['room', 'away']) {
        const [a, b] = [looks.get(`mine ${where}`), looks.get(`theirs ${where}`)];
        if (a === undefined || b === undefined) fail(`Both divisions are not seen ${where}`);
        if (!(a! > b! * 1.2)) fail(`${mine} does not stand out from ${theirs} ${where === 'room' ? 'in the classroom' : 'on Webex'}`);
      }
    }),
    step(`the letter (A|B|<theirs>) on the gold of the classroom of the ${P} is #765000 or darker`, (w, division) => {
      const found = daysOf(w).flatMap((day) => {
        const { floorColour, seats } = seatsOf(w, day.node);
        return seats.filter((seat) => seat.onFloor && seat.division === division).map((seat) => ({ ink: colourOf(w, seat.letter), floorColour }));
      });
      if (!found.length) fail(`${division} is in the classroom on no day`);
      const [gold, darkest] = [coloursIn(CURSO_GOLD)[0], coloursIn(CURSO_OTHER_LETTER)[0]];
      for (const { ink, floorColour } of found) {
        if (hexOf(floorColour) !== CURSO_GOLD) fail(`The floor is ${hexOf(floorColour)}, not the gold`);
        if (ratio(ink, gold) < ratio(darkest, gold) - 0.005) fail(`The letter is ${hexOf(ink)}, lighter than ${CURSO_OTHER_LETTER}`);
      }
    }),
    step(`the days of the classroom of the ${P} go (one under the other, with the labels of the sides in view while they go by|from left to right, with A above the floor and B below it|<way>)`, (w, way) => {
      const weeks = weeksOf(w);
      const list = weeks[0].item.parentElement!;
      const days = weeks[1].days[0].parentElement!;
      const sides = sidesOfPage(w);
      if (way.startsWith('one under the other')) {
        if (laysInRow(w, list) || laysInRow(w, days)) fail('The days do not go one under the other');
        same(declared(w, sides, 'position') ?? 'static', 'sticky', 'The labels of the sides are');
        const top = pixels(w, declared(w, sides, 'top') ?? fail('The labels stick to no top'), 0);
        if (top < barHeight(w)) fail(`The labels stick at ${top}px, under the top bar`);
        if (!sides.parentElement!.contains(list)) fail('The labels leave before the days go by');
      } else if (way.startsWith('from left to right')) {
        if (!laysInRow(w, list) || !laysInRow(w, days)) fail('The days do not run from left to right');
        for (const day of daysOf(w)) {
          const { floor, seats } = seatsOf(w, day.node);
          for (const seat of seats.filter((item) => !item.onFloor)) {
            const above = Number(seat.row) < Number(floor.row);
            if (above !== (seat.division === 'A') || Number(seat.row) === Number(floor.row)) fail(`On ${day.label}, ${seat.division} is not ${seat.division === 'A' ? 'above' : 'below'} the floor`);
          }
        }
      } else fail(`Unknown way "${way}"`);
    }),
    step(`the sides of the classroom of the ${P} are labelled "(.+)", "(.+)" and "(.+)"`, (w, a, place, b) => {
      for (const node of Array.from(sidesBox(w, a, place, b).children)) if (!shown(w, node)) fail(`"${text(node)}" is not shown`);
    }),

    // ---------- The grid ----------
    step(`the grid of the ${P} is a table named "(.+)", with the weekdays "(.+)" and four bands`, (w, name, weekdays) => {
      const table = gridOf(w);
      const by = table.getAttribute('aria-labelledby');
      const found = by ? by.split(/\s+/).map((id) => text(w.document.getElementById(id))).join(' ') : table.getAttribute('aria-label') ?? text(table.querySelector('caption'));
      same(words(found), name, 'The name of the grid');
      same(listed(all(table, 'thead th').map((node) => seen(w, node))), weekdays, 'The weekdays');
      bandsOf(w);
    }),
    step(`band (\\S+) of the grid of the ${P} is headed "(.+)"`, (w, position, band) => {
      const head = nth(bandsOf(w), position, 'band').head;
      same(drawn(w, head), band, `Band ${position}`);
      const at = Number(position) - 1;
      same(band, cursoBand(code(w), at < 2 ? 'M' : 'T', at % 2), 'The hours of the spec');
    }),
    step(`the (first|second|<time>) bands of the morning and of the afternoon of the grid of the ${P} hold under (\\S+|<weekday>), in order and only, "(.+)"`, (w, time, weekday, list) => {
      const at = time === 'first' ? 0 : time === 'second' ? 1 : fail(`Unknown time "${time}"`);
      const day = weekdayAt(weekday);
      same(list, CURSO_GRID[at][day], 'The table of the spec');
      for (const band of [at, at + 2]) same(listed(linesIn(bandsOf(w)[band].cells[day]).map((node) => lineRead(w, node).line)), list, `Band ${band + 1} on ${weekday}`);
    }),
    step(`the marks of (.+) of the grid of the ${P} say that A is "(.+)" and that B is "(.+)"`, (w, line, a, b) => {
      const [, name, weekday] = /^((?:MAT0|EPA|COC) \d+–\d+) of (\S+)$/.exec(line) ?? fail(`"${line}" is no line of the grid`);
      const day = weekdayAt(weekday);
      const found = bandsOf(w).flatMap((band) => linesIn(band.cells[day])).filter((node) => lineRead(w, node).name === name);
      if (found.length !== 2) fail(`${found.length} lines read "${name}" on ${weekday}`);
      for (const node of found) {
        const read = lineRead(w, node);
        same(read.a, a, `What the mark of A of ${name} says`);
        same(read.b, b, `What the mark of B of ${name} says`);
      }
    }),
    step(`the lines highlighted in the grid of the ${P} are all in the bands of the (morning|afternoon|<shift>)`, (w, shift) => {
      if (shift !== 'morning' && shift !== 'afternoon') fail(`Unknown shift "${shift}"`);
      const found = highlighted(w);
      found.forEach((days, band) => {
        const mine = (band < 2) === (shift === 'morning');
        if (mine === !days.flat().length) fail(`Band ${band + 1} has ${days.flat().length} lines highlighted`);
      });
      if (found.flat(2).length !== 10) fail(`${found.flat(2).length} lines are highlighted`);
    }),
    step('under each weekday they are, in order and only, (.+); (.+); (.+); (.+); and (.+)', (w, ...wanted) => {
      const found = highlighted(w);
      wanted.forEach((list, day) => same(found.flatMap((band) => band[day]).join(' + '), list, `The highlight under ${CURSO_WEEKDAYS.en[day]}`));
    }),
    step(`every line of the grid of the ${P} reads as it did with M7A in view`, (w) => {
      const own = session(w);
      if (seen(w, titleOf(w)) === says(w).title('M7A')) fail('M7A is still in view');
      same(lineTexts(w).join(' | '), own.lines.join(' | '), 'The lines of the grid');
      for (const node of gridLines(w)) for (const pseudo of ['before', 'after'] as const) {
        const content = w.sheet.value(node, 'content', w.media, { pseudo });
        if (content !== undefined && !/^(none|normal|"")$/.test(content)) fail(`A line draws ${content}`);
      }
    }),
    step(`the (labels of the sides of the classroom|keys of the month|keys of the grid|icons of the classes|<decoration>) of the ${P} are hidden from assistive technology`, (w, decoration) => {
      const read: Record<string, () => Element[]> = {
        'labels of the sides of the classroom': () => Array.from(sidesOfPage(w).children),
        'keys of the month': () => Array.from(keyBoxes(w, 'month', listed(says(w).keys.month)).children),
        'keys of the grid': () => Array.from(keyBoxes(w, 'grid', listed(says(w).keys.grid)).children),
        'icons of the classes': () => cellsOf(w).flat().flatMap(classesIn).map(icon)
      };
      const found = (read[decoration] ?? fail(`Unknown decoration "${decoration}"`))();
      if (!found.length) fail(`The page has no ${decoration}`);
      for (const node of found) if (inTree(w, node) || !shown(w, node)) fail(`${node.tagName} "${text(node)}" is not decoration that shows`);
    }),

    // ---------- The four bits and the app ----------
    step(`the four bits of the ${P} read, in order and only, "(.+)"`, (w, list) => {
      same(bitLine(w), list, 'The four bits');
      // Each bit stands above what it says.
      for (const { item, bit, label } of bitsOf(w)) {
        const reversed = declared(w, item, 'flex-direction') === 'column-reverse';
        if (after(bit, label) === reversed || (/flex$/.test(declared(w, item, 'display') ?? '') && !/^column/.test(declared(w, item, 'flex-direction') ?? ''))) {
          fail(`"${text(bit)}" does not stand above "${text(label)}"`);
        }
      }
    }),
    step(`the address of the timetable of the ${P} reads "(.+)"`, (w, address) => same(addressOf(w), address, 'The address of the timetable')),
    step(`paragraph (\\S+) of the four bits of the ${P} reads "(.+)"`, (w, position, read) => {
      const found = all(bitsPart(w), 'p');
      if (found.length !== 2) fail(`${found.length} paragraphs`);
      same(seen(w, nth(found, position, 'paragraph')), read, `Paragraph ${position}`);
    }),
    step(`no text of the ${P} names (\\S+) any more`, (w, name) => {
      const document = open(w);
      const read = [document.title, document.body.textContent ?? '', ...all(document, 'meta[name="description"], [alt], [aria-label], [title]')
        .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))].join('\n');
      const at = read.search(new RegExp(`(?<![\\w])${name}(?![\\w])`));
      if (at >= 0) fail(`The page still names ${name}: "${words(read.slice(Math.max(0, at - 30), at + 40))}"`);
      if (seen(w, titleOf(w)) === says(w).title(name)) fail(`${name} is in view`);
    }),
    step(`the app of the ${P} shows the panel's capture "(.+)" in a window frame headed "(.+)"`, (w, capture, header) => {
      const frame = one(appPart(w), '.browser');
      const image = one(frame, 'img');
      same(image.getAttribute('alt') ?? '', capture, 'The capture');
      if (!shown(w, image) || !inTree(w, image)) fail('The capture is not shown');
      same(header, CURSO_APP_HEADER, 'The header of the spec');
      same(seen(w, one(frame, '.bar')), header, 'The header of the window');
      const file = normalize(new URL(image.getAttribute('src')!, w.dom.window.location.href).pathname.slice(1));
      if (file !== normalize(panel(ID).shots[0].src) || !existsSync(file)) fail(`The capture is ${file}, not the panel's`);
      h.sharedHeader(w, one(frame, '.bar'), 'window');
    }),
    step(`with a window (\\S+) pixels wide the sizes of the capture of the ${P} state (\\S+) pixels`, (w, width, drawnAt) => {
      w.setMedia({ width: Number(width) });
      const sizes = one(appPart(w), 'img').getAttribute('sizes') ?? fail('The capture has no sizes');
      const found = promisedBy(w, sizes);
      if (!(Math.abs(found - Number(drawnAt)) <= 4)) fail(`The sizes state ${Math.round(found)}px, not ${drawnAt}px`);
    }),

    // ---------- Contrast, scripts off ----------
    step(`every text of the ${P} reaches 4\\.5 to 1`, contrastEverywhere),
    step(`every text of the hero of the ${P} reaches 4\\.5 to 1`, (w) => contrast(w, hero(w))),
    step(`the field and the button of the ${P} are disabled`, (w) => {
      for (const node of [fieldOf(w), buttonOf(w)]) if (!node.disabled) fail(`The ${node.tagName.toLowerCase()} is not disabled`);
    }),
    step(`everything else on the ${P} is as with scripts`, (w) => {
      const running = createWorld();
      running.storage.set('lang', code(w));
      running.media = { ...w.media };
      running.openPage(ID, `https://reimon.dev/${code(w)}/${ID}/`);
      const [off, on] = [outsideOf(w), outsideOf(running)];
      const at = on.findIndex((item, index) => item !== off[index]);
      if (at >= 0 || off.length !== on.length) fail(`Without scripts the page differs: "${off[at]}" instead of "${on[at]}" (${off.length} pieces, ${on.length} with scripts)`);
    }),
    step(`pointing at the disabled field or button of the ${P} shows the ordinary pointer and lights nothing up`, (w) => {
      const hovered = (node: Element, property: string) => {
        const found = w.sheet.value(node, property, w.media, { state: 'hover' });
        return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
      };
      for (const control of [fieldOf(w), buttonOf(w)]) {
        if (!control.disabled) fail('A control is not disabled');
        let cursor: string | undefined;
        for (let at: Element | null = control; at && (cursor === undefined || cursor === 'inherit'); at = at.parentElement) cursor = hovered(at, 'cursor');
        if (![undefined, 'default', 'auto', 'inherit'].includes(cursor)) fail(`Over the ${control.tagName.toLowerCase()} the pointer is ${cursor}`);
        for (const property of ['background', 'background-color', 'border', 'border-color', 'color', 'box-shadow', 'filter', 'opacity', 'outline', 'text-decoration', 'transform']) {
          const [at, over] = [sheetValue(w, control, property), hovered(control, property)];
          if (at !== over) fail(`Under the pointer the ${control.tagName.toLowerCase()} changes its ${property}: ${over}`);
        }
      }
    })
  ];
  // All of them but the acts of the visitor only read the page.
  const reading = steps.map(({ pattern, run }) => (/^\^I |still answers/.test(pattern.source)
    ? { pattern, run }
    : { pattern, run: (w: World, ...values: string[]) => (w.sheet ? w.sheet.still(() => run(w, ...values)) : run(w, ...values)) }));
  return [...own, ...reading];
}

// ---------- What the pages' shared steps need of this page's texts (§7, R53) ----------

const RANGES = [...new Set(CURSO_GRID.flat().flatMap((cell) => cell.split(', ').map((line) => cursoLine(line).split(' ')[1])))];

/** What the page writes from its data and the course, and how it fills each text of the data that has a gap: null for the one that is not on the page. */
export function cursoTexts(language: Language) {
  const own = CURSO_SAYS[language];
  const month = cursoMonth(cursoGroup('M7A')!).flat().filter((day) => day !== null);
  const names = [own.days, ['A', 'B']] as const;
  const written = [
    ...month.flatMap((day) => [cursoDate(day, language), `${own.days[day.weekday]} ${cursoDate(day, language)}`, ...day.classes.flatMap((item) => [item.from, `${own.until} ${item.to}`, item.subject]),
      ...(day.turn ? [day.turn.subjects.join(' ')] : [])]),
    ...names[1].map((division) => own.home(division)),
    ...[1, 2, 3, 4, 5].map(own.week),
    ...RANGES,
    ...(['M', 'T'] as const).flatMap((shift) => [0, 1].map((time) => {
      const { practice, lecture } = cursoHours(shift);
      const said = language === 'es' ? ['prácticas', 'teorías'] : ['practice classes', 'lectures'];
      return `${said[0]} ${practice[time].join(` ${own.until} `)}, ${said[1]} ${lecture[time].join(` ${own.until} `)}`;
    })),
    ...cursoBits(cursoGroup('M7A')!),
    '/c/0001',
    'Python · Flask · Jinja · FullCalendar · JavaScript · Bootstrap · jQuery',
    ...CURSO_WITH_GAPS[language]
  ];
  const filled = (given: string) => {
    const wanted = given.replaceAll('`', '');
    if (wanted === CURSO_WRONG[language].replaceAll('`', '')) return null;
    if (!wanted.includes('{')) return given;
    const shape = new RegExp(`^${wanted.split(/\{\w+\}/).map((piece) => piece.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('.+')}$`);
    const found = CURSO_WITH_GAPS[language].map((item) => item.replaceAll('`', '')).filter((item) => shape.test(item)).sort((a, b) => a.length - b.length);
    return found[0] ?? fail(`"${wanted}" is filled with no value of M7A`);
  };
  return { written, filled };
}
