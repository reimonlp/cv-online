// The closed vocabulary of "pieces" the features name (delivery, screen-sizes, motion), each mapped
// once to its elements, and what it means for one to be shown, read by screen readers or still.
import { panel } from '../../src/core/panels.mjs';
import type { Media, Stylesheet } from './css';

// `any` marks a piece the page may draw in more than one place of which the visitor meets one (the Pyzza! costing capture).
export type Piece = { elements: Element[]; texts?: undefined; any?: boolean } | { texts: Text[]; elements?: undefined; any?: undefined };

const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
// Selectors by name; a piece is every element any of its selectors matches.
const SELECTORS: Record<string, string> = {
  'corner controls': '.corner-controls',
  'progress bar': '[data-role="progress"]',
  'hero buttons': '#hero .controls',
  'hero portrait': '#hero .portrait',
  'background artwork': '.art-bg',
  'Given/When/Then ghost': '#bdd-pipeline .ghost',
  'fan': '.fan',
  'golden diagonal': '.seam',
  'contact watermark': '#contacto .mark',
  // The bdd-pipeline panel's only link, to the project page (R44, R48).
  'bdd-pipeline detail link': '#bdd-pipeline a[href="bdd-pipeline/"]',
  // The Germinator panel's only link, to its project page (R41, R49).
  'Germinator detail link': '#proyectos a[href="germinator/"]',
  'Turnero detail link': '#turnero a[href="turnero/"]',
  'Turnero del CED detail link': '#turnero a[href="turnero/"]',
  'reiBOT detail link': '#reibot a[href="reibot/"]',
  'Curso Inicial detail link': '#curso-inicial a[href="curso-inicial/"]',
  'Cinema CEFI detail link': '#cinema a[href="cinema/"]',
  'Pyzza! detail link': '#pizzas a[href="pyzza/"]',
  'Pyzza! stack chips': '#pizzas .chips',
  'Centro de Estudiantes detail link': '#leadership a[href="centro-estudiantes/"]',
  // The case drawing of the bdd-pipeline project page, with its narration line (R48).
  'case drawing of the bdd-pipeline project page': 'main .loop, main .narration',
  "hero's email button": '#hero [data-role="hero-email"]',
  'bdd-pipeline stack chips': '#bdd-pipeline .chips',
  'line saying what each bdd-pipeline role does': '#bdd-pipeline .roles [data-row] > span',
  'Tareas Hogar bullets from the third on': '#neurohogar .why li:nth-child(n+3)',
  'Germinator bullets from the third on': '#proyectos .why li:nth-child(n+3)',
  'Tareas Hogar chips': '#neurohogar .chips',
  'Germinator stack chips': '#proyectos .chips',
  'captions under the Turnero screenshots': '#turnero figcaption',
  'captions under the Cinema CEFI screenshots': '#cinema figcaption',
  // The costing capture's own thumbnail (the fourth) is drawn only below 960px, where the browser window is not; the other three always show.
  'captions under the Pyzza! screenshots': '#pizzas .screens figure:nth-child(-n+3) figcaption',
  'captions under the Germinator screenshots': '#proyectos figcaption',
  'Pyzza! polaroids': '#pizzas .polaroids',
  'Pyzza! polaroid captions': '#pizzas .polaroid figcaption',
  'Pyzza! polaroid descriptions': '#pizzas .polaroid img',
  'detail after the colon of the Pyzza! bullets': '#pizzas .gains li > span',
  'Pyzza! receipt': '#pizzas .ticket',
  'Pyzza! browser window': '#pizzas .browser',
  "Pyzza! wordmark's pizza slice": '#pizzas h2 svg',
  // reiBOT's phone: the WhatsApp header and input bar are decoration, the glowing eye is artwork behind the phone (R46).
  "reiBOT's feature list": '#reibot .feats',
  "reiBOT's chips": '#reibot .chips',
  "reiBOT's quoted messages": '#reibot .chat blockquote',
  "reiBOT's phone header": '#reibot .wa-head',
  "reiBOT's phone input bar": '#reibot .wa-input',
  "reiBOT's glowing eye": '#reibot .eye',
  "fan controller's board render": '#ventiladores img.board',
  'fan controller\'s board render description': '#ventiladores img.board',
  'Centro de Estudiantes chips': '#leadership .chips',
  'captions under the Centro de Estudiantes class frames': '#leadership .frames figcaption',
  'Centro de Estudiantes course headings': '#leadership h3',
  'Centro de Estudiantes class frames': '#leadership .frames [data-role="zoom"]',
  'Tareas Hogar detail link': '#neurohogar a[href="tareas-hogar/"]',
  // Tareas Hogar's bullets are "Head: detail": the head in bold, the detail after the colon (R41).
  'detail after the colon of the Tareas Hogar bullets': '#neurohogar .why li > span',
  'heads of the Tareas Hogar bullets': '#neurohogar .why li > strong',
  'heads of the first two Tareas Hogar bullets': '#neurohogar .why li:nth-child(-n+2) > strong',
  // Menú's panel is laid out as Tareas Hogar's (R57): "Head: detail" bullets, its chips and its detail button.
  'Menú detail link': '#menu a[href="menu/"]',
  'detail after the colon of the Menú bullets': '#menu .why li > span',
  'heads of the Menú bullets': '#menu .why li > strong',
  'heads of the first two Menú bullets': '#menu .why li:nth-child(-n+2) > strong',
  'Menú bullets from the third on': '#menu .why li:nth-child(n+3)',
  'Menú chips': '#menu .chips',
  // The FAU work order: lead, checklist, chips, framed photo with no callout, four icon tiles.
  'FAU lead': '#fau .lead',
  'FAU checklist': '#fau .order',
  'FAU chips': '#fau .chips',
  'FAU tiles': '#fau .scope',
  'FAU photo': '#fau .bench-photo',
  'icon of every FAU tile': '#fau .scope li svg',
  // Mate, Tinta y Disparate: flow, chips, live link and the bullets split into head and detail.
  'Mate, Tinta y Disparate publish flow': '#disparate .mtd-flow',
  'Mate, Tinta y Disparate chips': '#disparate .chips',
  'Mate, Tinta y Disparate live link': '#disparate .mtd-live',
  'detail after the colon of the Mate, Tinta y Disparate bullets': '#disparate .gains li > span',
  'heads of the Mate, Tinta y Disparate bullets': '#disparate .gains li > strong',
  // The window frames' headers (R43) and the Mate, Tinta y Disparate figure: its desktop window and phone, which are decoration (R35).
  'Mate, Tinta y Disparate figure': '#disparate .mtd-tiles',
  'Mate, Tinta y Disparate window header': '#disparate .mtd-desk .bar',
  'Curso Inicial window header': '#curso-inicial .browser .bar',
  // Curso Inicial: the capture of the original app (a zoom button), its chips, bullets and seal.
  'Curso Inicial capture': '#curso-inicial [data-role="zoom"]',
  "Curso Inicial capture's text alternative": '#curso-inicial [data-role="zoom"] img',
  'Curso Inicial chips': '#curso-inicial .chips',
  'detail after the colon of the Curso Inicial bullets': '#curso-inicial .gains li > span',
  'heads of the Curso Inicial bullets': '#curso-inicial .gains li > strong',
  'Curso Inicial seal': '#curso-inicial .seal',
  'Restobar Friends photo': '#friends .rb-frame',
  'Restobar Friends chips': '#friends .chips',
  'Restobar Friends lead': '#friends .lead',
  "skills panel's programming-language tiles": '#conocimientos .langs',
  "skills panel's field rows": '#conocimientos .sk-rows > div',
  "skills panel's spoken languages": '#conocimientos .spoken'
};

