// The steps of the Mate, Tinta y Disparate project page (R64): a meeting of the workshop in five moments, the clotheslines, the live
// answer and the page's own typefaces. The page is read through its DOM and the stylesheets it links; its data is src/core's, the
// spec's words, and what a sentence does not say comes from oracle.ts. The steps every project page shares are project.ts's.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { projectPage } from '../../src/core/pages.mjs';
import { MATE_ANSWER_LIMIT, MATE_CLOTHESLINE, MATE_COLOPHON, MATE_FORMER_ANSWER, MATE_MARKS, MATE_PALETTE, MATE_PIECE_WORDS, MATE_TYPEFACE_FILES, coloursIn, columnsOf, hexOf, isLighterShade, over, ratio, rgbaOf, splitList, splitSpaces } from '../oracle';
import { parseStylesheet } from './css';
import { faceOf } from './font-files';
import { pixels, sidesIn } from './layout';
import { inAccessibilityTree, reachableByTab, shownElement } from './pieces';
import { createWorld, linkedStyles, placeOf, type PortfolioWorld } from './world';
import type * as Index from './index';

type World = PortfolioWorld;
type Language = 'es' | 'en';
type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };
type Helpers = Pick<typeof Index, 'query' | 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'laysInRow' | 'inBothLanguages' | 'chapterColour' | 'sharedHeader'>;

const ID = 'disparate';
const P = 'Mate, Tinta y Disparate project page';
// The elements that are not set in the family of what holds them unless a stylesheet says so.
const OWN_FONT = /^(TEXTAREA|INPUT|SELECT|BUTTON|CODE|PRE)$/;
// What hangs in the first screen, by its class, with the name a scenario calls it by.
const FIRST_SCREEN = [
  { key: 'window', className: 'md-window', spoken: 'window of the live site' },
  { key: 'flyer', className: 'md-flyer', spoken: 'flyer' },
  { key: 'card', className: 'md-card', spoken: 'card of the first screen' }
];
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'];

/** R11 on the corrected paragraph of R64, written on the ruled lines of a notebook. A line is one pixel at the foot of each row, under
    every glyph, so the words are read against the ground around the paragraph; this holds that the lines are only that. */
export function readsOnRuledPage(w: World, h: Pick<typeof Index, 'query' | 'words' | 'fail' | 'declared' | 'inkOf' | 'backdropsOf'>) {
  const { fail, declared, words } = h;
  const paragraph = h.query(w, '.md-draft');
  const background = declared(w, paragraph, 'background') ?? '';
  const stops = splitList(/^repeating-linear-gradient\((.*)\)$/.exec(background)?.[1] ?? fail(`The paragraph's ground is ${background}, no ruled lines`)).map(splitSpaces);
  const size = (value: string | undefined) => pixels(w, value ?? fail('A length of the ruled paragraph is missing'), 0);
  const [gap, rule] = stops;
  const row = size(rule?.[2]);
  if (stops.length !== 2 || gap[0] !== 'transparent' || size(gap[2]) !== row - 1 || size(rule[1]) !== row - 1) fail(`The lines are not one pixel at the foot of each row: ${background}`);
  const set = splitSpaces(declared(w, paragraph, 'font') ?? '').find((part) => part.includes('/'))?.split('/') ?? fail('The paragraph sets no size and line height');
  const [glyphs, leading] = [size(set[0]), size(set[1])];
  // Playfair's ascent and descent together are under 1.35 em, centred in the row.
  if (leading !== row || row < 1.35 * glyphs + 2) fail(`Rows of ${leading}px on lines every ${row}px put a ${glyphs}px text over them`);
  if (![undefined, '0', '0px'].includes(declared(w, paragraph, 'padding-top')) || declared(w, paragraph, 'padding') !== undefined) fail('The rows do not start with the lines');
  const grounds = h.backdropsOf(w, paragraph.parentElement!);
  const texts = [paragraph, ...Array.from(paragraph.querySelectorAll('*'))];
  for (const node of texts) {
    if (node !== paragraph && coloursIn(`${declared(w, node, 'background') ?? ''} ${declared(w, node, 'background-color') ?? ''}`).some((colour) => colour[3] > 0)) fail(`${node.tagName} paints a ground of its own`);
    for (const ink of h.inkOf(w, node).colours) for (const ground of grounds) {
      const got = ratio(over(ink, ground), ground);
      if (got < 4.5) fail(`"${words(node.textContent ?? '').slice(0, 40)}" (${node.tagName}) reaches ${got.toFixed(2)} to 1`);
    }
  }
}

