// The steps of the project page (R48): `bdd-pipeline/index.html`, a second document of the site that opens against the same storage as the
// portfolio. The page is read through its DOM and the stylesheets it links, never through the code that renders it; its texts are
// the ones of `src/core/pages.mjs`, the spec's data, and its case is compared with the panel's.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { JSDOM } from 'jsdom';
import { PROFILE, panel } from '../../src/core/panels.mjs';
import { PAGES, projectPage, pageStrings } from '../../src/core/pages.mjs';
import { BUILD, PUBLIC_LINKS, STORAGE_KEYS, hasForbiddenText, hasPhoneNumber } from '../../src/core/rules.mjs';
import { LARGEST_USE, SPEED_ROWS, barPercent, coloursIn, columnsOf, githubAddresses, isDarkInk, isFocusRing, isLightGround, isPublicAddress, lengthOf, namesEndpoint, splitSpaces, TOUCH_TARGET } from '../oracle';
import { mediaMatches, parseStylesheet } from './css';
import { animates, inAccessibilityTree, reachableByTab, shownElement } from './pieces';
import { PAGE_ADDRESS, createWorld, type PortfolioWorld } from './world';
import type * as Index from './index';

type World = PortfolioWorld;
type Language = 'es' | 'en';
type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };

/** The helpers of the portfolio's steps this file builds on (handed over by index.ts, which owns them). */
export type Helpers = Pick<typeof Index, 'query' | 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'sidesOf' | 'laysInRow' | 'ancestorsUntil' | 'readText'
  | 'languageCode' | 'inBothLanguages' | 'textsReachContrast' | 'chapterColour' | 'logoSize' | 'hexes' | 'inkOf' | 'backdropsOf' | 'print' | 'activate' | 'record'>;

const SHARES = { half: 0.5, 'a tenth': 0.1 } as Record<string, number>;

