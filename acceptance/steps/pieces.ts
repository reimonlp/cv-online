// The closed vocabulary of "pieces" the features name (delivery, screen-sizes, motion), each mapped
// once to its elements, and what it means for one to be shown, read by screen readers or still.
import { panel } from '../../src/core/panels.mjs';
import type { Media, Stylesheet } from './css';

// `any` marks a piece the page may draw in more than one place of which the visitor meets one (the Pyzza! costing capture).
export type Piece = { elements: Element[]; texts?: undefined; any?: boolean } | { texts: Text[]; elements?: undefined; any?: undefined };

const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
const noteText = (root: ParentNode, selector: string): Text[] => {
  const texts: Text[] = [];
  for (const note of all(root, selector)) {
    const walk = (node: Node) => {
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === 3) {
          // The "·" between the note and its repository link is punctuation, not note text.
          if (!/^[\s·]*$/.test(child.textContent ?? '')) texts.push(child as Text);
        } else if (child.nodeType === 1 && (child as Element).tagName !== 'A') walk(child);
      }
    };
    walk(note);
  }
  return texts;
};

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
  'bdd-pipeline terminal window': '#bdd-pipeline .term',
  "hero's email button": '#hero [data-role="hero-email"]',
  'bdd-pipeline stack chips': '#bdd-pipeline .chips',
  'line saying what each bdd-pipeline role does': '#bdd-pipeline .roles [data-row] > span',
  'Germinator note': '#proyectos .note',
  'Turnero note': '#turnero .note',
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
  "reiBOT's chat header": '#reibot .wa-head',
  "reiBOT's quoted messages": '#reibot .chat blockquote',
  "fan controller's board render": '#ventiladores img.board',
  'fan controller\'s board render description': '#ventiladores img.board',
  'skills avatar': '#conocimientos img.avatar',
  'skills avatar description': '#conocimientos img.avatar',
  'Centro de Estudiantes chips': '#leadership .chips',
  'Centro de Estudiantes note': '#leadership .note',
  'captions under the Centro de Estudiantes class frames': '#leadership .frames figcaption',
  'Centro de Estudiantes course headings': '#leadership h3',
  'Centro de Estudiantes class frames': '#leadership .frames [data-role="zoom"]',
  'Tareas Hogar repository link': '#neurohogar a[href="https://github.com/neurohogar/tareas-hogar"]'
};

export function piece(root: ParentNode, name: string): Piece {
  if (name === 'Tareas Hogar note text') return { texts: noteText(root, '#neurohogar .note') };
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
  "hero's email button", 'bdd-pipeline terminal window', 'Given/When/Then ghost', 'bdd-pipeline stack chips',
  'line saying what each bdd-pipeline role does', 'Germinator note', 'Tareas Hogar note text',
  'Pyzza! polaroids', 'detail after the colon of the Pyzza! bullets',
  'Centro de Estudiantes chips', 'Centro de Estudiantes note', 'captions under the Centro de Estudiantes class frames'
];
export const SHORT_PHONE_DROPS = [
  'Tareas Hogar bullets from the third on', 'Germinator bullets from the third on', 'Tareas Hogar chips', 'Germinator stack chips',
  'Turnero note', 'captions under the Turnero screenshots', 'captions under the Cinema CEFI screenshots',
  'captions under the Pyzza! screenshots', 'captions under the Germinator screenshots', 'Pyzza! receipt',
  "reiBOT's chat header", "reiBOT's quoted messages", "fan controller's board render", 'skills avatar'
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