// The items a list piece is read item by item (the "read, in order" steps).
export const ITEMS: Record<string, string> = {
  'tags of the Menú panel': '#menu .chips li',
  'FAU chips': '#fau .chips li',
  'FAU tiles': '#fau .scope li',
  'Mate, Tinta y Disparate publish flow': '#disparate .mtd-flow li',
  'Mate, Tinta y Disparate chips': '#disparate .chips li',
  'Curso Inicial chips': '#curso-inicial .chips li',
  'Germinator stack chips': '#proyectos .chips li',
  'Tareas Hogar stack chips': '#neurohogar .chips li',
  'Restobar Friends chips': '#friends .chips li',
  "skills panel's programming-language tiles": '#conocimientos .langs li'
};

// The bdd-pipeline logos: the insignia and the hero's seal are `.bdd-mark` wrappers holding one image per plate; the
// built-with badge of a project panel is a `.built-badge` box holding the count, two lines and its own logo images (R40).
export const LOGO_ID = 'bdd-pipeline insignia';
const BADGE_PANELS: Record<string, string> = { 'Tareas Hogar': 'neurohogar', 'Menú': 'menu', 'Mate, Tinta y Disparate': 'disparate', Germinator: 'proyectos' };
export const BADGE_PANEL_NAMES = Object.keys(BADGE_PANELS);
export function badge(root: ParentNode, panelName: string): Element {
  const id = BADGE_PANELS[panelName] ?? fail(`Unknown badge panel "${panelName}"`);
  return root.querySelector(`#${id} .built-badge`) ?? fail(`Nothing on the page matches the built-with badge of the ${panelName} panel`);
}
export function logo(root: ParentNode, name: string): Element {
  if (name === LOGO_ID) return root.querySelector('#bdd-pipeline .bdd-mark.insignia') ?? fail(`Nothing on the page matches the logo "${name}"`);
  if (name === 'built-with mark of the hero panel') return root.querySelector('#hero .bdd-mark') ?? fail(`Nothing on the page matches the logo "${name}"`);
  if (name === 'logo of the bdd-pipeline project page') return root.querySelector('main .bdd-mark') ?? fail(`Nothing on the page matches the logo "${name}"`);
  const panelName = /^built-with badge of the (.+) panel$/.exec(name)?.[1];
  if (panelName) return badge(root, panelName);
  return fail(`Unknown logo "${name}"`);
}
const fail = (message: string): never => { throw new Error(message); };

