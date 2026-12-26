// Where the stylesheet puts the image of the kiosk photo of the Turnero (R51), on its panel and on its project page, and which part
// of the picture shows, worked out from what is declared for the screen of the scenario. jsdom lays nothing out, so this follows CSS
// for the few boxes involved; what depends on how tall a text is (the top of the panel's photo below 960px) is left to the browser QA.
import { join } from 'node:path';
import { splitSpaces, mmToPx, withinAPixel } from '../oracle';
import { column, declaredOn, pixels, sidesIn } from './layout';
import { shownElement } from './pieces';
import { webpSize } from './photo-files';
import type { PortfolioWorld as World } from './world';

const fail = (message: string): never => { throw new Error(message); };
const need = (root: ParentNode, selector: string) => root.querySelector(selector) ?? fail(`Missing ${selector}`);
export const near = (a: number, b: number) => Math.abs(a - b) <= 0.5;

// ---------- Declared lengths ----------

// A value that says something: what `auto` and `none` leave to the browser counts as not declared.
export const set = (w: World, node: Element, property: string) => {
  const value = declaredOn(w, node, property);
  return value === undefined || ['auto', 'none', 'initial', 'unset'].includes(value) ? undefined : value;
};

interface Container { width: number; height: number }

/** A declared length in px: a percentage is of `whole`, container units of `container`, the screen when no box declares one. */
export function measure(w: World, value: string, whole: number, container: Container = w.media): number {
  return pixels(w, value
    .replace(/(-?\d*\.?\d+)mm\b/g, (_, mm) => `${mmToPx(Number(mm))}px`)
    .replace(/(-?\d*\.?\d+)cq([wh])\b/g, (_, share, axis) => `${(Number(share) * (axis === 'w' ? container.width : container.height)) / 100}px`), whole);
}

export const margins = (w: World, node: Element, whole: number) => {
  const sides = sidesIn(w, node, 'margin');
  const read = (value: string) => (value === 'auto' ? undefined : measure(w, value, whole));
  return { top: read(sides.top), right: read(sides.right), bottom: read(sides.bottom), left: read(sides.left) };
};

// Nothing turns, scales or shifts the box away from where the box model puts it; `translate` is read where it is allowed.
const unturned = (w: World, node: Element) => {
  for (const property of ['transform', 'scale', 'rotate', 'zoom']) if (set(w, node, property) !== undefined) fail(`${node.className || node.tagName} declares ${property}: ${set(w, node, property)}`);
};
export const outOfFlow = (w: World, node: Element) => ['absolute', 'fixed'].includes(declaredOn(w, node, 'position') ?? '');

/** A box: its left edge from the screen's, its width and, where the stylesheet settles it, its height. */
interface Rect { left: number; width: number; height?: number }

// The box of the photo inside what holds it: pinned out of the flow by its insets, or a block of the flow, stretched across it.
function photoBox(w: World, box: Element, holder: Rect, align: string | undefined): Rect {
  unturned(w, box);
  if (set(w, box, 'translate') !== undefined) fail('The box of the photo is moved');
  const [width, height, cap] = ['width', 'height', 'max-width'].map((property) => set(w, box, property));
  let found: Rect;
  if (outOfFlow(w, box)) {
    const inset = sidesIn(w, box, 'inset');
    const read = (value: string, whole: number) => (value === 'auto' ? undefined : measure(w, value, whole));
    const [left, right] = [read(inset.left, holder.width), read(inset.right, holder.width)];
    const [top, bottom] = [read(inset.top, holder.height!), read(inset.bottom, holder.height!)];
    const wide = width === undefined ? holder.width - (left ?? 0) - (right ?? 0) : measure(w, width, holder.width);
    const tall = height === undefined ? (top !== undefined && bottom !== undefined ? holder.height! - top - bottom : undefined) : measure(w, height, holder.height!);
    if (top !== 0 && bottom !== 0) fail('The box of the photo stands neither at the top nor at the foot of its panel');
    found = { left: left !== undefined ? holder.left + left : holder.left + holder.width - (right ?? 0) - wide, width: wide, height: tall };
  } else {
    const margin = margins(w, box, holder.width);
    if (width === undefined && align !== undefined && !['normal', 'stretch'].includes(align)) fail(`The box of the photo is not stretched across (${align})`);
    const wide = width === undefined ? holder.width - (margin.left ?? 0) - (margin.right ?? 0) : measure(w, width, holder.width);
    const spare = margin.left === undefined ? (holder.width - wide - (margin.right ?? 0)) / (margin.right === undefined ? 2 : 1) : margin.left;
    found = { left: holder.left + spare, width: wide, height: height === undefined ? undefined : measure(w, height, w.media.height) };
  }
  if (cap !== undefined) found.width = Math.min(found.width, measure(w, cap, holder.width));
  return found;
}

