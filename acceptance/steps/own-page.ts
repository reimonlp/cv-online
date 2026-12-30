// What the two pages that behave as their app share, Tareas Hogar's (R50, tareas.ts) and Pyzza!'s (R55, pyzza.ts): how their
// pieces are read, what a visitor's act writes and moves, and the steps both say in the same words. What each page has of its
// own it hands over: its parts, its colours, its typefaces and the texts only a later moment shows.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { panel } from '../../src/core/panels.mjs';
import { pageStrings, projectPage } from '../../src/core/pages.mjs';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { coloursIn, faded, hexOf, over, ratio } from '../oracle';
import { builtFile } from './built';
import { inAccessibilityTree, shownElement, spokenText } from './pieces';
import { typesetting } from './typeset';
import { createWorld, keptByBrowser, placeOf, type PortfolioWorld } from './world';
import type * as Index from './index';

export type World = PortfolioWorld;
export type Language = 'es' | 'en';
export type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };
export type Helpers = Pick<typeof Index, 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'laysInRow' | 'inBothLanguages' | 'chapterColour' | 'textsReachContrast' | 'inkOf' | 'backdropsOf'>;

export const fail = (message: string): never => { throw new Error(message); };
export const words = (value: string) => value.replace(/\s+/g, ' ').trim();
export const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
export const same = (actual: string, expected: string, what: string) => { if (actual !== expected) fail(`${what} reads "${actual}", not "${expected}"`); };
export const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
export const one = (root: ParentNode, selector: string) => {
  const found = all(root, selector);
  return found.length === 1 ? found[0] : fail(`${found.length} elements match ${selector}`);
};
export const nth = <T,>(items: T[], at: string | number, what: string) => items[Number(at) - 1] ?? fail(`The page has no ${what} ${at}`);
export const after = (first: Node, second: Node) => !!(first.compareDocumentPosition(second) & 4) && !first.contains(second);
export const shown = (w: World, node: Element) => shownElement(w.sheet, node, w.media);
export const inTree = (w: World, node: Element) => node.isConnected && inAccessibilityTree(w.sheet, node, w.media);
export const sheetValue = (w: World, node: Element, property: string) => {
  const found = w.sheet.value(node, property, w.media);
  return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
};
// The nearest element that holds every one of them.
export const holding = (nodes: Element[]) => {
  let found: Element = nodes[0] ?? fail('Nothing to hold');
  while (!nodes.every((node) => found.contains(node))) found = found.parentElement!;
  return found;
};
export const childOf = (holder: Element, node: Element) => Array.from(holder.children).find((child) => child.contains(node)) ?? fail('A piece is not inside its holder');
export const code = (w: World): Language => (w.document.documentElement.lang === 'en' ? 'en' : 'es');
export const languageOf = (name: string): Language => (name === 'Spanish' ? 'es' : name === 'English' ? 'en' : fail(`Unknown language "${name}"`));
// What a node shows: its text without what is out of view.
export const seen = (w: World, node: Element): string => {
  const read = (item: Node): string => (item.nodeType === 3 ? item.textContent ?? '' : shown(w, item as Element) ? Array.from(item.childNodes).map(read).join('') : '');
  return words(read(node));
};

// ---------- What the visitor does, and what the page does about it ----------

// The live region a node is told through, and how: none when nothing above it is live.
export const liveOf = (node: Element | null) => {
  for (let at = node; at; at = at.parentElement) {
    const role = at.getAttribute('role');
    const live = at.getAttribute('aria-live') ?? (role === 'alert' ? 'assertive' : role === 'status' || role === 'log' || at.tagName === 'OUTPUT' ? 'polite' : null);
    if (live) return live === 'off' ? undefined : { region: at, politeness: live };
  }
  return undefined;
};
export const liveRegions = (w: World) => all(w.document, '[aria-live], [role="status"], [role="alert"], [role="log"], output').filter((node) => liveOf(node)?.region === node);

// The node a write of a live region was made on.
const writtenOn = (record: MutationRecord) => (record.target.nodeType === 3 ? record.target.parentElement : (record.target as Element));

