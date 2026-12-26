// The steps of the project pages (R48, R49, R50): `bdd-pipeline/index.html`, `germinator/index.html` and `tareas-hogar/index.html`, documents of the site of their own that
// open against the same storage as the portfolio. A page is read through its DOM and the stylesheets it links, never through the code that renders it; its texts are
// the ones of `src/core/pages.mjs`, the spec's data, and bdd-pipeline's case is compared with the panel's.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { JSDOM } from 'jsdom';
import { PROFILE, panel } from '../../src/core/panels.mjs';
import { PAGES, projectPage, pageStrings } from '../../src/core/pages.mjs';
import { BUILD, IMAGES, PUBLIC_LINKS, STORAGE_KEYS, hasForbiddenText, hasPhoneNumber } from '../../src/core/rules.mjs';
import { AGING_FIGURES, COUNT_KEYS, PHONE_PROPORTIONS, SCENARIO_COUNT, SPEED_ROWS, TAREAS_SAGE, isAbout, isPill, isRoundedSquare, over, ratio, barPercent, drawsNothing, isPositional, isSlate, lightFamily, passedOf, withoutNumber, coloursIn, rgbaOf, shadowBlur, splitList, columnsOf, hexOf, githubAddresses, isDarkInk, isFocusRing, isLightGround, isPublicAddress, lengthOf, namesEndpoint, splitSpaces, TOUCH_TARGET, CALENDAR_SHAPE, MARKED_DAY_END, MERGE_MARKS, facing, promisesEnough, sumOf, isLevel, keepsItsHeight, touches, writtenCounts } from '../oracle';
import { mediaMatches, parseStylesheet } from './css';
import { boxIn, column, pixels, sidesIn, turnsOf, windowIn } from './layout';
import { animates, inAccessibilityTree, reachableByTab, shownElement } from './pieces';
import { PROJECT_PAGES, SITE_ADDRESS, createWorld, pageAddress, placeOf, type PortfolioWorld } from './world';
import type * as Index from './index';

type World = PortfolioWorld;
type Language = 'es' | 'en';
type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };

/** The helpers of the portfolio's steps this file builds on (handed over by index.ts, which owns them). */
export type Helpers = Pick<typeof Index, 'query' | 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'sidesOf' | 'laysInRow' | 'ancestorsUntil' | 'readText'
  | 'languageCode' | 'inBothLanguages' | 'textsReachContrast' | 'chapterColour' | 'logoSize' | 'hexes' | 'inkOf' | 'backdropsOf' | 'print' | 'activate' | 'record' | 'sharedHeader' | 'panelId'>;

// What tells the two pages apart for the steps they share: the name the scenarios give each, its folder, its panel on the portfolio, the
// chapter of its label, the font-bearing piece set in JetBrains Mono and how many controls it has at least.
export const SUBJECTS = [
  { name: 'bdd-pipeline', id: 'bdd-pipeline', panel: 'bdd-pipeline', chapter: 'Software', mono: 'main code', controls: 10 },
  { name: 'Germinator', id: 'germinator', panel: 'germinator', chapter: 'Hardware', mono: 'main .tag', controls: 7 },
  { name: 'Tareas Hogar', id: 'tareas-hogar', panel: 'tareas-hogar', chapter: 'Software', mono: 'main .tag', controls: 7 },
  { name: 'Turnero', id: 'turnero', panel: 'turnero', chapter: 'UNLP', mono: 'main .tag', controls: 6 },
  // reiBOT's title is set in mono, as its panel's (R46); its section headings carry Space Grotesk.
  { name: 'reiBOT', id: 'reibot', panel: 'reibot', chapter: 'UNLP', mono: 'main .tag', controls: 6, display: 'main h2' },
  { name: 'Curso Inicial', id: 'curso-inicial', panel: 'curso-inicial', chapter: 'UNLP', mono: 'main .tag', controls: 6 },
  { name: 'Cinema CEFI', id: 'cinema', panel: 'cinema', chapter: 'UNLP', mono: 'main .tag', controls: 6 },
  // Pyzza!'s label names its chapter in the page language (R55): "Gastronomía" or "Food". Its title is the wordmark, in its own lettering (R13).
  { name: 'Pyzza!', id: 'pyzza', panel: 'pyzza', chapter: 'food', mono: 'main .tag', controls: 6, display: 'main h2' },
  { name: 'Centro de Estudiantes', id: 'centro-estudiantes', panel: 'centro-estudiantes', chapter: 'UNLP', mono: 'main .tag', controls: 10 },
  { name: 'Menú', id: 'menu', panel: 'menu', chapter: 'Software', mono: 'main .tag', controls: 8 }
];
// Where the pages built on a panel's captures (R49, R50, R57) keep what they share: the section of their app screens and how many,
// the section of their areas, which links bdd-pipeline, and how many areas it lists.
const APPS = {
  Germinator: { screens: '06', screenCount: 5, areas: '07', areaCount: 9 },
  'Tareas Hogar': { screens: '04', screenCount: 3, areas: '06', areaCount: 8 },
  'Menú': { areas: '06', areaCount: 5 }
} as Record<string, { screens?: string; screenCount?: number; areas: string; areaCount: number }>;
const appOf = (name: string) => APPS[name];
const subjectOf = (name: string) => SUBJECTS.find((page) => page.name === name)!;
type Subject = (typeof SUBJECTS)[number];
// A shared step is written once with `<page>` in its pattern, and stands for the same step of each page.
const PAGE_MARK = '<page>';

// Where each page that prints its figures as lines of text keeps them (a number in bold, then its words).
const FIGURE_LINES: Record<string, string> = {
  'bdd-pipeline': 'main .bd-checks > li', 'curso-inicial': 'main .ci-header > li', cinema: 'main .cn-marquee > li',
  'centro-estudiantes': 'main .cs-stats > li', turnero: 'main .tn-facts > li', 'tareas-hogar': 'main .th-facts > li', menu: 'main .mn-facts > li',
  germinator: 'main .gm-taps > li', reibot: 'main .rb-facts > li'
};

const SHARES = { half: 0.5, 'a tenth': 0.1 } as Record<string, number>;

export function projectSteps(h: Helpers): { steps: StepDefinition[]; printedPage: (w: World) => void } {
  const { query, words, fail, declared, lengthDeclared, laysInRow, readText, languageCode } = h;
  const idOf = (w: World) => (w.kind === 'page' && placeOf(w.dom.window.location.href).id) || fail('No project page is open');
  // Where the open page is served from, below the site's root: its own files are named from there.
  const folderOf = (w: World) => new URL(w.dom.window.location.href).pathname.slice(1);
  const data = (w: World) => projectPage(idOf(w)) ?? fail(`The page data has no ${idOf(w)} page`);
  const code = (w: World): Language => (w.document.documentElement.lang === 'en' ? 'en' : 'es');
  const dataSection = (w: World, id: string) => data(w).sections.find((item: { id: string }) => item.id === id)!;
  const open = (w: World) => (w.kind === 'page' ? w.document : fail('No project page is open'));
  const main = (w: World) => query(w, 'main');
  const all = (w: World, selector: string) => Array.from(open(w).querySelectorAll(selector));
  const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
  const same = (actual: string, expected: string, what: string) => { if (actual !== expected) fail(`${what} reads "${actual}", not "${expected}"`); };
  const position = (value: string) => Number(value) - 1;
  // The author's name, or one of its words, exactly as written: a scenario cannot look for a name that is no one's.
  const knowsName = (name: string) => { if (name !== PROFILE.name && !PROFILE.name.split(' ').includes(name)) fail(`"${name}" is not the author's name`); };

  // ---------- Where things are on the page ----------

  // Every page holds its sections as parts, named without a number.
  const parts = (w: World) => Array.from(main(w).querySelectorAll('section.part'));
  const onGerminator = (w: World) => idOf(w) === 'germinator';
  const onBddPage = (w: World) => idOf(w) === 'bdd-pipeline';
  const onCentroPage = (w: World) => idOf(w) === 'centro-estudiantes';
  const onCoursePage = (w: World) => idOf(w) === 'curso-inicial';
  const onCinemaPage = (w: World) => idOf(w) === 'cinema';
  const header = (w: World) => query(w, 'main .rb-hero, main .pz-hero, main .gm-hero, main .cs-hero, main .ci-hero, main .cn-hero, main .bd-hero, main .tn-hero, main .th-hero, main .mn-hero');
  const sections = (w: World) => Array.from(main(w).querySelectorAll('section'));
  // A section is found by its place among the parts.
  const section = (w: World, number: string) => parts(w)[position(number)] ?? fail(`The page has no section ${number}`);
  const nameLines = (w: World) => all(w, 'main .tag');
  const lastSection = (w: World) => Array.from(main(w).querySelectorAll('section')).at(-1) ?? fail('The page has no section');
  // What a figure of the header says: a line of text, or a line of Pyzza!'s menu.
  const figureOf = (w: World, at: string) => {
    // The pages whose figures run as text: each line a number in bold and its words (bdd-pipeline's run, Curso Inicial's band, Cinema CEFI's board, Centro de Estudiantes' lines, Turnero's printed facts, Tareas Hogar's and Menú's quiet lines, the taps of Germinator's trace and the facts of reiBOT's message).
    const bold = FIGURE_LINES[idOf(w)];
    if (bold) {
      const item = nth(all(w, bold), at, 'figure');
      const number = text(item.querySelector('b'));
      return { node: item, number, line: text(item).slice(number.length).trim() };
    }
    const dish = nth(all(w, 'main .pz-menu > div'), at, 'figure');
    return { node: dish, number: text(dish.querySelector('dd')), line: text(dish.querySelector('dt')) };
  };
  // The accent shows on the numbers of the figures, or on the sender of reiBOT's message, and on the name lines.
  const accentNodes = (w: World) => (onBddPage(w) ? [query(w, 'main h1 em'), query(w, 'main .bd-suite-head span')] : onGerminator(w) ? [...all(w, 'main .gm-taps > li > b'), query(w, 'main .gm-taps b'), query(w, 'main .tag')] : onCentroPage(w) ? [query(w, 'main .cs-stats b'), query(w, 'main .tag')] : onCoursePage(w) ? [query(w, 'main .ci-header b'), query(w, 'main .tag')] : onCinemaPage(w) ? [query(w, 'main .cn-strip h3'), query(w, 'main .cn-advisor .stages b')] : [query(w, 'main .rb-reply > .rb-from, main .pz-menu dd'), query(w, 'main .tag')]);
  // What a section says beside its heading: the paragraphs that are neither its name line nor part of a list or the figure.
  const paragraph = (node: Element) => {
    const found = Array.from(node.querySelectorAll('p')).filter((item) => !item.classList.contains('num') && !item.classList.contains('tag') && !item.classList.contains('ci-day') && !item.classList.contains('mn-note') && !item.closest('li, figure, .actions, .bd-suite, .mn-merge'));
    return found.length === 1 ? found[0] : fail(`Section "${text(node.querySelector('h2'))}" has ${found.length} paragraphs of its own`);
  };
  // A step as it reads: the sent bubble that repeats its command (reiBOT) is a piece of its own.
  const stepWords = (item: Element) => {
    const copy = item.cloneNode(true) as Element;
    copy.querySelectorAll('.rb-sent').forEach((bubble) => bubble.remove());
    return text(copy);
  };
  const stepsOf = (w: World, number = '02') => Array.from(section(w, number).querySelectorAll('ol > li')).filter((item) => !item.closest('figure'));
  const contact = (w: World) => query(w, '#contacto');
  const listOf = (w: World, number: string) => Array.from(section(w, number).querySelectorAll('li')).filter((item) => !item.closest('figure'));
  const nth = <T,>(items: T[], at: string, what: string) => items[position(at)] ?? fail(`The page has no ${what} ${at}`);

  // The panel on a portfolio of its own, in a language: what the page's case has to match.
  const panelIn = (language: Language) => {
    const world = createWorld();
    world.storage.set(STORAGE_KEYS.language, language);
    world.open();
    return world;
  };
  const allowedTexts = (w: World, language: Language) => {
    const found = new Set<string>();
    const clean = (value: string) => words(value.replaceAll('`', ''));
    const walk = (node: unknown) => {
      if (typeof node === 'string') found.add(clean(node));
      else if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === 'object') {
        const keys = Object.keys(node);
        if (keys.length === 2 && keys.includes('es') && keys.includes('en')) found.add(clean((node as Record<Language, string>)[language]));
        else Object.values(node).forEach(walk);
      }
    };
    walk(data(w));
    // The Germinator hero's spec rows and caption are the panel's data (R49, R41).
    if (idOf(w) === 'germinator') { walk(panel('germinator').specs); walk(panel('germinator').shots[0].caption); }
    // The Turnero's calls (R51): each section's place, "T01" to "T05", on the tile after the call's word (which is data); not a text of the data (D4).
    if (idOf(w) === 'turnero') data(w).sections.forEach((_: unknown, at: number) => found.add(`T${String(at + 1).padStart(2, '0')}`));
    return found;
  };

  // ---------- Layout the stylesheet declares ----------

  const columns = (w: World, node: Element) => {
    const display = declared(w, node, 'display') ?? '';
    return /grid$/.test(display) ? Math.max(1, columnsOf(declared(w, node, 'grid-template-columns') ?? '')) : 1;
  };
  // The size of text a node is set in, in px: its own, an ancestor's, or the size inside a `font` shorthand.
  const fontSize = (w: World, node: Element): number => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const own = lengthDeclared(w, at, 'font-size');
      if (own !== undefined) return own;
      const size = /(?:^|\s)(\d*\.?\d+px)(?:\/|\s|$)/.exec(declared(w, at, 'font') ?? '')?.[1];
      if (size) return parseFloat(size);
    }
    return 16;
  };
  const familyOf = (w: World, node: Element): string => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const own = declared(w, at, 'font-family');
      if (own) return own;
      const shorthand = declared(w, at, 'font');
      const family = shorthand && /\d(?:px|em|rem|%)(?:\/[^\s]+)?\s+(.+)$/.exec(shorthand)?.[1];
      if (family) return family;
    }
    return '';
  };
  // The least height of a control the stylesheet proves: a declared height, or its padding around one line of its text.
  const heightOf = (w: World, node: Element) => {
    const declaredHeight = Math.max(lengthDeclared(w, node, 'min-height') ?? 0, lengthDeclared(w, node, 'height') ?? 0);
    const size = fontSize(w, node);
    const line = declared(w, node, 'line-height');
    const lineHeight = line === undefined ? 1.15 * size : /^\d*\.?\d+$/.test(line) ? parseFloat(line) * size : (lengthDeclared(w, node, 'line-height') ?? 1.15 * size);
    const [top, , bottom] = h.sidesOf(w, node, 'padding');
    const [start, end = start] = splitSpaces(declared(w, node, 'padding-block') ?? '0').map((part) => lengthOf(part, w.media) ?? 0);
    return Math.max(declaredHeight, top + bottom + Math.max(start + end, 0) + lineHeight);
  };
  const widthOf = (w: World, node: Element) => Math.max(lengthDeclared(w, node, 'min-width') ?? 0, lengthDeclared(w, node, 'width') ?? 0);
  // R10: a control's touch target is at least 44 by 44; a text link is wider than that by its words, an icon only by its declared width.
  const touchTarget = (w: World, node: Element, what: string) => {
    if (heightOf(w, node) < TOUCH_TARGET) fail(`${what} is ${Math.round(heightOf(w, node))}px tall at most, under ${TOUCH_TARGET}px`);
    if (words(node.textContent ?? '').length < 4 && widthOf(w, node) < TOUCH_TARGET) fail(`${what} is ${widthOf(w, node)}px wide, under ${TOUCH_TARGET}px`);
  };
  const controlsOf = (w: World) => all(w, 'a[href], button').filter((node) => shownElement(w.sheet, node, w.media));
  const nameOf = (node: Element) => `"${words(node.textContent ?? '') || node.getAttribute('aria-label')}"`;

  // Whether the cascade gives a focused control a ring: the last rule for :focus-visible that matches it and sets an outline or a shadow.
  const hasFocusRing = (w: World, node: Element) => {
    const matching = parseStylesheet(w.cssSource).filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media))
      && rule.selectors.some((selector) => /:focus(-visible)?\b/.test(selector) && (() => {
        try { return node.matches(selector.replace(/:focus(-visible)?\b/g, '') || '*'); } catch { return false; }
      })()));
    const value = (property: string) => matching.filter((rule) => rule.declarations.has(property)).at(-1)?.declarations.get(property)?.value;
    const resolve = (raw: string | undefined) => (raw === undefined ? undefined : words(w.sheet.resolve(node, raw, w.media)));
    return isFocusRing(resolve(value('outline')), resolve(value('box-shadow')));
  };

  // ---------- What both pages, and their panels' buttons, are checked for ----------

  // A glow may be translucent: the ground names a colour whatever its alpha.
  const groundNames = (w: World, colours: string[]) => {
    const names = coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, open(w).body, property) ?? '').join(' ')).map(hexOf);
    for (const colour of colours) if (!names.includes(colour)) fail(`The page's ground names ${JSON.stringify(names)}, not ${colour}`);
  };
  const accentIs = (w: World, nodes: Element[], accent: string) => {
    for (const node of nodes) {
      const found = w.sheet.inherited(node, 'color', w.media);
      if (!h.hexes(coloursIn(found === undefined ? '' : w.sheet.resolve(node, found, w.media))).includes(accent)) fail(`${node.className || node.tagName} is not in the accent: ${found}`);
    }
  };
  const barIs = (row: Element, count: number, largest: number) => {
    const style = (row.querySelector('.track > *') ?? fail('The row has no bar')).getAttribute('style') ?? '';
    const percent = Number(/(?:--w|width)\s*:\s*([\d.]+)%/.exec(style)?.[1]);
    const expected = barPercent(count, largest);
    if (Number.isNaN(percent) || Math.abs(percent - expected) > 0.1) fail(`The bar is ${style || 'unset'}, not ${expected.toFixed(1)}%`);
  };
  const filledButton = (w: World, link: Element, colour: string) => {
    const fill = declared(w, link, 'background-color') ?? declared(w, link, 'background') ?? fail('The detail link has no fill');
    const painted = h.hexes(coloursIn(w.sheet.resolve(link, fill, w.media)));
    if (painted.length !== 1 || painted[0] !== colour) fail(`The detail link is filled with "${fill}", not only ${colour}`);
    if ((lengthDeclared(w, link, 'border-radius') ?? 0) <= 0) fail('The detail link has no rounded corners');
    if (declared(w, link, 'text-decoration') !== 'none') fail('The detail link is underlined like a text link');
    const padding = h.sidesOf(w, link, 'padding');
    const inline = splitSpaces(declared(w, link, 'padding-inline') ?? '').map((part) => lengthOf(part, w.media) ?? 0);
    if (Math.max(padding[1], ...inline) <= 0) fail('The fill is tight around the words, not a button');
  };
  const darkOnFill = (w: World, link: Element) => {
    if (!h.inkOf(w, link).colours.every(isDarkInk)) fail('The text of the detail link is not dark');
    h.textsReachContrast(w, link.parentElement!, 'The detail link');
  };

  // ---------- What a visitor gets when the page is open: a link, followed in the same tab ----------

  const leadsToOtherPage = (address: string, base: string) => {
    const url = new URL(address, base);
    if (url.origin !== new URL(SITE_ADDRESS).origin) return false;
    const [first] = url.pathname.replace(/^\/(es|en)\//, '/').split('/').filter(Boolean);
    return !!first && !/\./.test(first) && first !== 'assets' && first !== 'src' && !PROJECT_PAGES.includes(first);
  };
  const unknownPageIds = () => PAGES.map((page: { id: string }) => page.id).filter((id: string) => !PROJECT_PAGES.includes(id));

  // ---------- The printed page (R7, R48) ----------

  const printedPage = (w: World) => {
    if (w.media.type !== 'print') fail('The page is not printing');
    if (!/@media print[^{]*\{[\s\S]*@page\s*\{[^}]*size:\s*A4 portrait/.test(w.cssSource)) fail('The stylesheet sets no A4 portrait page for print');
    const root = open(w).documentElement;
    const body = open(w).body;
    for (const node of [root, body]) {
      const colours = coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, node, property) ?? '').join(' ')).filter((colour) => colour[3] > 0);
      if (colours.some((colour) => !isLightGround(colour))) fail(`The printed ${node.tagName.toLowerCase()} has a dark ground`);
    }
    // Every text printed outside the window frame and the logos is dark ink on a light ground.
    const holders = Array.from(body.querySelectorAll('*')).filter((node) => Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? ''))
      && shownElement(w.sheet, node, w.media) && !node.closest('figure, .bdd-mark, script, style'));
    if (!holders.length) fail('The page prints no text');
    for (const node of holders) {
      const { colours } = h.inkOf(w, node);
      if (colours.some((colour) => !isDarkInk(colour))) fail(`"${words(node.textContent ?? '').slice(0, 40)}" (${node.className || node.tagName}) prints in light ink`);
      if (h.backdropsOf(w, node).some((colour) => !isLightGround(colour))) fail(`"${words(node.textContent ?? '').slice(0, 40)}" (${node.className || node.tagName}) prints on a dark ground`);
    }
  };

  // ---------- Reaching a page, and the steps every project page shares (R48) ----------

  // Every anchor to an address opens where the sentence says: this tab, or a new one without the opener.
  const anchorsTo = (w: World, count: string, address: string, where: string) => {
    if (!/^in (the same tab|a new tab( without access to the opener)?)$/.test(where)) fail(`Unknown place "${where}"`);
    const found = all(w, 'a').filter((link) => link.getAttribute('href') === address);
    if (found.length !== Number(count)) fail(`${found.length} anchors to ${address}, not ${count}`);
    for (const link of found) {
      const outside = link.getAttribute('target') === '_blank' && (link.getAttribute('rel') ?? '').split(/\s+/).includes('noopener');
      if (where.startsWith('in a new tab') ? !outside : link.hasAttribute('target')) fail(`An anchor to ${address} opens ${outside ? 'a new tab' : 'in the wrong place'}`);
    }
  };

  const entrances = (page: Subject): StepDefinition[] => [
    { pattern: /^I open the <page> project page$/, run: (w) => w.openPage(page.id) },
    { pattern: /^I open the <page> project page with no stored language$/, run: (w) => { w.storage.delete(STORAGE_KEYS.language); w.openPage(page.id); } },
    { pattern: /^I open the <page> project page in (.+)$/, run: (w, name) => { w.storage.set(STORAGE_KEYS.language, languageCode(name)); w.openPage(page.id); } },
    { pattern: /^I activate the back link of the <page> project page$/, run: (w) => h.activate(w, query(w, '.topbar a')) },
    { pattern: /^the <page> project page is open in the same tab$/, run: (w) => {
      if (w.kind !== 'page' || idOf(w) !== page.id) fail(`This tab is at ${w.dom.window.location.href}`);
    } }
  ];
  // The texts of a page's data as the page shows them: the name lines carry no number (R52, R55).
  const ownPairs = (id: string) => (pageStrings(projectPage(id)) as Record<Language, string>[])
    .map((pair) => ({ es: withoutNumber(pair.es), en: withoutNumber(pair.en) }));
  // Every text of the open page is the page data's, in the language the sentence names.
  const everyText = (w: World, name: string) => {
    const language = languageCode(name);
    const other: Language = language === 'es' ? 'en' : 'es';
    if (code(w) !== language) fail(`The page is in ${code(w)}`);
    const document = open(w);
    const allowed = [...allowedTexts(w, language)];
    // The layout writes one text of its own: how many gates passed out of how many, counted from the gates (R61).
    const gates = data(w).sections.find((item: { cards?: unknown[] }) => item.cards)?.cards.length;
    const written = new Set(gates ? [passedOf(gates)] : []);
    // Menú's shopping list writes each item's name and its total as one line (R57): both are data.
    for (const need of data(w).sections.flatMap((section: { needs?: unknown[] }) => section.needs ?? []) as { name: Record<Language, string>; amount: string }[]) written.add(`${need.name[language]} ${need.amount}`);
    // Every text node on the page, but the case's own and reiBOT's chat, which come from the panel and have their steps, and the clock of a phone's status bar.
    const walker = document.createTreeWalker(document.body, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const holder = node.parentElement!;
      const spoken = words(node.textContent ?? '');
      if (!spoken || holder.closest('script, style, .loop, .narration, .wa, .sr-only, .android .status, .bd-ghost')) continue;
      // The language toggle shows the code of the language it leads to (R19).
      if (holder.closest('[data-role="language-toggle"]') && spoken === other.toUpperCase()) continue;
      if (!allowed.some((item) => item.includes(spoken)) && !written.has(spoken)) fail(`"${spoken}" is no text of the page data`);
    }
    const read = [document.title, words(document.body.textContent ?? ''), ...Array.from(document.querySelectorAll('[content], [alt], [aria-label], [title]'))
      .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))].join('\n');
    for (const [pair, wanted] of ownPairs(idOf(w)).map((item) => [item, words(item[language].replaceAll('`', ''))] as const)) {
      if (!read.includes(wanted)) fail(`The page does not show "${wanted}"`);
      const left = words(pair[other].replaceAll('`', ''));
      if (left !== wanted && left.length >= 8 && read.includes(left) && !allowed.some((item) => item.includes(left))) fail(`Untranslated: "${left}"`);
    }
  };
  const shared = (page: Subject): StepDefinition[] => [
    { pattern: /^I print the <page> project page$/, run: (w) => { open(w); h.print(w); } },
    { pattern: /^the <page> project page is in (.+)$/, run: (w, name) => {
      const expected = languageCode(name);
      if (code(w) !== expected || open(w).documentElement.lang !== expected) fail(`The page's lang is "${open(w).documentElement.lang}"`);
      same(text(query(w, '.topbar a')), data(w).back.label[expected], 'The back link');
      same(text(query(w, '.pitch')), data(w).pitch[expected], 'The pitch');
    } },
    { pattern: /^every text of the <page> project page is the (.+) text of its page data in src\/core$/, run: everyText },
    { pattern: /^the <page> project page loads nothing from outside the site$/, run: (w) => {
      if (BUILD.backend || BUILD.runtimeFetch || BUILD.thirdPartyScripts || BUILD.analytics || BUILD.externalFonts) fail('Runtime dependency');
      const outside = (address: string) => /^(https?:)?\/\//.test(address);
      for (const node of all(w, '[src], link[href], form[action]')) {
        const address = node.getAttribute('src') ?? node.getAttribute('href') ?? node.getAttribute('action') ?? '';
        if (outside(address)) fail(`The page loads ${address}`);
      }
      const scripts = all(w, 'script');
      if (!scripts.length || scripts.some((script) => !script.getAttribute('src'))) fail('The page has no script of its own, or one written inline');
      const entry = normalize(join(idOf(w), scripts[0].getAttribute('src')!.replace(/\?.*$/, '')));
      for (const [name, source] of [['the entry script', readFileSync(entry, 'utf8')], ['its stylesheets', w.cssSource]] as const) {
        if (/(?:https?:)?\/\/[\w.-]+\.[a-z]{2,}/i.test(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''))) fail(`${name} names an address outside the site`);
        if (/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b/.test(source)) fail(`${name} asks the network for something`);
      }
    } },
    { pattern: /^the <page> project page uses Space Grotesk, Inter and JetBrains Mono served from assets\/fonts$/, run: (w) => {
      const files = all(w, 'link[rel="stylesheet"][href]').map((link) => normalize(join(idOf(w), link.getAttribute('href')!.replace(/\?.*$/, ''))));
      const faces = files.flatMap((file) => Array.from(readFileSync(file, 'utf8').matchAll(/@font-face\s*\{[^}]*font-family:\s*"([^"]+)"[^}]*url\("([^"]+)"\)/g))
        .map((face) => ({ family: face[1], file: normalize(join(dirname(file), face[2])) })));
      for (const family of ['Space Grotesk', 'Inter', 'JetBrains Mono']) {
        const own = faces.filter((face) => face.family === family);
        if (!own.length) fail(`${family} is not declared by the page's stylesheets`);
        for (const face of own) if (!face.file.startsWith('assets/fonts/') || !existsSync(face.file)) fail(`${family} is served from ${face.file}`);
      }
      const body = open(w).body;
      for (const [node, family] of [[body, 'Inter'], [query(w, 'display' in page ? page.display : 'h1'), 'Space Grotesk'], [query(w, page.mono), 'JetBrains Mono']] as const) {
        const used = words(w.sheet.resolve(node, familyOf(w, node), w.media));
        if (!used.includes(family)) fail(`${node.tagName.toLowerCase()} is set in ${used || 'no declared font'}, not ${family}`);
      }
    } },
    { pattern: /^the <page> project page has a single main landmark$/, run: (w) => {
      if (all(w, 'main, [role="main"]').length !== 1) fail(`${all(w, 'main, [role="main"]').length} main landmarks`);
    } },
    { pattern: /^the <page> project page scrolls with no panel snapping$/, run: (w) => {
      for (const node of [open(w).documentElement, ...all(w, '*')]) {
        const type = w.sheet.value(node, 'scroll-snap-type', w.media);
        if (type !== undefined && !/^none\b/.test(type.trim())) fail(`${node.tagName.toLowerCase()}${node.className ? `.${node.className}` : ''} snaps (${type})`);
        const align = w.sheet.value(node, 'scroll-snap-align', w.media);
        if (align !== undefined && align.trim() !== 'none') fail(`${node.tagName.toLowerCase()}${node.className ? `.${node.className}` : ''} is a snap point (${align})`);
      }
    } },
    { pattern: /^the <page> project page is titled "(.+)"$/, run: (w, title) => same(open(w).title, title, 'The title') },
    { pattern: /^the <page> project page has the description "(.+)"$/, run: (w, description) => {
      same(query(w, 'meta[name="description"]').getAttribute('content') ?? '', description, 'The description');
      if (description !== data(w).description[code(w)]) fail('The description is not the page data');
    } },
    { pattern: /^the <page> project page has the site's favicon$/, run: (w) => {
      const own = normalize(join(idOf(w), query(w, 'link[rel="icon"]').getAttribute('href') ?? ''));
      const site = normalize(readFileSync('index.html', 'utf8').match(/<link rel="icon" href="\.\/([^"]+)"/)?.[1] ?? '');
      if (own !== site || !existsSync(own)) fail(`The favicon is ${own}, the site's is ${site}`);
    } },
    // ---------- Top bar and header ----------
    { pattern: /^the top bar of the <page> project page stays in view at the top while the page scrolls$/, run: (w) => {
      const bar = query(w, '.topbar');
      if (main(w).contains(bar)) fail('The top bar is inside the scrolling content');
      if (!['sticky', 'fixed'].includes(declared(w, bar, 'position') ?? '')) fail(`The top bar is ${declared(w, bar, 'position') ?? 'in the flow'}`);
      if (lengthDeclared(w, bar, 'top') !== 0) fail(`The top bar sits ${declared(w, bar, 'top')} from the top`);
    } },
    { pattern: /^the top bar of the <page> project page holds, in order, the back link and the language toggle$/, run: (w) => {
      const [back, toggle, ...rest] = Array.from(query(w, '.topbar').children);
      if (!back?.matches('a[href]') || !toggle?.matches('a[data-role="language-toggle"]') || rest.length) fail('The top bar is not the back link and the language toggle');
    } },
    { pattern: /^the back link of the <page> project page reads "(.+)" and leads to (\S+)$/, run: (w, back, address) => {
      const link = query(w, '.topbar a');
      same(text(link), back, 'The back link');
      same(link.getAttribute('href') ?? '', address, 'The back link leads to');
      if (address !== `../#${page.panel}`) fail(`${address} is not the address of the ${page.name} panel`);
    } },
    { pattern: /^the label of the <page> project page reads "(.+)"$/, run: (w, label) => same(text(query(w, '.kicker')), label, 'The label') },
    // The food chapter is named in the page language; the others by their own name (R4, R55).
    { pattern: /^"(.+)" in the label of the <page> project page has the colour of the (Software|Hardware|UNLP|food) chapter$/, run: (w, shown, chapter) => {
      if (chapter !== page.chapter) fail(`The ${page.name} panel is of the chapter ${page.chapter}, not ${chapter}`);
      if (chapter !== 'food' && shown !== chapter) fail(`"${shown}" is not the name of the ${chapter} chapter`);
      const mark = query(w, '.kicker .chapter');
      same(text(mark), shown, 'The chapter mark');
      if (mark.getAttribute('data-chapter') !== chapter.toLowerCase()) fail(`The mark is of the chapter ${mark.getAttribute('data-chapter')}`);
      const home = panelIn(code(w));
      const panelMark = home.document.querySelector(`#${page.panel} .chapter`) ?? fail('The panel marks no chapter');
      if (h.chapterColour(w, mark) !== h.chapterColour(home, panelMark)) fail(`The page's ${chapter} is ${h.chapterColour(w, mark)}, the panel's ${h.chapterColour(home, panelMark)}`);
    } },
    { pattern: /^the pitch of the <page> project page reads "(.+)"$/, run: (w, pitch) => same(text(query(w, '.pitch')), pitch, 'The pitch') },
    { pattern: /^the header button "(.+)" jumps to #(contacto|app-title|advisor-title|election-title) of the <page> project page$/, run: (w, label, target) => {
      const button = Array.from(header(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No header button "${label}"`);
      same(button.getAttribute('href') ?? '', `#${target}`, `The button "${label}" leads to`);
      if (button.hasAttribute('target') || !open(w).getElementById(target)) fail(`The jump does not land on #${target} in this tab`);
    } },
    { pattern: /^figure (\S+) of the <page> project page reads "(.+)" with "(.+)"$/, run: (w, at, number, line) => {
      const figure = figureOf(w, at);
      same(figure.number, number, `Figure ${at}`);
      same(figure.line, line, `Figure ${at}'s line`);
    } },
    // ---------- Sections ----------
    { pattern: /^the name lines of the <page> project page's sections read, in order, "(.+)"$/, run: (w, lines) => {
      same(nameLines(w).map(text).join(', '), lines, 'The name lines');
      if (parts(w).filter((node) => node.querySelector('.tag')).length !== data(w).sections.length) fail('The name lines do not belong to one section each');
    } },
    { pattern: /^no name line of the <page> project page carries a number$/, run: (w) => {
      if (!nameLines(w).length) fail('The page has no name lines');
      for (const line of nameLines(w)) if (/\d/.test(text(line))) fail(`"${text(line)}" carries a number`);
    } },
    { pattern: /^#(advisor-title) of the <page> project page is the heading of its section (.+)$/, run: (w, id, number) => {
      const heading = open(w).getElementById(id) ?? fail(`The page has no #${id}`);
      if (heading.tagName !== 'H2') fail(`#${id} is a ${heading.tagName}, not a heading of a section`);
      const found = parts(w).indexOf(heading.closest('section')!) + 1;
      same(String(found).padStart(2, '0'), number, `The section #${id} heads`);
    } },
    { pattern: /^the contact call to action closes the <page> project page, with no number and name line$/, run: (w) => {
      const last = lastSection(w);
      if (last.id !== 'contacto' || last.querySelector('.num, .tag')) fail('The page does not end on the call to action with no name line');
      if (nameLines(w).some((node) => last.contains(node))) fail('The call to action has a number');
    } },
    { pattern: /^the heading of section (.+) of the <page> project page reads "(.+)"$/, run: (w, number, heading) => same(text(section(w, number).querySelector('h2')), heading, `Section ${number}'s heading`) },
    { pattern: /^the (body|lead) of section (.+) of the <page> project page reads "(.+)"$/, run: (w, kind, number, body) => same(text(paragraph(section(w, number))), body, `The ${kind} of section ${number}`) },
    { pattern: /^step (.+) of section (\d+) of the <page> project page reads "(.+)", with "(.+)" in bold$/, run: (w, at, number, step, lead) => {
      const item = nth(stepsOf(w, number), at, 'step');
      same(stepWords(item), step, `Step ${at}`);
      const bold = item.querySelector('b, strong');
      if (!bold || text(bold) !== lead || !stepWords(item).startsWith(lead)) fail(`Step ${at} does not open with "${lead}" set apart`);
      if (!['B', 'STRONG'].includes(bold.tagName) && Number(declared(w, bold, 'font-weight') ?? 400) < 600) fail(`"${lead}" is not bold`);
    } },
    { pattern: /^the (.+) of the <page> project page is not printed$/, run: (w, piece) => {
      if (w.media.type !== 'print') fail('The page is not printing');
      // What paints on a printed page: a ground of its own in any colour, a gradient or an image.
      const grounds = (node: Element) => ['background', 'background-color', 'background-image'].map((property) => w.sheet.resolve(node, declared(w, node, property) ?? '', w.media)).join(' ');
      const paints = (node: Element) => coloursIn(grounds(node)).some((colour) => colour[3] > 0) || /gradient|url\(/.test(grounds(node));
      const darkGround = (node: Element) => coloursIn(grounds(node)).some((colour) => colour[3] > 0 && !isLightGround(colour));
      const named = (selector: string) => { const found = all(w, selector); return found.length ? found : fail(`The page has no ${piece}`); };
      // A glow is a colour the page's ground names or a shadow around a piece.
      const glowOf = (hex: string) => () => {
        for (const node of [open(w).documentElement, open(w).body]) if (h.hexes(coloursIn(grounds(node))).includes(hex)) fail(`The printed ${node.tagName.toLowerCase()} names the glow ${hex}`);
      };
      const noShadows = () => {
        for (const node of all(w, 'main *').filter((item) => !item.closest('figure, .bdd-mark'))) {
          const shadow = declared(w, node, 'box-shadow');
          if (shadow !== undefined && shadow !== 'none') fail(`${node.className || node.tagName} prints a shadow: ${shadow}`);
        }
      };
      const checks: Record<string, () => void> = {
        'red rings': () => { for (const node of named('main .rb-rings')) if (shownElement(w.sheet, node, w.media) && paints(node)) fail('The rings print'); },
        glow: () => { glowOf('#5a0d08')(); noShadows(); },
        'red glow': () => { glowOf('#dc3545')(); noShadows(); },
        'Python blue glow': () => { glowOf('#3776ab')(); noShadows(); },
        "dark ground of the bot's message": () => { for (const node of named('main .rb-reply')) if (withDescendants(node).some(darkGround)) fail('The bot\'s message prints on a dark ground'); },
        'dark ground of the sent bubbles': () => { for (const node of named('main .rb-sent')) if (darkGround(node)) fail('A sent bubble prints on a dark ground'); },
        'dark ground of the moderation notices': () => { for (const node of named('main .rb-notices li')) if (darkGround(node)) fail('A moderation notice prints on a dark ground'); }
      };
      if (checks[piece]) return checks[piece]();
      const selector = ({
        'language toggle': '[data-role="language-toggle"]',
        'header buttons': 'main > section:first-child .actions a, main .rb-hero .actions a, main .pz-hero .actions a',
        'buttons of the contact call to action': '#contacto .actions a',
        // reiBOT's phone prints its chat without the app's header and input bar, as the panel's (R46).
        'phone header': 'main .wa-head',
        'phone input bar': 'main .wa-input'
      } as Record<string, string>)[piece] ?? fail(`Unknown piece "${piece}"`);
      for (const node of named(selector)) if (shownElement(w.sheet, node, w.media)) fail(`The ${piece} is printed`);
    } },
    { pattern: /^the chips of section (\d+) of the <page> project page read, in order, "(.+)"$/, run: (w, number, chips) => same(Array.from(section(w, number).querySelectorAll('.chips li')).map(text).join(', '), chips, 'The chips') },
    { pattern: /^the contact call to action of the <page> project page has the address #contacto$/, run: (w) => {
      if (contact(w).tagName !== 'SECTION' || all(w, '#contacto').length !== 1) fail('#contacto is not one section');
    } },
    { pattern: /^the heading of the contact call to action of the <page> project page reads "(.+)"$/, run: (w, heading) => same(text(contact(w).querySelector('h2')), heading, 'The heading') },
    { pattern: /^the contact call to action of the <page> project page reads "(.+)"$/, run: (w, line) => same(text(paragraph(contact(w))), line, 'The call to action') },
    { pattern: /^the contact call to action of the <page> project page has a button "(.+)" to (\S+)$/, run: (w, label, address) => {
      const button = Array.from(contact(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No button "${label}"`);
      same(button.getAttribute('href') ?? '', address, `The button "${label}" leads to`);
    } },
    { pattern: /^no text, title, description or image alternative of the <page> project page names "(.+)"$/, run: (w, name) => {
      // The author's name, the host of the repositories, which a page with a private one must not name either (R51), or the name of the
      // repository of a page that links none (R53, R54).
      // The reel's host and the blank votes the Centro de Estudiantes page leaves out (R56).
      // The design notes' people and service key that the Menú page leaves out, and the figures that age and the words of what was
      // in progress that it no longer says (R57).
      if (!['github', 'ingreso_info_unlp', 'cine_cefi', 'reimonlp', 'imgur', 'instagram', 'blanco', 'Agus', 'service_role',
        '92', '145', 'casos de edición', 'simultaneous-editing', 'Cómo avanza', 'How it is going', '18 dic', '18 Dec', 'en desarrollo', 'pronto', 'soon'].includes(name)) knowsName(name);
      const document = open(w);
      const seen = [document.title, document.body.textContent ?? '', ...Array.from(document.querySelectorAll('meta[name="description"], [alt], [aria-label], [title]'))
        .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))].join('\n');
      if (seen.toLowerCase().includes(name.toLowerCase())) fail(`The page names "${name}": ${seen.slice(Math.max(0, seen.toLowerCase().indexOf(name.toLowerCase()) - 30), seen.toLowerCase().indexOf(name.toLowerCase()) + 40)}`);
    } },
    { pattern: /^no phone number is in the <page> project page's DOM$/, run: (w) => {
      if (hasPhoneNumber(open(w).documentElement.outerHTML) || all(w, 'a[href^="tel:"]').length) fail('A phone is in the DOM');
    } },
    // ---------- Links, facts, access ----------
    { pattern: /^the <page> project page has (\d+) anchors besides the language toggle$/, run: (w, count) => {
      const anchors = all(w, 'a:not([data-role="language-toggle"])');
      if (anchors.length !== Number(count) || anchors.some((link) => !link.getAttribute('href'))) fail(`${anchors.length} anchors`);
    } },
    // The Centro de Estudiantes page names the tab alone in its table: "in <tab>" (R56).
    { pattern: /^the <page> project page has (.+) anchors? to (\S+) that open in (<tab>)$/, run: (w, count, address, tab) => anchorsTo(w, count, address, `in ${tab}`) },
    { pattern: /^the <page> project page has (.+) anchors? to (\S+) that opens? (in the same tab|in a new tab without access to the opener|<where>)$/, run: (w, count, address, where) => anchorsTo(w, count, address, where) },    { pattern: /^the <page> project page names no endpoint$/, run: (w) => {
      const seen = [open(w).title, open(w).documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')].join('\n');
      if (namesEndpoint(seen)) fail(`The page names an endpoint: ${/.{0,30}(\/(admin|api|oauth|auth|login|graphql)|workers\.dev).{0,30}/i.exec(seen)?.[0]}`);
    } },
    { pattern: /^the <page> project page names no private repository$/, run: (w) => {
      const seen = open(w).documentElement.outerHTML;
      if (hasForbiddenText(seen)) fail('The page names a confidential address');
      for (const address of githubAddresses(seen)) if (!isPublicAddress(address, [...PUBLIC_LINKS, 'https://github.com/reimonlp/bdd-pipeline'])) fail(`The page names ${address}, which is no public link`);
    } },
    { pattern: /^text contrast of the <page> project page is at least 4.5 to 1 in both languages$/, run: (w) => {
      open(w);
      // The Curso Inicial ghost "16" is decorative and hidden from assistive technology (R53), exempt as the panels' ghosts are (R11).
      h.inBothLanguages(w, () => {
        h.textsReachContrast(w, w.document.body, 'The page', '.ci-ghost');
        // Those layers are drawn by a pseudo-element, which the reading of each text's ancestors does not reach.
        if (page.id === 'tareas-hogar') textsReachContrastOverBand(w, thHero(w), 'the stones');
        if (page.id === 'menu') textsReachContrastOverBand(w, query(w, 'main .mn-hero'), 'the band');
      });
    } },
    { pattern: /^every control and link of the <page> project page has a touch target of at least 44 by 44 pixels$/, run: (w) => {
      const controls = controlsOf(w);
      if (controls.length < page.controls) fail(`Only ${controls.length} controls and links`);
      for (const node of controls) touchTarget(w, node, nameOf(node));
    } },
    { pattern: /^every control and link of the <page> project page shows a visible focus ring when focused$/, run: (w) => {
      for (const node of controlsOf(w)) {
        if (!reachableByTab(w.sheet, node, w.media)) fail(`${nameOf(node)} cannot be reached with Tab`);
        if (!hasFocusRing(w, node)) fail(`${nameOf(node)} shows no focus ring`);
      }
    } },
    { pattern: /^every section of the <page> project page is printed whole$/, run: (w) => {
      if (w.media.type !== 'print') fail('The page is not printing');
      const parts = sections(w);
      // The header, the numbered sections and the call to action; the buttons of the header and of the call to action are not printed (R48).
      if (parts.length !== data(w).sections.length + 2) fail(`${parts.length} sections`);
      for (const part of parts) {
        if (!shownElement(w.sheet, part, w.media)) fail(`A section is not printed (${part.id || part.className})`);
        const [height, clip] = [declared(w, part, 'height') ?? declared(w, part, 'max-height'), declared(w, part, 'overflow') ?? ''];
        if (height !== undefined && height !== 'auto' && /hidden|clip/.test(clip)) fail(`A section is cut at ${height}`);
        for (const node of Array.from(part.querySelectorAll('*'))) {
          if (!Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')) || node.closest('[aria-hidden="true"], .sr-only, .actions, script, style')) continue;
          if (!shownElement(w.sheet, node, w.media)) fail(`"${readText(node).slice(0, 40)}" is not printed`);
        }
      }
    } }
  ];
  const named = (page: Subject, { pattern, run }: StepDefinition): StepDefinition => ({ pattern: new RegExp(pattern.source.replaceAll(PAGE_MARK, page.name)), run });
  // A shared step speaks of the page its sentence names: it fails when another one is open.
  const onItsPage = (page: Subject, step: StepDefinition) => named(page, { pattern: step.pattern, run: (w, ...values) => {
    if (idOf(w) !== page.id) fail(`The ${page.name} project page is not open`);
    step.run(w, ...values);
  } });

  // ---------- The steps of bdd-pipeline's own content, and of the portfolio around the pages ----------

  const pipeline: StepDefinition[] = [
    { pattern: /^I open the portfolio keeping what is stored$/, run: (w) => w.open() },
    { pattern: /^I activate the bdd-pipeline panel's detail link$/, run: (w) => h.activate(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]')) },
    // ---------- The document: title, description, favicon, nothing from outside, fonts ----------
    { pattern: /^dist\/ ships no project page other than bdd-pipeline\/, germinator\/, tareas-hogar\/, turnero\/, reibot\/, curso-inicial\/, cinema\/, pyzza\/, centro-estudiantes\/ and menu\/$/, run: () => {
      if (unknownPageIds().length) fail(`The data has pages for ${unknownPageIds()}`);
      const found: string[] = [];
      const walk = (directory: string) => {
        for (const entry of readdirSync(directory)) {
          const path = join(directory, entry);
          if (statSync(path).isDirectory()) { if (entry !== 'assets' && entry !== 'src') walk(path); } else if (entry === 'index.html') found.push(normalize(path).replace(`${BUILD.outputDir}/`, ''));
        }
      };
      walk(BUILD.outputDir);
      if (JSON.stringify(found.sort()) !== JSON.stringify(['', 'es/', 'en/'].flatMap((folder) => [`${folder}index.html`, ...PROJECT_PAGES.map((id) => `${folder}${id}/index.html`)]).sort())) fail(`dist/ ships the pages ${found}`);
    } },
    { pattern: /^no link of the (portfolio|bdd-pipeline project page) leads to a project page other than bdd-pipeline\/, germinator\/, tareas-hogar\/, turnero\/, reibot\/, curso-inicial\/, cinema\/, pyzza\/, centro-estudiantes\/ and menu\/$/, run: (w, where) => {
      if (where === 'portfolio' ? w.kind !== 'portfolio' : idOf(w) !== 'bdd-pipeline') fail(`The ${where} is not open`);
      for (const link of Array.from(w.document.querySelectorAll('a[href]'))) {
        if (leadsToOtherPage(link.getAttribute('href')!, w.dom.window.location.href)) fail(`A link leads to ${link.getAttribute('href')}`);
      }
    } },
    { pattern: /^the bdd-pipeline project page's ground is the slate #020617 with a #1e293b glow$/, run: (w) => groundNames(w, ['#020617', '#1e293b']) },
    { pattern: /^the accent of the bdd-pipeline project page is the emerald #34d399$/, run: (w) => accentIs(w, accentNodes(w), '#34d399') },
    { pattern: /^the title of the bdd-pipeline project page is a first-level heading reading "bdd-pipeline" with "pipeline" in the accent$/, run: (w) => {
      const headings = all(w, 'h1');
      if (headings.length !== 1) fail(`${headings.length} first-level headings`);
      same(text(headings[0]), 'bdd-pipeline', 'The title');
      const accent = Array.from(headings[0].querySelectorAll('em, span, strong')).find((node) => text(node) === 'pipeline') ?? fail('"pipeline" is not set apart in the title');
      if (headings[0].textContent?.replace(/\s+/g, '') !== 'bdd-pipeline' || !accent) fail('The title is not "bdd-" and "pipeline"');
    } },
    { pattern: /^the logo of the bdd-pipeline project page is decorative, with an empty text alternative$/, run: (w) => {
      const mark = query(w, 'main .bdd-mark');
      const images = Array.from(mark.querySelectorAll('img'));
      if (!images.length || images.some((image) => image.getAttribute('alt') !== '')) fail('A plate of the logo has a text alternative');
      if (mark.getAttribute('role') === 'img' || mark.hasAttribute('aria-label') || mark.hasAttribute('title')) fail('The logo is named');
      if (mark.closest('a, button')) fail('The logo is a control');
    } },
    { pattern: /^the logo of the bdd-pipeline project page is shown (.+)px wide$/, run: (w, width) => h.logoSize(w, query(w, 'main .bdd-mark'), Number(width)) },
    { pattern: /^the header button "(.+)" links to (\S+) in a new tab without access to the opener$/, run: (w, label, address) => {
      const button = Array.from(header(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No header button "${label}"`);
      same(button.getAttribute('href') ?? '', address, `The button "${label}" leads to`);
      if (button.getAttribute('target') !== '_blank' || !(button.getAttribute('rel') ?? '').split(/\s+/).includes('noopener')) fail('The button does not open a new tab without the opener');
    } },
    { pattern: /^the steps of section 02 of the bdd-pipeline project page show "(.+)" as code$/, run: (w, roles) => {
      same(stepsOf(w).flatMap((item) => Array.from(item.querySelectorAll('code')).map(text)).join(', '), roles, 'The code in the steps');
    } },
    { pattern: /^gate card (.+) of the bdd-pipeline project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      const card = nth(listOf(w, '03'), at, 'gate card');
      same(text(card.querySelector('h3')), title, `Gate card ${at}'s title`);
      same(text(card.querySelector('p')), line, `Gate card ${at}'s line`);
    } },
    { pattern: /^speed row (.+) of the bdd-pipeline project page has the code tag "(.+)" and reads "(.+)"$/, run: (w, at, tag, line) => {
      const row = nth(listOf(w, '04'), at, 'speed row');
      const mark = row.querySelector('code') ?? fail(`Speed row ${at} has no code tag`);
      same(text(mark), tag, `Speed row ${at}'s tag`);
      same(text(row.querySelector('p')), line, `Speed row ${at}'s line`);
    } },
    { pattern: /^the hero is the only visible text of the portfolio that names "(.+)"$/, run: (w, name) => {
      knowsName(name);
      if (w.kind !== 'portfolio') fail('The portfolio is not open');
      // What a visitor reads: the texts that are shown, joined as the page lays them out, the hero left out.
      const walker = w.document.createTreeWalker(w.document.body, 4);
      const texts: Text[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.parentElement!.closest('#hero, script, style') && words(node.textContent ?? '')) texts.push(node as Text);
      }
      // Text that is not shown cannot name anyone: the cascade is read only for the texts a match of the name is made of.
      const squeeze = (value: string) => value.replace(/\s+/g, '').toLowerCase();
      const wanted = squeeze(name);
      const spans: { node: Text; from: number; to: number }[] = [];
      let joined = '';
      for (const node of texts) { const piece = squeeze(node.textContent ?? ''); spans.push({ node, from: joined.length, to: joined.length + piece.length }); joined += piece; }
      const outside: string[] = [];
      for (let at = joined.indexOf(wanted); at >= 0; at = joined.indexOf(wanted, at + 1)) {
        const parts = spans.filter((span) => span.to > at && span.from < at + wanted.length && span.to > span.from);
        if (parts.every((span) => shownElement(w.sheet, span.node.parentElement!, w.media))) outside.push(parts.map((span) => span.node.textContent ?? '').join(' '));
      }
      // The name is read whatever sits between its words (a line break or a span lays them out).
      const compact = (value: string) => value.replace(/\s+/g, '').toLowerCase();
      if (!compact(query(w, '#hero').textContent ?? '').includes(compact(name))) fail(`The hero does not name "${name}"`);
      const elsewhere = words(outside.join(' '));
      if (compact(elsewhere).includes(compact(name))) fail(`The portfolio names "${name}" outside its hero: ${elsewhere.slice(Math.max(0, elsewhere.toLowerCase().indexOf(name.split(' ')[0].toLowerCase()) - 30), elsewhere.toLowerCase().indexOf(name.split(' ')[0].toLowerCase()) + 60)}`);
    } },
    // ---------- The case ----------
    { pattern: /^(.+) of the bdd-pipeline project page's case comes on screen$/, run: (w, share) => {
      const loop = query(w, 'main .loop');
      w.showShareOn((target) => target.contains(loop) || loop.contains(target), SHARES[share] ?? fail(`Unknown share "${share}"`));
      h.record(w);
    } },
    { pattern: /^the bdd-pipeline project page's case leaves the screen$/, run: (w) => {
      const loop = query(w, 'main .loop');
      w.showShareOn((target) => target.contains(loop) || loop.contains(target), 0);
    } },
    { pattern: /^the (.+) of the bdd-pipeline project page's case reads "(.+)" and is styled as on the bdd-pipeline panel$/, run: (w, label, spoken) => {
      const which = label.replace(/ row$/, '');
      const id = ({ approval: 'approval', close: 'done', analyst: 'analyst' } as Record<string, string>)[which] ?? fail(`Unknown row "${label}"`);
      const row = (world: World, scope: string) => query(world, `${scope} .loop [data-row="${id}"]`);
      const mine = row(w, 'main');
      same(text(mine.querySelector('code') ?? mine), spoken, `The ${which} row`);
      const home = panelIn(code(w));
      const theirs = row(home, '#bdd-pipeline');
      const family = (world: World, node: Element) => [node, ...Array.from(node.querySelectorAll('*')), ...h.ancestorsUntil(node, undefined).filter((item) => item.closest('.loop'))];
      const [here, there] = [family(w, mine), family(home, theirs)];
      if (here.length !== there.length) fail(`The ${which} row has ${here.length} parts, the panel's ${there.length}`);
      const properties = [...new Set([w.cssSource, home.cssSource].flatMap((css) => parseStylesheet(css).flatMap((rule) => [...rule.declarations.keys()])))]
        // The shared names (R59) are the page's own: the panel names its chain only while it flows.
        .filter((property) => property !== 'view-transition-name');
      here.forEach((node, index) => {
        const twin = there[index];
        if (node.tagName !== twin.tagName || node.getAttribute('class') !== twin.getAttribute('class')) fail(`${node.tagName}.${node.getAttribute('class')} of the ${which} row is ${twin.tagName}.${twin.getAttribute('class')} on the panel`);
        for (const property of properties) {
          const [a, b] = [[w, node], [home, twin]].map(([world, item]) => {
            const value = (world as World).sheet.value(item as Element, property, (world as World).media);
            return value === undefined ? undefined : words((world as World).sheet.resolve(item as Element, value, (world as World).media));
          });
          if (a !== b) fail(`In the ${which} row, ${node.tagName.toLowerCase()}.${node.getAttribute('class') ?? ''} has ${property}: ${a ?? 'nothing'}, on the panel ${b ?? 'nothing'}`);
        }
      });
    } },
    { pattern: /^nothing on the bdd-pipeline project page moves on its own$/, run: (w) => {
      for (const node of all(w, '*')) if (animates(w.sheet, node, w.media)) fail(`${node.className || node.tagName} animates`);
      if (w.timers.queue.length) fail('Something is scheduled to run on its own');
    } },
    { pattern: /^screen readers get the same text for the bdd-pipeline project page's case as for the bdd-pipeline panel's case in (.+)$/, run: (w, name) => {
      const language = languageCode(name);
      if (code(w) !== language) fail(`The page is in ${code(w)}`);
      const heard = (world: World, scope: string) => Array.from(world.document.querySelectorAll(`${scope} .sr-only`)).map((node) => {
        if (!inAccessibilityTree(world.sheet, node, world.media)) fail('A text for screen readers is hidden from them');
        return `${node.getAttribute('aria-label') ?? ''}|${words(node.textContent ?? '')}`;
      });
      const [onPage, onPanel] = [heard(w, 'main figure'), heard(panelIn(language), '#bdd-pipeline')];
      if (!onPanel.length || JSON.stringify(onPage) !== JSON.stringify(onPanel)) fail('The page\'s case is not read as the panel\'s');
    } },
    // ---------- The panel's link to the page ----------
    { pattern: /^the bdd-pipeline panel's detail link reads "(.+)"$/, run: (w, label) => same(text(query(w, '#bdd-pipeline a[href="bdd-pipeline/"]')), label, 'The detail link') },
    { pattern: /^the bdd-pipeline panel's detail link is a plain link to bdd-pipeline\/ that opens in the same tab$/, run: (w) => {
      const link = query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
      const extra = ['target', 'download', 'data-role', 'role', 'onclick'].filter((attribute) => link.hasAttribute(attribute));
      if (extra.length) fail(`The detail link carries ${extra}: it is not a plain link`);
      if (link.querySelector('button') || link.closest('button')) fail('The detail link is a button');
    } },
    { pattern: /^the bdd-pipeline panel's detail link leads inside the site$/, run: (w) => {
      const link = query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
      const target = new URL(link.getAttribute('href')!, w.dom.window.location.href);
      if (target.origin !== new URL(SITE_ADDRESS).origin) fail(`The link leads to ${target.href}`);
      if (PUBLIC_LINKS.some((address: string) => address.includes(link.getAttribute('href')!))) fail('The detail link is one of the links that lead outside the site');
    } },
    { pattern: /^the bdd-pipeline detail link sits under the lead and before the case$/, run: (w) => {
      const detail = query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
      const lead = query(w, '#bdd-pipeline .lead');
      const rest = query(w, '#bdd-pipeline .loop');
      if (!(lead.compareDocumentPosition(detail) & 4)) fail('The detail link does not come after the lead');
      if (!(detail.compareDocumentPosition(rest) & 4)) fail('The detail link does not come before the case');
      for (const node of [detail, lead, rest]) for (const holder of [node, ...h.ancestorsUntil(node, 'bdd-pipeline')]) {
        if (declared(w, holder, 'order') !== undefined || ['absolute', 'fixed'].includes(declared(w, holder, 'position') ?? '')) fail(`${holder.className || holder.tagName} is moved out of the reading order`);
      }
      // Under, not beside: the lead and the link do not share a row.
      const copy = lead.parentElement!;
      if (copy.contains(detail) && laysInRow(w, copy)) fail('The lead and the detail link share a row');
    } },
    { pattern: /^no link of the bdd-pipeline panel leads outside the site$/, run: (w) => {
      const links = Array.from(w.document.querySelectorAll('#bdd-pipeline a[href]'));
      if (!links.length) fail('The panel has no link at all');
      for (const link of links) {
        const address = new URL(link.getAttribute('href')!, SITE_ADDRESS);
        if (address.origin !== new URL(SITE_ADDRESS).origin) fail(`A link leads to ${address.href}`);
      }
    } },
    { pattern: /^no text of the bdd-pipeline panel names (github\.com\/\S+)$/, run: (w, address) => {
      const panel = query(w, '#bdd-pipeline');
      if (panel.outerHTML.toLowerCase().includes(address.toLowerCase())) fail(`The panel names ${address}`);
    } },
    { pattern: /^the bdd-pipeline panel's detail link is drawn as a button filled with the emerald (#[0-9a-f]{6})$/, run: (w, emerald) => filledButton(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]'), emerald) },
    { pattern: /^the text of the bdd-pipeline panel's detail link is dark and reaches 4\.5 to 1 on that fill$/, run: (w) => darkOnFill(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]')) },
    { pattern: /^the bdd-pipeline detail link has a touch target of at least 44 by 44 pixels$/, run: (w) => touchTarget(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]'), 'The detail link') }
  ];

  // ---------- The steps of Germinator's own content (R49) ----------

  // A layer, a cut, a screen or an area is an item of its section's list; the links between layers are the items with no title.
  const layerItems = (w: World) => Array.from(section(w, '03').querySelectorAll('ol > li'));
  const layers = (w: World) => layerItems(w).filter((item) => item.querySelector('h3'));
  const layer = (w: World, at: string) => nth(layers(w), at, 'layer');
  const cardsOf = (w: World, number: string) => Array.from(section(w, number).querySelectorAll('li')).filter((item) => item.querySelector('h3'));
  const areasOf = (w: World, name = 'Germinator') => Array.from(section(w, appOf(name).areas).querySelectorAll('li'));
  // What an item says in paragraphs: its first one is its line.
  const lineOf = (item: Element) => text(item.querySelector('p'));
  const headerPhone = (w: World) => header(w).querySelector('.android') ?? fail('The header has no phone');
  // Every narrower copy an image offers leads to a file next to the page.
  const copiesOnDisk = (w: World, image: Element) => {
    for (const candidate of (image.getAttribute('srcset') ?? '').split(',').map((part) => part.trim().split(' ')[0]).filter(Boolean)) {
      if (!existsSync(normalize(join(folderOf(w), candidate)))) fail(`${candidate} does not lead to a file`);
    }
  };
  // Every image file the page's data names (a `src`, or the file a crop is taken `from`), with its description when it has one.
  const pageCaptures = (w: World) => {
    const found: { src: string; alt?: Record<Language, string> }[] = [];
    const walk = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === 'object') {
        const item = node as { src?: unknown; from?: unknown; alt?: Record<Language, string> };
        if (typeof item.src === 'string') found.push({ src: item.src, alt: item.alt });
        if (typeof item.from === 'string') found.push({ src: item.from, alt: item.alt });
        Object.values(node).forEach(walk);
      }
    };
    walk(data(w));
    return found;
  };
  // A capture of the panel in the site's phone, as a still image with the panel's own description.
  const capturedIn = (w: World, holder: Element, alt: string, what: string) => {
    const phones = Array.from(holder.querySelectorAll('.android'));
    if (phones.length !== 1) fail(`${what} has ${phones.length} phones`);
    const shot = phones[0].querySelector('.screen-area img') ?? fail(`${what} has no capture in its screen`);
    same(shot.getAttribute('alt') ?? '', alt, `The capture of ${what}`);
    const language = code(w);
    // The captures that left the panel are data of the page itself (R58).
    const known = pageCaptures(w).find((item) => item.alt?.[language] === alt) ?? fail(`"${alt}" is no capture of the page`);
    const file = normalize(join(folderOf(w), shot.getAttribute('src') ?? ''));
    if (file !== normalize(known.src) || !existsSync(file)) fail(`The capture of ${what} is ${file}, not ${known.src}`);
    copiesOnDisk(w, shot);
    if (shot.closest('button, a')) fail(`The capture of ${what} is a control`);
    if (!shownElement(w.sheet, phones[0], w.media)) fail(`The phone of ${what} is not shown`);
  };
  const detailLink = (w: World, name = 'Germinator') => query(w, `#${subjectOf(name).panel} a[href="${subjectOf(name).id}/"]`);
  // A page built on a panel: the step names it, and fails when another one is open.
  const onApp = (w: World, name: string) => { if (idOf(w) !== subjectOf(name).id) fail(`The ${name} project page is not open`); return appOf(name); };
  // The cabinet's render (section 02): the figure that holds the image, its list of parts and the numbered markers over it.
  const cabinet = (w: World) => section(w, '02');
  const cabinetFigure = (w: World) => {
    const found = Array.from(cabinet(w).querySelectorAll('figure')).filter((node) => node.querySelector('img'));
    return found.length === 1 ? found[0] : fail(`Section 02 has ${found.length} figures with an image`);
  };
  const cabinetImage = (w: World) => cabinetFigure(w).querySelector('img')!;
  const cabinetList = (w: World) => stepsOf(w, '02')[0]?.parentElement ?? fail('Section 02 has no list');
  // A marker is a piece of the figure, other than its caption, whose whole text is a number.
  const markersOf = (w: World) => Array.from(cabinetFigure(w).querySelectorAll('*'))
    .filter((node) => !node.closest('figcaption') && !node.children.length && /^\d+$/.test(text(node)));
  // Where a node is drawn among the children of a box: their `order`, then their place in the document.
  const drawnBefore = (w: World, box: Element, first: Element, second: Element) => {
    const childOf = (node: Element) => Array.from(box.children).find((child) => child.contains(node)) ?? fail('The node is not in the box');
    const key = (node: Element) => [Number(declared(w, childOf(node), 'order') ?? 0), Array.from(box.children).indexOf(childOf(node))];
    const [a, b] = [key(first), key(second)];
    return a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1];
  };
  // A percentage the stylesheet or the style attribute declares for one side of a marker.
  const percentOf = (w: World, node: Element, side: string) => {
    const value = declared(w, node, side) ?? fail(`A marker declares no ${side}`);
    const match = /^(-?\d*\.?\d+)%$/.exec(value) ?? fail(`A marker's ${side} is ${value}, not a percentage of the image`);
    return Number(match[1]);
  };

  const germinator: StepDefinition[] = [
    { pattern: /^section 02 of the Germinator project page lists (\d+) steps$/, run: (w, count) => {
      if (stepsOf(w, '02').length !== Number(count)) fail(`Section 02 lists ${stepsOf(w, '02').length} steps, not ${count}`);
    } },
    { pattern: /^section 02 of the Germinator project page shows the image (\S+) with the alternative "(.+)"$/, run: (w, address, alt) => {
      const image = cabinetImage(w);
      const file = normalize(join(folderOf(w), image.getAttribute('src') ?? ''));
      if (file !== normalize(address) || !existsSync(file)) fail(`Section 02 shows ${file}, not ${address}`);
      same(image.getAttribute('alt') ?? '', alt, 'The image of section 02');
      if (image.closest('button, a')) fail('The image of section 02 is a control');
      if (!shownElement(w.sheet, image, w.media)) fail('The image of section 02 is not shown');
    } },
    { pattern: /^the image of section 02 of the Germinator project page offers a narrower copy for phones$/, run: (w) => {
      const image = cabinetImage(w);
      const candidates = (image.getAttribute('srcset') ?? '').split(',').map((part) => part.trim().split(/\s+/)).filter(([file]) => file);
      const widths = candidates.map(([, width]) => Number(/^(\d+)w$/.exec(width ?? '')?.[1] ?? NaN));
      if (candidates.length < 2 || widths.some(Number.isNaN)) fail(`The image offers ${candidates.length} copies by width`);
      for (const [file] of candidates) if (!existsSync(normalize(join(folderOf(w), file)))) fail(`${file} does not lead to a file`);
      if (Math.min(...widths) > 640) fail(`The narrowest copy is ${Math.min(...widths)}px wide`);
      if (!/max-width/.test(image.getAttribute('sizes') ?? '')) fail('The image does not say how wide phones show it');
    } },
    { pattern: /^the caption of the image of section 02 of the Germinator project page reads "(.+)"$/, run: (w, caption) => {
      const spoken = cabinetFigure(w).querySelector('figcaption') ?? fail('The image has no caption');
      same(text(spoken), caption, 'The caption');
      if (!inAccessibilityTree(w.sheet, spoken, w.media)) fail('The caption is hidden from screen readers');
    } },
    { pattern: /^the image of section 02 of the Germinator project page carries (\d+) markers numbered 1 to (\d+), in order$/, run: (w, count, last) => {
      const numbers = markersOf(w).map(text);
      const expected = Array.from({ length: Number(last) }, (_, index) => String(index + 1));
      if (numbers.length !== Number(count) || numbers.join() !== expected.join()) fail(`The markers read ${numbers.join(', ')}`);
      if (numbers.length !== data(w).sections.find((item) => item.id === 'cabinet')?.parts.length) fail('The markers are not one per part');
    } },
    { pattern: /^every marker of section 02 of the Germinator project page lies inside the image$/, run: (w) => {
      const image = cabinetImage(w);
      const markers = markersOf(w);
      if (!markers.length) fail('The image has no markers');
      const parts = data(w).sections.find((item) => item.id === 'cabinet')?.parts ?? fail('The page data has no cabinet');
      markers.forEach((marker, index) => {
        // Placed over the image's own box, in percent of it, where the data puts its part.
        const placed = [marker, ...h.ancestorsUntil(marker, undefined)].find((node) => declared(w, node, 'position') === 'absolute') ?? fail(`Marker ${index + 1} is not placed over the image`);
        const box = placed.parentElement!;
        if (!box.contains(image) || !['relative', 'absolute'].includes(declared(w, box, 'position') ?? '')) fail(`Marker ${index + 1} is not placed in the image's box`);
        const [x, y] = [percentOf(w, placed, 'left'), percentOf(w, placed, 'top')];
        if (x < 0 || x > 100 || y < 0 || y > 100) fail(`Marker ${index + 1} lies at ${x}%, ${y}%, outside the image`);
        if (x !== parts[index].marker.x || y !== parts[index].marker.y) fail(`Marker ${index + 1} lies at ${x}%, ${y}%, not on its part`);
      });
    } },
    { pattern: /^the markers of section 02 of the Germinator project page are hidden from screen readers$/, run: (w) => {
      const markers = markersOf(w);
      if (!markers.length) fail('The image has no markers');
      if (markers.some((marker) => inAccessibilityTree(w.sheet, marker, w.media))) fail('A marker is read by screen readers');
    } },
    { pattern: /^the image of section 02 of the Germinator project page stands (above the list|on the right of the list|<place>)$/, run: (w, place) => {
      const right = place === 'on the right of the list';
      if (!right && place !== 'above the list') fail(`Unknown place "${place}"`);
      const [figure, list] = [cabinetFigure(w), cabinetList(w)];
      const box = [figure, ...h.ancestorsUntil(figure, undefined)].find((node) => node.contains(list)) ?? fail('The image and the list share no box');
      // Above: one column, the image drawn first; on the right: a row, the list drawn first.
      if (laysInRow(w, box) !== right || !drawnBefore(w, box, right ? list : figure, right ? figure : list)) fail(`The image does not stand ${place}`);
    } },
    { pattern: /^the Germinator project page's ground is the near-black green #070b08 with a #12301f glow$/, run: (w) => groundNames(w, ['#070b08', '#12301f']) },
    { pattern: /^the accent of the Germinator project page is the green #38e28d$/, run: (w) => accentIs(w, accentNodes(w), '#38e28d') },
    { pattern: /^the title of the (Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) project page is a first-level heading reading "(.+)"$/, run: (w, name, title) => {
      onApp(w, name);
      const headings = all(w, 'h1');
      if (headings.length !== 1) fail(`${headings.length} first-level headings`);
      same(text(headings[0]), title, 'The title');
    } },
    { pattern: /^the header of the (Germinator|Tareas Hogar|Menú) project page shows the capture "(.+)" in the Android phone$/, run: (w, name, alt) => { onApp(w, name); capturedIn(w, header(w), alt, 'the header'); } },
    { pattern: /^the header button "(.+)" leads to (\S+) in the same tab$/, run: (w, label, address) => {
      const button = Array.from(header(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No header button "${label}"`);
      same(button.getAttribute('href') ?? '', address, `The button "${label}" leads to`);
      if (button.hasAttribute('target')) fail('The button opens another tab');
    } },
    { pattern: /^layer (.+) of the Germinator project page is "(.+)", the "(.+)", and reads "(.+)"$/, run: (w, at, title, kind, line) => {
      if (layers(w).length !== 3) fail(`${layers(w).length} layers`);
      const item = layer(w, at);
      same(text(item.querySelector('h3')), title, `Layer ${at}`);
      same(text(item.querySelector('small')), kind, `Layer ${at}'s kind`);
      same(lineOf(item), line, `Layer ${at}'s line`);
    } },
    { pattern: /^layer (.+) of the Germinator project page answers "(.+)" with "(.+)"$/, run: (w, at, when, then) => {
      const note = layer(w, at).querySelector('.fails') ?? fail(`Layer ${at} says nothing of its failure`);
      same(text(note.querySelector('b')), when, `Layer ${at}'s case`);
      same(text(note), `${when} ${then}`, `Layer ${at}'s note`);
    } },
    { pattern: /^link (.+) between the layers of the Germinator project page reads "(.+)"$/, run: (w, at, line) => {
      const items = layerItems(w);
      const found = items.indexOf(layer(w, at));
      const between = items.slice(found + 1, items.indexOf(nth(layers(w), String(Number(at) + 1), 'layer')));
      if (between.length !== 1) fail(`${between.length} links between layers ${at} and ${Number(at) + 1}`);
      same(text(between[0]), line, `Link ${at}`);
    } },
    { pattern: /^the control layer of the Germinator project page lists, in order, "(.+)"$/, run: (w, parts) =>
      same(Array.from(layer(w, '3').querySelectorAll('li')).map(text).join(', '), parts, 'The control layer\'s parts') },
    { pattern: /^heater cut (.+) of the Germinator project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      const cuts = cardsOf(w, '04');
      if (cuts.length !== 5 || cuts.some((cut) => cut.parentElement!.tagName !== 'OL')) fail(`${cuts.length} cuts, or not in a numbered list`);
      const cut = nth(cuts, at, 'heater cut');
      same(text(cut.querySelector('h3')), title, `Heater cut ${at}`);
      same(lineOf(cut), line, `Heater cut ${at}'s line`);
    } },
    { pattern: /^section (\d+) of the (Germinator|Tareas Hogar) project page shows the capture "(.+)" in the Android phone$/, run: (w, number, name, alt) => {
      onApp(w, name);
      capturedIn(w, section(w, number), alt, `section ${number}`);
    } },
    { pattern: /^app screen (.+) of the (Germinator|Tareas Hogar) project page shows the capture "(.+)" in the Android phone$/, run: (w, at, name, alt) => {
      const app = onApp(w, name);
      if (cardsOf(w, app.screens!).length !== app.screenCount) fail(`${cardsOf(w, app.screens!).length} app screens`);
      capturedIn(w, nth(cardsOf(w, app.screens!), at, 'app screen'), alt, `app screen ${at}`);
    } },
    { pattern: /^app screen (.+) of the (Germinator|Tareas Hogar) project page reads "(.+)" with "(.+)"$/, run: (w, at, name, title, line) => {
      const screen = nth(cardsOf(w, onApp(w, name).screens!), at, 'app screen');
      same(text(screen.querySelector('h3')), title, `App screen ${at}`);
      same(lineOf(screen), line, `App screen ${at}'s line`);
    } },
    { pattern: /^the app screens of the (Germinator|Tareas Hogar) project page are in (.+) columns$/, run: (w, name, count) => {
      const found = columns(w, (cardsOf(w, onApp(w, name).screens!)[0] ?? fail('The page has no app screen')).parentElement!);
      if (found !== Number(count)) fail(`The app screens are in ${found} columns, not ${count}`);
    } },
    { pattern: /^the link of section (\d+) of the (Germinator|Tareas Hogar|Menú) project page reads "(.+)" and leads to (\S+)$/, run: (w, number, name, label, address) => {
      if (onApp(w, name).areas !== number) fail(`Section ${number} is not the section of the tested areas`);
      const links = Array.from(section(w, number).querySelectorAll('a'));
      if (links.length !== 1) fail(`Section ${number} has ${links.length} links`);
      same(text(links[0]), label, `The link of section ${number}`);
      same(links[0].getAttribute('href') ?? '', address, `The link of section ${number} leads to`);
      if (!(areasOf(w, name).at(-1)!.compareDocumentPosition(links[0]) & 4)) fail('The link is not under the areas');
    } },

    { pattern: /^I activate the (Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) panel's detail link$/, run: (w, name) => h.activate(w, detailLink(w, name)) },
    { pattern: /^the (Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) panel's detail link reads "(.+)" and leads to (\S+) in the same tab$/, run: (w, name, label, address) => {
      // The Student Union panel keeps its course playlists beside its detail link (R29, R56).
      const links = Array.from(w.document.querySelectorAll(`#${subjectOf(name).panel} a[href]`)).filter((link) => !link.closest('.taught-head'));
      if (links.length !== 1) fail(`The panel has ${links.length} links`);
      same(text(links[0]), label, 'The detail link');
      same(links[0].getAttribute('href')!, address, 'The detail link leads to');
      if (links[0].hasAttribute('target') || links[0].hasAttribute('download')) fail('The detail link does not open in the same tab');
    } },
    { pattern: /^the (Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) panel's detail link is a button filled with the (?:green|sage|orchid|red|gold|amber|light blue|lilac|terracotta) (#[0-9a-f]{6}), with dark text that reaches 4\.5 to 1$/, run: (w, name, colour) => {
      filledButton(w, detailLink(w, name), colour);
      darkOnFill(w, detailLink(w, name));
    } },
    { pattern: /^the (Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) detail link has a touch target of at least 44 by 44 pixels$/, run: (w, name) => touchTarget(w, detailLink(w, name), 'The detail link') }
  ];

  // ---------- The steps of Tareas Hogar's own content and layout, the app's pending list (R50) ----------

  const onTareas = (w: World) => onNamed(w, 'Tareas Hogar');
  const thHero = (w: World) => query(w, 'main .th-hero');
  const thPhone = (w: World) => query(w, 'main .th-hero .th-phone');
  const thCopy = (w: World) => query(w, 'main .th-hero .th-copy');
  const thCallout = (w: World) => query(w, 'main .th-hero .th-callout');
  // The pages whose facts are quiet lines of one list in the hero's copy, and whose tested areas are named with no count (R50, R57).
  const QUIET_PAGES = {
    'Tareas Hogar': { facts: 'main .th-copy > .th-facts', panel: 'tareas-hogar' },
    'Menú': { facts: 'main .mn-copy > .mn-facts', panel: 'menu' }
  } as Record<string, { facts: string; panel: string }>;
  const QUIET = '(Tareas Hogar|Menú)';
  // The pages whose tested areas are named with no count (R49, R50, R57), with the panel whose badge keeps one.
  const NAMED_PAGES: Record<string, { panel: string }> = { ...QUIET_PAGES, Germinator: { panel: 'germinator' } };
  const NAMED = '(Germinator|Tareas Hogar|Menú)';
  const factsOf = (w: World, name: string) => {
    onNamed(w, name);
    const list = query(w, QUIET_PAGES[name].facts);
    const items = Array.from(list.children);
    if (list.tagName !== 'UL' || items.length !== data(w).figures.length || items.some((item) => item.tagName !== 'LI')) fail('The facts are not one list of the page\'s figures in the hero\'s copy');
    return { list, items };
  };
  const thFacts = (w: World) => factsOf(w, 'Tareas Hogar');
  const thRows = (w: World) => all(w, 'main .th-list > section');
  const areaList = (w: World, name: string) => {
    onNamed(w, name);
    const items = areasOf(w, name);
    const list = items[0]?.parentElement;
    if (!list || !['UL', 'OL'].includes(list.tagName) || items.some((item) => item.parentElement !== list)) fail('The tested areas are not one list');
    return items;
  };
  const thAreas = (w: World) => areaList(w, 'Tareas Hogar');
  const thHistory = (w: World) => {
    const rows = listOf(w, '05');
    if (rows.length !== dataSection(w, 'speed').rows!.length) fail(`${rows.length} evolution rows`);
    return rows;
  };
  // A row of the history: its day is its first element, its line the paragraph after it.
  const dayAndLine = (row: Element) => {
    const [day, line] = [row.firstElementChild, row.querySelector('p')];
    if (!day || !line || day === line || !(day.compareDocumentPosition(line) & 4)) fail(`The row "${text(row)}" is not a day and then its line`);
    return { day: day!, line: line! };
  };
  const thSide = (w: World) => {
    const figure = query(w, 'main .th-how .th-side');
    if (!section(w, '03').contains(figure)) fail('The task panel\'s phone is not in section 03');
    return figure;
  };
  const screenPhones = (w: World) => {
    const cards = cardsOf(w, appOf('Tareas Hogar').screens!);
    if (cards.length !== appOf('Tareas Hogar').screenCount) fail(`${cards.length} app screens`);
    return cards.map((card) => ({ card, figure: card.querySelector('figure') ?? fail('A screen has no phone') }));
  };

  // The turn a node is drawn at, in degrees: its own `rotate` and `transform: rotate()` and those of what holds it inside main.
  const degreesIn = (w: World, node: Element, property: 'rotate' | 'transform') => {
    const value = declared(w, node, property);
    if (value === undefined || value === 'none') return 0;
    if (property === 'rotate') return Number(/^(-?\d*\.?\d+)deg$/.exec(value)?.[1] ?? fail(`rotate: ${value} is not an angle in degrees`));
    if (/matrix|scaleX?\(\s*-|skew|rotate(3d|X|Y)\(/i.test(value)) fail(`transform: ${value} cannot be read as a tilt`);
    return Array.from(value.matchAll(/rotate(?:Z)?\(([^()]*)\)/g)).reduce((sum, [, angle]) => sum + Number(/^\s*(-?\d*\.?\d+)deg\s*$/.exec(angle)?.[1] ?? fail(`rotate(${angle}) is not an angle in degrees`)), 0);
  };
  const tiltOf = (w: World, node: Element) => [node, ...h.ancestorsUntil(node, undefined).filter((item) => main(w).contains(item))]
    .reduce((sum, item) => sum + degreesIn(w, item, 'rotate') + degreesIn(w, item, 'transform'), 0);
  // Positive angles turn clockwise, to the right.
  const tilted = (w: World, node: Element, wanted: number, what: string) => {
    const angle = tiltOf(w, node);
    if (!isAbout(angle, wanted)) fail(`${what} is turned ${angle}deg, not about ${wanted}deg`);
  };

  // The colour and width of a border on one side, from the shorthand of that side or of all four.
  const borderOn = (w: World, node: Element, side: 'left' | 'top' | 'bottom') => {
    const value = declared(w, node, `border-${side}`) ?? declared(w, node, 'border') ?? '';
    const colour = coloursIn(declared(w, node, `border-${side}-color`) ?? value).find((item) => item[3] > 0);
    const width = Number(/(?:^|\s)(\d*\.?\d+)px(?=\s|$)/.exec(value)?.[1] ?? 0);
    return drawsNothing(value) || !/solid/.test(value) || !colour ? undefined : { colour: hexOf(colour), width, value };
  };
  // The page's ground: its base colour, lit by a glow of the other colour at its top right.
  const groundWithGlow = (w: World, ground: string, glow: string) => {
    const layers = splitList(declared(w, open(w).body, 'background') ?? '');
    const base = coloursIn(layers.at(-1) ?? '').map(hexOf);
    if (base.length !== 1 || base[0] !== ground) fail(`The ground is ${JSON.stringify(base)}, not ${ground}`);
    const lit = layers.find((layer) => /radial-gradient/.test(layer) && coloursIn(layer).map(hexOf).includes(glow)) ?? fail(`No gradient of the ground is the ${glow} glow`);
    const [, x, y] = /\bat\s+([^\s,]+)\s+([^\s,]+)/.exec(lit) ?? fail(`The glow "${lit}" names no centre`);
    if (!(parseFloat(x) >= 50 && /%$/.test(x) || x === 'right') || !(parseFloat(y) <= 10 || y === 'top')) fail(`The glow is centred at ${x} ${y}, not at the top right`);
  };
  // A layer drawn by the hero's ::before, behind its content, from one edge of the screen to the other, fading into the page at its foot.
  const bandBehind = (w: World, hero: Element, what: string) => {
    const given = (property: string) => pseudoIn(w, hero, 'before', property);
    if (given('content') === undefined || given('position') !== 'absolute') fail(`${what} is not a layer of the hero`);
    if (!(Number(given('z-index') ?? NaN) < 0) || declared(w, hero, 'position') !== 'relative' || declared(w, hero, 'isolation') !== 'isolate') fail(`${what} is not behind the hero`);
    const [top, right = top, , left = right] = splitSpaces(given('inset') ?? '');
    for (const [side, value] of [['left', given('left') ?? left], ['right', given('right') ?? right]] as const) {
      if (value !== 'calc(50% - 50vw)') fail(`${what}'s ${side} is ${value}, not the screen's edge (calc(50% - 50vw))`);
    }
    if (given('width') !== undefined) fail(`${what} is ${given('width')} wide`);
    const mask = given('mask') ?? given('mask-image') ?? '';
    const inner = /^linear-gradient\((.*)\)$/.exec(mask)?.[1] ?? fail(`The foot of ${what} does not fade (mask: ${mask || 'none'})`);
    const stops = splitList(inner);
    const direction = /deg|^to /.test(stops[0]) ? stops.shift()! : 'to bottom';
    if (!['to bottom', '180deg'].includes(direction) || !/^transparent( 100%)?$/.test(stops.at(-1)!) || !coloursIn(stops[0]).some((colour) => colour[3] === 1)) fail(`The mask "${mask}" does not fade ${what} out at its foot`);
    // It fades at its foot only: solid over at least its first half, and clear at its end.
    const solid = stops.filter((stop) => coloursIn(stop).some((colour) => colour[3] === 1)).map((stop) => Number(/ ([\d.]+)%$/.exec(stop)?.[1] ?? 0));
    if (Math.max(...solid) < 50 || stops.length !== solid.length + 1) fail(`The mask "${mask}" fades ${what} before its foot`);
  };
  // A callout of the page: a sage rule at its left on the dark ground the sentence names.
  const sageCallout = (w: World, node: Element, ground: string, what: string) => {
    const rule = borderOn(w, node, 'left');
    if (!rule || rule.colour !== TAREAS_SAGE || rule.width < 2) fail(`${what} has no sage rule at its left (${declared(w, node, 'border-left')})`);
    const fills = fillsOf(w, node).filter((colour) => colour[3] > 0).map(hexOf);
    if (fills.length !== 1 || fills[0] !== ground) fail(`${what}'s ground is ${JSON.stringify(fills)}, not ${ground}`);
  };
  const isHiddenPiece = (w: World, node: Element) => node.getAttribute('aria-hidden') === 'true' && !inAccessibilityTree(w.sheet, node, w.media);

  // What a generated content says when it counts: its counters and its strings, without its empty alternative.
  const countedContent = (w: World, item: Element, content: string) => {
    const drawn = content.replace(/\s*\/\s*""\s*$/, '');
    return words(Array.from(drawn.matchAll(/counter\(\s*([\w-]+)[^)]*\)|"([^"]*)"/g), ([, counter, written]) => {
      if (counter === undefined) return written;
      const counts = (node: Element) => (declared(w, node, 'counter-increment') ?? '').split(' ').includes(counter);
      if (!(declared(w, item.parentElement!, 'counter-reset') ?? '').split(' ').includes(counter) || !counts(item)) fail(`The counter ${counter} does not count this item`);
      return String(Array.from(item.parentElement!.children).slice(0, Array.from(item.parentElement!.children).indexOf(item) + 1).filter(counts).length);
    }).join(''));
  };

  // Where grid auto-placement puts the items of a box: its drawn ::before and its children, each with the rows it spans.
  const gridCells = (w: World, box: Element) => {
    const tracks = columns(w, box);
    const taken = new Set<string>();
    const cells = new Map<Element | 'before', { row: number; column: number }>();
    let [row, column] = [0, 0];
    const before = pseudoIn(w, box, 'before', 'content');
    const items: (Element | 'before')[] = [...(before !== undefined && before !== 'none' ? ['before' as const] : []), ...Array.from(box.children)];
    for (const item of items) {
      const read = (property: string) => (item === 'before' ? pseudoIn(w, box, 'before', property) : declared(w, item, property));
      if (['order', 'grid-area', 'grid-column', 'grid-row-start', 'grid-column-start'].some((property) => read(property) !== undefined)) fail('A piece of the row is placed by hand, which the reading cannot follow');
      const span = read('grid-row') === undefined ? 1 : Number(/^span (\d+)$/.exec(read('grid-row')!)?.[1] ?? fail(`grid-row: ${read('grid-row')} cannot be read`));
      while (column >= tracks || Array.from({ length: span }, (_, at) => `${row + at}:${column}`).some((cell) => taken.has(cell))) {
        column += 1;
        if (column >= tracks) [row, column] = [row + 1, 0];
      }
      for (let at = 0; at < span; at += 1) taken.add(`${row + at}:${column}`);
      cells.set(item, { row, column });
      column += 1;
    }
    return cells;
  };
  // The line stands under the day: in the same track of a grid and a later row, or in a flow or a column.
  const liesUnder = (w: World, row: Element, day: Element, line: Element) => {
    if (!/grid$/.test(declared(w, row, 'display') ?? '')) return !laysInRow(w, row) && declared(w, row, 'flex-direction') !== 'column-reverse';
    const cells = gridCells(w, row);
    const [a, b] = [cells.get(day)!, cells.get(line)!];
    return a.column === b.column && a.row < b.row;
  };

  // Every value of a page's data, none of them under a key that holds a count; `read` sees each one that holds no other.
  const refuseCountKeys = (node: unknown, path: string, read?: (value: unknown, path: string) => void) => {
    if (Array.isArray(node)) node.forEach((item, index) => refuseCountKeys(item, `${path}[${index}]`, read));
    else if (node && typeof node === 'object') for (const [key, value] of Object.entries(node)) {
      if (COUNT_KEYS.test(key)) fail(`The page data holds "${path}.${key}"`);
      refuseCountKeys(value, `${path}.${key}`, read);
    } else read?.(node, path);
  };
  // The ::before or ::after of a node that draws something beyond the values `nothing` allows.
  const generatedOn = (w: World, node: Element, nothing: (string | undefined)[] = ['none', undefined]) =>
    (['before', 'after'] as const).find((pseudo) => !nothing.includes(pseudoIn(w, node, pseudo, 'content')));
  const EMPTY_CONTENT = ['none', undefined, '""'];

  // R50, R57: the text of a hero stands over its band (Tareas Hogar's stones, Menú's warm one): the gradient of that layer, over the
  // page's ground, is behind it too.
  const textsReachContrastOverBand = (w: World, hero: Element, what: string) => {
    const painted = splitList(pseudoIn(w, hero, 'before', 'background') ?? '').filter((layer) => /gradient\(/.test(layer)).flatMap(coloursIn);
    const [ground] = coloursIn(splitList(declared(w, open(w).body, 'background') ?? '').at(-1) ?? '');
    if (!painted.length || !ground) fail(`${what} or the page's ground name no colour`);
    const holders = Array.from(hero.querySelectorAll('*')).filter((node) => shownElement(w.sheet, node, w.media)
      && Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')));
    for (const node of holders) {
      // The fills between the hero and the text, outermost first; an opaque one hides the stones.
      const fills = [...h.ancestorsUntil(node, undefined).filter((item) => hero.contains(item) && item !== hero).reverse(), node]
        .map((item) => fillsOf(w, item).filter((colour) => colour[3] > 0)).filter((colours) => colours.length);
      const behind = fills.reduce((under, layer) => layer.flatMap((top) => under.map((below) => over(top, below))), painted.map((stop) => over(stop, ground)));
      const got = Math.min(...h.inkOf(w, node).colours.flatMap((ink) => behind.map((colour) => ratio(over(ink, colour), colour))));
      if (got < 4.5) fail(`"${text(node).slice(0, 40)}" reaches ${got.toFixed(2)} to 1 over ${what}`);
    }
  };

  const tareasHogar: StepDefinition[] = [
    // ---------- Palette ----------
    { pattern: /^the Tareas Hogar project page's ground is the deep green (#[0-9a-f]{6}|<ground>) with a (#[0-9a-f]{6}|<glow>) glow at its top right$/, run: (w, ground, glow) => {
      onTareas(w);
      groundWithGlow(w, ground, glow);
    } },
    { pattern: /^the accent of the Tareas Hogar project page is the sage (#[0-9a-f]{6}|<accent>)$/, run: (w, accent) => {
      onTareas(w);
      accentIs(w, [query(w, 'main .th-facts b'), query(w, 'main .tag'), query(w, 'main .more')], accent);
    } },
    { pattern: /^the filled button and the done checks of the Tareas Hogar project page are the sage (#[0-9a-f]{6}|<accent>) with dark (#[0-9a-f]{6}|<ground>)$/, run: (w, accent, ground) => {
      onTareas(w);
      const buttons = all(w, 'main .actions .btn:not(.outline)');
      if (!thHero(w).querySelector('.actions .btn:not(.outline)')) fail('The hero has no filled button');
      for (const button of buttons) {
        const fill = fillsOf(w, button).map(hexOf);
        const ink = colourOf(w, button);
        if (fill.length !== 1 || fill[0] !== accent) fail(`The button "${text(button)}" is filled with ${JSON.stringify(fill)}, not ${accent}`);
        if (!ink || hexOf(ink) !== ground) fail(`The button "${text(button)}" is written in ${ink && hexOf(ink)}, not ${ground}`);
      }
      for (const row of thHistory(w)) {
        const [fill, ink] = [pseudoColour(w, row, 'before', 'background'), pseudoColour(w, row, 'before', 'color')];
        if (!fill || hexOf(fill) !== accent || !ink || hexOf(ink) !== ground) fail(`A done check is ${fill && hexOf(fill)} with ${ink && hexOf(ink)}, not ${accent} with ${ground}`);
      }
    } },

    // ---------- The hero ----------
    { pattern: /^the header phone of the Tareas Hogar project page sits (on top of|at the left of|<place>) the copy$/, run: (w, place) => {
      onTareas(w);
      if (place !== 'on top of' && place !== 'at the left of') fail(`Unknown place "${place}"`);
      const [hero, figure, copy] = [thHero(w), thPhone(w), thCopy(w)];
      if (!figure.querySelector('.android')) fail('The header has no phone');
      if (laysInRow(w, hero) !== (place === 'at the left of') || !drawnBefore(w, hero, figure, copy)) fail(`The phone is not ${place} the copy`);
    } },
    { pattern: /^the header phone of the Tareas Hogar project page is tilted about (\d*\.?\d+|<tilt>)deg to the left$/, run: (w, angle) => {
      onTareas(w);
      tilted(w, thPhone(w).querySelector('.android') ?? fail('The header has no phone'), -Number(angle), 'The header phone');
    } },
    { pattern: /^the hero copy of the Tareas Hogar project page holds, in order, the label, the title, the pitch, the callout, the facts and the buttons$/, run: (w) => {
      onTareas(w);
      const children = Array.from(thCopy(w).children);
      const roles = children.map((node) => (node.matches('.kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch' : node.matches('.th-callout') ? 'callout' : node.matches('.th-facts') ? 'facts' : node.matches('.actions') ? 'buttons' : node.tagName));
      same(roles.join(', '), 'label, title, pitch, callout, facts, buttons', 'The copy holds');
      for (const node of children) if (declared(w, node, 'order') !== undefined) fail(`${node.className || node.tagName} is moved out of the reading order`);
    } },
    { pattern: /^the callout of the Tareas Hogar project page reads "(.+)"$/, run: (w, callout) => {
      onTareas(w);
      same(text(thCallout(w)), callout, 'The callout');
      same(data(w).callout?.[code(w)] ?? '', callout, 'The callout of the page data');
    } },
    { pattern: /^the callout of the Tareas Hogar project page has a sage rule at its left and a dark green (#[0-9a-f]{6}|<ground>) ground$/, run: (w, ground) => {
      onTareas(w);
      sageCallout(w, thCallout(w), ground, 'The callout');
    } },
    { pattern: /^the page data of the Tareas Hogar project page in src\/core takes its callout from the Tareas Hogar panel, with no second copy of it$/, run: (w) => {
      onTareas(w);
      const own = panel('tareas-hogar').callout;
      if (data(w).callout !== own) fail('The page\'s callout is not the panel\'s own record');
      const copies = (pageStrings(data(w)) as Record<Language, string>[]).filter((pair) => pair.es === own.es || pair.en === own.en);
      if (copies.length !== 1) fail(`The page data holds the callout ${copies.length} times`);
    } },

    // ---------- The stones ----------
    { pattern: /^the panel's stones span the screen edge to edge behind the hero of the Tareas Hogar project page, fading into the page at their foot$/, run: (w) => {
      onTareas(w);
      const hero = thHero(w);
      const given = (property: string) => pseudoIn(w, hero, 'before', property);
      const home = panelIn(code(w));
      const spot = home.document.getElementById('tareas-hogar') ?? fail('The portfolio has no Tareas Hogar panel');
      const photoOf = (value: string) => /url\(\s*"?[^")]*?([\w.-]+\.(?:webp|jpg|png|avif))"?\s*\)/.exec(value)?.[1];
      const stones = photoOf(declared(home, spot, 'background') ?? '') ?? fail('The panel names no stones photo');
      const background = given('background') ?? given('background-image') ?? '';
      if (photoOf(background) !== stones || !existsSync(normalize(`assets/site/${stones}`))) fail(`The hero paints ${photoOf(background)}, not the panel's ${stones}`);
      if (!/\bcover\b/.test(`${background} ${given('background-size') ?? ''}`)) fail('The stones do not cover their box');
      bandBehind(w, hero, 'The layer of the stones');
    } },
    { pattern: /^the stones of the Tareas Hogar project page are hidden from assistive technology$/, run: (w) => {
      onTareas(w);
      silentMark(w, thHero(w), 'before', 'The hero');
      hiddenMark(w, thHero(w), 'before', 'The stones');
      for (const image of all(w, 'main img')) if (/stones/.test(image.getAttribute('src') ?? '') && image.getAttribute('alt') !== '') fail('The stones have a text alternative');
    } },
    { pattern: /^neither the header phone nor the stones of the Tareas Hogar project page cause sideways scroll$/, run: (w) => {
      onTareas(w);
      clipsSpill(w);
      // The stones end at the screen's edges (their step); the tilted phone's box, turned, is no wider than the screen.
      const figure = thPhone(w);
      const screen = w.media.width;
      const declaredWidth = declared(w, figure, 'width') ?? fail('The header phone declares no width');
      const wide = lengthOf(declaredWidth.replaceAll('100%', `${screen}px`), w.media) ?? fail(`The phone's width "${declaredWidth}" cannot be decided`);
      const turn = Math.abs(tiltOf(w, figure)) * Math.PI / 180;
      const across = wide * Math.cos(turn) + wide * PHONE_PROPORTIONS * Math.sin(turn);
      if (across > screen) fail(`The tilted phone is ${Math.round(across)}px across on a ${screen}px screen`);
    } },

    // ---------- The facts ----------
    { pattern: new RegExp(`^the figures of the ${QUIET} project page are one list in the hero's copy$`), run: (w, name) => {
      factsOf(w, name);
      if (all(w, 'main .figures, main dl').length) fail('The page has a row of figures too');
    } },
    { pattern: /^every figure of the Tareas Hogar project page is in monospace: its number in bold in the sage (#[0-9a-f]{6}|<sage>), then its label$/, run: (w, sage) => {
      onTareas(w);
      thFacts(w).items.forEach((item, index) => {
        const what = `"${text(item)}"`;
        const figure = data(w).figures[index];
        if (!monoIn(w, item)) fail(`${what} is not set in JetBrains Mono`);
        const [number, ...rest] = Array.from(item.children);
        if (!number || number.tagName !== 'B' || rest.length) fail(`${what} is not a number and its label`);
        same(text(item), `${figure.value[code(w)]} ${figure.label[code(w)]}`, `Fact ${index + 1}`);
        same(text(number), figure.value[code(w)], `The number of fact ${index + 1}`);
        if (Number(declared(w, number, 'font-weight') ?? 700) < 600) fail(`The number of ${what} is not bold`);
        accentIs(w, [number], sage);
      });
    } },
    { pattern: new RegExp(`^no figure of the ${QUIET} project page has a mark or a rule$`), run: (w, name) => {
      const { list, items } = factsOf(w, name);
      if (declared(w, list, 'list-style') !== 'none') fail('The list draws its markers');
      if (list.querySelector('hr, img, svg')) fail('The list holds a mark or a rule');
      for (const node of [list, ...items]) {
        const drawn = generatedOn(w, node);
        if (drawn) fail(`A fact draws a ::${drawn}`);
        for (const property of ['border', 'border-block', 'border-top', 'border-bottom', 'border-left', 'border-right', 'text-decoration', 'list-style']) {
          if (!drawsNothing(declared(w, node, property))) fail(`A fact has a rule or a mark (${property}: ${declared(w, node, property)})`);
        }
      }
    } },
    { pattern: new RegExp(`^the figures of the ${QUIET} project page are in (\\d+|<columns>) columns$`), run: (w, name, count) => {
      const { list, items } = factsOf(w, name);
      if (columns(w, list) !== Number(count) || laysInRow(w, list) || /column/.test(declared(w, list, 'grid-auto-flow') ?? '')) fail(`The facts are in ${columns(w, list)} columns, not ${count}`);
      for (const line of items) if (/^(inline|table-cell)/.test(declared(w, line, 'display') ?? '') || /left|right/.test(declared(w, line, 'float') ?? '')) fail('The facts share a line');
    } },
    { pattern: new RegExp(`^no figure of the ${QUIET} project page sits in a box of its own$`), run: (w, name) => {
      const { list, items } = factsOf(w, name);
      for (const item of [list, ...items]) for (const node of [item, ...Array.from(item.querySelectorAll('*'))]) boxless(w, node, 'A figure');
    } },
    { pattern: new RegExp(`^figure (\\S+) of the ${QUIET} project page is the number of (areas in its tested areas list|<source>)$`), run: (w, at, name, source) => {
      if (source !== 'areas in its tested areas list') fail(`Unknown source "${source}"`);
      const areas = areaList(w, name).length;
      same(figureOf(w, at).number, String(areas), `Figure ${at}`);
      const listed = dataSection(w, 'tested').uses!.length;
      if (listed !== areas) fail(`The page data lists ${listed} areas, the page ${areas}`);
    } },

    // ---------- The sections as rows of the pending list ----------
    { pattern: /^the sections of the Tareas Hogar project page are (\d+|<rows>) rows of the pending list, one under the other in one column$/, run: (w, count) => {
      onTareas(w);
      const list = query(w, 'main .th-list');
      const rows = thRows(w);
      if (rows.length !== Number(count) || list.children.length !== rows.length) fail(`${rows.length} rows, not ${count}`);
      // Every section of the page but the hero and the contact is a row.
      const others = all(w, 'main section').filter((node) => !rows.includes(node));
      if (others.length !== 2 || others[0] !== thHero(w) || others[1].id !== 'contacto') fail('A section of the page is no row of the list');
      if (laysInRow(w, list) || columns(w, list) !== 1) fail('The rows are not in one column');
      for (const row of rows) if (/left|right/.test(declared(w, row, 'float') ?? '') || /^(inline|table-cell)/.test(declared(w, row, 'display') ?? '') || declared(w, row, 'order') !== undefined) fail('A row does not stand under the one before it');
    } },
    { pattern: /^a rule in (#[0-9a-f]{6}|<rule>) runs over the first row of the Tareas Hogar project page and under every row$/, run: (w, colour) => {
      onTareas(w);
      const rows = thRows(w);
      const top = borderOn(w, query(w, 'main .th-list'), 'top') ?? borderOn(w, rows[0] ?? fail('The page has no row'), 'top');
      if (!top || top.colour !== colour || !top.width) fail(`Over the first row runs ${top?.value ?? 'no rule'}, not one in ${colour}`);
      for (const row of rows) {
        const rule = borderOn(w, row, 'bottom');
        if (!rule || rule.colour !== colour || !rule.width) fail(`Under "${text(row.querySelector('h2'))}" runs ${rule?.value ?? 'no rule'}, not one in ${colour}`);
      }
    } },
    { pattern: /^every row of the Tareas Hogar project page opens on an empty checkbox in the gutter, before its name line and its heading$/, run: (w) => {
      onTareas(w);
      for (const row of thRows(w)) {
        const what = `The row "${text(row.querySelector('h2'))}"`;
        const [box, body] = [row.firstElementChild!, row.children[1] ?? fail(`${what} has no body`)];
        if (!box.matches('.th-box') || box.childNodes.length) fail(`${what} does not open on an empty box`);
        if (generatedOn(w, box, EMPTY_CONTENT)) fail(`${what}'s box is not empty`);
        const [wide, high] = [lengthDeclared(w, box, 'width') ?? 0, lengthDeclared(w, box, 'height') ?? 0];
        if (wide <= 0 || wide !== high || !borderOn(w, box, 'top') || (lengthDeclared(w, box, 'border-radius') ?? 0) >= wide / 2) fail(`${what}'s box is no checkbox`);
        if (fillsOf(w, box).some((colour) => colour[3] > 0)) fail(`${what}'s box is filled`);
        const gutter = lengthOf(splitSpaces(declared(w, row, 'grid-template-columns') ?? '')[0] ?? '', w.media);
        if (!laysInRow(w, row) || gutter === undefined || gutter < wide || gutter > 48) fail(`${what}'s box stands in no gutter`);
        const [name, heading] = [body.querySelector('.tag'), body.querySelector('h2')];
        if (!name || !heading || !(name.compareDocumentPosition(heading) & 4) || !(box.compareDocumentPosition(name) & 4)) fail(`${what} is not its box, its name line and its heading`);
      }
    } },
    { pattern: /^the checkboxes of the Tareas Hogar project page are hidden from assistive technology and are not controls$/, run: (w) => {
      onTareas(w);
      const boxes = all(w, 'main .th-box');
      if (boxes.length !== thRows(w).length) fail(`${boxes.length} checkboxes`);
      for (const box of boxes) {
        if (!isHiddenPiece(w, box)) fail('A checkbox is read by screen readers');
        if (!['SPAN', 'DIV', 'I'].includes(box.tagName) || box.closest('a, button, label, summary') || ['tabindex', 'role', 'onclick', 'contenteditable'].some((name) => box.hasAttribute(name))) fail('A checkbox is a control');
        if (/pointer/.test(declared(w, box, 'cursor') ?? '')) fail('A checkbox offers to be ticked');
        const before = box.outerHTML;
        (box as HTMLElement).click();
        if (box.outerHTML !== before) fail('A checkbox changes when it is clicked');
      }
      if (all(w, 'main input, main [role="checkbox"]').length) fail('The page has a real checkbox');
    } },
    { pattern: /^the contact call to action of the Tareas Hogar project page has no checkbox$/, run: (w) => {
      onTareas(w);
      const last = contact(w);
      if (last.closest('.th-list') || last.querySelector('.th-box, input, [role="checkbox"]')) fail('The contact has a checkbox');
      for (const node of [last, ...Array.from(last.querySelectorAll('h2, p'))]) {
        const drawn = generatedOn(w, node);
        if (drawn) fail(`The contact draws a ::${drawn}`);
      }
    } },

    // ---------- The rules of the research ----------
    // Section 02 is a numbered list of titled items, as Germinator's cuts.
    { pattern: /^research rule (.+) of the Tareas Hogar project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      onTareas(w);
      const rules = cardsOf(w, '02');
      if (rules.length !== 4 || rules.some((rule) => rule.parentElement!.tagName !== 'OL')) fail(`${rules.length} research rules, or not in a numbered list`);
      const rule = nth(rules, at, 'research rule');
      same(text(rule.querySelector('h3')), title, `Research rule ${at}`);
      same(lineOf(rule), line, `Research rule ${at}'s line`);
    } },
    { pattern: /^research rule (.+) of the Tareas Hogar project page shows the number "(.+)" before its title$/, run: (w, at, number) => {
      onTareas(w);
      const rule = nth(cardsOf(w, '02'), at, 'research rule');
      const title = rule.querySelector('h3')!;
      if (rule.firstElementChild !== title) fail('The title does not open its rule');
      same(countedContent(w, rule, silentMark(w, title, 'before', `Research rule ${at}'s number`)), number, `Research rule ${at}'s number`);
    } },
    { pattern: /^the research rules of the Tareas Hogar project page are an ordered list of callouts, each with a sage rule at its left and a dark green (#[0-9a-f]{6}|<ground>) ground$/, run: (w, ground) => {
      onTareas(w);
      const rules = cardsOf(w, '02');
      if (rules.length !== 4 || rules.some((rule) => rule.parentElement!.tagName !== 'OL' || rule.parentElement !== rules[0].parentElement)) fail('The rules are not one ordered list of four');
      rules.forEach((rule, index) => sageCallout(w, rule, ground, `Research rule ${index + 1}`));
    } },
    { pattern: /^the numbers of the research rules of the Tareas Hogar project page are in sage and hidden from assistive technology$/, run: (w) => {
      onTareas(w);
      const rules = cardsOf(w, '02');
      if (declared(w, rules[0]?.parentElement ?? fail('No research rule'), 'list-style') !== 'none') fail('The list draws markers beside the numbers');
      for (const rule of rules) {
        const title = rule.querySelector('h3')!;
        if (!/counter\(/.test(silentMark(w, title, 'before', 'A rule\'s number'))) fail('A rule\'s number is not counted');
        hiddenMark(w, title, 'before', 'A rule\'s number');
        const colour = pseudoColour(w, title, 'before', 'color');
        if (!colour || hexOf(colour) !== TAREAS_SAGE) fail(`A rule's number is ${colour && hexOf(colour)}, not sage`);
      }
    } },
    { pattern: /^the research rules of the Tareas Hogar project page are in (\d+|<columns>) columns$/, run: (w, count) => {
      onTareas(w);
      const list = cardsOf(w, '02')[0]?.parentElement ?? fail('No research rule');
      if (columns(w, list) !== Number(count)) fail(`The rules are in ${columns(w, list)} columns, not ${count}`);
    } },

    // ---------- How it works ----------
    { pattern: /^every step of section 03 of the Tareas Hogar project page is numbered in a rounded sage square$/, run: (w) => {
      onTareas(w);
      const items = stepsOf(w, '03');
      if (items.length !== 4 || items.some((item) => item.parentElement!.tagName !== 'OL')) fail(`${items.length} steps, or not in a numbered list`);
      for (const [index, item] of items.entries()) {
        const what = `Step "${text(item).slice(0, 20)}"`;
        same(countedContent(w, item, silentMark(w, item, 'before', `${what} has no number`)), String(index + 1), `${what}'s number`);
        const ring = ringOf(w, item);
        if (!ring || hexOf(ring) !== TAREAS_SAGE) fail(`${what}'s square is ${ring && hexOf(ring)}, not sage`);
        const [wide, high, radius] = ['width', 'height', 'border-radius'].map((property) => lengthOf(pseudoIn(w, item, 'before', property) ?? '0', w.media) ?? 0);
        if (!isRoundedSquare(radius, wide, high)) fail(`${what}'s number is in ${wide}x${high} with a radius of ${radius}px, not a rounded square`);
      }
    } },
    { pattern: /^the phone of section 03 of the Tareas Hogar project page sits (centred under|at the right of|<place>) the steps$/, run: (w, place) => {
      onTareas(w);
      if (place !== 'centred under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      const [box, figure, list] = [query(w, 'main .th-how'), thSide(w), stepsOf(w, '03')[0]?.parentElement ?? fail('Section 03 has no steps')];
      if (!drawnBefore(w, box, list, figure) || laysInRow(w, box) !== (place === 'at the right of')) fail(`The phone is not ${place} the steps`);
      if (place === 'centred under' && declared(w, figure, 'justify-self') !== 'center') fail('The phone is not centred');
    } },
    { pattern: /^the phone of section 03 of the Tareas Hogar project page is tilted about (\d*\.?\d+|<tilt>)deg to the right$/, run: (w, angle) => {
      onTareas(w);
      tilted(w, thSide(w).querySelector('.android') ?? fail('Section 03 has no phone'), Number(angle), 'The phone of section 03');
    } },

    // ---------- The app's screens ----------
    { pattern: /^the phones of the app screens of the Tareas Hogar project page are tilted about (\d*\.?\d+|<tilt>)deg, alternately to each side, the first to the left$/, run: (w, angle) => {
      onTareas(w);
      screenPhones(w).forEach(({ figure }, index) => tilted(w, figure.querySelector('.android') ?? fail('A screen has no phone'), (index % 2 ? 1 : -1) * Number(angle), `The phone of app screen ${index + 1}`));
    } },
    { pattern: /^the title and line of every app screen of the Tareas Hogar project page are centred under its phone$/, run: (w) => {
      onTareas(w);
      for (const { card, figure } of screenPhones(w)) {
        const [title, line] = [card.querySelector('h3')!, card.querySelector('p') ?? fail('A screen has no line')];
        if (laysInRow(w, card) || !drawnBefore(w, card, figure, title) || !(figure.compareDocumentPosition(line) & 4)) fail(`"${text(title)}" is not under its phone`);
        for (const node of [title, line]) if (w.sheet.inherited(node, 'text-align', w.media) !== 'center') fail(`"${text(node)}" is not centred`);
        if (declared(w, card, 'justify-items') !== 'center') fail('The phone is not centred over its text');
      }
    } },

    // ---------- How it evolves: the app's history ----------
    { pattern: /^evolution row (.+) of the Tareas Hogar project page is dated "(.+)" and reads "(.+)"$/, run: (w, at, date, line) => {
      onTareas(w);
      const found = dayAndLine(nth(thHistory(w), at, 'evolution row'));
      same(text(found.day), date, `Evolution row ${at}'s date`);
      same(text(found.line), line, `Evolution row ${at}'s line`);
    } },
    { pattern: /^every evolution row of the Tareas Hogar project page is a done row with a check in the sage (#[0-9a-f]{6}|<sage>)$/, run: (w, sage) => {
      onTareas(w);
      for (const row of thHistory(w)) {
        silentMark(w, row, 'before', `The row "${text(row)}" has no check`, '✓');
        const fill = pseudoColour(w, row, 'before', 'background');
        if (!fill || hexOf(fill) !== sage) fail(`The check of "${text(row)}" is ${fill && hexOf(fill)}, not ${sage}`);
      }
    } },
    { pattern: /^the checks of the evolution rows of the Tareas Hogar project page are hidden from assistive technology$/, run: (w) => {
      onTareas(w);
      for (const row of thHistory(w)) {
        silentMark(w, row, 'before', 'A row has no check', '✓');
        hiddenMark(w, row, 'before', 'A check');
      }
    } },
    { pattern: /^the day of every evolution row of the Tareas Hogar project page is in monospace capitals in the sage (#[0-9a-f]{6}|<sage>), above its line$/, run: (w, sage) => {
      onTareas(w);
      for (const row of thHistory(w)) {
        const { day, line } = dayAndLine(row);
        const what = `The day "${text(day)}"`;
        if (!monoIn(w, day)) fail(`${what} is not set in JetBrains Mono`);
        if (w.sheet.inherited(day, 'text-transform', w.media) !== 'uppercase') fail(`${what} is not in capitals`);
        accentIs(w, [day], sage);
        if (!liesUnder(w, row, day, line)) fail(`${what} is not above its line`);
      }
    } },
    { pattern: /^a rule runs between the evolution rows of the Tareas Hogar project page, and none under the last$/, run: (w) => {
      onTareas(w);
      const rows = thHistory(w);
      for (const row of rows) {
        const last = row === rows.at(-1);
        if (borderOn(w, row, 'bottom') === last) fail(`${last ? 'A' : 'No'} rule runs under "${text(row)}"`);
      }
    } },

    // ---------- How it is tested ----------
    { pattern: new RegExp(`^tested area (.+) of the ${NAMED} project page reads "(.+)" and nothing else$`), run: (w, at, name, area) => {
      const areas = areaList(w, name);
      if (areas.length !== appOf(name).areaCount) fail(`${areas.length} tested areas, not ${appOf(name).areaCount}`);
      const item = nth(areas, at, 'tested area');
      same(text(item), area, `Tested area ${at}`);
      if (item.children.length) fail(`Tested area ${at} holds more than its name`);
      if (['title', 'aria-label', 'data-count', 'style'].some((attribute) => item.hasAttribute(attribute))) fail(`Tested area ${at} carries more than its name`);
      const drawn = generatedOn(w, item, EMPTY_CONTENT);
      if (drawn) fail(`Tested area ${at} draws a ::${drawn}`);
    } },
    { pattern: /^the tested areas of the Tareas Hogar project page are a list of outlined pills, with no count, no bar, no share and no total$/, run: (w) => {
      onTareas(w);
      for (const item of thAreas(w)) {
        const what = `"${text(item)}"`;
        const border = declared(w, item, 'border') ?? '';
        if (!/(^|\s)[1-9]\d*px\b/.test(border) || !/solid/.test(border) || !coloursIn(border).some((colour) => colour[3] > 0)) fail(`${what} has no outline`);
        if (fillsOf(w, item).some((colour) => colour[3] > 0)) fail(`${what} is filled, not outlined`);
        if (!isPill(lengthDeclared(w, item, 'border-radius') ?? 0, heightOf(w, item))) fail(`${what} is no pill`);
      }
      noCountOrBar(w);
    } },
    { pattern: new RegExp(`^the ${NAMED} project page shows no count of scenarios$`), run: (w, name) => {
      onNamed(w, name);
      const counts = writtenCounts(panel(NAMED_PAGES[name].panel).scenarios!);
      const seen = [open(w).title, text(open(w).body), ...all(w, '[content], [alt], [aria-label], [title]')
        .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))];
      for (const read of seen) {
        const found = SCENARIO_COUNT.exec(read)?.[0] ?? counts.find((count) => read.includes(count));
        if (found) fail(`The page shows a count of scenarios: "${found}"`);
      }
    } },
    { pattern: new RegExp(`^the page data of the ${NAMED} project page in src/core holds no count of scenarios and no share$`), run: (w, name) => {
      onNamed(w, name);
      const counts = writtenCounts(panel(NAMED_PAGES[name].panel).scenarios!);
      refuseCountKeys(data(w), 'page', (value, path) => {
        if (counts.some((count) => String(value).includes(count)) || SCENARIO_COUNT.test(String(value))) fail(`The page data holds a count of scenarios at ${path}: "${value}"`);
      });
      for (const use of dataSection(w, 'tested').uses!) if (Object.keys(use).join() !== 'name') fail(`An area holds ${Object.keys(use)}, not its name alone`);
    } }
  ];

  // ---------- The steps of the Turnero's own content (R51) ----------

  const onTurnero = (w: World) => { if (idOf(w) !== 'turnero') fail('The Turnero project page is not open'); };
  // One still image of the panel inside a holder: the panel's own file, its narrower copies on disk, no control around it.
  const panelImage = (w: World, holder: Element, alt: string, what: string) => {
    const images = Array.from(holder.querySelectorAll('img'));
    if (images.length !== 1) fail(`${what} has ${images.length} images`);
    const image = images[0];
    same(image.getAttribute('alt') ?? '', alt, `The image of ${what}`);
    // A page shows its panel's captures; Pyzza!'s page is not named as its panel (R55).
    const home = panel(SUBJECTS.find((page) => page.id === idOf(w))?.panel ?? idOf(w));
    const file = normalize(join(folderOf(w), image.getAttribute('src') ?? ''));
    const known = [...(home.shots ?? []).map((shot: { src: string }) => shot.src), ...(home.photos ?? []), ...(home.seal ? [home.seal.src] : []), ...(home.app ? [home.app.src] : []), ...pageCaptures(w).map((item) => item.src)].map((src: string) => normalize(src));
    if (!known.includes(file) || !existsSync(file)) fail(`The image of ${what} is ${file}, no capture or photo of the page`);
    copiesOnDisk(w, image);
    if (image.closest('button, a')) fail(`The image of ${what} is a control`);
    if (!shownElement(w.sheet, image, w.media)) fail(`The image of ${what} is not shown`);
    return image;
  };
  // The frames a capture can stand in: the site's phone, its window and the television.
  const FRAMES = '.android, .browser, .tv';
  // The one figure with an image beside a page's steps: reiBOT's avatar, the Curso Inicial seal, the Cinema CEFI and Pyzza! windows.
  const stepsFigure = (w: World) => {
    const found = Array.from(section(w, '02').querySelectorAll('figure img')).map((image) => image.closest('figure')!);
    return found.length === 1 ? found[0] : fail(`Section 02 has ${found.length} figures with an image`);
  };
  const besideSteps = (w: World, place: string, what: string) => placed(w, stepsOf(w, '02')[0]?.parentElement ?? fail('Section 02 has no steps'), stepsFigure(w), place, what);
  // Whether a piece sits beside or under another, by the box that holds both, the first coming earlier in the document.
  const placed = (w: World, first: Element, second: Element, place: string, what: string) => {
    if (place !== 'under' && place !== 'beside') fail(`Unknown place "${place}"`);
    const common = h.ancestorsUntil(second, undefined).find((node) => node.contains(first)) ?? fail(`${what} shares no container`);
    if (laysInRow(w, common) !== (place === 'beside')) fail(`${what} is not ${place}`);
    if (!(first.compareDocumentPosition(second) & 4)) fail(`${what} comes first in the document`);
  };
  // The page's screens: Turnero's section 03, Cinema CEFI's and Pyzza!'s section 05.
  const screensOf = (w: World, name: string) => {
    const page = subjectOf(name);
    if (idOf(w) !== page.id) fail(`The ${name} project page is not open`);
    const found = cardsOf(w, name === 'Turnero' ? '03' : '05');
    return found.length === 2 ? found : fail(`${found.length} screens`);
  };

  // The ticket's steps printed as a receipt: the ordered list of section 04.
  const tnReceipt = (w: World) => {
    const list = query(w, 'main .tn-receipt');
    if (list.tagName !== 'OL' || list.children.length !== 4 || !section(w, '04').contains(list)) fail('The ticket\'s four steps are not an ordered list in section 04');
    return list;
  };
  // The colours a node's background paints, and the values of a mask under any of its names.
  const fillsOf = (w: World, node: Element) => coloursIn(w.sheet.resolve(node, declared(w, node, 'background') ?? declared(w, node, 'background-color') ?? '', w.media));
  const maskOf = (w: World, node: Element, ...more: string[]) => ['mask', 'mask-image', '-webkit-mask-image', ...more].map((property) => declared(w, node, property) ?? '').join(' ');
  const ringOf = (w: World, step: Element) => pseudoColour(w, step, 'before', 'border-color') ?? pseudoColour(w, step, 'before', 'border');
  const withDescendants = (node: Element) => [node, ...Array.from(node.querySelectorAll('*'))];
  // What the stylesheet writes before or after a node and everything inside it.
  const drawnIn = (w: World, root: Element) => withDescendants(root).flatMap((node) => (['before', 'after'] as const)
    .map((pseudo) => ({ node, pseudo, content: pseudoIn(w, node, pseudo, 'content') ?? '' })).filter(({ content }) => content !== ''));
  const wraps = (w: World, node: Element) => !/nowrap|^pre$/.test(w.sheet.inherited(node, 'white-space', w.media) ?? '');
  // The section of the tested areas names them with no figure and nothing that measures them, drawn pieces included.
  const noCountOrBar = (w: World, number = '06') => {
    const part = section(w, number);
    if (part.querySelector('.track, .bars, progress, meter, [style], [class*="count"], [class*="total"], [class*="share"]')) fail('The section draws a bar or a count');
    const figure = /\d/.exec(text(part));
    if (figure) fail(`The section shows a figure: "${text(part).slice(Math.max(0, figure.index - 20), figure.index + 20)}"`);
    for (const { content } of drawnIn(w, part)) if (/counter|attr\(|\d/.test(content)) fail(`The section draws a figure: ${content}`);
  };
  const clipsSpill = (w: World) => {
    if (!['clip', 'hidden'].some((clip) => [open(w).documentElement, open(w).body].some((node) => declared(w, node, 'overflow-x') === clip))) fail('The page does not clip what spills past the screen');
  };
  // The text a generated mark draws, without its empty alternative and its quotes.
  const drawnText = (content: string) => words(content.replace(/\s*\/\s*""\s*$/, '').replace(/"([^"]*)"/g, '$1'));
  const turneroSteps: StepDefinition[] = [
    // ---------- The room's own layout: ground, hero, facts, calls, monitor and receipt (R51) ----------
    { pattern: /^the Turnero project page's ground is (#[0-9a-f]{6}|<ground>) with a (#[0-9a-f]{6}|<glow>) glow at its top right$/, run: (w, ground, glow) => {
      onTurnero(w);
      groundNames(w, [ground, glow]);
      const layers = splitList(['background', 'background-image'].map((property) => declared(w, open(w).body, property) ?? '').join(', '));
      const lit = layers.find((layer) => /radial-gradient/.test(layer) && coloursIn(layer).map(hexOf).includes(glow)) ?? fail(`No gradient of the ground is the ${glow} glow`);
      const centre = /\bat\s+(\S+)\s+(\S+)/.exec(lit) ?? fail(`The glow "${lit}" names no centre`);
      const [x, y] = [centre[1], centre[2]];
      if (!(parseFloat(x) >= 50 && /%$/.test(x) || x === 'right') || !(parseFloat(y) <= 10 || y === 'top')) fail(`The glow is centred at ${x} ${y}, not at the top right`);
    } },
    { pattern: /^the accent of the Turnero project page is the orchid (#[0-9a-f]{6}|<accent>)$/, run: (w, accent) => {
      onTurnero(w);
      accentIs(w, [query(w, 'main .tag')], accent);
      const rule = coloursIn(w.sheet.resolve(query(w, '.tn-card'), declared(w, query(w, '.tn-card'), 'border-left') ?? '', w.media)).map(hexOf);
      if (!rule.includes(accent)) fail(`The card's rule is ${JSON.stringify(rule)}, not ${accent}`);
      const ring = ringOf(w, stepsOf(w, '02')[0]);
      if (!ring || hexOf(ring) !== accent) fail(`The step ring is ${ring && hexOf(ring)}, not ${accent}`);
      const filled = query(w, '.tn-card .actions a:not(.outline)');
      const fill = fillsOf(w, filled).map(hexOf);
      if (fill.length !== 1 || fill[0] !== accent) fail(`The filled button is ${JSON.stringify(fill)}, not ${accent}`);
    } },

    // The hero is the panel's: its kiosk photo edge to edge, fading into the page at its foot, and over its foot the card.
    { pattern: /^the hero of the Turnero project page shows the panel's kiosk photo described as "(.+)", edge to edge of the screen, fading into the page at its foot$/, run: (w, alt) => {
      onTurnero(w);
      const hero = query(w, 'main .tn-hero');
      const photo = query(w, 'main .tn-hero .tn-photo');
      panelImage(w, photo, alt, 'the kiosk photo');
      const margin = splitSpaces(declared(w, hero, 'margin-inline') ?? declared(w, hero, 'margin') ?? '').slice(-1)[0] ?? '';
      if (!/^calc\(50% - 50vw\)$/.test(margin)) fail(`The hero's side margins are "${margin}", not the screen's width (calc(50% - 50vw))`);
      clipsSpill(w);
      const image = photo.querySelector('img')!;
      if (declared(w, image, 'width') !== '100%' || declared(w, image, 'object-fit') !== 'cover') fail('The photo does not fill its box edge to edge');
      const fade = maskOf(w, photo);
      if (!/linear-gradient/.test(fade) || !/transparent/.test(fade)) fail(`The photo's foot does not fade (mask: ${fade.trim() || 'none'})`);
    } },
    { pattern: /^the kiosk photo of the Turnero project page's hero is not a button$/, run: (w) => {
      onTurnero(w);
      stillCapture(query(w, 'main .tn-hero .tn-photo'));
    } },
    { pattern: /^the card of the Turnero project page floats over the foot of the photo at its bottom left, with an orchid rule at its left$/, run: (w) => {
      onTurnero(w);
      const [card, photo] = [query(w, 'main .tn-card'), query(w, 'main .tn-photo')];
      if (!(photo.compareDocumentPosition(card) & 4)) fail('The card does not come after the photo');
      const [top, , , left] = h.sidesOf(w, card, 'margin');
      if (top >= 0) fail(`The card's top margin is ${top}px: it does not overlap the photo's foot`);
      if (left <= 0 || /auto/.test(splitSpaces(declared(w, card, 'margin') ?? '')[3] ?? '')) fail('The card is not at the left');
      if (declared(w, card, 'position') !== 'relative' || !(Number(declared(w, card, 'z-index') ?? NaN) > 0)) fail('The card is not laid over the photo');
      const rule = declared(w, card, 'border-left') ?? '';
      if (!/(^|\s)[2-9]px\b/.test(rule) || !/solid/.test(rule) || !coloursIn(rule).map(hexOf).includes('#d986cf')) fail(`The card's rule is "${rule}", not an orchid one`);
    } },
    { pattern: /^the card of the Turnero project page holds, in order, the label, the title, the pitch, the facts and the buttons$/, run: (w) => {
      onTurnero(w);
      const roles = Array.from(query(w, 'main .tn-card').children).map((node) => (node.matches('.kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch' : node.matches('.tn-facts') ? 'facts' : node.matches('.actions') ? 'buttons' : node.tagName));
      same(roles.join(', '), 'label, title, pitch, facts, buttons', 'The card holds');
    } },
    { pattern: /^neither the photo nor the card of the Turnero project page reaches past the screen's width$/, run: (w) => {
      onTurnero(w);
      const screen = w.media.width;
      const inScreen = (value: string | undefined, what: string) => {
        const wide = lengthOf((value ?? '').replaceAll('100%', `${screen}px`), w.media);
        if (wide === undefined) fail(`${what} is "${value}", which the stylesheet reading cannot decide`);
        return wide;
      };
      const [photo, card] = [query(w, 'main .tn-hero .tn-photo'), query(w, 'main .tn-card')];
      if ((declared(w, photo, 'width') ?? '100%') !== '100%') fail('The photo is wider than the screen');
      const wide = inScreen(declared(w, card, 'width') ?? declared(w, card, 'max-width'), 'The card\'s width');
      const [, , , left] = h.sidesOf(w, card, 'margin');
      if (left + wide > screen) fail(`The card reaches ${left + wide}px on a ${screen}px screen`);
      clipsSpill(w);
    } },
    { pattern: /^the kiosk photo of the Turnero project page shows only in its hero$/, run: (w) => {
      onTurnero(w);
      const file = query(w, 'main .tn-photo img').getAttribute('src');
      const shown = all(w, 'main img').filter((image) => image.getAttribute('src') === file);
      if (shown.length !== 1 || !shown[0].closest('.tn-hero')) fail(`The kiosk photo shows ${shown.length} times`);
    } },

    // The four facts: one printed list inside the card, between two dashed rules.
    { pattern: /^the figures of the Turnero project page are one list inside the hero's card, between two dashed rules$/, run: (w) => {
      onTurnero(w);
      const list = query(w, 'main .tn-facts');
      if (list.tagName !== 'UL' || list.children.length !== 4 || list.parentElement !== query(w, 'main .tn-card')) fail('The facts are not one list of four inside the card');
      const [block, top, bottom] = ['border-block', 'border-top', 'border-bottom'].map((property) => declared(w, list, property) ?? '');
      const dashed = (rule: string) => /dashed/.test(rule) && !drawsNothing(rule);
      if (!(dashed(block) || (dashed(top) && dashed(bottom)))) fail(`The list's rules are "${block || `${top} / ${bottom}`}", not two dashed ones`);
    } },
    { pattern: /^every figure of the Turnero project page is one line in monospace: an orchid "(.+)", its number in bold white and its label$/, run: (w, mark) => {
      onTurnero(w);
      for (const item of all(w, 'main .tn-facts > li')) {
        const what = `"${text(item)}"`;
        if (!monoIn(w, item)) fail(`${what} is not set in JetBrains Mono`);
        const [number] = Array.from(item.children);
        if (!number || number.tagName !== 'B' || !text(item).startsWith(text(number)) || text(item) === text(number)) fail(`${what} does not read as a number before its label`);
        if (item.querySelector('br') || /flex|grid/.test(declared(w, item, 'display') ?? '')) fail(`${what} is not one line`);
        if (!familyIs(w, number, 'white') || Number(declared(w, number, 'font-weight')) < 600) fail(`The number of ${what} is not bold white`);
        same(drawnText(silentMark(w, item, 'before', `The mark of ${what}`)), mark, `The mark of ${what}`);
        const colour = pseudoColour(w, item, 'before', 'color');
        if (!colour || hexOf(colour) !== '#d986cf') fail(`The mark of ${what} is not orchid`);
      }
    } },
    { pattern: /^the "(.+)" marks of the Turnero project page's figures are hidden from assistive technology$/, run: (w, mark) => {
      onTurnero(w);
      for (const item of all(w, 'main .tn-facts > li')) { same(drawnText(silentMark(w, item, 'before', 'A mark')), mark, 'A mark'); hiddenMark(w, item, 'before', 'A mark'); }
    } },
    { pattern: /^the figures of the Turnero project page are in (.+) columns$/, run: (w, count) => {
      onTurnero(w);
      const list = query(w, 'main .tn-facts');
      if (columns(w, list) !== Number(count) || laysInRow(w, list)) fail(`The figures are in ${columns(w, list)} columns, not ${count}`);
      for (const line of Array.from(list.children)) if (/^(inline|flex|grid|table-cell)/.test(declared(w, line, 'display') ?? '') || /left|right/.test(declared(w, line, 'float') ?? '')) fail('The lines share a row');
    } },
    { pattern: /^no figure of the Turnero project page sits in a box of its own$/, run: (w) => {
      onTurnero(w);
      for (const item of all(w, 'main .tn-facts > li')) for (const node of [item, ...Array.from(item.querySelectorAll('*'))]) boxless(w, node, 'A figure');
    } },

    // How it works: the steps beside the room's monitor, in a flat television.
    { pattern: /^section 02 of the Turnero project page shows the capture "(.+)" in a flat 16:9 television$/, run: (w, alt) => {
      onTurnero(w);
      const tvs = Array.from(section(w, '02').querySelectorAll('.tv'));
      if (tvs.length !== 1) fail(`Section 02 has ${tvs.length} televisions`);
      const screen = tvs[0].querySelector('.tv-panel') ?? fail('The television has no screen');
      // The capture sets the screen's shape, so the frame is as thick on every side.
      const lit = screen.querySelector('img') ?? fail('The screen shows no capture');
      if (words(declared(w, lit, 'aspect-ratio') ?? '').replace(/\s/g, '') !== '16/9') fail(`The television's screen is ${declared(w, lit, 'aspect-ratio')}, not 16:9`);
      panelImage(w, screen, alt, 'the television');
      if (section(w, '02').querySelector('.android, .browser')) fail('Section 02 has a phone or a window too');
    } },
    { pattern: /^the television of section 02 of the Turnero project page is decoration around the capture, hidden from assistive technology$/, run: (w) => {
      onTurnero(w);
      const tv = query(w, 'main .tn-monitor .tv');
      const stand = tv.querySelector('.tv-stand') ?? fail('The television has no stand');
      if (stand.getAttribute('aria-hidden') !== 'true' || inAccessibilityTree(w.sheet, stand, w.media)) fail('The television\'s stand is read by screen readers');
      if (tv.hasAttribute('role') || tv.hasAttribute('aria-label') || tv.querySelector('figcaption, [role], [aria-label]')) fail('The television is named for assistive technology');
    } },
    { pattern: /^the capture of section 02 of the Turnero project page is not a button$/, run: (w) => {
      onTurnero(w);
      stillCapture(query(w, 'main .tn-monitor'));
    } },
    { pattern: /^the television of section 02 of the Turnero project page sits (under|beside|<place>) the steps$/, run: (w, place) => {
      onTurnero(w);
      placed(w, stepsOf(w, '02')[0].parentElement!, query(w, 'main .tn-monitor'), place, 'The television');
    } },
    { pattern: /^every step of section 02 of the Turnero project page is numbered in an orchid ring$/, run: (w) => {
      onTurnero(w);
      const items = stepsOf(w, '02');
      if (items.length !== 4 || items.some((item) => item.parentElement!.tagName !== 'OL')) fail(`${items.length} steps, or not in a numbered list`);
      for (const [index, item] of items.entries()) {
        const what = `Step "${text(item).slice(0, 20)}"`;
        same(countedContent(w, item, silentMark(w, item, 'before', `${what} has no number`)), String(index + 1), `${what}'s number`);
        const ring = ringOf(w, item);
        if (!ring || hexOf(ring) !== '#d986cf') fail(`${what} has no orchid ring`);
        if (!(lengthOf(pseudoIn(w, item, 'before', 'border-radius') ?? '0', w.media) ?? 0)) fail(`${what}'s ring is square`);
      }
    } },

    // The calls: "Turno" / "Ticket" with the section's place, on the room's monitor.
    { pattern: /^section (.+) of the Turnero project page opens on a call reading "(.+)" with "(.+)", before its name line and its heading$/, run: (w, number, word, place) => {
      onTurnero(w);
      const part = section(w, number);
      const call = part.querySelector('.tn-call') ?? fail(`Section ${number} has no call`);
      same(text(call.querySelector('small')), word, `The word of call ${number}`);
      same(text(call.querySelector('b')), place, `The number of call ${number}`);
      const [tag, heading] = [part.querySelector('.tag')!, part.querySelector('h2')!];
      if (!(call.compareDocumentPosition(tag) & 4) || !(call.compareDocumentPosition(heading) & 4)) fail('The call does not come before the name line and the heading');
      if (part.firstElementChild !== call && part.firstElementChild?.firstElementChild !== call) fail('Something comes before the call');
    } },
    { pattern: /^every call of the Turnero project page is a wine (#[0-9a-f]{6}|<plate>) plate with its word in gold (#[0-9a-f]{6}|<gold>) and its number in red (#[0-9a-f]{6}|<red>) on a white tile$/, run: (w, plate, gold, red) => {
      onTurnero(w);
      const calls = all(w, 'main .tn-call');
      if (calls.length !== data(w).sections.length) fail(`${calls.length} calls, not one for each section`);
      const ink = (node: Element, property: string) => { const found = coloursIn(w.sheet.resolve(node, w.sheet.inherited(node, property, w.media) ?? declared(w, node, property) ?? '', w.media)).find((colour) => colour[3] === 1); return found && hexOf(found); };
      const paint = (node: Element) => fillsOf(w, node).filter((colour) => colour[3] === 1).map(hexOf);
      for (const call of calls) {
        const [word, number] = [call.querySelector('small')!, call.querySelector('b')!];
        if (JSON.stringify(paint(call)) !== JSON.stringify([plate])) fail(`The plate is ${JSON.stringify(paint(call))}, not ${plate}`);
        if (ink(word, 'color') !== gold) fail(`The word is ${ink(word, 'color')}, not ${gold}`);
        if (ink(number, 'color') !== red) fail(`The number is ${ink(number, 'color')}, not ${red}`);
        if (JSON.stringify(paint(number)) !== JSON.stringify(['#ffffff'])) fail(`The tile is ${JSON.stringify(paint(number))}, not white`);
      }
    } },
    { pattern: /^the calls of the Turnero project page are hidden from assistive technology$/, run: (w) => {
      onTurnero(w);
      for (const call of all(w, 'main .tn-call')) if (call.getAttribute('aria-hidden') !== 'true' || inAccessibilityTree(w.sheet, call, w.media)) fail('A call is read by screen readers');
    } },
    { pattern: /^the word of the calls of the Turnero project page is the (Spanish|English|<language>) text of its page data in src\/core$/, run: (w, language) => {
      onTurnero(w);
      if (language !== 'Spanish' && language !== 'English') fail(`Unknown language "${language}"`);
      const expected = data(w).call?.[language === 'Spanish' ? 'es' : 'en'] ?? fail('The page data holds no call word');
      for (const call of all(w, 'main .tn-call')) same(text(call.querySelector('small')), expected, 'The word of a call');
    } },
    { pattern: /^the contact call to action of the Turnero project page has no call$/, run: (w) => {
      onTurnero(w);
      if (contact(w).querySelector('.tn-call')) fail('The contact has a call');
    } },

    // The ticket: the printer's path printed as the receipt it prints.
    { pattern: /^the steps of section 04 of the Turnero project page are an ordered list printed as a paper receipt of (#[0-9a-f]{6}|<paper>) with dark ink and a torn foot$/, run: (w, paper) => {
      onTurnero(w);
      const list = tnReceipt(w);
      const ground = fillsOf(w, list).map(hexOf);
      if (JSON.stringify(ground) !== JSON.stringify([paper])) fail(`The receipt's paper is ${JSON.stringify(ground)}, not ${paper}`);
      const inks = Array.from(list.querySelectorAll('h3, p')).map((node) => colourOf(w, node));
      if (!inks.length || inks.some((colour) => !colour || !isDarkInk(colour))) fail('The receipt\'s ink is not dark');
      const foot = maskOf(w, list, 'clip-path');
      if (!/radial-gradient|polygon/.test(foot)) fail(`The receipt's foot is not torn (${foot.trim() || 'no mask'})`);
    } },
    { pattern: /^the receipt of the Turnero project page is at most (\d+|<most>) pixels wide$/, run: (w, most) => {
      onTurnero(w);
      const list = tnReceipt(w);
      const widths = ['width', 'max-width'].map((property) => declared(w, list, property)).filter((value): value is string => value !== undefined)
        .map((value) => lengthOf(value.replaceAll('100%', '100000px'), w.media)).filter((value): value is number => value !== undefined);
      // The cap the scenario names is the one the stylesheet declares: a wider one would let any larger number pass.
      const cap = widths.length ? Math.min(...widths) : fail('The receipt is as wide as its holder');
      if (cap !== Number(most)) fail(`The receipt is capped at ${cap}px, not at ${most}`);
    } },
    { pattern: /^a dashed rule parts every two steps of the Turnero project page's receipt$/, run: (w) => {
      onTurnero(w);
      const items = Array.from(tnReceipt(w).children);
      items.forEach((item, at) => {
        const rule = declared(w, item, 'border-bottom') ?? '';
        const parts = at < items.length - 1;
        if (parts !== (/dashed/.test(rule) && !drawsNothing(rule))) fail(`Step ${at + 1} has the rule "${rule}": ${parts ? 'no dashed rule parts it from the next' : 'a rule closes the last step'}`);
      });
    } },
    { pattern: /^the receipt of the Turnero project page closes on "(.+)" in large type, under a solid rule$/, run: (w, closing) => {
      onTurnero(w);
      const list = tnReceipt(w);
      same(drawnText(silentMark(w, list, 'after', 'The closing')), closing, 'The closing');
      const size = /(\d*\.?\d+)px/.exec(pseudoIn(w, list, 'after', 'font') ?? pseudoIn(w, list, 'after', 'font-size') ?? '')?.[1];
      if (!size || parseFloat(size) < 36) fail(`The closing is ${size ?? 'unsized'}px, not large type`);
      const rule = pseudoIn(w, list, 'after', 'border-top') ?? '';
      if (!/solid/.test(rule) || drawsNothing(rule)) fail(`The rule over the closing is "${rule}", not a solid one`);
    } },
    { pattern: /^the step numbers and the closing of the Turnero project page's receipt are hidden from assistive technology$/, run: (w) => {
      onTurnero(w);
      const list = tnReceipt(w);
      hiddenMark(w, list, 'after', 'The closing');
      for (const title of Array.from(list.querySelectorAll('h3'))) { silentMark(w, title, 'before', 'A step number'); hiddenMark(w, title, 'before', 'A step number'); }
    } },
    { pattern: /^the receipt of the Turnero project page sits (under|at the right of|<place>) the lead of section 04$/, run: (w, place) => {
      onTurnero(w);
      if (place !== 'under' && place !== 'at the right of' && place !== '<place>') fail(`Unknown place "${place}"`);
      placed(w, query(w, 'main .tn-ticket > div'), tnReceipt(w), place === 'under' ? 'under' : 'beside', 'The receipt');
    } },
    { pattern: /^ticket step (.+) of the Turnero project page's receipt has its title "(.+)" in monospace capitals after its number "(.+)" in red (#[0-9a-f]{6}|<red>)$/, run: (w, at, title, number, red) => {
      onTurnero(w);
      const list = tnReceipt(w);
      const step = nth(Array.from(list.children), at, 'ticket step');
      const heading = step.querySelector('h3') ?? fail('The step has no title');
      same(text(heading), title, `Ticket step ${at}`);
      if (!monoIn(w, heading)) fail('The title is not set in JetBrains Mono');
      if (w.sheet.inherited(heading, 'text-transform', w.media) !== 'uppercase') fail('The title is not in capitals');
      if (declared(w, list, 'counter-reset') === undefined || declared(w, step, 'counter-increment') === undefined) fail('The steps are not counted');
      const content = pseudoIn(w, heading, 'before', 'content') ?? fail('The title draws no number');
      const drawn = drawnText(content.replace(/counter\(\s*[\w-]+\s*(?:,\s*([\w-]+))?\)/g, (_, style) => (style === 'decimal-leading-zero' ? String(position(at) + 1).padStart(2, '0') : String(position(at) + 1))));
      same(drawn, number, `The number of ticket step ${at}`);
      const colour = pseudoColour(w, heading, 'before', 'color');
      if (!colour || hexOf(colour) !== red) fail(`The number is ${colour && hexOf(colour)}, not ${red}`);
    } },
    // The screens of a page whose captures left its panel (R51, R54, R55, R58): two windows, each with its title and line.
    { pattern: /^screen (.+) of the (Turnero|Cinema CEFI|Pyzza!) project page shows the capture "(.+)" in a window titled "(.+)"$/, run: (w, at, name, alt, title) => {
      const item = nth(screensOf(w, name), at, 'screen');
      const windows = Array.from(item.querySelectorAll('.browser'));
      if (windows.length !== 1) fail(`Screen ${at} has ${windows.length} windows`);
      same(text(windows[0].querySelector('.bar .addr')), title, `The window of screen ${at}`);
      panelImage(w, windows[0], alt, `screen ${at}`);
    } },
    { pattern: /^screen (.+) of the (Turnero|Cinema CEFI|Pyzza!) project page reads "(.+)" with "(.+)"$/, run: (w, at, name, title, line) => {
      const item = nth(screensOf(w, name), at, 'screen');
      same(text(item.querySelector('h3')), title, `Screen ${at}`);
      same(lineOf(item), line, `Screen ${at}'s line`);
    } },
    { pattern: /^the screens of the (Turnero|Cinema CEFI|Pyzza!) project page are in (.+) columns$/, run: (w, name, count) => {
      const found = columns(w, screensOf(w, name)[0].parentElement!);
      if (found !== Number(count)) fail(`The screens are in ${found} columns, not ${count}`);
    } },
    { pattern: /^every screen of section 05 of the (Cinema CEFI|Pyzza!) project page is printed inside its window frame, with its header$/, run: (w, name) => {
      for (const item of screensOf(w, name)) printsWhole(w, windowParts(onlyWindow(item, 'A screen')));
    } },
    // The ticket's way (section 04) is a numbered list of titled items, as Germinator's cuts.
    { pattern: /^ticket step (.+) of the Turnero project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      onTurnero(w);
      const items = cardsOf(w, '04');
      if (items.length !== 4 || items.some((item) => item.parentElement!.tagName !== 'OL')) fail(`${items.length} ticket steps, or not in a numbered list`);
      const item = nth(items, at, 'ticket step');
      same(text(item.querySelector('h3')), title, `Ticket step ${at}`);
      same(lineOf(item), line, `Ticket step ${at}'s line`);
    } },
    { pattern: /^no anchor of the (Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!) project page leads outside the site, the mailto link aside$/, run: (w, name) => {
      if (idOf(w) !== subjectOf(name).id) fail(`The ${name} project page is not open`);
      for (const link of all(w, 'a')) {
        const href = link.getAttribute('href') ?? fail('An anchor has no address');
        if (href.startsWith('mailto:')) continue;
        const address = new URL(href, pageAddress(idOf(w)));
        if (address.origin !== new URL(SITE_ADDRESS).origin) fail(`An anchor leads to ${address.href}`);
        if (link.hasAttribute('target')) fail(`The anchor to ${href} opens another tab`);
      }
    } }
  ];

  // ---------- The steps of reiBOT's own content (R52) ----------

  const onReibot = (w: World) => { if (idOf(w) !== 'reibot') fail('The reiBOT project page is not open'); };
  // The page's one phone: the site's Android phone holding the panel's chat, as WhatsApp, in an aside beside the story.
  const chatPhone = (w: World) => {
    const found = Array.from(main(w).querySelectorAll('.android'));
    return found.length === 1 ? found[0] : fail(`The page has ${found.length} phones`);
  };
  const deviceAside = (w: World) => chatPhone(w).closest('aside') ?? fail('The phone is not in an aside');
  // The box that holds the whole story: the header, every section and the call to action.
  const storyOf = (w: World) => {
    const story = header(w).parentElement!;
    if (story === main(w) || !story.contains(lastSection(w))) fail('The header and the call to action share no box of the story');
    return story;
  };
  const orderOf = (w: World, node: Element) => Number(declared(w, node, 'order') ?? 0);
  // What a message says: its texts, without the name of whom it quotes, which follows the page language.
  const said = (message: Element) => Array.from(message.querySelectorAll('.text')).map((item) => words(item.textContent ?? '')).join(' | ');
  const titledItems = (w: World, number: string, what: string) => {
    const found = cardsOf(w, number);
    return found.length === 4 ? found : fail(`Section ${number} has ${found.length} ${what}`);
  };
  const readsTitled = (item: Element, title: string, line: string, what: string) => {
    same(text(item.querySelector('h3')), title, what);
    same(lineOf(item), line, `${what}'s line`);
  };
  const monoFamily = (w: World, node: Element) => words(w.sheet.resolve(node, familyOf(w, node), w.media));

  const reibotSteps: StepDefinition[] = [
    { pattern: /^the reiBOT project page's ground is the near-black #0c0203 with a #5a0d08 glow$/, run: (w) => { onReibot(w); groundNames(w, ['#0c0203', '#5a0d08']); } },
    { pattern: /^the accent of the reiBOT project page is the red #ff5a45$/, run: (w) => { onReibot(w); accentIs(w, accentNodes(w), '#ff5a45'); } },
    { pattern: /^the "i" of the title of the reiBOT project page is in the red (#[0-9a-f]{6})$/, run: (w, colour) => {
      onReibot(w);
      const marks = Array.from(query(w, 'h1').querySelectorAll('em, mark, span'));
      if (marks.length !== 1 || text(marks[0]) !== 'i') fail(`The title marks ${JSON.stringify(marks.map(text))}, not the "i"`);
      accentIs(w, marks, colour);
    } },
    { pattern: /^the reiBOT project page shows the panel's sample chat in an Android phone, with its header and its input bar, in an aside$/, run: (w) => {
      onReibot(w);
      const phone = chatPhone(w);
      deviceAside(w);
      const parts = ['.wa-head', '.chat', '.wa-input'].map((selector) => phone.querySelector(selector) ?? fail(`The phone shows no ${selector}`));
      for (let i = 1; i < parts.length; i += 1) if (!(parts[i - 1].compareDocumentPosition(parts[i]) & 4)) fail('The phone does not show its header, chat and input bar in order');
      for (const part of [parts[0], parts[2]]) if (inAccessibilityTree(w.sheet, part, w.media)) fail('The phone\'s header or input bar is read by screen readers');
      const portfolio = panelIn(code(w));
      const original = Array.from(portfolio.document.querySelectorAll('#reibot .chat > li')).map(said);
      const shown = Array.from(parts[1].querySelectorAll(':scope > li')).map(said);
      if (!original.length || JSON.stringify(shown) !== JSON.stringify(original)) fail(`The phone's chat is not the panel's: ${JSON.stringify(shown)}`);
      same(parts[1].getAttribute('aria-label') ?? '', portfolio.document.querySelector('#reibot .chat')!.getAttribute('aria-label') ?? '', 'The chat\'s label');
      if (main(w).querySelector('.browser, .tv')) fail('The page has a window or a television too');
    } },
    { pattern: /^every message of the sample chat of the reiBOT project page is in Spanish and marked as Spanish$/, run: (w) => {
      onReibot(w);
      const spanish = Array.from(panelIn('es').document.querySelectorAll('#reibot .chat > li')).map(said);
      const messages = Array.from(chatPhone(w).querySelectorAll('.chat > li'));
      if (!messages.length || messages.length !== spanish.length) fail(`${messages.length} messages`);
      messages.forEach((message, index) => {
        if (message.getAttribute('lang') !== 'es') fail(`Message ${index + 1} is not marked as Spanish`);
        if (said(message) !== spanish[index]) fail(`Message ${index + 1} is not the Spanish original`);
      });
    } },
    // Below 960px the phone comes under the hero, before the rest of the story; from 960px it stands beside the whole story and stays in view while it scrolls.
    { pattern: /^the phone of the reiBOT project page sits (under the hero|beside the whole story, fixed in view while it scrolls|<place>)$/, run: (w, place) => {
      onReibot(w);
      const [hero, aside, phone, story] = [header(w), deviceAside(w), chatPhone(w), storyOf(w)];
      if (place === 'under the hero') {
        if (declared(w, story, 'display') !== 'contents') fail('The story is a box of its own: the phone cannot sit between its hero and the rest');
        if (columns(w, main(w)) !== 1) fail(`The page is in ${columns(w, main(w))} columns`);
        const rest = Array.from(story.children).filter((node) => node !== hero);
        if (!(orderOf(w, hero) < orderOf(w, aside) && rest.every((node) => orderOf(w, aside) < orderOf(w, node)))) fail('The phone does not come after the hero and before the rest of the story');
      } else if (place === 'beside the whole story, fixed in view while it scrolls') {
        if (columns(w, main(w)) !== 2 || story.contains(aside) || declared(w, story, 'display') === 'contents') fail('The phone is not in a column beside the story');
        const holder = [phone, ...h.ancestorsUntil(phone, undefined).filter((node) => aside.contains(node))].find((node) => declared(w, node, 'position') === 'sticky');
        if (!holder || !((lengthDeclared(w, holder, 'top') ?? 0) > 0)) fail('The phone does not stay in view while the story scrolls');
        if (declared(w, aside, 'align-self') !== 'stretch') fail('The phone\'s column is not as tall as the story');
      } else fail(`Unknown place "${place}"`);
    } },
    { pattern: /^step (.+) of section 02 of the reiBOT project page shows "(.+)" in monospace$/, run: (w, at, commands) => {
      onReibot(w);
      const codes = Array.from(nth(stepsOf(w, '02'), at, 'step').querySelectorAll('code')).filter((node) => !node.closest('.rb-sent'));
      same(codes.map(text).join(', '), commands, `The commands of step ${at}`);
      for (const node of codes) if (!monoFamily(w, node).includes('JetBrains Mono')) fail(`"${text(node)}" is set in ${monoFamily(w, node)}`);
    } },
    // Each command is the message the student sent, as a bubble before the step that explains it.
    { pattern: /^step (.+) of section 02 of the reiBOT project page comes after a sent WhatsApp bubble reading "(.+)"$/, run: (w, at, sent) => {
      onReibot(w);
      const item = nth(stepsOf(w, '02'), at, 'step');
      const bubble = item.firstElementChild ?? fail('The step is empty');
      same(text(bubble), sent, `The bubble of step ${at}`);
      if (!(bubble.compareDocumentPosition(item.lastElementChild!) & 4) || bubble === item.lastElementChild) fail('The bubble does not come before the step');
      const ground = coloursIn(['background', 'background-color'].map((property) => declared(w, bubble, property) ?? '').join(' ')).filter((colour) => colour[3] > 0);
      if (!ground.length) fail('The bubble has no ground of its own');
      if (/^(0(px)?|none)?$/.test(declared(w, bubble, 'border-radius') ?? '')) fail('The bubble has square corners');
      if (declared(w, bubble, 'width') !== 'fit-content') fail('The bubble is not as wide as its command');
    } },
    { pattern: /^no image of the reiBOT project page is described "(.+)"$/, run: (w, alt) => {
      onReibot(w);
      // The description is the one the panel gives its avatar, so the check cannot pass on any other text.
      same(alt, panel('reibot').shots[0].alt[code(w)], 'The avatar of the reiBOT panel');
      if (all(w, 'img').some((image) => image.getAttribute('alt') === alt)) fail(`An image is described "${alt}"`);
    } },
    { pattern: /^the phone with the sample chat is the only capture of the reiBOT project page$/, run: (w) => {
      onReibot(w);
      chatPhone(w);
      const others = all(w, 'main img, main svg').filter((node) => !node.closest('.android') && !node.closest('.rb-eye, .rb-rings') && (node.getAttribute('alt') ?? 'x') !== '' && node.getAttribute('aria-hidden') !== 'true');
      if (others.length || main(w).querySelector('figure, .browser, .tv, .screen')) fail('The page shows another capture');
    } },
    // The panel's eye, shrunk to a round badge over the label and the title.
    { pattern: /^the header of the reiBOT project page shows the reiBOT panel's eye as a round badge over the label and the title$/, run: (w) => {
      onReibot(w);
      const eye = query(w, 'main .rb-eye');
      const hero = header(w);
      if (!hero.contains(eye)) fail('The eye is not in the header');
      const image = eye.querySelector('img') ?? fail('The eye shows no image');
      const portfolio = panelIn(code(w));
      const file = (value: string | null) => (value ?? '').split('/').pop()!.replace(/\?.*$/, '');
      if (file(image.getAttribute('src')) !== file(portfolio.document.querySelector('#reibot .eye img')!.getAttribute('src'))) fail('The eye is not the panel\'s');
      if (declared(w, eye, 'border-radius') !== '50%') fail('The eye is not round');
      const [width, ratio] = [lengthDeclared(w, eye, 'width'), declared(w, eye, 'aspect-ratio')];
      if (!(width !== undefined && width <= 120 && ratio === '1')) fail(`The eye is not a small badge (${width}px, ratio ${ratio})`);
      const [label, title] = [query(w, '.kicker'), query(w, 'h1')];
      if (!(eye.compareDocumentPosition(label) & 4) || !(eye.compareDocumentPosition(title) & 4)) fail('The eye does not come before the label and the title');
      if (laysInRow(w, hero)) fail('The eye is beside the label and the title, not over them');
    } },
    { pattern: /^the eye of the reiBOT project page is decorative, with an empty text alternative$/, run: (w) => {
      onReibot(w);
      const images = Array.from(query(w, 'main .rb-eye').querySelectorAll('img'));
      if (!images.length || images.some((image) => image.getAttribute('alt') !== '')) fail('The eye has a text alternative');
    } },
    // The panel's red rings, drawn once behind the whole page: out of the flow, under the content, hidden from screen readers.
    { pattern: /^the reiBOT panel's red rings run behind the whole reiBOT project page$/, run: (w) => {
      onReibot(w);
      const rings = query(w, 'main .rb-rings');
      const portfolio = panelIn(code(w));
      const drawn = (sheetOwner: World, node: Element) => words(declared(sheetOwner, node, 'background') ?? declared(sheetOwner, node, 'background-image') ?? '');
      if (!/repeating-radial-gradient/.test(drawn(w, rings)) || !/repeating-radial-gradient/.test(drawn(portfolio, portfolio.document.querySelector('#reibot .rings')!))) fail('The page\'s rings are not drawn as the panel\'s');
      if (!['absolute', 'fixed'].includes(declared(w, rings, 'position') ?? '')) fail('The rings take room in the page');
      if (!((Number(declared(w, rings, 'z-index')) || 0) < 0)) fail('The rings are not behind the content');
      if (declared(w, rings, 'pointer-events') !== 'none') fail('The rings catch the pointer');
      if (!main(w).contains(rings) || rings.parentElement !== main(w)) fail('The rings belong to no box that spans the whole page');
      if (declared(w, main(w), 'position') !== 'relative') fail('The rings are not placed against the whole page');
    } },
    { pattern: /^the red rings of the reiBOT project page are hidden from screen readers$/, run: (w) => {
      onReibot(w);
      if (inAccessibilityTree(w.sheet, query(w, 'main .rb-rings'), w.media)) fail('The rings are read by screen readers');
    } },
    { pattern: /^the sample chat of the reiBOT project page is printed inside its phone$/, run: (w) => {
      onReibot(w);
      if (w.media.type !== 'print') fail('The page is not printing');
      const phone = chatPhone(w);
      const chat = phone.querySelector('.chat') ?? fail('The chat is not inside the phone');
      if (!shownElement(w.sheet, phone, w.media) || !shownElement(w.sheet, chat, w.media)) fail('The chat does not print inside its phone');
      for (const message of Array.from(chat.querySelectorAll(':scope > li'))) if (!shownElement(w.sheet, message, w.media)) fail('A message does not print');
    } }
  ];

  // ---------- What reiBOT's, the Curso Inicial's, Cinema CEFI's and Pyzza!'s pages share (R52, R53, R54, R55) ----------

  // The page the step names must be the open one.
  const onNamed = (w: World, name: string) => { if (idOf(w) !== subjectOf(name).id) fail(`The ${name} project page is not open`); };
  const ROUND_PAGES = '(reiBOT|Curso Inicial|Cinema CEFI|Pyzza!)';
  // Beside the title the header lays two columns: the frame's track is capped, and the frame's figure fills no more than it (R53, R54).
  const cappedBeside = (w: World, frameEl: Element, most: string, what: string) => {
    const tracks = words(declared(w, header(w), 'grid-template-columns') ?? '');
    const cap = Number(/(\d+(?:\.\d+)?)px\)?$/.exec(tracks)?.[1] ?? NaN);
    if (!(cap <= Number(most))) fail(`${what}'s column is "${tracks}", not capped at ${most}px`);
    const holder = frameEl.closest('figure') ?? fail(`${what} stands in no figure`);
    const width = declared(w, holder, 'width') ?? '';
    if (width && width !== '100%' && !((lengthDeclared(w, holder, 'width') ?? Infinity) <= Number(most))) fail(`${what}'s figure is ${width} wide`);
  };
  // A frame prints with every part named, on the printed page.
  const printsWhole = (w: World, nodes: Element[]) => {
    if (w.media.type !== 'print') fail('The page is not printing');
    for (const node of nodes) if (!shownElement(w.sheet, node, w.media)) fail(`${node.className || node.tagName} does not print`);
  };
  const windowParts = (frameEl: Element) => [frameEl, frameEl.querySelector('.bar') ?? fail('The window has no header'), frameEl.querySelector('img') ?? fail('The window holds no image')];
  // The one window of a part of the page: a header's window, section 02's window (R53, R54, R55).
  const onlyWindow = (holder: Element, what: string) => {
    const found = Array.from(holder.querySelectorAll('.browser'));
    return found.length === 1 ? found[0] : fail(`${what} has ${found.length} windows`);
  };
  // The one word of the title set in the page's accent (R53, R54, R55).
  const titleMarks = (w: World, word: string, colour: string, selector = 'em, mark, span') => {
    const marks = Array.from(query(w, 'h1').querySelectorAll(selector));
    if (marks.length !== 1 || text(marks[0]) !== word) fail(`The title marks ${JSON.stringify(marks.map(text))}, not "${word}"`);
    accentIs(w, marks, colour);
  };
  // A header capture is shown, not enlarged: neither it nor its frame holds a control.
  const stillCapture = (frameEl: Element) => {
    const image = frameEl.querySelector('img') ?? fail('The frame holds no image');
    if (image.closest('button, a, [data-role="zoom"]') || frameEl.querySelector('button, a, [data-role="zoom"]')) fail('The capture is a control');
  };
  const noMonospaceSteps = (w: World) => {
    const codes = stepsOf(w, '02').flatMap((step) => Array.from(step.querySelectorAll('code, kbd, samp')));
    if (codes.length) fail(`The steps set ${JSON.stringify(codes.map(text))} in monospace`);
  };

  const roundSteps: StepDefinition[] = [
    { pattern: new RegExp(`^card (.+) of section 03 of the ${ROUND_PAGES} project page reads "(.+)" with "(.+)"$`), run: (w, at, name, title, line) => {
      onNamed(w, name);
      readsTitled(nth(titledItems(w, '03', 'cards'), at, 'card'), title, line, `Card ${at}`);
    } },
    { pattern: new RegExp(`^the cards of section 03 of the ${ROUND_PAGES} project page are in (.+) columns$`), run: (w, name, count) => {
      onNamed(w, name);
      const found = columns(w, titledItems(w, '03', 'cards')[0].parentElement!);
      if (found !== Number(count)) fail(`The cards are in ${found} columns, not ${count}`);
    } },
    // reiBOT's API items and the Curso Inicial's pass: four titled items in a numbered list.
    { pattern: new RegExp(`^item (.+) of section 04 of the ${ROUND_PAGES} project page reads "(.+)" with "(.+)"$`), run: (w, at, name, title, line) => {
      onNamed(w, name);
      const items = titledItems(w, '04', 'items');
      if (items.some((item) => item.parentElement!.tagName !== 'OL')) fail('The items are not a numbered list');
      readsTitled(nth(items, at, 'item'), title, line, `Item ${at}`);
    } }
  ];

  // ---------- The steps of the Curso Inicial's own content (R53) ----------

  const onCourse = (w: World) => { if (idOf(w) !== 'curso-inicial') fail('The Curso Inicial project page is not open'); };
  // The header's window: the site's window frame holding the panel's capture of the original app.
  const courseWindow = (w: World) => onlyWindow(header(w), 'The header');
  // A week label's text is its week and its date; how they are separated on the page is the layout's.
  const squash = (value: string) => value.replace(/[\s·]/g, '');
  // The width of the gutter: the first track of the week row's grid.
  const gutterOf = (w: World, row: Element) => {
    const first = /^(\d+(?:\.\d+)?)px\b/.exec(words(declared(w, row, 'grid-template-columns') ?? ''));
    return first ? Number(first[1]) : undefined;
  };

  const courseSteps: StepDefinition[] = [
    { pattern: /^"2022" in the title of the Curso Inicial project page stands on a line of its own$/, run: (w) => {
      onCourse(w);
      const [mark] = Array.from(query(w, 'h1').querySelectorAll('em, mark, span'));
      if (!mark || text(mark) !== '2022') fail('The title does not mark "2022"');
      if (!/^(block|flex|grid|list-item)$/.test(declared(w, mark, 'display') ?? '')) fail(`"2022" is ${declared(w, mark, 'display') ?? 'inline'}, so it shares a line with the title`);
      if (!text(query(w, 'h1')).replace(text(mark), '').trim()) fail('"2022" is all the title says');
    } },
    { pattern: /^the Curso Inicial project page's ground is the deep violet #16021f with a #6a1a86 glow$/, run: (w) => { onCourse(w); groundNames(w, ['#16021f', '#6a1a86']); } },
    { pattern: /^the accent of the Curso Inicial project page is the gold #ffc50f$/, run: (w) => { onCourse(w); accentIs(w, accentNodes(w), '#ffc50f'); } },
    { pattern: /^"2022" in the title of the Curso Inicial project page is in the gold (#[0-9a-f]{6})$/, run: (w, colour) => {
      onCourse(w);
      titleMarks(w, '2022', colour);
    } },
    { pattern: /^the header of the Curso Inicial project page shows the image "(.+)" in a window frame headed "(.+)"$/, run: (w, alt, title) => {
      onCourse(w);
      const frameEl = courseWindow(w);
      same(text(frameEl.querySelector('.bar .addr')), title, 'The window\'s header');
      panelImage(w, frameEl, alt, 'the header window');
      if (header(w).querySelector('.android, .tv')) fail('The header has a phone or a television too');
    } },
    { pattern: /^the capture of the Curso Inicial project page's header is not a button$/, run: (w) => {
      onCourse(w);
      stillCapture(courseWindow(w));
    } },
    { pattern: /^the only monospace text of the steps of section 02 of the Curso Inicial project page is "(.+)"$/, run: (w, only) => {
      onCourse(w);
      const codes = stepsOf(w, '02').flatMap((step) => Array.from(step.querySelectorAll('code, kbd, samp')));
      same(codes.map(text).join(', '), only, 'The monospace text of the steps');
      for (const node of codes) if (!monoFamily(w, node).includes('JetBrains Mono')) fail(`"${text(node)}" is set in ${monoFamily(w, node)}`);
    } },
    // The window and the copy: the hero lays two columns from 960px, the window at the right; below, one column with the window first (R53).
    { pattern: /^the header window of the Curso Inicial project page sits (on top of|at the right of|<place>) the copy$/, run: (w, place) => {
      onCourse(w);
      const [copy, holder] = [query(w, '.ci-copy'), courseWindow(w).closest('figure') ?? fail('The window stands in no figure')];
      const order = (node: Element) => Number(declared(w, node, 'order') ?? 0);
      const tracks = columns(w, header(w));
      if (place !== 'at the right of' && place !== 'on top of') fail(`Unknown place "${place}"`);
      if (place === 'at the right of') {
        if (tracks < 2) fail(`The header has ${tracks} columns, so the window is not at the right of the copy`);
        if (!(copy.compareDocumentPosition(holder) & 4) || order(holder) < order(copy)) fail('The window does not come after the copy');
      } else {
        if (tracks >= 2) fail(`The header has ${tracks} columns, so the window is beside the copy`);
        if (!(order(holder) < order(copy))) fail('The window does not come before the copy');
      }
    } },
    { pattern: /^the header window of the Curso Inicial project page carries the panel's seal "(.+)" over its corner$/, run: (w, alt) => {
      onCourse(w);
      const holder = courseWindow(w).closest('figure') ?? fail('The window stands in no figure');
      const seal = holder.querySelector('img.ci-seal') ?? fail('The window carries no seal');
      same(seal.getAttribute('alt') ?? '', alt, 'The seal\'s text alternative');
      if (normalize(join(folderOf(w), seal.getAttribute('src') ?? '')) !== normalize(panel('curso-inicial').seal.src)) fail('The seal is not the panel\'s image');
      if (courseWindow(w).contains(seal)) fail('The seal is inside the window');
      if (declared(w, seal, 'position') !== 'absolute') fail('The seal is not placed over the window');
      if (!['relative', 'absolute'].includes(declared(w, holder, 'position') ?? '')) fail('The seal does not share a containing block with the window');
      const [a, b] = [['right', 'left'], ['bottom', 'top']].map((sides) => sides.map((side) => lengthDeclared(w, seal, side)).find((value) => value !== undefined));
      if (a === undefined || b === undefined) fail('The seal is not pinned to a corner');
      if (Math.abs(a) > 80 || Math.abs(b) > 80) fail(`The seal is ${a}px and ${b}px from the corner`);
      if (Number(declared(w, seal, 'z-index') ?? 0) <= 0) fail('The seal is not painted over the window');
      if (!/^50%$/.test(declared(w, seal, 'border-radius') ?? '')) fail('The seal is not round');
    } },
    { pattern: /^the header window and the seal of the Curso Inicial project page stand over the ghost "16" in the gold (#[0-9a-f]{6})$/, run: (w, colour) => {
      onCourse(w);
      const ghost = query(w, '.ci-ghost');
      same(text(ghost), '16', 'The ghost');
      const ink = w.sheet.inherited(ghost, 'color', w.media) ?? '';
      if (!coloursIn(w.sheet.resolve(ghost, ink, w.media)).map(hexOf).includes(colour)) fail(`The ghost is in ${ink}, not the gold ${colour}`);
      const [holder, seal] = [courseWindow(w).closest('figure')!, query(w, '.ci-seal')];
      if (declared(w, ghost, 'position') !== 'absolute') fail('The ghost is not placed behind the page');
      const under = Number(declared(w, ghost, 'z-index') ?? NaN);
      if (!(under < 0)) fail(`The ghost's z-index is ${declared(w, ghost, 'z-index')}, not below the window`);
      if (!(Number(declared(w, seal, 'z-index') ?? 0) > under) || !(Number(declared(w, holder, 'z-index') ?? 0) > under)) fail('The window or the seal is not over the ghost');
    } },
    { pattern: /^the ghost "16" of the Curso Inicial project page is hidden from assistive technology$/, run: (w) => {
      onCourse(w);
      const ghost = query(w, '.ci-ghost');
      if (ghost.closest('[aria-hidden="true"]') === null || inAccessibilityTree(w.sheet, ghost, w.media)) fail('The ghost is read by screen readers');
    } },
    { pattern: /^section 02 of the Curso Inicial project page shows no seal$/, run: (w) => {
      onCourse(w);
      const seals = Array.from(section(w, '02').querySelectorAll('img, .seal, .ci-seal'));
      if (seals.length) fail(`Section 02 shows ${seals.length} images or seals`);
    } },
    { pattern: /^the figures of the Curso Inicial project page stand on a tilted band in the crimson (#[0-9a-f]{6}), painted edge to edge under the hero$/, run: (w, colour) => {
      onCourse(w);
      const band = query(w, '.ci-header');
      if (!(header(w).compareDocumentPosition(band) & 4)) fail('The band does not come under the hero');
      if (pseudoOf(w, band, 'before', 'content') === undefined) fail('The band draws no ::before');
      const paint = ['background', 'background-color'].map((property) => pseudoOf(w, band, 'before', property) ?? '').join(' ');
      if (!h.hexes(coloursIn(paint)).includes(colour)) fail(`The band is painted ${paint.trim() || 'with nothing'}, not ${colour}`);
      const tilt = `${pseudoOf(w, band, 'before', 'transform') ?? ''} ${pseudoOf(w, band, 'before', 'rotate') ?? ''}`;
      const angle = Number(/(-?\d+(?:\.\d+)?)deg/.exec(tilt)?.[1] ?? 0);
      if (!angle) fail(`The band is not tilted (${tilt.trim() || 'no transform'})`);
      // Edge to edge: the colour is also cast sideways past the box, a spread as wide as the screen.
      const shadow = splitSpaces(pseudoOf(w, band, 'before', 'box-shadow') ?? '');
      const spread = /^(-?\d+(?:\.\d+)?)(px|vmax|vw)$/.exec(shadow[3] ?? '');
      const reach = spread ? Number(spread[1]) * (spread[2] === 'px' ? 1 : w.media.width / 100) : 0;
      if (!h.hexes(coloursIn(shadow.join(' '))).includes(colour) || reach < w.media.width) fail(`The band does not reach the screen's edges (${shadow.join(' ') || 'no spread'})`);
    } },
    { pattern: /^the figures of the Curso Inicial project page run as text, each number in the gold (#[0-9a-f]{6}) before its words$/, run: (w, colour) => {
      onCourse(w);
      const items = all(w, 'main .ci-header > li');
      if (items.length !== data(w).figures.length) fail(`The band holds ${items.length} figures`);
      const band = query(w, '.ci-header');
      if (/grid$/.test(declared(w, band, 'display') ?? '') || declared(w, band, 'grid-template-columns') !== undefined) fail('The figures are laid in a grid');
      for (const item of items) {
        const number = item.firstElementChild;
        if (!number || number.tagName !== 'B' || !text(item).startsWith(text(number)) || text(item) === text(number)) fail(`"${text(item)}" does not read as a number before its words`);
        accentIs(w, [number], colour);
      }
    } },
    { pattern: /^no figure of the Curso Inicial project page sits in a box of its own$/, run: (w) => {
      onCourse(w);
      const nothing = (value: string | undefined) => value === undefined || /^(none|0|0px|transparent|initial|unset|inherit)?(\s+(none|solid|0|0px|transparent))*$/.test(value) || !/\d*[1-9]\d*px|#|rgb|[a-z]{3,}\(/.test(value.replace(/\bnone\b|\btransparent\b/g, ''));
      const items = all(w, 'main .ci-header > li');
      if (!items.length) fail('The band holds no figures');
      for (const item of items) for (const node of [item, ...Array.from(item.querySelectorAll('*'))]) {
        for (const property of ['border', 'border-width', 'border-top', 'border-right', 'border-bottom', 'border-left', 'background', 'background-color', 'background-image', 'box-shadow', 'outline']) {
          if (!nothing(declared(w, node, property))) fail(`A figure sits in a box: ${node.tagName.toLowerCase()} declares ${property}: ${declared(w, node, property)}`);
        }
      }
    } },
    { pattern: /^section (.+) of the Curso Inicial project page is a week row, with its name line and its heading in its cell$/, run: (w, number) => {
      onCourse(w);
      const row = section(w, number);
      if (!row.classList.contains('ci-week') || !/grid$/.test(declared(w, row, 'display') ?? '') || columns(w, row) !== 2) fail(`Section ${number} is not a two-column row`);
      const cell = row.querySelector('.ci-cell') ?? fail(`Section ${number} has no cell`);
      if (cell.parentElement !== row || !cell.querySelector('p.tag') || !cell.querySelector('h2')) fail(`Section ${number}'s cell lacks its name line or its heading`);
    } },
    { pattern: /^the week label of section (.+) of the Curso Inicial project page reads "(.+)" in monospace, in the gutter at the left of its cell$/, run: (w, number, week) => {
      onCourse(w);
      const row = section(w, number);
      const label = row.querySelector('.ci-day') ?? fail(`Section ${number} has no week label`);
      if (squash(text(label)) !== squash(week)) fail(`The week label reads "${text(label)}", not "${week}"`);
      if (!monoOf(w, label)) fail(`The week label is set in ${monoFamily(w, label)}`);
      const cell = row.querySelector('.ci-cell')!;
      if (label.parentElement !== row || !(label.compareDocumentPosition(cell) & 4)) fail('The week label is not in the gutter before the cell');
      if (Number(declared(w, label, 'order') ?? 0) > Number(declared(w, cell, 'order') ?? 0)) fail('The week label is ordered after the cell');
      if (!gutterOf(w, row)) fail('The row has no gutter track at the left');
    } },
    { pattern: /^the week label of section (.+) of the Curso Inicial project page is the (Spanish|English|<language>) week label of its page data in src\/core$/, run: (w, number, name) => {
      onCourse(w);
      const language = LANGUAGE_NAMES[name];
      if (code(w) !== language) fail(`The page is not in ${name}`);
      const part = section(w, number);
      const entry = data(w).sections.find((item: { id: string }) => part.classList.contains(`part-${item.id}`)) ?? fail(`Section ${number} is of no section of the page data`);
      if (!entry.week) fail(`The page data gives section ${number} no week label`);
      const expected = `${entry.week.label[language]} ${entry.week.date[language]}`;
      if (squash(text(part.querySelector('.ci-day'))) !== squash(expected)) fail(`The week label reads "${text(part.querySelector('.ci-day'))}", not the data's "${expected}"`);
    } },
    { pattern: /^the week label of section (.+) of the Curso Inicial project page is hidden from assistive technology$/, run: (w, number) => {
      onCourse(w);
      const label = section(w, number).querySelector('.ci-day') ?? fail(`Section ${number} has no week label`);
      if (label.closest('[aria-hidden="true"]') === null || inAccessibilityTree(w.sheet, label, w.media)) fail('The week label is read by screen readers');
    } },
    { pattern: /^a grid line of the month runs between each week row of the Curso Inicial project page and the next$/, run: (w) => {
      onCourse(w);
      const rows = all(w, 'main .ci-week');
      if (rows.length !== 5) fail(`The month has ${rows.length} rows`);
      const line = (node: Element, side: string) => { const value = declared(w, node, `border-${side}`) ?? declared(w, node, `border-${side}-width`); return value !== undefined && !/^(none|0|0px)\b/.test(value) && !/\bnone\b/.test(value); };
      rows.slice(0, -1).forEach((row, at) => { if (!line(row, 'bottom') && !line(rows[at + 1], 'top')) fail(`No grid line between rows ${at + 1} and ${at + 2}`); });
    } },
    { pattern: /^the gutter of the Curso Inicial project page is (.+) pixels wide$/, run: (w, width) => {
      onCourse(w);
      for (const row of all(w, 'main .ci-week')) if (gutterOf(w, row) !== Number(width)) fail(`The gutter is ${gutterOf(w, row)}px wide, not ${width}px`);
    } },
    { pattern: /^every step of section 02 of the Curso Inicial project page is a block in the blue (#[0-9a-f]{6}) with white text$/, run: (w, blue) => {
      onCourse(w);
      const steps = stepsOf(w, '02');
      if (steps.length !== 4) fail(`Section 02 has ${steps.length} steps`);
      for (const step of steps) {
        const plate = ['background', 'background-color'].map((property) => declared(w, step, property) ?? '').join(' ');
        if (!h.hexes(coloursIn(plate)).includes(blue)) fail(`A step is painted ${plate.trim() || 'with nothing'}, not ${blue}`);
        if (!h.hexes(coloursIn(w.sheet.resolve(step, w.sheet.inherited(step, 'color', w.media) ?? '', w.media))).includes('#ffffff')) fail('A step has no white text');
      }
    } },
    { pattern: /^the steps of section 02 of the Curso Inicial project page are in (.+) columns$/, run: (w, count) => {
      onCourse(w);
      const found = columns(w, stepsOf(w, '02')[0].parentElement!);
      if (found !== Number(count)) fail(`The steps are in ${found} columns, not ${count}`);
    } },
    { pattern: /^the items of section 04 of the (Curso Inicial|Cinema CEFI) project page are in (.+) columns$/, run: (w, name, count) => {
      onNamed(w, name);
      const found = columns(w, titledItems(w, '04', 'items')[0].parentElement!);
      if (found !== Number(count)) fail(`The items are in ${found} columns, not ${count}`);
    } },
    { pattern: /^(.+) arrows show between the items of section 04 of the Curso Inicial project page$/, run: (w, count) => {
      onCourse(w);
      const arrows = titledItems(w, '04', 'items').filter((item) => /→/.test(pseudoOf(w, item, 'after', 'content') ?? ''));
      if (arrows.length !== Number(count)) fail(`${arrows.length} arrows show, not ${count}`);
      if (arrows.includes(titledItems(w, '04', 'items')[0])) fail('An arrow shows before the first item');
    } }
  ];

  // ---------- The steps of Cinema CEFI's own content (R54) ----------

  const onCinema = (w: World) => { if (idOf(w) !== 'cinema') fail('The Cinema CEFI project page is not open'); };
  // The header's projection screen: the panel's projected results, bare on a black bezel.
  const projection = (w: World) => {
    const found = Array.from(header(w).querySelectorAll('.screen'));
    return found.length === 1 ? found[0] : fail(`The header has ${found.length} projection screens`);
  };
  // The billboard's three posters and the card beside them (section 06).
  const posters = (w: World) => Array.from(section(w, '06').querySelectorAll('.cn-posters > li'));
  const card = (w: World) => query(w, 'main .cn-call');
  // Section 02's window: the site's window frame holding the panel's films capture.
  const filmsWindow = (w: World) => onlyWindow(section(w, '02'), 'Section 02');

  const cinemaSteps: StepDefinition[] = [
    { pattern: /^the Cinema CEFI project page's ground is the midnight blue #050915 with a #14244f glow$/, run: (w) => { onCinema(w); groundNames(w, ['#050915', '#14244f']); } },
    { pattern: /^the accent of the Cinema CEFI project page is the amber #ffc65c$/, run: (w) => { onCinema(w); accentIs(w, accentNodes(w), '#ffc65c'); } },
    { pattern: /^"CEFI" in the title of the Cinema CEFI project page is in the amber (#[0-9a-f]{6})$/, run: (w, colour) => {
      onCinema(w);
      titleMarks(w, 'CEFI', colour);
    } },
    { pattern: /^the header of the Cinema CEFI project page shows the image "(.+)" on a projection screen, with no phone, window or television$/, run: (w, alt) => {
      onCinema(w);
      panelImage(w, projection(w), alt, 'the projection screen');
      if (header(w).querySelector(FRAMES)) fail('The header has a phone, a window or a television');
    } },
    { pattern: /^the capture of the Cinema CEFI project page's header is not a button$/, run: (w) => {
      onCinema(w);
      stillCapture(projection(w));
    } },
    // The screen is a black bezel around the capture, lit by a warm glow of the projector (R54).
    { pattern: /^the projection screen of the Cinema CEFI project page is a black bezel with the projector's glow$/, run: (w) => {
      onCinema(w);
      const screen = projection(w);
      const ground = coloursIn(['background', 'background-color'].map((property) => declared(w, screen, property) ?? '').join(' '));
      if (!ground.length || ground.some(([r, g, b, a]) => a < 1 || r + g + b > 24)) fail(`The screen's bezel is ${JSON.stringify(ground.map(hexOf))}, not black`);
      if (!h.sidesOf(w, screen, 'padding').some((side) => side > 0)) fail('The bezel has no width around the capture');
      const glow = coloursIn(declared(w, screen, 'box-shadow') ?? '').filter(([r, g, b, a]) => a > 0 && r > 200 && g > 150 && b < r);
      if (!glow.length || (shadowBlur(declared(w, screen, 'box-shadow')) ?? 0) < 20) fail(`The screen casts no warm glow (${declared(w, screen, 'box-shadow')})`);
    } },
    { pattern: /^the projection screen of the Cinema CEFI project page stands above the title bar$/, run: (w) => {
      onCinema(w);
      placed(w, query(w, '.cn-screen'), query(w, '.cn-bar'), 'under', 'The projection screen');
      if (!query(w, '.cn-screen').contains(projection(w))) fail('The screen is not on the big screen');
    } },
    { pattern: /^the title bar of the Cinema CEFI project page holds, in order, the label, the title, the pitch and the buttons$/, run: (w) => {
      onCinema(w);
      const bar = query(w, '.cn-bar');
      const pieces = [bar.querySelector('.kicker'), bar.querySelector('h1'), bar.querySelector('.pitch'), bar.querySelector('.actions')];
      if (pieces.some((piece) => !piece)) fail('The title bar lacks the label, the title, the pitch or the buttons');
      pieces.reduce((before, piece) => { if (!(before!.compareDocumentPosition(piece!) & 4)) fail('The title bar holds them out of order'); return piece; });
      if (!(query(w, '.cn-screen').compareDocumentPosition(bar) & 4)) fail('The title bar comes before the screen');
      if (bar.querySelectorAll('.screen, img').length) fail('The title bar holds the capture');
    } },
    { pattern: /^the buttons of the Cinema CEFI project page's title bar sit (under|at the right of|<place>) the copy$/, run: (w, place) => {
      onCinema(w);
      const actions = query(w, '.cn-bar .actions');
      const copy = actions.parentElement!.firstElementChild!;
      placed(w, copy, actions, place === 'at the right of' ? 'beside' : place, 'The buttons');
    } },
    // Every section opens on a ticket: its name line, filled, notched along its stub and ahead of its heading (R54).
    { pattern: /^every section of the Cinema CEFI project page opens on its name line, drawn as a ticket$/, run: (w) => {
      onCinema(w);
      const found = parts(w);
      if (found.length !== data(w).sections.length) fail(`The page has ${found.length} sections`);
      for (const part of found) {
        const line = part.querySelector('.tag') ?? fail('A section has no name line');
        const title = part.querySelector('h2') ?? fail('A section has no heading');
        if (!(line.compareDocumentPosition(title) & 4)) fail('A name line comes after its heading');
        if (part.querySelector('h2, h3, p, ul, ol, figure') !== line) fail(`The name line "${text(line)}" does not open its section`);
        const fill = coloursIn(['background', 'background-color'].map((property) => declared(w, line, property) ?? '').join(' ')).filter(([, , , a]) => a > 0);
        if (!fill.length) fail(`The name line "${text(line)}" is not filled`);
        if (!['mask', '-webkit-mask', 'mask-image', 'clip-path'].some((property) => declared(w, line, property) !== undefined)) fail(`The name line "${text(line)}" has no notch along its stub`);
        if (!(h.sidesOf(w, line, 'padding').every((side) => side > 0))) fail(`The name line "${text(line)}" has no padding`);
      }
    } },
    { pattern: /^every card of section 03 of the Cinema CEFI project page is drawn as a ticket$/, run: (w) => {
      onCinema(w);
      const cards = titledItems(w, '03', 'cards');
      for (const card of cards) {
        if (!/dashed|dotted/.test(declared(w, card, 'border') ?? declared(w, card, 'border-style') ?? '')) fail('A ticket has no torn edge');
        if (!coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, card, property) ?? '').join(' ')).length) fail('A ticket has no paper');
        if (declared(w, card, 'border-radius') === undefined) fail('A ticket has square corners');
        if (!/counter|attr|\d/.test(pseudoOf(w, card, 'before', 'content') ?? '')) fail('A ticket carries no stub number');
      }
    } },
    { pattern: /^the Cinema CEFI project page opens on a stage with a curtain at each side and the projector's beam falling on the screen$/, run: (w) => {
      onCinema(w);
      const stage = query(w, '.cn-stage');
      if (stage !== main(w).firstElementChild) fail('The stage is not the first thing on the page');
      const [left, right, ...rest] = Array.from(stage.querySelectorAll('.cn-curtain'));
      if (!left || !right || rest.length || stage.querySelectorAll('.cn-curtain').length !== 2) fail('The stage has no two curtains');
      if (declared(w, stage, 'position') !== 'absolute') fail('The stage is not laid behind the page');
      if (lengthDeclared(w, left, 'left') !== 0) fail('The first curtain is not at the left');
      if (lengthDeclared(w, right, 'right') !== 0) fail('The second curtain is not at the right');
      for (const curtain of [left, right]) if (declared(w, curtain, 'position') !== 'absolute' || !(lengthDeclared(w, curtain, 'width') ?? widthOf(w, curtain))) fail('A curtain has no width at the side');
      const beam = query(w, '.cn-beam');
      if (!/gradient/.test(declared(w, beam, 'background') ?? declared(w, beam, 'background-image') ?? '')) fail('The beam is no light');
      if (!(beam.compareDocumentPosition(query(w, '.cn-screen')) & 4)) fail('The beam does not come before the screen');
      if (!/50%/.test(declared(w, beam, 'background') ?? declared(w, beam, 'background-image') ?? '')) fail('The beam does not fall on the middle of the screen');
    } },
    { pattern: /^the curtains and the beam of the Cinema CEFI project page are hidden from assistive technology$/, run: (w) => {
      onCinema(w);
      for (const node of all(w, '.cn-curtain, .cn-beam')) if (node.closest('[aria-hidden="true"]') === null || inAccessibilityTree(w.sheet, node, w.media)) fail('A curtain or the beam is read by screen readers');
    } },
    // The figures are the marquee's letter board: one list under the hero, on a board framed in bulbs (R54, D9).
    { pattern: /^the figures of the Cinema CEFI project page are a list under the hero, on one letter board framed in bulbs$/, run: (w) => {
      onCinema(w);
      const boards = all(w, 'main .cn-marquee');
      if (boards.length !== 1 || !['UL', 'OL'].includes(boards[0].tagName)) fail('The figures are not one list');
      const board = boards[0];
      if (board.children.length !== data(w).figures.length) fail(`The board holds ${board.children.length} lines`);
      if (!(header(w).compareDocumentPosition(board) & 4)) fail('The board does not come under the hero');
      const lights = declared(w, board, 'background') ?? declared(w, board, 'background-image') ?? '';
      if (!/radial-gradient/.test(lights) || !coloursIn(lights).some(([r, g, b]) => r > 200 && g > 150)) fail(`The board has no bulbs (${lights})`);
      if (!h.sidesOf(w, board, 'padding').every((side) => side > 0)) fail('The bulbs are not a frame around the lines');
    } },
    { pattern: /^every figure of the Cinema CEFI project page is a line of dark capitals on the backlit panel, its number in red before its label$/, run: (w) => {
      onCinema(w);
      const lines = all(w, 'main .cn-marquee > li');
      if (!lines.length) fail('The board has no lines');
      for (const line of lines) {
        if (declared(w, line, 'text-transform') !== 'uppercase') fail(`"${text(line)}" is not set in capitals`);
        const ink = rgbaOf(w.sheet.inherited(line, 'color', w.media) === undefined ? '' : w.sheet.resolve(line, w.sheet.inherited(line, 'color', w.media)!, w.media));
        if (!ink || !isDarkInk(ink)) fail(`"${text(line)}" is not in dark ink`);
        const panel = coloursIn(['background', 'background-color'].map((property) => declared(w, line, property) ?? '').join(' ')).find(([, , , a]) => a === 1);
        if (!panel || !isLightGround(panel)) fail(`"${text(line)}" is not on a lit panel`);
        if (!/inset/.test(declared(w, line, 'box-shadow') ?? '')) fail(`"${text(line)}" has no backlight`);
        const number = line.firstElementChild;
        if (!number || number.tagName !== 'B' || !text(line).startsWith(text(number)) || text(line) === text(number)) fail(`"${text(line)}" does not read as a number before its label`);
        const red = rgbaOf(w.sheet.resolve(number, w.sheet.inherited(number, 'color', w.media) ?? '', w.media));
        if (!red || !(red[0] >= 150 && red[1] <= 90 && red[2] <= 90)) fail(`The number of "${text(line)}" is not red`);
      }
    } },
    { pattern: /^the figures of the (Cinema CEFI) project page are in (.+) columns$/, run: (w, name, count) => {
      onNamed(w, name);
      const board = query(w, 'main .cn-marquee');
      const found = columns(w, board);
      if (found !== Number(count)) fail(`The figures are in ${found} columns, not ${count}`);
      for (const line of Array.from(board.children)) if (laysInRow(w, board) || /^(inline|flex|grid|table-cell)/.test(declared(w, line, 'display') ?? '') || /left|right/.test(declared(w, line, 'float') ?? '')) fail('The lines share a row');
    } },
    // No box of its own: the lines are one panel, with no gap between them, no border but the divider and no corner but the board's (D9).
    { pattern: /^no figure of the Cinema CEFI project page sits in a box of its own$/, run: (w) => {
      onCinema(w);
      const board = query(w, 'main .cn-marquee');
      const lines = Array.from(board.children);
      if (!lines.length) fail('The board holds no figures');
      const none = (value: string | undefined) => value === undefined || /^(none|0|0px)?(\s+(none|0|0px))*$/.test(value.trim());
      if (!none(declared(w, board, 'gap')) || !none(declared(w, board, 'row-gap'))) fail('The lines are held apart by a gap');
      lines.forEach((line, index) => {
        const what = `"${text(line)}"`;
        for (const side of ['margin', 'margin-top', 'margin-bottom']) if (!none(declared(w, line, side))) fail(`${what} has a margin of its own (${side})`);
        for (const side of ['border', 'border-right', 'border-bottom', 'border-left', 'outline']) if (!none(declared(w, line, side))) fail(`${what} has a ${side} of its own: ${declared(w, line, side)}`);
        const top = declared(w, line, 'border-top');
        if (index === 0 && !none(top)) fail(`${what} has a border on top of the board`);
        const shadow = declared(w, line, 'box-shadow') ?? '';
        if (!none(shadow) && splitList(shadow).some((layer) => !/^inset\b/.test(layer.trim()))) fail(`${what} casts a shadow of its own: ${shadow}`);
        const corners = splitSpaces(declared(w, line, 'border-radius') ?? '0');
        const [tl, tr = tl, br = tl, bl = tr] = corners.map((corner) => parseFloat(corner) || 0);
        const [top0, bottom0] = [Math.max(tl, tr), Math.max(br, bl)];
        if ((index > 0 && top0 > 0) || (index < lines.length - 1 && bottom0 > 0)) fail(`${what} has rounded corners of its own`);
      });
    } },
    { pattern: /^the items of section 04 of the Cinema CEFI project page are the frames of a film strip$/, run: (w) => {
      onCinema(w);
      const items = titledItems(w, '04', 'items');
      const strip = items[0].parentElement!;
      if (strip.tagName !== 'OL' || strip.children.length !== 4) fail('The frames are not a numbered list of four');
      const film = declared(w, strip, 'background') ?? declared(w, strip, 'background-image') ?? '';
      if (!/radial-gradient/.test(film) || !/repeat-x|repeat/.test(declared(w, strip, 'background-repeat') ?? film)) fail(`The strip has no row of sprocket holes (${film})`);
      if (!coloursIn(film).some((colour) => colour[3] === 1 && colour[0] + colour[1] + colour[2] < 150)) fail('The strip is not dark film');
      for (const item of items) {
        if (!/solid|dashed/.test(declared(w, item, 'border') ?? '') || !coloursIn(declared(w, item, 'background') ?? '').length) fail('A frame is not framed on the film');
      }
    } },
    // The billboard (section 06): three lit posters, each a still image, and the card (R54, R17).
    { pattern: /^poster (.+) of section 06 of the Cinema CEFI project page is a lit poster described as "(.+)"$/, run: (w, at, description) => {
      onCinema(w);
      const image = nth(posters(w), at, 'poster').querySelector('img') ?? fail('A poster holds no image');
      same(image.getAttribute('alt') ?? '', description, `Poster ${at}'s description`);
      if (!IMAGES[(image.getAttribute('src') ?? '').split('/').pop()!]) fail('The poster is not in IMAGES');
      const glow = coloursIn(declared(w, image, 'box-shadow') ?? '').some(([r, g, b, a]) => a > 0 && r > 200 && g > 150 && b < r);
      if (!glow) fail(`The poster is not lit (${declared(w, image, 'box-shadow')})`);
    } },
    { pattern: /^poster (.+) of section 06 of the Cinema CEFI project page is captioned "(.+)" in bold with "(.+)"$/, run: (w, at, film, date) => {
      onCinema(w);
      const caption = nth(posters(w), at, 'poster').querySelector('figcaption') ?? fail('A poster has no caption');
      const bold = caption.querySelector('b, strong') ?? fail('The caption has no bold film');
      same(text(bold), film, `Poster ${at}'s film`);
      same(text(caption).slice(text(bold).length).trim(), date, `Poster ${at}'s date`);
      if (!/^(700|800|900|bold)$/.test(declared(w, bold, 'font-weight') ?? declared(w, bold, 'font')?.split(/\s+/)[0] ?? 'bold')) fail('The film is not in bold');
    } },
    { pattern: /^poster (.+) of section 06 of the Cinema CEFI project page is not a button$/, run: (w, at) => {
      onCinema(w);
      stillCapture(nth(posters(w), at, 'poster'));
    } },
    { pattern: /^section 06 of the Cinema CEFI project page shows the Cinema CEFI card, a square image described as "(.+)"$/, run: (w, description) => {
      onCinema(w);
      const image = card(w).querySelector('img') ?? fail('The card holds no image');
      same(image.getAttribute('alt') ?? '', description, 'The card\'s description');
      const natural = IMAGES[(image.getAttribute('src') ?? '').split('/').pop()!] ?? fail('The card is not in IMAGES');
      if (natural.width !== natural.height) fail(`The card's file is ${natural.width}x${natural.height}, not square`);
      if (!/^1(\s*\/\s*1)?$/.test(declared(w, image, 'aspect-ratio') ?? '')) fail(`The card is not shown square (${declared(w, image, 'aspect-ratio')})`);
    } },
    { pattern: /^the Cinema CEFI card of the Cinema CEFI project page is captioned "(.+)"$/, run: (w, caption) => {
      onCinema(w);
      same(text(card(w).querySelector('figcaption')), caption, 'The card\'s caption');
    } },
    { pattern: /^the Cinema CEFI card of the Cinema CEFI project page is not a button$/, run: (w) => {
      onCinema(w);
      stillCapture(card(w));
    } },
    { pattern: /^the posters of section 06 of the Cinema CEFI project page are in (\d+|<columns>) columns$/, run: (w, count) => {
      onCinema(w);
      const found = columns(w, query(w, '.cn-posters'));
      if (found !== Number(count)) fail(`The posters are in ${found} columns, not ${count}`);
      if (posters(w).length !== 3) fail(`The billboard shows ${posters(w).length} posters`);
    } },
    { pattern: /^the Cinema CEFI card of the Cinema CEFI project page sits (under|beside|<place>) the posters$/, run: (w, place) => {
      onCinema(w);
      placed(w, query(w, '.cn-posters'), card(w), place, 'The card');
    } },
    { pattern: /^the projection screen of the Cinema CEFI project page is at most (\d+|<most>) pixels wide$/, run: (w, most) => {
      onCinema(w);
      const screen = projection(w);
      const caps = ['width', 'max-width'].map((property) => /^(?:min\()?\s*(\d+(?:\.\d+)?)px/.exec(declared(w, screen, property) ?? '')?.[1]).filter((cap) => cap !== undefined).map(Number);
      // R54 says the screen goes "up to 900px wide": the cap is that value, so a cap looser than it (905px) is as wrong as a wider one.
      if (!caps.length || Math.min(...caps) !== Number(most)) fail(`The screen may be ${caps.length ? Math.min(...caps) : 'wider than any'}px wide, not up to ${most}px`);
    } },
    { pattern: /^the steps of section 02 of the Cinema CEFI project page have no monospace text$/, run: (w) => {
      onCinema(w);
      noMonospaceSteps(w);
    } },
    { pattern: /^section 02 of the Cinema CEFI project page shows the image "(.+)" in a window frame headed "(.+)"$/, run: (w, alt, title) => {
      onCinema(w);
      same(text(filmsWindow(w).querySelector('.bar .addr')), title, 'The window\'s header');
      panelImage(w, filmsWindow(w), alt, 'the films window');
      if (filmsWindow(w).closest('figure') !== stepsFigure(w)) fail('The window is not the figure beside the steps');
    } },
    { pattern: /^the window of section 02 of the Cinema CEFI project page sits (under|beside|<place>) the steps$/, run: (w, place) => {
      onCinema(w);
      besideSteps(w, place, 'The window');
    } },
  ];

  // ---------- The steps of Pyzza!'s own content (R55) ----------

  const onPyzza = (w: World) => { if (idOf(w) !== 'pyzza') fail('The Pyzza! project page is not open'); };
  const costingWindow = (w: World) => onlyWindow(header(w), 'The header');
  const receipt = (w: World) => query(w, 'main .ticket');
  const tableWindow = (w: World) => onlyWindow(section(w, '02'), 'Section 02');
  const headedWindow = (frameEl: Element, title: string) => same(text(frameEl.querySelector('.bar .addr')), title, 'The window\'s header');
  const pyzzaSteps: StepDefinition[] = [
    { pattern: /^the Pyzza! project page's ground is #141719 with a soft red #dc3545 glow and a Python blue #3776ab glow$/, run: (w) => { onPyzza(w); groundNames(w, ['#141719', '#dc3545', '#3776ab']); } },
    { pattern: /^the accent of the Pyzza! project page is the light blue #8bbce8$/, run: (w) => { onPyzza(w); accentIs(w, accentNodes(w), '#8bbce8'); } },
    { pattern: /^"Py" in the title of the Pyzza! project page is in the light blue (#[0-9a-f]{6})$/, run: (w, colour) => {
      onPyzza(w);
      titleMarks(w, 'Py', colour, '.py');
    } },
    { pattern: /^the header of the Pyzza! project page shows the image "(.+)" in a window frame headed "(.+)"$/, run: (w, alt, title) => {
      onPyzza(w);
      headedWindow(costingWindow(w), title);
      panelImage(w, costingWindow(w), alt, 'the header window');
      if (header(w).querySelector('.android, .tv, .screen')) fail('The header has a phone, a television or a screen too');
    } },
    { pattern: /^the capture of the Pyzza! project page's header is not a button$/, run: (w) => {
      onPyzza(w);
      stillCapture(costingWindow(w));
    } },
    // The hero is centred: the label, the wordmark, the pitch, the buttons and the window stand on the page's middle line.
    { pattern: /^the hero of the Pyzza! project page is centred$/, run: (w) => {
      onPyzza(w);
      const hero = header(w);
      if (declared(w, hero, 'text-align') !== 'center') fail(`The hero's text is aligned "${declared(w, hero, 'text-align')}"`);
      if (!/grid$/.test(declared(w, hero, 'display') ?? '') || declared(w, hero, 'justify-items') !== 'center' || columns(w, hero) !== 1) fail('The hero does not stack its parts on the middle line');
      if (declared(w, query(w, '.actions'), 'justify-content') !== 'center') fail('The buttons are not centred');
    } },
    { pattern: /^the title of the Pyzza! project page is the Pyzza! panel's wordmark: the slice, "Py" and "zza"$/, run: (w) => {
      onPyzza(w);
      const [title, mark] = [query(w, 'h1'), panelIn(code(w)).document.querySelector('#pyzza .wordmark') ?? fail('The panel has no wordmark')];
      const slice = (node: Element) => node.querySelector('svg')?.innerHTML.replace(/\s+/g, ' ') ?? fail('The wordmark draws no slice');
      same(slice(title), slice(mark), 'The slice');
      if (title.querySelector('svg')!.getAttribute('aria-hidden') !== 'true') fail('The slice is read by screen readers');
      same(text(title), text(mark), 'The wordmark');
      const pieces = Array.from(title.querySelectorAll('span')).map(text);
      if (!pieces.includes('Py') || !pieces.some((piece) => piece.startsWith('zza'))) fail(`The wordmark's pieces are ${JSON.stringify(pieces)}`);
    } },
    { pattern: /^the window of the Pyzza! project page's header sits under the buttons, centred$/, run: (w) => {
      onPyzza(w);
      const [hero, frameEl] = [header(w), costingWindow(w).closest('figure') ?? fail('The window stands in no figure')];
      if (!(query(w, '.actions').compareDocumentPosition(frameEl) & 4)) fail('The window comes before the buttons');
      if (columns(w, hero) !== 1 || declared(w, hero, 'justify-items') !== 'center') fail('The window is not centred under the buttons');
      if (declared(w, frameEl, 'margin-left') === '0' || /^0 auto 0 0|^auto 0 0 0/.test(declared(w, frameEl, 'margin') ?? '')) fail('The window is pushed to a side');
    } },
    { pattern: /^the window of the Pyzza! project page's header is not rotated$/, run: (w) => {
      onPyzza(w);
      for (const node of [costingWindow(w), ...h.ancestorsUntil(costingWindow(w), undefined).filter((item) => main(w).contains(item))]) {
        for (const property of ['rotate', 'transform']) {
          const value = declared(w, node, property);
          if (value !== undefined && !/^(none|0(deg)?)$/.test(value)) fail(`${node.className || node.tagName} has ${property}: ${value}`);
        }
      }
    } },
    { pattern: /^the capture of the Pyzza! project page's header is shown no wider than its image$/, run: (w) => {
      onPyzza(w);
      const image = costingWindow(w).querySelector('img') ?? fail('The window holds no image');
      const natural = IMAGES[(image.getAttribute('src') ?? '').split('/').pop()!] ?? fail('The capture is not in IMAGES');
      const frameEl = costingWindow(w).closest('figure')!;
      const cap = lengthDeclared(w, frameEl, 'max-width');
      if (cap === undefined || cap > natural.width) fail(`The window may be ${cap}px wide, over the ${natural.width}px of its image`);
      if (declared(w, frameEl, 'scale') !== undefined && declared(w, frameEl, 'scale') !== 'none') fail('The window is enlarged');
    } },
    // The window is as wide as the page's column up to its cap, to the pixel (R55).
    { pattern: /^the window of the Pyzza! project page's header is (\d+|<width>)px wide$/, run: (w, width) => {
      onPyzza(w);
      const found = boxIn(w, costingWindow(w)).width;
      if (found !== Number(width)) fail(`The window is ${found}px wide, not ${width}px`);
    } },
    { pattern: /^figure (.+) of the Pyzza! project page is a menu line: its line, a dotted leader, then "(.+)"$/, run: (w, at, number) => {
      onPyzza(w);
      const line = figureOf(w, at).node;
      const [name, value] = [line.querySelector('dt') ?? fail('The line has no name'), line.querySelector('dd') ?? fail('The line has no value')];
      if (!(name.compareDocumentPosition(value) & 4)) fail('The value comes before the line');
      if (!laysInRow(w, line)) fail('The line and its value are not in a row');
      if (!/dotted/.test(declared(w, name, 'border-bottom') ?? w.sheet.value(name, 'border-bottom', w.media, { pseudo: true }) ?? '')) fail('No dotted leader runs between the line and its value');
      same(text(value), number, 'The value');
    } },
    { pattern: /^the figures of the Pyzza! project page sit (under|beside|<place>) the body of section 01$/, run: (w, place) => {
      onPyzza(w);
      const [figures, body] = [query(w, 'main .pz-menu'), paragraph(section(w, '01'))];
      placed(w, body, figures, place, 'The figures');
    } },
    { pattern: /^the cards of section 03 of the Pyzza! project page sit (one under the other|two at the left and two at the right|<cards>)$/, run: (w, layout) => {
      onPyzza(w);
      const rules = receipt(w).parentElement!;
      const lists = Array.from(rules.querySelectorAll(':scope > ul'));
      if (lists.length !== 2 || lists.some((list) => columns(w, list) !== 1)) fail('The cards are not two single-column lists');
      if (layout === 'one under the other') { if (columns(w, rules) !== 1) fail(`The cards are in ${columns(w, rules)} columns`); }
      else if (layout === 'two at the left and two at the right') {
        if (columns(w, rules) !== 3) fail(`The rules are in ${columns(w, rules)} columns`);
        if (lists.map((list) => list.querySelectorAll('li').length).join() !== '2,2') fail('The cards are not two and two');
        if (!(lists[0].compareDocumentPosition(receipt(w)) & 4 && receipt(w).compareDocumentPosition(lists[1]) & 4)) fail('The cards are not on both sides of the receipt');
      } else fail(`Unknown layout "${layout}"`);
    } },
    { pattern: /^the receipt of the Pyzza! project page sits (under the cards|in the middle of section 03, between the cards|<receipt>)$/, run: (w, place) => {
      onPyzza(w);
      const [ticket, rules] = [receipt(w), receipt(w).parentElement!];
      const cards = Array.from(rules.querySelectorAll('li')).filter((item) => item.querySelector('h3'));
      // Where each piece lands: by its `order`, then by the document.
      const before = (first: Element, second: Element) => orderOf(w, first) < orderOf(w, second) || (orderOf(w, first) === orderOf(w, second) && !!(first.compareDocumentPosition(second) & 4));
      const slot = (node: Element) => Array.from(rules.children).find((child) => child.contains(node))!;
      if (place === 'under the cards') {
        if (columns(w, rules) !== 1) fail('The receipt is not in a column of its own under the cards');
        if (!cards.every((card) => before(slot(card), ticket))) fail('The receipt comes before some card');
      } else if (place === 'in the middle of section 03, between the cards') {
        if (columns(w, rules) !== 3) fail(`The rules are in ${columns(w, rules)} columns`);
        const [left, right] = Array.from(rules.querySelectorAll(':scope > ul'));
        if (!(before(left, ticket) && before(ticket, right))) fail('The receipt is not between the two lists of cards');
      } else fail(`Unknown place "${place}"`);
    } },
    { pattern: /^section 03 of the Pyzza! project page shows the receipt with its cards$/, run: (w) => {
      onPyzza(w);
      const rules = section(w, '03');
      if (!rules.contains(receipt(w))) fail('The receipt is not in section 03');
      const cards = Array.from(rules.querySelectorAll('li')).filter((item) => item.querySelector('h3'));
      if (cards.length !== 4 || cards.some((card) => receipt(w).contains(card))) fail(`Section 03 has ${cards.length} cards`);
      if (!shownElement(w.sheet, receipt(w), w.media)) fail('The receipt is not shown');
    } },
    { pattern: /^the steps of section 02 of the Pyzza! project page run in a row of (\d+|<count>)$/, run: (w, count) => {
      onPyzza(w);
      const list = stepsOf(w)[0]?.parentElement ?? fail('Section 02 has no steps');
      if (columns(w, list) !== Number(count) || stepsOf(w).length !== Number(count)) fail(`The steps are in ${columns(w, list)} columns`);
    } },
    // The chain of a price change: a row of items, an arrow before each one but the first.
    { pattern: /^the items of section 04 of the Pyzza! project page run in a row of (\d+|<count>), with an arrow between each two$/, run: (w, count) => {
      onPyzza(w);
      const items = cardsOf(w, '04');
      if (columns(w, items[0].parentElement!) !== Number(count) || items.length !== Number(count)) fail(`The items are in ${columns(w, items[0].parentElement!)} columns`);
      for (const item of items.slice(1)) if (!/→/.test(w.sheet.value(item, 'content', w.media, { pseudo: true }) ?? '')) fail('No arrow comes before an item');
    } },
    { pattern: /^every screen of section 05 of the Pyzza! project page is slightly tilted$/, run: (w) => {
      onPyzza(w);
      const screens = cardsOf(w, '05');
      if (screens.length !== 2) fail(`${screens.length} screens`);
      for (const item of screens) {
        const turn = parseFloat(declared(w, item.querySelector('figure')!, 'rotate') ?? '0');
        if (!(Math.abs(turn) > 0 && Math.abs(turn) <= 3)) fail(`A screen is turned ${turn}deg`);
      }
    } },
    { pattern: /^no window of the Pyzza! project page is printed tilted$/, run: (w) => {
      onPyzza(w);
      if (w.media.type !== 'print') fail('The page is not printing');
      for (const frameEl of all(w, 'main .browser')) {
        for (const node of [frameEl, ...h.ancestorsUntil(frameEl, undefined).filter((item) => main(w).contains(item))]) {
          for (const property of ['rotate', 'transform']) {
            const value = declared(w, node, property);
            if (value !== undefined && !/^(none|0(deg)?)$/.test(value)) fail(`A window prints with ${property}: ${value}`);
          }
        }
      }
    } },
    { pattern: /^the steps of section 02 of the Pyzza! project page have no monospace text$/, run: (w) => {
      onPyzza(w);
      noMonospaceSteps(w);
    } },
    // The table is a crop of the panel's capture: the page shows the crop, described as the capture is in the panel.
    { pattern: /^section 02 of the Pyzza! project page shows the image "(.+)" in a window frame headed "(.+)"$/, run: (w, alt, title) => {
      onPyzza(w);
      headedWindow(tableWindow(w), title);
      const images = Array.from(tableWindow(w).querySelectorAll('img'));
      if (images.length !== 1) fail(`The window has ${images.length} images`);
      same(images[0].getAttribute('alt') ?? '', alt, 'The image of the ingredients window');
      if (images[0].closest('button, a')) fail('The image of the ingredients window is a control');
      if (!shownElement(w.sheet, images[0], w.media)) fail('The image of the ingredients window is not shown');
      copiesOnDisk(w, images[0]);
      if (tableWindow(w).closest('figure') !== stepsFigure(w)) fail('The window is not the figure beside the steps');
    } },
    { pattern: /^the window of section 02 of the Pyzza! project page sits (under|beside|<place>) the steps$/, run: (w, place) => {
      onPyzza(w);
      besideSteps(w, place, 'The window');
    } },
    { pattern: /^the capture of the Pyzza! project page's header is printed inside its window frame, with its header$/, run: (w) => {
      onPyzza(w);
      printsWhole(w, windowParts(costingWindow(w)));
    } },
    { pattern: /^the capture of section 02 of the Pyzza! project page is printed inside its window frame, with its header$/, run: (w) => {
      onPyzza(w);
      printsWhole(w, windowParts(tableWindow(w)));
    } },
  ];

  // ---------- The steps of the Centro de Estudiantes page's own content (R56) ----------

  const onCentro = (w: World) => { if (idOf(w) !== 'centro-estudiantes') fail('The Centro de Estudiantes project page is not open'); };
  // The header's team photo: the panel's photo, bare, with no phone, window, television or screen around it.
  const teamPhoto = (w: World) => {
    const found = Array.from(header(w).querySelectorAll('.cs-photo'));
    return found.length === 1 ? found[0] : fail(`The header has ${found.length} photos`);
  };
  // A row's votes as the count alone, without the word after it.
  const votesOf = (row: Element) => {
    const copy = (row.querySelector('.cs-votes') ?? fail('A row shows no votes')).cloneNode(true) as Element;
    copy.querySelectorAll('span').forEach((node) => node.remove());
    return text(copy);
  };
  const voteRows = (w: World) => {
    const found = Array.from(section(w, '01').querySelectorAll('.cs-count > li'));
    return found.length === 2 ? found : fail(`Section 01 has ${found.length} rows`);
  };
  const systemCards = (w: World) => {
    const found = cardsOf(w, '02');
    return found.length === 3 ? found : fail(`Section 02 has ${found.length} cards`);
  };
  // A course: its heading, whose title links its playlist, and its row of frames.
  const coursesOf = (w: World) => {
    const found = Array.from(section(w, '03').querySelectorAll('h3')).map((heading) => heading.parentElement!);
    return found.length === 2 ? found : fail(`Section 03 has ${found.length} courses`);
  };
  const framesOf = (course: Element) => Array.from(course.querySelectorAll('figure')).filter((node) => node.querySelector('img'));
  const classFrames = (w: World) => coursesOf(w).flatMap(framesOf);
  // The courses and their frames are data of the page (R29, R56, R58).
  const courses = () => projectPage('centro-estudiantes').sections.find((item: { id: string }) => item.id === 'lessons').courses as { link: string; shots: { src: string }[] }[];
  const playlists = () => courses().map((course: { link: string }) => course.link);
  // The election as the list's reel gives it: the larger count fills the bar (R56).
  const LARGER_COUNT = 1670;

  const centroSteps: StepDefinition[] = [
    { pattern: /^the Centro de Estudiantes project page's ground is #100d18 with a violet #7c3aed glow and a gold #f5c518 glow$/, run: (w) => { onCentro(w); groundNames(w, ['#100d18', '#7c3aed', '#f5c518']); } },
    { pattern: /^the accent of the Centro de Estudiantes project page is the lilac #c59bff$/, run: (w) => { onCentro(w); accentIs(w, accentNodes(w), '#c59bff'); } },
    { pattern: /^"(.+)" in the title of the Centro de Estudiantes project page is in the lilac (#[0-9a-f]{6})$/, run: (w, word, colour) => {
      onCentro(w);
      same(word, data(w).highlight[code(w)], 'The word of the title set in the accent');
      titleMarks(w, word, colour);
    } },
    { pattern: /^the header of the Centro de Estudiantes project page shows no logo$/, run: (w) => {
      onCentro(w);
      const drawn = Array.from(header(w).querySelectorAll('img, svg')).filter((node) => !teamPhoto(w).contains(node) && shownElement(w.sheet, node, w.media));
      if (drawn.length) fail(`The header draws ${drawn.length} images beside its photo`);
    } },
    { pattern: /^the header of the Centro de Estudiantes project page shows the panel's team photo described as "(.+)"$/, run: (w, alt) => {
      onCentro(w);
      const image = panelImage(w, teamPhoto(w), alt, 'the header photo');
      if (normalize(join(folderOf(w), image.getAttribute('src') ?? '')) !== normalize(panel('centro-estudiantes').photos[0])) fail('The header photo is not the panel\'s team photo');
    } },
    { pattern: /^the photo of the Centro de Estudiantes project page's header has rounded corners and no window frame$/, run: (w) => {
      onCentro(w);
      const image = teamPhoto(w).querySelector('img') ?? fail('The photo holds no image');
      // The figure rounds the corners and clips the image to them.
      if (!((lengthDeclared(w, image, 'border-radius') ?? lengthDeclared(w, teamPhoto(w), 'border-radius') ?? 0) > 0)) fail('The photo has square corners');
      if (header(w).querySelector(`${FRAMES}, .screen`)) fail('The header has a phone, a window, a television or a screen');
    } },
    { pattern: /^the photo of the Centro de Estudiantes project page's header is not a button$/, run: (w) => {
      onCentro(w);
      stillCapture(teamPhoto(w));
    } },
    { pattern: /^row (.+) of section 01 of the Centro de Estudiantes project page reads "(.+)" with "(.+)", "(.+)" votes and "(.+)"$/, run: (w, at, list, note, votes, share) => {
      onCentro(w);
      const row = nth(voteRows(w), at, 'row');
      same(text(row.querySelector('.cs-list strong')), list, `Row ${at}'s list`);
      same(text(row.querySelector('.cs-list span')), note, `Row ${at}'s note`);
      same(text(row.querySelector('.cs-share')), share, `Row ${at}'s share`);
      same(votesOf(row), votes, `Row ${at}'s votes`);
    } },
    { pattern: /^the bar of row (.+) of section 01 of the Centro de Estudiantes project page is (\d+|<votes>)\/(\d+) of the full bar$/, run: (w, at, votes, largest) => {
      onCentro(w);
      if (Number(largest) !== LARGER_COUNT) fail(`The full bar is ${LARGER_COUNT}, the larger count, not ${largest}`);
      barIs(nth(voteRows(w), at, 'row'), Number(votes), LARGER_COUNT);
    } },
    { pattern: /^the bar of row (.+) of section 01 of the Centro de Estudiantes project page is hidden from screen readers$/, run: (w, at) => {
      onCentro(w);
      const row = nth(voteRows(w), at, 'row');
      if (inAccessibilityTree(w.sheet, row.querySelector('.track') ?? fail(`Row ${at} has no bar`), w.media)) fail(`The bar of row ${at} is read by screen readers`);
      if (!inAccessibilityTree(w.sheet, row.querySelector('.cs-votes') ?? fail(`Row ${at} shows no votes`), w.media)) fail(`The votes of row ${at} are hidden from screen readers`);
    } },
    { pattern: /^card (.+) of section 02 of the Centro de Estudiantes project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      onCentro(w);
      readsTitled(nth(systemCards(w), at, 'card'), title, line, `Card ${at}`);
    } },
    { pattern: /^card (.+) of section 02 of the Centro de Estudiantes project page links "(.+)" to (\S+) in the same tab$/, run: (w, at, label, address) => {
      onCentro(w);
      const links = Array.from(nth(systemCards(w), at, 'card').querySelectorAll('a'));
      if (links.length !== 1) fail(`Card ${at} has ${links.length} links`);
      same(text(links[0]), label, `The link of card ${at}`);
      same(links[0].getAttribute('href') ?? '', address, `The link of card ${at} leads to`);
      if (links[0].hasAttribute('target')) fail(`The link of card ${at} opens another tab`);
      const page = /^\.\.\/([a-z-]+)\/$/.exec(address)?.[1];
      if (!page || !PROJECT_PAGES.includes(page)) fail(`${address} is no project page the site ships`);
    } },
    { pattern: /^the cards of section 02 of the Centro de Estudiantes project page are in (.+) columns$/, run: (w, count) => {
      onCentro(w);
      const found = columns(w, systemCards(w)[0].parentElement!);
      if (found !== Number(count)) fail(`The cards are in ${found} columns, not ${count}`);
    } },
    { pattern: /^course (.+) of section 03 of the Centro de Estudiantes project page is headed "(.+)" with "(.+)"$/, run: (w, at, title, meta) => {
      onCentro(w);
      const heading = nth(coursesOf(w), at, 'course').querySelector('h3')!;
      same(text(heading.querySelector('a')), title, `Course ${at}'s title`);
      same(text(heading.querySelector('small')), meta, `Course ${at}'s meta`);
      same(text(heading), `${title} ${meta}`, `Course ${at}'s heading`);
    } },
    { pattern: /^the title of course (.+) of section 03 of the Centro de Estudiantes project page links to (\S+) in a new tab without access to the opener$/, run: (w, at, address) => {
      onCentro(w);
      const link = nth(coursesOf(w), at, 'course').querySelector('h3 a') ?? fail(`Course ${at}'s title links nothing`);
      same(link.getAttribute('href') ?? '', address, `Course ${at}'s title leads to`);
      if (address !== playlists()[position(at)]) fail(`${address} is not the playlist of the panel's course ${at}`);
      if (link.getAttribute('target') !== '_blank' || !(link.getAttribute('rel') ?? '').split(/\s+/).includes('noopener')) fail(`Course ${at}'s title does not open a new tab without the opener`);
    } },
    { pattern: /^frame (.+) of course (.+) of the Centro de Estudiantes project page is described as "(.+)" with the caption "(.+)"$/, run: (w, at, course, alt, caption) => {
      onCentro(w);
      const frameEl = nth(framesOf(nth(coursesOf(w), course, 'course')), at, 'frame');
      same(frameEl.querySelector('img')!.getAttribute('alt') ?? '', alt, `Frame ${at} of course ${course}`);
      same(text(frameEl.querySelector('figcaption')), caption, `The caption of frame ${at} of course ${course}`);
    } },
    { pattern: /^section 03 of the Centro de Estudiantes project page shows (\d+) class frames$/, run: (w, count) => {
      onCentro(w);
      const frames = classFrames(w);
      if (frames.length !== Number(count)) fail(`Section 03 shows ${frames.length} class frames`);
      const known = courses().flatMap((course) => course.shots.map((shot) => normalize(shot.src)));
      frames.forEach((frameEl, index) => {
        const image = frameEl.querySelector('img')!;
        const file = normalize(join(folderOf(w), image.getAttribute('src') ?? ''));
        if (file !== known[index] || !existsSync(file)) fail(`Frame ${index + 1} is ${file}, not the panel's ${known[index]}`);
        copiesOnDisk(w, image);
        if (!shownElement(w.sheet, image, w.media)) fail(`Frame ${index + 1} is not shown`);
      });
    } },
    { pattern: /^no class frame of the Centro de Estudiantes project page is a button$/, run: (w) => {
      onCentro(w);
      for (const frameEl of classFrames(w)) stillCapture(frameEl);
    } },
    { pattern: /^the class frames of the Centro de Estudiantes project page are (\d+|<columns>) in a row$/, run: (w, count) => {
      onCentro(w);
      for (const course of coursesOf(w)) {
        const row = framesOf(course)[0]?.closest('ul') ?? fail('A course has no row of frames');
        if (columns(w, row) !== Number(count)) fail(`The frames are ${columns(w, row)} in a row, not ${count}`);
      }
    } },
    { pattern: /^no anchor of the Centro de Estudiantes project page leads outside the site, the mailto link and the two playlists aside$/, run: (w) => {
      onCentro(w);
      for (const link of all(w, 'a')) {
        const href = link.getAttribute('href') ?? fail('An anchor has no address');
        if (href.startsWith('mailto:')) continue;
        if (playlists().includes(href)) {
          if (link.getAttribute('target') !== '_blank') fail(`The playlist ${href} opens in this tab`);
          continue;
        }
        const address = new URL(href, pageAddress(idOf(w)));
        if (address.origin !== new URL(SITE_ADDRESS).origin) fail(`An anchor leads to ${address.href}`);
        if (link.hasAttribute('target')) fail(`The anchor to ${href} opens another tab`);
      }
    } },
    { pattern: /^cv\.html does not contain "(.+)"$/, run: (_, wanted) => {
      if (!projectPage('centro-estudiantes') || !JSON.stringify(projectPage('centro-estudiantes')).includes(wanted)) fail(`"${wanted}" is no text of the Centro de Estudiantes page`);
      if (readFileSync('cv.html', 'utf8').includes(wanted)) fail(`cv.html contains "${wanted}"`);
    } },
  ];

  // ---------- The steps of Menú's own content and layout, the app's open recipe (R57) ----------

  const onMenu = (w: World) => onNamed(w, 'Menú');
  const mn = (w: World, selector: string) => { onMenu(w); return query(w, selector); };
  const mnHero = (w: World) => mn(w, 'main .mn-hero');
  const childOf = (box: Element, selector: string) => box.querySelector(`:scope > ${selector}`) ?? fail(`No ${selector} in ${box.className}`);
  const phoneIn = (holder: Element) => holder.querySelector('.android') ?? fail(`${holder.className} holds no phone`);
  // The colours a declaration of a node names, as they are painted: translucent or not, and `transparent` aside.
  const namedBy = (w: World, node: Element, value: string | undefined) =>
    [...new Set(coloursIn(w.sheet.resolve(node, value ?? '', w.media)).filter((colour) => colour[3] > 0).map(hexOf))];
  const inked = (w: World, node: Element) => namedBy(w, node, w.sheet.inherited(node, 'color', w.media));
  const onlyColour = (found: string[], colour: string, what: string) => {
    if (found.length !== 1 || found[0] !== colour) fail(`${what} is ${JSON.stringify(found)}, not ${colour}`);
  };
  // The weight a node's own rules give its text: `font-weight`, the one inside a `font` shorthand, or the browser's for bold elements.
  const boldness = (w: World, node: Element) => {
    const own = declared(w, node, 'font-weight');
    const shorthand = declared(w, node, 'font');
    const inside = shorthand === undefined ? undefined : /(?:^|\s)([1-9]00|bold|bolder)(?=\s)/.exec(shorthand)?.[1] ?? '400';
    const found = [own, inside].filter((value) => value !== undefined).map((value) => (/^bold/.test(value!) ? 700 : Number(value)));
    return found.length ? Math.min(...found) : ['B', 'STRONG'].includes(node.tagName) ? 700 : 400;
  };

  // A turn as a sentence names it: none at all, or about an angle around the vertical axis, toward the side the phone then faces.
  const stands = (w: World, phone: Element, turn: string, what: string) => {
    const turns = turnsOf(w, phone);
    if (turn === 'straight') {
      if (turns.x || turns.y || turns.z) fail(`${what} is turned (x ${turns.x}deg, y ${turns.y}deg, z ${turns.z}deg), not straight`);
      return;
    }
    const [, angle, side] = /^turned about (\d+)deg toward the (left|right)$/.exec(turn) ?? fail(`Unknown turn "${turn}"`);
    if (!isAbout(Math.abs(turns.y), Number(angle)) || facing(turns.y) !== `the ${side}`) fail(`${what} is turned ${turns.y}deg around its vertical axis, not ${turn}`);
  };

  // ---------- The month: the calendar's window and the open day's phone over its corner, worked out from the CSS ----------

  // The pixels a WebP file holds, from its header: lossy, lossless or extended.
  const webpSize = (file: string) => {
    const bytes = readFileSync(file);
    const kind = bytes.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') return { width: (bytes.readUInt32LE(21) & 0x3fff) + 1, height: ((bytes.readUInt32LE(21) >>> 14) & 0x3fff) + 1 };
    return kind === 'VP8X' ? { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 } : fail(`${file} is no WebP image`);
  };

  const monthOf = (w: World) => {
    onMenu(w);
    const screens = section(w, '03').querySelector('.mn-screens') ?? fail('Section 03 holds no screens');
    const [frameFigure, day] = [childOf(screens, '.mn-window'), childOf(screens, '.mn-day')];
    if (screens.children.length !== 2 || screens.firstElementChild !== frameFigure) fail('The screens are not the window and then the open day');
    const browser = childOf(frameFigure, '.browser');
    const image = childOf(browser, 'img');
    // The browser gives the image the file's own shape: nothing in the page forces another.
    const file = webpSize(normalize(join(folderOf(w), image.getAttribute('src') ?? '')));
    if (file.height / file.width !== CALENDAR_SHAPE.height / CALENDAR_SHAPE.width) fail(`The calendar's image is ${file.width}x${file.height}, not the capture's shape`);
    if (declared(w, image, 'width') !== '100%' || declared(w, image, 'height') !== 'auto' || ['max-height', 'aspect-ratio', 'object-fit'].some((property) => declared(w, image, property) !== undefined)) fail('The calendar\'s image is not drawn at the window\'s width in its own shape');
    for (const node of [frameFigure, browser]) {
      const margin = sidesIn(w, node, 'margin');
      if (pixels(w, margin.top, 0) || pixels(w, margin.bottom, 0)) fail('The window has a margin of its own above or below');
    }
    return { screens, day, browser, image };
  };
  // The phone's box and the window's, in px: across from the screen's left edge, down from the window's top.
  const openDay = (w: World) => {
    const { screens, day, browser } = monthOf(w);
    const frameOf = windowIn(w, browser);
    const picture = (frameOf.image * CALENDAR_SHAPE.height) / CALENDAR_SHAPE.width;
    const height = frameOf.top * 2 + frameOf.header + picture;
    const holder = boxIn(w, screens);
    const droid = day.querySelector('.droid') ?? fail('The open day has no phone');
    if (declared(w, droid, 'width') !== '100%') fail('The open day\'s phone does not fill its figure');
    for (const property of ['translate', 'scale', 'transform', 'zoom']) if (!['none', undefined].includes(declared(w, day, property))) fail(`The open day declares ${property}`);
    const wide = pixels(w, declared(w, day, 'width') ?? fail('The open day declares no width'), holder.content);
    const tall = wide * PHONE_PROPORTIONS;
    const margin = sidesIn(w, day, 'margin');
    const side = (value: string) => (value === 'auto' ? 0 : pixels(w, value, holder.content));
    const offset = (property: string) => {
      const value = declared(w, day, property);
      return value === undefined || value === 'auto' ? undefined : pixels(w, value, holder.content);
    };
    const [top, right, bottom, left] = ['top', 'right', 'bottom', 'left'].map(offset);
    const position = declared(w, day, 'position') ?? 'static';
    let x = holder.contentLeft + (margin.left === 'auto' ? holder.content - wide - side(margin.right) : side(margin.left));
    let y = height + side(margin.top);
    let held = height;
    if (position === 'absolute') {
      if (declared(w, screens, 'position') !== 'relative') fail('The open day is not placed against the screens');
      x = right !== undefined ? holder.contentLeft + holder.content - right - side(margin.right) - wide : holder.contentLeft + (left ?? fail('The open day has no side')) + side(margin.left);
      y = bottom !== undefined ? height - bottom - side(margin.bottom) - tall : (top ?? fail('The open day has no height to stand at')) + side(margin.top);
    } else {
      held = Math.max(height, y + tall + side(margin.bottom));
      if (position === 'relative') { x += left ?? -(right ?? 0); y += top ?? -(bottom ?? 0); }
      else if (position !== 'static') fail(`The open day is ${position}`);
    }
    return { window: { left: frameOf.box.left, width: frameOf.box.width, height, header: frameOf.top + frameOf.header, image: frameOf.image, imageLeft: frameOf.imageLeft, picture }, phone: { left: x, right: x + wide, top: y, bottom: y + tall }, held };
  };
  // The width an image's `sizes` promise on this screen: the first of its lengths whose condition holds.
  const promisedBy = (w: World, sizes: string) => {
    for (const item of splitList(sizes)) {
      const [, condition, length] = /^((?:\([^()]*\)(?:\s+and\s+)?)*)\s*(.+)$/.exec(item)!;
      if (!condition.trim() || mediaMatches(condition.trim(), w.media)) return pixels(w, length, w.media.width);
    }
    return fail(`No length of "${sizes}" holds on this screen`);
  };

  // ---------- The shopping list and the merge ----------

  const shoppingItems = (w: World) => Array.from(mn(w, 'main .mn-list').children);
  const itemLine = (item: Element) => childOf(item, 'p');
  const mealsOf = (item: Element) => Array.from(item.querySelectorAll(':scope > ul > li'));
  // An amount as it is written, "3" or "200 g", at the end of a line.
  const amountAt = (written: string) => {
    const [, amount, unit = ''] = /(\d+)(?: (\D+))?$/.exec(written) ?? fail(`"${written}" ends on no amount`);
    return { amount: Number(amount), unit };
  };
  const emptyBoxes = (w: World) => shoppingItems(w).map((item) => {
    const box = item.firstElementChild ?? fail('An item is empty');
    const what = `The box of "${text(itemLine(item))}"`;
    if (box.childNodes.length || generatedOn(w, box)) fail(`${what} is not empty`);
    const [wide, high] = [lengthDeclared(w, box, 'width') ?? 0, lengthDeclared(w, box, 'height') ?? 0];
    if (wide <= 0 || wide !== high || !/(^|\s)[1-9]\d*px\b.*\bsolid\b/.test(declared(w, box, 'border') ?? '') || (lengthDeclared(w, box, 'border-radius') ?? 0) >= wide / 2) fail(`${what} is no box`);
    if (fillsOf(w, box).some((colour) => colour[3] > 0)) fail(`${what} is filled`);
    const gutter = lengthOf(splitSpaces(declared(w, item, 'grid-template-columns') ?? '')[0] ?? '', w.media);
    if (!laysInRow(w, item) || gutter === undefined || gutter < wide || declared(w, box, 'order') !== undefined) fail(`${what} does not stand before the item`);
    return box;
  });

  type Writer = "the editor's" | "the other person's";
  const SIDE_CLASSES = { "editor's": '.yours', "other person's": '.theirs' } as Record<string, string>;
  const mergeSide = (w: World, side: string) => mn(w, `main .mn-merge > .mn-side${SIDE_CLASSES[side] ?? fail(`Unknown side "${side}"`)}`);
  const mergeForm = (w: World) => mn(w, 'main .mn-merge > .mn-form');
  // A row of a side: what it writes, apart from the verdict of the one that lost.
  const sideRows = (w: World, side: string) => Array.from(mergeSide(w, side).querySelectorAll('li')).map((row) => {
    const struck = row.querySelector('s, del');
    return { node: row, struck, row: text(struck ?? row) };
  });
  // A row of the form: what it writes, apart from the words of where it came from.
  const formRows = (w: World) => Array.from(mergeForm(w).querySelectorAll('li')).map((node) => {
    const copy = node.cloneNode(true) as Element;
    const marks = Array.from(copy.querySelectorAll('small'));
    if (marks.length > 1) fail(`The row "${text(node)}" carries ${marks.length} marks`);
    marks.forEach((mark) => mark.remove());
    return { node, row: text(copy), mark: marks.length ? text(marks[0]) : '' };
  });
  // Where the merge's grid puts a piece: its row and column, or nowhere in particular.
  const areaOf = (w: World, node: Element) => {
    const area = declared(w, node, 'grid-area');
    for (const property of ['grid-row', 'grid-column', 'order']) if (declared(w, node, property) !== undefined) fail(`${node.className} declares ${property}`);
    if (area === undefined) return undefined;
    const [, row, col] = /^(\d+) \/ (\d+)$/.exec(area) ?? fail(`grid-area: ${area} cannot be read`);
    return { row: Number(row), column: Number(col) };
  };

  const menuSteps: StepDefinition[] = [
    // ---------- Palette ----------
    { pattern: /^the Menú project page's ground is (#[0-9a-f]{6}|<ground>) with a terracotta (#[0-9a-f]{6}|<accent>) glow at its top right$/, run: (w, ground, glow) => {
      onMenu(w);
      groundWithGlow(w, ground, glow);
    } },
    { pattern: /^the accent of the Menú project page is the terracotta (#[0-9a-f]{6}|<accent>)$/, run: (w, colour) => {
      onMenu(w);
      accentIs(w, [...all(w, 'main .mn-facts b'), ...all(w, 'main .tag')], colour);
    } },
    { pattern: /^the other person's marks, the form's notice and the rule of the shopping note of the Menú project page are the pale gold (#[0-9a-f]{6}|<gold>)$/, run: (w, gold) => {
      const theirs = mergeSide(w, "other person's");
      onlyColour(inked(w, childOf(theirs, 'h3')), gold, 'The heading of the other person\'s side');
      for (const { node, struck } of sideRows(w, "other person's")) {
        onlyColour(namedBy(w, node, declared(w, node, 'border-color') ?? declared(w, node, 'border')), gold, `The border of "${text(node)}"`);
        if (struck) onlyColour(inked(w, node.querySelector('small') ?? fail('The lost row says nothing')), gold, 'The verdict of the lost row');
      }
      const marked = formRows(w).filter((row) => row.mark === MERGE_MARKS[code(w)]["the other person's"]);
      if (!marked.length) fail('The form marks no row as the other person\'s');
      for (const { node, row } of marked) {
        onlyColour(namedBy(w, node, declared(w, node, 'border-color') ?? declared(w, node, 'border-left')), gold, `The rule of "${row}" in the form`);
        onlyColour(inked(w, node.querySelector('small')!), gold, `The mark of "${row}"`);
      }
      onlyColour(inked(w, childOf(mergeForm(w), '.mn-notice')), gold, 'The form\'s notice');
      const note = mn(w, 'main .mn-note');
      onlyColour(namedBy(w, note, declared(w, note, 'border-left-color') ?? declared(w, note, 'border-left')), gold, 'The rule of the shopping note');
    } },

    // ---------- The hero ----------
    { pattern: /^the header of the Menú project page shows no logo$/, run: (w) => {
      const drawn = Array.from(mnHero(w).querySelectorAll('img, svg, .bdd-mark')).filter((node) => !node.closest('.android') && shownElement(w.sheet, node, w.media));
      if (drawn.length) fail(`The header draws ${drawn.length} images beside its capture`);
    } },
    { pattern: /^the header phone of the Menú project page sits (centred under|at the right of|<place>) the copy$/, run: (w, place) => {
      if (place !== 'centred under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      const hero = mnHero(w);
      const [figure, copy] = [childOf(hero, '.mn-phone'), childOf(hero, '.mn-copy')];
      phoneIn(figure);
      if (!drawnBefore(w, hero, copy, figure) || laysInRow(w, hero) !== (place === 'at the right of')) fail(`The phone is not ${place} the copy`);
      for (const node of [figure, copy]) for (const property of ['grid-area', 'grid-column', 'grid-row']) if (declared(w, node, property) !== undefined) fail(`${node.className} is placed by hand`);
      if (place === 'centred under' && declared(w, figure, 'justify-self') !== 'center') fail('The phone is not centred');
    } },
    { pattern: /^the header phone of the Menú project page stands (straight|turned about \d+deg toward the (?:left|right)|<turn>)$/, run: (w, turn) => {
      stands(w, phoneIn(childOf(mnHero(w), '.mn-phone')), turn, 'The header phone');
    } },
    { pattern: /^the hero copy of the Menú project page holds, in order, the label, the title, the pitch, the facts and the buttons$/, run: (w) => {
      const children = Array.from(childOf(mnHero(w), '.mn-copy').children);
      const roles = children.map((node) => (node.matches('.kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch' : node.matches('.mn-facts') ? 'facts' : node.matches('.actions') ? 'buttons' : node.tagName));
      same(roles.join(', '), 'label, title, pitch, facts, buttons', 'The copy holds');
      for (const node of children) if (declared(w, node, 'order') !== undefined) fail(`${node.className || node.tagName} is moved out of the reading order`);
    } },
    { pattern: /^every figure of the Menú project page is its number in bold in the terracotta (#[0-9a-f]{6}|<number>), in the display font, then its label in the soft (#[0-9a-f]{6}|<label>)$/, run: (w, number, label) => {
      factsOf(w, 'Menú').items.forEach((item, index) => {
        const what = `"${text(item)}"`;
        const figure = data(w).figures[index];
        const [mark, ...rest] = Array.from(item.children);
        if (!mark || mark.tagName !== 'B' || rest.length) fail(`${what} is not a number and its label`);
        same(text(item), `${figure.value[code(w)]} ${figure.label[code(w)]}`, `Fact ${index + 1}`);
        same(text(mark), figure.value[code(w)], `The number of fact ${index + 1}`);
        if (boldness(w, mark) < 600) fail(`The number of ${what} is not bold`);
        if (!monoFamily(w, mark).includes('Space Grotesk')) fail(`The number of ${what} is set in ${monoFamily(w, mark)}, not the display font`);
        onlyColour(inked(w, mark), number, `The number of ${what}`);
        onlyColour(inked(w, item), label, `The label of ${what}`);
      });
    } },
    { pattern: /^a warm band from (#[0-9a-f]{6}|<from>) through (#[0-9a-f]{6}|<through>) to (#[0-9a-f]{6}|<to>) spans the screen edge to edge behind the hero of the Menú project page, fading into the page at its foot$/, run: (w, from, through, to) => {
      const hero = mnHero(w);
      bandBehind(w, hero, 'The band');
      const paint = splitList(pseudoIn(w, hero, 'before', 'background') ?? pseudoIn(w, hero, 'before', 'background-image') ?? '');
      const inner = (paint.length === 1 ? /^linear-gradient\((.*)\)/.exec(paint[0])?.[1] : undefined) ?? fail(`The band is painted ${paint.join(', ') || 'with nothing'}, not one gradient`);
      const stops = splitList(inner);
      const angle = /deg$/.test(stops[0]) ? parseFloat(stops.shift()!) : 180;
      if (!(angle > 90 && angle < 270)) fail(`The band's gradient runs at ${angle}deg, not from the top down`);
      same(stops.flatMap(coloursIn).map(hexOf).join(', '), [from, through, to].join(', '), 'The band\'s gradient');
    } },
    { pattern: /^the band of the Menú project page is hidden from assistive technology$/, run: (w) => {
      const hero = mnHero(w);
      silentMark(w, hero, 'before', 'The hero');
      hiddenMark(w, hero, 'before', 'The band');
    } },
    { pattern: /^neither the band nor any phone of the Menú project page causes sideways scroll$/, run: (w) => {
      const hero = mnHero(w);
      clipsSpill(w);
      bandBehind(w, hero, 'The band');
      const page = column(w);
      const phones = all(w, 'main .android');
      if (phones.length !== 3) fail(`The page has ${phones.length} phones`);
      for (const [selector, what] of [['.mn-phone', 'The header phone'], ['.mn-tilt', 'The recipe list\'s phone']]) {
        const figure = mn(w, `main ${selector}`);
        const written = declared(w, figure, 'width') ?? fail(`${what} declares no width`);
        const wide = lengthOf(written.replaceAll('100%', `${page.content}px`), w.media) ?? fail(`The width "${written}" cannot be decided`);
        const turn = Math.abs(turnsOf(w, phoneIn(figure)).z) * Math.PI / 180;
        const across = wide * Math.cos(turn) + wide * PHONE_PROPORTIONS * Math.sin(turn);
        if (across > page.content) fail(`${what} is ${Math.round(across)}px across in a column of ${page.content}px`);
      }
      const { phone } = openDay(w);
      if (phone.left < 0 || phone.right > w.media.width) fail(`The open day's phone runs from ${Math.round(phone.left)}px to ${Math.round(phone.right)}px on a ${w.media.width}px screen`);
    } },

    // ---------- Sections ----------
    { pattern: /^the (body|list|<second>) of section (\d+|<section>) of the Menú project page sits (under|at the right of|<place>) its (heading|copy|<first>)$/, run: (w, second, number, place, first) => {
      onMenu(w);
      if (place !== 'under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      const part = section(w, number);
      const holderOf = (node: Element) => Array.from(part.children).find((child) => child.contains(node)) ?? fail('The piece is not in the section');
      const pieces = {
        heading: () => holderOf(part.querySelector('h2') ?? fail('The section has no heading')),
        copy: () => holderOf(part.querySelector('h2') ?? fail('The section has no copy')),
        body: () => holderOf(paragraph(part)),
        list: () => childOf(part, 'ul')
      } as Record<string, () => Element>;
      const [a, b] = [pieces[first](), pieces[second]()];
      if (a === b || part.children.length !== 2) fail(`The section is not its ${first} and its ${second}`);
      if (!drawnBefore(w, part, a, b) || laysInRow(w, part) !== (place === 'at the right of')) fail(`The ${second} is not ${place} its ${first}`);
      for (const node of [a, b]) for (const property of ['grid-area', 'grid-column', 'grid-row']) if (declared(w, node, property) !== undefined) fail(`The ${first} or the ${second} is placed by hand`);
    } },
    { pattern: /^card (.+) of section 05 of the Menú project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      onMenu(w);
      readsTitled(nth(titledItems(w, '05', 'cards'), at, 'card'), title, line, `Card ${at}`);
    } },
    { pattern: /^the cards of section 05 of the Menú project page are in (\d+|<columns>) columns$/, run: (w, count) => {
      onMenu(w);
      const found = columns(w, titledItems(w, '05', 'cards')[0].parentElement!);
      if (found !== Number(count)) fail(`The cards are in ${found} columns, not ${count}`);
    } },
    { pattern: /^every step of section 02 of the Menú project page is numbered in a rounded square outlined in the terracotta (#[0-9a-f]{6}|<outline>)$/, run: (w, outline) => {
      onMenu(w);
      const items = stepsOf(w, '02');
      if (items.length !== 4 || items.some((item) => item.parentElement!.tagName !== 'OL')) fail(`${items.length} steps, or not in a numbered list`);
      for (const [index, item] of items.entries()) {
        const what = `Step "${text(item).slice(0, 20)}"`;
        same(countedContent(w, item, silentMark(w, item, 'before', `${what} has no number`)), String(index + 1), `${what}'s number`);
        const border = pseudoIn(w, item, 'before', 'border') ?? '';
        if (!/(^|\s)[1-9]\d*px\b.*\bsolid\b/.test(border)) fail(`${what}'s number has no outline (${border})`);
        onlyColour(namedBy(w, item, pseudoIn(w, item, 'before', 'border-color') ?? border), outline, `The outline of ${what}'s number`);
        if (namedBy(w, item, pseudoIn(w, item, 'before', 'background') ?? pseudoIn(w, item, 'before', 'background-color')).length) fail(`${what}'s square is filled, not outlined`);
        const [wide, high, radius] = ['width', 'height', 'border-radius'].map((property) => lengthOf(pseudoIn(w, item, 'before', property) ?? '0', w.media) ?? 0);
        if (!isRoundedSquare(radius, wide, high)) fail(`${what}'s number is in ${wide}x${high} with a radius of ${radius}px, not a rounded square`);
      }
    } },
    { pattern: /^the phone of section 02 of the Menú project page sits (centred under|at the right of|<place>) the steps$/, run: (w, place) => {
      if (place !== 'centred under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      const box = mn(w, 'main .mn-how');
      const figure = childOf(box, '.mn-tilt');
      phoneIn(figure);
      const list = stepsOf(w, '02')[0]?.parentElement ?? fail('Section 02 has no steps');
      if (!section(w, '02').contains(figure) || !drawnBefore(w, box, list, figure) || laysInRow(w, box) !== (place === 'at the right of')) fail(`The phone is not ${place} the steps`);
      if (place === 'centred under' && declared(w, figure, 'justify-self') !== 'center') fail('The phone is not centred');
    } },
    { pattern: /^the phone of section 02 of the Menú project page stands (straight|turned about \d+deg toward the (?:left|right)|<turn>)$/, run: (w, turn) => {
      stands(w, phoneIn(childOf(mn(w, 'main .mn-how'), '.mn-tilt')), turn, 'The phone of section 02');
    } },

    // ---------- The captures of sections 02 and 03 (R43, R45) ----------
    { pattern: /^section (\d+|<section>) of the Menú project page shows the capture "(.+)" in (the Android phone|a window frame captioned "[^"]+"|<frame>)$/, run: (w, number, alt, frame) => {
      onMenu(w);
      const part = section(w, number);
      const caption = /^a window frame captioned "(.+)"$/.exec(frame)?.[1];
      if (caption === undefined) {
        if (frame !== 'the Android phone') fail(`Unknown frame "${frame}"`);
        capturedIn(w, part, alt, `section ${number}`);
        return;
      }
      const found = Array.from(part.querySelectorAll('.browser'));
      if (found.length !== 1) fail(`Section ${number} has ${found.length} windows`);
      same(text(found[0].querySelector('.bar .addr')), caption, 'The window\'s header');
      const image = panelImage(w, found[0], alt, `the window of section ${number}`);
      const known = pageCaptures(w).find((item) => item.alt?.[code(w)] === alt) ?? fail(`"${alt}" is no capture of the page`);
      if (normalize(join(folderOf(w), image.getAttribute('src') ?? '')) !== normalize(known.src)) fail(`The window shows ${image.getAttribute('src')}, not ${known.src}`);
      if (found[0].closest('.android')) fail('The window stands in a phone');
    } },
    { pattern: /^the month's window of the Menú project page is (\d+|<width>)px wide, from the left edge of the page's column$/, run: (w, width) => {
      const box = boxIn(w, monthOf(w).browser);
      if (box.width !== Number(width)) fail(`The window is ${box.width}px wide, not ${width}px`);
      if (box.left !== column(w).contentLeft) fail(`The window starts ${box.left - column(w).contentLeft}px from the column's left edge`);
    } },
    { pattern: /^the open day's phone of the Menú project page stands straight over the foot of the month's window, (flush with its right edge|past its right edge|<corner>), and hangs below it$/, run: (w, corner) => {
      const { window: frameOf, phone } = openDay(w);
      stands(w, phoneIn(monthOf(w).day), 'straight', 'The open day\'s phone');
      const edge = frameOf.left + frameOf.width;
      if (!(phone.top < frameOf.height && phone.left < edge && phone.right > frameOf.left)) fail('The phone does not stand over the foot of the window');
      if (!(phone.bottom > frameOf.height)) fail('The phone does not hang below the window');
      if (corner === 'flush with its right edge') {
        if (Math.abs(phone.right - edge) >= 0.5) fail(`The phone ends ${phone.right - edge}px past the window's right edge, not flush with it`);
      } else if (corner === 'past its right edge') {
        if (!(phone.right - edge >= 0.5)) fail(`The phone ends ${phone.right - edge}px past the window's right edge`);
      } else fail(`Unknown corner "${corner}"`);
    } },
    { pattern: /^the day marked in the calendar of the Menú project page, Thursday 17, is clear of the open day's phone$/, run: (w) => {
      const { window: frameOf, phone } = openDay(w);
      const [x, y] = [frameOf.imageLeft + MARKED_DAY_END.x * frameOf.image, frameOf.header + MARKED_DAY_END.y * frameOf.picture];
      if (phone.left < x && phone.top < y) fail(`The phone starts at ${Math.round(phone.left)}, ${Math.round(phone.top)}px, over the marked day, which ends at ${Math.round(x)}, ${Math.round(y)}px`);
    } },
    { pattern: /^the open day's phone of the Menú project page covers no text of the page$/, run: (w) => {
      const { phone, held } = openDay(w);
      const { screens } = monthOf(w);
      const lead = paragraph(section(w, '03'));
      if (!(lead.compareDocumentPosition(screens) & 4)) fail('The month\'s lead is not above the screens');
      const { header: caption } = openDay(w).window;
      if (phone.top < caption) fail(`The phone starts ${Math.round(caption - phone.top)}px up into the window's header or the lead`);
      const below = pixels(w, sidesIn(w, section(w, '04'), 'margin').top, column(w).content);
      if (phone.bottom > held + below) fail(`The phone ends ${Math.round(phone.bottom - held - below)}px into the next section`);
    } },
    { pattern: /^the sizes of the calendar's image of the Menú project page promise at least the (\d+|<width>)px it is drawn at, and at most 15% more$/, run: (w, width) => {
      const { browser, image } = monthOf(w);
      const drawn = windowIn(w, browser).image;
      if (drawn !== Number(width)) fail(`The image is drawn ${drawn}px wide, not ${width}px`);
      const sizes = image.getAttribute('sizes') ?? fail('The image declares no sizes');
      const promised = promisedBy(w, sizes);
      if (!promisesEnough(promised, drawn)) fail(`"${sizes}" promises ${promised}px for an image drawn ${drawn}px wide`);
    } },

    // ---------- The shopping list ----------
    { pattern: /^shopping item (\d+|<position>) of the Menú project page reads "(.+)" in bold$/, run: (w, at, item) => {
      const line = itemLine(nth(shoppingItems(w), at, 'shopping item'));
      same(text(line), item, `Shopping item ${at}`);
      const bold = line.querySelector(':scope > b, :scope > strong');
      if (!(bold && text(bold) === item && boldness(w, bold) >= 600) && boldness(w, line) < 600) fail(`"${item}" is not in bold`);
    } },
    { pattern: /^the meals under shopping item (\d+|<position>) of the Menú project page read, in order, "(.+)"$/, run: (w, at, meals) =>
      same(mealsOf(nth(shoppingItems(w), at, 'shopping item')).map(text).join(', '), meals, `The meals under item ${at}`) },
    { pattern: /^the shopping list of the Menú project page has (\d+|<items>) items$/, run: (w, count) => {
      if (shoppingItems(w).length !== Number(count)) fail(`The list has ${shoppingItems(w).length} items, not ${count}`);
    } },
    { pattern: /^the amounts of the meals under shopping item (\d+|<position>) of the Menú project page are "(.+)", which add up to its total, (\d+|<total>)$/, run: (w, at, amounts, total) => {
      const item = nth(shoppingItems(w), at, 'shopping item');
      const drawn = amountAt(text(itemLine(item)));
      const meals = mealsOf(item).map((meal) => {
        const written = text(meal.querySelector('b') ?? fail(`"${text(meal)}" shows no amount`));
        const found = amountAt(written);
        if (!text(meal).endsWith(` ${written}`) || found.unit !== drawn.unit) fail(`"${text(meal)}" does not end on an amount in the item's unit`);
        return found.amount;
      });
      same(meals.join(' + '), amounts, `The amounts under item ${at}`);
      if (sumOf(meals) !== drawn.amount || drawn.amount !== Number(total)) fail(`The meals add up to ${sumOf(meals)}, the item shows ${drawn.amount}, the total is ${total}`);
    } },
    { pattern: /^every item of the shopping list of the Menú project page opens on an empty box$/, run: (w) => {
      if (!emptyBoxes(w).length) fail('The list has no items');
    } },
    { pattern: /^the boxes of the shopping list of the Menú project page are hidden from assistive technology and are not controls$/, run: (w) => {
      for (const box of emptyBoxes(w)) {
        if (!isHiddenPiece(w, box)) fail('A box is read by screen readers');
        if (!['SPAN', 'DIV', 'I'].includes(box.tagName) || box.closest('a, button, label, summary') || ['tabindex', 'role', 'onclick', 'contenteditable'].some((name) => box.hasAttribute(name))) fail('A box is a control');
        if (/pointer/.test(declared(w, box, 'cursor') ?? '')) fail('A box offers to be ticked');
        const before = box.outerHTML;
        (box as HTMLElement).click();
        if (box.outerHTML !== before) fail('A box changes when it is clicked');
      }
      if (all(w, 'main input, main [role="checkbox"]').length) fail('The page has a real checkbox');
    } },
    { pattern: /^the meals of every item of the shopping list of the Menú project page are joined by a "\+", with none after the last, hidden from assistive technology$/, run: (w) => {
      for (const item of shoppingItems(w)) {
        const meals = mealsOf(item);
        if (meals.length < 2) fail(`"${text(itemLine(item))}" has ${meals.length} meals`);
        meals.forEach((meal, index) => {
          if (text(meal).includes('+')) fail(`"${text(meal)}" writes its "+" as text`);
          if (generatedOn(w, meal) === 'before') fail(`"${text(meal)}" draws a mark before it`);
          const content = pseudoIn(w, meal, 'after', 'content') ?? 'none';
          if (index === meals.length - 1) { if (content !== 'none') fail(`A mark follows the last meal: ${content}`); return; }
          if (!/^"\s*\+\s*"/.test(content)) fail(`"${text(meal)}" is not joined to the next by a "+" (${content})`);
          hiddenMark(w, meal, 'after', 'The "+"');
        });
      }
    } },
    { pattern: /^the shopping note of the Menú project page reads "(.+)"$/, run: (w, note) => {
      const shown = mn(w, 'main .mn-note');
      same(text(shown), note, 'The shopping note');
      const lead = paragraph(section(w, '04'));
      if (!section(w, '04').contains(shown) || !(lead.compareDocumentPosition(shown) & 4)) fail('The note is not under the lead of the shopping');
    } },

    // ---------- The merge ----------
    { pattern: /^the (editor's|other person's|<side>) side of the merge of the Menú project page is headed "(.+)"$/, run: (w, side, who) =>
      same(text(childOf(mergeSide(w, side), 'h3')), who, `The heading of the ${side} side`) },
    { pattern: /^the rows of the (editor's|other person's|<side>) side of the merge of the Menú project page are, in order and only, "(.+)"$/, run: (w, side, rows) => {
      const box = mergeSide(w, side);
      same(sideRows(w, side).map((row) => text(row.node)).join('; '), rows, `The rows of the ${side} side`);
      if (box.children.length !== 2 || box.lastElementChild!.tagName !== 'UL') fail(`The ${side} side holds more than its heading and its rows`);
    } },
    { pattern: /^row (\d+|<position>) of the form of the merge of the Menú project page reads "(.+)" and is (the (?:editor's|other person's), marked "[^"]+"|nobody's change, with no mark|<origin>)$/, run: (w, at, row, origin) => {
      const found = nth(formRows(w), at, 'row of the form');
      same(found.row, row, `Row ${at} of the form`);
      const [, writer, mark] = /^(the editor's|the other person's), marked "(.+)"$/.exec(origin) ?? [];
      const wrote = (side: string) => sideRows(w, side).some((item) => !item.struck && item.row === row);
      if (writer) {
        same(found.mark, mark, `The mark of row ${at}`);
        if (mark !== MERGE_MARKS[code(w)][writer as Writer]) fail(`"${mark}" is not what ${writer} row says`);
        if (!wrote(writer.replace(/^the /, ''))) fail(`"${row}" is no row ${writer} side wrote`);
      } else {
        if (origin !== "nobody's change, with no mark") fail(`Unknown origin "${origin}"`);
        if (found.mark || found.node.querySelector('small')) fail(`Row ${at} is marked "${found.mark}"`);
        if (wrote("editor's") || wrote("other person's")) fail(`"${row}" is a row one of the two wrote`);
      }
    } },
    { pattern: /^the form of the merge of the Menú project page shows, in order, "(.+)", the notice "(.+)", the recipe "(.+)" and (\d+|<rows>) rows$/, run: (w, who, notice, recipe, rows) => {
      const form = mergeForm(w);
      const [head, said, dish, list, ...rest] = Array.from(form.children);
      if (rest.length || head?.tagName !== 'H3' || !said || !dish || list?.tagName !== 'UL') fail('The form is not its heading, its notice, the recipe and its rows');
      same(text(head), who, 'The heading of the form');
      same(text(said), notice, 'The notice');
      same(text(dish), recipe, 'The recipe');
      if (list.children.length !== Number(rows)) fail(`The form has ${list.children.length} rows, not ${rows}`);
      for (const node of [head, said, dish, list]) if (declared(w, node, 'order') !== undefined || !shownElement(w.sheet, node, w.media)) fail('A piece of the form is moved or not shown');
    } },
    { pattern: /^the only struck row of the merge of the Menú project page is the other person's "(.+)", which says "(.+)"$/, run: (w, lost, verdict) => {
      const merge = mn(w, 'main .mn-merge');
      const struck = Array.from(merge.querySelectorAll('*')).filter((node) => ['S', 'DEL', 'STRIKE'].includes(node.tagName) || /line-through/.test(declared(w, node, 'text-decoration') ?? declared(w, node, 'text-decoration-line') ?? ''));
      if (struck.length !== 1 || !mergeSide(w, "other person's").contains(struck[0])) fail(`${struck.length} rows are struck, or not on the other person's side`);
      if (declared(w, struck[0], 'text-decoration') === 'none') fail('The struck row is not drawn struck');
      same(text(struck[0]), lost, 'The struck row');
      const said = struck[0].closest('li')!.querySelector('small') ?? fail('The struck row says nothing');
      same(text(said), verdict, 'What the struck row says');
      if (!shownElement(w.sheet, said, w.media)) fail('The verdict is not shown');
    } },
    { pattern: /^the form of the merge of the Menú project page does not hold "(.+)"$/, run: (w, lost) => {
      if (text(mergeForm(w)).includes(lost)) fail(`The form holds "${lost}"`);
    } },
    { pattern: /^the form of the merge of the Menú project page marks as the editor's exactly the rows of the editor's side, and as the other person's exactly the rows of theirs that did not lose$/, run: (w) => {
      const marked = (writer: Writer) => formRows(w).filter((row) => row.mark === MERGE_MARKS[code(w)][writer]).map((row) => row.row).sort().join('; ');
      const written = (side: string) => sideRows(w, side).filter((row) => !row.struck).map((row) => row.row).sort().join('; ');
      same(marked("the editor's"), written("editor's"), 'The rows marked as the editor\'s');
      same(marked("the other person's"), written("other person's"), 'The rows marked as the other person\'s');
      const known = Object.values(MERGE_MARKS[code(w)]) as string[];
      for (const row of formRows(w)) if (row.mark && !known.includes(row.mark)) fail(`"${row.row}" is marked "${row.mark}"`);
    } },
    { pattern: /^section 05 of the Menú project page reads, in order, the editor's side, the other person's side, the form and the rules$/, run: (w) => {
      const pieces = [mergeSide(w, "editor's"), mergeSide(w, "other person's"), mergeForm(w), titledItems(w, '05', 'cards')[0].parentElement!];
      for (const piece of pieces) if (!section(w, '05').contains(piece) || declared(w, piece, 'order') !== undefined) fail('A piece is out of section 05 or out of its order');
      pieces.reduce((before, piece) => { if (!(before.compareDocumentPosition(piece) & 4)) fail(`${piece.className} is read before ${before.className}`); return piece; });
    } },
    { pattern: /^the form of the merge of the Menú project page is drawn (under both sides, one under the other|between the two sides, the editor's at its left|<place>)$/, run: (w, place) => {
      const merge = mn(w, 'main .mn-merge');
      const [yours, theirs, form] = [mergeSide(w, "editor's"), mergeSide(w, "other person's"), mergeForm(w)];
      if (merge.children.length !== 3) fail('The merge holds more than the two sides and the form');
      const areas = [yours, form, theirs].map((node) => areaOf(w, node));
      if (place === 'under both sides, one under the other') {
        if (columns(w, merge) !== 1 || laysInRow(w, merge) || areas.some(Boolean)) fail('The merge is not in one column, in the order of the document');
        for (const side of [yours, theirs]) if (!(side.compareDocumentPosition(form) & 4)) fail('The form does not come under both sides');
      } else if (place === "between the two sides, the editor's at its left") {
        const [a, b, c] = areas;
        if (columns(w, merge) !== 3 || !a || !b || !c) fail('The merge is not in three columns with each piece in its own');
        else if (!(a.row === b.row && b.row === c.row && a.column < b.column && b.column < c.column)) fail('The form is not between the sides, the editor\'s at its left');
      } else fail(`Unknown place "${place}"`);
    } },

    // ---------- How it is tested ----------
    { pattern: /^the tested areas of the Menú project page are a ruled list, with no count, no bar, no share and no total$/, run: (w) => {
      for (const item of areaList(w, 'Menú')) {
        if (!borderOn(w, item, 'bottom') || generatedOn(w, item)) fail(`"${text(item)}" is not a ruled line and its name alone`);
      }
      noCountOrBar(w);
    } },

    // ---------- Every capture, a still image ----------
    { pattern: /^no capture of the (Menú|Tareas Hogar) project page is a button$/, run: (w, name) => {
      onNamed(w, name);
      const images = all(w, 'main img');
      // Every capture the page's data names is one of them.
      const captures = new Set(pageCaptures(w).map((item) => item.src));
      if (!images.length || images.length < captures.size) fail(`The page shows ${images.length} images for ${captures.size} captures`);
      for (const image of images) {
        if (image.closest('button, a, [data-role="zoom"], [tabindex], [role="button"]')) fail(`${image.getAttribute('src')} is a control`);
        for (const node of [image, ...h.ancestorsUntil(image, undefined)]) if (/zoom|pointer/.test(declared(w, node, 'cursor') ?? '')) fail(`${image.getAttribute('src')} offers to be enlarged`);
      }
    } }
  ];

  // ---------- Where the captures that left the panels went (R58) ----------

  // The stems of the files the spec says left the site (R58, R35, R38, R27).
  const LEFT_THE_SITE: Record<string, string[]> = {
    'Pyzza! polaroids': ['pizza-paparella', 'pizza-primera-venta'],
    'Mate, Tinta y Disparate phone version': ['mtd-mobile'],
    'Restobar Friends show night prints': ['friends-sound', 'friends-show']
  };
  const fileNames = (document: Document) => Array.from(document.querySelectorAll('img, source')).flatMap((node) =>
    [node.getAttribute('src'), node.getAttribute('srcset')].filter((value): value is string => !!value));

  const varietySteps: StepDefinition[] = [
    // The table is a crop of the ingredients capture, which lives only on this page (R55, R58): the page shows the crop, described as the capture is.
    { pattern: /^the image of section 02 of the Pyzza! project page is cropped from the Pyzza! ingredients capture$/, run: (w) => {
      onPyzza(w);
      const image = tableWindow(w).querySelector('img') ?? fail('The window holds no image');
      const file = normalize(join(folderOf(w), image.getAttribute('src') ?? ''));
      const capture = pageCaptures(w).find((item) => item.src.endsWith('/pyzza-ingredientes.webp')) ?? fail('The page has no ingredients capture');
      if (file === normalize(capture.src)) fail('The window shows the whole capture, not its table');
      if (!existsSync(file) || !existsSync(normalize(capture.src))) fail(`${file} or the capture is not on disk`);
      if (!/^assets\/site\/pyzza-ingredientes-[a-z]+\.webp$/.test(file)) fail(`${file} is not a crop named after the ingredients capture`);
      if (![capture.alt?.es, capture.alt?.en].includes(image.getAttribute('alt') ?? '')) fail('The crop is not described as the capture');
    } },
    { pattern: /^I open the (<page>) project page in (.+)$/, run: (w, name, language) => {
      w.storage.set(STORAGE_KEYS.language, languageCode(language));
      w.openPage(subjectOf(name).id);
    } },
    // The capture is data of the page, drawn as an image of its own that no button encloses.
    { pattern: /^the (<page>) project page shows the capture "(.+)" as a still image that is not enlarged$/, run: (w, name, alt) => {
      if (idOf(w) !== subjectOf(name).id) fail(`The ${name} project page is not open`);
      const known = pageCaptures(w).find((item) => item.alt?.[code(w)] === alt) ?? fail(`"${alt}" is no capture of the page's data`);
      const shown = all(w, 'main img').filter((image) => image.getAttribute('alt') === alt);
      if (!shown.length) fail(`The page shows no image described "${alt}"`);
      for (const image of shown) {
        if (image.closest('button, a, [data-role="zoom"]')) fail(`"${alt}" is a control`);
        if (!shownElement(w.sheet, image, w.media)) fail(`"${alt}" is not shown`);
        if (!existsSync(normalize(join(folderOf(w), image.getAttribute('src') ?? '')))) fail(`"${alt}" leads to no file`);
        if (!known.src) fail('The capture has no file');
      }
    } },
    // The portfolio, in the language of the page, shows a capture or does not: by its description and by its file.
    { pattern: /^the portfolio (shows|does not show|<portfolio>) the capture "(.+)"$/, run: (w, verb, alt) => {
      if (verb !== 'shows' && verb !== 'does not show') fail(`Unknown verb "${verb}"`);
      const known = pageCaptures(w).find((item) => item.alt?.[code(w)] === alt) ?? fail(`"${alt}" is no capture of the page's data`);
      const portfolio = panelIn(code(w));
      const named = Array.from(portfolio.document.querySelectorAll('img')).some((image) => image.getAttribute('alt') === alt);
      const file = known.src.replace(/\.webp$/, '');
      const drawn = fileNames(portfolio.document).some((address) => address.includes(file));
      if (verb === 'shows' && !(named && drawn)) fail(`The portfolio does not show "${alt}"`);
      if (verb === 'does not show' && (named || drawn)) fail(`The portfolio shows "${alt}"`);
    } },
    // The portfolio or the Pyzza! page, in a language, and what it holds of what left the panels.
    { pattern: /^I open the (<page>) in (.+)$/, run: (w, page, language) => {
      w.storage.set(STORAGE_KEYS.language, languageCode(language));
      if (page === 'portfolio') w.open();
      else if (page === 'Pyzza! project page') w.openPage('pyzza');
      else fail(`Unknown page "${page}"`);
    } },
    { pattern: /^the (<page>) (<shows>) the (<piece>)$/, run: (w, page, verb, name) => {
      const found = name === 'Margarita receipt' ? w.document.querySelectorAll('.ticket').length > 0
        : (LEFT_THE_SITE[name] ?? fail(`Unknown piece "${name}"`)).some((stem) => fileNames(w.document).some((address) => address.includes(stem)))
          || (name === 'Pyzza! polaroids' && !!w.document.querySelector('.polaroid, .polaroids'));
      const onPage = page === 'portfolio' ? w.kind === 'portfolio' : w.kind === 'page' && idOf(w) === 'pyzza';
      if (!onPage) fail(`The ${page} is not open`);
      if (verb !== 'shows' && verb !== 'does not show') fail(`Unknown verb "${verb}"`);
      if (found !== (verb === 'shows')) fail(`The ${page} ${found ? 'shows' : 'does not show'} the ${name}`);
    } }
  ];

  // ---------- The steps of the Germinator page's own layout, the panel's board (R49) ----------

  const onGerminatorPage = (w: World) => { if (idOf(w) !== 'germinator') fail('The Germinator project page is not open'); };
  const LANGUAGE_NAMES: Record<string, Language> = { Spanish: 'es', English: 'en' };
  // What the stylesheet gives the ::before or ::after of a node: the last rule that names it and sets the property, the important ones first.
  const pseudoOf = (w: World, node: Element, pseudo: 'before' | 'after', property: string) => {
    const matches = (selector: string) => { try { return node.matches(selector.replace(/::?(before|after)\s*$/, '') || '*'); } catch { return false; } };
    const found = parseStylesheet(w.cssSource).filter((rule) => rule.declarations.has(property) && rule.conditions.every((condition) => mediaMatches(condition, w.media))
      && rule.selectors.some((selector) => new RegExp(`::?${pseudo}\\s*$`).test(selector) && matches(selector)));
    found.sort((a, b) => Number(a.declarations.get(property)!.important) - Number(b.declarations.get(property)!.important) || a.order - b.order);
    const value = found.at(-1)?.declarations.get(property)?.value;
    return value === undefined ? undefined : words(w.sheet.resolve(node, value, w.media));
  };
  const pseudoLength = (w: World, node: Element, pseudo: 'before' | 'after', property: string) => {
    const value = pseudoOf(w, node, pseudo, property);
    return value === undefined ? undefined : lengthOf(value, w.media);
  };
  const drawnPseudo = (w: World, node: Element, pseudo: 'before' | 'after', what: string) => {
    const content = pseudoOf(w, node, pseudo, 'content');
    if (content === undefined || content === 'none') fail(`${what} draws no ::${pseudo}`);
    return content;
  };
  // A generated content is read by screen readers unless it is empty or carries an empty alternative after a slash.
  const generatedIsSilent = (content: string | undefined) => content === undefined || content === 'none' || content === 'normal' || /^(""|'')$/.test(content) || /\/\s*(""|'')\s*$/.test(content);
  const monoOf = (w: World, node: Element) => monoFamily(w, node).includes('JetBrains Mono');
  const after = (first: Element, second: Element) => Boolean(first.compareDocumentPosition(second) & 4);
  const gmHero = (w: World) => query(w, 'main .gm-hero');
  const gmBus = (w: World) => query(w, 'main .gm-bus');
  const gmSeries = (w: World) => query(w, 'main .gm-series');
  const gmLeaf = (w: World) => query(w, 'main .gm-leaf');
  const panelOfGerminator = (w: World) => panelIn(code(w)).document.getElementById('germinator') ?? fail('The portfolio has no Germinator panel');

  const germinatorLayoutSteps: StepDefinition[] = [
    { pattern: /^the caption under the header phone of the Germinator project page reads "(.+)"$/, run: (w, caption) => {
      onGerminatorPage(w);
      const phone = headerPhone(w);
      const figure = phone.closest('figure') ?? fail('The header phone is in no figure');
      const note = figure.querySelector('figcaption') ?? fail('The header phone has no caption');
      same(text(note), caption, 'The caption');
      if (!after(phone, note) || laysInRow(w, figure)) fail('The caption is not under the phone');
      if (!shownElement(w.sheet, note, w.media)) fail('The caption is not shown');
    } },
    { pattern: /^the header phone of the Germinator project page sits (.+)$/, run: (w, place) => {
      onGerminatorPage(w);
      const [hero, phone] = [gmHero(w), headerPhone(w).closest('figure') ?? fail('The header phone is in no figure')];
      const copy = Array.from(hero.children).find((child) => child.contains(query(w, 'main .gm-hero .actions'))) ?? fail('The header has no copy with the buttons');
      if (!copy.contains(query(w, 'main .gm-hero .gm-specs')) || !Array.from(hero.children).includes(phone)) fail('The copy, the spec rows and the phone are not the header\'s pieces');
      if (place === 'under the buttons') {
        if (laysInRow(w, hero) || !drawnBefore(w, hero, copy, phone)) fail('The phone is not under the buttons');
      } else if (place === 'at the right of the copy, the spec rows and the buttons') {
        if (!laysInRow(w, hero) || !drawnBefore(w, hero, copy, phone)) fail('The phone is not at the right of the copy');
      } else if (place !== '<place>') fail(`Unknown place "${place}"`);
    } },
    { pattern: /^the header of the Germinator project page has 3 spec rows, between the pitch and the buttons$/, run: (w) => {
      onGerminatorPage(w);
      const rows = all(w, 'main .gm-hero .gm-specs > div');
      if (rows.length !== 3) fail(`${rows.length} spec rows`);
      const [pitch, list, buttons] = [query(w, 'main .gm-hero .pitch'), rows[0].parentElement!, query(w, 'main .gm-hero .actions')];
      if (!after(pitch, list) || !after(list, buttons)) fail('The spec rows are not between the pitch and the buttons');
    } },
    { pattern: /^spec row (.+) of the Germinator project page reads "(.+)" with "(.+)" in monospace$/, run: (w, at, key, value) => {
      onGerminatorPage(w);
      const row = nth(all(w, 'main .gm-hero .gm-specs > div'), at, 'spec row');
      const [name, shown] = [row.querySelector('dt'), row.querySelector('dd')];
      same(text(name), key, `Spec row ${at}'s key`);
      same(text(shown), value, `Spec row ${at}'s value`);
      for (const node of [name!, shown!]) if (!monoOf(w, node)) fail(`"${text(node)}" is set in ${monoFamily(w, node)}`);
    } },
    { pattern: /^spec row (.+) of the Germinator project page holds the same key and value as spec row (.+) of the Germinator panel in (.+)$/, run: (w, at, panelAt, language) => {
      onGerminatorPage(w);
      if (at !== panelAt) fail('The sentence compares two different rows');
      const wanted = LANGUAGE_NAMES[language] ?? fail(`Unknown language "${language}"`);
      if (code(w) !== wanted) fail(`The page is in ${code(w)}`);
      const rows = Array.from(panelOfGerminator(w).querySelectorAll('.specs > div'));
      const [mine, theirs] = [nth(all(w, 'main .gm-hero .gm-specs > div'), at, 'spec row'), nth(rows, panelAt, 'panel spec row')];
      same(text(mine.querySelector('dt')), text(theirs.querySelector('dt')), `Spec row ${at}'s key`);
      same(text(mine.querySelector('dd')), text(theirs.querySelector('dd')), `Spec row ${at}'s value`);
    } },
    { pattern: /^a copper trace runs down the Germinator project page beside its sections$/, run: (w) => {
      onGerminatorPage(w);
      const bus = gmBus(w);
      if (!all(w, 'main .gm-bus > .part').length) fail('The trace has no sections beside it');
      drawnPseudo(w, bus, 'before', 'The page\'s trace');
      const [left, width, top, bottom] = [pseudoLength(w, bus, 'before', 'left'), pseudoLength(w, bus, 'before', 'width'), pseudoLength(w, bus, 'before', 'top'), pseudoLength(w, bus, 'before', 'bottom')];
      if (pseudoOf(w, bus, 'before', 'position') !== 'absolute' || !pseudoOf(w, bus, 'before', 'background')) fail('The trace is not a drawn line out of the flow');
      if (width === undefined || width < 1 || top === undefined || bottom === undefined) fail('The trace has no width or does not run down the sections');
      const gutter = h.sidesOf(w, bus, 'padding')[3];
      if (left === undefined || left + width > gutter) fail(`The trace is not in the gutter beside the sections (${left} + ${width} against ${gutter})`);
    } },
    { pattern: /^each of the (\d+) sections of the Germinator project page hangs from the copper trace on a pad$/, run: (w, count) => {
      onGerminatorPage(w);
      const bus = gmBus(w);
      const parts = Array.from(bus.children).filter((child) => child.matches('section.part'));
      if (parts.length !== Number(count) || all(w, 'main section.part').length !== parts.length) fail(`${parts.length} sections hang from the trace, not ${count}`);
      const gutter = h.sidesOf(w, bus, 'padding')[3];
      for (const part of parts) {
        const name = text(part.querySelector('h2'));
        drawnPseudo(w, part, 'before', `Section "${name}"`);
        const [position, left, width, height] = [pseudoOf(w, part, 'before', 'position'), pseudoLength(w, part, 'before', 'left'), pseudoLength(w, part, 'before', 'width'), pseudoLength(w, part, 'before', 'height')];
        if (declared(w, part, 'position') !== 'relative' || position !== 'absolute') fail(`Section "${name}"'s pad is not placed on the section`);
        if ((width ?? 0) < 6 || (height ?? 0) < 6) fail(`Section "${name}"'s pad is ${width} by ${height}`);
        if (left === undefined || left >= 0 || -left > gutter) fail(`Section "${name}"'s pad does not stand in the gutter of the trace (${left})`);
      }
      if (contact(w).matches('.part')) fail('The contact is one of the sections');
    } },
    { pattern: /^the Germinator panel's leaf of traces stands faint behind the header of the Germinator project page$/, run: (w) => {
      onGerminatorPage(w);
      const [leaf, hero] = [gmLeaf(w), gmHero(w)];
      const panelNode = panelOfGerminator(w);
      const [onPage, onPanel] = [declared(w, leaf, 'background') ?? declared(w, leaf, 'background-image') ?? '', pseudoOf(w, panelNode, 'after', 'background') ?? pseudoOf(w, panelNode, 'after', 'background-image') ?? ''];
      const file = (value: string) => /url\(["']?([^"')]+)["']?\)/.exec(value)?.[1].split('/').at(-1);
      if (!file(onPanel) || file(onPage) !== file(onPanel)) fail(`The page's leaf is ${file(onPage)}, the panel's ${file(onPanel)}`);
      const [opacity, panelOpacity] = [Number(declared(w, leaf, 'opacity') ?? 1), Number(pseudoOf(w, panelNode, 'after', 'opacity') ?? 1)];
      if (!(opacity > 0 && opacity < 1 && opacity <= panelOpacity)) fail(`The leaf's opacity is ${opacity}, the panel's ${panelOpacity}`);
      if (declared(w, leaf, 'position') !== 'absolute' || Number(declared(w, leaf, 'z-index') ?? 0) >= 0) fail('The leaf is not behind the header');
      if (!after(leaf, hero) || leaf.closest('section, .gm-bus')) fail('The leaf is not a piece before the header, out of the sections');
    } },
    { pattern: /^the leaf of traces of the Germinator project page fades out before the first section$/, run: (w) => {
      onGerminatorPage(w);
      const leaf = gmLeaf(w);
      const mask = declared(w, leaf, 'mask-image') ?? declared(w, leaf, '-webkit-mask-image') ?? fail('The leaf has no mask that fades it');
      if (!/gradient\(/.test(mask) || !/transparent\s*\)\s*$/.test(mask)) fail(`The leaf's mask ends in ${mask}, not in transparent`);
      if (declared(w, leaf, 'height') === undefined || declared(w, leaf, 'bottom') !== undefined) fail('The leaf is not as tall as the header alone');
      if (declared(w, leaf, 'pointer-events') !== 'none') fail('The leaf takes the pointer');
    } },
    { pattern: /^the 3 layers of the Germinator project page stand one under the other, with their link between each two$/, run: (w) => {
      onGerminatorPage(w);
      const list = query(w, 'main .gm-layers ol');
      if (laysInRow(w, list) || columns(w, list) !== 1) fail('The layers are side by side');
      const items = Array.from(list.children);
      const kinds = items.map((item) => (item.querySelector('h3') ? 'layer' : 'link'));
      if (kinds.join(' ') !== 'layer link layer link layer') fail(`The list holds ${kinds.join(', ')}`);
      for (const item of items) if (['inline', 'inline-block', 'inline-flex'].includes(declared(w, item, 'display') ?? '')) fail('A layer or a link is laid in a row');
    } },
    { pattern: /^the heater cuts of the Germinator project page are drawn in series on one (.+) line$/, run: (w, direction) => {
      onGerminatorPage(w);
      const series = gmSeries(w);
      const cuts = Array.from(series.children);
      if (cuts.length !== 5) fail(`${cuts.length} cuts`);
      if (direction === '<direction>') return;
      if (direction !== 'horizontal' && direction !== 'vertical') fail(`Unknown direction "${direction}"`);
      const horizontal = direction === 'horizontal';
      if (laysInRow(w, series) !== horizontal || (horizontal && columns(w, series) !== 5)) fail(`The cuts are ${horizontal ? 'not in one row' : 'in a row'}`);
      // The line joins each cut to the next: a thin stroke along the direction of the series.
      for (const cut of cuts.slice(0, -1)) {
        drawnPseudo(w, cut, 'after', 'A cut');
        const [thin, placed] = [pseudoLength(w, cut, 'after', horizontal ? 'height' : 'width'), pseudoOf(w, cut, 'after', 'position')];
        if (placed !== 'absolute' || thin === undefined || thin < 1 || thin > 4) fail('A cut is not joined to the next by a line');
      }
    } },
    { pattern: /^the first heater cut of the Germinator project page stands at the (.+) of the line$/, run: (w, start) => {
      onGerminatorPage(w);
      if (start === '<start>') return;
      if (start !== 'top' && start !== 'left') fail(`Unknown start "${start}"`);
      const series = gmSeries(w);
      if (!drawnBefore(w, series, series.firstElementChild!, series.lastElementChild!)) fail('The first cut is not drawn first');
      if (/reverse/.test(declared(w, series, 'flex-direction') ?? '') || /dense/.test(declared(w, series, 'grid-auto-flow') ?? '')) fail('The cuts run backwards');
      if (laysInRow(w, series) !== (start === 'left')) fail(`The first cut is not at the ${start}`);
    } },
    { pattern: /^the line of the heater cuts of the Germinator project page ends at the (.+) at the heater, "(.+)"$/, run: (w, end, label) => {
      onGerminatorPage(w);
      const last = gmSeries(w).lastElementChild!;
      const content = drawnPseudo(w, last, 'after', 'The last cut');
      const shown = /^"([^"]*)"/.exec(content)?.[1];
      if (shown !== label) fail(`The line ends in "${shown}", not "${label}"`);
      if (end === '<end>') return;
      if (end !== 'bottom' && end !== 'right') fail(`Unknown end "${end}"`);
      const value = pseudoOf(w, last, 'after', end);
      if (value === undefined || value === 'auto') fail(`The heater is not placed at the ${end} of the line`);
    } },
    { pattern: /^the (.+) of the Germinator project page is hidden from screen readers$/, run: (w, name) => {
      onGerminatorPage(w);
      const quiet = (nodes: Element[], pseudo: 'before' | 'after') => {
        if (!nodes.length) fail(`The page has no ${name}`);
        for (const node of nodes) if (!generatedIsSilent(pseudoOf(w, node, pseudo, 'content'))) fail(`The ${name} is read: ${pseudoOf(w, node, pseudo, 'content')}`);
      };
      const cuts = Array.from(gmSeries(w).children);
      const found: Record<string, () => void> = {
        'leaf of traces': () => { if (inAccessibilityTree(w.sheet, gmLeaf(w), w.media)) fail('The leaf is read'); },
        'copper trace': () => quiet([gmBus(w)], 'before'),
        'pads of the sections': () => quiet(all(w, 'main .gm-bus > .part'), 'before'),
        'numbers of the heater cuts': () => quiet(cuts, 'before'),
        'line of the heater cuts': () => quiet(cuts.slice(0, -1), 'after'),
        'heater at the end of the line': () => quiet(cuts.slice(-1), 'after'),
        'wires of the figures': () => drawnQuiet(w, factList(w, 'Germinator').items, 'before', name),
        'dots of the figures': () => drawnQuiet(w, factList(w, 'Germinator').items, 'after', name),
        'chip of the tested areas': () => drawnQuiet(w, [gmChip(w).list], 'before', name),
        'label of the chip': () => chipLabelIsSilent(w),
        'pins of the chip': () => drawnQuiet(w, gmChip(w).items, 'before', name)
      };
      const check = found[name];
      if (!check) fail(`Unknown decoration "${name}"`);
      check();
    } }
  ];

  // ---------- The figures without boxes (R49, R52) ----------

  const FACT_LISTS: Record<string, string> = { Germinator: 'main .gm-taps', reiBOT: 'main .rb-facts' };
  // The one list of a page's figures, an item each.
  const factList = (w: World, name: string) => {
    onNamed(w, name);
    const lists = all(w, FACT_LISTS[name]);
    if (lists.length !== 1 || all(w, 'main .figures').length) fail(`The figures are in ${lists.length} lists`);
    const list = lists[0];
    const items = Array.from(list.children);
    if (!['UL', 'OL'].includes(list.tagName) || items.length !== data(w).figures.length || items.some((item) => item.tagName !== 'LI')) fail('The figures are not one list of the page\'s figures');
    return { list, items };
  };
  // A figure is its number, set apart, then its label in the same run of text, which wraps as any text.
  const numberThenLabel = (w: World, item: Element, index: number) => {
    const what = `"${text(item)}"`;
    const figure = data(w).figures[index];
    const [number, ...rest] = Array.from(item.children);
    if (!number || number.tagName !== 'B' || rest.length) fail(`${what} is not a number and its label`);
    same(text(item), `${figure.value[code(w)]} ${figure.label[code(w)]}`, `Figure ${index + 1}`);
    same(text(number), figure.value[code(w)], `The number of figure ${index + 1}`);
    if (![undefined, 'block', 'list-item'].includes(declared(w, item, 'display')) || ![undefined, 'inline', 'inline-block'].includes(declared(w, number, 'display'))
      || ![undefined, 'static', 'relative'].includes(declared(w, number, 'position')) || /left|right/.test(declared(w, number, 'float') ?? '') || generatedOn(w, number, EMPTY_CONTENT)) fail(`The label of ${what} is not on the line of its number`);
    if (!wraps(w, item)) fail(`${what} does not wrap`);
    return number;
  };
  // A decoration the stylesheet draws: there, and read by no one.
  const drawnQuiet = (w: World, nodes: Element[], pseudo: 'before' | 'after', name: string) => {
    if (!nodes.length) fail(`The page has no ${name}`);
    for (const node of nodes) {
      const content = silentMark(w, node, pseudo, `The ${name}`);
      if (!generatedIsSilent(content)) fail(`The ${name} are read: ${content}`);
    }
  };
  // Whether the ::before or ::after of a node paints anything of its own.
  const paintsOwn = (w: World, node: Element, pseudo: 'before' | 'after') =>
    ['background', 'background-color', 'background-image', 'border', 'border-width', 'border-top', 'border-right', 'border-bottom', 'border-left', 'box-shadow', 'outline']
      .some((property) => !drawsNothing(pseudoIn(w, node, pseudo, property)));
  const pseudoPixels = (w: World, node: Element, pseudo: 'before' | 'after', property: string, what: string, whole = 0) => {
    const value = pseudoIn(w, node, pseudo, property);
    return value === undefined ? fail(`${what} declares no ${property}`) : pixels(w, value, whole);
  };
  // One offset of a ::before or ::after, from its longhand or from `inset`, whichever the cascade applies last.
  const offsetOf = (w: World, node: Element, pseudo: 'before' | 'after', side: 'top' | 'right' | 'bottom' | 'left') => {
    const found = pseudoCandidates(w, node, pseudo, 'rest').flatMap(({ selector, rule }) => [side, 'inset'].filter((property) => rule.declarations.has(property))
      .map((property) => ({ property, declaration: rule.declarations.get(property)!, weight: weightOf(selector), order: rule.order })));
    found.sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
    const best = found.at(-1);
    if (!best) return undefined;
    const value = words(w.sheet.resolve(node, best.declaration.value, w.media));
    if (best.property === side) return value === 'auto' ? undefined : value;
    const [a, b = a, c = a, d = b] = splitSpaces(value);
    const taken = { top: a, right: b, bottom: c, left: d }[side];
    return taken === 'auto' ? undefined : taken;
  };
  // Where a ::before or ::after starts along one axis of a box `whole` long, `size` long itself: its offset, its margin and its translation.
  const startOf = (w: World, node: Element, pseudo: 'before' | 'after', axis: 'x' | 'y', whole: number, size: number) => {
    const [near, far] = axis === 'x' ? ['left', 'right'] as const : ['top', 'bottom'] as const;
    const [from, to] = [offsetOf(w, node, pseudo, near), offsetOf(w, node, pseudo, far)];
    let at = from !== undefined ? pixels(w, from, whole) : to !== undefined ? whole - pixels(w, to, whole) - size : fail(`A drawn piece is not placed along ${axis}`);
    at += pixels(w, pseudoIn(w, node, pseudo, `margin-${near}`) ?? '0', whole);
    if (pseudoIn(w, node, pseudo, 'margin') !== undefined) fail('A drawn piece is moved by a margin shorthand, which the reading cannot follow');
    const translate = pseudoIn(w, node, pseudo, 'translate');
    if (translate !== undefined && translate !== 'none') at += pixels(w, splitSpaces(translate)[axis === 'x' ? 0 : 1] ?? '0', size);
    const transform = pseudoIn(w, node, pseudo, 'transform');
    if (transform !== undefined && transform !== 'none') {
      const moved = /^translate([XY])\(([^()]*)\)$/.exec(transform) ?? fail(`transform: ${transform} cannot be read`);
      if (moved[1] === axis.toUpperCase()) at += pixels(w, moved[2], size);
    }
    return at;
  };

  // A piece the stylesheet draws on its node, out of the flow: there, painted and placed against it.
  const isDrawnPiece = (w: World, node: Element, pseudo: 'before' | 'after', what: string) => {
    silentMark(w, node, pseudo, what);
    if (declared(w, node, 'position') !== 'relative' || pseudoIn(w, node, pseudo, 'position') !== 'absolute' || !paintsOwn(w, node, pseudo)) fail(`${what} is not a drawn piece placed on ${text(node)}`);
  };

  // The wire and the dot of each figure of Germinator, in px: across from the left of the trace's box, down from the figure's own top.
  const gmTaps = (w: World) => {
    const bus = gmBus(w);
    const { list, items } = factList(w, 'Germinator');
    if (list.parentElement !== bus) fail('The figures do not hang in the trace\'s box');
    const gutter = h.sidesOf(w, bus, 'padding')[3];
    for (const node of [list, ...items]) if (h.sidesOf(w, node, 'margin')[3] !== 0 || h.sidesOf(w, node, 'padding')[3] !== 0) fail('A figure is indented, so its wire cannot be placed');
    return { bus, list, items, gutter, taps: items.map((item) => {
      const what = `"${text(item)}"`;
      const [wire, dot] = (['before', 'after'] as const).map((pseudo) => {
        const piece = `The ${pseudo === 'before' ? 'wire' : 'dot'} of ${what}`;
        isDrawnPiece(w, item, pseudo, piece);
        const [width, height] = [pseudoPixels(w, item, pseudo, 'width', piece), pseudoPixels(w, item, pseudo, 'height', piece)];
        const left = gutter + startOf(w, item, pseudo, 'x', 0, width);
        const top = startOf(w, item, pseudo, 'y', 0, height);
        return { left, right: left + width, width, height, top, middle: top + height / 2, radius: pseudoIn(w, item, pseudo, 'border-radius') };
      });
      return { what, wire, dot };
    }) };
  };

  // ---------- The tested areas of Germinator as the pins of one chip (R49) ----------

  const gmChip = (w: World) => {
    const items = areaList(w, 'Germinator');
    if (items.length !== appOf('Germinator').areaCount) fail(`${items.length} tested areas`);
    return { list: items[0].parentElement!, items };
  };
  const testedPart = (w: World) => section(w, appOf('Germinator').areas);
  const chipLabelIsSilent = (w: World) => {
    const { list } = gmChip(w);
    const content = silentMark(w, list, 'before', 'The chip');
    const label = drawnText(content);
    if (!label || !generatedIsSilent(content)) fail(`The label of the chip is read or missing: ${content}`);
    for (const node of withDescendants(testedPart(w))) {
      const own = Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => words(child.textContent ?? ''));
      if ([...own, node.getAttribute('aria-label'), node.getAttribute('title')].includes(label)) fail(`"${label}" is a text of the section too`);
    }
  };
  // The chip and the names' tracks across the list, in px from its left edge, and where each name falls, as grid auto-placement fills them.
  const gmBoard = (w: World) => {
    const { list, items } = gmChip(w);
    const what = 'The chip';
    silentMark(w, list, 'before', what);
    if (declared(w, list, 'position') !== 'relative' || pseudoIn(w, list, 'before', 'position') !== 'absolute') fail('The chip is not placed on the list of names');
    const whole = boxIn(w, list).width;
    const width = pseudoPixels(w, list, 'before', 'width', what);
    const left = startOf(w, list, 'before', 'x', whole, width);
    const chip = { left, right: left + width, middle: left + width / 2 };
    const padding = sidesIn(w, list, 'padding');
    const [start, end] = [pixels(w, padding.left, whole), pixels(w, padding.right, whole)];
    const count = columns(w, list);
    if (count > 2) fail(`The names are in ${count} columns`);
    if (count === 2 && !/^(1fr 1fr|repeat\(2, ?(1fr|minmax\(0, ?1fr\))\)|minmax\(0, ?1fr\) minmax\(0, ?1fr\))$/.test(declared(w, list, 'grid-template-columns') ?? '')) fail('The two columns of names are not equal');
    const gap = count === 1 ? 0 : pixels(w, declared(w, list, 'column-gap') ?? splitSpaces(declared(w, list, 'gap') ?? '0').at(-1)!, whole);
    const track = (whole - start - end - gap * (count - 1)) / count;
    const tracks = Array.from({ length: count }, (_, at) => ({ left: start + at * (track + gap), right: start + at * (track + gap) + track }));
    if (![undefined, 'normal', 'stretch'].includes(declared(w, list, 'justify-items'))) fail('A name does not fill its column');
    const flow = declared(w, list, 'grid-auto-flow') ?? 'row';
    if (flow !== 'row' && flow !== 'column') fail(`grid-auto-flow: ${flow} cannot be read`);
    const rows = flow === 'column' ? columnsOf(declared(w, list, 'grid-template-rows') ?? '') : 0;
    if (flow === 'column' && !rows) fail('The names flow by columns with no rows declared');
    const places = items.map((item, index) => {
      if (['order', 'grid-area', 'grid-column', 'grid-row'].some((property) => declared(w, item, property) !== undefined)) fail('A name is placed by hand, which the reading cannot follow');
      if (![undefined, 'auto', 'stretch'].includes(declared(w, item, 'justify-self')) || h.sidesOf(w, item, 'margin')[1] || h.sidesOf(w, item, 'margin')[3]) fail('A name does not fill its column');
      return flow === 'column' ? { column: Math.floor(index / rows), row: index % rows } : { column: index % count, row: Math.floor(index / count) };
    });
    if (places.some((place) => place.column >= count)) fail('The names run past the columns of the list');
    return { list, items, chip, tracks, places, start };
  };

  // Where each name of the chip's list stands across it: on the right side of the chip, or on the left.
  const onRight = (board: ReturnType<typeof gmBoard>, index: number) => {
    const track = board.tracks[board.places[index].column];
    return (track.left + track.right) / 2 > board.chip.middle;
  };

  const tapAndChipSteps: StepDefinition[] = [
    { pattern: /^the figures of the Germinator project page are one list between the page header and the first section$/, run: (w) => {
      const { list } = factList(w, 'Germinator');
      const hero = gmHero(w);
      const first = parts(w)[0] ?? fail('The page has no section');
      if (hero.contains(list) || list.closest('section') || !after(hero, list) || !after(list, first)) fail('The list is not between the header and the first section');
      if (declared(w, list, 'order') !== undefined) fail('The list is moved out of its place');
    } },
    { pattern: /^the figures of the (Germinator|reiBOT) project page are in (\d+|<columns>) columns$/, run: (w, name, count) => {
      const { list, items } = factList(w, name);
      if (columns(w, list) !== Number(count) || laysInRow(w, list) || /column/.test(declared(w, list, 'grid-auto-flow') ?? '')
        || ['columns', 'column-count', 'column-width'].some((property) => !['auto', '1', undefined].includes(declared(w, list, property)))) fail(`The figures are not in ${count} columns`);
      for (const item of items) if (/^(inline|table-cell)/.test(declared(w, item, 'display') ?? '') || /left|right/.test(declared(w, item, 'float') ?? '')) fail('The figures share a line');
    } },
    { pattern: /^no figure of the (Germinator|reiBOT) project page sits in a box of its own$/, run: (w, name) => {
      const { list, items } = factList(w, name);
      for (const node of withDescendants(list)) {
        boxless(w, node, 'A figure');
        // A drawn piece that paints stands wholly beside the figure, at its left: never around or behind its text.
        for (const pseudo of ['before', 'after'] as const) {
          if ((pseudoIn(w, node, pseudo, 'content') ?? 'none') === 'none' || !paintsOwn(w, node, pseudo)) continue;
          const [left, width] = [pseudoPixels(w, node, pseudo, 'left', 'A drawn piece'), pseudoPixels(w, node, pseudo, 'width', 'A drawn piece')];
          if (left + width > 0) fail(`A figure sits in a box: its ::${pseudo} paints over it`);
        }
      }
    } },
    { pattern: /^every figure of the Germinator project page is its number in bold monospace in the green (#[0-9a-f]{6}|<accent>), then its label on the same line of text$/, run: (w, accent) => {
      factList(w, 'Germinator').items.forEach((item, index) => {
        const number = numberThenLabel(w, item, index);
        if (!monoIn(w, number)) fail(`"${text(number)}" is not set in JetBrains Mono`);
        if (boldness(w, number) < 600) fail(`"${text(number)}" is not bold`);
        accentIs(w, [number], accent);
      });
    } },
    { pattern: /^every figure of the Germinator project page is joined to the copper trace by a short wire that ends in a dot$/, run: (w) => {
      const { bus, gutter, taps } = gmTaps(w);
      const [traceLeft, traceWidth] = [pseudoPixels(w, bus, 'before', 'left', 'The trace'), pseudoPixels(w, bus, 'before', 'width', 'The trace')];
      for (const { what, wire, dot } of taps) {
        if (wire.left < traceLeft || wire.left > traceLeft + traceWidth) fail(`The wire of ${what} starts at ${wire.left}px, not on the trace`);
        if (wire.height < 1 || wire.height > 4 || wire.width > gutter || wire.right > gutter) fail(`The wire of ${what} is not a short thin line beside its figure`);
        if (dot.width !== dot.height || dot.width <= wire.height || dot.radius !== '50%') fail(`The wire of ${what} does not end in a dot`);
        if (wire.right < dot.left || wire.right > dot.right || !isLevel(wire.middle - dot.middle) || dot.right > gutter) fail(`The dot of ${what} is not at the end of its wire`);
      }
    } },
    { pattern: /^no box, border or strip goes around the figures of the Germinator project page$/, run: (w) => {
      const { list } = factList(w, 'Germinator');
      for (const node of [list, ...h.ancestorsUntil(list, undefined)].filter((item) => !['MAIN', 'BODY', 'HTML'].includes(item.tagName))) boxless(w, node, 'The list of figures');
      if (generatedOn(w, list)) fail('The list draws a piece of its own');
    } },
    { pattern: /^the copper trace of the Germinator project page starts at its first figure$/, run: (w) => {
      const { bus, list, taps } = gmTaps(w);
      if (bus.firstElementChild !== list) fail('The figures are not the first piece beside the trace');
      // With no padding over it, the list's top margin passes through the trace's box.
      const over = h.sidesOf(w, bus, 'padding')[0];
      const first = (over ? over + h.sidesOf(w, list, 'margin')[0] : 0) + h.sidesOf(w, list, 'padding')[0] + h.sidesOf(w, list.firstElementChild!, 'margin')[0];
      const top = pseudoPixels(w, bus, 'before', 'top', 'The trace');
      const { dot } = taps[0];
      if (top < first + dot.top || top > first + dot.top + dot.height) fail(`The trace starts ${top}px down, not at the first figure's dot (${first + dot.top} to ${first + dot.top + dot.height}px)`);
    } },
    { pattern: /^the tested areas of the Germinator project page have no count, no bar, no share and no total$/, run: (w) => {
      noCountOrBar(w, appOf('Germinator').areas);
      // Nothing measures a name: none is filled, and the pieces drawn beside the nine are alike.
      const { items } = gmChip(w);
      const drawn = items.map((item) => JSON.stringify((['before', 'after'] as const).map((pseudo) => ['content', 'width', 'height', 'background'].map((property) => pseudoIn(w, item, pseudo, property)))));
      if (new Set(drawn).size !== 1) fail('The names are not drawn alike');
      for (const item of items) if (fillsOf(w, item).some((colour) => colour[3] > 0)) fail(`"${text(item)}" is filled`);
    } },
    { pattern: /^the tested areas of the Germinator project page are, in monospace, the pins of one chip labelled "(.+)"$/, run: (w, label) => {
      const { list, items } = gmChip(w);
      const content = silentMark(w, list, 'before', 'The chip');
      same(drawnText(content), label, 'The label of the chip');
      if (!paintsOwn(w, list, 'before')) fail('The chip is not drawn');
      for (const item of items) {
        if (!monoIn(w, item)) fail(`"${text(item)}" is not set in JetBrains Mono`);
        silentMark(w, item, 'before', `The pin of "${text(item)}"`);
        if (!paintsOwn(w, item, 'before')) fail(`"${text(item)}" has no pin`);
      }
      for (const { node, pseudo, content: other } of drawnIn(w, testedPart(w))) {
        if (node === list && pseudo === 'before') continue;
        if (other !== 'none' && drawnText(other)) fail(`A second chip or label: ${other}`);
      }
    } },
    { pattern: /^the chip of the Germinator project page stands (at the left of the names|in the middle of the names|<place>)$/, run: (w, place) => {
      const { chip, tracks, start } = gmBoard(w);
      if (place === 'at the left of the names') {
        if (tracks.length !== 1 || chip.left !== 0 || chip.right > start) fail(`The chip runs from ${chip.left} to ${chip.right}px, not at the left of names that start at ${start}px`);
      } else if (place === 'in the middle of the names') {
        if (tracks.length !== 2) fail('The names are in one column');
        const [first, second] = tracks;
        if (!isLevel(chip.middle - (first.right + second.left) / 2) || chip.left <= first.right || chip.right >= second.left) fail(`The chip (${chip.left} to ${chip.right}px) is not between the two columns of names`);
      } else fail(`Unknown place "${place}"`);
    } },
    { pattern: /^the first (\d+|<left>) tested areas of the Germinator project page run down the left side of the chip and the other (\d+|<right>) down its right side$/, run: (w, left, right) => {
      const board = gmBoard(w);
      if (Number(left) + Number(right) !== board.items.length) fail(`${board.items.length} tested areas, not ${left} and ${right}`);
      board.items.forEach((item, index) => {
        if (onRight(board, index) !== (index >= Number(left))) fail(`"${text(item)}" is on the wrong side of the chip`);
        const before = board.places[index - 1];
        if (before && before.column === board.places[index].column && board.places[index].row !== before.row + 1) fail(`"${text(item)}" does not run down from the name before it`);
        if (before && before.column !== board.places[index].column && board.places[index].row !== 0) fail(`"${text(item)}" does not start its side`);
      });
      if (/reverse/.test(`${declared(w, board.list, 'flex-direction') ?? ''} ${declared(w, board.list, 'direction') ?? ''}`) || declared(w, board.list, 'direction') === 'rtl') fail('The names run backwards');
    } },
    { pattern: /^every pin of the chip of the Germinator project page touches the chip$/, run: (w) => {
      const board = gmBoard(w);
      const { chip } = board;
      if (offsetOf(w, board.list, 'before', 'top') !== '0' || offsetOf(w, board.list, 'before', 'bottom') !== '0') fail('The chip does not run the whole height of the names');
      board.items.forEach((item, index) => {
        const what = `The pin of "${text(item)}"`;
        const track = board.tracks[board.places[index].column];
        isDrawnPiece(w, item, 'before', what);
        const width = pseudoPixels(w, item, 'before', 'width', what);
        const left = track.left + startOf(w, item, 'before', 'x', track.right - track.left, width);
        const right = left + width;
        const [padRight, padLeft] = [h.sidesOf(w, item, 'padding')[1], h.sidesOf(w, item, 'padding')[3]];
        if (onRight(board, index)) {
          if (!touches(left - chip.right) || right <= chip.right || right > track.left + padLeft) fail(`${what} runs from ${left} to ${right}px: it does not reach from the chip's side at ${chip.right}px toward its name`);
        } else if (!touches(chip.left - right) || left >= chip.left || left < track.right - padRight) fail(`${what} runs from ${left} to ${right}px: it does not reach from the chip's side at ${chip.left}px toward its name`);
      });
    } },
    { pattern: /^every tested area of the Germinator project page stands level with its pin$/, run: (w) => {
      const { list, items } = gmChip(w);
      const together = columns(w, list) > 1;
      for (const item of items) {
        const what = `"${text(item)}"`;
        silentMark(w, item, 'before', `The pin of ${what}`);
        const height = pseudoPixels(w, item, 'before', 'height', `The pin of ${what}`);
        // The pin stands at the middle of the name's box, whatever the box's height.
        for (const box of [40, 90]) {
          const offset = startOf(w, item, 'before', 'y', box, height) + height / 2 - box / 2;
          if (!isLevel(offset)) fail(`The pin of ${what} is ${offset}px off the middle of its name`);
        }
        const [top, , bottom] = h.sidesOf(w, item, 'padding');
        if (top !== bottom) fail(`${what} is not in the middle of its own box`);
        // The box is as tall as the name's own lines, or centres them: one stretched to a taller neighbour leaves them at its top.
        const display = declared(w, item, 'display') ?? '';
        const centred = (/flex$/.test(display) && (/^column/.test(declared(w, item, 'flex-direction') ?? '') ? declared(w, item, 'justify-content') : declared(w, item, 'align-items')) === 'center')
          || declared(w, item, 'align-content') === 'center';
        if (centred) continue;
        if (declared(w, item, 'height') !== undefined || declared(w, item, 'min-height') !== undefined) fail(`${what} has a height of its own and does not centre its text`);
        const own = declared(w, item, 'align-self');
        const alignment = own !== undefined && own !== 'auto' ? own : declared(w, list, 'align-items') ?? splitSpaces(declared(w, list, 'place-items') ?? 'normal')[0];
        if (together && !keepsItsHeight(alignment)) fail(`${what} is stretched to its row (${alignment}): its text stays at the top while its pin goes to the middle`);
      }
    } }
  ];

  // ---------- The facts of reiBOT as one message of the bot (R52) ----------

  const botMessage = (w: World) => {
    const { list, items } = factList(w, 'reiBOT');
    const found = all(w, 'main .rb-reply');
    if (found.length !== 1 || !found[0].contains(list)) fail(`The figures are not in one message of the bot (${found.length} messages)`);
    return { message: found[0], list, items };
  };
  const cornersOf = (w: World, node: Element) => {
    const [a, b = a, c = a, d = b] = splitSpaces(declared(w, node, 'border-radius') ?? '0');
    return ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((corner, at) => pixels(w, declared(w, node, `border-${corner}-radius`) ?? [a, b, c, d][at], 100));
  };
  const botSteps: StepDefinition[] = [
    { pattern: /^the figures of the reiBOT project page are one list in one message of the bot, (under the phone|right under the hero|<place>)$/, run: (w, place) => {
      const { message } = botMessage(w);
      const [hero, aside, story] = [header(w), deviceAside(w), storyOf(w)];
      if (hero.nextElementSibling !== message) fail('The message does not follow the hero');
      if (place === 'right under the hero') {
        if (columns(w, main(w)) !== 2 || story.contains(aside) || ![undefined, 'block'].includes(declared(w, story, 'display'))) fail('The message does not stand right under the hero, beside the phone');
      } else if (place === 'under the phone') {
        if (declared(w, story, 'display') !== 'contents' || columns(w, main(w)) !== 1) fail('The phone cannot stand between the hero and the message');
        const rest = Array.from(story.children).filter((node) => node !== hero);
        if (!(orderOf(w, hero) < orderOf(w, aside) && orderOf(w, aside) < orderOf(w, message) && rest.every((node) => orderOf(w, message) <= orderOf(w, node)))) fail('The message does not come right after the phone, which stands under the hero');
      } else fail(`Unknown place "${place}"`);
    } },
    { pattern: /^the bot's message of the reiBOT project page is one bubble on the ground (#[0-9a-f]{6}|<ground>), with its top left corner square and the other three rounded$/, run: (w, ground) => {
      const { message } = botMessage(w);
      const painted = ['background', 'background-color', 'background-image'].map((property) => declared(w, message, property) ?? '').join(' ');
      const colours = coloursIn(painted).filter((colour) => colour[3] > 0);
      if (/gradient|url\(/.test(painted) || colours.length !== 1 || colours[0][3] !== 1 || hexOf(colours[0]) !== ground) fail(`The bubble's ground is "${painted.trim()}", not ${ground}`);
      const [first, ...others] = cornersOf(w, message);
      if (first !== 0 || others.some((radius) => !(radius > 0))) fail(`The bubble's corners are ${[first, ...others]}`);
      for (const node of Array.from(message.querySelectorAll('*'))) boxless(w, node, 'A piece of the message');
    } },
    { pattern: /^the bot's message of the reiBOT project page is as wide as its longest line and never wider than its column$/, run: (w) => {
      const { message, items } = botMessage(w);
      const width = declared(w, message, 'width');
      const shrinks = width === 'fit-content' || width === 'max-content' || ((width === undefined || width === 'auto') && /^(inline-(block|flex|grid)|table|inline-table)$/.test(declared(w, message, 'display') ?? ''));
      if (!shrinks) fail(`The message is ${width ?? 'as wide as its column'}, not as wide as its longest line`);
      const cap = declared(w, message, 'max-width');
      if (![undefined, 'none', '100%'].includes(cap) || (width === 'max-content' && cap !== '100%')) fail(`The message's widest is ${cap ?? 'uncapped'}`);
      if (![undefined, '0', 'auto'].includes(declared(w, message, 'min-width'))) fail(`The message is at least ${declared(w, message, 'min-width')} wide`);
      const [, right, , left] = h.sidesOf(w, message, 'margin');
      if (left < 0 || right < 0) fail('The message is pulled past its column');
      for (const item of [message, ...items]) {
        if (!wraps(w, item)) fail('A line of the message does not wrap');
        if (item !== message && (declared(w, item, 'width') !== undefined || declared(w, item, 'min-width') !== undefined)) fail('A line of the message has a width of its own');
      }
    } },
    { pattern: /^the bot's message of the reiBOT project page opens on the sender "(.+)" in monospace in the red (#[0-9a-f]{6}|<accent>)$/, run: (w, sender, accent) => {
      const { message, list } = botMessage(w);
      const first = message.firstElementChild!;
      same(text(first), sender, 'The sender');
      if (first.contains(list) || !after(first, list) || declared(w, first, 'order') !== undefined) fail('The sender does not open the message');
      if (!monoIn(w, first)) fail('The sender is not set in JetBrains Mono');
      accentIs(w, [first], accent);
    } },
    { pattern: /^every figure of the reiBOT project page is a bullet, its number in bold white and its label on the same line of text$/, run: (w) => {
      botMessage(w).items.forEach((item, index) => {
        const what = `"${text(item)}"`;
        same(drawnText(silentMark(w, item, 'before', `The bullet of ${what}`)), '•', `The bullet of ${what}`);
        if (pseudoIn(w, item, 'before', 'position') === 'absolute' && !(h.sidesOf(w, item, 'padding')[3] > 0)) fail(`The bullet of ${what} is drawn over its text`);
        const number = numberThenLabel(w, item, index);
        if (!familyIs(w, number, 'white') || boldness(w, number) < 600) fail(`The number of ${what} is not bold white`);
      });
    } },
    { pattern: /^the (sender|bullets|<decoration>) of the bot's message of the reiBOT project page is hidden from assistive technology$/, run: (w, name) => {
      const { message, items } = botMessage(w);
      if (name === 'bullets') return drawnQuiet(w, items, 'before', name);
      if (name !== 'sender') fail(`Unknown decoration "${name}"`);
      const first = message.firstElementChild!;
      // The sender names the bot, as the h1 does.
      same(text(first), text(query(w, 'h1')), 'The sender');
      if (inAccessibilityTree(w.sheet, first, w.media)) fail('The sender is read by screen readers');
    } }
  ];

  // The sentences that name the project by a placeholder of their Examples.
  const projectForms: StepDefinition[] = [
    { pattern: /^every text of the (<project>) project page is the (<language>) text of its page data in src\/core$/, run: (w, name, language) => {
      if (idOf(w) !== subjectOf(name).id) fail(`The ${name} project page is not open`);
      everyText(w, language);
    } }
  ];

  // ---------- The steps of the Centro de Estudiantes page's own layout, the panel's poster (R56) ----------

  const csHero = (w: World) => query(w, 'main .cs-hero');
  const csStats = (w: World) => query(w, 'main .cs-stats');
  const csFigures = (w: World) => all(w, 'main .cs-stats > li');
  // A figure line: the number is its `b`, the words are the rest of the line.
  const figureText = (item: Element) => {
    const number = text(item.querySelector('b'));
    return { number, line: text(item).slice(number.length).trim() };
  };
  const csSpreads = (w: World) => all(w, 'main section.cs-spread');
  const csSpread = (w: World, number: string) => csSpreads(w)[position(number)] ?? fail(`The page has no section ${number}`);
  const csPanelFigures = (w: World, language: string) => {
    const wanted = LANGUAGE_NAMES[language] ?? fail(`Unknown language "${language}"`);
    if (code(w) !== wanted) fail(`The page is in ${code(w)}`);
    return Array.from(panelIn(wanted).document.querySelectorAll('#centro-estudiantes .poster-stats > li'));
  };
  // The size a node's text is set in, from `font-size` or from the size inside a `font` shorthand (a length or a clamp()).
  const csFontSize = (w: World, node: Element) => {
    const own = lengthDeclared(w, node, 'font-size');
    if (own !== undefined) return own;
    const shorthand = declared(w, node, 'font') ?? fail('The text declares no size');
    const size = /(?:^|\s)(clamp\([^)]*\)|-?\d*\.?\d+(?:px|vw|svh|vh))\s*(?:\/|\s)/.exec(shorthand)?.[1] ?? fail(`The size inside "${shorthand}" cannot be read`);
    return lengthOf(size, w.media) ?? fail(`The size "${size}" cannot be measured`);
  };
  const trackWidths = (w: World, node: Element) => (declared(w, node, 'grid-template-columns') ?? '').replaceAll(' ', '');
  const spans = (w: World, node: Element) => /^1\/-1$|^1\/span\d+$/.test((declared(w, node, 'grid-column') ?? '').replaceAll(' ', ''));
  const LILAC = '#c59bff';


  // ---------- The figure lines of the Centro de Estudiantes: two lines of text, no card (R29, R56) ----------

  const figureList = (w: World, who: string) => {
    if (who === 'panel') return query(w, '#centro-estudiantes .poster-stats');
    onCentro(w);
    return csStats(w);
  };
  const boxed = (w: World, node: Element) => {
    const found: string[] = [];
    for (const property of ['border', 'border-width', 'border-style', 'border-top', 'border-bottom', 'border-left', 'border-right', 'border-block', 'border-inline', 'border-image', 'outline', 'box-shadow']) {
      const value = declared(w, node, property);
      if (value !== undefined && !/^(none|0|0px|initial|unset|transparent|0(px)? none)$/.test(value.trim())) found.push(`${property}: ${value}`);
    }
    const grounds = ['background', 'background-color', 'background-image'].map((property) => w.sheet.resolve(node, declared(w, node, property) ?? '', w.media)).join(' ');
    if (coloursIn(grounds).some((colour) => colour[3] > 0) || /gradient|url\(/.test(grounds)) found.push(`background: ${grounds.trim()}`);
    return found;
  };
  const figureLineSteps: StepDefinition[] = [
    { pattern: /^no figure of the figure lines of the Centro de Estudiantes (panel|project page) sits in a box: no border, background or divider$/, run: (w, who) => {
      const list = figureList(w, who);
      const items = Array.from(list.children);
      if (items.length !== 2 || items.some((item) => item.tagName !== 'LI')) fail(`The figure lines hold ${items.length} pieces, not 2 list items`);
      for (const node of [list, ...items, ...items.map((item) => item.querySelector('b') ?? fail('A line has no number'))]) {
        const found = boxed(w, node);
        if (found.length) fail(`${node.tagName.toLowerCase()} is boxed: ${found.join('; ')}`);
      }
      if (items.some((item) => item.querySelector('hr, dl, dt, dd'))) fail('A figure line holds a divider or a card of terms');
    } },
    { pattern: /^figure (.+) of the figure lines of the Centro de Estudiantes (panel|project page) puts "(.+)" in the violet accent #c59bff before "(.+)", larger than its words$/, run: (w, at, who, number, rest) => {
      if (number === '<number>') return;
      const item = nth(Array.from(figureList(w, who).children), at, 'figure');
      const mark = item.querySelector('b') ?? fail(`Figure ${at} has no number`);
      same(figureText(item).number, number, `Figure ${at}'s number`);
      same(figureText(item).line, rest, `Figure ${at}'s words`);
      if (item.firstElementChild !== mark || text(item).indexOf(number) !== 0) fail('The number does not come before its words');
      accentIs(w, [mark], LILAC);
      const big = declared(w, mark, 'font-size');
      const ratio = /^(\d*\.?\d+)em$/.exec(big ?? '')?.[1];
      if (ratio !== undefined ? !(Number(ratio) > 1) : !((lengthDeclared(w, mark, 'font-size') ?? 0) > fontSize(w, item))) fail(`The number is set at ${big}, not larger than its words`);
    } },
    { pattern: /^"(.+)" in the figure lines of the Centro de Estudiantes (panel|project page) stands on one line$/, run: (w, number, who) => {
      if (number === '<number>') return;
      const mark = Array.from(figureList(w, who).querySelectorAll('li > b')).find((node) => text(node) === number) ?? fail(`No figure line has "${number}" as its number`);
      if (w.sheet.inherited(mark, 'white-space', w.media)?.trim() !== 'nowrap') fail(`"${number}" can wrap`);
    } },
  ];

  const centroLayoutSteps: StepDefinition[] = [
    { pattern: /^the photo of the Centro de Estudiantes project page's header spans the full width of the page's column, above the rest of the header$/, run: (w) => {
      onCentro(w);
      const [hero, photo] = [csHero(w), teamPhoto(w)];
      if (hero.firstElementChild !== photo) fail('The photo is not the first piece of the header');
      if (columns(w, hero) !== 1) fail(`The header is in ${columns(w, hero)} columns: the photo does not span its width`);
      for (const property of ['width', 'max-width']) {
        const value = declared(w, photo, property);
        if (value !== undefined && value !== '100%' && value !== 'none') fail(`The photo's ${property} is ${value}`);
      }
      const aligned = declared(w, photo, 'justify-self');
      if (aligned !== undefined && aligned !== 'stretch') fail(`The photo is justified "${aligned}"`);
      if (!(photo.compareDocumentPosition(query(w, 'main .cs-band')) & 4)) fail('The rest of the header does not come under the photo');
      if (declared(w, main(w), 'max-width') === undefined) fail('The page has no column of its own');
    } },
    { pattern: /^the photo of the Centro de Estudiantes project page's header is (16:9|21:9, at most \d+ (?:% of the screen's height|pixels high)|<shape>)$/, run: (w, shape) => {
      onCentro(w);
      if (shape === '<shape>') return;
      const image = teamPhoto(w).querySelector('img') ?? fail('The photo holds no image');
      const [ratio, rest] = shape.split(', ');
      const [a, b] = ratio.split(':').map(Number);
      if (!(a > 0 && b > 0)) fail(`"${ratio}" is not a proportion`);
      const value = declared(w, image, 'aspect-ratio') ?? fail('The photo declares no proportions');
      const [x, y = '1'] = value.split('/').map((part) => parseFloat(part));
      if (!(Math.abs(x / y - a / b) <= 0.01)) fail(`The photo's proportions are ${value}, not ${ratio}`);
      const cap = lengthDeclared(w, image, 'max-height');
      if (rest === undefined) {
        if (cap !== undefined) fail(`The photo is capped at ${cap}px`);
        return;
      }
      if (cap === undefined) fail('The photo has no height cap');
      const pixels = /^at most (\d+) pixels high$/.exec(rest)?.[1];
      if (pixels !== undefined) {
        if (cap !== Number(pixels)) fail(`The photo is capped at ${cap}px, not ${pixels}px`);
        return;
      }
      const share = /^at most (\d+) % of the screen's height$/.exec(rest)?.[1] ?? fail(`Unknown shape "${rest}"`);
      if ((cap / w.media.height) * 100 > Number(share) + 0.01) fail(`The photo is capped at ${((cap / w.media.height) * 100).toFixed(1)} % of the screen`);
    } },
    { pattern: /^under the photo of the Centro de Estudiantes project page's header the copy holds, in order, the label, the title, the pitch and the buttons$/, run: (w) => {
      onCentro(w);
      const [hero, photo, band] = [csHero(w), teamPhoto(w), query(w, 'main .cs-band')];
      if (Array.from(hero.children).join() !== [photo, band].join() || !(photo.compareDocumentPosition(band) & 4)) fail('The band is not under the photo');
      const copy = query(w, 'main .cs-band .cs-copy');
      const found = Array.from(copy.children).map((node) => (node.classList.contains('kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.classList.contains('pitch') ? 'pitch' : node.classList.contains('actions') ? 'buttons' : node.tagName));
      if (found.join() !== 'label,title,pitch,buttons') fail(`The copy holds ${found.join(', ')}`);
    } },
    { pattern: /^the figure lines of the Centro de Estudiantes project page sit (under|beside|<place>) the copy$/, run: (w, place) => {
      onCentro(w);
      if (place === '<place>') return;
      placed(w, query(w, 'main .cs-band .cs-copy'), csStats(w), place, 'The figure lines');
    } },
    { pattern: /^the figure lines of the Centro de Estudiantes project page hold 2 figures$/, run: (w) => {
      onCentro(w);
      if (csFigures(w).length !== 2) fail(`The figure lines hold ${csFigures(w).length} figures`);
    } },
    { pattern: /^figure (.+) of the figure lines of the Centro de Estudiantes project page reads "(.+)" with "(.+)"$/, run: (w, at, number, line) => {
      onCentro(w);
      const item = nth(csFigures(w), at, 'figure');
      same(figureText(item).number, number, `Figure ${at}'s number`);
      same(figureText(item).line, line, `Figure ${at}'s line`);
    } },
    { pattern: /^figure (.+) of the figure lines of the Centro de Estudiantes project page holds the same number and line as figure (.+) of the Centro de Estudiantes panel in (.+)$/, run: (w, at, panelAt, language) => {
      onCentro(w);
      if (at !== panelAt) fail('The sentence compares two different figures');
      const [mine, theirs] = [nth(csFigures(w), at, 'figure'), nth(csPanelFigures(w, language), panelAt, 'panel figure')];
      same(figureText(mine).number, figureText(theirs).number, `Figure ${at}'s number`);
      same(figureText(mine).line, figureText(theirs).line, `Figure ${at}'s line`);
    } },
    { pattern: /^under the count of section 01 of the Centro de Estudiantes project page a margin note reads "(.+)" with "(.+)"$/, run: (w, number, label) => {
      onCentro(w);
      const [count, note] = [query(w, 'main .cs-count'), query(w, 'main .cs-tally')];
      const items = Array.from(note.children);
      if (items.length !== 1) fail(`The margin note holds ${items.length} figures`);
      const mark = items[0].querySelector('dt, b') ?? fail('The margin note has no number');
      same(text(mark), number, 'The margin note\'s number');
      same(text(items[0].querySelector('dd')) || text(items[0]).slice(text(mark).length).trim(), label, 'The margin note\'s label');
      if (!csSpread(w, '01').contains(note) || !(count.compareDocumentPosition(note) & 4)) fail('The margin note does not come after the count, in its section');
      if (laysInRow(w, count.parentElement!)) fail('The margin note stands beside the count');
      if (note.closest('.cs-stats')) fail('The margin note is in the header\'s figure lines');
    } },
    { pattern: /^"(.+)" shows on the Centro de Estudiantes project page only as the votes under the bar of row 1 of section 01$/, run: (w, votes) => {
      onCentro(w);
      if (votes === '<votes>') return;
      const everywhere = open(w).documentElement.outerHTML.split(votes).length - 1;
      if (everywhere !== 1) fail(`"${votes}" shows ${everywhere} times on the page`);
      same(votesOf(nth(voteRows(w), '1', 'row')), votes, 'The votes under the first bar');
    } },
    { pattern: /^row (.+) of section 01 of the Centro de Estudiantes project page shows its name, its note and its share, its bar under them and its votes under the bar$/, run: (w, at) => {
      onCentro(w);
      const row = nth(voteRows(w), at, 'row');
      const found = Array.from(row.children).map((node) => (node.classList.contains('cs-list') ? 'list' : node.classList.contains('cs-share') ? 'share' : node.classList.contains('track') ? 'bar' : node.classList.contains('cs-votes') ? 'votes' : node.tagName));
      if (found.join() !== 'list,share,bar,votes') fail(`Row ${at} holds ${found.join(', ')}`);
      for (const part of ['.cs-list strong', '.cs-list span', '.cs-share']) if (!text(row.querySelector(part))) fail(`Row ${at} shows no ${part}`);
      if (!/grid$/.test(declared(w, row, 'display') ?? '')) fail('The row is not a grid');
      for (const part of ['.track', '.cs-votes']) if (!spans(w, row.querySelector(part)!) && columns(w, row) !== 1) fail(`The ${part} of row ${at} does not span under the name, note and share`);
    } },
    { pattern: /^the share of row (.+) of section 01 of the Centro de Estudiantes project page is set no smaller than the heading of section 01$/, run: (w, at) => {
      onCentro(w);
      const share = csFontSize(w, nth(voteRows(w), at, 'row').querySelector('.cs-share') ?? fail(`Row ${at} has no share`));
      const title = csFontSize(w, csSpread(w, '01').querySelector('h2') ?? fail('Section 01 has no heading'));
      if (share < title) fail(`The share is set at ${share}px, smaller than the heading's ${title}px`);
    } },
    { pattern: /^the votes under the bar of row (.+) of section 01 of the Centro de Estudiantes project page read "(.+)"$/, run: (w, at, votes) => {
      onCentro(w);
      const row = nth(voteRows(w), at, 'row');
      const shown = row.querySelector('.cs-votes') ?? fail(`Row ${at} shows no votes`);
      if (!(row.querySelector('.track')!.compareDocumentPosition(shown) & 4)) fail('The votes are not under the bar');
      same(text(shown), votes, `The votes of row ${at}`);
      const election = projectPage('centro-estudiantes').sections.find((item: { id: string }) => item.id === 'election');
      same(text(shown.querySelector('span')), election.votesWord[code(w)], 'The word after the votes');
    } },
    { pattern: /^a lilac rule stands over section (.+) of the Centro de Estudiantes project page$/, run: (w, number) => {
      onCentro(w);
      const spread = csSpread(w, number);
      const rule = declared(w, spread, 'border-top') ?? fail(`Section ${number} has no rule over it`);
      if (!rule.toLowerCase().includes(LILAC) || !((lengthDeclared(w, spread, 'border-top-width') ?? 1) > 0) || /\bnone\b/.test(rule)) fail(`The rule over section ${number} is "${rule}", not lilac`);
    } },
    { pattern: /^the name line and the heading of section (.+) of the Centro de Estudiantes project page stand (above|in the margin, beside|<place>) its body$/, run: (w, number, place) => {
      onCentro(w);
      if (!/^0[1-9]$/.test(number)) fail(`"${number}" is not a section number as the page writes it`);
      if (place !== '<place>' && place !== 'above' && place !== 'in the margin, beside') fail(`Unknown place "${place}"`);
      const spread = csSpread(w, number);
      const [margin, body] = [spread.querySelector('.cs-margin') ?? fail('The section has no margin'), spread.querySelector('.cs-body') ?? fail('The section has no body')];
      if (!margin.querySelector('.tag') || !margin.querySelector('h2')) fail('The margin does not hold the name line and the heading');
      if (!(margin.compareDocumentPosition(body) & 4)) fail('The margin does not come before the body');
      if (place === '<place>') return;
      if (laysInRow(w, spread) !== (place !== 'above')) fail(`The name line and the heading are not ${place} the body`);
    } },
    { pattern: /^the margin of section (.+) of the Centro de Estudiantes project page stays in view while its body scrolls$/, run: (w, number) => {
      onCentro(w);
      const spread = csSpread(w, number);
      const margin = spread.querySelector('.cs-margin') ?? fail('The section has no margin');
      if (declared(w, margin, 'position') !== 'sticky' || declared(w, margin, 'top') === undefined) fail('The margin is not sticky with a top offset');
      if (declared(w, margin, 'align-self') !== 'start') fail('The margin stretches over the whole body: it would have nothing to slide in');
      if (!laysInRow(w, spread)) fail('The margin is not beside the body');
    } },
    { pattern: /^the body of section 03 of the Centro de Estudiantes project page spans the whole width of the spread$/, run: (w) => {
      onCentro(w);
      const spread = csSpread(w, '03');
      const body = spread.querySelector('.cs-body') ?? fail('The section has no body');
      if (columns(w, spread) !== 1) fail(`The section is in ${columns(w, spread)} columns: its body does not span the spread`);
      for (const property of ['width', 'max-width']) {
        const value = declared(w, body, property);
        if (value !== undefined && value !== '100%' && value !== 'none') fail(`The body's ${property} is ${value}`);
      }
      if (declared(w, spread.querySelector('.cs-margin')!, 'position') === 'sticky') fail('The heading still travels beside the body');
    } },
    { pattern: /^the class frames of course (.+) of the Centro de Estudiantes project page stand under its heading$/, run: (w, course) => {
      onCentro(w);
      const found = nth(coursesOf(w), course, 'course');
      const [title, row] = [found.querySelector('h3')!, framesOf(found)[0]?.closest('ul') ?? fail('The course has no row of frames')];
      if (!(title.compareDocumentPosition(row) & 4) || title.contains(row)) fail('The frames do not come after the course\'s heading');
      if (laysInRow(w, found)) fail('The frames stand beside the heading');
      if (!csSpread(w, '03').querySelector('.cs-body')!.contains(row)) fail('The frames are not in the spread\'s body');
    } },
    { pattern: /^the class frames of the Centro de Estudiantes project page are all the same size$/, run: (w) => {
      onCentro(w);
      const rows = coursesOf(w).map((course) => framesOf(course)[0]?.closest('ul') ?? fail('A course has no row of frames'));
      const across = columns(w, rows[0]);
      for (const row of rows) {
        const tracks = trackWidths(w, row);
        if (columns(w, row) !== across || !new RegExp(`^repeat\\(${across},(minmax\\(0,1fr\\)|1fr)\\)$`).test(tracks)) fail(`The row's tracks are "${tracks}", not ${across} equal ones`);
      }
      const images = classFrames(w).map((item) => item.querySelector('img')!);
      const [first] = images;
      for (const image of images) {
        for (const property of ['aspect-ratio', 'width', 'height', 'object-fit']) {
          if (declared(w, image, property) !== declared(w, first, property)) fail(`A frame declares ${property} ${declared(w, image, property)}, another ${declared(w, first, property)}`);
        }
        for (const node of [image.closest('figure')!, image.closest('li')!]) for (const property of ['width', 'height', 'grid-column', 'grid-row', 'flex']) {
          if (declared(w, node, property) !== undefined) fail(`A frame's box declares ${property}`);
        }
      }
    } }
  ];


  // ---------- The steps of the bdd-pipeline page's own layout, the panel's pipeline run (R61) ----------

  type State = 'rest' | 'hover' | 'focus';
  const parsed = new Map<string, ReturnType<typeof parseStylesheet>>();
  const sheetRules = (w: World) => { if (!parsed.has(w.cssSource)) parsed.set(w.cssSource, parseStylesheet(w.cssSource)); return parsed.get(w.cssSource)!; };
  type Mark = 'human gate' | 'way back';
  const onBdd = (w: World) => { if (idOf(w) !== 'bdd-pipeline') fail('The bdd-pipeline project page is not open'); };
  const bd = (w: World, selector: string) => { onBdd(w); return query(w, selector); };
  const bdAll = (w: World, selector: string) => { onBdd(w); const found = all(w, selector); return found.length ? found : fail(`The page has no ${selector}`); };
  const phasesOf = (w: World) => Array.from(bd(w, 'main .bd-phases').querySelectorAll(':scope > li'));
  const howSteps = (w: World): { gate?: string; lead: Record<Language, string> }[] => data(w).sections.find((item: { steps?: unknown[] }) => item.steps)?.steps ?? fail('The page data has no steps');
  const gateRows = (w: World) => bdAll(w, 'main .bd-passed > li');
  const speedRows = (w: World) => bdAll(w, 'main .bd-lines > li');
  const usageRows = (w: World) => bdAll(w, 'main .bd-runs > li');
  // The family a node is set in, as the cascade gives it: the heaviest rule of `font` or `font-family` that reaches it, or its parent's.
  const monoIn = (w: World, node: Element): boolean => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const holder = at;
      const found = sheetRules(w).filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media)) && (rule.declarations.has('font') || rule.declarations.has('font-family')))
        .flatMap((rule) => rule.selectors.filter((selector) => { try { return !/::?(before|after)\s*$/.test(selector) && holder.matches(selector); } catch { return false; } })
          .map((selector) => ({ rule, weight: weightOf(selector) })));
      found.sort((a, b) => a.weight - b.weight || a.rule.order - b.rule.order);
      const best = found.at(-1);
      if (best) return /JetBrains Mono/.test(w.sheet.resolve(holder, best.rule.declarations.get('font')?.value ?? best.rule.declarations.get('font-family')!.value, w.media));
    }
    return false;
  };
  const colourOf = (w: World, node: Element) => coloursIn(w.sheet.resolve(node, w.sheet.inherited(node, 'color', w.media) ?? '', w.media))[0];
  const familyIs = (w: World, node: Element, family: Light) => { const colour = colourOf(w, node); return !!colour && lightFamily(colour) === family; };
  type Light = ReturnType<typeof lightFamily>;
  const isSilent = (content: string | undefined) => generatedIsSilent(content);

  // What the cascade gives the ::before or ::after of a node at rest, on hover or with the keyboard's focus: the last of the heaviest rules.
  const weightOf = (selector: string) => {
    const flat = selector.replace(/::?(before|after)\s*$/, '').replace(/:(?:is|not)\(([^()]*)\)/g, ' $1');
    return (flat.match(/#[\w-]+/g) ?? []).length * 10000 + (flat.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) ?? []).length * 100
      + (flat.replace(/\[[^\]]*\]|\([^)]*\)/g, '').match(/(^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  };
  type Candidate = { selector: string; rule: ReturnType<typeof parseStylesheet>[number] };
  const pseudoCandidates = (w: World, node: Element, pseudo: 'before' | 'after', state: State): Candidate[] => {
    const ending = new RegExp(`::?${pseudo}\\s*$`);
    const allowed = state === 'hover' ? [':hover'] : state === 'focus' ? [':focus-visible', ':focus'] : [];
    const applies = (selector: string) => {
      if (!ending.test(selector)) return false;
      const base = selector.replace(ending, '');
      if ((base.match(/:(?:hover|focus-visible|focus-within|focus|active)\b/g) ?? []).some((item) => !allowed.includes(item))) return false;
      try { return node.matches(base.replace(/:(?:hover|focus-visible|focus)\b/g, '') || '*'); } catch { return false; }
    };
    return sheetRules(w).filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media)))
      .flatMap((rule) => rule.selectors.filter(applies).map((selector) => ({ selector, rule })));
  };
  const pseudoIn = (w: World, node: Element, pseudo: 'before' | 'after', property: string, state: State = 'rest') => {
    const found = pseudoCandidates(w, node, pseudo, state).filter(({ rule }) => rule.declarations.has(property))
      .map(({ selector, rule }) => ({ declaration: rule.declarations.get(property)!, weight: weightOf(selector), order: rule.order }));
    found.sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
    const value = found.at(-1)?.declaration.value;
    return value === undefined ? undefined : words(w.sheet.resolve(node, value, w.media));
  };
  const pseudoColour = (w: World, node: Element, pseudo: 'before' | 'after', property: string, state: State = 'rest') =>
    coloursIn(pseudoIn(w, node, pseudo, property, state) ?? '').find((colour) => colour[3] > 0);
  // A mark of the run drawn by the stylesheet: content that is there, is drawn and is silent to assistive technology.
  const silentMark = (w: World, node: Element, pseudo: 'before' | 'after', what: string, shows?: string) => {
    const content = pseudoIn(w, node, pseudo, 'content');
    if (content === undefined || content === 'none') fail(`${what} draws no ::${pseudo}`);
    if (shows !== undefined && !content.includes(shows)) fail(`${what} draws ${content}, not "${shows}"`);
    return content;
  };
  const hiddenMark = (w: World, node: Element, pseudo: 'before' | 'after', what: string) => {
    const content = pseudoIn(w, node, pseudo, 'content');
    if (content !== undefined && content !== 'none' && !isSilent(content)) fail(`${what} is read by assistive technology: ${content}`);
  };
  const boxless = (w: World, node: Element, what: string) => {
    for (const property of ['border', 'border-width', 'border-top', 'border-right', 'border-bottom', 'border-left', 'background', 'background-color', 'background-image', 'box-shadow', 'outline']) {
      if (!drawsNothing(declared(w, node, property))) fail(`${what} sits in a box: ${node.tagName.toLowerCase()} declares ${property}: ${declared(w, node, property)}`);
    }
  };

  // The way back is drawn by a dashed green bracket on a pseudo-element of a step or of the list; which one comes from its selector.
  const bracketsIn = (w: World, list: Element) => {
    const found: { node: Element; pseudo: 'before' | 'after'; selector: string }[] = [];
    for (const node of [list, ...Array.from(list.children)]) for (const pseudo of ['before', 'after'] as const) {
      for (const { selector, rule } of pseudoCandidates(w, node, pseudo, 'rest')) {
        const border = ['border', 'border-top', 'border-right', 'border-bottom', 'border-left'].map((property) => rule.declarations.get(property)?.value ?? '').join(' ');
        const painted = coloursIn(w.sheet.resolve(node, border, w.media)).some((colour) => colour[3] > 0 && lightFamily(colour) === 'emerald');
        if (/dashed/.test(border) && painted && (pseudoIn(w, node, pseudo, 'content') ?? 'none') !== 'none') found.push({ node, pseudo, selector });
      }
    }
    return found;
  };
  // The selectors of the rules that style a node and set one of the properties, apart from the pseudo-elements.
  const selectorsStyling = (w: World, node: Element, properties: string[]) => sheetRules(w)
    .filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media)) && properties.some((property) => rule.declarations.has(property)))
    .flatMap((rule) => rule.selectors.filter((selector) => { try { return !/::?(before|after)\s*$/.test(selector) && node.matches(selector); } catch { return false; } }));
  const isAmberGate = (w: World, step: Element) => {
    const border = declared(w, step, 'border') ?? '';
    return /dashed/.test(border) && coloursIn(border).some((colour) => colour[3] > 0 && lightFamily(colour) === 'amber');
  };
  const markedStep = (w: World, mark: Mark) => {
    const steps = phasesOf(w);
    if (mark === 'human gate') return steps.findIndex((step) => isAmberGate(w, step));
    const list = bd(w, 'main .bd-phases');
    return steps.findIndex((step) => bracketsIn(w, list).some((bracket) => bracket.node === step));
  };

  const arrowState = new WeakMap<World, State>();
  const shiftOf = (value: string | undefined) => {
    if (!value || value === 'none') return 0;
    const found = /^(-?[\d.]+)px/.exec(value) ?? /translate(?:X)?\(\s*(-?[\d.]+)px/.exec(value);
    return found ? parseFloat(found[1]) : 0;
  };
  const arrowShift = (w: World, link: Element, state: State) => shiftOf(pseudoIn(w, link, 'after', 'translate', state)) + shiftOf(pseudoIn(w, link, 'after', 'transform', state));
  const usageLink = (w: World, at: string) => nth(usageRows(w), at, 'usage row').querySelector('a') ?? fail(`Usage row ${at} has no link`);

  const bddLayoutSteps: StepDefinition[] = [
    // ---------- The counts under the figures ----------
    { pattern: /^figure (.+) of the bdd-pipeline project page is the number of (.+)$/, run: (w, at, source) => {
      const shown = Number(figureOf(w, at).number);
      const expected = ({
        'projects in its uses list': () => usageRows(w).length,
        "roles of the bdd-pipeline panel's chain": () => Array.from(panelIn(code(w)).document.querySelectorAll('#bdd-pipeline .loop [data-row]')).filter((row) => row.querySelector('code')).length
      } as Record<string, () => number>)[source] ?? fail(`Unknown source "${source}"`);
      if (shown !== expected()) fail(`Figure ${at} is ${shown}, the ${source} are ${expected()}`);
    } },

    // ---------- Grid and ghost ----------
    { pattern: /^the background of the bdd-pipeline project page paints the panel's slate grid of (.+)px squares behind the hero, edge to edge of the screen, fading out under the hero$/, run: (w, square) => {
      onBdd(w);
      const ground = open(w).body;
      const painted = splitList(['background', 'background-image'].map((property) => declared(w, ground, property) ?? '').join(', '));
      const squares = painted.filter((layer) => /gradient/.test(layer) && coloursIn(layer).some((colour) => colour[3] > 0 && isSlate(colour)) && new RegExp(`\\b${square}px\\s+${square}px\\b`).test(layer));
      if (squares.length < 2) fail(`The ground paints ${squares.length} layers of ${square}px slate lines, not the grid's two`);
      if (squares.some((layer) => /no-repeat|repeat-[xy]/.test(layer))) fail('The grid does not repeat to the edges of the screen');
      const fade = painted.findIndex((layer) => /linear-gradient/.test(layer) && /transparent/.test(layer.split(',')[0] + layer.split(',')[1]) && coloursIn(layer).some((colour) => colour[3] === 1));
      if (fade < 0 || fade > painted.indexOf(squares[0])) fail('Nothing fades the grid out under the hero: no ground gradient is painted over it');
      for (const node of [open(w).documentElement, ground]) if (/\d(px|%)/.test(declared(w, node, 'max-width') ?? '')) fail('The ground is held in a column narrower than the screen');
    } },
    { pattern: /^no element of the bdd-pipeline project page draws the grid$/, run: (w) => {
      onBdd(w);
      for (const node of all(w, 'body *')) {
        const layers = ['background', 'background-image'].map((property) => declared(w, node, property) ?? '').join(', ');
        if (/gradient/.test(layers) && /\b\d+px\s+\d+px\b/.test(layers) && coloursIn(layers).some((colour) => colour[3] > 0 && isSlate(colour))) fail(`${node.className || node.tagName} draws the grid`);
      }
    } },
    { pattern: /^the bdd-pipeline project page shows the panel's outlined ghost "(.+)" behind the hero, in (.+) lines$/, run: (w, ghost, lines) => {
      const node = bd(w, 'main .bd-ghost');
      const spoken = Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => words(child.textContent ?? ''));
      same(spoken.join(' / '), ghost, 'The ghost');
      if (node.querySelectorAll('br').length + 1 !== Number(lines)) fail(`The ghost is in ${node.querySelectorAll('br').length + 1} lines, not ${lines}`);
      const [fill, stroke] = [declared(w, node, 'color'), declared(w, node, '-webkit-text-stroke')];
      if (fill === undefined || coloursIn(fill).some((colour) => colour[3] === 1) || !stroke || stroke === 'none') fail(`The ghost is not outlined (fill ${fill}, stroke ${stroke})`);
      if (declared(w, node, 'position') !== 'absolute' || !(Number(declared(w, node, 'z-index') ?? NaN) < 0)) fail('The ghost is not placed behind the hero');
    } },
    { pattern: /^the ghost of the bdd-pipeline project page is hidden from assistive technology$/, run: (w) => {
      const node = bd(w, 'main .bd-ghost');
      if (node.getAttribute('aria-hidden') !== 'true' || inAccessibilityTree(w.sheet, node, w.media)) fail('The ghost is read by screen readers');
    } },

    // ---------- The hero ----------
    { pattern: /^the hero of the bdd-pipeline project page shows the role chain of the bdd-pipeline panel, with no window frame, no border and no header$/, run: (w) => {
      const chain = bd(w, 'main .bd-hero .bd-case');
      const rows = (world: World, scope: string) => Array.from(world.document.querySelectorAll(`${scope} .loop [data-row]`)).map((row) => `${(row as HTMLElement).dataset.row}: ${words(row.textContent ?? '')}`);
      const [got, expected] = [rows(w, 'main .bd-hero .bd-case'), rows(panelIn(code(w)), '#bdd-pipeline')];
      if (!got.length || JSON.stringify(got) !== JSON.stringify(expected)) fail(`The hero's chain is ${JSON.stringify(got)}, not the panel's`);
      if (chain.querySelector('.bar, .addr, .ctl')) fail('The chain has a window header');
      for (const node of [chain, ...Array.from(chain.children).filter((child) => !child.matches('figcaption'))]) boxless(w, node, 'The chain');
    } },
    { pattern: /^the role chain of the bdd-pipeline project page is captioned "(.+)" under it, in small monospace capitals in slate$/, run: (w, caption) => {
      const chain = bd(w, 'main .bd-hero .bd-case');
      const note = chain.querySelector('figcaption') ?? fail('The chain has no caption');
      same(text(note), caption, 'The caption');
      if (!(chain.querySelector('.loop')!.compareDocumentPosition(note) & 4)) fail('The caption is not under the chain');
      if (fontSize(w, note) > 13) fail(`The caption is ${fontSize(w, note)}px, not small`);
      if (!monoIn(w, note)) fail('The caption is not set in JetBrains Mono');
      if (w.sheet.inherited(note, 'text-transform', w.media) !== 'uppercase') fail('The caption is not in capitals');
      const ink = colourOf(w, note);
      if (!ink || !isSlate(ink)) fail(`The caption is in ${w.sheet.inherited(note, 'color', w.media)}, not slate`);
    } },
    { pattern: /^section 02 of the bdd-pipeline project page holds no case$/, run: (w) => {
      onBdd(w);
      if (section(w, '02').querySelector('.loop, figure, .case-frame, .case-body')) fail('Section 02 holds a case');
    } },
    { pattern: /^the hero copy of the bdd-pipeline project page holds, in order, the label, the logo, the title, the pitch and the buttons$/, run: (w) => {
      const copy = bd(w, 'main .bd-hero .bd-copy');
      const roles = Array.from(copy.children).map((node) => (node.matches('.kicker') ? 'label' : node.matches('.bdd-mark') ? 'logo' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch' : node.matches('.actions') ? 'buttons' : node.tagName));
      same(roles.join(', '), 'label, logo, title, pitch, buttons', 'The copy holds');
      for (const node of Array.from(copy.children)) if (declared(w, node, 'order') !== undefined) fail(`${node.className || node.tagName} is moved out of the reading order`);
    } },
    { pattern: /^the role chain of the bdd-pipeline project page sits (under|at the right of|<place>) the copy$/, run: (w, place) => {
      const hero = bd(w, 'main .bd-hero');
      const [copy, chain] = [query(w, 'main .bd-copy'), query(w, 'main .bd-case')];
      if (place !== 'under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      if (!(copy.compareDocumentPosition(chain) & 4) || declared(w, chain, 'order') !== undefined) fail('The chain does not come after the copy');
      if (laysInRow(w, hero) !== (place === 'at the right of')) fail(`The chain is not ${place} the copy`);
    } },

    // ---------- The run's summary ----------
    { pattern: /^the figures of the bdd-pipeline project page are a list under the hero, on one panel with a green rule at its left$/, run: (w) => {
      const list = bd(w, 'main .bd-checks');
      if (list.tagName !== 'UL' || list.children.length !== 4) fail('The figures are not one list of four');
      if (!(bd(w, 'main .bd-hero').compareDocumentPosition(list) & 4)) fail('The figures are not under the hero');
      const rule = declared(w, list, 'border-left') ?? '';
      if (!/(^|\s)3px\b/.test(rule) || !coloursIn(rule).map(hexOf).includes('#059669')) fail(`The panel's rule is "${rule}", not 3px of #059669`);
      const border = declared(w, list, 'border') ?? '';
      if (!/(^|\s)1px\b/.test(border) || !coloursIn(w.sheet.resolve(list, border, w.media)).some(isSlate)) fail(`The panel's border is "${border}", not thin slate`);
    } },
    { pattern: /^the summary of the bdd-pipeline project page is no wider than its text and the screen$/, run: (w) => {
      const list = bd(w, 'main .bd-checks');
      if (!/^(fit-content|max-content)/.test(declared(w, list, 'width') ?? '')) fail(`The summary is ${declared(w, list, 'width') ?? 'as wide as its holder'}, not shrunk to its text`);
      if (declared(w, list, 'max-width') !== '100%') fail(`The summary's max-width is ${declared(w, list, 'max-width')}, not the screen's`);
    } },
    { pattern: /^every figure of the bdd-pipeline project page is one line in monospace: a green check mark, its number in bold and its label$/, run: (w) => {
      for (const item of bdAll(w, 'main .bd-checks > li')) {
        const what = `"${text(item)}"`;
        if (!monoIn(w, item)) fail(`${what} is not set in JetBrains Mono`);
        const [number] = Array.from(item.children);
        if (!number || number.tagName !== 'B' || !text(item).startsWith(text(number)) || text(item) === text(number)) fail(`${what} does not read as a number before its label`);
        if (item.querySelector('br') || /flex|grid/.test(declared(w, item, 'display') ?? '')) fail(`${what} is not one line`);
        if (!familyIs(w, number, 'white')) fail(`The number of ${what} is not white`);
        silentMark(w, item, 'before', `The check of ${what}`, '✓');
        const mark = pseudoColour(w, item, 'before', 'color');
        if (!mark || lightFamily(mark) !== 'emerald') fail(`The check of ${what} is not green`);
      }
    } },
    { pattern: /^the check marks of the bdd-pipeline project page's figures are hidden from assistive technology$/, run: (w) => {
      for (const item of bdAll(w, 'main .bd-checks > li')) { silentMark(w, item, 'before', 'A check mark'); hiddenMark(w, item, 'before', 'A check mark'); }
    } },
    { pattern: /^the figures of the bdd-pipeline project page are in (.+) columns$/, run: (w, count) => {
      const list = bd(w, 'main .bd-checks');
      if (columns(w, list) !== Number(count) || laysInRow(w, list)) fail(`The figures are in ${columns(w, list)} columns, not ${count}`);
    } },
    { pattern: /^no figure of the bdd-pipeline project page sits in a box of its own$/, run: (w) => {
      for (const item of bdAll(w, 'main .bd-checks > li')) for (const node of [item, ...Array.from(item.querySelectorAll('*'))]) boxless(w, node, 'A figure');
    } },
    { pattern: /^the bdd-pipeline project page shows no count of commits, no span of the project's life and no version of a tool$/, run: (w) => {
      onBdd(w);
      const read = `${open(w).title} ${text(main(w))}`;
      for (const { kind, pattern } of AGING_FIGURES) { const found = pattern.exec(read); if (found) fail(`The page shows ${kind}: "${found[0]}"`); }
    } },

    // ---------- The rail ----------
    { pattern: /^the sections of the bdd-pipeline project page and its contact call to action run down a rail at the left of the page, with a node for each section and none for the contact$/, run: (w) => {
      const rail = bd(w, 'main .bd-rail');
      const stops = [...Array.from(rail.querySelectorAll(':scope > section.part')), contact(w)];
      if (stops.length !== data(w).sections.length + 1 || stops.some((stop) => stop.parentElement !== rail)) fail(`The rail holds ${stops.length} stops, not the sections and the contact`);
      const [thin, away] = [lengthOf(pseudoIn(w, rail, 'before', 'width') ?? '', w.media), lengthOf(pseudoIn(w, rail, 'before', 'left') ?? '', w.media)];
      if (pseudoIn(w, rail, 'before', 'position') !== 'absolute' || thin === undefined || thin > 4) fail('The rail is not a thin line drawn beside the sections');
      if (away === undefined || away >= 40 || (lengthDeclared(w, rail, 'padding-left') ?? 0) <= 0) fail('The rail does not run at the left of the page');
      if (pseudoIn(w, contact(w), 'before', 'content') !== undefined) fail('The contact call to action has a node on the rail');
      for (const stop of stops.slice(0, -1)) {
        const what = `The section "${text(stop.querySelector('h2'))}"`;
        silentMark(w, stop, 'before', `${what} has no node on the rail:`);
        const node = { position: pseudoIn(w, stop, 'before', 'position'), radius: pseudoIn(w, stop, 'before', 'border-radius'), ring: pseudoColour(w, stop, 'before', 'border') ?? pseudoColour(w, stop, 'before', 'border-color'), left: pseudoIn(w, stop, 'before', 'left') };
        if (node.position !== 'absolute' || !/50%|99/.test(node.radius ?? '') || !node.ring || lightFamily(node.ring) !== 'emerald' || !/^-/.test(node.left ?? '')) fail(`${what} has no green ring on the rail (${JSON.stringify(node)})`);
      }
    } },
    { pattern: /^every name line of the bdd-pipeline project page is a pill in monospace, as it is written, with a thin light border, above its heading$/, run: (w) => {
      const lines = bdAll(w, 'main .bd-rail > .part > .tag');
      if (lines.length !== data(w).sections.length) fail(`${lines.length} name lines, not one for each section`);
      for (const line of lines) {
        const what = `"${text(line)}"`;
        if (!monoIn(w, line)) fail(`${what} is not set in JetBrains Mono`);
        if ((w.sheet.inherited(line, 'text-transform', w.media) ?? 'none') !== 'none') fail(`${what} is not set as it is written (text-transform: ${w.sheet.inherited(line, 'text-transform', w.media)})`);
        const border = declared(w, line, 'border') ?? '';
        if (!/(^|\s)1px\b/.test(border) || !coloursIn(border).some((colour) => colour[3] > 0 && lightFamily(colour) === 'white')) fail(`${what} has the border "${border}", not a thin light one`);
        if (!(line.compareDocumentPosition(line.parentElement!.querySelector('h2')!) & 4)) fail(`${what} is not above its heading`);
      }
    } },
    { pattern: /^the rail and its nodes of the bdd-pipeline project page are hidden from assistive technology$/, run: (w) => {
      const rail = bd(w, 'main .bd-rail');
      hiddenMark(w, rail, 'before', 'The rail');
      for (const stop of Array.from(rail.querySelectorAll(':scope > section.part'))) hiddenMark(w, stop, 'before', 'A node');
    } },

    // ---------- How it works: the stages of a pipeline ----------
    { pattern: /^every step of section 02 of the bdd-pipeline project page is a stage card with a thin slate border that opens on its number in a green ring and its lead in bold white, its text under them$/, run: (w) => {
      const steps = phasesOf(w);
      if (steps.length !== howSteps(w).length) fail(`${steps.length} stages, not ${howSteps(w).length}`);
      steps.forEach((step, index) => {
        const what = `Stage ${index + 1}`;
        const border = declared(w, step, 'border') ?? '';
        const gate = howSteps(w)[index].gate === 'human';
        if (!/(^|\s)1px\b/.test(border) || (!gate && !coloursIn(border).some(isSlate)) || (gate && !isAmberGate(w, step))) fail(`${what} has the border "${border}", not a thin ${gate ? 'dashed amber' : 'slate'} one`);
        if (!/counter\(/.test(pseudoIn(w, step, 'before', 'content') ?? '')) fail(`${what} does not open on its number`);
        const ring = pseudoColour(w, step, 'before', 'border-color') ?? pseudoColour(w, step, 'before', 'border');
        if (!ring || lightFamily(ring) !== (gate ? 'amber' : 'emerald')) fail(`${what}'s number is not in a ${gate ? 'amber' : 'green'} ring`);
        const lead = step.firstElementChild;
        if (!lead || lead.tagName !== 'B' || !stepWords(step).startsWith(text(lead))) fail(`${what} does not open on its lead in bold`);
        if (!gate && !familyIs(w, lead, 'white')) fail(`${what}'s lead is not white`);
        if (laysInRow(w, step) || stepWords(step) === text(lead)) fail(`${what}'s text is not under its lead`);
      });
    } },
    { pattern: /^the stages of section 02 of the bdd-pipeline project page are (one under the other, each joined to the next by an arrow pointing down|four in a row, each joined to the next by an arrow pointing right|<layout>)$/, run: (w, layout) => {
      const [list, steps] = [bd(w, 'main .bd-phases'), phasesOf(w)];
      const down = layout === 'one under the other, each joined to the next by an arrow pointing down';
      if (!down && layout !== 'four in a row, each joined to the next by an arrow pointing right') fail(`Unknown layout "${layout}"`);
      if (columns(w, list) !== (down ? 1 : 4) || laysInRow(w, list) === down) fail(`The stages are in ${columns(w, list)} columns`);
      steps.forEach((step, index) => {
        const arrow = pseudoIn(w, step, 'after', 'content') ?? 'none';
        const last = index === steps.length - 1;
        if (last ? /[↓→]/.test(arrow) : !arrow.includes(down ? '↓' : '→') || arrow.includes(down ? '→' : '↓')) fail(`Stage ${index + 1} ${last ? 'is followed by' : 'is joined to the next by'} ${arrow}`);
      });
    } },
    { pattern: /^the dashed green bracket under the third and fourth stages of section 02 of the bdd-pipeline project page is (drawn|not drawn|<bracket>)$/, run: (w, bracket) => {
      if (bracket !== 'drawn' && bracket !== 'not drawn') fail(`Unknown state "${bracket}"`);
      const found = bracketsIn(w, bd(w, 'main .bd-phases'));
      if (found.length !== (bracket === 'drawn' ? 1 : 0)) fail(`${found.length} brackets are drawn, the sentence says ${bracket}`);
    } },
    { pattern: /^the arrows and the bracket of section 02 of the bdd-pipeline project page are hidden from assistive technology$/, run: (w) => {
      const list = bd(w, 'main .bd-phases');
      for (const step of phasesOf(w)) hiddenMark(w, step, 'after', 'An arrow');
      for (const { node, pseudo } of bracketsIn(w, list)) hiddenMark(w, node, pseudo, 'The bracket');
    } },
    { pattern: /^step (.+) of section 02 of the bdd-pipeline project page, led by "(.+)", is the way back, with the dashed green bracket running from under it to under the stage before it$/, run: (w, at, lead) => {
      const step = nth(phasesOf(w), at, 'step');
      same(text(step.querySelector('b')), lead, `Step ${at}'s lead`);
      const brackets = bracketsIn(w, bd(w, 'main .bd-phases'));
      if (!brackets.length) fail('No dashed green bracket is drawn');
      const mine = brackets.filter((item) => item.node === step);
      if (!mine.length) fail(`The bracket is drawn by ${brackets.map((item) => item.selector)}, not from the step marked as the way back`);
      if (mine.some((item) => isPositional(item.selector))) fail(`The bracket is drawn by ${mine.map((item) => item.selector)}, from the step's place`);
      const [{ pseudo }] = mine;
      const [left, width] = [pseudoIn(w, step, pseudo, 'left'), pseudoIn(w, step, pseudo, 'width')];
      const back = /^-/.test(left ?? '') || /calc\(\s*-/.test(left ?? '') || /calc\(|vw/.test(width ?? '') || (/%$/.test(width ?? '') && parseFloat(width!) > 100);
      if (pseudoIn(w, step, pseudo, 'position') !== 'absolute' || !back) fail(`The bracket does not run back under the stage before the step (left ${left}, width ${width})`);
    } },
    { pattern: /^step (.+) of section 02 of the bdd-pipeline project page, led by "(.+)", is the human gate, with a dashed amber border, an amber-tinted ground and its number ring and its lead in amber$/, run: (w, at, lead) => {
      const step = nth(phasesOf(w), at, 'step');
      same(text(step.querySelector('b')), lead, `Step ${at}'s lead`);
      if (!isAmberGate(w, step)) fail(`The step's border is "${declared(w, step, 'border')}", not dashed amber`);
      const ground = coloursIn(['background', 'background-color'].map((property) => declared(w, step, property) ?? '').join(' ')).find((colour) => colour[3] > 0);
      if (!ground || lightFamily(ground) !== 'amber') fail('The step has no amber-tinted ground');
      const ring = pseudoColour(w, step, 'before', 'border-color') ?? pseudoColour(w, step, 'before', 'border');
      const number = pseudoColour(w, step, 'before', 'color');
      if (!ring || lightFamily(ring) !== 'amber' || !number || lightFamily(number) !== 'amber') fail('The number ring is not amber');
      if (!familyIs(w, step.querySelector('b')!, 'amber')) fail('The lead is not amber');
    } },
    { pattern: /^no other step of section 02 of the bdd-pipeline project page is marked as the (human gate|way back)$/, run: (w, mark) => {
      const steps = phasesOf(w);
      const marked = markedStep(w, mark as Mark);
      steps.forEach((step, index) => {
        if (index === marked) return;
        if (mark === 'human gate' ? isAmberGate(w, step) : bracketsIn(w, bd(w, 'main .bd-phases')).some((item) => item.node === step)) fail(`Step ${index + 1} is marked as the ${mark}`);
      });
    } },
    { pattern: /^the (human gate|way back) of section 02 of the bdd-pipeline project page is the step its page data marks as the (human gate|way back)$/, run: (w, mark, again) => {
      if (mark !== again) fail('The sentence names two marks');
      const gate = mark === 'human gate' ? 'human' : 'loop';
      const marks = howSteps(w).map((step, index) => (step.gate === gate ? index : -1)).filter((index) => index >= 0);
      if (marks.length !== 1) fail(`The page data marks ${marks.length} steps as the ${mark}`);
      const shown = markedStep(w, mark);
      if (shown !== marks[0]) fail(`The page shows step ${shown + 1} as the ${mark}, its data marks step ${marks[0] + 1}`);
      const step = phasesOf(w)[shown];
      const ring = pseudoCandidates(w, step, 'before', 'rest').filter(({ rule }) => rule.declarations.has('border-color') || rule.declarations.has('color')).map((item) => item.selector);
      const places = (mark === 'human gate' ? [...selectorsStyling(w, step, ['border', 'background', 'background-color', 'color']), ...ring] : bracketsIn(w, bd(w, 'main .bd-phases')).filter((item) => item.node === step).map((item) => item.selector)).filter(isPositional);
      if (places.length) fail(`The ${mark} is styled from the step's place: ${places}`);
    } },

    // ---------- The gates: one panel of passed checks ----------
    { pattern: /^the gates of the bdd-pipeline project page are one panel of passed checks and no grid of cards$/, run: (w) => {
      const suite = bd(w, 'main .bd-suite');
      const rows = gateRows(w);
      const cards = data(w).sections.find((item: { cards?: unknown[] }) => item.cards)?.cards.length;
      if (rows.length !== cards) fail(`${rows.length} rows, not one for each of the ${cards} gates`);
      if (all(w, 'main .cards').length || columns(w, rows[0].parentElement!) !== 1 || laysInRow(w, rows[0].parentElement!)) fail('The gates are laid out as a grid of cards');
      if (drawsNothing(declared(w, suite, 'border'))) fail('The panel has no border of its own');
      for (const row of rows) for (const property of ['border-radius', 'background', 'box-shadow']) if (!drawsNothing(declared(w, row, property)) && !/^0/.test(declared(w, row, property) ?? '')) fail(`A gate is a card of its own: ${property} ${declared(w, row, property)}`);
    } },
    { pattern: /^the head of the bdd-pipeline project page's gates panel shows a green check mark, "(.+)" and, at its right, "(.+)"$/, run: (w, head, count) => {
      const top = bd(w, 'main .bd-suite .bd-suite-head');
      const tally = top.lastElementChild ?? fail('The head has no count');
      const copy = top.cloneNode(true) as Element;
      copy.lastElementChild?.remove();
      same(text(copy), head, 'The head');
      same(text(tally), count, 'The head\'s count');
      silentMark(w, top, 'before', 'The head\'s check', '✓');
      const check = pseudoColour(w, top, 'before', 'background') ?? pseudoColour(w, top, 'before', 'color');
      if (!check || lightFamily(check) !== 'emerald') fail('The head\'s check mark is not green');
      const apart = /space-between/.test(declared(w, top, 'justify-content') ?? '') || declared(w, tally, 'margin-left') === 'auto';
      if (!laysInRow(w, top) || !apart) fail('The count is not at the right of the head');
    } },
    { pattern: /^the count in the head of the bdd-pipeline project page's gates panel is counted from its gates$/, run: (w) => {
      const tally = text(bd(w, 'main .bd-suite .bd-suite-head').lastElementChild);
      const cards = data(w).sections.find((item: { cards?: unknown[] }) => item.cards)?.cards.length;
      if (tally !== passedOf(gateRows(w).length) || gateRows(w).length !== cards) fail(`The head counts "${tally}" over ${gateRows(w).length} rows of ${cards} gates`);
    } },
    { pattern: /^every gate of the bdd-pipeline project page is a row of the panel with a green check mark, its title in white monospace, its line in slate and a "(.+)" mark at its right, with a rule between rows$/, run: (w, mark) => {
      gateRows(w).forEach((row, index) => {
        const what = `Gate ${index + 1}`;
        const [title, line] = [row.querySelector('h3') ?? fail(`${what} has no title`), row.querySelector('p') ?? fail(`${what} has no line`)];
        if (!monoIn(w, title) || !familyIs(w, title, 'white')) fail(`${what}'s title is not white monospace`);
        const ink = colourOf(w, line);
        if (!ink || !isSlate(ink)) fail(`${what}'s line is ${w.sheet.inherited(line, 'color', w.media)}, not slate`);
        silentMark(w, row, 'before', `${what}'s check`, '✓');
        const check = pseudoColour(w, row, 'before', 'color');
        if (!check || lightFamily(check) !== 'emerald') fail(`${what}'s check mark is not green`);
        silentMark(w, row, 'after', `${what}'s mark`, mark);
        if (pseudoIn(w, row, 'after', 'position') !== 'absolute' || pseudoIn(w, row, 'after', 'right') === undefined || pseudoIn(w, row, 'after', 'left') !== undefined) fail(`${what}'s "${mark}" is not at its right`);
        if (drawsNothing(declared(w, row, 'border-top')) === (index > 0)) fail(`${index > 0 ? `No rule runs above ${what}` : `A rule runs above ${what}, the first row`}`);
      });
    } },
    { pattern: /^the check marks and the "(.+)" marks of the bdd-pipeline project page's gates panel are hidden from assistive technology$/, run: (w, mark) => {
      hiddenMark(w, bd(w, 'main .bd-suite .bd-suite-head'), 'before', 'The head\'s check');
      for (const row of gateRows(w)) { silentMark(w, row, 'after', 'A mark', mark); hiddenMark(w, row, 'before', 'A check'); hiddenMark(w, row, 'after', `The "${mark}" mark`); }
    } },
    { pattern: /^the line of every gate row of the bdd-pipeline project page sits (under|beside|<place>) its title$/, run: (w, place) => {
      if (place !== 'under' && place !== 'beside') fail(`Unknown place "${place}"`);
      for (const row of gateRows(w)) {
        if (!(row.querySelector('h3')!.compareDocumentPosition(row.querySelector('p')!) & 4)) fail('A line does not come after its title');
        if (laysInRow(w, row) !== (place === 'beside')) fail(`A line sits ${place === 'beside' ? 'under' : 'beside'} its title`);
      }
    } },

    // ---------- Speed: a terminal ----------
    { pattern: /^the speed rows of the bdd-pipeline project page are in a terminal under the shared dark window header titled "(.+)"$/, run: (w, window) => {
      const term = bd(w, 'main .bd-term');
      const bar = term.querySelector(':scope > .bar') ?? fail('The terminal has no window header');
      const heading = bar.cloneNode(true) as Element;
      heading.querySelectorAll('.ctl').forEach((controls) => controls.remove());
      same(text(heading), window, 'The terminal\'s title');
      const controls = bar.querySelector('.ctl') ?? fail('The header has no controls');
      if (controls.getAttribute('aria-hidden') !== 'true') fail('The header\'s controls are read by screen readers');
      if (term.firstElementChild !== bar || !(bar.compareDocumentPosition(speedRows(w)[0]) & 4)) fail('The header is not above the rows');
      if (speedRows(w).length !== SPEED_ROWS || !speedRows(w).every((row) => term.contains(row))) fail(`The terminal does not hold the ${SPEED_ROWS} rows`);
      h.sharedHeader(w, bar, 'terminal');
    } },
    { pattern: /^every speed tag of the bdd-pipeline project page, the first included, is a command in green monospace after a grey "(.+)", with its line under it$/, run: (w, prompt) => {
      speedRows(w).forEach((row, index) => {
        const what = `Speed tag ${index + 1}`;
        const [tag, line] = [row.querySelector('code') ?? fail(`${what} is no command`), row.querySelector('p') ?? fail(`${what} has no line`)];
        if (!monoIn(w, tag) || !familyIs(w, tag, 'emerald')) fail(`${what} is not green monospace`);
        silentMark(w, tag, 'before', `${what}'s prompt`, prompt);
        const grey = pseudoColour(w, tag, 'before', 'color');
        if (!grey || !isSlate(grey)) fail(`${what}'s "${prompt}" is not grey`);
        if (!(tag.compareDocumentPosition(line) & 4) || (declared(w, tag, 'display') !== 'block' && laysInRow(w, row))) fail(`${what}'s line is not under it`);
      });
    } },
    { pattern: /^the terminal of the bdd-pipeline project page ends, after the last row, on a prompt: a grey "(.+)" and a green block cursor that blinks, across all its columns$/, run: (w, prompt) => {
      const lines = bd(w, 'main .bd-lines');
      silentMark(w, lines, 'after', 'The terminal\'s prompt', prompt);
      const grey = pseudoColour(w, lines, 'after', 'color');
      if (!grey || !isSlate(grey)) fail(`The prompt is not grey`);
      const block = coloursIn(pseudoIn(w, lines, 'after', 'background') ?? '').find((colour) => colour[3] > 0);
      if (!block || lightFamily(block) !== 'emerald' || !/\b\d+px\s+\d+px\b/.test(pseudoIn(w, lines, 'after', 'background') ?? '')) fail('The prompt has no green block cursor');
      const animation = pseudoIn(w, lines, 'after', 'animation') ?? 'none';
      if (!/infinite/.test(animation) || !new RegExp(`@keyframes\\s+${animation.split(/\s+/)[0]}\\b`).test(w.cssSource)) fail(`The cursor does not blink (animation: ${animation})`);
      if (columns(w, lines) > 1 && !/^1\s*\/\s*-1$/.test(pseudoIn(w, lines, 'after', 'grid-column') ?? '')) fail('The prompt does not run across the columns');
    } },
    { pattern: /^the "(.+)" marks and the cursor of the bdd-pipeline project page's terminal are hidden from assistive technology$/, run: (w, prompt) => {
      for (const row of speedRows(w)) { silentMark(w, row.querySelector('code')!, 'before', 'A prompt', prompt); hiddenMark(w, row.querySelector('code')!, 'before', `A "${prompt}"`); }
      silentMark(w, bd(w, 'main .bd-lines'), 'after', 'The cursor');
      hiddenMark(w, bd(w, 'main .bd-lines'), 'after', 'The cursor');
    } },
    { pattern: /^the cursor of the bdd-pipeline project page's terminal (blinks|stays still|<cursor>)$/, run: (w, cursor) => {
      const animation = pseudoIn(w, bd(w, 'main .bd-lines'), 'after', 'animation') ?? pseudoIn(w, bd(w, 'main .bd-lines'), 'after', 'animation-name') ?? 'none';
      const blinking = /infinite/.test(animation) && !/^none\b/.test(animation);
      if (cursor !== 'blinks' && cursor !== 'stays still') fail(`Unknown behaviour "${cursor}"`);
      if (blinking !== (cursor === 'blinks')) fail(`The cursor ${blinking ? 'blinks' : 'stays still'} (animation: ${animation}), not ${cursor}`);
    } },
    { pattern: /^the speed rows of the bdd-pipeline project page are in (.+) columns$/, run: (w, count) => {
      if (columns(w, bd(w, 'main .bd-lines')) !== Number(count)) fail(`The speed rows are in ${columns(w, bd(w, 'main .bd-lines'))} columns, not ${count}`);
    } },

    // ---------- Where it is used: lit links, with no count ----------
    { pattern: /^the bdd-pipeline project page lists (.+) projects where it is used$/, run: (w, total) => {
      const uses = data(w).sections.find((item: { uses?: unknown[] }) => item.uses)?.uses.length;
      if (usageRows(w).length !== Number(total) || uses !== Number(total)) fail(`${usageRows(w).length} projects are listed (${uses} in the data), not ${total}`);
    } },
    { pattern: /^usage row (.+) of the bdd-pipeline project page links "(.+)" and "(.+)" to (\S+)$/, run: (w, at, name, note, address) => {
      const row = nth(usageRows(w), at, 'usage row');
      const links = Array.from(row.querySelectorAll('a'));
      if (links.length !== 1) fail(`Usage row ${at} has ${links.length} links`);
      const [first, second] = Array.from(links[0].children);
      same(text(first), name, `Usage row ${at}'s name`);
      same(text(second), note, `Usage row ${at}'s note`);
      same(links[0].getAttribute('href') ?? '', address, `Usage row ${at} leads to`);
    } },
    { pattern: /^section 05 of the bdd-pipeline project page shows no count, no bar and no total$/, run: (w) => {
      const part = section(w, '05');
      if (part.querySelector('.track, progress, meter, [class*="bar"], [class*="count"], [class*="total"]')) fail('The section draws a bar or a count');
      const figures = Array.from(part.querySelectorAll('*')).filter((node) => /\d/.test(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent).join('')));
      if (figures.length) fail(`The section shows a figure: "${text(figures[0])}"`);
    } },
    { pattern: /^the page data of the bdd-pipeline project page in src\/core holds no count of scenarios$/, run: (w) => {
      refuseCountKeys(data(w), 'page');
      for (const use of data(w).sections.find((item: { uses?: unknown[] }) => item.uses)?.uses ?? []) if (Object.keys(use).sort().join() !== 'href,name,note') fail(`A use holds ${Object.keys(use)}, not its name, note and link`);
    } },
    { pattern: /^every usage row of the bdd-pipeline project page is one link with a green light at its left and an arrow "(.+)" at its right$/, run: (w, arrow) => {
      usageRows(w).forEach((row, index) => {
        const what = `Usage row ${index + 1}`;
        const link = row.querySelector('a') ?? fail(`${what} has no link`);
        if (row.children.length !== 1 || text(row) !== text(link)) fail(`${what} is not one link`);
        silentMark(w, link, 'before', `${what}'s light`);
        const light = pseudoColour(w, link, 'before', 'background') ?? pseudoColour(w, link, 'before', 'background-color');
        if (!light || lightFamily(light) !== 'emerald' || pseudoIn(w, link, 'before', 'position') !== 'absolute' || pseudoIn(w, link, 'before', 'left') === undefined) fail(`${what} has no green light at its left`);
        silentMark(w, link, 'after', `${what}'s arrow`, arrow);
        if (pseudoIn(w, link, 'after', 'position') !== 'absolute' || pseudoIn(w, link, 'after', 'right') === undefined) fail(`${what}'s arrow is not at its right`);
      });
    } },
    { pattern: /^the green lights and the arrows of the bdd-pipeline project page's usage rows are hidden from assistive technology$/, run: (w) => {
      for (const row of usageRows(w)) for (const pseudo of ['before', 'after'] as const) hiddenMark(w, row.querySelector('a')!, pseudo, 'A mark of a usage row');
    } },
    { pattern: /^the usage rows of the bdd-pipeline project page are in (.+) columns$/, run: (w, count) => {
      if (columns(w, bd(w, 'main .bd-runs')) !== Number(count)) fail(`The usage rows are in ${columns(w, bd(w, 'main .bd-runs'))} columns, not ${count}`);
    } },
    { pattern: /^every usage row of the bdd-pipeline project page is at least (.+) pixels high$/, run: (w, height) => {
      for (const row of usageRows(w)) if (heightOf(w, row.querySelector('a')!) < Number(height)) fail(`A usage row is ${Math.round(heightOf(w, row.querySelector('a')!))}px tall, under ${height}px`);
    } },
    { pattern: /^the arrow of usage row (.+) of the bdd-pipeline project page is slate$/, run: (w, at) => {
      const arrow = pseudoColour(w, usageLink(w, at), 'after', 'color');
      if (!arrow || !isSlate(arrow)) fail(`The arrow is ${pseudoIn(w, usageLink(w, at), 'after', 'color')}, not slate`);
      arrowState.set(w, 'rest');
    } },
    { pattern: /^I (hover over|focus with the keyboard|<action>) usage row (.+) of the bdd-pipeline project page$/, run: (w, action, at) => {
      if (action !== 'hover over' && action !== 'focus with the keyboard') fail(`Unknown action "${action}"`);
      const link = usageLink(w, at);
      if (action === 'focus with the keyboard') (link as HTMLElement).focus();
      arrowState.set(w, action === 'hover over' ? 'hover' : 'focus');
    } },
    { pattern: /^the arrow of usage row (.+) of the bdd-pipeline project page is green and (.+)px to the right of where it was$/, run: (w, at, shift) => {
      const state = arrowState.get(w) ?? fail('No usage row was hovered or focused');
      const link = usageLink(w, at);
      const arrow = pseudoColour(w, link, 'after', 'color', state);
      if (!arrow || lightFamily(arrow) !== 'emerald') fail(`The arrow is ${pseudoIn(w, link, 'after', 'color', state)} ${state === 'hover' ? 'on hover' : 'with the keyboard\'s focus'}, not green`);
      const moved = arrowShift(w, link, state) - arrowShift(w, link, 'rest');
      if (moved !== Number(shift)) fail(`The arrow moves ${moved}px ${state === 'hover' ? 'on hover' : 'with the keyboard\'s focus'}, not ${shift}px`);
    } }
  ];

  const steps = [
    ...projectForms,
    ...SUBJECTS.flatMap((page) => [...entrances(page).map((step) => named(page, step)), ...shared(page).map((step) => onItsPage(page, step))]),
    ...pipeline, ...bddLayoutSteps, ...germinator, ...tareasHogar, ...turneroSteps, ...reibotSteps, ...courseSteps, ...cinemaSteps, ...pyzzaSteps, ...germinatorLayoutSteps, ...tapAndChipSteps, ...botSteps, ...centroSteps, ...centroLayoutSteps, ...figureLineSteps, ...roundSteps, ...menuSteps, ...varietySteps
  ];
  return { steps, printedPage };
}
