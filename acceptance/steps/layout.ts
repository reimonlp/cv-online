// Widths, places and turns worked out from the stylesheets, for the steps that state them to the pixel (R55, R57). jsdom lays nothing
// out, so this follows the CSS box model for the pieces those steps name: blocks in a column, a single-column grid, and nothing placed
// in a way it cannot read, which fails instead of being guessed.
import { columnsOf, lengthOf, splitList, splitSpaces } from '../oracle';
import { mediaMatches, parseStylesheet, specificity } from './css';
import type { PortfolioWorld as World } from './world';

const fail = (message: string): never => { throw new Error(message); };
const nameOf = (node: Element) => `${node.tagName.toLowerCase()}${node.className ? `.${String(node.className).split(' ').join('.')}` : ''}`;

export const declaredOn = (w: World, node: Element, property: string) => {
  const value = w.sheet.value(node, property, w.media);
  return value === undefined ? undefined : w.sheet.resolve(node, value, w.media).replace(/\s+/g, ' ').trim();
};

const parsed = new Map<string, ReturnType<typeof parseStylesheet>>();
const rulesOf = (source: string) => parsed.get(source) ?? parsed.set(source, parseStylesheet(source)).get(source)!;

export interface Sides { top: string; right: string; bottom: string; left: string }
// What the browser gives a box before the site's stylesheets say anything.
const USER_AGENT: Record<string, Sides> = { 'margin FIGURE': { top: '16px', right: '40px', bottom: '16px', left: '40px' } };
const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/** The four sides of a node's margin, padding or inset, the shorthands and longhands applied in the cascade's order. */
export function sidesIn(w: World, node: Element, property: 'margin' | 'padding' | 'inset'): Sides {
  const matching = rulesOf(w.cssSource)
    .filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media)))
    .flatMap((rule) => {
      const weights = rule.selectors.filter((selector) => { try { return !/::?(before|after)\s*$/.test(selector) && node.matches(selector); } catch { return false; } }).map(specificity);
      return weights.length ? [{ rule, weight: Math.max(...weights) }] : [];
    });
  const found = matching.flatMap(({ rule, weight }) => Array.from(rule.declarations, ([name, declaration]) => ({ name, declaration, weight, order: rule.order })));
  found.sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
  const unset = property === 'inset' ? 'auto' : '0';
  const sides: Sides = { ...(USER_AGENT[`${property} ${node.tagName}`] ?? { top: unset, right: unset, bottom: unset, left: unset }) };
  for (const { name, declaration } of found) {
    const parts = () => splitSpaces(w.sheet.resolve(node, declaration.value, w.media).replace(/\s+/g, ' ').trim());
    if (name === property) {
      const [a, b = a, c = a, d = b] = parts();
      Object.assign(sides, { top: a, right: b, bottom: c, left: d });
    } else if (name === `${property}-inline` || name === `${property}-block`) {
      const [a, b = a] = parts();
      Object.assign(sides, name.endsWith('inline') ? { left: a, right: b } : { top: a, bottom: b });
    } else {
      // The longhands of `inset` are the bare names of the sides.
      const side = SIDES.find((item) => name === (property === 'inset' ? item : `${property}-${item}`));
      if (side) sides[side] = parts().join(' ');
    }
  }
  return sides;
}

/** A length of the stylesheet in px: a percentage is of `whole`, and `em` of the text size given. */
export function pixels(w: World, value: string, whole: number, em?: number): number {
  let text = value.replace(/(-?\d*\.?\d+)%/g, (_, share) => `${(Number(share) * whole) / 100}px`);
  if (em !== undefined) text = text.replace(/(-?\d*\.?\d+)em\b/g, (_, size) => `${Number(size) * em}px`);
  return lengthOf(text === '0' ? '0px' : text, w.media) ?? fail(`The length "${value}" cannot be decided`);
}