export function piece(root: ParentNode, name: string): Piece {
  if (name === 'Mate, Tinta y Disparate captures') {
    // The site's two captures: every image of the panel that is not a logo.
    const elements = all(root, '#disparate img').filter((img) => !img.closest('.bdd-mark, .built-badge'));
    if (!elements.length) throw new Error(`Nothing on the page matches the piece "${name}"`);
    return { elements };
  }
  if (name === 'Pyzza! costing capture') {
    // One screenshot, drawn in the browser window and as the fourth thumbnail: the visitor meets one of them per size.
    const alt = panel('pizzas').app.alt;
    const elements = all(root, '#pizzas [data-role="zoom"]').filter((button) => Object.values(alt).includes(button.querySelector('img')?.getAttribute('alt') ?? ''));
    if (!elements.length) throw new Error('Nothing on the page matches the piece "Pyzza! costing capture"');
    return { elements, any: true };
  }
  const selector = SELECTORS[name] ?? (() => { throw new Error(`Unknown piece "${name}"`); })();
  const elements = all(root, selector);
  if (!elements.length) throw new Error(`Nothing on the page matches the piece "${name}"`);
  return { elements };
}

// The R24 table: what drops on phones, and in addition on the short phone.
export const PHONE_DROPS = [
  "hero's email button", 'Given/When/Then ghost', 'bdd-pipeline stack chips',
  'line saying what each bdd-pipeline role does',
  'FAU tiles', 'FAU chips', 'Mate, Tinta y Disparate publish flow', 'Mate, Tinta y Disparate chips',
  'detail after the colon of the Mate, Tinta y Disparate bullets', 'detail after the colon of the Tareas Hogar bullets', 'detail after the colon of the Menú bullets', 'Curso Inicial chips', 'detail after the colon of the Curso Inicial bullets',
  'Pyzza! polaroids', 'detail after the colon of the Pyzza! bullets', 'Pyzza! stack chips',
  'Centro de Estudiantes chips', 'captions under the Centro de Estudiantes class frames'
];
export const SHORT_PHONE_DROPS = [
  'Tareas Hogar bullets from the third on', 'Germinator bullets from the third on', 'Tareas Hogar chips', 'Germinator stack chips',
  'Menú bullets from the third on', 'Menú chips',
  'captions under the Turnero screenshots', 'captions under the Cinema CEFI screenshots',
  'captions under the Pyzza! screenshots', 'captions under the Germinator screenshots', 'Pyzza! receipt',
  "reiBOT's feature list", "reiBOT's chips", "fan controller's board render"
];

// ---------- What the stylesheet makes of an element ----------

const zero = (value: string | undefined) => value !== undefined && /^0(px|em|rem|%)?$/.test(value.trim());