export function tendalSteps(h: Helpers, hasFocusRing: (w: World, node: Element) => boolean): StepDefinition[] {
  const { query, words, fail, declared, lengthDeclared, laysInRow } = h;

  // ---------- The page and where things are on it ----------

  const open = (w: World) => {
    if (w.kind !== 'page' || placeOf(w.dom.window.location.href).id !== ID) fail(`The ${P} is not open`);
    return w.document;
  };
  const data = () => projectPage(ID) ?? fail(`The page data has no ${ID} page`);
  const code = (w: World): Language => (w.document.documentElement.lang === 'en' ? 'en' : 'es');
  const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
  const same = (actual: string, expected: string, what: string) => { if (actual !== expected) fail(`${what} reads "${actual}", not "${expected}"`); };
  const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
  const one = (root: ParentNode, selector: string) => {
    const found = all(root, selector);
    return found.length === 1 ? found[0] : fail(`${found.length} elements match ${selector}`);
  };
  const nth = <T,>(items: T[], at: string | number, what: string) => items[Number(at) - 1] ?? fail(`The page has no ${what} ${at}`);
  const blocks = (w: World) => Array.from(open(w).querySelector('main')!.children);
  const moments = (w: World) => blocks(w).slice(0, 5);
  const moment = (w: World, number: string | number) => nth(moments(w), number, 'moment');
  const colophon = (w: World) => blocks(w)[5] ?? fail('The page has no colophon');
  const contact = (w: World) => query(w, '#contacto');
  const corrected = (w: World) => one(moment(w, 3), 'p:has(> del)');
  const after = (first: Node, second: Node) => !!(first.compareDocumentPosition(second) & 4) && !first.contains(second);
  const inOrder = (nodes: Element[], what: string) => nodes.slice(1).forEach((node, index) => { if (!after(nodes[index], node)) fail(`${what} are not in that order`); });
  const shown = (w: World, node: Element) => shownElement(w.sheet, node, w.media);
  const value = (w: World, node: Element, property: string, options: { pseudo?: 'before' | 'after'; state?: 'hover' } = {}) => {
    const found = w.sheet.value(node, property, w.media, options);
    return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
  };
  const inherited = (w: World, node: Element, property: string) => words(w.sheet.resolve(node, w.sheet.inherited(node, property, w.media) ?? '', w.media));
  const paintOf = (w: World, node: Element) => ['background', 'background-color'].map((property) => declared(w, node, property) ?? '').join(' ');
  const tinted = (w: World, node: Element) => coloursIn(paintOf(w, node)).some((colour) => colour[3] > 0);

  // ---------- Type ----------

  const documentFile = (w: World) => (w.kind === 'portfolio' ? 'index.html' : `${placeOf(w.dom.window.location.href).id}/index.html`);
  // Every face the open document's stylesheets declare, with the file each loads.
  const facesOf = (w: World) => linkedStyles(w.document, documentFile(w)).flatMap((sheet) => Array.from(readFileSync(sheet, 'utf8').matchAll(/@font-face\s*\{([^}]*)\}/g), ([, body]) => ({
    family: /font-family:\s*"([^"]+)"/.exec(body)?.[1] ?? '',
    italic: /font-style:\s*italic/.test(body),
    file: normalize(join(dirname(sheet), /url\("([^"]+)"\)/.exec(body)?.[1] ?? fail(`A face of ${sheet} loads no file`))),
    partial: /unicode-range/.test(body)
  })));
  const familyOf = (w: World, node: Element) => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      if (w.sheet.value(at, 'font', w.media) === 'inherit') continue;
      const found = w.sheet.value(at, 'font-family', w.media);
      if (found !== undefined && found !== 'inherit') return w.sheet.resolve(at, found, w.media).split(',')[0].trim().replace(/^["']|["']$/g, '');
      if (OWN_FONT.test(at.tagName)) break;
    }
    return 'the browser\'s own';
  };
  const italic = (w: World, node: Element) => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const style = w.sheet.value(at, 'font-style', w.media);
      if (style !== undefined && style !== 'inherit') return style === 'italic';
      const shorthand = w.sheet.value(at, 'font', w.media);
      if (shorthand !== undefined && shorthand !== 'inherit') return /(^|\s)italic\s/.test(shorthand);
    }
    return false;
  };
  const sizeOf = (w: World, node: Element | null): number => {
    if (!node) return 16;
    const found = value(w, node, 'font-size');
    if (found === undefined || found === 'inherit') return sizeOf(w, node.parentElement);
    const relative = /^(\d*\.?\d+)(r?em)$/.exec(found);
    if (relative) return Number(relative[1]) * (relative[2] === 'em' ? sizeOf(w, node.parentElement) : 16);
    return lengthDeclared(w, node, 'font-size') ?? fail(`The size of text "${found}" cannot be decided`);
  };
  // The face of a typeface a node is set in: a file of the site that names that typeface, in the node's style, whole.
  const faceFor = (w: World, node: Element, typeface: string) => {
    const family = familyOf(w, node);
    const slanted = italic(w, node);
    const faces = facesOf(w).filter((face) => face.family === family && face.italic === slanted);
    const what = `"${text(node).slice(0, 30)}" (${node.className || node.tagName})`;
    if (!faces.length) fail(`${what} is set in ${family}${slanted ? ', italic' : ''}, which no face of the page declares`);
    for (const face of faces) {
      if (!face.file.startsWith('assets/fonts/') || !existsSync(face.file)) fail(`${family} is served from ${face.file}`);
      const named = faceOf(face.file);
      // A file may name its optical size after the family ("DM Sans 9pt").
      if (named.family !== typeface && !named.family.startsWith(`${typeface} `)) fail(`${what} is set in ${named.family} (${face.file}), not ${typeface}`);
      if (/italic/i.test(named.style) !== face.italic || face.partial) fail(`${face.file} is not the whole ${slanted ? 'italic' : 'upright'} face`);
    }
    return faces;
  };
  const textHolders = (root: ParentNode) => all(root, '*').filter((node) => !node.closest('script, style')
    && Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')));

  const typedPieces: Record<string, { count: number; find: (w: World) => Element[] }> = {
    title: { count: 2, find: (w) => all(open(w), 'main h1, main h1 em') },
    'headings of the moments': { count: 4, find: (w) => moments(w).slice(1).flatMap((block) => all(block, 'h2')) },
    'sentence the workshop writes': { count: 1, find: (w) => all(moment(w, 2), '.md-always') },
    pitch: { count: 1, find: (w) => all(open(w), '.pitch') },
    'leads of the moments': { count: 4, find: (w) => moments(w).slice(1).flatMap((block) => all(block, 'h2 + p')) },
    'answer field': { count: 1, find: (w) => [field(w)] },
    'repository\'s file': { count: 2, find: (w) => [fileCode(w), ...textHolders(fileCode(w))] },
    'commit message': { count: 1, find: (w) => all(sheet(w, 2), '.md-commit') },
    'path of the repository\'s file': { count: 1, find: (w) => all(sheet(w, 2), '.md-path') },
    'hexadecimal codes': { count: 3, find: (w) => all(moment(w, 2), 'code') }
  };

  // ---------- The first moment ----------

  const hungBox = (w: World) => one(moment(w, 1), '.md-hung');
  const hungPieces = (w: World) => Array.from(hungBox(w).children).filter((node) => node.matches('figure'))
    .map((node) => ({ node, name: FIRST_SCREEN.find(({ className }) => node.classList.contains(className))?.key ?? fail(`Something unknown hangs: ${node.className}`) }));
  const windowOf = (w: World) => one(hungBox(w), '.browser');
  const barOf = (w: World) => windowOf(w).querySelector(':scope > .bar') ?? fail('The window of the live site has no header');

  // What a visitor of the page is offered: every text, image and field that assistive technology is not told to leave.
  const content = (w: World) => all(open(w).body, '*').filter((node) => !node.closest('[aria-hidden="true"], script, style')
    && (node.matches('img, textarea') || Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? ''))));

  // ---------- The sheets of the fourth moment ----------

  const sheets = (w: World) => all(moment(w, 4), 'ol > li');
  const sheet = (w: World, number: string | number) => nth(sheets(w), number, 'sheet');
  const field = (w: World) => one(sheet(w, 1), 'textarea') as HTMLTextAreaElement;
  const fileCode = (w: World) => one(sheet(w, 2), 'pre > code');
  // The lines of the file as they are drawn: the text's own, then the answer's, a block each.
  const fileLines = (w: World) => {
    const holder = fileCode(w);
    if (!/^pre/.test(value(w, holder.parentElement!, 'white-space') ?? 'pre')) fail('The file does not keep its line breaks');
    return Array.from(holder.childNodes).flatMap((node) => {
      if (node.nodeType === 3) {
        const parts = (node.textContent ?? '').split('\n');
        if (parts.pop() !== '') fail('The answer does not start on a line of its own');
        return parts.map((line) => ({ text: line, node: holder }));
      }
      const part = node as Element;
      if (Array.from(part.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? ''))) fail('The answer has a text outside its lines');
      return Array.from(part.children).map((line) => {
        if (value(w, line, 'display') !== 'block') fail('The lines of the answer run together');
        return { text: line.textContent ?? '', node: line };
      });
    });
  };
  const answerLines = (w: World) => {
    const lines = fileLines(w);
    if (lines[0]?.text !== '---' || lines[3]?.text !== '---') fail(`The file does not open on its front matter: ${lines.map((line) => line.text).join(' / ')}`);
    return lines.slice(4);
  };
  const struck = (w: World, node: Element) => {
    for (let at: Element | null = node; at && !at.matches('li, section'); at = at.parentElement) {
      const decoration = declared(w, at, 'text-decoration') ?? '';
      if (/line-through/.test(decoration) || (at.matches('s, del, strike') && !/\bnone\b/.test(decoration))) return true;
    }
    return false;
  };
  const replyOf = (w: World) => one(sheet(w, 3), '[data-role="answer-shown"]');
  const line = (w: World) => one(moment(w, 5), '[role="region"]');
  const hungOnLine = (w: World) => all(line(w), 'ul > li');
  const yours = (w: World) => one(nth(hungOnLine(w), 1, 'piece'), 'p');
  const nothingStruck = (w: World) => {
    const lines = answerLines(w);
    if (lines.length !== 1) fail(`The answer takes ${lines.length} lines of the file: ${lines.map((item) => item.text).join(' / ')}`);
    same(lines[0].text, MATE_FORMER_ANSWER[code(w)], 'The answer in the file');
    if (struck(w, lines[0].node) || tinted(w, lines[0].node)) fail('The former answer is marked');
  };

  // ---------- Typing, as a visitor does ----------

  const elementsOutsideTheFile = (w: World) => all(open(w), '*').filter((node) => !fileCode(w).contains(node)).length;
  const beforeTyping = new WeakMap<World, number>();
  const typable = (w: World) => {
    const found = field(w);
    if (!shown(w, found) || found.disabled || found.readOnly) fail('The answer field cannot be typed in');
    if (!beforeTyping.has(w)) beforeTyping.set(w, elementsOutsideTheFile(w));
    return found;
  };
  const put = (w: World, found: HTMLTextAreaElement, written: string) => {
    found.value = written;
    found.dispatchEvent(new w.dom.window.Event('input', { bubbles: true }));
  };
  // A browser lets no more into a field than its `maxlength`.
  const replace = (w: World, written: string) => {
    const found = typable(w);
    put(w, found, '');
    put(w, found, found.maxLength < 0 ? written : written.slice(0, found.maxLength));
  };
  // A list of quoted texts and the Enter key, separated by commas outside the quotes.
  const typedText = (list: string) => {
    const items = list.match(/"[^"]*"|Enter/g) ?? [];
    if (items.join(', ') !== list) fail(`"${list}" is no list of texts and Enter`);
    return items.map((item) => (item === 'Enter' ? '\n' : item.slice(1, -1))).join('');
  };

  // ---------- Motion ----------

  const hovered = new WeakMap<World, Element>();
  const onHover = (w: World, node: Element, property: string) => value(w, node, property, { state: 'hover' });
  const swaying: Record<string, (w: World) => Element> = {
    flyer: (w) => one(hungBox(w), '.md-flyer'),
    'visitor\'s piece': (w) => nth(hungOnLine(w), 1, 'piece'),
    'repository\'s sheet': (w) => sheet(w, 2)
  };
  const swaysOnce = (w: World, node: Element, what: string) => {
    const name = onHover(w, node, 'animation-name');
    if (!name || name === 'none') fail(`The ${what} does not sway under the pointer`);
    if (![undefined, 'none'].includes(value(w, node, 'animation-name'))) fail(`The ${what} moves with no pointer on it`);
    const tokens = splitSpaces(onHover(w, node, 'animation') ?? '');
    const times = tokens.find((token) => /^\d*\.?\d+$/.test(token)) ?? onHover(w, node, 'animation-iteration-count') ?? '1';
    if (tokens.includes('infinite') || Number(times) !== 1) fail(`The ${what} sways ${tokens.includes('infinite') ? 'for ever' : `${times} times`}`);
    if (!(parseFloat(tokens.find((token) => /^\d*\.?\d+m?s$/.test(token)) ?? '0') > 0)) fail(`The sway of the ${what} takes no time`);
    const frames = new RegExp(`@keyframes\\s+${name}\\s*\\{((?:[^{}]*\\{[^}]*\\})*)`).exec(w.cssSource)?.[1] ?? fail(`No frames are declared for "${name}"`);
    const angles = Array.from(frames.matchAll(/rotate\(\s*(-?\d*\.?\d+)deg/g), ([, angle]) => Number(angle));
    if (!angles.some((angle) => angle > 0) || !angles.some((angle) => angle < 0)) fail(`The ${what} does not swing from one side to the other`);
  };
  const staysStill = (w: World, node: Element, what: string) => {
    if (![undefined, 'none'].includes(onHover(w, node, 'animation-name'))) fail(`The ${what} is animated under the pointer`);
    for (const property of ['transform', 'rotate', 'translate', 'scale', 'margin-top', 'top', 'left']) {
      if (onHover(w, node, property) !== value(w, node, property)) fail(`The ${what} moves under the pointer (${property})`);
    }
  };

  // ---------- Where the clothesline stands ----------

  // The margin box of a block in a column of blocks, from main down: what its holder's padding leaves, capped and centred.
  const blockBox = (w: World, node: Element): { left: number; width: number } => {
    const side = (box: Element, property: 'margin' | 'padding', which: 'left' | 'right', whole: number) => {
      const found = sidesIn(w, box, property)[which];
      return found === 'auto' ? 0 : pixels(w, found, whole);
    };
    let inner = { left: 0, width: w.media.width };
    if (node.tagName !== 'MAIN') {
      const holder = node.parentElement!;
      const outer = blockBox(w, holder);
      const [start, end] = [side(holder, 'padding', 'left', outer.width), side(holder, 'padding', 'right', outer.width)];
      inner = { left: outer.left + start, width: outer.width - start - end };
    }
    const cap = value(w, node, 'max-width');
    const capped = cap === undefined || cap === 'none' ? inner.width : Math.min(inner.width, pixels(w, cap, inner.width));
    const margins = sidesIn(w, node, 'margin');
    if (margins.left === 'auto' && margins.right === 'auto') return { left: inner.left + (inner.width - capped) / 2, width: capped };
    const [start, end] = [side(node, 'margin', 'left', inner.width), side(node, 'margin', 'right', inner.width)];
    return { left: inner.left + start, width: capped - start - end };
  };

  // ---------- Steps ----------

  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });

  return [
    // ---------- Data ----------
    step(`the page data of the ${P} in src/core holds (.+) moments and a colophon, and neither sections nor figures`, (w, count) => {
      open(w);
      const page = data() as unknown as Record<string, unknown>;
      if (Object.keys((page.moments ?? {}) as object).length !== Number(count)) fail(`The data holds ${Object.keys((page.moments ?? {}) as object).length} moments`);
      if (!page.colophon) fail('The data has no colophon');
      for (const key of ['sections', 'figures']) if (key in page) fail(`The data holds ${key}`);
    }),

    // ---------- Grounds, type and decoration ----------
    step(`the (.+) of the ${P} stands on (#[0-9a-f]{6}|<ground>), (with no rings|with the rings of the workshop's site|<rings>)`, (w, part, ground, rings) => {
      const node = part === 'top bar' ? query(w, '.topbar') : part === 'colophon' ? colophon(w) : part === 'contact' ? contact(w)
        : moment(w, ORDINALS.indexOf(part.replace(/ moment$/, '')) + 1);
      const chain: Element[] = [];
      for (let at: Element | null = node; at && at !== w.document.documentElement; at = at.parentElement) chain.push(at);
      const layersOf = (item: Element) => splitList(declared(w, item, 'background') ?? declared(w, item, 'background-color') ?? '');
      const painted = chain.find((item) => coloursIn(layersOf(item).at(-1) ?? '').some((colour) => colour[3] === 1)) ?? fail(`Nothing paints under the ${part}`);
      const last = layersOf(painted).at(-1)!;
      if (/gradient\(/.test(last)) fail(`The ${part} stands on a gradient: ${last}`);
      const found = hexOf(coloursIn(last)[0]);
      if (!Object.values(MATE_PALETTE).includes(ground)) fail(`${ground} is no colour of the palette`);
      if (found !== ground) fail(`The ${part} stands on ${found}, not ${ground}`);
      const circles = chain.flatMap(layersOf).filter((layer) => /radial-gradient\(/.test(layer));
      if (rings === 'with no rings') { if (circles.length) fail(`The ${part} has rings: ${circles[0]}`); return; }
      if (rings !== 'with the rings of the workshop\'s site') fail(`Unknown rings "${rings}"`);
      if (!circles.length || circles.some((layer) => !layer.startsWith('repeating-radial-gradient('))) fail(`The ${part} has no rings`);
      for (const colour of circles.flatMap(coloursIn)) if (colour[3] > 0 && ![MATE_PALETTE.mustard, MATE_PALETTE.cream].includes(hexOf(colour))) fail(`A ring is ${hexOf(colour)}, outside the palette`);
    }),
    step(`the ${P} sets its (.+) in (Playfair Display|DM Sans|JetBrains Mono|<typeface>), served from assets/fonts`, (w, piece, typeface) => {
      const wanted = typedPieces[piece] ?? fail(`Unknown piece "${piece}"`);
      const nodes = wanted.find(w);
      if (nodes.length < wanted.count) fail(`The page has ${nodes.length} of the ${piece}`);
      for (const node of nodes) {
        if (!shown(w, node)) fail(`The ${piece} is not shown`);
        faceFor(w, node, typeface);
      }
    }),
    step(`the ${P} takes (.+) from assets/fonts/(\\S+)`, (w, face, file) => {
      open(w);
      const [, typeface, style = 'upright'] = /^(.+?)(?:, (upright|italic))?$/.exec(face)!;
      const path = `assets/fonts/${file}`;
      if (!MATE_TYPEFACE_FILES.includes(path)) fail(`${path} is none of the page's three files`);
      const declaredFace = facesOf(w).find((item) => item.file === path) ?? fail(`The page declares no face from ${path}`);
      const user = textHolders(w.document.querySelector('main')!).find((node) => familyOf(w, node) === declaredFace.family && italic(w, node) === (style === 'italic'))
        ?? fail(`No text of the page is set in ${face} from ${path}`);
      const files = faceFor(w, user, typeface).map((item) => item.file);
      if (files.join() !== path) fail(`${face} comes from ${files.join(' and ')}, not ${path}`);
    }),
    step(`no text of the (.+) is set in the typeface files of the ${P}`, (w, page) => {
      const where = w.kind === 'portfolio' ? 'portfolio' : `${placeOf(w.dom.window.location.href).id} page`;
      if ((page === 'portfolio') !== (w.kind === 'portfolio') || where === `${ID} page`) fail(`The ${page} is not open: this is the ${where}`);
      const banned = new Set(facesOf(w).filter((face) => MATE_TYPEFACE_FILES.includes(face.file)).map((face) => face.family));
      // A rule, or a custom property, that names one of those families must reach nothing of the page.
      for (const rule of parseStylesheet(w.cssSource)) {
        const names = [...rule.declarations].filter(([property]) => /^(font|font-family|--.*)$/.test(property))
          .filter(([, { value: written }]) => [...banned].some((family) => written.includes(`"${family}"`)));
        if (!names.length) continue;
        for (const selector of rule.selectors) {
          const plain = selector.replace(/::?(before|after|placeholder|marker)\s*$/, '').replace(/:(hover|focus-visible|focus)\b/g, '') || '*';
          if (w.document.querySelector(plain)) fail(`"${selector}" sets ${names[0][0]} to one of the page's typefaces`);
        }
      }
      const holders = textHolders(w.document.body);
      if (!holders.length) fail(`The ${page} has no text`);
      for (const node of holders) if (banned.has(familyOf(w, node))) fail(`"${text(node).slice(0, 30)}" is set in ${familyOf(w, node)}`);
    }),
    step(`the (ropes|pegs|rings|<decoration>) of the ${P} are hidden from assistive technology`, (w, decoration) => {
      const hidden = (node: Element) => !inAccessibilityTree(w.sheet, node, w.media);
      if (decoration === 'ropes') {
        const ropes = all(open(w), '.md-rope');
        if (ropes.length !== 3) fail(`The page draws ${ropes.length} ropes, not one for each of its three lines`);
        for (const rope of ropes) if (!hidden(rope) || rope.querySelector('title, desc, text')) fail('A rope is told to assistive technology');
      } else if (decoration === 'pegs') {
        // A peg is drawn by the stylesheet, with nothing to say.
        const held = [...all(hungBox(w), 'figure'), ...sheets(w), ...hungOnLine(w)];
        if (held.length !== 12) fail(`${held.length} things hang, not three, three and six`);
        for (const node of held) if (value(w, node, 'content', { pseudo: 'before' }) !== '""') fail(`The peg of ${node.className} is ${value(w, node, 'content', { pseudo: 'before' }) ?? 'not drawn'}`);
      } else if (decoration === 'rings') {
        // The rings are a background: no element stands for them, and what wears them is named by its own words alone.
        const ringed = [moment(w, 1), moment(w, 4), contact(w)];
        for (const node of ringed) {
          if (!/repeating-radial-gradient\(/.test(paintOf(w, node))) fail(`${node.className} has no rings`);
          if (node.matches('[role="img"], [aria-label], [title]')) fail(`${node.className} is named for its picture`);
        }
      } else fail(`Unknown decoration "${decoration}"`);
    }),

    // ---------- Order and header ----------
    step(`the ${P} holds, in order and only, the five moments, the colophon and the contact`, (w) => {
      const found = blocks(w);
      if (found.length !== 7 || found.some((node) => node.tagName !== 'SECTION')) fail(`main holds ${found.map((node) => node.className || node.tagName).join(', ')}`);
      MATE_MARKS[code(w)].forEach((mark, index) => {
        const marks = all(found[index], '.md-mark').map(text);
        if (marks.join() !== mark) fail(`Block ${index + 1} is marked "${marks.join()}", not "${mark}"`);
      });
      same(text(found[5].querySelector('h2')), MATE_COLOPHON[code(w)], 'The colophon');
      if (found[5].querySelector('.md-mark') || found[6].id !== 'contacto' || found[6].querySelector('.md-mark')) fail('The colophon and the contact do not close the page');
    }),
    step(`moment (\\S+) of the ${P} opens on its mark "(.+)"`, (w, number, mark) => {
      const block = moment(w, number);
      // The first moment opens under what hangs from its rope.
      const first = textHolders(block).find((node) => !node.closest('[aria-hidden="true"], .md-hung')) ?? fail(`Moment ${number} says nothing`);
      same(text(first), mark, `What moment ${number} opens on`);
      same(mark, MATE_MARKS[code(w)][Number(number) - 1], `R64's mark of moment ${number}`);
    }),
    step(`the label of the ${P} is in one colour, with no chapter colour`, (w) => {
      const label = one(moment(w, 1), '.kicker');
      const parts = [label, ...all(label, '*')];
      const colours = new Set(parts.map((node) => inherited(w, node, 'color')));
      if (colours.size !== 1) fail(`The label is in ${[...colours].join(' and ')}`);
      for (const node of parts) for (const pseudo of ['before', 'after'] as const) if (![undefined, 'none'].includes(value(w, node, 'content', { pseudo }))) fail('The label draws a mark of its own');
      const home = createWorld();
      home.open();
      const chapter = h.chapterColour(home, home.document.querySelector(`#${ID} .chapter`) ?? fail('The panel marks no chapter'));
      if ([...colours].map((colour) => colour.toLowerCase()).includes(chapter)) fail(`The label is in the chapter's colour, ${chapter}`);
    }),
    step(`"(.+)" in the title of the ${P} is in italic, on a line of its own, in a mustard lighter than (#[0-9a-f]{6}|<mustard>)`, (w, shownWords, mustard) => {
      const part = one(moment(w, 1), 'h1 em');
      same(text(part), shownWords, 'The words set apart');
      if (!italic(w, part)) fail(`"${shownWords}" is not in italic`);
      if (value(w, part, 'display') !== 'block') fail(`"${shownWords}" is laid out as ${value(w, part, 'display') ?? 'inline'}`);
      if (mustard !== MATE_PALETTE.mustard) fail(`The palette's mustard is ${MATE_PALETTE.mustard}, not ${mustard}`);
      const ink = rgbaOf(inherited(w, part, 'color')) ?? fail(`"${shownWords}" has no colour`);
      if (!isLighterShade(ink, rgbaOf(mustard)!)) fail(`"${shownWords}" is ${hexOf(ink)}, no lighter mustard`);
    }),
    step(`the first moment of the ${P} holds, in order, the hung pieces, the mark, the label, the title, the pitch and the buttons`, (w) => {
      const block = moment(w, 1);
      const parts = ['.md-hung', '.md-mark', '.kicker', 'h1', '.pitch', '.actions'].map((selector) => one(block, selector));
      inOrder(parts, 'What the first moment holds');
      for (const node of parts) {
        if (!shown(w, node)) fail(`${node.className || node.tagName} is not shown`);
        if (declared(w, node, 'order') !== undefined) fail(`${node.className || node.tagName} is moved out of the reading order`);
      }
      if (['absolute', 'fixed'].includes(declared(w, parts[1].parentElement!, 'position') ?? '')) fail('The words are laid over what hangs');
    }),

    // ---------- The first screen ----------
    step(`one rope across the first moment of the ${P} holds, from left to right, (.+)`, (w, list) => {
      const box = hungBox(w);
      const rope = one(moment(w, 1), '.md-rope');
      if (rope.parentElement !== box || !shown(w, rope) || value(w, rope, 'width') !== '100%' || !/^0(px)?$/.test(value(w, rope, 'left') ?? '')) fail('No one rope runs across what hangs');
      const placed = hungPieces(w).filter(({ node }) => shown(w, node)).map(({ node, name }) => {
        const left = value(w, node, 'left') ?? '';
        const share = /^calc\((\d*\.?\d+) \* 100%\)$/.exec(left)?.[1];
        if (value(w, node, 'position') !== 'absolute' || share === undefined) fail(`The ${name} is not placed along the rope (left: ${left})`);
        return { name, share: Number(share) };
      });
      const found = placed.sort((a, b) => a.share - b.share).map((item) => item.name);
      const wanted = list.split(/, | and /).map((name) => name.replace(/^the /, ''));
      if (found.join() !== wanted.join()) fail(`The rope holds ${found.join(', ')}, not ${list}`);
    }),
    step(`the description of every piece hung in the first moment of the ${P} is read by screen readers, the card's included`, (w) => {
      const hung = data().hung as Record<string, { alt: Record<Language, string> }>;
      const pieces = hungPieces(w);
      if (pieces.map((item) => item.name).sort().join() !== 'card,flyer,window') fail(`What hangs is ${pieces.map((item) => item.name)}`);
      for (const { node, name } of pieces) {
        const image = one(node, 'img');
        same(image.getAttribute('alt') ?? '', hung[name].alt[code(w)], `The description of the ${name}`);
        if (!inAccessibilityTree(w.sheet, image, w.media)) fail(`The description of the ${name} is not read`);
      }
    }),
    step(`what drops from view on the ${P} is (.+)`, (w, dropped) => {
      const wanted = dropped === 'nothing' ? [] : dropped === 'the card of the first screen' ? [one(one(hungBox(w), '.md-card'), 'img')] : fail(`Unknown "${dropped}"`);
      const gone = content(w).filter((node) => !shown(w, node));
      if (gone.length !== wanted.length || gone.some((node) => !wanted.includes(node))) fail(`What is not shown is ${gone.map((node) => node.getAttribute('alt') ?? text(node)).join(' | ') || 'nothing'}`);
    }),
    step(`the window of the live site of the ${P} has the shared dark window header with "(.+)" on the left`, (w, title) => {
      const bar = barOf(w);
      const [first, controls] = [bar.firstElementChild!, bar.lastElementChild!];
      if (!shown(w, windowOf(w)) || !controls.matches('.ctl') || first === controls) fail('The header has no title before its controls');
      same(text(first), title, 'The header');
      if (!laysInRow(w, bar) || /reverse/.test(declared(w, bar, 'flex-direction') ?? '') || [first, controls].some((part) => declared(w, part, 'order') !== undefined)) fail('The title is not at the left');
      if (Array.from(controls.children).map((glyph) => glyph.className).join() !== 'min,max,cls') fail('The header has not the three controls of the site\'s windows');
      h.sharedHeader(w, bar, 'window of the live site');
    }),
    step(`the header of the window of the live site of the ${P} is read by screen readers`, (w) => {
      const title = barOf(w).firstElementChild!;
      if (!text(title) || !inAccessibilityTree(w.sheet, title, w.media)) fail('The header of the window is not read');
    }),

    // ---------- The moments after the first ----------
    step(`the heading of moment (\\S+) of the ${P} reads "(.+)"`, (w, number, heading) => same(text(one(moment(w, number), 'h2')), heading, `Moment ${number}'s heading`)),
    step(`the lead of moment (\\S+) of the ${P} reads "(.+)"`, (w, number, lead) => same(text(one(moment(w, number), 'h2 + p')), lead, `Moment ${number}'s lead`)),
    step(`the second moment of the ${P} shows "(.+)" struck through and, after it, "(.+)"`, (w, never, always) => {
      const find = (spoken: string) => textHolders(moment(w, 2)).find((node) => text(node) === spoken && shown(w, node)) ?? fail(`The second moment does not show "${spoken}"`);
      const [first, second] = [find(never), find(always)];
      if (!struck(w, first)) fail(`"${never}" is not struck through`);
      if (struck(w, second)) fail(`"${always}" is struck through`);
      if (!after(first, second)) fail('The sentence it writes does not come after the one it never does');
    }),
    step(`"(.+)" is the largest text of the second moment of the ${P}`, (w, always) => {
      const holders = textHolders(moment(w, 2)).filter((node) => shown(w, node));
      const mine = holders.find((node) => text(node) === always) ?? fail(`The second moment does not show "${always}"`);
      for (const node of holders) if (node !== mine && sizeOf(w, node) >= sizeOf(w, mine)) fail(`"${text(node).slice(0, 40)}" is set in ${sizeOf(w, node)}px, "${always}" in ${sizeOf(w, mine)}px`);
    }),
    step(`after its voice the second moment of the ${P} holds, in order, the logo, "(.+)", three colours and two typefaces`, (w, closed) => {
      const block = moment(w, 2);
      const voice = textHolders(block).filter((node) => node.matches('.md-always'))[0] ?? fail('The moment has no voice');
      const logo = one(block, 'img');
      const lists = all(block, 'ul');
      if (lists.map((list) => list.children.length).join() !== '3,2') fail(`The lists hold ${lists.map((list) => list.children.length).join(' and ')} items`);
      const sentence = textHolders(block).find((node) => text(node) === closed) ?? fail(`The moment does not say "${closed}"`);
      inOrder([voice, logo, sentence, ...lists], 'The logo, the sentence, the colours and the typefaces');
      const told = [logo, sentence, ...lists];
      for (const node of textHolders(block).filter((item) => after(voice, item))) if (!told.some((part) => part.contains(node))) fail(`"${text(node)}" also follows the voice`);
    }),
    step(`colour (\\S+) of the ${P} is a drop of (#[0-9A-Fa-f]{6}|<code>) with its name "(.+)", its code and its use, "(.+)"`, (w, position, hex, name, use) => {
      const colour = nth(Array.from(all(moment(w, 2), 'ul')[0].children), position, 'colour');
      const palette = [MATE_PALETTE.cream, MATE_PALETTE.mate, MATE_PALETTE.mustard];
      same(hex.toLowerCase(), palette[Number(position) - 1], `R64's colour ${position}`);
      const [drop, ...rest] = Array.from(colour.children);
      if (inAccessibilityTree(w.sheet, drop, w.media) || text(drop)) fail('The drop is not decoration');
      const fill = hexOf(coloursIn(paintOf(w, drop))[0] ?? fail('The drop has no colour'));
      if (fill !== hex.toLowerCase()) fail(`The drop is ${fill}, not ${hex}`);
      if (splitSpaces((declared(w, drop, 'border-radius') ?? '').replace('/', ' ')).filter((part) => !/^0(px|%)?$/.test(part)).length < 2) fail('The drop is not rounded as a drop');
      if (rest.map(text).join('|') !== [name, hex, use].join('|')) fail(`The colour reads ${rest.map(text).join('|')}`);
    }),
    step(`typeface (\\S+) of the ${P} reads "(.+)" with "(.+)"`, (w, position, typeface, use) => {
      const item = nth(Array.from(all(moment(w, 2), 'ul')[1].children), position, 'typeface');
      const name = item.querySelector('b') ?? fail('The typeface is not set apart');
      same(text(name), typeface, 'The typeface');
      same(text(item), `${typeface} ${use}`, 'The typeface and its use');
    }),
    step(`the corrected paragraph of the ${P} has four sentences`, (w) => {
      const paragraph = corrected(w);
      const marks = all(paragraph, 'del, ins').map((node) => node.tagName);
      if (marks.join() !== Array(4).fill('DEL,INS').join()) fail(`The paragraph is marked ${marks.join(' ')}`);
      if (words(paragraph.lastChild?.textContent ?? '') && paragraph.lastElementChild !== paragraph.lastChild) fail('The paragraph goes on after its fourth sentence');
    }),
    step(`sentence (\\S+) of the corrected paragraph of the ${P} reads "(.+)", then "(.+)" as deleted text, then "(.+)" as inserted text`, (w, position, sentence, gone, replacement) => {
      const paragraph = corrected(w);
      const deleted = nth(all(paragraph, 'del'), position, 'deletion');
      const inserted = deleted.nextElementSibling;
      const between = (from: Node, to: Node) => {
        let found = '';
        for (let node = from.nextSibling; node && node !== to; node = node.nextSibling) found += node.textContent ?? '';
        return words(found);
      };
      let lead = '';
      for (let node = deleted.previousSibling; node && !(node as Element).matches?.('ins'); node = node.previousSibling) lead = `${node.textContent ?? ''}${lead}`;
      same(words(lead), sentence, `Sentence ${position}`);
      same(text(deleted), gone, `What sentence ${position} struck`);
      if (!inserted?.matches('ins') || between(deleted, inserted)) fail('The replacement does not follow what was struck');
      same(text(inserted), replacement, `What replaced it in sentence ${position}`);
      if (!struck(w, deleted) || struck(w, inserted!)) fail('Only what was crossed out is drawn struck');
    }),
    step(`under the corrected paragraph the ${P} reads "(.+)"`, (w, tally) => same(text(corrected(w).nextElementSibling), tally, 'The tally')),
    step(`the postscript of the ${P} reads "(.+)" and "(.+)"`, (w, mark, postscript) => {
      const found = one(moment(w, 3), 'p:has(> del) + p + p');
      same(text(found.querySelector('b')), mark, 'The mark of the postscript');
      same(text(found), `${mark} ${postscript}`, 'The postscript');
    }),

    // ---------- The sheets ----------
    step(`sheet (\\S+) of the ${P} is headed "(.+)"`, (w, position, where) => {
      if (sheets(w).length !== 3) fail(`${sheets(w).length} sheets hang`);
      same(text(sheet(w, position).firstElementChild), where, `Sheet ${position}'s head`);
    }),
    step(`the panel's sheet of the ${P} reads "(.+)"`, (w, kind) => same(text(sheet(w, 1).children[1]), kind, 'The panel\'s sheet')),
    step(`the panel's sheet of the ${P} shows "(.+)" under "(.+)"`, (w, question, label) => {
      const name = textHolders(sheet(w, 1)).find((node) => text(node) === label) ?? fail(`The panel's sheet has no "${label}"`);
      same(text(name.nextElementSibling), question, `What stands under "${label}"`);
    }),
    step(`the answer field of the ${P} holds "(.+)", under "(.+)" and the hint "(.+)"`, (w, answer, label, hint) => {
      const found = field(w);
      same(found.value, answer, 'The answer field');
      const named = Array.from(found.labels ?? []);
      if (named.length !== 1 || found.hasAttribute('aria-label') || found.hasAttribute('aria-labelledby')) fail('The field is not named by one label');
      const holders = textHolders(named[0]).filter((node) => node !== found);
      const [first, second] = [label, hint].map((spoken) => holders.find((node) => Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '') === spoken)) ?? fail(`The label of the field does not read "${spoken}"`));
      for (const node of [first, second]) if (!after(node, found) || !shown(w, node)) fail('The label and its hint do not stand over the field');
      if (!(first === second || first.contains(second) || after(first, second))) fail('The hint comes before the label');
    }),
    step(`the repository's sheet of the ${P} shows the commit message "(.+)" and the path "(.+)"`, (w, commit, path) => {
      const lines = Array.from(sheet(w, 2).children).map(text);
      for (const wanted of [commit, path]) if (!lines.includes(wanted)) fail(`The repository's sheet does not show "${wanted}"`);
    }),
    step(`line (\\S+) of the repository's file of the ${P} reads "(.+)"`, (w, position, spoken) => same(nth(fileLines(w), position, 'line').text, spoken, `Line ${position}`)),
    step(`the site's sheet of the ${P} reads "(.+)" with "(.+)"`, (w, question, answer) => {
      const found = Array.from(sheet(w, 3).children);
      if (found.length !== 3) fail(`The site's sheet holds ${found.map(text).join(' | ')}`);
      same(text(found[1]), question, 'The question on the site');
      same(text(found[2]), answer, 'The answer on the site');
    }),
    step(`under the sheets the ${P} reads "(.+)"`, (w, note) => same(text(one(moment(w, 4), 'ol').parentElement!.nextElementSibling), note, 'The note under the sheets')),
    step(`the three sheets of the ${P} hang (.+)`, (w, layout) => {
      const list = one(moment(w, 4), 'ol');
      const columns = /grid$/.test(value(w, list, 'display') ?? '') ? Math.max(1, columnsOf(value(w, list, 'grid-template-columns') ?? '')) : 1;
      const rope = one(moment(w, 4), '.md-rope');
      const stretch = (node: Element) => value(w, node, 'content', { pseudo: 'after' }) === '""' && value(w, node, 'display', { pseudo: 'after' }) !== 'none'
        && value(w, node, 'position', { pseudo: 'after' }) === 'absolute' && /\b(solid|dashed|dotted)\b/.test(value(w, node, 'border-top', { pseudo: 'after' }) ?? '');
      if (sheets(w).length !== 3 || sheets(w).some((node) => !shown(w, node))) fail('Three sheets do not hang');
      if (layout === 'side by side from one rope') {
        if (columns !== 3 || !shown(w, rope) || sheets(w).some(stretch)) fail(`${columns} columns, the one rope ${shown(w, rope) ? 'shown' : 'not shown'}, ${sheets(w).filter(stretch).length} stretches of their own`);
      } else if (layout === 'one under the other, each from its own stretch of rope') {
        if (columns !== 1 || shown(w, rope) || !sheets(w).every(stretch)) fail(`${columns} columns, the one rope ${shown(w, rope) ? 'shown' : 'not shown'}, ${sheets(w).filter(stretch).length} stretches of their own`);
      } else fail(`Unknown layout "${layout}"`);
    }),

    // ---------- The live answer ----------
    step(`I replace the answer of the ${P} with (?!"<)(.+)`, (w, list) => replace(w, typedText(list))),
    step(`I replace the answer of the ${P} with "(<typed>)"`, (w, typed) => replace(w, typed)),
    step(`I type an answer of (\\S+) characters in the empty answer field of the ${P}`, (w, count) => {
      const found = typable(w);
      put(w, found, '');
      if (found.maxLength < 0) fail('The field declares no length');
      for (let at = 0; at < Number(count) && found.value.length < found.maxLength; at += 1) put(w, found, `${found.value}${'abcdefghij'[at % 10]}`);
    }),
    step(`the answer field of the ${P} holds (\\S+) characters`, (w, kept) => {
      if (Number(kept) > MATE_ANSWER_LIMIT) fail(`R64 keeps at most ${MATE_ANSWER_LIMIT} characters`);
      if (field(w).value.length !== Number(kept)) fail(`The field holds ${field(w).value.length} characters`);
    }),
    step(`the site's sheet of the ${P} shows an answer of (\\S+) characters`, (w, kept) => {
      same(replyOf(w).textContent ?? '', field(w).value, 'The answer on the site');
      if ((replyOf(w).textContent ?? '').length !== Number(kept)) fail(`The site shows ${(replyOf(w).textContent ?? '').length} characters`);
    }),
    step(`the repository's file of the ${P} shows the former answer struck, marked "-", and then "(.+)" highlighted, marked "\\+"`, (w, answer) => {
      const lines = answerLines(w);
      if (lines.length !== 2) fail(`The answer takes ${lines.length} lines of the file: ${lines.map((item) => item.text).join(' / ')}`);
      const [former, changed] = lines;
      same(former.text, `- ${MATE_FORMER_ANSWER[code(w)]}`, 'The former answer in the file');
      same(changed.text, `+ ${answer}`, 'The new answer in the file');
      if (!struck(w, former.node) || tinted(w, former.node)) fail('The former answer is not struck, or is highlighted');
      if (struck(w, changed.node) || !tinted(w, changed.node)) fail('The new answer is not highlighted, or is struck');
    }),
    step(`the repository's file of the ${P} shows the former answer with no mark and nothing struck`, nothingStruck),
    step(`the site's sheet of the ${P} shows the answer "(.+)"`, (w, answer) => same(text(replyOf(w)), answer, 'The answer on the site')),
    step(`the visitor's piece on the clothesline of the ${P} shows the answer "(.+)"`, (w, answer) => same(text(yours(w)), answer, 'The visitor\'s piece')),
    step(`the repository's file, the site's sheet and the visitor's piece of the ${P} show the characters "(.+)"`, (w, typed) => {
      same(answerLines(w).at(-1)?.text ?? '', `+ ${typed}`, 'The file');
      same(replyOf(w).textContent ?? '', typed, 'The answer on the site');
      same(yours(w).textContent ?? '', typed, 'The visitor\'s piece');
    }),
    step(`what I typed adds no element to the ${P}`, (w) => {
      const before = beforeTyping.get(w) ?? fail('Nothing was typed');
      if (elementsOutsideTheFile(w) !== before) fail(`The page holds ${elementsOutsideTheFile(w) - before} more elements`);
      if (fileLines(w).some((item) => item.node !== fileCode(w) && item.node.children.length)) fail('A line of the file holds an element');
    }),
    step(`no part of the ${P} is a live region`, (w) => {
      const live = all(open(w), 'output, [aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"], [role="timer"], [role="marquee"]');
      if (live.length) fail(`${live[0].outerHTML.slice(0, 80)} is a live region`);
    }),

    // ---------- The clothesline and the pieces ----------
    step(`the visitor's piece on the clothesline of the ${P} reads "(.+)" with "(.+)"`, (w, yours, answer) => {
      const found = Array.from(nth(hungOnLine(w), 1, 'piece').children).map(text);
      if (found.join('|') !== [yours, answer].join('|')) fail(`The visitor's piece reads ${found.join('|')}`);
    }),
    step(`the clothesline of the ${P} holds six pieces`, (w) => {
      if (hungOnLine(w).length !== MATE_CLOTHESLINE.length || MATE_CLOTHESLINE.length !== 6) fail(`${hungOnLine(w).length} pieces hang on the line`);
      for (const item of hungOnLine(w)) if (!shown(w, item)) fail('A piece of the line is not shown');
    }),
    step(`piece (\\S+) on the clothesline of the ${P} is the (.+)`, (w, position, piece) => {
      same(piece, MATE_CLOTHESLINE[Number(position) - 1] ?? '', `R64's piece ${position}`);
      const item = nth(hungOnLine(w), position, 'piece');
      if (piece === 'visitor\'s piece') { if (!item.querySelector('[data-role="answer-shown"]') || item.querySelector('img')) fail('The first piece is not the visitor\'s'); return; }
      const description = one(item, 'img').getAttribute('alt') ?? '';
      const others = Object.entries(MATE_PIECE_WORDS).filter(([, wording]) => wording.test(description)).map(([name]) => name);
      if (others.join() !== piece) fail(`Piece ${position} is described as "${description}"`);
    }),
    step(`the clothesline of the ${P} spans the screen from side to side and slides sideways inside it`, (w) => {
      const region = line(w);
      const box = blockBox(w, region);
      if (Math.abs(box.left) > 1 || Math.abs(box.width - w.media.width) > 1) fail(`The line runs from x ${box.left} to ${box.left + box.width} on a ${w.media.width}px screen`);
      if (!['auto', 'scroll'].includes(value(w, region, 'overflow-x') ?? value(w, region, 'overflow') ?? '')) fail('The line does not slide');
      const strung = Math.max(...all(region, '*').map((node) => lengthDeclared(w, node, 'width') ?? 0));
      if (strung <= w.media.width) fail(`What hangs is ${strung}px wide at most, no wider than the screen`);
    }),
    step(`the clothesline of the ${P} is a region named "(.+)", reached with Tab`, (w, name) => {
      const region = line(w);
      same(region.getAttribute('aria-label') ?? '', name, 'The region\'s name');
      if (region.getAttribute('tabindex') !== '0' || !reachableByTab(w.sheet, region, w.media)) fail('Tab does not reach the line');
    }),
    step(`the (.+) in the (first moment|second moment|clothesline|<place>) of the ${P} is described as "(.+)"`, (w, piece, place, description) => {
      const firstScreen = () => FIRST_SCREEN.find(({ spoken }) => spoken === piece) ?? fail(`Unknown piece "${piece}"`);
      const image = place === 'first moment' ? one(one(hungBox(w), `.${firstScreen().className}`), 'img')
        : place === 'second moment' && piece === 'logo' ? one(moment(w, 2), 'img')
          : place === 'clothesline' ? one(nth(hungOnLine(w), MATE_CLOTHESLINE.indexOf(piece) + 1, 'piece'), 'img') : fail(`The ${place} holds no ${piece}`);
      same(image.getAttribute('alt') ?? '', description, `The description of the ${piece}`);
    }),
    step(`the pieces of the ${P} are the same pictures in both languages`, (w) => {
      const found: Partial<Record<Language, string>> = {};
      open(w);
      h.inBothLanguages(w, (language) => {
        const sources = all(w.document.querySelector('main')!, 'img').map((image) => image.getAttribute('src') ?? '');
        // The addresses are relative to where the site serves the page.
        const folder = new URL(w.dom.window.location.href).pathname.slice(1);
        for (const source of sources) if (!existsSync(normalize(join(folder, source)))) fail(`${source} leads to no file`);
        found[language] = sources.join();
      });
      if (!found.es || found.es !== found.en || found.es.split(',').length !== 9) fail(`The pictures are ${found.es} and ${found.en}`);
    }),
    step(`no piece of the ${P} is a button`, (w) => {
      for (const image of all(open(w), 'main img')) if (image.closest('button, a, [role="button"], [data-role="zoom"], [tabindex="-1"]')) fail(`"${image.getAttribute('alt')}" is a control`);
      if (all(open(w), '[data-role="zoom"]').length) fail('The page enlarges pictures');
    }),

    // ---------- The colophon ----------
    step(`the colophon of the ${P} is headed "(.+)" and reads "(.+)"`, (w, heading, body) => {
      same(text(one(colophon(w), 'h2')), heading, 'The colophon\'s heading');
      same(text(one(colophon(w), 'h2 + p')), body, 'The colophon');
    }),
    step(`the colophon of the ${P} names in one line "(.+)"`, (w, names) => {
      if (!all(colophon(w), 'p').some((node) => text(node) === names && !node.querySelector('br, p, li'))) fail(`No line of the colophon reads "${names}"`);
    }),
    step(`the link of the colophon of the ${P} reads "(.+)" and leads to \\.\\./bdd-pipeline/`, (w, label) => {
      const link = one(colophon(w), 'a');
      same(text(link), label, 'The colophon\'s link');
      same(link.getAttribute('href') ?? '', '../bdd-pipeline/', 'The colophon\'s link leads to');
    }),

    // ---------- Access and motion ----------
    step(`the answer field and the clothesline of the ${P} are reached with Tab and show a visible focus ring when focused`, (w) => {
      for (const [what, node] of [['The answer field', field(w)], ['The clothesline', line(w)]] as const) {
        if (!reachableByTab(w.sheet, node, w.media)) fail(`${what} cannot be reached with Tab`);
        if (!hasFocusRing(w, node)) fail(`${what} shows no focus ring`);
      }
    }),
    step(`I hover over the (flyer|visitor's piece|repository's sheet|<piece>) of the ${P}`, (w, piece) => {
      const node = (swaying[piece] ?? fail(`Unknown piece "${piece}"`))(w);
      if (!shown(w, node)) fail(`The ${piece} is not shown`);
      if (w.sheet.value(node, 'pointer-events', w.media) === 'none') fail(`The pointer goes through the ${piece}`);
      hovered.set(w, node);
    }),
    step(`the (flyer|visitor's piece|repository's sheet|<piece>) under the pointer (sways once|stays still|<motion>)`, (w, piece, motion) => {
      const node = hovered.get(w) ?? fail('Nothing is under the pointer');
      if (node !== swaying[piece]?.(w)) fail(`The ${piece} is not under the pointer`);
      if (motion === 'sways once') swaysOnce(w, node, piece);
      else if (motion === 'stays still') staysStill(w, node, piece);
      else fail(`Unknown motion "${motion}"`);
    })
  ];
}