// ---------- The image ----------

/** The photo as a screen draws it: its box, its image and the part of the picture that shows, in the picture's pixels. */
export interface Photo {
  img: Element;
  box: Element;
  rect: Rect;
  /** The image's own box: `left` from the screen's edge, `top` from the photo's box (unknown below 960px on the panel). */
  left: number;
  top: number | undefined;
  width: number;
  height: number;
  /** What `object-fit` crops of the picture. */
  crop: { x: number; y: number; width: number; height: number };
  /** What of the picture shows across, inside the image's box and the screen, and down, inside the box where that is settled. */
  across: { from: number; to: number };
  down: { from: number; to: number };
}

export const fileOf = (img: Element) => join('assets/site', (img.getAttribute('src') ?? '').replace(/\?.*$/, '').split('/').pop()!);

// The proportions a declaration or the markup give the image before its file arrives, width over height.
export function declaredShape(w: World, img: Element): number | undefined {
  const ratio = /^(?:auto )?(\d*\.?\d+)(?: ?\/ ?(\d*\.?\d+))?$/.exec(set(w, img, 'aspect-ratio') ?? '');
  if (ratio) return Number(ratio[1]) / Number(ratio[2] ?? 1);
  const [width, height] = [Number(img.getAttribute('width')), Number(img.getAttribute('height'))];
  return width && height ? width / height : undefined;
}

function position(value: string | undefined): [number, number] {
  const share = (part: string) => ({ left: 0, top: 0, center: 0.5, right: 1, bottom: 1 } as Record<string, number>)[part]
    ?? (/^0(px)?$/.test(part) ? 0 : /%$/.test(part) ? Number(part.slice(0, -1)) / 100 : fail(`object-position "${value}" cannot be read`));
  const [x = '50%', y = '50%'] = splitSpaces(value ?? '');
  return [share(x), share(y)];
}