/** Every text written, from the write `from` on, into a live region the reader can reach: the same text written again is one more. */
export const announcements = (w: World, from = 0) => w.writes().slice(from).flatMap((record) => {
  const live = liveOf(writtenOn(record));
  if (!live || !inTree(w, live.region)) return [];
  const said = words(record.type === 'childList' ? Array.from(record.addedNodes, (node) => node.textContent ?? '').join('') : record.target.textContent ?? '');
  return said ? [{ said, politeness: live.politeness }] : [];
});
export const noAssertiveRegion = (w: World) => {
  if (liveRegions(w).some((node) => liveOf(node)!.politeness === 'assertive')) fail('The page has an assertive live region');
};

/** One thing the page asked for that may move it: a focus, a scrollIntoView or a scroll of the window. */
export interface Scroll { kind: 'focus' | 'into' | 'window'; on?: Element; name?: string; args: unknown[] }
export interface Act { announced: { said: string; politeness: string }[]; scrolls: Scroll[] }
const acts = new WeakMap<World, Act>();
export const lastAct = (w: World) => acts.get(w) ?? fail('Nothing was done');

// The timers the page has set, run as they fall due.
export const runTimers = (w: World) => {
  for (let count = 0; count < 50 && w.timers.queue.length; count += 1) w.withTimers(() => w.runTimer());
};

// One act of the visitor on the page, with what it wrote in a live region and what may have moved the page. Focus on a piece
// that is not rendered does not take, and a focused piece that goes out of view loses it, as in a browser.
export function perform(w: World, change: () => void) {
  const { window } = w.dom;
  const before = new Set(liveRegions(w).filter((node) => inTree(w, node)));
  const from = w.writes().length;
  const scrolls: Scroll[] = [];
  const element = window.HTMLElement.prototype;
  const real = { focus: element.focus, into: window.Element.prototype.scrollIntoView, to: window.scrollTo, by: window.scrollBy, scroll: window.scroll };
  element.focus = function focus(this: HTMLElement, options?: FocusOptions) {
    if (!shown(w, this)) return;
    if (!options?.preventScroll) scrolls.push({ kind: 'focus', on: this, args: [options] });
    real.focus.call(this, options);
  };
  window.Element.prototype.scrollIntoView = function scrollIntoView(this: Element, ...args: unknown[]) { scrolls.push({ kind: 'into', on: this, args }); };
  for (const name of ['scrollTo', 'scrollBy', 'scroll'] as const) window[name] = ((...args: unknown[]) => { scrolls.push({ kind: 'window', name, args }); }) as typeof window.scrollTo;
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
  // The live regions those writes changed the text of.
  const written = [...new Set(w.writes().slice(from).flatMap((record) => liveOf(writtenOn(record))?.region ?? []))];
  const announced = written.filter((node) => before.has(node) && inTree(w, node))
    .map((node) => ({ said: spokenText(w.sheet, node, w.media), politeness: liveOf(node)!.politeness }));
  acts.set(w, { announced, scrolls });
}

// The write at which the visitor last came back to a page: what it announces after it.
const returns = new WeakMap<Document, number>();
export const announcedSinceBack = (w: World) => announcements(w, returns.get(w.document) ?? 0);

// ---------- The open page ----------

export function pageKit(id: string, name: string) {
  const P = `${name} project page`;
  const open = (w: World) => {
    if (w.kind !== 'page' || placeOf(w.dom.window.location.href).id !== id) fail(`The ${P} is not open`);
    return w.document;
  };
  const data = () => projectPage(id) ?? fail(`The page data has no ${id} page`);
  const main = (w: World) => open(w).querySelector('main') ?? fail('The page has no main');
  const part = (w: World, address: string) => open(w).querySelector(`main > section${address}`) ?? fail(`The page has no part ${address}`);
  const hero = (w: World) => main(w).firstElementChild ?? fail('The page has no hero');
  const copyOf = (w: World) => one(hero(w), 'h1').parentElement!;
  return { id, name, P, open, data, main, part, hero, copyOf };
}
export type Kit = ReturnType<typeof pageKit>;

