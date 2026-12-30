// The steps of the Tareas Hogar project page (R50): a page that behaves as one of the app's tasks, with a chore the visitor
// does in a row of the app, under the clock and the time zone a scenario sets. The row is found by what it holds and shows,
// its words are src/core's data and what a sentence does not say comes from oracle.ts. The steps every project page shares
// are project.ts's.
import { existsSync, readFileSync } from 'node:fs';
import { normalize } from 'node:path';
import { JSDOM } from 'jsdom';
import { panel } from '../../src/core/panels.mjs';
import { pageStrings, projectPage } from '../../src/core/pages.mjs';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { CLOCK_ZONES, HOME_ZONE, TAREAS_COLOURS, TAREAS_COMPLETION, TAREAS_LATER_TEXTS, TAREAS_PARTS, TAREAS_TYPEFACE_FILES, coloursIn, columnsOf, faded, hexOf, over, ratio } from '../oracle';
import { builtFile } from './built';
import { momentIn } from './clock';
import { faceOf } from './font-files';
import { sidesIn, turnsOf } from './layout';
import { animates, inAccessibilityTree, reachableByTab, shownElement, spokenText, transitions } from './pieces';
import { typesetting } from './typeset';
import { createWorld, keptByBrowser, placeOf, type PortfolioWorld } from './world';
import type * as Index from './index';

type World = PortfolioWorld;
type Language = 'es' | 'en';
type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };
type Helpers = Pick<typeof Index, 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'laysInRow' | 'inBothLanguages' | 'chapterColour' | 'textsReachContrast' | 'inkOf' | 'backdropsOf'>;
/** What the project pages' steps already measure. */
interface Shared { hasFocusRing: (w: World, node: Element) => boolean; touchTarget: (w: World, node: Element, what: string) => void }

const ID = 'tareas-hogar';
const P = 'Tareas Hogar project page';
const ORDINALS = ['first', 'second', 'third'];

const fail = (message: string): never => { throw new Error(message); };
const words = (value: string) => value.replace(/\s+/g, ' ').trim();
const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
const same = (actual: string, expected: string, what: string) => { if (actual !== expected) fail(`${what} reads "${actual}", not "${expected}"`); };
const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
const one = (root: ParentNode, selector: string) => {
  const found = all(root, selector);
  return found.length === 1 ? found[0] : fail(`${found.length} elements match ${selector}`);
};
const nth = <T,>(items: T[], at: string | number, what: string) => items[Number(at) - 1] ?? fail(`The page has no ${what} ${at}`);
const after = (first: Node, second: Node) => !!(first.compareDocumentPosition(second) & 4) && !first.contains(second);
const shown = (w: World, node: Element) => shownElement(w.sheet, node, w.media);
const sheetValue = (w: World, node: Element, property: string) => {
  const found = w.sheet.value(node, property, w.media);
  return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
};
// The nearest element that holds every one of them.
const holding = (nodes: Element[]) => {
  let found: Element = nodes[0] ?? fail('Nothing to hold');
  while (!nodes.every((node) => found.contains(node))) found = found.parentElement!;
  return found;
};
const childOf = (holder: Element, node: Element) => Array.from(holder.children).find((child) => child.contains(node)) ?? fail('A piece is not inside its holder');

// ---------- The page and its data ----------

const open = (w: World) => {
  if (w.kind !== 'page' || placeOf(w.dom.window.location.href).id !== ID) fail(`The ${P} is not open`);
  return w.document;
};
const data = () => projectPage(ID) ?? fail(`The page data has no ${ID} page`);
const code = (w: World): Language => (w.document.documentElement.lang === 'en' ? 'en' : 'es');
const languageOf = (name: string): Language => (name === 'Spanish' ? 'es' : name === 'English' ? 'en' : fail(`Unknown language "${name}"`));
const main = (w: World) => open(w).querySelector('main') ?? fail('The page has no main');
const part = (w: World, address: string) => open(w).querySelector(`main > section${address}`) ?? fail(`The page has no part ${address}`);
const hero = (w: World) => main(w).firstElementChild ?? fail('The page has no hero');
const copyOf = (w: World) => one(hero(w), 'h1').parentElement!;

// The words of the row in the page's language, from the data.
const chore = (w: World) => {
  const own = data().chore;
  const say = (pair: Record<Language, string>) => pair[code(w)];
  return {
    name: say(own.name), done: say(own.done), previous: say(own.previous), undo: say(own.undo), minimumAction: say(own.minimum.action),
    minimum: `${say(own.minimum.lead)} ${say(own.minimum.text)}`, backLead: say(own.back.lead),
    steps: (own.steps as Record<Language, string>[]).map(say),
    lines: (own.steps as Record<Language, string>[]).map((step, at) => `${say(at ? own.laterLead : own.stepLead)} ${say(step)}`),
    reasons: [...own.reasons.steps, own.reasons.whole, own.reasons.minimum].map(say),
    today: say(own.history.today), empty: say(own.history.empty)
  };
};

// ---------- The row, found by what it holds ----------

const choreOf = (w: World) => part(w, '#tarea');
const boxOf = (w: World) => one(choreOf(w), 'input[type="checkbox"]') as HTMLInputElement;
const historyHeading = (w: World) => one(choreOf(w), 'h3');
const historyOf = (w: World) => historyHeading(w).parentElement!;
const rowOf = (w: World) => holding([boxOf(w), historyOf(w)]);
// What a node shows: its text without what is out of view.
const seen = (w: World, node: Element): string => {
  const read = (item: Node): string => (item.nodeType === 3 ? item.textContent ?? '' : shown(w, item as Element) ? Array.from(item.childNodes).map(read).join('') : '');
  return words(read(node));
};
// The deepest elements of the row, out of its history, that show exactly this.
const reading = (w: World, spoken: string) => {
  const found = all(rowOf(w), '*').filter((node) => !historyOf(w).contains(node) && !node.contains(historyOf(w)) && shown(w, node) && seen(w, node) === spoken);
  return found.filter((node) => !found.some((other) => other !== node && node.contains(other)));
};
const theOne = (w: World, spoken: string) => {
  const found = reading(w, spoken);
  return found.length === 1 ? found[0] : fail(`The row reads "${spoken}" ${found.length} times`);
};
// Everything the row shows besides its history.
const inView = (w: World) => {
  const read = (node: Node): string => {
    if (node.nodeType === 3) return node.textContent ?? '';
    const item = node as Element;
    return item === historyOf(w) || !shown(w, item) ? '' : ` ${Array.from(item.childNodes).map(read).join('')} `;
  };
  return words(read(rowOf(w)));
};
const buttonsOf = (w: World) => (all(rowOf(w), 'button') as HTMLButtonElement[]).filter((node) => shown(w, node));
const buttonNamed = (w: World, name: string) => buttonsOf(w).find((node) => text(node) === name) ?? fail(`The row shows no button "${name}": ${buttonsOf(w).map(text)}`);
// Struck through by what draws it, up to the row.
const struck = (w: World, node: Element) => {
  for (let at: Element | null = node; at && at.tagName !== 'SECTION'; at = at.parentElement) {
    const decoration = `${sheetValue(w, at, 'text-decoration') ?? ''} ${sheetValue(w, at, 'text-decoration-line') ?? ''}`;
    if (/line-through/.test(decoration) || (at.matches('s, del, strike') && !/\bnone\b/.test(decoration))) return true;
  }
  return false;
};
// The texts the history shows under its heading, in order.
const historyTexts = (w: World) => {
  const found: string[] = [];
  const walker = open(w).createTreeWalker(historyOf(w), 4);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const holder = node.parentElement!;
    if (words(node.textContent ?? '') && !historyHeading(w).contains(holder) && shown(w, holder)) found.push(words(node.textContent ?? ''));
  }
  return found;
};