// The usual ways of keeping an element for assistive technology while taking it off the picture.
function visuallyHidden(sheet: Stylesheet, element: Element, media: Media) {
  const get = (property: string) => sheet.value(element, property, media);
  const clip = get('clip') ?? '';
  const clipPath = get('clip-path') ?? '';
  const clipped = /^rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)$/.test(clip) || /^inset\(\s*(50|100)%\s*\)$/.test(clipPath);
  const tiny = (zero(get('width')) || get('width') === '1px') && (zero(get('height')) || get('height') === '1px');
  const collapsed = (zero(get('height')) || zero(get('max-height'))) && get('overflow') === 'hidden';
  const out = ['absolute', 'fixed'].includes(get('position') ?? '');
  return (out && (clipped || tiny)) || collapsed || (zero(get('width')) && get('overflow') === 'hidden');
}

// Taken off the page: not displayed, not visible, transparent, or kept only for screen readers.
function offScreen(sheet: Stylesheet, node: Element, media: Media) {
  if (node.hasAttribute('hidden')) return true;
  if (sheet.value(node, 'display', media)?.trim() === 'none') return true;
  if (zero(sheet.value(node, 'opacity', media))) return true;
  return visuallyHidden(sheet, node, media);
}

export function shownElement(sheet: Stylesheet, element: Element, media: Media): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (offScreen(sheet, node, media)) return false;
  }
  if (['hidden', 'collapse'].includes(sheet.inherited(element, 'visibility', media) ?? 'visible')) return false;
  if (!element.querySelector('img, svg') && (element.textContent ?? '').trim() && zero(sheet.inherited(element, 'font-size', media))) return false;
  return true;
}

export function shownText(sheet: Stylesheet, text: Text, media: Media): boolean {
  const parent = text.parentElement as Element;
  return shownElement(sheet, parent, media) && !zero(sheet.inherited(parent, 'font-size', media));
}

export const isShown = (sheet: Stylesheet, found: Piece, media: Media) =>
  found.texts ? found.texts.every((text) => shownText(sheet, text, media))
    : found.any ? found.elements.some((element) => shownElement(sheet, element, media))
      : found.elements.every((element) => shownElement(sheet, element, media));

export const isHidden = (sheet: Stylesheet, found: Piece, media: Media) =>
  found.texts ? found.texts.every((text) => !shownText(sheet, text, media)) : found.elements.every((element) => !shownElement(sheet, element, media));

// Whether assistive technology can reach an element: an aria-hidden ancestor, display: none and
// visibility: hidden remove it; taking it off the picture does not.
export function inAccessibilityTree(sheet: Stylesheet, element: Element, media: Media): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (node.getAttribute('aria-hidden') === 'true' || node.hasAttribute('hidden')) return false;
    if (sheet.value(node, 'display', media)?.trim() === 'none') return false;
  }
  return !['hidden', 'collapse'].includes(sheet.inherited(element, 'visibility', media) ?? 'visible');
}

export const pieceInAccessibilityTree = (sheet: Stylesheet, found: Piece, media: Media) =>
  found.texts ? found.texts.every((text) => inAccessibilityTree(sheet, text.parentElement as Element, media))
    : found.any ? found.elements.some((element) => inAccessibilityTree(sheet, element, media))
      : found.elements.every((element) => inAccessibilityTree(sheet, element, media));

// An animation runs unless the cascade gives the element (or the part of it a pseudo-element draws) none.
export function animates(sheet: Stylesheet, element: Element, media: Media) {
  const named = (value: string | undefined) => value !== undefined && value.split(',').some((part) => part.trim() && part.trim() !== 'none');
  return named(sheet.value(element, 'animation-name', media)) || named(sheet.value(element, 'animation-name', media, { pseudo: true }));
}

// A transition runs on a change unless the cascade gives the element none.
export function transitions(sheet: Stylesheet, element: Element, media: Media) {
  const value = sheet.value(element, 'transition-property', media);
  return value !== undefined && value.split(',').some((part) => part.trim() && part.trim() !== 'none');
}

// Whether Tab can land on an element: displayed, visible and not taken out of the tab order.
export function reachableByTab(sheet: Stylesheet, element: Element, media: Media): boolean {
  if (element.getAttribute('tabindex') === '-1' || element.hasAttribute('disabled')) return false;
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (node.hasAttribute('hidden') || node.hasAttribute('inert') || sheet.value(node, 'display', media)?.trim() === 'none') return false;
  }
  return !['hidden', 'collapse'].includes(sheet.inherited(element, 'visibility', media) ?? 'visible');
}