export function measures(h: Helpers) {
  const { declared } = h;
  const { textHolders } = typesetting(h);
  const inPlace = (w: World, nodes: Element[]) => {
    for (const node of nodes) for (const property of ['order', 'grid-area', 'grid-row', 'grid-row-start', 'float']) {
      if (declared(w, node, property) !== undefined) fail(`${node.className || node.tagName} is moved by ${property}`);
    }
  };
  const reversed = (w: World, node: Element) => /reverse/.test(`${declared(w, node, 'flex-direction') ?? ''} ${declared(w, node, 'flex-flow') ?? ''} ${declared(w, node, 'flex-wrap') ?? ''} ${declared(w, node, 'direction') ?? ''}`);
  const filled = (w: World, node: Element) => coloursIn(declared(w, node, 'background-color') ?? declared(w, node, 'background') ?? '').some((colour) => colour[3] > 0);
  const fillOf = (w: World, node: Element) => hexOf(coloursIn(declared(w, node, 'background-color') ?? declared(w, node, 'background') ?? '').find((colour) => colour[3] === 1) ?? fail(`"${text(node)}" has no fill`));
  const inkColour = (w: World, node: Element) => hexOf(h.inkOf(w, node).colours[0]);

  // The contrast of what is drawn faded, by its own opacity or by that of what holds it.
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

  // A button that jumps within the page: what it reads, whether it is filled or outlined, and where it lands.
  const jumpButton = (w: World, link: Element, label: string, look: string, address: string) => {
    same(seen(w, link), label, 'The button');
    same(link.getAttribute('href') ?? '', address, 'The button leads to');
    if (link.hasAttribute('target') || !w.document.getElementById(address.slice(1))) fail(`The jump does not land on ${address} in this tab`);
    if (look !== 'filled' && look !== 'outlined') fail(`Unknown look "${look}"`);
    if (filled(w, link) !== (look === 'filled')) fail(`The button is not ${look}`);
    const border = `${declared(w, link, 'border') ?? ''} ${declared(w, link, 'border-color') ?? ''}`;
    if (look === 'outlined' && (!/solid/.test(border) || !coloursIn(declared(w, link, 'border-color') ?? border).some((colour) => colour[3] > 0))) fail('The button has no outline');
  };

  return { inPlace, reversed, filled, fillOf, inkColour, fadedTextsReach, jumpButton };
}

// The steps both pages say that name no page.
export const browserSteps: StepDefinition[] = [
  { pattern: /^the storage, the cookies, the address and the history of the browser are as they were on arrival$/, run: (w) => {
    if (w.kind !== 'page') fail('No project page is open');
    same(keptByBrowser(w), w.arrived, 'What the browser keeps');
  } }
];

/** What a page hands over to the steps both say. */
export interface OwnSpec {
  parts: { name: string; address: string }[];
  /** The box a part's name stands for, when the parts of the page are not all the names a sentence uses. */
  groundOf: (w: World, name: string) => Element;
  colours: string[];
  /** The pieces whose one colour a sentence states, by the words it uses. */
  pieceColours: Record<string, (w: World) => string>;
  typefaces: string[];
  typefaceFiles: string[];
  pieces: Record<string, (w: World) => Element[]>;
  pieceCounts: Record<string, number>;
  /** A check of the typeface of one text, where the faces the page declares are not all a sentence needs. */
  face?: (w: World, node: Element, typeface: string) => void;
  /** The part that says how the app is made. */
  made: string;
  /** What the visitor acts on: the rest of the page is the same with no script. */
  outside: { name: string; node: (w: World) => Element };
  /** §7: the texts only a later moment shows, per language. */
  later: Record<Language, string[]>;
  /** How the sentences about the HTML name those texts. */
  carried: string;
  /** The data's texts those are, and what else the HTML must not read. */
  exceptions: (language: Language) => string[];
  htmlMayRead: (found: string, language: Language) => void;
}