// ---------- What the visitor does, and what the page does about it ----------

const inTree = (w: World, node: Element) => node.isConnected && inAccessibilityTree(w.sheet, node, w.media);
// The live region a node is told through, and how: none when nothing above it is live.
const liveOf = (node: Element | null) => {
  for (let at = node; at; at = at.parentElement) {
    const role = at.getAttribute('role');
    const live = at.getAttribute('aria-live') ?? (role === 'alert' ? 'assertive' : role === 'status' || role === 'log' || at.tagName === 'OUTPUT' ? 'polite' : null);
    if (live) return live === 'off' ? undefined : { region: at, politeness: live };
  }
  return undefined;
};
const liveRegions = (w: World) => all(open(w), '[aria-live], [role="status"], [role="alert"], [role="log"], output').filter((node) => liveOf(node)?.region === node);
// The live regions those writes changed the text of.
const writtenRegions = (records: MutationRecord[]) => [...new Set(records.flatMap((record) => {
  const node = record.target.nodeType === 3 ? record.target.parentElement : (record.target as Element);
  return liveOf(node)?.region ?? [];
}))];

interface Act { announced: { said: string; politeness: string }[]; scrolls: string[] }
const acts = new WeakMap<World, Act>();

// The timers the page has set, run as they fall due.
const runTimers = (w: World) => {
  for (let count = 0; count < 50 && w.timers.queue.length; count += 1) w.withTimers(() => w.runTimer());
};

// One act of the visitor on the page, with what it wrote in a live region and what moved the page. Focus on a piece that is
// not rendered does not take, and a focused piece that goes out of view loses it, as in a browser.
function perform(w: World, change: () => void) {
  const { window } = w.dom;
  const before = new Set(liveRegions(w).filter((node) => inTree(w, node)));
  const from = w.writes().length;
  const scrolls: string[] = [];
  const element = window.HTMLElement.prototype;
  const real = { focus: element.focus, into: window.Element.prototype.scrollIntoView, to: window.scrollTo, by: window.scrollBy, scroll: window.scroll };
  element.focus = function focus(this: HTMLElement, options?: FocusOptions) {
    if (!shown(w, this)) return;
    if (!options?.preventScroll) scrolls.push(`focus on "${text(this) || this.tagName}" without preventScroll`);
    real.focus.call(this, options);
  };
  window.Element.prototype.scrollIntoView = function scrollIntoView(this: Element) { scrolls.push(`scrollIntoView of ${this.id || this.tagName}`); };
  for (const name of ['scrollTo', 'scrollBy', 'scroll'] as const) window[name] = () => { scrolls.push(name); };
  try {
    w.withTimers(change);
    runTimers(w);
  } finally {
    element.focus = real.focus;
    window.Element.prototype.scrollIntoView = real.into;
    Object.assign(window, { scrollTo: real.to, scrollBy: real.by, scroll: real.scroll });
  }
  const active = w.document.activeElement as HTMLElement | null;
  if (active && active !== w.document.body && !shown(w, active)) active.blur();
  const announced = writtenRegions(w.writes().slice(from)).filter((node) => before.has(node) && inTree(w, node))
    .map((node) => ({ said: spokenText(w.sheet, node, w.media), politeness: liveOf(node)!.politeness }));
  acts.set(w, { announced, scrolls });
}

/** `press "<button>"`, `check the box` or `uncheck the box`: the focus goes to the control first, then it is activated. */
function act(w: World, action: string) {
  const pressed = /^press "(.+)"$/.exec(action)?.[1];
  let control: HTMLElement;
  if (pressed !== undefined) control = buttonNamed(w, pressed);
  else {
    if (action !== 'check the box' && action !== 'uncheck the box') fail(`Unknown action "${action}"`);
    control = boxOf(w);
    if (!shown(w, control)) fail('The box is not shown');
    if ((control as HTMLInputElement).checked === (action === 'check the box')) fail(`The box is already ${action === 'check the box' ? 'checked' : 'unchecked'}`);
  }
  if ((control as HTMLInputElement).disabled) fail(`"${action}" is on a disabled control`);
  control.focus();
  perform(w, () => control.click());
}

const isFresh = (w: World) => {
  const own = chore(w);
  if (boxOf(w).checked) fail('The box is checked');
  theOne(w, own.lines[0]);
  if (own.steps.slice(1).some((step) => inView(w).includes(step))) fail(`The row shows a later step: ${inView(w)}`);
  if (struck(w, theOne(w, own.name))) fail('The name is struck');
  theOne(w, own.reasons[0]);
  same(historyTexts(w).join(' | '), own.empty, 'The history');
};

// From the fresh row, by its own controls, to the moment a sentence names.
function leave(w: World, how: string, ordinal: string) {
  const at = ORDINALS.indexOf(ordinal);
  if (at < 0) fail(`Unknown step "${ordinal}"`);
  isFresh(w);
  for (let count = 0; count < at; count += 1) act(w, `press "${chore(w).done}"`);
  if (how === 'completed') act(w, 'check the box');
  else if (how === 'completed as a minimum') act(w, `press "${chore(w).minimumAction}"`);
  else if (how !== 'open') fail(`Unknown moment "${how}"`);
}

/** Every moment of the row after its arrival, `look` reading the page at each, and the fresh row again. */
export function laterMoments(w: World, look: () => void) {
  const before = w.clock;
  w.clock = { zone: HOME_ZONE, now: momentIn(HOME_ZONE, TAREAS_COMPLETION.now) };
  try {
    const press = (name: string) => act(w, `press "${name}"`);
    for (const step of [1, 2]) { press(chore(w).done); look(); if (step === 2) act(w, 'check the box'); }
    look();
    act(w, 'uncheck the box');
    press(chore(w).minimumAction);
    look();
    press(chore(w).undo);
    press(chore(w).previous);
    press(chore(w).previous);
    isFresh(w);
  } finally { w.clock = before; }
}