/** The width an image's `sizes` promise on this screen: the first of its lengths whose condition holds. */
export const promisedBy = (w: World, sizes: string) => {
  for (const item of splitList(sizes)) {
    const [, condition, length] = /^((?:\([^()]*\)(?:\s+and\s+)?)*)\s*(.+)$/.exec(item)!;
    if (!condition.trim() || mediaMatches(condition.trim(), w.media)) return pixels(w, length, w.media.width);
  }
  return fail(`No length of "${sizes}" holds on this screen`);
};

/** A box's border box: its left edge from the screen's, and its widths. */
export interface Box { left: number; width: number; content: number; contentLeft: number }

const unplaced = (w: World, node: Element) => {
  for (const property of ['transform', 'translate', 'scale', 'rotate', 'zoom']) {
    const value = declaredOn(w, node, property);
    if (value !== undefined && value !== 'none') fail(`${nameOf(node)} declares ${property}: ${value}, so where it stands cannot be decided`);
  }
  if (/left|right/.test(declaredOn(w, node, 'float') ?? '')) fail(`${nameOf(node)} floats`);
  if (['absolute', 'fixed'].includes(declaredOn(w, node, 'position') ?? '')) fail(`${nameOf(node)} is out of the flow`);
  if (['left', 'right', 'inset'].some((property) => !['auto', undefined].includes(declaredOn(w, node, property)))) fail(`${nameOf(node)} is moved sideways`);
};

/** The page's column: `main`, centred, as wide as the screen up to its cap, less its padding. */
export function column(w: World): Box {
  const main = w.document.querySelector('main') ?? fail('The page has no main');
  const cap = declaredOn(w, main, 'max-width');
  const width = cap === undefined || cap === 'none' ? w.media.width : Math.min(w.media.width, pixels(w, cap, w.media.width));
  const padding = sidesIn(w, main, 'padding');
  const [start, end] = [pixels(w, padding.left, width), pixels(w, padding.right, width)];
  const left = (w.media.width - width) / 2;
  return { left, width, content: width - start - end, contentLeft: left + start };
}

// The size of text a box declares for itself, in px. `cqi` with no container to measure is a share of the screen's width.
const emOf = (w: World, node: Element) =>
  pixels(w, (declaredOn(w, node, 'font-size') ?? fail(`${nameOf(node)} declares no size of text`)).replace(/cqi\b/g, 'vw'), 0);

/** The width of a border on one side, snapped to whole pixels as the browser draws it. */
export function borderIn(w: World, node: Element, side: 'left' | 'right' | 'top' | 'bottom', em?: number): number {
  const value = declaredOn(w, node, `border-${side}`) ?? declaredOn(w, node, 'border') ?? '';
  const written = declaredOn(w, node, `border-${side}-width`) ?? declaredOn(w, node, 'border-width') ?? splitSpaces(value).find((part) => /^-?\d*\.?\d+(px|em)?$/.test(part));
  if (!written || /\bnone\b/.test(value)) return 0;
  const width = pixels(w, written, 0, em ?? (/\dem$/.test(written) ? emOf(w, node) : undefined));
  return width > 0 && width < 1 ? 1 : Math.floor(width);
}

