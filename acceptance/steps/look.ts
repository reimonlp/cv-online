// The steps of how a panel reads: the mark of the captures that enlarge (R17) and the words over the shadows of the figures
// (R11). jsdom lays nothing out: where a thing stands, and what is painted over what, is read from what the stylesheet
// declares, and the browser QA measures the pixels.
import { coloursIn, hexOf, ratio, type Rgba } from '../oracle';
import type { State } from './css';
import { paintedOver } from './paint';
import { shownElement } from './pieces';
import type { Helpers } from './project';
import type { PortfolioWorld as World } from './world';

type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };

export function lookSteps(h: Helpers): StepDefinition[] {
  const { query, words, fail, declared, lengthDeclared, panelId } = h;
  const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
  const nameOf = (node: Element) => `${node.tagName.toLowerCase()}${node.getAttribute('class') ? `.${node.getAttribute('class')}` : ''}`;

  // ---------- The mark of the captures that enlarge (R17) ----------

  // What draws the outline of a capture: the body of a phone, a window or the projected screen.
  const FRAME = '.droid, .browser, .screen';
  const captureOf = (w: World, name: string) => query(w, `#${panelId(name)} [data-role="zoom"]`);
  const markOf = (w: World, name: string) => {
    const marks = all(query(w, `#${panelId(name)}`), '.enlarge');
    return marks.length === 1 ? marks[0] : fail(`The ${name} panel has ${marks.length} marks`);
  };
  // What an element out of the flow is placed by: the nearest ancestor that is positioned, turned or filtered.
  const placedBy = (w: World, node: Element) => {
    for (let at = node.parentElement; at; at = at.parentElement) {
      const holder = at;
      if (!['static', undefined].includes(declared(w, at, 'position'))) return at;
      if (['transform', 'rotate', 'translate', 'filter', 'backdrop-filter'].some((property) => !['none', undefined].includes(declared(w, holder, property)))) return at;
    }
    return fail(`Nothing places ${nameOf(node)}`);
  };
  // The colour the cascade paints a property with, at rest or in a state; `currentColor` is the element's own ink.
  const paint = (w: World, node: Element, properties: string[], state?: State): Rgba => {
    const value = properties.map((property) => w.sheet.value(node, property, w.media, { state })).find((found) => found !== undefined) ?? fail(`${nameOf(node)} declares no ${properties[0]}`);
    if (/^currentcolor$/i.test(value)) return paint(w, node, ['color'], state);
    return coloursIn(w.sheet.resolve(node, value, w.media))[0] ?? fail(`${nameOf(node)} is painted "${value}", which is no colour`);
  };
  const ground = (w: World, mark: Element, state?: State) => paint(w, mark, ['background-color', 'background'], state);
  const arrows = (w: World, mark: Element, state?: State) => paint(w, mark, ['stroke'], state);
  // The arrows have to be told from the circle they are drawn on: 3 to 1, what a drawing needs.
  const drawn = (w: World, mark: Element, state?: State) => {
    if (!mark.querySelector('path[d]')) fail('The mark draws nothing');
    const got = ratio(arrows(w, mark, state), ground(w, mark, state));
    if (got < 3) fail(`The arrows of the mark reach ${got.toFixed(2)} to 1 on their circle`);
  };

  // ---------- The words over the shadows of the figures (R11) ----------

  // What casts a shadow beside the words, by the name the features give it.
  const FIGURES: Record<string, string> = { logo: '.bdd-mark.insignia, .bdd-mark.mini', phone: '.droid, .rb-phone', window: '.mtd-desk, .browser', screen: '.screen', seal: '.seal', photo: '.bench-photo, .rb-frame, .poster-photo' };
  const placeNamed = (w: World, name: string) => query(w, name === "hero's quality seal" ? '#hero [data-role="site-seal"]' : `#${panelId(name.replace(/ panel$/, ''))}`);
  const castsShadow = (w: World, node: Element) => /drop-shadow\(/.test(declared(w, node, 'filter') ?? '') || !['none', undefined].includes(declared(w, node, 'box-shadow'));
  const holdsText = (node: Element) => Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? ''));

  // What the reader does to a capture, and the colour its mark had before.
  const acts = new WeakMap<World, { state: State; rest: string }>();

  return [
    { pattern: /^the capture of the (.+) panel carries, on the bottom left corner of its frame, the mark that says it enlarges$/, run: (w, name) => {
      const mark = markOf(w, name);
      if (!captureOf(w, name).contains(mark)) fail('The mark is not part of the button of the capture');
      if (!shownElement(w.sheet, mark, w.media)) fail('The mark is not shown');
      const frame = captureOf(w, name).closest(FRAME) ?? fail(`The capture of the ${name} panel has no frame`);
      if (declared(w, mark, 'position') !== 'absolute' || placedBy(w, mark) !== frame) fail(`The mark is not placed by the frame of the capture (${nameOf(frame)})`);
      if (['hidden', 'clip', 'auto', 'scroll'].includes(declared(w, frame, 'overflow') ?? 'visible')) fail('The frame cuts the mark');
      const [width, height] = ['width', 'height'].map((side) => lengthDeclared(w, mark, side) ?? 0);
      if (width !== height || width < 24 || width > 44) fail(`The mark is ${width}x${height}px`);
      // Hung on the corner: it reaches out of the frame on the left, and at the foot it stays by the edge.
      const [left, bottom] = ['left', 'bottom'].map((side) => lengthDeclared(w, mark, side) ?? fail(`The mark declares no ${side}`));
      if (left >= 0 || left < -width || bottom > 0 || bottom < -height / 2) fail(`The mark is ${left}px and ${bottom}px from the corner`);
      if (declared(w, mark, 'border-radius') !== '50%') fail('The mark is not a circle');
      if (ratio(ground(w, mark), [255, 255, 255, 1]) < 10) fail(`The circle of the mark is ${hexOf(ground(w, mark))}, not dark`);
      drawn(w, mark);
    } },
    { pattern: /^the page has 6 of those marks, each in a screenshot button of its own$/, run: (w) => {
      const holders = all(w.document, '.enlarge').map((mark) => mark.closest('button[data-role="zoom"]') ?? fail(`A mark is not in a screenshot button (${nameOf(mark.parentElement!)})`));
      if (holders.length !== 6 || new Set(holders).size !== 6) fail(`${holders.length} marks in ${new Set(holders).size} buttons`);
    } },
    { pattern: /^I (hover over|focus with the keyboard|<action>) the capture of the (.+) panel$/, run: (w, action, name) => {
      if (action !== 'hover over' && action !== 'focus with the keyboard') fail(`Unknown action "${action}"`);
      acts.set(w, { state: action === 'hover over' ? 'hover' : 'focus', rest: hexOf(ground(w, markOf(w, name))) });
      if (action === 'focus with the keyboard') captureOf(w, name).focus();
    } },
    { pattern: /^the mark on the capture of the (.+) panel takes (.+)$/, run: (w, name, accent) => {
      const { state, rest } = acts.get(w) ?? fail('No capture is pointed at or focused');
      const colour = /#[0-9a-f]{6}$/.exec(words(accent))?.[0] ?? fail(`"${accent}" names no colour`);
      const mark = markOf(w, name);
      const lit = hexOf(ground(w, mark, state));
      if (lit !== colour || rest === colour) fail(`The mark goes from ${rest} to ${lit}, not to ${colour}`);
      drawn(w, mark, state);
    } },
    { pattern: /^every text of the (.+) is painted over the shadow of its (.+)$/, run: (w, name, kind) => {
      const place = placeNamed(w, name);
      const figure = place.querySelector(FIGURES[kind] ?? fail(`Unknown figure "${kind}"`)) ?? fail(`The ${name} has no ${kind}`);
      if (!shownElement(w.sheet, figure, w.media) || !castsShadow(w, figure)) fail(`The ${kind} of the ${name} casts no shadow`);
      const texts = all(place, '*').filter((node) => holdsText(node) && !figure.contains(node) && !node.closest('[aria-hidden="true"]') && shownElement(w.sheet, node, w.media));
      if (!texts.length) fail(`The ${name} shows no text`);
      const under = texts.filter((node) => !paintedOver(w, node, figure, place));
      if (under.length) fail(`The shadow of the ${kind} falls over ${under.map((node) => `"${words(node.textContent ?? '').slice(0, 30)}"`).join(', ')}`);
    } }
  ];
}