// The image in its box: as wide as declared, as tall as its proportions make it, placed by its insets or in the flow.
function imageIn(w: World, img: Element, box: Element, rect: Rect): Photo {
  unturned(w, img);
  if (!shownElement(w.sheet, img, w.media)) fail('The photo is not shown');
  const kind = declaredOn(w, box, 'container-type') ?? '';
  const container = { width: /size/.test(kind) ? rect.width : w.media.width, height: kind === 'size' && rect.height !== undefined ? rect.height : w.media.height };
  if (set(w, img, 'height') !== undefined) fail(`The image's height is ${set(w, img, 'height')}, not its own`);
  for (const property of ['min-width', 'min-height', 'max-height']) if (![undefined, '0', '0px'].includes(set(w, img, property))) fail(`The image declares ${property}`);
  const natural = webpSize(fileOf(img));
  const written = set(w, img, 'aspect-ratio');
  // `auto <ratio>` and the markup's own size give way to the file's proportions once it has arrived.
  const shape = written !== undefined && !written.startsWith('auto') ? declaredShape(w, img)! : natural.width / natural.height;
  let width = measure(w, set(w, img, 'width') ?? fail('The image declares no width'), rect.width, container);
  const cap = set(w, img, 'max-width');
  if (cap !== undefined) width = Math.min(width, measure(w, cap, rect.width, container));
  const height = width / shape;
  const margin = margins(w, img, rect.width);
  const [shiftX = '0', shiftY = '0'] = splitSpaces(set(w, img, 'translate') ?? '');
  let left = margin.left ?? 0;
  let top: number | undefined = margin.top ?? 0;
  if (outOfFlow(w, img)) {
    const inset = sidesIn(w, img, 'inset');
    if (inset.left !== 'auto') left += measure(w, inset.left, rect.width, container);
    else if (inset.right !== 'auto') left = rect.width - width - measure(w, inset.right, rect.width, container) - (margin.right ?? 0);
    if (inset.top !== 'auto') top = rect.height === undefined ? undefined : top + measure(w, inset.top, rect.height, container);
    else if (inset.bottom !== 'auto') top = rect.height === undefined ? undefined : rect.height - height - measure(w, inset.bottom, rect.height, container) - (margin.bottom ?? 0);
  }
  left += rect.left + measure(w, shiftX, width);
  if (top !== undefined) top += measure(w, shiftY, height);

  const scale = Math.max(width / natural.width, height / natural.height);
  const [cropWidth, cropHeight] = [width / scale, height / scale];
  const fit = declaredOn(w, img, 'object-fit');
  if (fit !== 'cover' && (!withinAPixel(cropWidth, natural.width) || !withinAPixel(cropHeight, natural.height))) fail(`The image is distorted or letterboxed (object-fit: ${fit ?? 'fill'})`);
  const [shareX, shareY] = position(declaredOn(w, img, 'object-position'));
  const crop = { x: (natural.width - cropWidth) * shareX, y: (natural.height - cropHeight) * shareY, width: cropWidth, height: cropHeight };

  const clips = /hidden|clip/.test(declaredOn(w, box, 'overflow') ?? '');
  const from = Math.max(left, 0, clips ? rect.left : 0);
  const to = Math.min(left + width, w.media.width, clips ? rect.left + rect.width : w.media.width);
  const across = { from: crop.x + ((from - left) / width) * crop.width, to: crop.x + ((to - left) / width) * crop.width };
  let down = { from: crop.y, to: crop.y + crop.height };
  if (top !== undefined && rect.height !== undefined && clips) {
    down = { from: crop.y + (Math.max(-top, 0) / height) * crop.height, to: crop.y + (Math.min(rect.height - top, height) / height) * crop.height };
  }
  return { img, box, rect, left, top, width, height, crop, across, down };
}

/** Where a pixel of the picture lands: x from the screen's left edge, y from the top of the photo's box. */
export const screenX = (photo: Photo, x: number) => photo.left + ((x - photo.crop.x) / photo.crop.width) * photo.width;
export const screenY = (photo: Photo, y: number) => (photo.top ?? fail('Where the photo stands down the screen depends on the text')) + ((y - photo.crop.y) / photo.crop.height) * photo.height;

// ---------- The panel ----------

export function panelOf(w: World) {
  const section = need(w.document, '#turnero');
  const [box, copy] = [need(section, '.work-photo'), need(section, '.work-copy')];
  const sides = sidesIn(w, section, 'padding');
  const padding = { left: measure(w, sides.left, w.media.width), right: measure(w, sides.right, w.media.width), top: measure(w, sides.top, w.media.width) };
  if (box.querySelectorAll('img').length !== 1) fail('The panel\'s photo is not one image');
  return { section, box, copy, img: need(box, 'img'), padding, content: w.media.width - padding.left - padding.right };
}

export function panelPhoto(w: World): Photo {
  const { section, box, img, padding, content } = panelOf(w);
  const pinned = outOfFlow(w, box);
  if (pinned && !['relative', 'absolute'].includes(declaredOn(w, section, 'position') ?? '')) fail('The panel is not the photo\'s containing box');
  // A panel is as tall as the screen (every panel fits one screen).
  const holder = pinned ? { left: 0, width: w.media.width, height: w.media.height } : { left: padding.left, width: content };
  return imageIn(w, img, box, photoBox(w, box, holder, set(w, box, 'align-self') ?? set(w, section, 'align-items')));
}

// The panel's card at the bottom left: across, from the panel's padding, as wide as declared.
export function panelCard(w: World) {
  const { section, copy, padding, content } = panelOf(w);
  const align = set(w, copy, 'align-self') ?? set(w, section, 'align-items');
  if (outOfFlow(w, copy) || !/^(flex-)?start$/.test(align ?? '')) fail('The card is not at the left of the flow');
  const cap = set(w, copy, 'max-width');
  const width = Math.min(measure(w, set(w, copy, 'width') ?? fail('The card declares no width'), content), cap === undefined ? Infinity : measure(w, cap, content));
  const left = padding.left + (margins(w, copy, content).left ?? 0);
  return { left, right: left + width };
}