/** The border box of a node in the page's column: the width it takes and where it starts. */
export function boxIn(w: World, node: Element): Box {
  if (node.tagName === 'MAIN') return column(w);
  const holder = node.parentElement ?? fail(`${nameOf(node)} is not in main`);
  const parent = boxIn(w, holder);
  const display = declaredOn(w, holder, 'display') ?? '';
  if (/flex$/.test(display) || (/grid$/.test(display) && columnsOf(declaredOn(w, holder, 'grid-template-columns') ?? '') > 1)) {
    fail(`${nameOf(holder)} lays its pieces side by side, so the width of ${nameOf(node)} cannot be decided`);
  }
  unplaced(w, node);
  const margin = sidesIn(w, node, 'margin');
  const auto = { left: margin.left === 'auto', right: margin.right === 'auto' };
  const [before, after] = [auto.left ? 0 : pixels(w, margin.left, parent.content), auto.right ? 0 : pixels(w, margin.right, parent.content)];
  const value = (property: string) => {
    const found = declaredOn(w, node, property);
    return found === undefined || found === 'auto' || found === 'none' ? undefined : pixels(w, found, parent.content);
  };
  const declared = value('width');
  const centred = /grid$/.test(display) && !['normal', 'stretch', undefined].includes(declaredOn(w, holder, 'justify-items'));
  if (declared === undefined && (centred || auto.left || auto.right)) fail(`${nameOf(node)} is as wide as its content`);
  let width = declared ?? parent.content - before - after;
  width = Math.max(Math.min(width, value('max-width') ?? Infinity), value('min-width') ?? 0);
  const padding = sidesIn(w, node, 'padding');
  const inner = width - pixels(w, padding.left, parent.content) - pixels(w, padding.right, parent.content) - borderIn(w, node, 'left') - borderIn(w, node, 'right');
  const spare = parent.content - width - before - after;
  const shift = centred || (auto.left && auto.right) ? spare / 2 : auto.left ? spare : 0;
  const left = parent.contentLeft + before + shift;
  return { left, width, content: inner, contentLeft: left + pixels(w, padding.left, parent.content) + borderIn(w, node, 'left') };
}

/** The site's window frame as it is drawn: its size of text, its borders, its header's height and the box of its capture. */
export function windowIn(w: World, browser: Element) {
  const box = boxIn(w, browser);
  for (let at = browser.parentElement; at; at = at.parentElement) if (declaredOn(w, at, 'container-type')) fail('The window stands in a container');
  const em = emOf(w, browser);
  const [left, right, top] = (['left', 'right', 'top'] as const).map((side) => borderIn(w, browser, side, em));
  const bar = browser.querySelector(':scope > .bar') ?? fail('The window has no header');
  const address = bar.querySelector('.addr') ?? fail('The window\'s header has no address');
  const [barPadding, addressPadding] = [sidesIn(w, bar, 'padding'), sidesIn(w, address, 'padding')];
  const line = /\/\s*(\d*\.?\d+)/.exec(declaredOn(w, address, 'font') ?? '')?.[1] ?? '1.2';
  const header = [barPadding.top, barPadding.bottom, addressPadding.top, addressPadding.bottom].reduce((sum, side) => sum + pixels(w, side, 0, em), Number(line) * em)
    + borderIn(w, bar, 'bottom', em);
  return { box, header, top, image: box.width - left - right, imageLeft: box.left + left };
}

export interface Turns { x: number; y: number; z: number }
const degrees = (text: string) => Number(/^\s*(-?\d*\.?\d+)deg\s*$/.exec(text)?.[1] ?? (/^\s*0\s*$/.test(text) ? 0 : fail(`"${text}" is not an angle in degrees`)));

/** The turns a node is drawn at, in degrees: its own `rotate` and `transform` and those of what holds it inside main. */
export function turnsOf(w: World, node: Element): Turns {
  const turns: Turns = { x: 0, y: 0, z: 0 };
  for (let at: Element | null = node; at && at.tagName !== 'MAIN'; at = at.parentElement) {
    const own = declaredOn(w, at, 'rotate');
    if (own !== undefined && own !== 'none') {
      const [, axis = 'z', angle] = /^(?:([xyz]) )?(\S+)$/.exec(own) ?? fail(`rotate: ${own} cannot be read`);
      turns[axis as keyof Turns] += degrees(angle);
    }
    const transform = declaredOn(w, at, 'transform');
    if (transform === undefined || transform === 'none') continue;
    for (const [, call, args] of transform.matchAll(/([\w-]+)\(((?:[^()]|\([^()]*\))*)\)/g)) {
      const axis = /^rotate([XYZ]?)$/.exec(call)?.[1];
      if (axis !== undefined) turns[(axis.toLowerCase() || 'z') as keyof Turns] += degrees(splitList(args)[0]);
      else if (!/^translate[XYZ]?$|^translate3d$|^perspective$/.test(call)) fail(`transform: ${transform} cannot be read as a turn`);
    }
  }
  return turns;
}