export function ownPageSteps(h: Helpers, kit: Kit, spec: OwnSpec): StepDefinition[] {
  const { id, P, open, data, main, part, hero } = kit;
  const { declared } = h;
  const typeset = typesetting(h);
  const { faceFor, textHolders, takesNone, groundOf } = typeset;
  const { filled } = measures(h);
  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });
  const escaped = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const made = (w: World) => part(w, spec.made);
  const technologiesOf = (w: World) => textHolders(made(w)).find((node) => text(node).includes(' · ')) ?? fail('No line names the technologies');

  // The HTML of the built page, with its scripts and styles gone: every text node, every element read whole (a line may hold a
  // word in an element of its own) and every attribute.
  const builtHtml = (language: Language) => {
    const { document } = new JSDOM(readFileSync(builtFile(id, language), 'utf8')).window;
    for (const node of all(document, 'script, style')) node.remove();
    const texts: string[] = [];
    const walker = document.createTreeWalker(document.documentElement, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(words(node.textContent ?? ''));
    const attributes = all(document, '*').flatMap((node) => Array.from(node.attributes, (attribute) => words(attribute.value)));
    const whole = all(document, '*').map((node) => words(node.textContent ?? ''));
    return [...texts, ...whole, ...attributes].filter(Boolean);
  };

  // What a visitor gets of the page outside what they act on: each shown piece with its own text, address and description.
  const outsideOf = (w: World) => all(open(w).body, '.topbar, .topbar *, main, main *').filter((node) => !spec.outside.node(w).contains(node) && shown(w, node))
    .map((node) => [node.tagName, words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('')),
      node.getAttribute('href') ?? '', node.getAttribute('alt') ?? '', node.getAttribute('aria-label') ?? ''].join('|'));
  const jumps = (w: World) => {
    const found = all(open(w), 'main a[href^="#"]').map((link) => link.getAttribute('href')!);
    for (const address of found) if (!open(w).getElementById(address.slice(1))) fail(`The jump to ${address} leads nowhere`);
    return found;
  };

  const comeBack: Record<string, (w: World) => void> = {
    'a reload': (w) => w.openPage(id, w.dom.window.location.href, 'reload'),
    'a change of language': (w) => {
      returns.set(w.document, w.writes().length);
      perform(w, () => (one(open(w), '[data-role="language-toggle"]') as HTMLElement).click());
    },
    // The same document, hidden and shown again from the browser's cache.
    "the browser's back button, the page kept as I left it": (w) => {
      returns.set(w.document, w.writes().length);
      perform(w, () => {
        for (const type of ['pagehide', 'pageshow']) {
          const event = new w.dom.window.Event(type);
          Object.defineProperty(event, 'persisted', { value: true });
          w.dom.window.dispatchEvent(event);
        }
      });
    }
  };

  return [
    // ---------- Scripts ----------
    step(`the scripts of the ${P} are (<state>|off|still loading)`, (w, state) => {
      if (state === 'off') w.scriptsOff = true;
      else if (state === 'still loading') w.moduleHeld = true;
      else fail(`Unknown state "${state}"`);
    }),
    step(`everything outside the ${spec.outside.name} of the ${P} is as with scripts, its jumps included`, (w) => {
      const running = createWorld();
      running.storage.set(STORAGE_KEYS.language, code(w));
      running.media = { ...w.media };
      running.openPage(id);
      const [still, live] = [outsideOf(w), outsideOf(running)];
      const at = live.findIndex((item, index) => item !== still[index]);
      if (at >= 0 || still.length !== live.length) fail(`Without scripts the page differs: "${still[at]}" instead of "${live[at]}" (${still.length} pieces, ${live.length} with scripts)`);
      if (jumps(w).join() !== jumps(running).join() || !jumps(w).length) fail(`The jumps are ${jumps(w)}, with scripts ${jumps(running)}`);
    }),
    step(`I come back to the ${P} by (.+)`, (w, way) => {
      open(w);
      (comeBack[way] ?? fail(`Unknown way "${way}"`))(w);
    }),

    // ---------- Nothing announced, nothing sent ----------
    step(`the ${P} has announced nothing`, (w) => {
      open(w);
      runTimers(w);
      const found = announcements(w);
      if (found.length) fail(`The page announced ${found.map((item) => `"${item.said}"`).join(' and ')}`);
      noAssertiveRegion(w);
    }),
    step(`the ${P} has sent nothing`, (w) => {
      open(w);
      runTimers(w);
      if (w.sent.length) fail(`The page sent ${w.sent.join(', ')}`);
      const outside = all(open(w), '[src], [srcset], form, link[href]').filter((node) => node.tagName === 'FORM' || /(^|[\s,])(https?:)?\/\//.test(`${node.getAttribute('src') ?? ''} ${node.getAttribute('srcset') ?? ''} ${node.matches('link') ? node.getAttribute('href') : ''}`));
      if (outside.length) fail(`The page holds ${outside[0].outerHTML.slice(0, 80)}`);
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
      const callout = panel(id).callout;
      if (callout && (pageStrings(data()) as Record<Language, string>[]).some((pair) => pair.es === callout.es || pair.en === callout.en)) fail('The data holds the panel\'s callout');
    }),

    // ---------- Grounds, colours and type ----------
    step(`the (.+) of the ${P} stands on (#[0-9a-f]{6}|<ground>)`, (w, name, ground) => {
      open(w);
      const node = spec.groundOf(w, name);
      if (!spec.colours.includes(ground)) fail(`${ground} is no colour of the page`);
      same(groundOf(w, node, name).found, ground, `The ground of the ${name}`);
    }),
    step(`the (${[...Object.keys(spec.pieceColours).map(escaped), '<piece>'].join('|')}) of the ${P} is (#[0-9a-f]{6}|<colour>)`, (w, piece, colour) => {
      open(w);
      if (!spec.colours.includes(colour)) fail(`${colour} is no colour of the page`);
      same((spec.pieceColours[piece] ?? fail(`Unknown piece "${piece}"`))(w), colour, `The ${piece}`);
    }),
    step(`the ${P} declares only the (\\S+) colour scheme to the browser, with (\\S+) as its theme colour`, (w, scheme, colour) => {
      same(one(open(w).head, 'meta[name="color-scheme"]').getAttribute('content') ?? '', scheme, 'The colour scheme it declares');
      same(one(open(w).head, 'meta[name="theme-color"]').getAttribute('content') ?? '', colour, 'The theme colour');
      if (one(open(w).head, 'meta[name="theme-color"]').hasAttribute('media')) fail('The theme colour holds for some preferences only');
      const declaredSchemes = [open(w).documentElement, open(w).body, ...all(open(w), 'main, main *')].flatMap((node) => sheetValue(w, node, 'color-scheme') ?? []);
      if (!declaredSchemes.length || declaredSchemes.some((found) => found !== scheme)) fail(`The page's styles declare ${[...new Set(declaredSchemes)].join(' and ') || 'no scheme'}`);
    }),
    step(`the ${P} sets its (.+) in (${[...spec.typefaces, '<typeface>'].join('|')}), served from assets/fonts`, (w, piece, typeface) => {
      open(w);
      const nodes = (spec.pieces[piece] ?? fail(`Unknown piece "${piece}"`))(w);
      if (nodes.length < (spec.pieceCounts[piece] ?? 1)) fail(`The page has ${nodes.length} of the ${piece}`);
      for (const node of nodes) {
        if (!shown(w, node)) fail(`The ${piece} is not shown`);
        for (const holder of [node, ...textHolders(node)]) (spec.face ?? faceFor)(w, holder, typeface);
      }
    }),
    step(`no text of the (.+) is set in the typeface files of the ${P}`, (w, page) => takesNone(w, page, id, spec.typefaceFiles)),
    step(`the label of the ${P} is shown as it is written, not in capitals`, (w) => {
      const label = one(hero(w), '.kicker');
      for (const node of [label, ...all(label, '*')]) {
        for (const property of ['text-transform', 'font-variant', 'font-variant-caps']) {
          const found = w.sheet.inherited(node, property, w.media);
          if (found !== undefined && !/^(none|normal)$/.test(found)) fail(`The label is drawn with ${property}: ${found}`);
        }
      }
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

    // ---------- The HTML of the build ----------
    step(`no text of the HTML of the ${P} in (.+) reads "(.+)"`, (w, language, spoken) => {
      const own = languageOf(language);
      if (!spec.later[own].includes(spoken)) fail(`"${spoken}" is none of the texts of a later moment`);
      for (const found of builtHtml(own)) {
        if (found === spoken) fail(`The HTML reads "${spoken}"`);
        spec.htmlMayRead(found, own);
      }
    }),
    step(`the HTML of the ${P} in (.+) carries every text of its page data but ${spec.carried}`, (w, language) => {
      const own = languageOf(language);
      const excepted = spec.exceptions(own);
      const read = builtHtml(own).join('\n');
      for (const pair of pageStrings(data()) as Record<Language, string>[]) {
        const wanted = words(pair[own].replaceAll('`', ''));
        if (!excepted.includes(wanted) && !read.includes(wanted)) fail(`The HTML does not carry "${wanted}"`);
      }
    })
  ];
}