export function projectSteps(h: Helpers): { steps: StepDefinition[]; printedPage: (w: World) => void } {
  const { query, words, fail, declared, lengthDeclared, laysInRow, readText, languageCode } = h;
  const data = () => projectPage('bdd-pipeline') ?? fail('The page data has no bdd-pipeline page');
  const code = (w: World): Language => (w.document.documentElement.lang === 'en' ? 'en' : 'es');
  const open = (w: World) => (w.kind === 'page' ? w.document : fail('The bdd-pipeline project page is not open'));
  const main = (w: World) => query(w, 'main');
  const all = (w: World, selector: string) => Array.from(open(w).querySelectorAll(selector));
  const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
  const same = (actual: string, expected: string, what: string) => { if (actual !== expected) fail(`${what} reads "${actual}", not "${expected}"`); };
  const position = (value: string) => Number(value) - 1;
  // The author's name, or one of its words, exactly as written: a scenario cannot look for a name that is no one's.
  const knowsName = (name: string) => { if (name !== PROFILE.name && !PROFILE.name.split(' ').includes(name)) fail(`"${name}" is not the author's name`); };
  const PLACES = ['under the steps of section 02', 'beside the steps of section 02 and stays in view while they scroll'];

  // ---------- Where things are on the page ----------

  const header = (w: World) => (main(w).firstElementChild?.matches('section') ? main(w).firstElementChild! : fail('The page opens with no header section'));
  const sections = (w: World) => Array.from(main(w).children).filter((node) => node.matches('section'));
  // A numbered section is found by the number its name line starts with.
  const section = (w: World, number: string) =>
    sections(w).find((node) => words(node.querySelector('.num')?.textContent ?? '').startsWith(`${number} ·`)) ?? fail(`The page has no section ${number}`);
  // What a section says beside its heading: the paragraphs that are neither its name line nor part of a list or the figure.
  const paragraph = (node: Element) => {
    const found = Array.from(node.querySelectorAll('p')).filter((item) => !item.classList.contains('num') && !item.closest('li, figure, .actions'));
    return found.length === 1 ? found[0] : fail(`Section "${text(node.querySelector('h2'))}" has ${found.length} paragraphs of its own`);
  };
  const stepsOf = (w: World) => Array.from(section(w, '02').querySelectorAll('ol > li')).filter((item) => !item.closest('figure'));
  const frame = (w: World) => query(w, 'main figure');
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
  const allowedTexts = (language: Language) => {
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
    walk(data());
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

  // ---------- What a visitor gets when the page is open: a link, followed in the same tab ----------

  const leadsToOtherPage = (address: string, base: string) => {
    const url = new URL(address, base);
    if (url.origin !== new URL(PAGE_ADDRESS).origin) return false;
    const [first] = url.pathname.split('/').filter(Boolean);
    return !!first && !/\./.test(first) && first !== 'assets' && first !== 'src' && first !== 'bdd-pipeline';
  };
  const unknownPageIds = () => PAGES.map((page: { id: string }) => page.id).filter((id: string) => id !== 'bdd-pipeline');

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

  const steps: StepDefinition[] = [
    // ---------- Opening ----------

    { pattern: /^I open the bdd-pipeline project page$/, run: (w) => w.openPage() },
    { pattern: /^I open the bdd-pipeline project page with no stored language$/, run: (w) => { w.storage.delete(STORAGE_KEYS.language); w.openPage(); } },
    { pattern: /^I open the bdd-pipeline project page in (.+)$/, run: (w, name) => { w.storage.set(STORAGE_KEYS.language, languageCode(name)); w.openPage(); } },
    { pattern: /^I open the portfolio keeping what is stored$/, run: (w) => w.open() },
    { pattern: /^I print the bdd-pipeline project page$/, run: (w) => { open(w); h.print(w); } },
    { pattern: /^I activate the back link of the bdd-pipeline project page$/, run: (w) => h.activate(w, query(w, '.topbar a')) },
    { pattern: /^I activate the bdd-pipeline panel's detail link$/, run: (w) => h.activate(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]')) },
    { pattern: /^the bdd-pipeline project page is open in the same tab$/, run: (w) => {
      if (w.kind !== 'page' || w.dom.window.location.href !== PAGE_ADDRESS) fail(`This tab is at ${w.dom.window.location.href}`);
    } },
    { pattern: /^the bdd-pipeline project page is in (.+)$/, run: (w, name) => {
      const expected = languageCode(name);
      if (code(w) !== expected || open(w).documentElement.lang !== expected) fail(`The page's lang is "${open(w).documentElement.lang}"`);
      same(text(query(w, '.topbar a')), data().back.label[expected], 'The back link');
      same(text(query(w, '.pitch')), data().pitch[expected], 'The pitch');
    } },

    // ---------- The document: title, description, favicon, nothing from outside, fonts ----------

    { pattern: /^dist\/ ships no project page other than bdd-pipeline\/$/, run: () => {
      if (unknownPageIds().length) fail(`The data has pages for ${unknownPageIds()}`);
      const found: string[] = [];
      const walk = (directory: string) => {
        for (const entry of readdirSync(directory)) {
          const path = join(directory, entry);
          if (statSync(path).isDirectory()) { if (entry !== 'assets' && entry !== 'src') walk(path); } else if (entry === 'index.html') found.push(normalize(path).replace(`${BUILD.outputDir}/`, ''));
        }
      };
      walk(BUILD.outputDir);
      if (JSON.stringify(found.sort()) !== JSON.stringify(['bdd-pipeline/index.html', 'index.html'])) fail(`dist/ ships the pages ${found}`);
    } },
    { pattern: /^no link of the (portfolio|bdd-pipeline project page) leads to a project page other than bdd-pipeline\/$/, run: (w, where) => {
      if ((where === 'portfolio') !== (w.kind === 'portfolio')) fail(`The ${where} is not open`);
      for (const link of Array.from(w.document.querySelectorAll('a[href]'))) {
        if (leadsToOtherPage(link.getAttribute('href')!, w.dom.window.location.href)) fail(`A link leads to ${link.getAttribute('href')}`);
      }
    } },
    { pattern: /^every text of the bdd-pipeline project page is the (.+) text of its page data in src\/core$/, run: (w, name) => {
      const language = languageCode(name);
      const other: Language = language === 'es' ? 'en' : 'es';
      if (code(w) !== language) fail(`The page is in ${code(w)}`);
      const document = open(w);
      const allowed = [...allowedTexts(language)];
      const counts = new Set(data().sections.find((item: { id: string }) => item.id === 'used').uses.map((use: { count: number }) => String(use.count)));
      // Every text node on the page, but the case's own: that comes from the panel and has its steps.
      const walker = document.createTreeWalker(document.body, 4);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const holder = node.parentElement!;
        const spoken = words(node.textContent ?? '');
        if (!spoken || holder.closest('script, style, .loop, .narration, .sr-only')) continue;
        if (!allowed.some((item) => item.includes(spoken)) && !counts.has(spoken)) fail(`"${spoken}" is no text of the page data`);
      }
      const read = [document.title, words(document.body.textContent ?? ''), ...Array.from(document.querySelectorAll('[content], [alt], [aria-label], [title]'))
        .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))].join('\n');
      for (const [pair, wanted] of (pageStrings(data()) as Record<Language, string>[]).map((item) => [item, words(item[language].replaceAll('`', ''))] as const)) {
        if (!read.includes(wanted)) fail(`The page does not show "${wanted}"`);
        const left = words(pair[other].replaceAll('`', ''));
        if (left !== wanted && left.length >= 8 && read.includes(left) && !allowed.some((item) => item.includes(left))) fail(`Untranslated: "${left}"`);
      }
    } },
    { pattern: /^the bdd-pipeline project page loads nothing from outside the site$/, run: (w) => {
      if (BUILD.backend || BUILD.runtimeFetch || BUILD.thirdPartyScripts || BUILD.analytics || BUILD.externalFonts) fail('Runtime dependency');
      const outside = (address: string) => /^(https?:)?\/\//.test(address);
      for (const node of all(w, '[src], link[href], form[action]')) {
        const address = node.getAttribute('src') ?? node.getAttribute('href') ?? node.getAttribute('action') ?? '';
        if (outside(address)) fail(`The page loads ${address}`);
      }
      const scripts = all(w, 'script');
      if (!scripts.length || scripts.some((script) => !script.getAttribute('src'))) fail('The page has no script of its own, or one written inline');
      const entry = normalize(join('bdd-pipeline', scripts[0].getAttribute('src')!.replace(/\?.*$/, '')));
      for (const [name, source] of [['the entry script', readFileSync(entry, 'utf8')], ['its stylesheets', w.cssSource]] as const) {
        if (/(?:https?:)?\/\/[\w.-]+\.[a-z]{2,}/i.test(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''))) fail(`${name} names an address outside the site`);
        if (/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b/.test(source)) fail(`${name} asks the network for something`);
      }
    } },
    { pattern: /^the bdd-pipeline project page uses Space Grotesk, Inter and JetBrains Mono served from assets\/fonts$/, run: (w) => {
      const files = all(w, 'link[rel="stylesheet"][href]').map((link) => normalize(join('bdd-pipeline', link.getAttribute('href')!.replace(/\?.*$/, ''))));
      const faces = files.flatMap((file) => Array.from(readFileSync(file, 'utf8').matchAll(/@font-face\s*\{[^}]*font-family:\s*"([^"]+)"[^}]*url\("([^"]+)"\)/g))
        .map((face) => ({ family: face[1], file: normalize(join(dirname(file), face[2])) })));
      for (const family of ['Space Grotesk', 'Inter', 'JetBrains Mono']) {
        const own = faces.filter((face) => face.family === family);
        if (!own.length) fail(`${family} is not declared by the page's stylesheets`);
        for (const face of own) if (!face.file.startsWith('assets/fonts/') || !existsSync(face.file)) fail(`${family} is served from ${face.file}`);
      }
      const body = open(w).body;
      for (const [node, family] of [[body, 'Inter'], [query(w, 'h1'), 'Space Grotesk'], [query(w, 'main code'), 'JetBrains Mono']] as const) {
        const used = words(w.sheet.resolve(node, familyOf(w, node), w.media));
        if (!used.includes(family)) fail(`${node.tagName.toLowerCase()} is set in ${used || 'no declared font'}, not ${family}`);
      }
    } },
    { pattern: /^the bdd-pipeline project page has a single main landmark$/, run: (w) => {
      if (all(w, 'main, [role="main"]').length !== 1) fail(`${all(w, 'main, [role="main"]').length} main landmarks`);
    } },
    { pattern: /^the bdd-pipeline project page scrolls with no panel snapping$/, run: (w) => {
      for (const node of [open(w).documentElement, ...all(w, '*')]) {
        const type = w.sheet.value(node, 'scroll-snap-type', w.media);
        if (type !== undefined && !/^none\b/.test(type.trim())) fail(`${node.tagName.toLowerCase()}${node.className ? `.${node.className}` : ''} snaps (${type})`);
        const align = w.sheet.value(node, 'scroll-snap-align', w.media);
        if (align !== undefined && align.trim() !== 'none') fail(`${node.tagName.toLowerCase()}${node.className ? `.${node.className}` : ''} is a snap point (${align})`);
      }
    } },
    { pattern: /^the bdd-pipeline project page's ground is the slate #020617 with a #1e293b glow$/, run: (w) => {
      const names = h.hexes(coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, open(w).body, property) ?? '').join(' ')));
      for (const colour of ['#020617', '#1e293b']) if (!names.includes(colour)) fail(`The page's ground names ${JSON.stringify(names)}, not ${colour}`);
    } },
    { pattern: /^the accent of the bdd-pipeline project page is the emerald #34d399$/, run: (w) => {
      const title = query(w, 'h1 em');
      const colour = w.sheet.inherited(title, 'color', w.media);
      if (!h.hexes(coloursIn(colour === undefined ? '' : w.sheet.resolve(title, colour, w.media))).includes('#34d399')) fail(`The accent word is ${colour}`);
      for (const node of [query(w, '.figures dt'), query(w, '.num')]) {
        const found = w.sheet.inherited(node, 'color', w.media);
        if (!h.hexes(coloursIn(found === undefined ? '' : w.sheet.resolve(node, found, w.media))).includes('#34d399')) fail(`${node.className || node.tagName} is not in the accent: ${found}`);
      }
    } },
    { pattern: /^the bdd-pipeline project page is titled "(.+)"$/, run: (w, title) => same(open(w).title, title, 'The title') },
    { pattern: /^the bdd-pipeline project page has the description "(.+)"$/, run: (w, description) => {
      same(query(w, 'meta[name="description"]').getAttribute('content') ?? '', description, 'The description');
      if (description !== data().description[code(w)]) fail('The description is not the page data');
    } },
    { pattern: /^the bdd-pipeline project page has the site's favicon$/, run: (w) => {
      const own = normalize(join('bdd-pipeline', query(w, 'link[rel="icon"]').getAttribute('href') ?? ''));
      const site = normalize(readFileSync('index.html', 'utf8').match(/<link rel="icon" href="\.\/([^"]+)"/)?.[1] ?? '');
      if (own !== site || !existsSync(own)) fail(`The favicon is ${own}, the site's is ${site}`);
    } },

    // ---------- Top bar and header ----------

    { pattern: /^the top bar of the bdd-pipeline project page stays in view at the top while the page scrolls$/, run: (w) => {
      const bar = query(w, '.topbar');
      if (main(w).contains(bar)) fail('The top bar is inside the scrolling content');
      if (!['sticky', 'fixed'].includes(declared(w, bar, 'position') ?? '')) fail(`The top bar is ${declared(w, bar, 'position') ?? 'in the flow'}`);
      if (lengthDeclared(w, bar, 'top') !== 0) fail(`The top bar sits ${declared(w, bar, 'top')} from the top`);
    } },
    { pattern: /^the top bar of the bdd-pipeline project page holds, in order, the back link and the language toggle$/, run: (w) => {
      const [back, toggle, ...rest] = Array.from(query(w, '.topbar').children);
      if (!back?.matches('a[href]') || !toggle?.matches('button[data-role="language-toggle"]') || rest.length) fail('The top bar is not the back link and the language toggle');
    } },
    { pattern: /^the back link of the bdd-pipeline project page reads "(.+)" and leads to \.\.\/#bdd-pipeline$/, run: (w, back) => {
      const link = query(w, '.topbar a');
      same(text(link), back, 'The back link');
      same(link.getAttribute('href') ?? '', '../#bdd-pipeline', 'The back link leads to');
    } },
    { pattern: /^the label of the bdd-pipeline project page reads "(.+)"$/, run: (w, label) => same(text(query(w, '.kicker')), label, 'The label') },
    { pattern: /^"Software" in the label of the bdd-pipeline project page has the colour of the Software chapter$/, run: (w) => {
      const mark = query(w, '.kicker .chapter');
      same(text(mark), 'Software', 'The chapter mark');
      if (mark.getAttribute('data-chapter') !== 'software') fail(`The mark is of the chapter ${mark.getAttribute('data-chapter')}`);
      const home = panelIn(code(w));
      const panelMark = home.document.querySelector('#bdd-pipeline .chapter') ?? fail('The panel marks no chapter');
      if (h.chapterColour(w, mark) !== h.chapterColour(home, panelMark)) fail(`The page's Software is ${h.chapterColour(w, mark)}, the panel's ${h.chapterColour(home, panelMark)}`);
    } },
    { pattern: /^the title of the bdd-pipeline project page is a first-level heading reading "bdd-pipeline" with "pipeline" in the accent$/, run: (w) => {
      const headings = all(w, 'h1');
      if (headings.length !== 1) fail(`${headings.length} first-level headings`);
      same(text(headings[0]), 'bdd-pipeline', 'The title');
      const accent = Array.from(headings[0].querySelectorAll('em, span, strong')).find((node) => text(node) === 'pipeline') ?? fail('"pipeline" is not set apart in the title');
      if (headings[0].textContent?.replace(/\s+/g, '') !== 'bdd-pipeline' || !accent) fail('The title is not "bdd-" and "pipeline"');
    } },
    { pattern: /^the pitch of the bdd-pipeline project page reads "(.+)"$/, run: (w, pitch) => same(text(query(w, '.pitch')), pitch, 'The pitch') },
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
    { pattern: /^the header button "(.+)" jumps to #contacto of the bdd-pipeline project page$/, run: (w, label) => {
      const button = Array.from(header(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No header button "${label}"`);
      same(button.getAttribute('href') ?? '', '#contacto', `The button "${label}" leads to`);
      if (button.hasAttribute('target') || !open(w).getElementById('contacto')) fail('The jump does not land on the contact call to action in this tab');
    } },
    { pattern: /^figure (.+) of the bdd-pipeline project page reads "(.+)" with "(.+)"$/, run: (w, at, number, line) => {
      const figure = nth(Array.from(header(w).querySelectorAll('.figures > *')), at, 'figure');
      same(text(figure.querySelector('dt')), number, `Figure ${at}`);
      same(text(figure.querySelector('dd')), line, `Figure ${at}'s line`);
    } },
    { pattern: /^the first figure of the bdd-pipeline project page is the sum of the counts of its usage rows$/, run: (w) => {
      const shown = Number(text(header(w).querySelector('.figures > * dt')).replace(/[.,]/g, ''));
      const counts = listOf(w, '05').map((row) => Number(Array.from(row.querySelectorAll('*')).filter((node) => !node.children.length).map(text).find((item) => /^\d+$/.test(item))));
      if (counts.length !== 5 || counts.some(Number.isNaN)) fail(`The usage rows show the counts ${counts}`);
      const sum = counts.reduce((total, count) => total + count, 0);
      if (shown !== sum) fail(`The first figure is ${shown}, the counts add up to ${sum}`);
    } },
    { pattern: /^the figures of the bdd-pipeline project page sit (two by two|four in a row|<layout>)$/, run: (w, layout) => {
      const count = columns(w, query(w, '.figures'));
      if (layout !== 'two by two' && layout !== 'four in a row') fail(`Unknown layout "${layout}"`);
      const expected = layout === 'two by two' ? 2 : 4;
      if (count !== expected) fail(`The figures are in ${count} columns, not ${expected}`);
    } },

    // ---------- Sections ----------

    { pattern: /^the number and name lines of the bdd-pipeline project page's sections read, in order, "(.+)"$/, run: (w, lines) => {
      same(all(w, 'main .num').map(text).join(', '), lines, 'The name lines');
      if (sections(w).filter((node) => node.querySelector('.num')).length !== 6) fail('The name lines do not belong to six sections');
    } },
    { pattern: /^the contact call to action closes the bdd-pipeline project page, with no number and name line$/, run: (w) => {
      const last = main(w).lastElementChild;
      if (last?.id !== 'contacto' || last.querySelector('.num')) fail('The page does not end on the call to action with no name line');
      if (all(w, 'main .num').some((node) => last.contains(node))) fail('The call to action has a number');
    } },
    { pattern: /^the heading of section (.+) of the bdd-pipeline project page reads "(.+)"$/, run: (w, number, heading) => same(text(section(w, number).querySelector('h2')), heading, `Section ${number}'s heading`) },
    { pattern: /^the (body|lead) of section (.+) of the bdd-pipeline project page reads "(.+)"$/, run: (w, kind, number, body) => same(text(paragraph(section(w, number))), body, `The ${kind} of section ${number}`) },
    { pattern: /^step (.+) of section 02 of the bdd-pipeline project page reads "(.+)", with "(.+)" in bold$/, run: (w, at, step, lead) => {
      const item = nth(stepsOf(w), at, 'step');
      same(text(item), step, `Step ${at}`);
      const bold = item.firstElementChild;
      if (!bold || text(bold) !== lead) fail(`Step ${at} does not open with "${lead}" set apart`);
      if (!['B', 'STRONG'].includes(bold.tagName) && Number(declared(w, bold, 'font-weight') ?? 400) < 600) fail(`"${lead}" is not bold`);
    } },
    { pattern: /^the steps of section 02 of the bdd-pipeline project page show "(.+)" as code$/, run: (w, roles) => {
      same(stepsOf(w).flatMap((item) => Array.from(item.querySelectorAll('code')).map(text)).join(', '), roles, 'The code in the steps');
    } },
    { pattern: /^section 02 of the bdd-pipeline project page shows the case diagram of the bdd-pipeline panel in a window frame$/, run: (w) => {
      const figure = section(w, '02').querySelector('figure') ?? fail('Section 02 has no frame');
      if (!figure.querySelector('.bar') || !figure.querySelector('.loop')) fail('The frame has no window header or no case');
      const rows = (world: World, scope: string) => Array.from(world.document.querySelectorAll(`${scope} .loop [data-row]`)).map((row) => `${(row as HTMLElement).dataset.row}: ${words(row.textContent ?? '')}`);
      const expected = rows(panelIn(code(w)), '#bdd-pipeline');
      const got = rows(w, 'main figure');
      if (JSON.stringify(got) !== JSON.stringify(expected) || !got.length) fail(`The page's case is ${JSON.stringify(got)}, not the panel's`);
    } },
    { pattern: /^the window frame of the bdd-pipeline project page sits (.+)$/, run: (w, place) => {
      const figure = frame(w);
      const steps = Array.from(section(w, '02').querySelectorAll('ol')).find((item) => !item.closest('figure')) ?? fail('Section 02 has no steps');
      const common = Array.from(h.ancestorsUntil(figure, undefined)).find((node) => node.contains(steps)) ?? fail('The steps and the frame share no container');
      if (!PLACES.includes(place)) fail(`Unknown place "${place}"`);
      if (place.startsWith('under')) {
        if (laysInRow(w, common) || !(steps.compareDocumentPosition(figure) & 4)) fail('The frame is not under the steps');
        return;
      }
      if (!laysInRow(w, common)) fail('The frame is not beside the steps');
      const holder = [figure, ...h.ancestorsUntil(figure, undefined).filter((node) => common.contains(node) && node !== common)].find((node) => declared(w, node, 'position') === 'sticky');
      if (!holder || declared(w, holder, 'top') === undefined) fail('The frame does not stay in view: nothing holding it is sticky with a top offset');
    } },
    { pattern: /^gate card (.+) of the bdd-pipeline project page reads "(.+)" with "(.+)"$/, run: (w, at, title, line) => {
      const card = nth(listOf(w, '03'), at, 'gate card');
      same(text(card.querySelector('h3')), title, `Gate card ${at}'s title`);
      same(text(card.querySelector('p')), line, `Gate card ${at}'s line`);
    } },
    { pattern: /^the gate cards of the bdd-pipeline project page are in (.+) columns$/, run: (w, count) => {
      const list = listOf(w, '03')[0].parentElement!;
      if (listOf(w, '03').length !== 6) fail(`${listOf(w, '03').length} gate cards`);
      if (columns(w, list) !== Number(count)) fail(`The cards are in ${columns(w, list)} columns, not ${count}`);
    } },
    { pattern: /^speed row (.+) of the bdd-pipeline project page has the code tag "(.+)" and reads "(.+)"$/, run: (w, at, tag, line) => {
      const row = nth(listOf(w, '04'), at, 'speed row');
      const mark = row.querySelector('code') ?? fail(`Speed row ${at} has no code tag`);
      same(text(mark), tag, `Speed row ${at}'s tag`);
      same(text(row.querySelector('p')), line, `Speed row ${at}'s line`);
    } },
    { pattern: /^the tag of every speed row of the bdd-pipeline project page sits (above|beside|<place>) its line$/, run: (w, place) => {
      const rows = listOf(w, '04');
      if (place !== 'above' && place !== 'beside') fail(`Unknown place "${place}"`);
      if (rows.length !== SPEED_ROWS) fail(`${rows.length} speed rows, not ${SPEED_ROWS}`);
      for (const row of rows) {
        const [tag, line] = [row.querySelector('code')!, row.querySelector('p')!];
        if (!(tag.compareDocumentPosition(line) & 4)) fail('A tag does not come before its line');
        if (laysInRow(w, row) !== (place === 'beside')) fail(`A tag sits ${place === 'beside' ? 'above' : 'beside'} its line`);
      }
    } },
    { pattern: /^usage row (.+) of the bdd-pipeline project page links "(.+)" and "(.+)" to (\S+) and shows the count (.+)$/, run: (w, at, name, note, address, count) => {
      const row = nth(listOf(w, '05'), at, 'usage row');
      const links = Array.from(row.querySelectorAll('a'));
      if (links.length !== 1) fail(`Usage row ${at} has ${links.length} links`);
      // The name and the note are two pieces of one link; the stylesheet, not a space, keeps them apart.
      same(text(links[0]).replace(/\s/g, ''), `${name}${note}`.replace(/\s/g, ''), `Usage row ${at}'s link`);
      if (!text(links[0]).startsWith(name)) fail(`Usage row ${at}'s link does not open with "${name}"`);
      same(links[0].getAttribute('href') ?? '', address, `Usage row ${at} leads to`);
      const counts = Array.from(row.querySelectorAll('*')).filter((node) => !node.children.length && !links[0].contains(node) && text(node) === count);
      if (counts.length !== 1 || !inAccessibilityTree(w.sheet, counts[0], w.media)) fail(`Usage row ${at} does not show the count ${count} as text`);
    } },
    { pattern: /^the bar of usage row (.+) of the bdd-pipeline project page is (.+)\/(\d+) of the full bar$/, run: (w, at, count, largest) => {
      if (Number(largest) !== LARGEST_USE) fail(`The full bar is ${LARGEST_USE}, the largest count, not ${largest}`);
      const fill = nth(listOf(w, '05'), at, 'usage row').querySelector('.track > *') ?? fail(`Usage row ${at} has no bar`);
      const style = fill.getAttribute('style') ?? '';
      const percent = Number(/(?:--w|width)\s*:\s*([\d.]+)%/.exec(style)?.[1]);
      if (Number.isNaN(percent) || Math.abs(percent - barPercent(Number(count))) > 0.1) fail(`The bar is ${style || 'unset'}, not ${barPercent(Number(count)).toFixed(1)}%`);
    } },
    { pattern: /^the bar of usage row (.+) of the bdd-pipeline project page is hidden from screen readers$/, run: (w, at) => {
      const bar = nth(listOf(w, '05'), at, 'usage row').querySelector('.track') ?? fail(`Usage row ${at} has no bar`);
      if (inAccessibilityTree(w.sheet, bar, w.media)) fail(`The bar of usage row ${at} is read by screen readers`);
    } },
    { pattern: /^the (.+) of the bdd-pipeline project page is not printed$/, run: (w, piece) => {
      const selector = ({
        'language toggle': '[data-role="language-toggle"]',
        'header buttons': 'main > section:first-child .actions a',
        'buttons of the contact call to action': '#contacto .actions a'
      } as Record<string, string>)[piece] ?? fail(`Unknown piece "${piece}"`);
      const found = all(w, selector);
      if (!found.length) fail(`The page has no ${piece}`);
      if (w.media.type !== 'print') fail('The page is not printing');
      for (const node of found) if (shownElement(w.sheet, node, w.media)) fail(`The ${piece} is printed`);
    } },
    { pattern: /^the chips of section 06 of the bdd-pipeline project page read, in order, "(.+)"$/, run: (w, chips) => same(Array.from(section(w, '06').querySelectorAll('.chips li')).map(text).join(', '), chips, 'The chips') },
    { pattern: /^the contact call to action of the bdd-pipeline project page has the address #contacto$/, run: (w) => {
      if (contact(w).tagName !== 'SECTION' || all(w, '#contacto').length !== 1) fail('#contacto is not one section');
    } },
    { pattern: /^the heading of the contact call to action of the bdd-pipeline project page reads "(.+)"$/, run: (w, heading) => same(text(contact(w).querySelector('h2')), heading, 'The heading') },
    { pattern: /^the contact call to action of the bdd-pipeline project page reads "(.+)"$/, run: (w, line) => same(text(paragraph(contact(w))), line, 'The call to action') },
    { pattern: /^the contact call to action of the bdd-pipeline project page has a button "(.+)" to (\S+)$/, run: (w, label, address) => {
      const button = Array.from(contact(w).querySelectorAll('.actions a')).find((link) => text(link) === label) ?? fail(`No button "${label}"`);
      same(button.getAttribute('href') ?? '', address, `The button "${label}" leads to`);
    } },
    { pattern: /^no text, title, description or image alternative of the bdd-pipeline project page names "(.+)"$/, run: (w, name) => {
      knowsName(name);
      const document = open(w);
      const seen = [document.title, document.body.textContent ?? '', ...Array.from(document.querySelectorAll('meta[name="description"], [alt], [aria-label], [title]'))
        .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((attribute) => node.getAttribute(attribute) ?? ''))].join('\n');
      if (seen.toLowerCase().includes(name.toLowerCase())) fail(`The page names "${name}": ${seen.slice(Math.max(0, seen.toLowerCase().indexOf(name.toLowerCase()) - 30), seen.toLowerCase().indexOf(name.toLowerCase()) + 40)}`);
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
    { pattern: /^no phone number is in the bdd-pipeline project page's DOM$/, run: (w) => {
      if (hasPhoneNumber(open(w).documentElement.outerHTML) || all(w, 'a[href^="tel:"]').length) fail('A phone is in the DOM');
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
      const properties = [...new Set([w.cssSource, home.cssSource].flatMap((css) => parseStylesheet(css).flatMap((rule) => [...rule.declarations.keys()])))];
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

    // ---------- Links, facts, access ----------

    { pattern: /^the bdd-pipeline project page has 10 anchors$/, run: (w) => {
      const anchors = all(w, 'a');
      if (anchors.length !== 10 || anchors.some((link) => !link.getAttribute('href'))) fail(`${anchors.length} anchors`);
    } },
    { pattern: /^the bdd-pipeline project page has (.+) anchors to (\S+) that open (in the same tab|in a new tab without access to the opener|<where>)$/, run: (w, count, address, where) => {
      if (!/^in (the same tab|a new tab)/.test(where)) fail(`Unknown place "${where}"`);
      const found = all(w, 'a').filter((link) => link.getAttribute('href') === address);
      if (found.length !== Number(count)) fail(`${found.length} anchors to ${address}, not ${count}`);
      for (const link of found) {
        const outside = link.getAttribute('target') === '_blank' && (link.getAttribute('rel') ?? '').split(/\s+/).includes('noopener');
        if (where === 'in a new tab without access to the opener' ? !outside : link.hasAttribute('target')) fail(`An anchor to ${address} opens ${outside ? 'a new tab' : 'in the wrong place'}`);
      }
    } },
    { pattern: /^the bdd-pipeline project page names no endpoint$/, run: (w) => {
      const seen = [open(w).title, open(w).documentElement.outerHTML.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')].join('\n');
      if (namesEndpoint(seen)) fail(`The page names an endpoint: ${/.{0,30}(\/(admin|api|oauth|auth|login|graphql)|workers\.dev).{0,30}/i.exec(seen)?.[0]}`);
    } },
    { pattern: /^the bdd-pipeline project page names no private repository$/, run: (w) => {
      const seen = open(w).documentElement.outerHTML;
      if (hasForbiddenText(seen)) fail('The page names a confidential address');
      for (const address of githubAddresses(seen)) if (!isPublicAddress(address, [...PUBLIC_LINKS, 'https://github.com/reimonlp/bdd-pipeline'])) fail(`The page names ${address}, which is no public link`);
    } },
    { pattern: /^text contrast of the bdd-pipeline project page is at least 4.5 to 1 in both languages$/, run: (w) => {
      open(w);
      h.inBothLanguages(w, () => h.textsReachContrast(w, w.document.body, 'The page'));
    } },
    { pattern: /^every control and link of the bdd-pipeline project page has a touch target of at least 44 by 44 pixels$/, run: (w) => {
      const controls = controlsOf(w);
      if (controls.length < 10) fail(`Only ${controls.length} controls and links`);
      for (const node of controls) touchTarget(w, node, nameOf(node));
    } },
    { pattern: /^every control and link of the bdd-pipeline project page shows a visible focus ring when focused$/, run: (w) => {
      for (const node of controlsOf(w)) {
        if (!reachableByTab(w.sheet, node, w.media)) fail(`${nameOf(node)} cannot be reached with Tab`);
        if (!hasFocusRing(w, node)) fail(`${nameOf(node)} shows no focus ring`);
      }
    } },
    { pattern: /^every section of the bdd-pipeline project page is printed whole$/, run: (w) => {
      if (w.media.type !== 'print') fail('The page is not printing');
      const parts = sections(w);
      // The header, the six numbered sections and the call to action; the buttons of the header and of the call to action are not printed (R48).
      if (parts.length !== 8) fail(`${parts.length} sections`);
      for (const part of parts) {
        if (!shownElement(w.sheet, part, w.media)) fail(`A section is not printed (${part.id || part.className})`);
        const [height, clip] = [declared(w, part, 'height') ?? declared(w, part, 'max-height'), declared(w, part, 'overflow') ?? ''];
        if (height !== undefined && height !== 'auto' && /hidden|clip/.test(clip)) fail(`A section is cut at ${height}`);
        for (const node of Array.from(part.querySelectorAll('*'))) {
          if (!Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')) || node.closest('[aria-hidden="true"], .sr-only, .actions, script, style')) continue;
          if (!shownElement(w.sheet, node, w.media)) fail(`"${readText(node).slice(0, 40)}" is not printed`);
        }
      }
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
      if (target.origin !== new URL(PAGE_ADDRESS).origin) fail(`The link leads to ${target.href}`);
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
        const address = new URL(link.getAttribute('href')!, PAGE_ADDRESS);
        if (address.origin !== new URL(PAGE_ADDRESS).origin) fail(`A link leads to ${address.href}`);
      }
    } },
    { pattern: /^no text of the bdd-pipeline panel names (github\.com\/\S+)$/, run: (w, address) => {
      const panel = query(w, '#bdd-pipeline');
      if (panel.outerHTML.toLowerCase().includes(address.toLowerCase())) fail(`The panel names ${address}`);
    } },
    { pattern: /^the bdd-pipeline panel's detail link is drawn as a button filled with the emerald (#[0-9a-f]{6})$/, run: (w, emerald) => {
      const link = query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
      const fill = declared(w, link, 'background-color') ?? declared(w, link, 'background') ?? fail('The detail link has no fill');
      const painted = h.hexes(coloursIn(fill));
      if (painted.length !== 1 || painted[0] !== emerald) fail(`The detail link is filled with "${fill}", not only ${emerald}`);
      if ((lengthDeclared(w, link, 'border-radius') ?? 0) <= 0) fail('The detail link has no rounded corners');
      if (declared(w, link, 'text-decoration') !== 'none') fail('The detail link is underlined like a text link');
      const padding = h.sidesOf(w, link, 'padding');
      const inline = splitSpaces(declared(w, link, 'padding-inline') ?? '').map((part) => lengthOf(part, w.media) ?? 0);
      if (Math.max(padding[1], ...inline) <= 0) fail('The fill is tight around the words, not a button');
    } },
    { pattern: /^the text of the bdd-pipeline panel's detail link is dark and reaches 4\.5 to 1 on that fill$/, run: (w) => {
      const link = query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
      if (!h.inkOf(w, link).colours.every(isDarkInk)) fail('The text of the detail link is not dark');
      h.textsReachContrast(w, link.parentElement!, 'The detail link');
    } },
    { pattern: /^the bdd-pipeline detail link has a touch target of at least 44 by 44 pixels$/, run: (w) => touchTarget(w, query(w, '#bdd-pipeline a[href="bdd-pipeline/"]'), 'The detail link') }
  ];
  return { steps, printedPage };
}
