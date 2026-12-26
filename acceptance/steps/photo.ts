// The kiosk photo of the Turnero (R51), on its panel and on its project page: where the stylesheet puts the image and which part of
// the picture shows, worked out from what is declared for the screen of the scenario. jsdom lays nothing out, so this follows CSS for
// the few boxes involved; what depends on how tall a text is (the top of the panel's photo below 960px) is left to the browser QA.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { projectPage } from '../../src/core/pages.mjs';
import { BUILD } from '../../src/core/rules.mjs';
import { FORMER_KIOSK_PHOTOS, KIOSK_AREAS, KIOSK_PHOTO, PRINTED_PHOTO_MM, coloursIn, fadesOf, hexOf, kioskPart, mmToPx, splitList, splitSpaces, widthDownloaded, withinAPixel, type Edge } from '../oracle';
import { builtFile, openBuilt } from './built';
import { createStylesheet, mediaMatches, parseStylesheet, specificity } from './css';
import { column, declaredOn, pixels, sidesIn } from './layout';
import { shownElement } from './pieces';
import { SITE_ADDRESS, linkedStyles, type PortfolioWorld as World } from './world';

const fail = (message: string): never => { throw new Error(message); };
const need = (root: ParentNode, selector: string) => root.querySelector(selector) ?? fail(`Missing ${selector}`);
const near = (a: number, b: number) => Math.abs(a - b) <= 0.5;
const PANEL = 'Turnero del CED panel';
const PAGE = 'Turnero project page';

// ---------- Files ----------

/** The pixels a WebP file holds, from its header: lossy, lossless or extended. */
export const webpSize = (file: string) => {
  const bytes = readFileSync(file);
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8L') return { width: (bytes.readUInt32LE(21) & 0x3fff) + 1, height: ((bytes.readUInt32LE(21) >>> 14) & 0x3fff) + 1 };
  return kind === 'VP8X' ? { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 } : fail(`${file} is no WebP image`);
};

