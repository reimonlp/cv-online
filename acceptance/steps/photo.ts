// The steps of the kiosk photo of the Turnero (R7, R15, R51), read on the built panel and project page: photo-layout.ts says where
// the image stands and which part of the picture shows, photo-paint.ts what is drawn around it.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { projectPage } from '../../src/core/pages.mjs';
import { BUILD } from '../../src/core/rules.mjs';
import { FORMER_KIOSK_PHOTOS, KIOSK_AREAS, KIOSK_GROUNDS, KIOSK_PHOTO, PRINTED_PHOTO_MM, coloursIn, hexOf, kioskPart, mmToPx, splitSpaces, widthDownloaded, withinAPixel } from '../oracle';
import { builtFile, openBuilt } from './built';
import { createStylesheet } from './css';
import { declaredOn, promisedBy, sidesIn } from './layout';
import { jpegSize, webpSize } from './photo-files';
import { atTheRight, declaredShape, edgeToEdge, kioskAtTheRight, margins, measure, near, outOfFlow, pageCard, pagePhoto, panelCard, panelOf, panelPhoto, screenX, screenY, set } from './photo-layout';
import { fadesAt, fadesIn, fills, groundOf, layerDrawn, layerValue, maskOf, radialOf } from './photo-paint';
import { SITE_ADDRESS, linkedStyles, type PortfolioWorld as World } from './world';

const fail = (message: string): never => { throw new Error(message); };
const PANEL = 'Turnero del CED panel';
const PAGE = 'Turnero project page';

// ---------- The built site ----------