export function tareasSteps(h: Helpers, shared: Shared): StepDefinition[] {
  const { declared, lengthDeclared, laysInRow } = h;
  const { facesOf, familyOf, weightOf, sizeOf, faceFor, textHolders, takesNone, groundOf, oneColourLabel } = typesetting(h);
  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });
  const zoneOf = (zone: string) => (CLOCK_ZONES.includes(zone) ? zone : fail(`Unknown time zone "${zone}"`));
  const setClock = (w: World, zone: string, now: string) => { w.clock = { zone: zoneOf(zone), now: momentIn(zone, now) }; };
  const columns = (w: World, node: Element) => (/grid$/.test(declared(w, node, 'display') ?? '') ? Math.max(1, columnsOf(declared(w, node, 'grid-template-columns') ?? '')) : 1);
  const inPlace = (w: World, nodes: Element[]) => {
    for (const node of nodes) for (const property of ['order', 'grid-area', 'grid-row', 'grid-row-start', 'float']) {
      if (declared(w, node, property) !== undefined) fail(`${node.className || node.tagName} is moved by ${property}`);
    }
  };
  const column = (w: World, node: Element) => /^column/.test(declared(w, node, 'flex-direction') ?? declared(w, node, 'flex-flow') ?? 'row');
  const reversed = (w: World, node: Element) => /reverse/.test(`${declared(w, node, 'flex-direction') ?? ''} ${declared(w, node, 'flex-flow') ?? ''} ${declared(w, node, 'flex-wrap') ?? ''} ${declared(w, node, 'direction') ?? ''}`);
  const END = /^(flex-end|end|right)$/;
  const filled = (w: World, node: Element) => coloursIn(declared(w, node, 'background-color') ?? declared(w, node, 'background') ?? '').some((colour) => colour[3] > 0);
  const fillOf = (w: World, node: Element) => hexOf(coloursIn(declared(w, node, 'background-color') ?? declared(w, node, 'background') ?? '').find((colour) => colour[3] === 1) ?? fail(`"${text(node)}" has no fill`));
  const inkColour = (w: World, node: Element) => hexOf(h.inkOf(w, node).colours[0]);

  // ---------- The step's buttons on a line of their own ----------

  const standsUnder = (w: World, last: string) => {
    const own = chore(w);
    const line = own.lines.flatMap((spoken) => reading(w, spoken))[0] ?? fail('The row shows no step');
    const buttons = buttonsOf(w).filter((node) => text(node) !== own.minimumAction);
    if (!buttons.length) fail('The step has no button');
    same(text(buttons.at(-1)!), last, 'The last button of the step');
    const box = holding([line, ...buttons]);
    const sentence = childOf(box, line);
    const items = [...new Set(buttons.map((node) => childOf(box, node)))];
    if (items.includes(sentence)) fail('The step\'s text and its buttons share a piece that no rule separates');
    if (items.some((item) => !after(sentence, item))) fail('A button comes before the step\'s text');
    for (const node of [box, sentence, ...items, ...buttons]) inPlace(w, [node]);
    if ([box, ...items].some((node) => reversed(w, node))) fail('The line is drawn backwards');
    const display = (node: Element) => declared(w, node, 'display') ?? (node.tagName === 'BUTTON' || node.tagName === 'SPAN' ? 'inline' : 'block');
    const flex = (node: Element) => /flex$/.test(display(node));
    const margin = (node: Element) => sidesIn(w, node, 'margin').left === 'auto';
    const wraps = flex(box) && !column(w, box);
    const grid = /grid$/.test(display(box));
    const takesTheLine = (node: Element) => declared(w, node, 'flex-basis') === '100%' || declared(w, node, 'width') === '100%' || /(^| )100%$/.test(declared(w, node, 'flex') ?? '')
      || declared(w, node, 'grid-column') === '1 / -1';
    // Under the text: in a row that wraps, the text takes the whole line; a stack holds the buttons as one piece.
    if (wraps) {
      if (!/\bwrap\b/.test(`${declared(w, box, 'flex-wrap') ?? ''} ${declared(w, box, 'flex-flow') ?? ''}`) || !takesTheLine(sentence)) fail('The buttons share a line with the step\'s text');
    } else if (grid) {
      if (columns(w, box) > 1 && (!takesTheLine(sentence) || items.length > 1)) fail('The buttons stand beside the step\'s text');
    } else if (!flex(box)) {
      if (!['block', 'flex', 'grid'].includes(display(sentence))) fail('The buttons follow the step\'s text on its line');
    }
    if ((flex(box) && column(w, box) || grid) && items.length > 1) fail('The buttons of the step stand one under the other');
    // Among themselves, on one line.
    for (const item of items) {
      if (item.tagName === 'BUTTON') continue;
      if ((flex(item) && column(w, item)) || (/grid$/.test(display(item)) && columns(w, item) < buttons.length)) fail('The buttons of the step stand one under the other');
      if (!flex(item) && !/grid$/.test(display(item)) && buttons.some((node) => !/^inline/.test(display(node)))) fail('Each button of the step takes a line');
    }
    // At the right end of that line.
    const first = items[0];
    const justified = (node: Element) => END.test(declared(w, node, 'justify-content') ?? '') || END.test(declared(w, node, 'justify-items') ?? '');
    const aligned = (node: Element) => END.test(declared(w, node, 'text-align') ?? '');
    const shrunk = (node: Element) => /^(fit|max)-content$/.test(declared(w, node, 'width') ?? '') || /^inline/.test(display(node));
    let atTheEnd: boolean;
    if (wraps) atTheEnd = margin(first) || justified(box) || (items.length === 1 && takesTheLine(first) && justified(first));
    else if (flex(box)) {
      const align = declared(w, first, 'align-self') ?? declared(w, box, 'align-items');
      atTheEnd = END.test(align ?? '') || margin(first) || ([undefined, 'stretch', 'normal'].includes(align) && (flex(first) ? justified(first) : aligned(first)));
    } else if (grid) {
      const side = declared(w, first, 'justify-self') ?? declared(w, box, 'justify-items');
      atTheEnd = END.test(side ?? '') || margin(first) || ([undefined, 'stretch', 'normal'].includes(side) && (flex(first) ? justified(first) : aligned(first)));
    } else {
      atTheEnd = first.tagName === 'BUTTON' ? aligned(box) : (margin(first) && shrunk(first)) || (flex(first) ? justified(first) : aligned(first) || aligned(box));
    }
    if (!atTheEnd) fail('The buttons do not stand at the right end of their line');
  };

  // ---------- The contrast of what is drawn faded ----------

  const fadedTextsReach = (w: World, container: Element) => {
    for (const node of textHolders(container).filter((item) => shown(w, item))) {
      let opacity = 1;
      let box: Element | null = null;
      for (let at: Element | null = node; at; at = at.parentElement) {
        if (![undefined, 'none'].includes(declared(w, at, 'filter'))) fail(`"${text(at).slice(0, 30)}" is drawn through a filter`);
        const own = declared(w, at, 'opacity');
        if (own === undefined || Number(own) === 1) continue;
        opacity *= Number(own);
        box = at;
      }
      if (!box) continue;
      const around = h.backdropsOf(w, box.parentElement!);
      for (const ink of h.inkOf(w, node).colours) for (const inside of h.backdropsOf(w, node)) for (const under of around) {
        const got = ratio(faded(over(ink, inside), under, opacity), faded(inside, under, opacity));
        if (got < 4.5) fail(`"${text(node).slice(0, 40)}" reaches ${got.toFixed(2)} to 1 as painted, at an opacity of ${opacity}`);
      }
    }
  };

  const chorePieces: Record<string, (w: World) => Element[]> = {
    'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
    label: (w) => all(hero(w), '.kicker'),
    title: (w) => all(hero(w), 'h1'),
    pitch: (w) => all(hero(w), '.pitch'),
    'headings of the parts': (w) => all(main(w), 'h2'),
    'name of the chore': (w) => reading(w, chore(w).name),
    'buttons of the chore': (w) => buttonsOf(w),
    technologies: (w) => [technologiesOf(w)],
    'buttons of the contact': (w) => all(part(w, '#contacto'), '.actions a'),
    'code of the language toggle': (w) => all(open(w), '[data-role="language-toggle"] > span')
  };
  const pieceCounts: Record<string, number> = { 'headings of the parts': 7, 'buttons of the chore': 2, 'buttons of the contact': 2 };

  // ---------- How it is made ----------

  const made = (w: World) => part(w, '#hecha');
  const technologiesOf = (w: World) => textHolders(made(w)).find((node) => text(node).includes(' · ')) ?? fail('No line names the technologies');
  const rules = (w: World) => Array.from(one(part(w, '#evidencia'), 'ul, ol').children);
  const removed = (w: World) => Array.from(one(part(w, '#fuera'), 'ul, ol').children);
  const checkOf = (item: Element) => all(item, '*').find((node) => text(node) === '✓') ?? fail('A removed feature has no check');
  const screens = (w: World) => Array.from(one(part(w, '#pantallas'), 'ul, ol').children);
  const startRows = (w: World) => Array.from(one(copyOf(w), 'ul').children);

  // ---------- The HTML of the build ----------

  const builtHtml = (language: Language) => {
    const { document } = new JSDOM(readFileSync(builtFile(ID, language), 'utf8')).window;
    for (const node of all(document, 'script, style')) node.remove();
    const texts: string[] = [];
    const walker = document.createTreeWalker(document.documentElement, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(words(node.textContent ?? ''));
    const attributes = all(document, '*').flatMap((node) => Array.from(node.attributes, (attribute) => words(attribute.value)));
    // A line may hold a word in an element of its own: each element is read whole too.
    const whole = all(document, '*').map((node) => words(node.textContent ?? ''));
    return [...texts, ...whole, ...attributes].filter(Boolean);
  };

  // What a visitor gets of the page outside the row: each shown piece with its own text, address and description.
  const outsideTheRow = (w: World) => all(open(w).body, '.topbar, .topbar *, main, main *').filter((node) => !rowOf(w).contains(node) && shown(w, node))
    .map((node) => [node.tagName, words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('')),
      node.getAttribute('href') ?? '', node.getAttribute('alt') ?? '', node.getAttribute('aria-label') ?? ''].join('|'));
  const jumps = (w: World) => {
    const found = all(open(w), 'main a[href^="#"]').map((link) => link.getAttribute('href')!);
    for (const address of found) if (!open(w).getElementById(address.slice(1))) fail(`The jump to ${address} leads nowhere`);
    return found;
  };

  const layoutOf = (w: World) => {
    const reason = chore(w).reasons.flatMap((spoken) => reading(w, spoken))[0] ?? fail('The row shows no reason');
    const aside = holding([reason, historyOf(w)]);
    const box = holding([boxOf(w), aside]);
    const item = childOf(box, aside);
    const content = childOf(box, theOne(w, chore(w).name));
    if (content === item || !after(content, item)) fail('The reason and the history do not follow the row');
    inPlace(w, [box, item, content, childOf(box, boxOf(w))]);
    const display = declared(w, box, 'display') ?? 'block';
    if (reversed(w, box)) fail('The row is drawn backwards');
    if (/flex$/.test(display)) return column(w, box) ? 'under' : /wrap/.test(`${declared(w, box, 'flex-wrap') ?? ''} ${declared(w, box, 'flex-flow') ?? ''}`) ? fail('The row wraps: where the reason stands cannot be decided') : 'beside';
    if (!/grid$/.test(display)) return 'under';
    const tracks = columns(w, box);
    const own = declared(w, item, 'grid-column');
    if (own === '1 / -1') return 'under';
    if (own !== undefined) return /^\d+$/.test(own) && Number(own) > 1 && Number(own) <= tracks ? 'beside' : fail(`grid-column: ${own} cannot be read`);
    const at = Array.from(box.children).indexOf(item);
    return at < tracks && at > 0 ? 'beside' : 'under';
  };

  return [
    // ---------- The clock ----------
    step('it is (<now>|\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}) where I am', (w, now) => setClock(w, HOME_ZONE, now)),
    step('it is (<now>|\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}) in (\\S+), where I am', (w, now, zone) => setClock(w, zone, now)),
    step('the clock reaches (.+)', (w, later) => {
      const clock = w.clock ?? fail('No clock was set');
      const now = momentIn(clock.zone, later);
      if (now < clock.now) fail(`${later} is before the time it was`);
      w.clock = { zone: clock.zone, now };
      // A visitor comes back to the tab: what the page does on its own then, it does at this time.
      runTimers(w);
      w.withTimers(() => w.document.dispatchEvent(new w.dom.window.Event('visibilitychange')));
    }),

    // ---------- Scripts ----------
    step(`the scripts of the ${P} are (<state>|off|still loading)`, (w, state) => {
      if (state === 'off') w.scriptsOff = true;
      else if (state === 'still loading') w.moduleHeld = true;
      else fail(`Unknown state "${state}"`);
    }),
    step(`the box and every button of the chore of the ${P} are disabled`, (w) => {
      const controls = all(choreOf(w), 'input, button') as HTMLInputElement[];
      if (!controls.includes(boxOf(w)) || controls.filter((node) => node.tagName === 'BUTTON' && shown(w, node)).length < 2) fail('The row has not its box and its buttons');
      for (const node of controls) if (!node.disabled) fail(`${text(node) || 'The box'} is not disabled`);
    }),
    step(`everything outside the chore of the ${P} is as with scripts, its jumps included`, (w) => {
      const running = createWorld();
      running.storage.set(STORAGE_KEYS.language, code(w));
      running.media = { ...w.media };
      running.openPage(ID);
      const [still, live] = [outsideTheRow(w), outsideTheRow(running)];
      const at = live.findIndex((item, index) => item !== still[index]);
      if (at >= 0 || still.length !== live.length) fail(`Without scripts the page differs: "${still[at]}" instead of "${live[at]}" (${still.length} pieces, ${live.length} with scripts)`);
      if (jumps(w).join() !== jumps(running).join() || !jumps(w).length) fail(`The jumps are ${jumps(w)}, with scripts ${jumps(running)}`);
    }),

    // ---------- The visitor's acts ----------
    step(`I leave the chore of the ${P} (<moment>)`, (w, moment) => {
      const found = /^(open|completed|completed as a minimum) at its (\S+) step$/.exec(moment) ?? fail(`Unknown moment "${moment}"`);
      leave(w, found[1], found[2]);
    }),
    step(`I leave the chore of the ${P} (open|completed|completed as a minimum) at its (\\S+) step`, leave),
    step(`I (.+) in the chore of the ${P}`, act),
    step(`I come back to the ${P} by (.+)`, (w, way) => {
      open(w);
      if (way === 'a reload') w.openPage(ID, w.dom.window.location.href, 'reload');
      else if (way === 'a change of language') perform(w, () => (one(open(w), '[data-role="language-toggle"]') as HTMLElement).click());
      else if (way === "the browser's back button, the page kept as I left it") perform(w, () => {
        // The same document, hidden and shown again from the browser's cache.
        for (const type of ['pagehide', 'pageshow']) {
          const event = new w.dom.window.Event(type);
          Object.defineProperty(event, 'persisted', { value: true });
          w.dom.window.dispatchEvent(event);
        }
      });
      else fail(`Unknown way "${way}"`);
    }),

    // ---------- What the row shows ----------
    step(`the chore of the ${P} is the one task "(.+)", with its checkbox named "(.+)"`, (w, name, checkbox) => {
      const boxes = all(main(w), 'input[type="checkbox"], [role="checkbox"]');
      if (boxes.length !== 1) fail(`The page has ${boxes.length} checkboxes`);
      const box = boxOf(w);
      const named = box.getAttribute('aria-label') ?? Array.from(box.labels ?? [], text).join(' ');
      same(words(named), checkbox, 'The name of the checkbox');
      if (!inTree(w, box) || !shown(w, box)) fail('The checkbox is not shown');
      same(chore(w).name, name, 'The task in the page data');
      theOne(w, name);
    }),
    step(`the chore of the ${P} is fresh: unchecked, at its first step and with the history empty`, isFresh),
    step(`the chore of the ${P} still answers`, (w) => {
      act(w, `press "${chore(w).done}"`);
      theOne(w, chore(w).lines[1]);
      if (inView(w).includes(chore(w).steps[2])) fail('One press moved two steps');
    }),
    step(`the chore of the ${P} is open and shows the one step "(.+)"`, (w, line) => {
      const own = chore(w);
      if (boxOf(w).checked) fail('The box is checked');
      if (struck(w, theOne(w, own.name))) fail('The name is struck through');
      theOne(w, line);
      const named = own.steps.filter((name) => inView(w).includes(name));
      if (named.length !== 1 || !line.endsWith(named[0])) fail(`The row shows ${named.length} steps: ${named.join(', ')}`);
      if (inView(w).includes(own.backLead)) fail(`An open row says "${own.backLead}"`);
    }),
    step(`the buttons of the step of the ${P} are, in order and only, (.+)`, (w, list) => {
      const wanted = Array.from(list.matchAll(/"([^"]+)"/g), ([, name]) => name);
      if (wanted.map((name) => `"${name}"`).join(' and ') !== list) fail(`"${list}" is no list of buttons`);
      const buttons = buttonsOf(w).filter((node) => text(node) !== chore(w).minimumAction);
      same(buttons.map(text).join(' | '), wanted.join(' | '), 'The buttons of the step');
      if (buttons.length) inPlace(w, buttons);
    }),
    step(`under the step of the ${P} the minimum reads "(.+)", with the button "(.+)"`, (w, minimum, button) => {
      const own = chore(w);
      const line = theOne(w, minimum);
      const current = own.lines.flatMap((spoken) => reading(w, spoken))[0] ?? fail('The row shows no step');
      if (!after(current, line)) fail('The minimum is not under the step');
      const mine = buttonNamed(w, button);
      if (!after(line, mine)) fail(`"${button}" does not follow the minimum`);
      if (holding([line, mine]).contains(current)) fail('The minimum and its button have no line of their own');
    }),
    step(`the reason beside the chore of the ${P} reads "(.+)"`, (w, reason) => {
      theOne(w, reason);
      const found = chore(w).reasons.filter((spoken) => reading(w, spoken).length);
      same(found.join(' | '), reason, 'The reason in view');
    }),
    step(`the chore of the ${P} is completed: its box checked, its name struck through, and neither step nor minimum in view`, (w) => {
      const own = chore(w);
      if (!boxOf(w).checked) fail('The box is not checked');
      if (!struck(w, theOne(w, own.name))) fail('The name is not struck through');
      for (const spoken of [...own.steps, own.minimum]) if (inView(w).includes(spoken)) fail(`The completed row shows "${spoken}"`);
      for (const node of buttonsOf(w)) if ([own.done, own.previous, own.minimumAction].includes(text(node))) fail(`The completed row keeps "${text(node)}"`);
    }),
    step(`the completed chore of the ${P} reads "([^"]+)"`, (w, back) => { theOne(w, back); }),
    step(`the completed chore of the ${P} reads "([^"]+)", with the button "([^"]+)"`, (w, back, undo) => {
      const line = theOne(w, back);
      if (!after(line, buttonNamed(w, undo))) fail(`"${undo}" does not follow the day`);
    }),
    step(`the thin bar of the completed chore of the ${P} is hidden from assistive technology`, (w) => {
      if (!boxOf(w).checked) fail('The row is not completed');
      const bars = all(rowOf(w), '*').filter((node) => !node.matches('input, button') && !node.querySelector('input, button') && !text(node) && shown(w, node)
        && (lengthDeclared(w, node, 'height') ?? Infinity) <= 8 && filled(w, node));
      if (bars.length !== 1) fail(`The completed row has ${bars.length} thin bars`);
      if (bars[0].getAttribute('aria-hidden') !== 'true' || inTree(w, bars[0])) fail('The bar is read by screen readers');
    }),

    // ---------- The history ----------
    step(`the history of the ${P}, headed "(.+)", reads "(.+)"`, (w, heading, empty) => {
      same(seen(w, historyHeading(w)), heading, 'The history\'s heading');
      same(historyTexts(w).join(' | '), empty, 'The history');
    }),
    step(`the history of the ${P} holds one completion, "(.+)"`, (w, entry) => {
      const own = chore(w);
      const found = historyTexts(w);
      const at = found.indexOf(own.name);
      if (at < 0 || found.lastIndexOf(own.name) !== at) fail(`The history reads ${found.join(' | ')}`);
      same(found.slice(0, at).join(' | '), own.today, 'What stands over the completion');
      same(found.slice(at + 1).join(' '), entry, 'The completion');
    }),
    step(`the history of the ${P} holds "(.+)" under "(.+)"`, (w, name, day) => {
      const found = historyTexts(w);
      const at = found.indexOf(name);
      if (at < 1 || found[at - 1] !== day) fail(`The history reads ${found.join(' | ')}`);
    }),
    step(`the history of the ${P} holds no completion`, (w) => {
      same(historyTexts(w).join(' | '), chore(w).empty, 'The history');
    }),

    // ---------- Motion and layout of the row ----------
    step(`nothing in the chore of the ${P} is animated`, (w) => {
      for (const node of [choreOf(w), ...all(choreOf(w), '*')]) {
        const drawn = w.sheet.value(node, 'transition-property', w.media, { pseudo: true });
        if (transitions(w.sheet, node, w.media) || animates(w.sheet, node, w.media) || (drawn !== undefined && !/^\s*none\s*$/.test(drawn))) fail(`${node.className || node.tagName} is animated`);
      }
    }),
    step(`the buttons of the step of the ${P} stand on a line of their own, under the step's text and at its right end, "(.+)" the last`, standsUnder),
    step(`the reason and the history of the ${P} stand (beside|under|<place>) the row`, (w, place) => {
      if (place !== 'beside' && place !== 'under') fail(`Unknown place "${place}"`);
      same(layoutOf(w), place, 'Where the reason and the history stand');
    }),

    // ---------- Keyboard and focus ----------
    step(`Tab goes through the chore of the ${P} in this order and no other: (.+)`, (w, controls) => {
      const found = all(choreOf(w), 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]').filter((node) => reachableByTab(w.sheet, node, w.media));
      if (all(open(w), '[tabindex]').some((node) => Number(node.getAttribute('tabindex')) > 0)) fail('The page sets an order of its own for Tab');
      inPlace(w, found);
      same(found.map((node) => (node === boxOf(w) ? 'the box' : `"${text(node)}"`)).join(', '), controls, 'What Tab goes through');
    }),
    step(`every control of the chore of the ${P} is a native button or checkbox`, (w) => {
      const found = all(choreOf(w), 'a[href], button, input, select, textarea, summary, [role="button"], [role="checkbox"], [role="link"], [tabindex], [onclick]');
      if (found.length < 2) fail('The row has no controls');
      for (const node of found) {
        if (!node.matches('button, input[type="checkbox"]') || node.hasAttribute('role')) fail(`${node.tagName} "${text(node)}" is no native button or checkbox`);
      }
    }),
    step(`focus is on (.+) in the chore of the ${P}`, (w, focus) => {
      const wanted = focus === 'the box' ? boxOf(w) : buttonNamed(w, /^"(.+)"$/.exec(focus)?.[1] ?? fail(`Unknown focus "${focus}"`));
      const active = w.document.activeElement;
      if (active !== wanted) fail(`Focus is on ${active === w.document.body ? 'the body' : `${active?.tagName} "${text(active)}"`}, not on ${focus}`);
    }),
    step(`the ${P} has not scrolled`, (w) => {
      const done = acts.get(w) ?? fail('Nothing was done');
      if (done.scrolls.length || w.scrolled.length) fail(`The page scrolled: ${[...done.scrolls, ...w.scrolled].join(', ')}`);
    }),

    // ---------- What is announced ----------
    step(`the ${P} has announced nothing`, (w) => {
      runTimers(w);
      const written = writtenRegions(w.writes()).filter((node) => inTree(w, node));
      if (written.length) fail(`On arrival the page announced ${written.map((node) => `"${spokenText(w.sheet, node, w.media)}"`).join(' and ')}`);
      if (liveRegions(w).some((node) => liveOf(node)!.politeness === 'assertive')) fail('The page has an assertive live region');
    }),
    step(`the ${P} announces, politely, "(.+)" and "(.+)"`, (w, line, reason) => {
      const done = acts.get(w) ?? fail('Nothing was done');
      if (liveRegions(w).some((node) => liveOf(node)!.politeness === 'assertive')) fail('The page has an assertive live region');
      const polite = done.announced.filter((item) => item.politeness === 'polite').map((item) => item.said);
      for (const wanted of [line, reason]) if (!polite.some((said) => said.includes(wanted))) fail(`"${wanted}" is not announced: ${polite.map((said) => `"${said}"`).join(', ') || 'nothing is'}`);
    }),

    // ---------- Access ----------
    step(`every text of the chore of the ${P} reaches 4\\.5 to 1`, (w) => {
      h.textsReachContrast(w, choreOf(w), 'The chore');
      fadedTextsReach(w, choreOf(w));
    }),
    step(`every control of the chore of the ${P} has a touch target of at least 44 by 44 pixels and a visible focus ring when focused`, (w) => {
      for (const node of [boxOf(w), ...buttonsOf(w)]) {
        const what = node === boxOf(w) ? 'The box' : `"${text(node)}"`;
        shared.touchTarget(w, node === boxOf(w) ? node.closest('label') ?? node : node, what);
        if (!reachableByTab(w.sheet, node, w.media)) fail(`${what} cannot be reached with Tab`);
        if (!shared.hasFocusRing(w, node)) fail(`${what} shows no focus ring`);
      }
    }),

    // ---------- Nothing kept, nothing sent ----------
    step(`the storage, the cookies, the address and the history of the browser are as they were on arrival`, (w) => {
      open(w);
      same(keptByBrowser(w), w.arrived, 'What the browser keeps');
    }),
    step(`the ${P} has sent nothing`, (w) => {
      runTimers(w);
      if (w.sent.length) fail(`The page sent ${w.sent.join(', ')}`);
      const outside = all(open(w), '[src], [srcset], form, link[href]').filter((node) => node.tagName === 'FORM' || /(^|[\s,])(https?:)?\/\//.test(`${node.getAttribute('src') ?? ''} ${node.getAttribute('srcset') ?? ''} ${node.matches('link') ? node.getAttribute('href') : ''}`));
      if (outside.length) fail(`The page holds ${outside[0].outerHTML.slice(0, 80)}`);
    }),

    // ---------- The HTML of the build ----------
    step(`no text of the HTML of the ${P} in (.+) reads "(.+)"`, (w, language, spoken) => {
      const own = languageOf(language);
      if (!TAREAS_LATER_TEXTS[own].includes(spoken)) fail(`"${spoken}" is none of the ten texts of a later moment`);
      for (const found of builtHtml(own)) {
        if (found === spoken) fail(`The HTML reads "${spoken}"`);
        if (/^(Paso|Step):/.test(found)) fail(`The HTML opens a line with "${found}"`);
      }
    }),
    step(`the HTML of the ${P} in (.+) carries every text of its page data but the ten of the later moments of the chore`, (w, language) => {
      const own = languageOf(language);
      const later = TAREAS_LATER_TEXTS[own];
      const texts = (node: unknown) => (pageStrings(node) as Record<Language, string>[]).map((pair) => words(pair[own].replaceAll('`', '')));
      const ofChore = texts(data().chore);
      for (const spoken of later) if (!ofChore.includes(spoken)) fail(`"${spoken}" is no text of the chore`);
      const read = builtHtml(own).join('\n');
      for (const wanted of texts(data())) if (!later.includes(wanted) && !read.includes(wanted)) fail(`The HTML does not carry "${wanted}"`);
    }),

    // ---------- Data ----------
    step(`the page data of the ${P} in src/core has the part "(.+)"`, (w, name) => {
      open(w);
      const found = (data() as unknown as Record<string, unknown>)[name];
      if (!found || typeof found !== 'object') fail(`The page data has no ${name}`);
    }),
    step(`the page data of the ${P} in src/core holds neither sections, figures nor a callout`, (w) => {
      open(w);
      for (const key of ['sections', 'figures', 'callout']) if (key in data()) fail(`The data holds ${key}`);
      const callout = panel(ID).callout;
      if ((pageStrings(data()) as Record<Language, string>[]).some((pair) => pair.es === callout.es || pair.en === callout.en)) fail('The data holds the panel\'s callout');
    }),

    // ---------- Grounds, colours and type ----------
    step(`the (.+) of the ${P} stands on (#[0-9a-f]{6}|<ground>)`, (w, name, ground) => {
      const node = name === 'top bar' ? one(open(w), '.topbar') : (() => {
        const at = TAREAS_PARTS.findIndex((item) => item.name === name);
        if (at < 0) fail(`Unknown part "${name}"`);
        return at ? part(w, TAREAS_PARTS[at].address) : hero(w);
      })();
      if (!TAREAS_COLOURS.includes(ground)) fail(`${ground} is no colour of the page`);
      same(groundOf(w, node, name).found, ground, `The ground of the ${name}`);
    }),
    step(`the (text of the pitch|text of the label|fill of the start's filled button|fill of the contact's filled button|<piece>) of the ${P} is (#[0-9a-f]{6}|<colour>)`, (w, piece, colour) => {
      const filledIn = (nodes: Element[], what: string) => {
        const found = nodes.filter((node) => filled(w, node));
        return found.length === 1 ? fillOf(w, found[0]) : fail(`${found.length} filled buttons ${what}`);
      };
      const read: Record<string, () => string> = {
        'text of the pitch': () => inkColour(w, one(hero(w), '.pitch')),
        'text of the label': () => inkColour(w, one(hero(w), '.kicker')),
        'fill of the start\'s filled button': () => filledIn(startRows(w).flatMap((row) => all(row, 'a')), 'in the start'),
        'fill of the contact\'s filled button': () => filledIn(all(part(w, '#contacto'), 'a'), 'in the contact')
      };
      if (!TAREAS_COLOURS.includes(colour)) fail(`${colour} is no colour of the page`);
      same((read[piece] ?? fail(`Unknown piece "${piece}"`))(), colour, `The ${piece}`);
    }),
    step(`the ${P} declares only the (\\S+) colour scheme to the browser, with (\\S+) as its theme colour`, (w, scheme, colour) => {
      same(one(open(w).head, 'meta[name="color-scheme"]').getAttribute('content') ?? '', scheme, 'The colour scheme it declares');
      same(one(open(w).head, 'meta[name="theme-color"]').getAttribute('content') ?? '', colour, 'The theme colour');
      if (one(open(w).head, 'meta[name="theme-color"]').hasAttribute('media')) fail('The theme colour holds for some preferences only');
      const declaredSchemes = [open(w).documentElement, open(w).body, ...all(open(w), 'main, main *')].flatMap((node) => sheetValue(w, node, 'color-scheme') ?? []);
      if (!declaredSchemes.length || declaredSchemes.some((found) => found !== scheme)) fail(`The page's styles declare ${[...new Set(declaredSchemes)].join(' and ') || 'no scheme'}`);
    }),
    step(`the ${P} sets its (.+) in (Atkinson Hyperlegible|JetBrains Mono|<typeface>), served from assets/fonts`, (w, piece, typeface) => {
      const nodes = (chorePieces[piece] ?? fail(`Unknown piece "${piece}"`))(w);
      if (nodes.length < (pieceCounts[piece] ?? 1)) fail(`The page has ${nodes.length} of the ${piece}`);
      for (const node of nodes) {
        if (!shown(w, node)) fail(`The ${piece} is not shown`);
        for (const holder of [node, ...textHolders(node)]) faceFor(w, holder, typeface);
      }
    }),
    step(`the ${P} takes Atkinson Hyperlegible in (\\d+|<weight>) from assets/fonts/(\\S+)`, (w, weight, file) => {
      open(w);
      const path = `assets/fonts/${file}`;
      if (TAREAS_TYPEFACE_FILES[weight] !== path) fail(`${path} is not the page's file of the weight ${weight}`);
      const faces = facesOf(w).filter((face) => face.file === path);
      if (faces.length !== 1 || faces[0].weight !== weight) fail(`${path} is declared as ${faces.map((face) => face.weight).join(', ') || 'nothing'}, not as ${weight}`);
      const { family } = faces[0];
      const others = facesOf(w).filter((face) => face.family === family && face.weight === weight);
      if (others.length !== 1) fail(`The weight ${weight} of ${family} comes from ${others.map((face) => face.file).join(' and ')}`);
      const named = faceOf(path);
      if (!named.family.startsWith('Atkinson Hyperlegible') || named.weight !== Number(weight)) fail(`${path} is ${named.family}, drawn at ${named.weight}`);
      if (!textHolders(main(w)).some((node) => shown(w, node) && familyOf(w, node) === family && weightOf(w, node) === Number(weight))) fail(`No text of the page is set in the weight ${weight}`);
    }),
    step(`no text of the (.+) is set in the typeface files of the ${P}`, (w, page) => takesNone(w, page, ID, Object.values(TAREAS_TYPEFACE_FILES))),

    // ---------- The hero ----------
    step(`the label of the ${P} is in one colour, with no chapter colour`, (w) => oneColourLabel(w, one(hero(w), '.kicker'), ID)),
    step(`the label of the ${P} is shown as it is written, not in capitals`, (w) => {
      const label = one(hero(w), '.kicker');
      for (const node of [label, ...all(label, '*')]) {
        for (const property of ['text-transform', 'font-variant', 'font-variant-caps']) {
          const found = w.sheet.inherited(node, property, w.media);
          if (found !== undefined && !/^(none|normal)$/.test(found)) fail(`The label is drawn with ${property}: ${found}`);
        }
      }
    }),
    step(`the title of the ${P} carries no logo`, (w) => {
      const title = one(open(w), 'h1');
      if (title.querySelector('img, svg, picture, i') || title.closest('a, figure')) fail('The title carries a picture');
      for (const node of [title, ...all(title, '*')]) {
        for (const pseudo of ['before', 'after'] as const) if (![undefined, 'none'].includes(w.sheet.value(node, 'content', w.media, { pseudo }))) fail('The title draws a mark');
        if (/url\(/.test(declared(w, node, 'background') ?? declared(w, node, 'background-image') ?? '')) fail('The title has a picture behind it');
      }
    }),
    step(`the header phone of the ${P} sits (at the right of|under|<place>) the copy`, (w, place) => {
      if (place !== 'at the right of' && place !== 'under') fail(`Unknown place "${place}"`);
      const figure = one(hero(w), 'figure');
      if (!figure.querySelector('.android')) fail('The header has no phone');
      const copy = copyOf(w);
      inPlace(w, [figure, copy]);
      if (!after(copy, figure) || figure.parentElement !== hero(w) || laysInRow(w, hero(w)) !== (place === 'at the right of') || reversed(w, hero(w))) fail(`The phone is not ${place} the copy`);
    }),
    step(`no phone of the ${P} is tilted`, (w) => {
      const phones = all(main(w), '.android');
      if (phones.length !== 3) fail(`The page has ${phones.length} phones`);
      for (const phone of phones) {
        const { x, y, z } = turnsOf(w, phone);
        if (x || y || z) fail(`A phone is turned ${x}, ${y}, ${z} degrees`);
      }
    }),
    step(`the captures of the ${P} are the same pictures in both languages`, (w) => {
      const found: Partial<Record<Language, string>> = {};
      open(w);
      h.inBothLanguages(w, (language) => {
        const sources = all(main(w), 'img').map((image) => image.getAttribute('src') ?? '');
        const folder = new URL(w.dom.window.location.href).pathname.slice(1);
        for (const source of sources) if (!existsSync(normalize(`${folder}${source}`))) fail(`${source} leads to no file`);
        if (sources.length !== 3 || new Set(sources).size !== 3) fail(`The page shows ${sources.join(', ')}`);
        found[language] = sources.join();
      });
      if (found.es !== found.en) fail(`The pictures are ${found.es} and ${found.en}`);
    }),
    step(`row (\\S+) of the start of the ${P} reads "(.+)" in bold and then "(.+)"`, (w, position, lead, line) => {
      if (startRows(w).length !== 2) fail(`The start has ${startRows(w).length} rows`);
      const row = nth(startRows(w), position, 'row of the start');
      const holder = textHolders(row).find((node) => !node.closest('a, button') && !node.matches('b, strong')) ?? fail('The row says nothing');
      same(seen(w, holder), `${lead} ${line}`, `Row ${position}`);
      const bold = holder.querySelector('b, strong');
      if (!bold || text(bold) !== lead || holder.textContent!.trimStart().indexOf(lead) !== 0) fail(`Row ${position} does not open on "${lead}" set apart`);
      if (weightOf(w, bold) < 600 || weightOf(w, holder) >= 600) fail(`"${lead}" is not in bold alone`);
    }),
    step(`the button of row (\\S+) of the start of the ${P} reads "(.+)", is (filled|outlined|<look>) and jumps to (\\S+)`, (w, position, label, look, address) => {
      const link = one(nth(startRows(w), position, 'row of the start'), 'a, button');
      same(seen(w, link), label, 'The button');
      same(link.getAttribute('href') ?? '', address, 'The button leads to');
      if (link.hasAttribute('target') || !open(w).getElementById(address.slice(1))) fail(`The jump does not land on ${address} in this tab`);
      if (look !== 'filled' && look !== 'outlined') fail(`Unknown look "${look}"`);
      if (filled(w, link) !== (look === 'filled')) fail(`The button is not ${look}`);
      const border = `${declared(w, link, 'border') ?? ''} ${declared(w, link, 'border-color') ?? ''}`;
      if (look === 'outlined' && (!/solid/.test(border) || !coloursIn(declared(w, link, 'border-color') ?? border).some((colour) => colour[3] > 0))) fail('The button has no outline');
    }),

    // ---------- The parts ----------
    step(`part (\\S+) of the ${P} has the address (\\S+) and the heading "(.+)"`, (w, position, address, heading) => {
      const found = nth(Array.from(main(w).children), position, 'part');
      same(`#${found.id}`, address, `Part ${position}'s address`);
      same(seen(w, one(found, 'h2')), heading, `Part ${position}'s heading`);
    }),
    step(`the lead of (\\S+) of the ${P} reads "(.+)"`, (w, address, lead) => {
      const found = part(w, address);
      const heading = one(found, 'h2');
      same(seen(w, all(found, 'p').find((node) => after(heading, node)) ?? fail(`${address} has no paragraph`)), lead, `The lead of ${address}`);
    }),
    step(`the ${P} holds, in order and only, the hero, the chore, the late date, the four rules, the screens, the removed features, how it is made and the contact`, (w) => {
      const found = Array.from(main(w).children);
      if (found.length !== TAREAS_PARTS.length || found.some((node) => node.tagName !== 'SECTION')) fail(`main holds ${found.map((node) => node.id || node.className || node.tagName).join(', ')}`);
      TAREAS_PARTS.forEach(({ name, address }, at) => {
        if (address ? `#${found[at].id}` !== address : !found[at].querySelector('h1')) fail(`Part ${at + 1} is not the ${name}`);
        if (!shown(w, found[at])) fail(`The ${name} is not shown`);
      });
      inPlace(w, found);
    }),
    step(`the hero copy of the ${P} holds, in order and only, the label, the title, the pitch and the two rows of the start`, (w) => {
      const children = Array.from(copyOf(w).children);
      const roles = children.map((node) => (node.matches('.kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch' : node.matches('ul, ol') && node.children.length === 2 ? 'rows' : node.tagName));
      same(roles.join(', '), 'label, title, pitch, rows', 'The copy holds');
      inPlace(w, children);
    }),
    step(`the ${P} has no section name lines, no figures and no callout`, (w) => {
      if (all(main(w), '.tag, .num, .figures, dl, .callout, [class*="callout"], [class*="facts"]').length) fail('The page has a name line, figures or a callout');
      const callout = panel(ID).callout[code(w)];
      if (text(main(w)).includes(callout)) fail('The page carries the panel\'s callout');
      // Each part after the hero opens on its heading: no line names it from above.
      for (const found of Array.from(main(w).children).slice(1)) {
        const first = textHolders(found).find((node) => shown(w, node)) ?? fail(`${found.id} says nothing`);
        if (!first.closest('h2')) fail(`#${found.id} opens on "${text(first)}", above its heading`);
      }
    }),

    // ---------- The late date ----------
    step(`the late date of the ${P} reads "(.+)" and, on the line under it, "(.+)", in the largest type of its part`, (w, due, ago) => {
      const late = part(w, '#atraso');
      const holders = textHolders(late).filter((node) => shown(w, node));
      const second = holders.find((node) => seen(w, node) === ago) ?? fail(`The part does not say "${ago}"`);
      const first = holders.find((node) => node !== second && words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('')) === due)
        ?? fail(`The part does not say "${due}"`);
      same(seen(w, first), first.contains(second) ? `${due} ${ago}` : due, 'The late date');
      if (!first.contains(second) && first.nextElementSibling !== second) fail(`"${ago}" does not follow the date`);
      const display = declared(w, second, 'display') ?? (/^(P|DIV)$/.test(second.tagName) ? 'block' : 'inline');
      if (!/^(block|flex|grid)$/.test(display) && second.previousElementSibling?.tagName !== 'BR') fail(`"${ago}" is on the date's line`);
      const largest = Math.min(sizeOf(w, first), sizeOf(w, second));
      for (const node of holders) if (node !== first && node !== second && sizeOf(w, node) >= largest) fail(`"${text(node).slice(0, 30)}" is as large as the late date: ${sizeOf(w, node)}px against ${largest}px`);
    }),
    step(`under the late date the ${P} reads "(.+)"`, (w, spoken) => {
      const late = part(w, '#atraso');
      const date = textHolders(late).find((node) => text(node).startsWith(data().late.line.due[code(w)])) ?? fail('The part has no late date');
      const found = all(late, 'p').filter((node) => after(date, node));
      same(found.map((node) => seen(w, node)).join(' | '), spoken, 'What stands under the late date');
    }),

    // ---------- The rules ----------
    step(`the rules of the ${P} are a list of four`, (w) => {
      if (rules(w).length !== 4 || rules(w).some((node) => node.tagName !== 'LI' || !shown(w, node))) fail(`The list holds ${rules(w).length} rules`);
    }),
    step(`rule (\\S+) of the ${P} reads "(.+)", then "(.+)" and then "(.+)"`, (w, position, rule, strength, line) => {
      const [title, ...rest] = Array.from(nth(rules(w), position, 'rule').children);
      same(seen(w, title ?? fail('An empty rule')), rule, `Rule ${position}`);
      same(rest.map((node) => seen(w, node)).join(' '), `${strength} ${line}`, `Rule ${position}'s evidence and text`);
    }),
    step(`under the rules the ${P} reads "(.+)"`, (w, closing) => {
      const found = one(part(w, '#evidencia'), 'ul, ol').nextElementSibling ?? fail('Nothing stands under the rules');
      same(seen(w, found), closing, 'What stands under the rules');
    }),

    // ---------- The screens ----------
    step(`the title and line of every app screen of the ${P} stand (beside|under|<place>) its phone`, (w, place) => {
      if (place !== 'beside' && place !== 'under') fail(`Unknown place "${place}"`);
      if (screens(w).length !== 2) fail(`${screens(w).length} app screens`);
      for (const screen of screens(w)) {
        const figure = one(screen, 'figure');
        const [title, line] = [one(screen, 'h3'), one(screen, 'p:not(figure p)')];
        const box = holding([figure, title, line]);
        const mine = childOf(box, figure);
        inPlace(w, [mine, childOf(box, title), childOf(box, line)]);
        if (!after(mine, childOf(box, title)) || !after(mine, childOf(box, line))) fail(`"${text(title)}" does not follow its phone`);
        if (laysInRow(w, box) !== (place === 'beside') || reversed(w, box)) fail(`"${text(title)}" does not stand ${place} its phone`);
        // Beside the phone, the title and the line are one piece: a row of three would set them beside each other.
        if (place === 'beside' && childOf(box, title) !== childOf(box, line)) fail('The title and line stand apart');
      }
    }),

    // ---------- What was removed ----------
    step(`the removed features of the ${P} are a list of three`, (w) => {
      if (removed(w).length !== 3 || removed(w).some((node) => node.tagName !== 'LI' || !shown(w, node))) fail(`The list holds ${removed(w).length} features`);
    }),
    step(`removed feature (\\S+) of the ${P} is "(.+)", struck through, with "(.+)"`, (w, position, name, why) => {
      const item = nth(removed(w), position, 'removed feature');
      const mine = textHolders(item).find((node) => text(node) === name) ?? fail(`Feature ${position} is not "${name}"`);
      if (!struck(w, mine)) fail(`"${name}" is not struck through`);
      const reason = textHolders(item).find((node) => text(node) === why) ?? fail(`Feature ${position} does not say "${why}"`);
      if (struck(w, reason)) fail(`"${why}" is struck through`);
      if (!shown(w, mine) || !shown(w, reason) || !after(mine, reason)) fail(`Feature ${position} does not show its name and then why`);
    }),
    step(`the check of removed feature (\\S+) of the ${P} is hidden from assistive technology`, (w, position) => {
      const check = checkOf(nth(removed(w), position, 'removed feature'));
      if (!shown(w, check) || check.getAttribute('aria-hidden') !== 'true' || inTree(w, check)) fail('The check is not a hidden decoration');
    }),

    // ---------- How it is made ----------
    step(`paragraph (\\S+) of how the app of the ${P} is made reads "(.+)"`, (w, position, spoken) => {
      const found = all(made(w), 'p').filter((node) => !node.querySelector('a') && node !== technologiesOf(w));
      if (found.length !== 2) fail(`${found.length} paragraphs`);
      same(seen(w, nth(found, position, 'paragraph')), spoken, `Paragraph ${position}`);
    }),
    step(`the technologies of the ${P} are one line and not chips, "(.+)"`, (w, list) => {
      const line = technologiesOf(w);
      same(seen(w, line), list, 'The line of technologies');
      // A name may sit in a span of its own, so it does not break, as long as nothing draws it apart from its line.
      if (line.matches('li')) fail('The technologies are an item of a list');
      for (const node of [line, ...all(line, '*')]) {
        if (node !== line && (node.tagName !== 'SPAN' || !['inline', undefined].includes(declared(w, node, 'display')))) fail('A technology is a piece of its own');
        if (filled(w, node) || /solid|dashed|dotted/.test(declared(w, node, 'border') ?? '')) fail('A technology is drawn as a chip');
        if (node !== line && ['padding', 'margin', 'border-radius'].some((property) => declared(w, node, property) !== undefined)) fail('A technology stands apart from its line');
      }
    }),
    step(`the links of how the app of the ${P} is made are, in order and only, "(.+)" to (\\S+) and "(.+)" to (\\S+)`, (w, repository, address, pipeline, page) => {
      const found = all(made(w), 'a').map((link) => `${seen(w, link)} to ${link.getAttribute('href')}`);
      same(found.join(' | '), `${repository} to ${address} | ${pipeline} to ${page}`, 'The links');
    })
  ];
}