// The pixels a JPEG file holds, from its frame header.
const jpegSize = (file: string) => {
  const bytes = readFileSync(file);
  if (bytes.readUInt16BE(0) !== 0xffd8) fail(`${file} is no JPEG image`);
  for (let at = 2; at + 8 < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const marker = bytes[at + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
  }
  return fail(`${file} has no frame header`);
};

// ---------- Declared lengths ----------

// A value that says something: what `auto` and `none` leave to the browser counts as not declared.
const set = (w: World, node: Element, property: string) => {
  const value = declaredOn(w, node, property);
  return value === undefined || ['auto', 'none', 'initial', 'unset'].includes(value) ? undefined : value;
};

interface Container { width: number; height: number }

/** A declared length in px: a percentage is of `whole`, container units of `container`, the screen when no box declares one. */
function measure(w: World, value: string, whole: number, container: Container = w.media): number {
  return pixels(w, value
    .replace(/(-?\d*\.?\d+)mm\b/g, (_, mm) => `${mmToPx(Number(mm))}px`)
    .replace(/(-?\d*\.?\d+)cq([wh])\b/g, (_, share, axis) => `${(Number(share) * (axis === 'w' ? container.width : container.height)) / 100}px`), whole);
}

const margins = (w: World, node: Element, whole: number) => {
  const sides = sidesIn(w, node, 'margin');
  const read = (value: string) => (value === 'auto' ? undefined : measure(w, value, whole));
  return { top: read(sides.top), right: read(sides.right), bottom: read(sides.bottom), left: read(sides.left) };
};

// Nothing turns, scales or shifts the box away from where the box model puts it; `translate` is read where it is allowed.
const unturned = (w: World, node: Element) => {
  for (const property of ['transform', 'scale', 'rotate', 'zoom']) if (set(w, node, property) !== undefined) fail(`${node.className || node.tagName} declares ${property}: ${set(w, node, property)}`);
};
const outOfFlow = (w: World, node: Element) => ['absolute', 'fixed'].includes(declaredOn(w, node, 'position') ?? '');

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

const fileOf = (img: Element) => join('assets/site', (img.getAttribute('src') ?? '').replace(/\?.*$/, '').split('/').pop()!);

// The proportions a declaration or the markup give the image before its file arrives, width over height.
function declaredShape(w: World, img: Element): number | undefined {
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
const screenX = (photo: Photo, x: number) => photo.left + ((x - photo.crop.x) / photo.crop.width) * photo.width;
const screenY = (photo: Photo, y: number) => (photo.top ?? fail('Where the photo stands down the screen depends on the text')) + ((y - photo.crop.y) / photo.crop.height) * photo.height;

// ---------- The panel ----------

function panelOf(w: World) {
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
function panelCard(w: World) {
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
function pageCard(w: World) {
  const { hero, box, card, holder } = pageParts(w);
  if (outOfFlow(w, card) || set(w, card, 'top') !== undefined || set(w, card, 'translate') !== undefined || !(box.compareDocumentPosition(card) & 4) || set(w, card, 'order') !== undefined) fail('The card does not follow the photo in the flow');
  const margin = margins(w, card, holder.width);
  const width = measure(w, set(w, card, 'width') ?? set(w, card, 'max-width') ?? fail('The card declares no width'), holder.width);
  const left = holder.left + (margin.left ?? fail('The card is not placed from the left'));
  const gap = set(w, hero, 'row-gap') ?? set(w, hero, 'gap');
  const top = photoBox(w, box, holder, undefined).height! + (margin.top ?? 0) + (gap === undefined ? 0 : measure(w, gap, 0));
  return { left, right: left + width, top };
}

// ---------- The built site ----------

/** A page of the built site on the scenario's screen, read with the stylesheets it links. */
function builtView(w: World, id: 'turnero' | null, language: 'es' | 'en' = 'es'): World {
  const page = openBuilt(w, { id, address: `${SITE_ADDRESS}${language}/${id ? `${id}/` : ''}`, from: null, transition: false });
  const cssSource = linkedStyles(page.document, builtFile(id, language)).map((file) => readFileSync(file, 'utf8')).join('\n');
  return { ...w, dom: page.dom, document: page.document, cssSource, sheet: createStylesheet(cssSource), kind: id ? 'page' : 'portfolio' };
}

/** The kiosk photo of the built panel and of the built project page, with the view each was read in. */
const bothPhotos = (w: World) => [
  { place: PANEL, view: builtView(w, null) },
  { place: PAGE, view: builtView(w, 'turnero') }
].map(({ place, view }) => ({ place, view, photo: (place === PANEL ? panelPhoto : pagePhoto)(view) }));

// The file an address of a built page leads to, from the repository's root: the path the site serves it at.
const shipped = (page: string, address: string) => normalize(join(dirname(page), address.replace(/\?.*$/, ''))).replace(`${BUILD.outputDir}/`, '');
const candidatesOf = (img: Element) => (img.getAttribute('srcset') ?? '').split(',').filter((part) => part.trim()).map((part) => {
  const [address, width] = part.trim().split(/\s+/);
  return { address, width: Number(/^(\d+)w$/.exec(width ?? '')?.[1] ?? fail(`"${part}" gives no width`)) };
});

// What the `sizes` of an image promise on a screen: the length of the first condition that holds.
function promised(w: World, img: Element) {
  for (const entry of splitList(img.getAttribute('sizes') ?? fail('The image promises no sizes'))) {
    const [, condition, length] = /^(\(.*\)\s+)?([^()]+|[a-z]+\(.*\))$/.exec(entry) ?? fail(`sizes "${entry}" cannot be read`);
    if (!condition || mediaMatches(condition.trim(), w.media)) return measure(w, length, w.media.width);
  }
  return fail('No entry of sizes holds on this screen');
}

// The files the data of the project page names, its screens.
const pageFiles = () => {
  const found: string[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') {
      const { src } = node as { src?: unknown };
      if (typeof src === 'string') found.push(src);
      Object.values(node).forEach(walk);
    }
  };
  walk(projectPage('turnero'));
  return found;
};

// ---------- What the stylesheet draws over, under and at the edges of the photo ----------

const parsed = new Map<string, ReturnType<typeof parseStylesheet>>();
// A property of the layer a stylesheet draws before or after a node, as its cascade gives it.
function layerValue(w: World, node: Element, pseudo: 'before' | 'after', property: string) {
  const rules = parsed.get(w.cssSource) ?? parsed.set(w.cssSource, parseStylesheet(w.cssSource)).get(w.cssSource)!;
  const tail = new RegExp(`::?${pseudo}\\s*$`);
  const found = rules
    .filter((rule) => rule.declarations.has(property) && rule.conditions.every((condition) => mediaMatches(condition, w.media)))
    .flatMap((rule) => rule.selectors
      .filter((selector) => { try { return tail.test(selector) && node.matches(selector.replace(tail, '') || '*'); } catch { return false; } })
      .map((selector) => ({ declaration: rule.declarations.get(property)!, weight: specificity(selector), order: rule.order })));
  found.sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
  const value = found.at(-1)?.declaration.value;
  return value === undefined ? undefined : w.sheet.resolve(node, value, w.media).replace(/\s+/g, ' ').trim();
}

const paints = (value: string | undefined) => value !== undefined && (/url\(/.test(value) || coloursIn(value).some((colour) => colour[3] > 0));
const GROUNDS = ['background', 'background-color', 'background-image'];
const layerDrawn = (w: World, node: Element, pseudo: 'before' | 'after') => ![undefined, 'none'].includes(layerValue(w, node, pseudo, 'content'))
  && layerValue(w, node, pseudo, 'display') !== 'none' && GROUNDS.some((property) => paints(layerValue(w, node, pseudo, property)));
const fills = (w: World, node: Element) => GROUNDS.map((property) => declaredOn(w, node, property)).filter(paints);

// The fades of a mask value: several layers only keep each other's fades where they are intersected.
function fadesIn(mask: string | undefined, composite: string | undefined) {
  if (mask === undefined || mask === 'none') return [];
  const layers = splitList(mask);
  if (layers.length > 1 && composite !== 'intersect') fail(`The layers of the mask are not intersected (mask-composite: ${composite ?? 'add'})`);
  return layers.flatMap((layer) => fadesOf(layer) ?? fail(`The mask "${layer}" cannot be read as a fade`));
}
const maskOf = (w: World, node: Element) => declaredOn(w, node, 'mask') ?? declaredOn(w, node, 'mask-image') ?? declaredOn(w, node, '-webkit-mask-image');
const photoFades = (w: World, photo: Photo) => fadesIn(maskOf(w, photo.img), declaredOn(w, photo.img, 'mask-composite'));

/** A fade takes nothing of the queues or of the title (R51: nothing over them, and each in sight). */
function fadesShortOfTheQueues(photo: Photo, fades: { edge: Edge; share: number }[]) {
  const { crop } = photo;
  for (const { edge, share } of fades) {
    for (const [piece, area] of Object.entries(KIOSK_AREAS)) {
      const reaches = { left: crop.x + share * crop.width > area.left, right: crop.x + (1 - share) * crop.width < area.right, top: crop.y + share * crop.height > area.top, foot: crop.y + (1 - share) * crop.height < area.bottom }[edge];
      if (reaches) fail(`The fade at the ${edge} reaches the ${piece}`);
    }
  }
}
const fadesAt = (w: World, photo: Photo, edges: Edge[]) => {
  const fades = photoFades(w, photo);
  const found = fades.map((fade) => fade.edge);
  for (const edge of edges) if (!found.includes(edge)) fail(`The photo does not fade at its ${edge} (mask: ${maskOf(w, photo.img) ?? 'none'})`);
  fadesShortOfTheQueues(photo, fades);
  return found;
};

// The ground under the photo: the box's own, or a layer drawn before its image.
function groundOf(w: World, photo: Photo) {
  const own = fills(w, photo.box).find((value) => /radial-gradient/.test(value!));
  if (own !== undefined) return { background: own, mask: maskOf(w, photo.box), composite: declaredOn(w, photo.box, 'mask-composite'), layer: false };
  const layer = (property: string) => layerValue(w, photo.box, 'before', property);
  if (!layerDrawn(w, photo.box, 'before')) fail('Nothing draws a ground behind the photo');
  if (!['relative', 'absolute'].includes(declaredOn(w, photo.img, 'position') ?? '') || Number(layer('z-index') ?? 0) > 0) fail('The ground is drawn over the photo');
  return { background: layer('background') ?? layer('background-image') ?? '', mask: layer('mask') ?? layer('mask-image'), composite: layer('mask-composite'), layer: true };
}
function radialOf(w: World, photo: Photo, colours: string[]) {
  const gradient = splitList(groundOf(w, photo).background).find((layer) => layer.startsWith('radial-gradient(')) ?? fail('The ground is no radial gradient');
  const found = coloursIn(gradient);
  if (found.some((colour) => colour[3] !== 1) || JSON.stringify(found.map(hexOf)) !== JSON.stringify(colours.map((colour) => colour.toLowerCase()))) fail(`The ground is "${gradient}", not ${colours.join(', ')}`);
}

// ---------- The photo's place, for the steps of other modules ----------

/** The page's photo edge to edge of the screen. */
const edgeToEdge = (w: World, photo: Photo) => { if (!near(photo.left, 0) || !near(photo.width, w.media.width)) fail(`The photo goes from x ${photo.left} to ${photo.left + photo.width} on a ${w.media.width}px screen`); };
/** The photo at the right of the screen, beside the card: it may fade out under the card's edge, but its middle is past it. */
function atTheRight(w: World, photo: Photo, card: { left: number; right: number }) {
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

// ---------- Steps ----------

type Side = 'left' | 'right' | 'above' | 'below' | 'behind';

export function photoSteps({ arrange }: { arrange: (w: World, first: Element, second: Element) => Side }) {
  // The printed photo: the panel's box and image, both in the flow of the sheet.
  const printed = (w: World) => {
    if (w.media.type !== 'print') fail('The portfolio is not being printed');
    return { ...panelOf(w), photo: panelPhoto(w) };
  };

  return [
    { pattern: /^the kiosk photo of the Turnero project page's hero stands (edge to edge of the screen|at the right, beside the card|<place>)$/, run: (w: World, place: string) => {
      if (place === 'edge to edge of the screen') edgeToEdge(w, pagePhoto(w));
      else if (place === 'at the right, beside the card') atTheRight(w, pagePhoto(w), pageCard(w));
      else fail(`Unknown place "${place}"`);
    } },
    { pattern: /^the kiosk photo of the Turnero project page's hero fades into the page at its foot$/, run: (w: World) => { fadesAt(w, pagePhoto(w), ['foot']); } },

    { pattern: /^the Turnero del CED panel and the Turnero project page show the same part of the kiosk photo across, from x (.+) to x (.+) of the picture$/, run: (w: World, from: string, to: string) => {
      const part = kioskPart(w.media.width);
      if (Number(from) !== part.from || Number(to) !== part.to) fail(`R51 shows x ${part.from} to ${part.to} on a ${w.media.width}px screen, not ${from} to ${to}`);
      for (const { place, photo } of bothPhotos(w)) {
        if (!withinAPixel(photo.across.from, part.from) || !withinAPixel(photo.across.to, part.to)) fail(`The ${place} shows x ${photo.across.from.toFixed(1)} to ${photo.across.to.toFixed(1)}, not ${part.from} to ${part.to}`);
      }
    } },
    { pattern: /^the kiosk photo of the Turnero del CED panel has the shape of that part before its file has loaded$/, run: (w: World) => {
      const view = builtView(w, null);
      const { img } = panelPhoto(view);
      const part = kioskPart(w.media.width);
      const shape = declaredShape(view, img) ?? fail('Nothing gives the image its proportions before its file arrives');
      if (!withinAPixel(shape * KIOSK_PHOTO.height, part.to - part.from)) fail(`Before it loads the image is ${(shape * KIOSK_PHOTO.height).toFixed(0)} by ${KIOSK_PHOTO.height}, not ${part.to - part.from}`);
    } },
    { pattern: /^the part of the kiosk photo that the Turnero del CED panel and the Turnero project page show holds the (.+), at x (.+) to (.+) and y (.+) to (.+) of the picture$/, run: (w: World, piece: string, left: string, right: string, top: string, bottom: string) => {
      const area = KIOSK_AREAS[piece] ?? fail(`Unknown piece "${piece}"`);
      if ([left, right, top, bottom].join() !== [area.left, area.right, area.top, area.bottom].join()) fail(`R51 puts the ${piece} at x ${area.left} to ${area.right} and y ${area.top} to ${area.bottom}`);
      for (const { place, photo: { across, down } } of bothPhotos(w)) {
        if (across.from > area.left || across.to < area.right || down.from > area.top || down.to < area.bottom) fail(`The ${place} shows x ${across.from.toFixed(0)} to ${across.to.toFixed(0)} and y ${down.from.toFixed(0)} to ${down.to.toFixed(0)}, which cuts the ${piece}`);
      }
    } },
    { pattern: /^the Turnero del CED panel and the Turnero project page show the kiosk photo (.+), and no other photo of the kiosk$/, run: (w: World, file: string) => {
      if (file !== KIOSK_PHOTO.file) fail(`R51's photo of the kiosk is ${KIOSK_PHOTO.file}, not ${file}`);
      const screens = pageFiles().filter((src) => src !== file);
      for (const language of ['es', 'en'] as const) {
        for (const id of [null, 'turnero'] as const) {
          const view = builtView(w, id, language);
          const photos = Array.from(view.document.querySelectorAll(id ? 'main .tn-hero img' : '#turnero img')).map((img) => shipped(builtFile(id, language), img.getAttribute('src') ?? ''));
          if (photos.length !== 1 || photos[0] !== file) fail(`The ${id ? PAGE : PANEL} in ${language} shows ${JSON.stringify(photos)}`);
          const others = Array.from(view.document.querySelectorAll('img'))
            .map((img) => ({ img, src: shipped(builtFile(id, language), img.getAttribute('src') ?? '') }))
            .filter(({ img, src }) => (/turnero-(kiosk|ced)/.test(src) || (id && /\/turnero-/.test(src)) || img.closest('#turnero')) && src !== file && !screens.includes(src));
          const again = Array.from(view.document.querySelectorAll('img')).filter((img) => shipped(builtFile(id, language), img.getAttribute('src') ?? '') === file);
          if (others.length || again.length !== 1) fail(`Another photo of the kiosk shows in ${language}: ${JSON.stringify([...others.map((found) => found.src), `${again.length} times ${file}`])}`);
          if (/turnero-(kiosk|ced)/.test(view.cssSource)) fail('A stylesheet draws a photo of the kiosk');
        }
      }
    } },
    { pattern: /^(\S+) is (.+) by (.+) pixels, with a copy (.+) pixels wide$/, run: (w: World, file: string, width: string, height: string, copy: string) => {
      const wanted = [KIOSK_PHOTO.width, KIOSK_PHOTO.height, KIOSK_PHOTO.copy];
      if ([width, height, copy].join() !== wanted.join()) fail(`R51 asks for ${wanted.join(' by ')}, not ${[width, height, copy].join(' by ')}`);
      const narrow = file.replace(/\.webp$/, `-${copy}.webp`);
      for (const root of ['.', BUILD.outputDir]) {
        const [full, small] = [webpSize(join(root, file)), webpSize(join(root, narrow))];
        if (full.width !== Number(width) || full.height !== Number(height)) fail(`${file} is ${full.width} by ${full.height}`);
        if (small.width !== Number(copy) || !withinAPixel(small.height, (Number(copy) * Number(height)) / Number(width))) fail(`${narrow} is ${small.width} by ${small.height}, not the same picture ${copy} wide`);
      }
      for (const { place, photo } of bothPhotos(w)) {
        const id = place === PAGE ? 'turnero' : null;
        const offered = candidatesOf(photo.img).map((item) => `${shipped(builtFile(id, 'es'), item.address)} ${item.width}`).sort();
        const both = [`${narrow} ${copy}`, `${file} ${width}`].sort();
        if (JSON.stringify(offered) !== JSON.stringify(both)) fail(`The ${place} offers ${JSON.stringify(offered)}`);
      }
    } },
    { pattern: /^dist\/ does not ship (.+)$/, run: (_: World, file: string) => {
      if (!FORMER_KIOSK_PHOTOS.includes(file)) fail(`${file} is no file of the former photo`);
      if (!existsSync(join(BUILD.outputDir, KIOSK_PHOTO.file))) fail('dist/ does not ship the photo either: is it built?');
      if (existsSync(join(BUILD.outputDir, file))) fail(`dist/ ships ${file}`);
    } },
    { pattern: /^the Turnero del CED panel and the Turnero project page download the kiosk photo (.+) pixels wide$/, run: (w: World, width: string) => {
      for (const { place, view, photo } of bothPhotos(w)) {
        const offered = candidatesOf(photo.img).map((item) => item.width);
        const asked = promised(view, photo.img) * w.density;
        const found = widthDownloaded(offered, asked);
        if (found !== Number(width)) fail(`The ${place} asks for ${asked.toFixed(0)}px and downloads the file ${found} wide, not ${width}`);
      }
    } },
    { pattern: /^the six queues of the kiosk photo of the (.+) stand (at the right of|above|<where>) its card$/, run: (w: World, place: string, where: string) => {
      if (place !== PANEL && place !== PAGE) fail(`Unknown place "${place}"`);
      const view = builtView(w, place === PAGE ? 'turnero' : null);
      const photo = (place === PAGE ? pagePhoto : panelPhoto)(view);
      const queues = KIOSK_AREAS['icons and names of the six queues'];
      const [left, right] = [screenX(photo, queues.left), screenX(photo, queues.right)];
      if (left < 0 || right > w.media.width || photo.across.from > queues.left || photo.across.to < queues.right || photo.down.from > queues.top || photo.down.to < queues.bottom) fail(`The queues of the ${place} are not whole on the screen`);
      if (where === 'at the right of') {
        const card = (place === PAGE ? pageCard : panelCard)(view);
        if (left < card.right) fail(`The queues of the ${place} start at x ${left.toFixed(0)}, under the card, which ends at ${card.right.toFixed(0)}`);
      } else if (where === 'above') {
        if (place !== PAGE) fail('How tall the panel\'s card is depends on its text');
        const card = pageCard(view);
        const foot = screenY(photo, queues.bottom);
        if (foot > card.top) fail(`The queues end at y ${foot.toFixed(0)}, under the card, which starts at ${card.top.toFixed(0)}`);
      } else fail(`Unknown side "${where}"`);
    } },

    { pattern: /^the Turnero del CED photo stands at the right of its panel, on its foot, and does not cover the whole panel$/, run: (w: World) => kioskAtTheRight(w) },
    { pattern: /^the Turnero del CED photo fades at its left and at its top$/, run: (w: World) => {
      const found = fadesAt(w, panelPhoto(w), ['left', 'top']);
      if (found.length !== 2) fail(`The photo fades at its ${found.join(', ')}`);
    } },
    { pattern: /^the ground behind the Turnero del CED photo is a radial gradient of (.+), (.+) and (.+)$/, run: (w: World, inner: string, middle: string, outer: string) => {
      const photo = panelPhoto(w);
      if (!near(photo.rect.left, 0) || !near(photo.rect.width, w.media.width) || !near(photo.rect.height ?? 0, w.media.height)) fail('The box of the ground does not cover the panel');
      radialOf(w, photo, [inner, middle, outer]);
    } },
    { pattern: /^nothing washes the Turnero del CED photo$/, run: (w: World) => {
      const { box, img } = panelPhoto(w);
      const { section } = panelOf(w);
      for (const [node, pseudo] of [[box, 'after'], [section, 'before'], [section, 'after']] as const) if (layerDrawn(w, node, pseudo)) fail(`A layer is painted ${pseudo} ${node.className}`);
      // A layer before the box's content is under the image, unless it is lifted over it.
      if (layerDrawn(w, box, 'before') && Number(layerValue(w, box, 'before', 'z-index') ?? 0) > 0) fail('A layer is painted over the photo');
      if (box.children.length !== 1) fail('Something else stands in the box of the photo');
      for (const node of [box, img]) {
        if (![undefined, '1'].includes(declaredOn(w, node, 'opacity')) || set(w, node, 'mix-blend-mode') !== undefined && set(w, node, 'mix-blend-mode') !== 'normal') fail('The photo is blended with what is behind it');
      }
    } },

    { pattern: /^the Turnero del CED photo stands above the card of its panel, edge to edge of the screen$/, run: (w: World) => {
      const { box, copy } = panelOf(w);
      if (outOfFlow(w, box)) fail('The photo is out of the flow');
      if (arrange(w, box, copy) !== 'above') fail('The photo does not stand above the card');
      edgeToEdge(w, panelPhoto(w));
    } },
    { pattern: /^the Turnero del CED photo fills the room its card leaves above it, with no empty band between the two$/, run: (w: World) => {
      const { section, box, copy, padding, content } = panelOf(w);
      if (outOfFlow(w, box)) fail('The photo is out of the flow');
      if (declaredOn(w, section, 'display') !== 'flex' || declaredOn(w, section, 'flex-direction') !== 'column') fail('The panel is not a column');
      const grow = (node: Element) => Number(set(w, node, 'flex-grow') ?? splitSpaces(set(w, node, 'flex') ?? '0')[0]);
      if (!(grow(box) > 0)) fail('The photo does not take the room that is left');
      if (Array.from(section.children).some((child) => child !== box && grow(child) > 0)) fail('Another piece of the panel takes part of that room');
      for (const property of ['height', 'max-height']) if (set(w, box, property) !== undefined) fail(`The photo's box declares ${property}: ${set(w, box, property)}`);
      const [photo, card] = [margins(w, box, content), margins(w, copy, content)];
      if (padding.top !== 0 || (photo.top ?? 0) > 0) fail('An empty band stands above the photo');
      const gap = set(w, section, 'row-gap') ?? set(w, section, 'gap');
      const band = (photo.bottom ?? 0) + (card.top ?? 0) + (gap === undefined ? 0 : measure(w, gap, 0));
      if (band > 0) fail(`An empty band of ${band}px parts the photo from the card`);
    } },
    { pattern: /^the Turnero del CED photo fades at its foot into the panel's ground (.+)$/, run: (w: World, ground: string) => {
      const found = fadesAt(w, panelPhoto(w), ['foot']);
      if (found.length !== 1) fail(`The photo fades at its ${found.join(', ')}`);
      const { section, box } = panelOf(w);
      const colours = fills(w, section).flatMap((value) => coloursIn(value!));
      if (colours.length !== 1 || colours[0][3] !== 1 || hexOf(colours[0]) !== ground.toLowerCase()) fail(`The panel's ground is ${JSON.stringify(fills(w, section))}, not ${ground}`);
      if (fills(w, box).length || layerDrawn(w, box, 'before') || layerDrawn(w, box, 'after')) fail('Something is drawn between the photo and the panel\'s ground');
    } },

    { pattern: /^the ground behind the kiosk photo of the Turnero project page's hero is a radial gradient of (.+), (.+) and (.+)$/, run: (w: World, inner: string, middle: string, outer: string) => radialOf(w, pagePhoto(w), [inner, middle, outer]) },
    { pattern: /^that ground spans the screen edge to edge and fades into the page at its foot$/, run: (w: World) => {
      const photo = pagePhoto(w);
      if (!near(photo.rect.left, 0) || !near(photo.rect.width, w.media.width)) fail(`The ground goes from x ${photo.rect.left} to ${photo.rect.left + photo.rect.width}`);
      const ground = groundOf(w, photo);
      if (ground.layer) {
        const inset = layerValue(w, photo.box, 'before', 'inset') ?? '';
        if (layerValue(w, photo.box, 'before', 'position') !== 'absolute' || !/^0(px)?( 0(px)?)*$/.test(inset)) fail('The ground does not fill the photo\'s box');
      }
      if (!fadesIn(ground.mask, ground.composite).some((fade) => fade.edge === 'foot')) fail(`The ground does not fade at its foot (mask: ${ground.mask ?? 'none'})`);
    } },

    { pattern: /^the Turnero project page in (.+) names (\S+) as its share card$/, run: (w: World, language: string, file: string) => {
      const code = language === 'Spanish' ? 'es' : language === 'English' ? 'en' : fail(`Unknown language "${language}"`);
      const named = builtView(w, 'turnero', code).document.querySelector('meta[property="og:image"]')?.getAttribute('content');
      if (named !== `${SITE_ADDRESS}${file}`) fail(`The page's share card is ${named}, not ${file}`);
      if (!existsSync(join(BUILD.outputDir, file))) fail(`dist/ does not ship ${file}`);
    } },
    { pattern: /^the share card (\S+) is a picture of (.+) by (.+) pixels$/, run: (_: World, file: string, width: string, height: string) => {
      const found = jpegSize(join(BUILD.outputDir, file));
      if (found.width !== Number(width) || found.height !== Number(height)) fail(`${file} is ${found.width} by ${found.height}, not ${width} by ${height}`);
    } },

    // ---------- Print (R7) ----------
    { pattern: /^the Turnero del CED photo is printed above the copy of its panel, (.+) wide$/, run: (w: World, width: string) => {
      if (width !== `${PRINTED_PHOTO_MM}mm`) fail(`R7 prints the photo ${PRINTED_PHOTO_MM}mm wide, not ${width}`);
      const { box, copy, photo } = printed(w);
      if (arrange(w, box, copy) !== 'above') fail('The photo does not print above the copy');
      if (!withinAPixel(photo.width, mmToPx(PRINTED_PHOTO_MM))) fail(`The photo prints ${((photo.width * 25.4) / 96).toFixed(0)}mm wide, not ${width}`);
    } },
    { pattern: /^the printed Turnero del CED photo is the whole picture, with no fade and no ground behind it$/, run: (w: World) => {
      const { section, box, img, photo } = printed(w);
      const { across, down } = photo;
      if (!withinAPixel(across.from, 0) || !withinAPixel(across.to, KIOSK_PHOTO.width) || !withinAPixel(down.from, 0) || !withinAPixel(down.to, KIOSK_PHOTO.height)) fail(`Only x ${across.from.toFixed(0)} to ${across.to.toFixed(0)} and y ${down.from.toFixed(0)} to ${down.to.toFixed(0)} of the picture prints`);
      for (const node of [img, box]) if (![undefined, 'none'].includes(maskOf(w, node))) fail(`The printed photo is masked: ${maskOf(w, node)}`);
      if (layerDrawn(w, box, 'after') || layerDrawn(w, box, 'before')) fail('A layer is painted on the printed photo');
      for (const node of [box, section]) if (fills(w, node).length) fail(`The printed photo stands on ${JSON.stringify(fills(w, node))}`);
    } },
    { pattern: /^the printed Turnero del CED photo covers no text$/, run: (w: World) => {
      const { box, img, copy, photo, content } = printed(w);
      for (const node of [box, img]) {
        const name = node === box ? 'box' : 'image';
        if (outOfFlow(w, node)) fail(`The printed photo's ${name} is out of the flow`);
        if (![undefined, '0', '0px', '0 0', '0px 0px'].includes(set(w, node, 'translate'))) fail(`The printed photo's ${name} is moved: translate ${set(w, node, 'translate')}`);
        if (declaredOn(w, node, 'position') === 'relative' && Object.values(sidesIn(w, node, 'inset')).some((side) => !['auto', '0', '0px'].includes(side))) fail(`The printed photo's ${name} is moved from its place`);
        if (Object.values(margins(w, node, content)).some((side) => (side ?? 0) < 0)) fail(`The printed photo's ${name} has a negative margin`);
      }
      if ((margins(w, copy, content).top ?? 0) < 0) fail('The copy is pulled over the printed photo');
      if (photo.rect.height !== undefined && photo.rect.height + 0.5 < photo.height) fail(`The image, ${photo.height.toFixed(0)}px tall, spills out of a box ${photo.rect.height.toFixed(0)}px tall`);
    } }
  ];
}