/** A page of the built site on the scenario's screen, read with the stylesheets it links. */
function builtView(w: World, id: 'turnero' | 'disparate' | null, language: 'es' | 'en' = 'es'): World {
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
const srcOf = (page: string) => (img: Element) => shipped(page, img.getAttribute('src') ?? '');
const candidatesOf = (img: Element) => (img.getAttribute('srcset') ?? '').split(',').filter((part) => part.trim()).map((part) => {
  const [address, width] = part.trim().split(/\s+/);
  return { address, width: Number(/^(\d+)w$/.exec(width ?? '')?.[1] ?? fail(`"${part}" gives no width`)) };
});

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

// ---------- What a step checks ----------

function showTheSamePart(w: World, from: string, to: string) {
  const part = kioskPart(w.media.width);
  if (Number(from) !== part.from || Number(to) !== part.to) fail(`R51 shows x ${part.from} to ${part.to} on a ${w.media.width}px screen, not ${from} to ${to}`);
  for (const { place, photo } of bothPhotos(w)) {
    if (!withinAPixel(photo.across.from, part.from) || !withinAPixel(photo.across.to, part.to)) fail(`The ${place} shows x ${photo.across.from.toFixed(1)} to ${photo.across.to.toFixed(1)}, not ${part.from} to ${part.to}`);
  }
}

function shapedBeforeLoading(w: World) {
  const view = builtView(w, null);
  const { img } = panelPhoto(view);
  const part = kioskPart(w.media.width);
  const shape = declaredShape(view, img) ?? fail('Nothing gives the image its proportions before its file arrives');
  if (!withinAPixel(shape * KIOSK_PHOTO.height, part.to - part.from)) fail(`Before it loads the image is ${(shape * KIOSK_PHOTO.height).toFixed(0)} by ${KIOSK_PHOTO.height}, not ${part.to - part.from}`);
}

function holdThePiece(w: World, piece: string, left: string, right: string, top: string, bottom: string) {
  const area = KIOSK_AREAS[piece] ?? fail(`Unknown piece "${piece}"`);
  if ([left, right, top, bottom].join() !== [area.left, area.right, area.top, area.bottom].join()) fail(`R51 puts the ${piece} at x ${area.left} to ${area.right} and y ${area.top} to ${area.bottom}`);
  for (const { place, photo: { across, down } } of bothPhotos(w)) {
    if (across.from > area.left || across.to < area.right || down.from > area.top || down.to < area.bottom) fail(`The ${place} shows x ${across.from.toFixed(0)} to ${across.to.toFixed(0)} and y ${down.from.toFixed(0)} to ${down.to.toFixed(0)}, which cuts the ${piece}`);
  }
}

function showOnlyThePhoto(w: World, file: string) {
  if (file !== KIOSK_PHOTO.file) fail(`R51's photo of the kiosk is ${KIOSK_PHOTO.file}, not ${file}`);
  const screens = pageFiles().filter((src) => src !== file);
  for (const language of ['es', 'en'] as const) {
    for (const id of [null, 'turnero'] as const) {
      const view = builtView(w, id, language);
      const fileShown = srcOf(builtFile(id, language));
      const photos = Array.from(view.document.querySelectorAll(id ? 'main .tn-hero img' : '#turnero img'), fileShown);
      if (photos.length !== 1 || photos[0] !== file) fail(`The ${id ? PAGE : PANEL} in ${language} shows ${JSON.stringify(photos)}`);
      const others = Array.from(view.document.querySelectorAll('img'))
        .map((img) => ({ img, src: fileShown(img) }))
        .filter(({ img, src }) => (/turnero-(kiosk|ced)/.test(src) || (id && /\/turnero-/.test(src)) || img.closest('#turnero')) && src !== file && !screens.includes(src));
      const again = Array.from(view.document.querySelectorAll('img')).filter((img) => fileShown(img) === file);
      if (others.length || again.length !== 1) fail(`Another photo of the kiosk shows in ${language}: ${JSON.stringify([...others.map((found) => found.src), `${again.length} times ${file}`])}`);
      if (/turnero-(kiosk|ced)/.test(view.cssSource)) fail('A stylesheet draws a photo of the kiosk');
    }
  }
}

function holdOnePictureAndItsCopy(w: World, file: string, width: string, height: string, copy: string) {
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
}

function downloadTheFile(w: World, width: string) {
  for (const { place, view, photo } of bothPhotos(w)) {
    const offered = candidatesOf(photo.img).map((item) => item.width);
    const asked = promisedBy(view, photo.img.getAttribute('sizes') ?? fail('The image promises no sizes')) * w.density;
    const found = widthDownloaded(offered, asked);
    if (found !== Number(width)) fail(`The ${place} asks for ${asked.toFixed(0)}px and downloads the file ${found} wide, not ${width}`);
  }
}

function queuesStand(w: World, place: string, where: string) {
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
}

function nothingWashes(w: World) {
  const { box, img } = panelPhoto(w);
  const { section } = panelOf(w);
  for (const [node, pseudo] of [[box, 'after'], [section, 'before'], [section, 'after']] as const) if (layerDrawn(w, node, pseudo)) fail(`A layer is painted ${pseudo} ${node.className}`);
  // A layer before the box's content is under the image, unless it is lifted over it.
  if (layerDrawn(w, box, 'before') && Number(layerValue(w, box, 'before', 'z-index') ?? 0) > 0) fail('A layer is painted over the photo');
  if (box.children.length !== 1) fail('Something else stands in the box of the photo');
  for (const node of [box, img]) {
    if (![undefined, '1'].includes(declaredOn(w, node, 'opacity')) || set(w, node, 'mix-blend-mode') !== undefined && set(w, node, 'mix-blend-mode') !== 'normal') fail('The photo is blended with what is behind it');
  }
}

function fillsTheRoom(w: World) {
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
}

function fadesIntoTheGround(w: World, ground: string) {
  if (ground !== KIOSK_GROUNDS.panel) fail(`R51's ground of the panel is ${KIOSK_GROUNDS.panel}, not ${ground}`);
  const found = fadesAt(w, panelPhoto(w), ['foot']);
  if (found.length !== 1) fail(`The photo fades at its ${found.join(', ')}`);
  const { section, box } = panelOf(w);
  const colours = fills(w, section).flatMap((value) => coloursIn(value!));
  if (colours.length !== 1 || colours[0][3] !== 1 || hexOf(colours[0]) !== ground) fail(`The panel's ground is ${JSON.stringify(fills(w, section))}, not ${ground}`);
  if (fills(w, box).length || layerDrawn(w, box, 'before') || layerDrawn(w, box, 'after')) fail('Something is drawn between the photo and the panel\'s ground');
}

function groundSpansAndFades(w: World) {
  const photo = pagePhoto(w);
  if (!near(photo.rect.left, 0) || !near(photo.rect.width, w.media.width)) fail(`The ground goes from x ${photo.rect.left} to ${photo.rect.left + photo.rect.width}`);
  const ground = groundOf(w, photo);
  if (ground.layer) {
    const inset = layerValue(w, photo.box, 'before', 'inset') ?? '';
    if (layerValue(w, photo.box, 'before', 'position') !== 'absolute' || !/^0(px)?( 0(px)?)*$/.test(inset)) fail('The ground does not fill the photo\'s box');
  }
  if (!fadesIn(ground.mask, ground.composite).some((fade) => fade.edge === 'foot')) fail(`The ground does not fade at its foot (mask: ${ground.mask ?? 'none'})`);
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

    { pattern: /^the Turnero del CED panel and the Turnero project page show the same part of the kiosk photo across, from x (.+) to x (.+) of the picture$/, run: showTheSamePart },
    { pattern: /^the kiosk photo of the Turnero del CED panel has the shape of that part before its file has loaded$/, run: shapedBeforeLoading },
    { pattern: /^the part of the kiosk photo that the Turnero del CED panel and the Turnero project page show holds the (.+), at x (.+) to (.+) and y (.+) to (.+) of the picture$/, run: holdThePiece },
    { pattern: /^the Turnero del CED panel and the Turnero project page show the kiosk photo (.+), and no other photo of the kiosk$/, run: showOnlyThePhoto },
    { pattern: /^(\S+) is (.+) by (.+) pixels, with a copy (.+) pixels wide$/, run: holdOnePictureAndItsCopy },
    { pattern: /^dist\/ does not ship (.+)$/, run: (_: World, file: string) => {
      if (!FORMER_KIOSK_PHOTOS.includes(file)) fail(`${file} is no file of the former photo`);
      if (!existsSync(join(BUILD.outputDir, KIOSK_PHOTO.file))) fail('dist/ does not ship the photo either: is it built?');
      if (existsSync(join(BUILD.outputDir, file))) fail(`dist/ ships ${file}`);
    } },
    { pattern: /^the Turnero del CED panel and the Turnero project page download the kiosk photo (.+) pixels wide$/, run: downloadTheFile },
    { pattern: /^the six queues of the kiosk photo of the (.+) stand (at the right of|above|<where>) its card$/, run: queuesStand },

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
    { pattern: /^nothing washes the Turnero del CED photo$/, run: nothingWashes },

    { pattern: /^the Turnero del CED photo stands above the card of its panel, edge to edge of the screen$/, run: (w: World) => {
      const { box, copy } = panelOf(w);
      if (outOfFlow(w, box)) fail('The photo is out of the flow');
      if (arrange(w, box, copy) !== 'above') fail('The photo does not stand above the card');
      edgeToEdge(w, panelPhoto(w));
    } },
    { pattern: /^the Turnero del CED photo fills the room its card leaves above it, with no empty band between the two$/, run: fillsTheRoom },
    { pattern: /^the Turnero del CED photo fades at its foot into the panel's ground (.+)$/, run: fadesIntoTheGround },

    { pattern: /^the ground behind the kiosk photo of the Turnero project page's hero is a radial gradient of (.+), (.+) and (.+)$/, run: (w: World, inner: string, middle: string, outer: string) => radialOf(w, pagePhoto(w), [inner, middle, outer]) },
    { pattern: /^that ground spans the screen edge to edge and fades into the page at its foot$/, run: groundSpansAndFades },

    { pattern: /^the (Turnero|Mate, Tinta y Disparate) project page in (.+) names (\S+) as its share card$/, run: (w: World, name: string, language: string, file: string) => {
      const code = language === 'Spanish' ? 'es' : language === 'English' ? 'en' : fail(`Unknown language "${language}"`);
      const named = builtView(w, name === 'Turnero' ? 'turnero' : 'disparate', code).document.querySelector('meta[property="og:image"]')?.getAttribute('content');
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
