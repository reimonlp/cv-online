// What the stylesheet draws over, under and at the edges of the kiosk photo of the Turnero: its layers, grounds and fades.
import { KIOSK_AREAS, KIOSK_GROUNDS, coloursIn, fadesOf, hexOf, splitList, type Edge } from '../oracle';
import { declaredOn } from './layout';
import type { Photo } from './photo-layout';
import type { PortfolioWorld as World } from './world';

const fail = (message: string): never => { throw new Error(message); };

// A property of the layer a stylesheet draws before or after a node, as its cascade gives it.
export const layerValue = (w: World, node: Element, pseudo: 'before' | 'after', property: string) => {
  const value = w.sheet.value(node, property, w.media, { pseudo });
  return value === undefined ? undefined : w.sheet.resolve(node, value, w.media).replace(/\s+/g, ' ').trim();
};

const paints = (value: string | undefined) => value !== undefined && (/url\(/.test(value) || coloursIn(value).some((colour) => colour[3] > 0));
const GROUNDS = ['background', 'background-color', 'background-image'];
export const layerDrawn = (w: World, node: Element, pseudo: 'before' | 'after') => ![undefined, 'none'].includes(layerValue(w, node, pseudo, 'content'))
  && layerValue(w, node, pseudo, 'display') !== 'none' && GROUNDS.some((property) => paints(layerValue(w, node, pseudo, property)));
export const fills = (w: World, node: Element) => GROUNDS.map((property) => declaredOn(w, node, property)).filter(paints);

// The fades of a mask value: several layers only keep each other's fades where they are intersected.
export function fadesIn(mask: string | undefined, composite: string | undefined) {
  if (mask === undefined || mask === 'none') return [];
  const layers = splitList(mask);
  if (layers.length > 1 && composite !== 'intersect') fail(`The layers of the mask are not intersected (mask-composite: ${composite ?? 'add'})`);
  return layers.flatMap((layer) => fadesOf(layer) ?? fail(`The mask "${layer}" cannot be read as a fade`));
}
export const maskOf = (w: World, node: Element) => declaredOn(w, node, 'mask') ?? declaredOn(w, node, 'mask-image') ?? declaredOn(w, node, '-webkit-mask-image');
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
export const fadesAt = (w: World, photo: Photo, edges: Edge[]) => {
  const fades = photoFades(w, photo);
  const found = fades.map((fade) => fade.edge);
  for (const edge of edges) if (!found.includes(edge)) fail(`The photo does not fade at its ${edge} (mask: ${maskOf(w, photo.img) ?? 'none'})`);
  fadesShortOfTheQueues(photo, fades);
  return found;
};

// The ground under the photo: the box's own, or a layer drawn before its image.
export function groundOf(w: World, photo: Photo) {
  const own = fills(w, photo.box).find((value) => /radial-gradient/.test(value!));
  if (own !== undefined) return { background: own, mask: maskOf(w, photo.box), composite: declaredOn(w, photo.box, 'mask-composite'), layer: false };
  const layer = (property: string) => layerValue(w, photo.box, 'before', property);
  if (!layerDrawn(w, photo.box, 'before')) fail('Nothing draws a ground behind the photo');
  if (!['relative', 'absolute'].includes(declaredOn(w, photo.img, 'position') ?? '') || Number(layer('z-index') ?? 0) > 0) fail('The ground is drawn over the photo');
  return { background: layer('background') ?? layer('background-image') ?? '', mask: layer('mask') ?? layer('mask-image'), composite: layer('mask-composite'), layer: true };
}
export function radialOf(w: World, photo: Photo, colours: string[]) {
  if (colours.join() !== KIOSK_GROUNDS.radial.join()) fail(`R51's ground is a radial gradient of ${KIOSK_GROUNDS.radial.join(', ')}, not ${colours.join(', ')}`);
  const gradient = splitList(groundOf(w, photo).background).find((layer) => layer.startsWith('radial-gradient(')) ?? fail('The ground is no radial gradient');
  const found = coloursIn(gradient);
  if (found.some((colour) => colour[3] !== 1) || JSON.stringify(found.map(hexOf)) !== JSON.stringify(colours)) fail(`The ground is "${gradient}", not ${colours.join(', ')}`);
}