// ---------- The project page ----------

function pageParts(w: World) {
  const main = column(w);
  const hero = need(w.document, 'main .tn-hero');
  const [box, card] = [need(hero, '.tn-photo'), need(hero, '.tn-card')];
  if (box.querySelectorAll('img').length !== 1) fail('The hero\'s photo is not one image');
  const margin = margins(w, hero, main.content);
  const holder = { left: main.contentLeft + (margin.left ?? 0), width: main.content - (margin.left ?? 0) - (margin.right ?? 0) };
  if (declaredOn(w, hero, 'display') !== 'grid' || set(w, hero, 'grid-template-columns') !== undefined) fail('The hero is not one column');
  return { hero, box, card, img: need(box, 'img'), holder };
}

export function pagePhoto(w: World): Photo {
  const { box, img, holder } = pageParts(w);
  if (outOfFlow(w, box)) fail('The hero\'s photo is out of the flow');
  const rect = photoBox(w, box, holder, set(w, box, 'justify-self'));
  if (rect.height === undefined) fail('The hero\'s photo declares no height');
  return imageIn(w, img, box, rect);
}

// The hero's card: across, inside the hero; down, from the foot of the photo's box, where its negative margin lifts it.
export function pageCard(w: World) {
  const { hero, box, card, holder } = pageParts(w);
  if (outOfFlow(w, card) || set(w, card, 'top') !== undefined || set(w, card, 'translate') !== undefined || !(box.compareDocumentPosition(card) & 4) || set(w, card, 'order') !== undefined) fail('The card does not follow the photo in the flow');
  const margin = margins(w, card, holder.width);
  const width = measure(w, set(w, card, 'width') ?? set(w, card, 'max-width') ?? fail('The card declares no width'), holder.width);
  const left = holder.left + (margin.left ?? fail('The card is not placed from the left'));
  const gap = set(w, hero, 'row-gap') ?? set(w, hero, 'gap');
  const top = photoBox(w, box, holder, undefined).height! + (margin.top ?? 0) + (gap === undefined ? 0 : measure(w, gap, 0));
  return { left, right: left + width, top };
}

// ---------- The photo's place, for the steps of other modules ----------

/** The page's photo edge to edge of the screen. */
export const edgeToEdge = (w: World, photo: Photo) => { if (!near(photo.left, 0) || !near(photo.width, w.media.width)) fail(`The photo goes from x ${photo.left} to ${photo.left + photo.width} on a ${w.media.width}px screen`); };
/** The photo at the right of the screen, beside the card: it may fade out under the card's edge, but its middle is past it. */
export function atTheRight(w: World, photo: Photo, card: { left: number; right: number }) {
  if (!near(photo.left + photo.width, w.media.width)) fail(`The photo ends at x ${photo.left + photo.width}, not at the right edge`);
  if (!(photo.left > card.left && photo.left + photo.width / 2 > card.right)) fail(`The photo starts at x ${photo.left}, not beside the card, which goes from ${card.left} to ${card.right}`);
}
/** The panel from 960px: the photo on its foot at the right, not the whole panel, and beside the card. */
export function kioskAtTheRight(w: World) {
  const photo = panelPhoto(w);
  atTheRight(w, photo, panelCard(w));
  if (photo.top === undefined || !near(photo.top + photo.height, w.media.height)) fail('The photo does not stand on the panel\'s foot');
  if (!(photo.left > 0.5)) fail('The photo covers the whole panel');
}
/** The hero's photo and card, inside the screen's width. */
export function heroPhotoInScreen(w: World) {
  const photo = pagePhoto(w);
  if (photo.left < -0.5 || photo.left + photo.width > w.media.width + 0.5) fail(`The photo goes from x ${photo.left} to ${photo.left + photo.width} on a ${w.media.width}px screen`);
  const card = pageCard(w);
  if (card.left < 0 || card.right > w.media.width) fail(`The card goes from x ${card.left} to ${card.right} on a ${w.media.width}px screen`);
}
