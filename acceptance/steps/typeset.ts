// What the steps of more than one page measure from its stylesheets and the files they load: the typeface and weight a text is
// set in, the colour a part stands on and a label in one colour.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { coloursIn, hexOf, splitList, splitSpaces } from '../oracle';
import { parseStylesheet } from './css';
import { faceOf } from './font-files';
import { createWorld, linkedStyles, placeOf, type PortfolioWorld } from './world';
import type * as Index from './index';

type World = PortfolioWorld;
type Helpers = Pick<typeof Index, 'words' | 'fail' | 'declared' | 'lengthDeclared' | 'chapterColour'>;

// The elements that are not set in the family of what holds them unless a stylesheet says so.
const OWN_FONT = /^(TEXTAREA|INPUT|SELECT|BUTTON|CODE|PRE)$/;
const BOLD_TAGS = /^(B|STRONG|TH|H[1-6])$/;

export function typesetting(h: Helpers) {
  const { words, fail, declared, lengthDeclared } = h;
  const text = (node: Element | null | undefined) => words(node?.textContent ?? '');
  const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
  const value = (w: World, node: Element, property: string) => {
    const found = w.sheet.value(node, property, w.media);
    return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
  };

  const documentFile = (w: World) => (w.kind === 'portfolio' ? 'index.html' : `${placeOf(w.dom.window.location.href).id}/index.html`);
  // Every face the open document's stylesheets declare, with the file each loads.
  const facesOf = (w: World) => linkedStyles(w.document, documentFile(w)).flatMap((sheet) => Array.from(readFileSync(sheet, 'utf8').matchAll(/@font-face\s*\{([^}]*)\}/g), ([, body]) => ({
    family: /font-family:\s*"([^"]+)"/.exec(body)?.[1] ?? '',
    italic: /font-style:\s*italic/.test(body),
    weight: /font-weight:\s*([^;]+?)\s*(;|$)/.exec(body)?.[1] ?? '400',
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
  const weightOf = (w: World, node: Element): number => {
    const named = (found: string) => (found === 'bold' ? 700 : found === 'normal' ? 400 : Number(found));
    for (let at: Element | null = node; at; at = at.parentElement) {
      const own = value(w, at, 'font-weight');
      if (own !== undefined && own !== 'inherit') return named(own);
      const shorthand = value(w, at, 'font');
      if (shorthand !== undefined && shorthand !== 'inherit') return named(splitSpaces(shorthand).find((part) => /^([1-9]00|bold|normal)$/.test(part)) ?? '400');
      if (shorthand === undefined && BOLD_TAGS.test(at.tagName)) return 700;
      if (shorthand === undefined && OWN_FONT.test(at.tagName)) return 400;
    }
    return 400;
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
      // A file may name its optical size or its edition after the family ("DM Sans 9pt", "Atkinson Hyperlegible Next").
      if (named.family !== typeface && !named.family.startsWith(`${typeface} `)) fail(`${what} is set in ${named.family} (${face.file}), not ${typeface}`);
      if (/italic/i.test(named.style) !== face.italic || face.partial) fail(`${face.file} is not the whole ${slanted ? 'italic' : 'upright'} face`);
    }
    return faces;
  };
  const textHolders = (root: ParentNode) => all(root, '*').filter((node) => !node.closest('script, style')
    && Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')));

  // No text of the open document, the one the sentence names, is set in the files of another page.
  const takesNone = (w: World, page: string, id: string, files: string[]) => {
    const where = w.kind === 'portfolio' ? 'portfolio' : `${placeOf(w.dom.window.location.href).id} page`;
    if ((page === 'portfolio') !== (w.kind === 'portfolio') || where === `${id} page`) fail(`The ${page} is not open: this is the ${where}`);
    const banned = new Set(facesOf(w).filter((face) => files.includes(face.file)).map((face) => face.family));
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
  };

  // The solid colour painted under a part: the last layer of the nearest box, itself or above, that paints one.
  const groundOf = (w: World, node: Element, part: string) => {
    const chain: Element[] = [];
    for (let at: Element | null = node; at && at !== w.document.documentElement; at = at.parentElement) chain.push(at);
    const layersOf = (item: Element) => splitList(declared(w, item, 'background') ?? declared(w, item, 'background-color') ?? '');
    const painted = chain.find((item) => coloursIn(layersOf(item).at(-1) ?? '').some((colour) => colour[3] === 1)) ?? fail(`Nothing paints under the ${part}`);
    const last = layersOf(painted).at(-1)!;
    if (/gradient\(/.test(last)) fail(`The ${part} stands on a gradient: ${last}`);
    return { found: hexOf(coloursIn(last)[0]), chain, layersOf };
  };

  // A label in one colour, its parts included, drawing no mark of its own: none of it takes the colour its panel marks its chapter with.
  const oneColourLabel = (w: World, label: Element, id: string) => {
    const parts = [label, ...all(label, '*')];
    const colours = new Set(parts.map((node) => words(w.sheet.resolve(node, w.sheet.inherited(node, 'color', w.media) ?? '', w.media))));
    if (colours.size !== 1) fail(`The label is in ${[...colours].join(' and ')}`);
    for (const node of parts) for (const pseudo of ['before', 'after'] as const) if (![undefined, 'none'].includes(w.sheet.value(node, 'content', w.media, { pseudo }))) fail('The label draws a mark of its own');
    const home = createWorld();
    home.open();
    const chapter = h.chapterColour(home, home.document.querySelector(`#${id} .chapter`) ?? fail('The panel marks no chapter'));
    if ([...colours].map((colour) => colour.toLowerCase()).includes(chapter)) fail(`The label is in the chapter's colour, ${chapter}`);
  };

  return { facesOf, familyOf, italic, weightOf, sizeOf, faceFor, textHolders, takesNone, groundOf, oneColourLabel };
}
