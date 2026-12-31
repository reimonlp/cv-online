// The steps of the Pyzza! project page (R55): a page that behaves as its app, with a pizza cut by what it costs and a menu
// that follows the price of an ingredient the visitor moves. Its pieces are found by what they are and hold, its words are
// src/core's data where a scenario quotes them, and what a sentence does not say comes from oracle.ts. What this page and
// Tareas Hogar's say in the same words is own-page.ts's; the steps every project page shares are project.ts's.
import { existsSync } from 'node:fs';
import { normalize } from 'node:path';
import { panel } from '../../src/core/panels.mjs';
import { IMAGES, STORAGE_KEYS } from '../../src/core/rules.mjs';
import {
  PYZZA_ACCENT, PYZZA_BEFORE, PYZZA_BILL, PYZZA_COLOURS, PYZZA_COSTS, PYZZA_LATER_TEXTS, PYZZA_MENU, PYZZA_PARTS, PYZZA_SAYS, PYZZA_SUPPLIES,
  PYZZA_TYPEFACE_FILE, coloursIn, columnsOf, hexOf, isFocusRing, nearestFifty, splitList, splitSpaces
} from '../oracle';
import { createStylesheet, type Stylesheet } from './css';
import { faceOf } from './font-files';
import { pixels, sidesIn } from './layout';
import {
  after, all, announcedSinceBack, announcements, code, fail, holding, inTree, lastAct, liveRegions, measures, noAssertiveRegion, nth, one, ownPageSteps,
  pageKit, perform, same, seen, shown, text, words, type Helpers, type Language, type StepDefinition, type World
} from './own-page';
import { webpSize } from './photo-files';
import { reachableByTab } from './pieces';
import { typesetting } from './typeset';
import { createWorld } from './world';

/** What the project pages' steps already measure. */
interface Shared { touchTarget: (w: World, node: Element, what: string) => void }

const ID = 'pyzza';
const kit = pageKit(ID, 'Pyzza!');
const { P, open, data, main, part, hero, copyOf } = kit;

// ---------- Small readings ----------

// What a node gives a reader: the texts of the pieces that are both shown and in the accessibility tree, one space apart.
const pieces = (w: World, node: Element, keep: (holder: Element) => boolean) => {
  const found: string[] = [];
  const walker = node.ownerDocument.createTreeWalker(node, 4);
  for (let item = walker.nextNode(); item; item = walker.nextNode()) {
    const value = words(item.textContent ?? '');
    if (value && keep(item.parentElement!)) found.push(value);
  }
  return found;
};
const shownPieces = (w: World, node: Element) => pieces(w, node, (holder) => shown(w, holder));
const spoken = (w: World, node: Element) => pieces(w, node, (holder) => shown(w, holder) && inTree(w, holder)).join(' ');
// The smallest of the elements that pass.
const smallest = (nodes: Element[], what: string) => {
  const found = nodes.filter((node) => !nodes.some((other) => other !== node && node.contains(other)));
  return found.length === 1 ? found[0] : fail(`${found.length} elements are ${what}`);
};
// The quoted names of a list, "a", "b" and "c", or none.
const quoted = (list: string, joint: RegExp = /, | and then | and /) => {
  if (list === 'none') return [] as string[];
  const found = Array.from(list.matchAll(/"([^"]+)"/g), ([, name]) => name);
  if (list.replace(/"[^"]+"/g, '').split(joint).join('') !== '' || !found.length) fail(`"${list}" is no list of quoted names`);
  return found;
};
const money = (cents: number, language: Language) => `$${Math.floor(cents / 100)}${language === 'es' ? ',' : '.'}${String(cents % 100).padStart(2, '0')}`;
const centsOf = (value: string, language: Language) => {
  const found = (language === 'es' ? /^\$(\d+),(\d\d)$/ : /^\$(\d+)\.(\d\d)$/).exec(value) ?? fail(`"${value}" is no amount in ${language}`);
  return Number(found[1]) * 100 + Number(found[2]);
};
const priceOf = (value: string) => Number((/^\$(\d+)$/.exec(value) ?? fail(`"${value}" is no price in whole pesos`))[1]);

// ---------- The menu part ----------

const menuPart = (w: World) => part(w, '#precios');
const radiosOf = (w: World) => all(menuPart(w), 'input[type="radio"]') as HTMLInputElement[];
const labelOf = (radio: HTMLInputElement) => (radio.labels?.length === 1 ? radio.labels[0] : fail(`The radio ${radio.value} has ${radio.labels?.length} labels`));
// An ingredient as its label shows it: its name and its price.
const supplyOf = (w: World, radio: HTMLInputElement) => {
  const found = shownPieces(w, labelOf(radio));
  if (found.length !== 2) fail(`An ingredient reads ${found.join(' | ')}, not its name and its price`);
  return { radio, label: labelOf(radio), name: found[0], price: found[1] };
};
const supplies = (w: World) => {
  const found = radiosOf(w);
  if (found.length !== PYZZA_SUPPLIES.length) fail(`The page has ${found.length} ingredients`);
  return found.map((radio) => supplyOf(w, radio));
};
const supplyNamed = (w: World, name: string) => supplies(w).find((item) => item.name === name) ?? fail(`No ingredient is named "${name}"`);
const rangeOf = (w: World, name: string) => PYZZA_SUPPLIES.find((item) => item[code(w)] === name) ?? fail(`"${name}" is none of the six ingredients`);
const sliderOf = (w: World) => one(menuPart(w), 'input[type="range"]') as HTMLInputElement;

// The price of the one picked, large, with its name and its pack.
// Read first from the markup, which costs little, and then from what is shown of the few that may be it.
const pricePicked = (w: World) => smallest(all(menuPart(w), '*').filter((node) => !node.closest('fieldset, ul, [aria-live], [role="status"]') && /^\$\d+/.test(text(node))
  && shown(w, node) && /^\$\d+ [^$]*[^$\d ], [^$]+$/.test(shownPieces(w, node).join(' '))), 'the price picked');

const sentencesIn = (language: Language) => {
  const says = PYZZA_SAYS[language];
  return [says.start, says.same, says.one, says.all, ...Array.from({ length: 9 }, (_, at) => says.many(at + 2))];
};
const sentenceOf = (w: World) => smallest(all(menuPart(w), '*').filter((node) => !node.closest('[aria-live], [role="status"]')
  && sentencesIn(code(w)).includes(text(node)) && shown(w, node) && sentencesIn(code(w)).includes(seen(w, node))), 'the sentence');
const sentence = (w: World) => seen(w, sentenceOf(w));

const costsList = (w: World) => one(menuPart(w), 'dl');
const costs = (w: World) => {
  const list = costsList(w);
  const [names, values] = [all(list, 'dt'), all(list, 'dd')];
  if (names.length !== 3 || values.length !== 3) fail(`${names.length} costs with ${values.length} amounts`);
  return names.map((name, at) => {
    if (!(after(name, values[at]) && name.parentElement === values[at].parentElement) && values[at] !== name.nextElementSibling) fail(`"${text(name)}" has no amount beside it`);
    return { row: name.parentElement!, name: seen(w, name), value: seen(w, values[at]), node: values[at] };
  });
};

const dishes = (w: World) => {
  const found = all(menuPart(w), 'li').filter((node) => node.querySelector('h1, h2, h3, h4, h5, h6'));
  if (found.length !== PYZZA_MENU.length) fail(`The menu has ${found.length} pizzas`);
  return found.map((item) => {
    const heading = one(item, 'h1, h2, h3, h4, h5, h6');
    const priced = all(item, '*').filter((node) => /^\$\d+$/.test(text(node)));
    // The amount of today: the last one of the pizza, after what it was.
    const amount = priced.filter((node) => !priced.some((other) => other !== node && node.contains(other))).at(-1) ?? fail(`"${text(heading)}" has no price`);
    let box: Element = amount;
    while (box.parentElement !== item && !box.parentElement!.contains(heading)) box = box.parentElement!;
    if (!shown(w, amount)) fail(`"${text(heading)}" does not show its price`);
    return { item, heading, amount, box, name: seen(w, heading), price: seen(w, amount) };
  });
};
const dishNamed = (w: World, name: string) => dishes(w).find((item) => item.name === name) ?? fail(`No pizza is named "${name}"`);

const resetButton = (w: World, name: string) => all(menuPart(w), 'button').find((node) => text(node) === name) as HTMLButtonElement | undefined
  ?? fail(`The menu part has no button "${name}": ${all(menuPart(w), 'button').map(text).join(' | ')}`);

// ---------- What the visitor does in the menu part ----------

const event = (w: World, node: Element, type: string, extra: object = {}) => node.dispatchEvent(Object.assign(new w.dom.window.Event(type, { bubbles: true, cancelable: true }), extra));

function pick(w: World, name: string) {
  const { radio, label } = supplyNamed(w, name);
  if (radio.disabled) fail(`"${name}" is disabled`);
  if (!shown(w, label)) fail(`"${name}" is not shown`);
  perform(w, () => (label as HTMLElement).click());
  if (!radio.checked) fail(`Picking "${name}" does not pick it`);
}

// The slider of the ingredient picked, ready for a price it holds: one out of its range would be clamped in silence.
function sliderFor(w: World, price: number) {
  const picked = supplies(w).filter((item) => item.radio.checked);
  if (picked.length !== 1) fail(`${picked.length} ingredients are picked`);
  const range = rangeOf(w, picked[0].name);
  if (!(price >= range.lowest && price <= range.highest)) fail(`$${price} is out of the slider of "${picked[0].name}", $${range.lowest} to $${range.highest}`);
  const slider = sliderOf(w);
  if (slider.disabled || !shown(w, slider)) fail('The slider cannot be moved');
  return slider;
}
function drag(w: World, price: number) {
  const slider = sliderFor(w, price);
  perform(w, () => {
    slider.value = String(price);
    if (slider.value !== String(price)) fail(`The slider stops at ${slider.value}, not $${price}`);
    event(w, slider, 'input');
  });
}
const release = (w: World) => perform(w, () => { event(w, sliderOf(w), 'change'); });
function move(w: World, name: string, price: number) {
  if (!supplyNamed(w, name).radio.checked) pick(w, name);
  drag(w, price);
  release(w);
}

// What a browser does with a key on a range input: it moves a step or goes to an end, and says so only when it moved.
const KEYS: Record<string, { key: string; to: (value: number, min: number, max: number) => number }> = {
  'the right arrow': { key: 'ArrowRight', to: (value, _, max) => Math.min(value + 1, max) },
  'the left arrow': { key: 'ArrowLeft', to: (value, min) => Math.max(value - 1, min) },
  End: { key: 'End', to: (_, __, max) => max },
  Home: { key: 'Home', to: (_, min) => min }
};
const TIMES: Record<string, number> = { '': 1, ' twice': 2, ' five times': 5 };
function press(w: World, keys: string) {
  const presses = keys.split(' and then ').flatMap((item) => {
    const [, name, times = ''] = /^(the right arrow|the left arrow|End|Home)( twice| five times)?$/.exec(item) ?? fail(`Unknown keys "${item}"`);
    return Array<(typeof KEYS)[string]>(TIMES[times]).fill(KEYS[name]);
  });
  const slider = sliderOf(w);
  if (slider.disabled || !shown(w, slider)) fail('The slider cannot be moved');
  slider.focus();
  for (const { key, to } of presses) {
    perform(w, () => {
      if (event(w, slider, 'keydown', { key })) {
        const next = String(to(Number(slider.value), Number(slider.min), Number(slider.max)));
        if (next !== slider.value) {
          slider.value = next;
          event(w, slider, 'input');
          event(w, slider, 'change');
        }
      }
      event(w, slider, 'keyup', { key });
    });
  }
}

function reset(w: World, name: string) {
  const button = resetButton(w, name);
  if (!shown(w, button) || button.disabled) fail(`The button "${name}" is not in view`);
  button.focus();
  perform(w, () => button.click());
}

/** The texts only a move shows: every one of them read by `look`, and the page back as it arrived. */
export function pyzzaMoments(w: World, look: () => void) {
  const name = (at: number) => PYZZA_SUPPLIES[at][code(w)];
  const back = () => reset(w, data().prices.reset[code(w)]);
  for (const at of [4, 5]) { pick(w, name(at)); look(); }
  // Seven pizzas, then the same cost, one pizza and the eleven.
  for (const [at, price] of [[5, 870], [0, 46], [2, 105], [0, 109]]) { move(w, name(at), price); look(); back(); }
  pick(w, name(0));
}

/** The lines the page writes with more than one text of its data, and the sentence of several pizzas with its number. */
export function pyzzaWritten(language: Language) {
  const prices = data().prices as unknown as { supplies: { name: Record<Language, string>; pack: Record<Language, string>; price: number }[]; menu: { price: number }[]; before: Record<Language, string> };
  const made = data().made as unknown as { chips: Record<Language, string>[] };
  return [
    ...prices.supplies.map((item) => `${item.name[language]}, ${item.pack[language]}`),
    ...[...prices.supplies, ...prices.menu].map((item) => `$${item.price}`),
    ...prices.menu.map((item) => `${prices.before[language]} $${item.price}`),
    made.chips.map((chip) => chip[language]).join(' · '),
    ...Array.from({ length: 9 }, (_, at) => PYZZA_SAYS[language].many(at + 2))
  ];
}

// ---------- Where the slider is and what moves the page ----------

const HEIGHT = 48;
const placed = new WeakMap<Document, { chain: Element[]; top: number }>();
// jsdom lays nothing out: the slider, and what holds it inside its part, say their box stands in the window or above it.
function placeSlider(w: World, where: string) {
  if (where !== 'in view' && where !== 'out of view') fail(`Unknown place "${where}"`);
  const chain: Element[] = [];
  for (let at: Element | null = sliderOf(w); at && at !== menuPart(w); at = at.parentElement) chain.push(at);
  const top = where === 'in view' ? 300 : -600;
  const { window } = w.dom;
  for (const node of chain) {
    (node as HTMLElement).getBoundingClientRect = () => ({ x: 20, y: top, top, left: 20, right: 340, bottom: top + HEIGHT, width: 320, height: HEIGHT, toJSON() { return this; } }) as DOMRect;
  }
  Object.defineProperty(window, 'innerHeight', { get: () => w.media.height, configurable: true });
  Object.defineProperty(w.document.documentElement, 'clientHeight', { get: () => w.media.height, configurable: true });
  placed.set(w.document, { chain, top });
  try { w.showShareOn((target) => chain.includes(target), where === 'in view' ? 1 : 0); } catch { /* The page observes none of it. */ }
}

// How far each thing the page asked for moves the slider's box, and whether the slider is in the window after it.
function scrollsOf(w: World) {
  const { chain, top } = placed.get(w.document) ?? fail('No scenario said where the slider is');
  const slider = chain[0];
  const visible = (at: number) => at >= 0 && at + HEIGHT <= w.media.height;
  return lastAct(w).scrolls.flatMap((scroll) => {
    if (scroll.kind === 'focus') return chain.includes(scroll.on!) && !visible(top) ? [{ to: true, what: 'focus on the slider' }] : [];
    if (scroll.kind === 'into') {
      if (!chain.includes(scroll.on!)) return [{ to: false, what: `scrollIntoView of ${text(scroll.on).slice(0, 30) || scroll.on!.tagName}` }];
      const nearest = (scroll.args[0] as ScrollIntoViewOptions | undefined)?.block === 'nearest';
      return nearest && visible(top) ? [] : [{ to: true, what: `scrollIntoView of ${scroll.on === slider ? 'the slider' : 'what holds the slider'}` }];
    }
    const [first, second] = scroll.args as [number | ScrollToOptions, number?];
    const asked = typeof first === 'object' ? first.top ?? 0 : second ?? 0;
    // The window stands at its top: scrollTo and scroll name a place, scrollBy a distance.
    const delta = asked;
    return delta === 0 ? [] : [{ to: visible(top - delta), what: `${scroll.name} by ${delta}` }];
  });
}

// ---------- The bill and the cut pizza ----------

const billPart = (w: World) => part(w, '#cuenta');
const billLists = (w: World) => {
  const found = all(billPart(w), 'dl');
  return found.length === 2 ? { costs: found[0], totals: found[1], sheet: holding(found) } : fail(`The bill has ${found.length} lists`);
};
// A row of the bill: its name, its amount, and the lines under them.
const billRows = (w: World, list: Element) => all(list, 'dt').map((term) => {
  const values: Element[] = [];
  for (let at = term.nextElementSibling; at && at.tagName === 'DD'; at = at.nextElementSibling) values.push(at);
  const small = term.querySelector('small');
  const name = words(Array.from(term.childNodes).filter((node) => node !== small).map((node) => node.textContent).join(''));
  const [amount = fail(`"${name}" has no amount`), ...lines] = values;
  if (!shown(w, term) || !shown(w, amount)) fail(`"${name}" is not shown`);
  return { row: term.parentElement!, term, name, value: seen(w, amount), amount, lines: [...(small ? [small] : []), ...lines].map((node) => seen(w, node)) };
});
const costRows = (w: World) => {
  const found = billRows(w, billLists(w).costs);
  return found.length === PYZZA_BILL.length ? found : fail(`The bill has ${found.length} costs`);
};
const totalRows = (w: World) => {
  const found = billRows(w, billLists(w).totals);
  return found.length === 3 ? found : fail(`The bill has ${found.length} totals`);
};
const costsSum = (w: World) => costRows(w).reduce((sum, row) => sum + centsOf(row.value, code(w)), 0);

const cutOf = (w: World) => one(billPart(w), 'svg').parentElement!;
const priceCards = (w: World) => Array.from(cutOf(w).children).filter((node) => node.tagName.toLowerCase() !== 'svg' && shown(w, node));

const WEDGE = /^M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*L\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*A\s*([\d.]+)[ ,]+([\d.]+)\s+0\s+([01])[ ,]+1\s+(-?[\d.]+)[ ,]+(-?[\d.]+)\s*Z$/;
// The angle of a point, in degrees clockwise from the top of the pizza.
const angleOf = (x: number, y: number, cx: number, cy: number) => (Math.atan2(x - cx, cy - y) * 180 / Math.PI + 360) % 360;
/** The ten portions of the drawing, each with the wedge its paths draw, clockwise from the top. */
function portions(w: World) {
  const svg = one(billPart(w), 'svg');
  const found = Array.from(svg.children).filter((node) => node.tagName === 'g').map((group) => {
    const wedges = all(group, 'path').flatMap((path) => {
      const match = WEDGE.exec(words(path.getAttribute('d') ?? ''));
      return match ? [{ path, d: words(path.getAttribute('d')!), numbers: match.slice(1).map(Number) }] : [];
    });
    if (!wedges.length || new Set(wedges.map((item) => item.d)).size !== 1) fail('A portion draws no one wedge');
    const [cx, cy, x1, y1, radius, , large, x2, y2] = wedges[0].numbers;
    let from = angleOf(x1, y1, cx, cy);
    if (from > 359.99) from = 0;
    const sweep = (angleOf(x2, y2, cx, cy) - from + 360) % 360;
    if ((large === 1) !== (sweep > 180) || sweep === 0) fail(`The wedge ${wedges[0].d} goes the long way round`);
    return { group, wedges, from, to: from + sweep, centre: [cx, cy], radius };
  });
  if (found.length !== PYZZA_BILL.length) fail(`The pizza is cut in ${found.length} portions`);
  return found.sort((a, b) => a.from - b.from);
}
type Portion = ReturnType<typeof portions>[number];

// What a portion shows: a photo clipped to its own wedge, or one solid colour.
function lookOf(w: World, portion: Portion) {
  const images = all(portion.group, 'image');
  if (images.length) {
    if (images.length !== 1) fail('A portion shows several pictures');
    const clip = /url\(["']?#([^"')]+)/.exec(images[0].getAttribute('clip-path') ?? '')?.[1] ?? fail('The photo is not clipped to its portion');
    const clipped = w.document.getElementById(clip)?.querySelector('path')?.getAttribute('d');
    if (words(clipped ?? '') !== portion.wedges[0].d) fail('The photo is clipped to another shape than its portion');
    const file = fileOf(w, images[0].getAttribute('href') ?? images[0].getAttribute('xlink:href') ?? '');
    if (!existsSync(file)) fail(`The photo ${file} is no file of the site`);
    if (!shown(w, images[0])) fail('The photo is not shown');
    return 'its photo';
  }
  if (portion.group.querySelector('pattern, linearGradient, radialGradient, foreignObject')) fail('A portion is drawn with a pattern');
  const drawn = portion.wedges.filter((item) => !item.path.closest('clipPath'));
  if (drawn.length !== 1) fail('A portion of one colour is not one wedge');
  const fill = w.sheet.value(drawn[0].path, 'fill', w.media) ?? drawn[0].path.getAttribute('fill') ?? '';
  const colours = coloursIn(w.sheet.resolve(drawn[0].path, fill, w.media));
  if (colours.length !== 1 || colours[0][3] !== 1) fail(`A portion is filled with "${fill}"`);
  return 'one colour';
}

// The file of the site an address of the open page names.
function fileOf(w: World, address: string) {
  return normalize(new URL(address, w.dom.window.location.href).pathname.slice(1));
}

// How far a portion stands from where the wedge is drawn.
function distance(w: World, group: Element, sheet: Stylesheet) {
  const lengths = (value: string | undefined) => {
    if (!value || value === 'none') return [0, 0];
    const [x, y = '0px'] = splitSpaces(sheet.resolve(group, value, w.media).trim());
    return [pixels(w, x, 0), pixels(w, y, 0)];
  };
  const transform = sheet.value(group, 'transform', w.media) ?? '';
  const called = /^translate\((.*)\)$/.exec(words(transform));
  if (transform && transform !== 'none' && !called) fail(`A portion is transformed by ${transform}`);
  const [a, b] = called ? (() => {
    const [x, y = '0px'] = splitList(sheet.resolve(group, called[1], w.media).trim());
    return [pixels(w, x.trim(), 0), pixels(w, y.trim(), 0)];
  })() : [0, 0];
  const [c, d] = lengths(sheet.value(group, 'translate', w.media));
  return Math.hypot(a + c, b + d);
}

const rests = new WeakMap<Document, number[]>();
const pointedOn = new WeakMap<Document, Element>();
// The pointer leaves what it was on and comes onto another node, as a mouse does.
function pointAt(w: World, node: Element) {
  const last = pointedOn.get(w.document);
  const fire = (on: Element, type: string, bubbles: boolean, related: Element | null) =>
    on.dispatchEvent(new w.dom.window.MouseEvent(type, { bubbles, cancelable: true, relatedTarget: related }));
  const chain = (from: Element, other: Element | null) => {
    const found: Element[] = [];
    for (let at: Element | null = from; at && !(other && at.contains(other)); at = at.parentElement) found.push(at);
    return found;
  };
  perform(w, () => {
    if (last) {
      for (const type of ['pointerout', 'mouseout']) fire(last, type, true, node);
      for (const on of chain(last, node)) for (const type of ['pointerleave', 'mouseleave']) fire(on, type, false, node);
    }
    for (const type of ['pointerover', 'mouseover']) fire(node, type, true, last ?? null);
    for (const on of chain(node, last ?? null).reverse()) for (const type of ['pointerenter', 'mouseenter']) fire(on, type, false, last ?? null);
  });
  pointedOn.set(w.document, node);
}
const billName = (w: World, name: string) => {
  const at = PYZZA_BILL.findIndex((item) => item[code(w)] === name);
  return at >= 0 ? at : fail(`"${name}" is none of the ten costs`);
};
const drawnPiece = (portion: Portion) => portion.group.querySelector(':scope > image') ?? portion.wedges.find((item) => !item.path.closest('clipPath'))?.path ?? portion.group;
function pointing(w: World, action: string) {
  rests.set(w.document, portions(w).map((item) => distance(w, item.group, w.sheet)));
  for (const [at, item] of action.split(' and then ').entries()) {
    if (at && item === 'away from the bill') { pointAt(w, one(open(w), '.topbar a:not([data-role])')); continue; }
    const [, verb, kind, name] = /^(point )?at the (line|portion) "(.+)"$/.exec(item) ?? fail(`Unknown pointing "${item}"`);
    if (!at !== Boolean(verb)) fail(`Unknown pointing "${action}"`);
    const index = billName(w, name);
    if (kind === 'portion') pointAt(w, drawnPiece(portions(w)[index]));
    else pointAt(w, (costRows(w).find((row) => row.name === name) ?? fail(`The bill has no line "${name}"`)).term);
  }
}

const browsers = new WeakMap<World, boolean>();
// The stylesheets as a browser with or without scroll-driven animations reads them: what its @supports answers.
function supportsSheet(w: World) {
  const has = browsers.get(w) ?? true;
  let source = w.cssSource.replace(/\/\*[\s\S]*?\*\//g, '');
  const asked = /@supports\s+(not\s+)?\(\s*animation-timeline\s*:\s*view\(\s*\)\s*\)\s*\{/;
  for (let found = asked.exec(source); found; found = asked.exec(source)) {
    const start = found.index + found[0].length;
    let depth = 1;
    let end = start;
    for (; end < source.length && depth; end += 1) depth += source[end] === '{' ? 1 : source[end] === '}' ? -1 : 0;
    const holds = Boolean(found[1]) !== has;
    source = source.slice(0, found.index) + (holds ? source.slice(start, end - 1) : '') + source.slice(end);
  }
  if (/@supports[^{]*(animation|view\(|scroll\()/.test(source)) fail('The styles ask @supports about animations in a way the steps do not read');
  return { sheet: createStylesheet(source), source };
}
// The seconds of the first of the two times a transition or an animation shorthand names, or of its duration longhand.
const duration = (value: string | undefined) => splitList(value ?? '').map((item) => {
  const found = /(?:^|\s)(\d*\.?\d+)(m?s)(?=\s|$)/.exec(item.replace(/\([^)]*\)/g, ''));
  return found ? Number(found[1]) / (found[2] === 'ms' ? 1000 : 1) : 0;
});
const moves = (w: World, group: Element, sheet: Stylesheet) => {
  const declaredValue = (property: string) => {
    const found = sheet.value(group, property, w.media);
    return found === undefined ? undefined : words(sheet.resolve(group, found, w.media));
  };
  const scrolled = /view\(|scroll\(/.test(declaredValue('animation-timeline') ?? '') && !/^(none)?$/.test(declaredValue('animation-name') ?? '');
  const timed = duration(declaredValue('animation')).some(Boolean) || duration(declaredValue('animation-duration')).some(Boolean);
  const transition = declaredValue('transition');
  const eased = splitList(transition ?? '').some((item) => /^\s*(transform|translate|all)\b|^\s*\d/.test(item) && duration(item)[0] > 0)
    || duration(declaredValue('transition-duration')).some(Boolean) && /transform|translate|all/.test(declaredValue('transition-property') ?? 'all');
  return { scrolled, timed, eased, name: declaredValue('animation-name') };
};

// ---------- The steps ----------

export function pyzzaSteps(h: Helpers, shared: Shared): StepDefinition[] {
  const { declared, lengthDeclared, laysInRow } = h;
  const { facesOf, familyOf, italic, sizeOf, faceFor, textHolders } = typesetting(h);
  const { inPlace, reversed, inkColour, fadedTextsReach, jumpButton } = measures(h);
  const step = (pattern: string, run: StepDefinition['run']): StepDefinition => ({ pattern: new RegExp(`^${pattern}$`), run });

  const columnsIn = (w: World, node: Element) => (/grid$/.test(declared(w, node, 'display') ?? '') ? Math.max(1, columnsOf(declared(w, node, 'grid-template-columns') ?? '')) : 1);
  // The items a box lays out: what display: contents passes on, without what is out of the flow or not displayed.
  const itemsOf = (w: World, box: Element): Element[] => Array.from(box.children).flatMap((child) => {
    const display = declared(w, child, 'display');
    if (display === 'contents') return itemsOf(w, child);
    return display === 'none' || ['absolute', 'fixed'].includes(declared(w, child, 'position') ?? '') ? [] : [child];
  });
  const spans = (w: World, node: Element) => declared(w, node, 'grid-column') === '1 / -1';
  const boxOf = (w: World, node: Element) => {
    let at = node.parentElement!;
    while (declared(w, at, 'display') === 'contents') at = at.parentElement!;
    return at;
  };

  // ---------- Stickiness ----------

  // What sticks among a node and what holds it, up to its part.
  const stuck = (w: World, node: Element, section: Element) => {
    const found: Element[] = [];
    for (let at: Element | null = node; at && at !== section; at = at.parentElement) {
      if (declared(w, at, 'display') === 'contents') continue;
      const position = declared(w, at, 'position');
      if (position === 'sticky' || position === 'fixed') found.push(at);
    }
    return found;
  };
  const staysUnderBar = (w: World, box: Element, what: string) => {
    const bar = one(open(w), '.topbar');
    const barTop = lengthDeclared(w, bar, 'top');
    if (declared(w, bar, 'position') !== 'sticky' || barTop !== 0) fail('The top bar does not stay at the top');
    if (declared(w, box, 'position') !== 'sticky') fail(`${what} is ${declared(w, box, 'position')}, not sticky`);
    const top = lengthDeclared(w, box, 'top') ?? fail(`${what} sticks to no top`);
    if (top < 44) fail(`${what} sticks at ${top}px, under the top bar`);
    for (let at = box.parentElement; at && at !== w.document.documentElement; at = at.parentElement) {
      for (const property of ['overflow', 'overflow-y']) {
        if (/hidden|auto|scroll/.test(declared(w, at, property) ?? '')) fail(`${at.className || at.tagName} keeps ${what} from sticking: ${property}`);
      }
    }
    const holder = boxOf(w, box);
    if (columnsIn(w, holder) > 1 && !/^(start|flex-start|self-start)$/.test(declared(w, box, 'align-self') ?? declared(w, holder, 'align-items') ?? 'stretch')) {
      fail(`${what} is stretched over its row, so it cannot stick`);
    }
  };

  // ---------- Focus rings ----------

  // The ring a control shows with the focus of the keyboard: its own, or its label's where the control is not drawn.
  const ringOf = (w: World, control: Element) => {
    const sheet = createStylesheet(w.cssSource.replace(/:focus-visible|:focus(?![-\w])/g, '[data-acc-focus]'));
    const drawn = control.matches('input[type="radio"]') && !shown(w, control) ? labelOf(control as HTMLInputElement) : control;
    control.setAttribute('data-acc-focus', '');
    try {
      const read = (property: string) => {
        const found = sheet.value(drawn, property, w.media);
        return found === undefined ? undefined : words(sheet.resolve(drawn, found, w.media));
      };
      const [outline, outlineColour, shadow] = [read('outline'), read('outline-color'), read('box-shadow')];
      const what = `"${text(drawn).slice(0, 30) || control.tagName}"`;
      if (isFocusRing(outline, undefined)) {
        return hexOf(coloursIn(outlineColour ?? outline!).filter((colour) => colour[3] > 0)[0] ?? fail(`The outline of ${what} takes the text's colour`));
      }
      if (isFocusRing(undefined, shadow)) return hexOf(coloursIn(shadow!).filter((colour) => colour[3] > 0)[0]);
      return fail(`${what} shows no focus ring: outline ${outline}, box-shadow ${shadow}`);
    } finally {
      control.removeAttribute('data-acc-focus');
    }
  };
  const RINGED: Record<string, (w: World) => Element[]> = {
    'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
    'filled button of the header': (w) => all(copyOf(w), 'a').filter((link) => coloursIn(declared(w, link, 'background-color') ?? declared(w, link, 'background') ?? '').some((colour) => colour[3] === 1)),
    'ingredient picked': (w) => radiosOf(w).filter((radio) => radio.checked),
    slider: (w) => [sliderOf(w)],
    'address button of the contact': (w) => all(part(w, '#contacto'), 'a[href^="mailto:"]'),
    'way back of the contact': (w) => all(part(w, '#contacto'), 'a[href="../#pyzza"]')
  };

  // ---------- The menu part ----------

  const accented = (w: World, node: Element) => [node, ...all(node, '*')].filter((item) => shown(w, item) && Array.from(item.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')))
    .some((item) => hexOf(coloursIn(w.sheet.resolve(item, w.sheet.inherited(item, 'color', w.media) ?? '', w.media))[0] ?? fail(`"${text(item)}" has no colour`)) === PYZZA_ACCENT);
  const accentedAre = (w: World, items: { name: string; node: Element }[], accent: string, list: string) => {
    if (accent !== PYZZA_ACCENT) fail(`${accent} is not the page's accent`);
    const wanted = quoted(list);
    for (const name of wanted) if (!items.some((item) => item.name === name)) fail(`The page has no "${name}"`);
    same(items.filter((item) => accented(w, item.node)).map((item) => item.name).join(' | '), items.filter((item) => wanted.includes(item.name)).map((item) => item.name).join(' | '), 'What is in the accent');
  };

  const at2021 = (w: World) => {
    const language = code(w);
    same(supplies(w).map((item) => `${item.name} ${item.price}`).join(' | '), PYZZA_SUPPLIES.map((item) => `${item[language]} $${item.price}`).join(' | '), 'The six ingredients');
    same(costs(w).map((item) => `${item.name} ${item.value}`).join(' | '), PYZZA_COSTS.map((item) => `${item[language]} ${money(item.cents, language)}`).join(' | '), 'The three costs');
    same(dishes(w).map((item) => `${item.name} ${spoken(w, item.box)}`).join(' | '), PYZZA_MENU.map((item) => `${item[language]} $${item.price}`).join(' | '), 'The menu');
    const lit = [...supplies(w).map((item) => item.label), ...costs(w).map((item) => item.row), ...dishes(w).map((item) => item.item)].filter((node) => accented(w, node));
    if (lit.length) fail(`"${text(lit[0])}" is in the accent`);
  };

  const asOnArrival = (w: World, picked: string) => {
    at2021(w);
    const checked = supplies(w).filter((item) => item.radio.checked);
    same(checked.map((item) => item.name).join(' | '), picked, 'What is picked');
    const range = rangeOf(w, picked);
    same(spoken(w, pricePicked(w)), `$${range.price} ${picked}, ${range.pack[code(w)]}`, 'The price picked');
    same(`$${sliderOf(w).value}`, `$${range.price}`, 'The slider');
    same(sentence(w), PYZZA_SAYS[code(w)].start, 'The sentence');
    const buttons = all(menuPart(w), 'button').filter((node) => shown(w, node));
    if (buttons.length) fail(`The menu part shows the button "${text(buttons[0])}"`);
    const said = [...liveRegions(w).map(text).filter(Boolean), ...announcedSinceBack(w).map((item) => item.said)];
    if (said.length) fail(`The page announces "${said[0]}"`);
    noAssertiveRegion(w);
  };

  // The pieces of the menu part, in the order the sentence names them.
  const menuPieces = (w: World, costsName: string, resetName: string, menuName: string) => {
    const section = menuPart(w);
    const heading = one(section, 'h2');
    const lead = all(section, 'p').find((node) => after(heading, node)) ?? fail('The menu part has no lead');
    const radios = radiosOf(w);
    if (radios.length !== PYZZA_SUPPLIES.length) fail(`${radios.length} ingredients`);
    const ingredients = one(section, 'fieldset');
    if (radios.some((radio) => !ingredients.contains(radio))) fail('The ingredients are not one group');
    const titled = (name: string) => all(section, 'h3').find((node) => seen(w, node) === name) ?? fail(`The menu part has no "${name}"`);
    const list = costsList(w);
    const pizzas = dishes(w)[0].item.parentElement!;
    const found = [heading, lead, ingredients, pricePicked(w), sliderOf(w), sentenceOf(w), titled(costsName), list, resetButton(w, resetName), titled(menuName), pizzas];
    found.forEach((node, at) => { if (at && !after(found[at - 1], node)) fail(`"${text(node).slice(0, 30) || node.tagName}" is out of order`); });
    inPlace(w, found);
    return found;
  };

  const touchesAndRings = (w: World) => {
    const buttons = all(menuPart(w), 'button').filter((node) => shown(w, node));
    for (const radio of radiosOf(w)) shared.touchTarget(w, labelOf(radio), `The radio "${text(labelOf(radio))}"`);
    const slider = sliderOf(w);
    const height = lengthDeclared(w, slider, 'height') ?? fail('The slider declares no height');
    if (height < 44) fail(`The slider is ${height}px tall`);
    if (declared(w, slider, 'width') !== '100%' && (lengthDeclared(w, slider, 'width') ?? 0) < 44) fail('The slider is not 44px wide for sure');
    for (const button of buttons) shared.touchTarget(w, button, `"${text(button)}"`);
    for (const control of [...radiosOf(w), slider, ...buttons]) {
      ringOf(w, control);
      const picked = !control.matches('input[type="radio"]') || (control as HTMLInputElement).checked;
      if (picked && !reachableByTab(w.sheet, control, w.media)) fail(`"${text(control) || control.tagName}" cannot be reached with Tab`);
    }
    if (radiosOf(w).filter((radio) => radio.checked).length !== 1) fail('No ingredient is picked');
  };

  const announcedOnly = (w: World, wanted: string[]) => {
    noAssertiveRegion(w);
    const found = announcements(w);
    if (found.some((item) => item.politeness !== 'polite')) fail('Something is not announced politely');
    same(found.map((item) => item.said).join(' | '), wanted.join(' | '), 'What is announced');
  };

  const own = ownPageSteps(h, kit, {
    parts: PYZZA_PARTS,
    groundOf: (w, name) => {
      const read: Record<string, () => Element> = {
        'top bar': () => one(open(w), '.topbar'),
        hero: () => hero(w),
        'cut pizza': () => cutOf(w),
        bill: () => billLists(w).costs,
        'totals of the bill': () => billLists(w).totals,
        'menu part': () => menuPart(w),
        'how it is made': () => part(w, '#app'),
        contact: () => part(w, '#contacto')
      };
      return (read[name] ?? fail(`Unknown part "${name}"`))();
    },
    colours: PYZZA_COLOURS,
    pieceColours: {
      'chapter of the label': (w) => inkColour(w, one(hero(w), '.kicker .chapter')),
      'rest of the label': (w) => {
        const label = one(hero(w), '.kicker');
        const rest = textHolders(label.parentElement!).filter((node) => label.contains(node) && !node.closest('.chapter'));
        const found = new Set(rest.map((node) => inkColour(w, node)));
        return found.size === 1 ? [...found][0] : fail(`The rest of the label is in ${[...found].join(' and ') || 'nothing'}`);
      },
      '"Py" of the title': (w) => inkColour(w, textHolders(one(hero(w), 'h1')).find((node) => text(node) === 'Py') ?? fail('The title has no "Py"')),
      '"zza!" of the title': (w) => inkColour(w, textHolders(one(hero(w), 'h1')).find((node) => text(node) === 'zza!') ?? fail('The title has no "zza!"'))
    },
    typefaces: ['Archivo', 'Inter', 'JetBrains Mono'],
    typefaceFiles: [PYZZA_TYPEFACE_FILE],
    pieces: {
      'back link': (w) => all(open(w), '.topbar a:not([data-role])'),
      label: (w) => all(hero(w), '.kicker'),
      title: (w) => all(hero(w), 'h1'),
      pitch: (w) => all(hero(w), '.pitch'),
      'buttons of the header': (w) => all(copyOf(w), 'a'),
      'headings of the parts': (w) => all(main(w), 'h2'),
      'amounts of the bill': (w) => [...costRows(w), ...totalRows(w)].map((row) => row.amount),
      ingredients: (w) => supplies(w).map((item) => item.label),
      'price picked': (w) => [pricePicked(w)],
      'prices of the menu': (w) => dishes(w).map((item) => item.amount),
      technologies: (w) => [textHolders(part(w, '#app')).find((node) => text(node).includes(' · ')) ?? fail('No line names the technologies')],
      'buttons of the contact': (w) => all(part(w, '#contacto'), '.actions a'),
      'headers of the windows': (w) => all(part(w, '#app'), '.browser .addr'),
      'code of the language toggle': (w) => all(open(w), '[data-role="language-toggle"] > span')
    },
    pieceCounts: { 'buttons of the header': 2, 'headings of the parts': 4, 'amounts of the bill': 13, ingredients: 6, 'prices of the menu': 11, 'buttons of the contact': 2, 'headers of the windows': 2 },
    // The wordmark keeps the panel's lettering: an italic of Inter, which the site slants from its upright file.
    face: (w, node, typeface) => {
      const family = familyOf(w, node);
      if (typeface !== 'Inter' || !italic(w, node) || facesOf(w).some((face) => face.family === family && face.italic)) { faceFor(w, node, typeface); return; }
      const faces = facesOf(w).filter((face) => face.family === family);
      if (!faces.length || faces.some((face) => !faceOf(face.file).family.startsWith('Inter') || face.partial)) fail(`"${text(node)}" is set in ${family}, not Inter`);
    },
    made: '#app',
    outside: { name: 'menu part', node: menuPart },
    later: PYZZA_LATER_TEXTS,
    carried: 'the six of a moved price or another ingredient',
    exceptions: (language) => {
      const prices = data().prices as unknown as { supplies: { pack: Record<Language, string> }[]; says: Record<string, Record<Language, string>> };
      // The yeast's pack, the oil's and the four sentences of a moved price.
      return [prices.supplies[4].pack[language], prices.supplies[5].pack[language], ...['same', 'one', 'many', 'all'].map((key) => prices.says[key][language])].map(words);
    },
    htmlMayRead: (found) => {
      if (/\{n\}|^(Cambian \d+ de las 11 pizzas\.|\d+ of the 11 pizzas change\.)$/.test(found)) fail(`The HTML reads "${found}"`);
    }
  });

  return [
    ...own,

    // ---------- The hero ----------
    step(`the title of the ${P} is the Pyzza! panel's wordmark: the slice, "(.+)" and "(.+)"`, (w, first, second) => {
      const title = one(hero(w), 'h1');
      const home = createWorld();
      home.storage.set(STORAGE_KEYS.language, code(w));
      home.open();
      const mark = home.document.querySelector(`#${ID} .wordmark`) ?? fail('The panel has no wordmark');
      const slice = (node: Element) => node.querySelector('svg')?.innerHTML.replace(/\s+/g, ' ') ?? fail('The wordmark draws no slice');
      same(slice(title), slice(mark), 'The slice');
      if (title.querySelector('svg')!.getAttribute('aria-hidden') !== 'true') fail('The slice is read by screen readers');
      same(text(title), text(mark), 'The wordmark');
      same(textHolders(title).map(text).join(' | '), `${first} | ${second}`, 'The wordmark\'s two pieces');
    }),
    step(`header button (\\S+) of the ${P} reads "(.+)", is (filled|outlined|<look>) and jumps to (\\S+)`, (w, position, label, look, address) => {
      const links = all(copyOf(w), 'a');
      if (links.length !== 2) fail(`The header has ${links.length} buttons`);
      jumpButton(w, nth(links, position, 'header button'), label, look, address);
    }),
    step(`the hero copy of the ${P} holds, in order and only, the label, the title, the pitch and the two buttons`, (w) => {
      const children = Array.from(copyOf(w).children);
      const roles = children.map((node) => (node.matches('.kicker') ? 'label' : node.tagName === 'H1' ? 'title' : node.matches('.pitch') ? 'pitch'
        : node.querySelectorAll('a').length === 2 && node.children.length === 2 ? 'buttons' : node.tagName));
      same(roles.join(', '), 'label, title, pitch, buttons', 'The copy holds');
      inPlace(w, [...children, ...all(children[3], 'a')]);
    }),
    step(`the hero of the ${P} shows the photo "(.+)", a square file drawn round, as tall as wide`, (w, alt) => {
      const image = one(hero(w), 'img') as HTMLImageElement;
      same(image.getAttribute('alt') ?? '', alt, 'The photo');
      if (!shown(w, image) || !inTree(w, image)) fail('The photo is not shown');
      const sources = [image.getAttribute('src')!, ...splitList(image.getAttribute('srcset') ?? '').filter(Boolean).map((item) => item.trim().split(/\s+/)[0])];
      for (const source of sources) {
        const { width, height } = webpSize(fileOf(w, source));
        if (width !== height) fail(`${source} is ${width} by ${height} pixels, not square`);
      }
      same(declared(w, image, 'border-radius') ?? 'none', '50%', 'The rounding of the photo');
      const [height, ratio] = [declared(w, image, 'height') ?? 'auto', declared(w, image, 'aspect-ratio') ?? 'auto'];
      if (height !== 'auto' || !/^(auto|1|1 \/ 1)$/.test(ratio)) fail(`The photo is drawn ${height} tall, at a ratio of ${ratio}`);
    }),
    step(`the price card on the pizza of the ${P} reads "(.+)", "(.+)" and "(.+)"`, (w, name, price, when) => {
      const card = one(one(hero(w), 'figure'), 'figcaption');
      same(spoken(w, card), `${name} ${price} ${when}`, 'The price card');
    }),
    step(`the pizza of the hero of the ${P} sits (at the right of|under|<place>) the copy`, (w, place) => {
      if (place !== 'at the right of' && place !== 'under') fail(`Unknown place "${place}"`);
      const figure = one(hero(w), 'figure');
      const copy = copyOf(w);
      if (figure.parentElement !== hero(w) || copy.parentElement !== hero(w) || !after(copy, figure)) fail('The pizza and the copy are not the hero\'s two pieces');
      inPlace(w, [figure, copy]);
      let found: string;
      if (['absolute', 'fixed'].includes(declared(w, figure, 'position') ?? '')) {
        const { width } = w.media;
        const left = pixels(w, declared(w, figure, 'left') ?? fail('The pizza is placed at no left'), width);
        const start = pixels(w, sidesIn(w, hero(w), 'padding').left, width);
        const wide = pixels(w, declared(w, copy, 'width') ?? fail('The copy declares no width'), width);
        if (left < start + wide) fail(`The pizza starts at ${left}px, over the copy that ends at ${start + wide}px`);
        found = 'at the right of';
      } else {
        const margin = sidesIn(w, figure, 'margin').top;
        if (margin.startsWith('-')) fail(`The pizza is pulled up by ${margin}`);
        found = laysInRow(w, hero(w)) && !reversed(w, hero(w)) ? 'at the right of' : 'under';
      }
      same(found, place, 'Where the pizza sits from the copy');
    }),

    // ---------- The parts ----------
    step(`the ${P} holds, in order and only, the hero, the bill, the menu, how it is made and the contact`, (w) => {
      const found = Array.from(main(w).children);
      if (found.length !== PYZZA_PARTS.length || found.some((node) => node.tagName !== 'SECTION')) fail(`main holds ${found.map((node) => node.id || node.className || node.tagName).join(', ')}`);
      PYZZA_PARTS.forEach(({ name, address }, at) => {
        if (address ? `#${found[at].id}` !== address : !found[at].querySelector('h1')) fail(`Part ${at + 1} is not the ${name}`);
        if (!shown(w, found[at])) fail(`The ${name} is not shown`);
      });
      inPlace(w, found);
    }),
    step(`the ${P} has no section name lines, no figures and no callout`, (w) => {
      if (all(main(w), '.tag, .num, .figures, .callout, [class*="callout"], [class*="facts"]').length) fail('The page has a name line, figures or a callout');
      const callout = panel(ID).callout?.[code(w)];
      if (callout && text(main(w)).includes(callout)) fail('The page carries the panel\'s callout');
      // Each part after the hero opens on its heading: no line names it from above.
      for (const found of Array.from(main(w).children).slice(1)) {
        const first = textHolders(found).find((node) => shown(w, node)) ?? fail(`${found.id} says nothing`);
        if (!first.closest('h2')) fail(`#${found.id} opens on "${text(first)}", above its heading`);
      }
    }),
    step(`the focus ring of the (.+) of the ${P} is (#[0-9a-f]{6}|<colour>)`, (w, control, colour) => {
      const found = (RINGED[control] ?? fail(`Unknown control "${control}"`))(w);
      if (found.length !== 1) fail(`The page has ${found.length} of the ${control}`);
      same(ringOf(w, found[0]), colour, `The focus ring of the ${control}`);
    }),
    step(`the ${P} takes (.+) from assets/fonts/(\\S+) alone`, (w, face, file) => {
      open(w);
      const path = `assets/fonts/${file}`;
      if (path !== PYZZA_TYPEFACE_FILE) fail(`${path} is not the file of the page's typeface`);
      const named = facesOf(w).filter((item) => faceOf(item.file).family.split(' ')[0] === face || item.family === face);
      if (named.length !== 1 || named[0].file !== path) fail(`${face} comes from ${named.map((item) => item.file).join(' and ') || 'no file'}`);
      const [found] = named;
      if (faceOf(path).family.split(' ')[0] !== face) fail(`${path} is ${faceOf(path).family}`);
      if (!/^\d{3} \d{3}$/.test(found.weight) || found.italic || found.partial) fail(`${path} is declared as ${found.weight}, not as a variable font that serves every weight`);
      if (!textHolders(main(w)).some((node) => shown(w, node) && familyOf(w, node) === found.family)) fail(`No text of the page is set in ${face}`);
    }),

    // ---------- The bill ----------
    step(`cost (\\S+) of the bill of the ${P} is "(.+)" at "(.+)"`, (w, position, name, amount) => {
      const row = nth(costRows(w), position, 'cost of the bill');
      same(row.name, name, `Cost ${position}`);
      same(row.value, amount, `The amount of cost ${position}`);
    }),
    step(`under cost (\\S+) of the bill of the ${P} it reads "(.+)"`, (w, position, line) => {
      same(nth(costRows(w), position, 'cost of the bill').lines.join(' | '), line, `The line under cost ${position}`);
    }),
    step(`only four costs of the bill of the ${P} have a line under them`, (w) => {
      const found = costRows(w).filter((row) => row.lines.length);
      if (found.length !== 4) fail(`${found.length} costs have a line: ${found.map((row) => row.name).join(', ')}`);
    }),
    step(`total (\\S+) of the bill of the ${P} reads "(.+)" and "(.+)"`, (w, position, label, amount) => {
      const row = nth(totalRows(w), position, 'total of the bill');
      same(row.name, label, `Total ${position}`);
      same(row.value, amount, `The amount of total ${position}`);
    }),
    step(`total (\\S+) of the bill of the ${P} is in the largest type of the bill`, (w, position) => {
      const { amount } = nth(totalRows(w), position, 'total of the bill');
      const largest = sizeOf(w, amount);
      for (const node of textHolders(billLists(w).sheet)) {
        if (node !== amount && shown(w, node) && sizeOf(w, node) >= largest) fail(`"${text(node).slice(0, 30)}" is as large: ${sizeOf(w, node)}px against ${largest}px`);
      }
    }),
    step(`under total (\\S+) of the bill of the ${P} it reads "(.+)"`, (w, position, line) => {
      same(nth(totalRows(w), position, 'total of the bill').lines.join(' | '), line, `The line under total ${position}`);
    }),
    step(`the ten costs of the bill of the ${P} add up to "(.+)"`, (w, cost) => {
      same(money(costsSum(w), code(w)), cost, 'The ten costs added up');
    }),
    step(`three times the cost of the bill of the ${P} is "(.+)", which rounded to the nearest \\$50 is "(.+)"`, (w, margin, price) => {
      const [, second, third] = totalRows(w);
      const tripled = 3 * costsSum(w);
      same(money(tripled, code(w)), margin, 'Three times the cost');
      same(second.value, margin, 'The price with its margin');
      same(`$${nearestFifty(tripled) / 100}`, price, 'Three times the cost, rounded');
      same(third.value, price, 'The price on the menu');
    }),
    step(`screen readers get the bill of the ${P} as label and value pairs`, (w) => {
      const lists = billLists(w);
      for (const node of [lists.costs, lists.totals]) {
        for (const item of [node, ...all(node, '*')]) {
          if (item.hasAttribute('role') || (/^(DL|DT|DD|DIV|SMALL)$/.test(item.tagName) === false)) fail(`The bill holds ${item.tagName}${item.hasAttribute('role') ? ` with a role` : ''}`);
          if (!inTree(w, item)) fail(`"${text(item).slice(0, 30)}" is hidden from screen readers`);
        }
      }
      const language = code(w);
      same(costRows(w).map((row) => `${row.name} ${row.value}`).join(' | '), PYZZA_BILL.map((item) => `${item[language]} ${money(item.cents, language)}`).join(' | '), 'The costs');
      const cost = PYZZA_BILL.reduce((sum, item) => sum + item.cents, 0);
      const totals = totalRows(w);
      same(totals.map((row) => row.value).join(' | '), `${money(cost, language)} | ${money(3 * cost, language)} | $${nearestFifty(3 * cost) / 100}`, 'The totals');
      if (totals.some((row) => !row.name)) fail('A total has no label');
    }),

    // ---------- The cut pizza ----------
    step(`the cut pizza of the ${P} and its price cards are hidden from assistive technology`, (w) => {
      const cut = cutOf(w);
      if (!priceCards(w).length) fail('The pizza has no price cards');
      for (const node of [one(billPart(w), 'svg'), ...priceCards(w)]) if (inTree(w, node) || !cut.contains(node)) fail(`${node.tagName} "${text(node)}" is read by screen readers`);
      if (cut.querySelector('a[href], button, input, [tabindex]')) fail('The hidden pizza holds a control');
    }),
    step(`the cut pizza of the ${P} has ten portions`, (w) => {
      const found = portions(w);
      if (found.length !== 10 || found.some((item) => !shown(w, item.group))) fail(`The pizza shows ${found.length} portions`);
      // They make one pizza: each begins where the one before ends, round a single centre.
      found.forEach((item, at) => {
        if (Math.abs(item.from - (at ? found[at - 1].to : 0)) > 0.07) fail(`Portion ${at + 1} begins at ${item.from.toFixed(1)} degrees`);
        if (item.centre.join() !== found[0].centre.join() || item.radius !== found[0].radius) fail('The portions are of different pizzas');
      });
      if (Math.abs(found.at(-1)!.to - 360) > 0.07) fail('The pizza is not whole');
    }),
    step(`portion (\\S+) of the cut pizza of the ${P} goes from (\\S+) to (\\S+) degrees and shows (its photo|one colour|<look>)`, (w, position, from, to, look) => {
      const found = nth(portions(w), position, 'portion');
      for (const [got, wanted, what] of [[found.from, Number(from), 'begins'], [found.to, Number(to), 'ends']] as const) {
        if (!(Math.abs(got - wanted) <= 0.07)) fail(`Portion ${position} ${what} at ${got.toFixed(2)} degrees, not ${wanted}`);
      }
      same(lookOf(w, found), look, `What portion ${position} shows`);
    }),
    step(`the cut pizza of the ${P} has six price cards`, (w) => {
      if (priceCards(w).length !== 6) fail(`The pizza has ${priceCards(w).length} price cards`);
    }),
    step(`the price card on portion (\\S+) of the cut pizza of the ${P} reads "(.+)" and "(.+)"`, (w, position, name, amount) => {
      const found = portions(w);
      const portion = nth(found, position, 'portion');
      const [cx, cy] = portion.centre;
      const on = priceCards(w).filter((card) => {
        const [left, top] = ['left', 'top'].map((side) => {
          const value = /^([\d.]+)%$/.exec(declared(w, card, side) ?? '') ?? fail(`A price card is placed at no ${side}`);
          return (Number(value[1]) / 100) * 2 * (side === 'left' ? cx : cy);
        });
        same(declared(w, card, 'translate') ?? '', '-50% -50%', 'A price card is moved off its place');
        const angle = angleOf(left, top, cx, cy);
        return Math.hypot(left - cx, top - cy) < portion.radius && angle >= portion.from && angle < portion.to;
      });
      if (on.length !== 1) fail(`Portion ${position} has ${on.length} price cards on it`);
      same(shownPieces(w, on[0]).join(' '), `${name} ${amount}`, `The price card on portion ${position}`);
    }),
    step(`the cut pizza of the ${P} stands (between the lead and the bill|beside the bill|<place>) and (scrolls with the page|stays in view|<moves>) while the bill goes by`, (w, place, moving) => {
      const section = billPart(w);
      const cut = cutOf(w);
      const slip = billLists(w).sheet;
      const box = holding([cut, slip]);
      const items = itemsOf(w, box);
      const [mine, bill] = [items.find((item) => item.contains(cut)), items.find((item) => item.contains(slip))];
      if (!mine || !bill || mine === bill) fail('The pizza and the bill are not two pieces of one box');
      const lead = all(section, 'p').find((node) => !box.contains(node) || node.closest('dl') === null && after(node, cut)) ?? fail('The bill part has no lead');
      if (!after(lead, cut) || !after(cut, slip)) fail('The lead, the pizza and the bill are out of order');
      inPlace(w, [mine!, bill!]);
      const rest = items.filter((item) => !spans(w, item));
      const beside = columnsIn(w, box) === 2 && !reversed(w, box) ? rest.indexOf(mine!) === 0 && rest.indexOf(bill!) === 1 : false;
      const flex = /flex$/.test(declared(w, box, 'display') ?? '') && laysInRow(w, box);
      const found = beside || flex ? 'beside the bill' : columnsIn(w, box) === 1 ? 'between the lead and the bill' : 'elsewhere';
      same(found, place, 'Where the cut pizza stands');
      const sticky = stuck(w, cut, section);
      if (moving === 'stays in view') {
        if (sticky.length !== 1) fail(`${sticky.length} boxes of the pizza stick`);
        staysUnderBar(w, sticky[0], 'The cut pizza');
        if (boxOf(w, sticky[0]).contains(slip) === false) fail('The pizza leaves with its own box before the bill goes by');
      } else if (moving === 'scrolls with the page') {
        if (sticky.length || all(cut, '*').some((node) => /sticky|fixed/.test(declared(w, node, 'position') ?? ''))) fail('The pizza sticks');
      } else fail(`Unknown motion "${moving}"`);
    }),

    // ---------- Pointing and cutting ----------
    step(`I (point at .+|<action>) on the ${P}`, (w, action) => pointing(w, action)),
    step(`the portions of the ${P} pulled out, each with its line underlined in (#[0-9a-f]{6}), are, and are only, (.+)`, (w, colour, list) => {
      if (colour !== PYZZA_ACCENT) fail(`${colour} is not the page's accent`);
      const rest = rests.get(w.document) ?? fail('Nothing was pointed at');
      const names = PYZZA_BILL.map((item) => item[code(w)]);
      const wanted = quoted(list);
      for (const name of wanted) billName(w, name);
      const expected = names.filter((name) => wanted.includes(name)).join(' | ');
      same(portions(w).flatMap((item, at) => (distance(w, item.group, w.sheet) > rest[at] + 1 ? [names[at]] : [])).join(' | '), expected, 'The portions pulled out');
      const underlined = costRows(w).filter((row) => {
        const value = (property: string) => {
          const found = w.sheet.value(row.term, property, w.media);
          return found === undefined ? '' : words(w.sheet.resolve(row.term, found, w.media));
        };
        const line = `${value('text-decoration')} ${value('text-decoration-line')}`;
        if (!/underline/.test(line)) return false;
        same(hexOf(coloursIn(value('text-decoration-color') || value('text-decoration'))[0] ?? fail(`"${row.name}" is underlined in the text's colour`)), colour, `The line under "${row.name}"`);
        return true;
      });
      same(underlined.map((row) => row.name).join(' | '), expected, 'The lines underlined');
    }),
    step('the browser (has|has no|<has>) scroll-driven animations', (w, has) => {
      if (has !== 'has' && has !== 'has no') fail(`Unknown browser "${has}"`);
      browsers.set(w, has === 'has');
    }),
    step(`the cut pizza of the ${P} is (cut as it scrolls into view|already cut|<cut>)`, (w, cut) => {
      const { sheet, source } = supportsSheet(w);
      const found = portions(w);
      if (found.some((item) => !(distance(w, item.group, sheet) > 0))) fail('The portions are not apart');
      const each = found.map((item) => moves(w, item.group, sheet));
      if (cut === 'cut as it scrolls into view') {
        for (const item of each) {
          if (!item.scrolled) fail('A portion is not cut as it scrolls into view');
          const frames = new RegExp(`@keyframes\\s+${item.name}\\s*\\{\\s*(from|0%)\\s*\\{\\s*transform\\s*:\\s*(none|translate\\(\\s*0(px)?\\s*(,\\s*0(px)?\\s*)?\\))\\s*;?\\s*\\}\\s*\\}`);
          if (!frames.test(source)) fail(`The animation ${item.name} does not start from the whole pizza`);
        }
      } else if (cut === 'already cut') {
        if (each.some((item) => item.scrolled || item.timed)) fail('A portion is animated into place');
      } else fail(`Unknown cut "${cut}"`);
    }),
    step(`a portion pointed at on the ${P} comes out (in a moment|at once|<out>)`, (w, out) => {
      const { sheet } = supportsSheet(w);
      const [first] = portions(w);
      const before = distance(w, first.group, sheet);
      pointAt(w, drawnPiece(first));
      if (!(distance(w, first.group, sheet) > before + 1)) fail('The portion pointed at does not come out');
      const item = moves(w, first.group, sheet);
      if (out === 'in a moment') {
        if (!item.eased) fail('The portion does not take a moment to come out');
      } else if (out === 'at once') {
        if (item.eased || item.timed) fail('The portion moves over time');
      } else fail(`Unknown way out "${out}"`);
    }),

    // ---------- The visitor's acts in the menu part ----------
    step(`I pick "(.+)" on the ${P}`, pick),
    step(`I move "(.+)" to (\\S+) on the ${P}`, (w, name, price) => move(w, name, priceOf(price))),
    step(`I move the six ingredients of the ${P} to their (lowest|highest|<end>) price`, (w, end) => {
      if (end !== 'lowest' && end !== 'highest') fail(`Unknown end "${end}"`);
      for (const item of PYZZA_SUPPLIES) move(w, item[code(w)], item[end as 'lowest' | 'highest']);
    }),
    step(`I drag the slider of the ${P} to (\\S+)`, (w, price) => drag(w, priceOf(price))),
    step(`I let go of the slider of the ${P}`, release),
    step(`I press (.+) on the slider of the ${P}`, press),
    step(`I press "(.+)" on the ${P}`, reset),
    step(`the slider of the ${P} is (in view|out of view|<where>)`, placeSlider),

    // ---------- What the menu part shows ----------
    step(`the ingredients of the ${P} read, in order, "(.+)"`, (w, list) => {
      same(supplies(w).map((item) => item.price).join(', '), list, 'The ingredients\' prices');
    }),
    step(`ingredient (\\S+) of the ${P} is "(.+)" at "(.+)", the only one picked`, (w, position, name, price) => {
      const found = nth(supplies(w), position, 'ingredient');
      same(found.name, name, `Ingredient ${position}`);
      same(found.price, price, `The price of ingredient ${position}`);
      const checked = supplies(w).filter((item) => item.radio.checked);
      if (checked.length !== 1 || checked[0].radio !== found.radio) fail(`Picked: ${checked.map((item) => item.name).join(', ')}`);
    }),
    step(`the price picked on the ${P} reads "(.+)" and "(.+), (.+)"`, (w, price, name, pack) => {
      same(spoken(w, pricePicked(w)), `${price} ${name}, ${pack}`, 'The price picked');
    }),
    step(`the slider of the ${P} stands at (\\S+) and goes from (\\S+) to (\\S+)`, (w, value, lowest, highest) => {
      const slider = sliderOf(w);
      same(`${slider.min} to ${slider.max} at ${slider.value}`, `${priceOf(lowest)} to ${priceOf(highest)} at ${priceOf(value)}`, 'The slider');
    }),
    step(`the slider of the ${P} is a native one, a peso a step, named "(.+)", with its value read "(.+)"`, (w, name, value) => {
      const slider = sliderOf(w);
      if (slider.getAttribute('role') !== null) fail('The slider takes a role');
      if (!['1', null].includes(slider.getAttribute('step'))) fail(`The slider goes by ${slider.getAttribute('step')}`);
      const by = slider.getAttribute('aria-labelledby');
      const named = by ? by.split(/\s+/).map((id) => text(w.document.getElementById(id))).join(' ') : slider.getAttribute('aria-label') ?? Array.from(slider.labels ?? [], text).join(' ');
      same(words(named), name, 'The name of the slider');
      same(words(slider.getAttribute('aria-valuetext') ?? slider.getAttribute('value') ?? ''), value, 'The value the slider reads');
      if (!shown(w, slider) || !inTree(w, slider)) fail('The slider is not shown');
    }),
    step(`ingredient (\\S+) of the ${P} is a native radio button of the group "(.+)", named "(.+)"`, (w, position, group, radio) => {
      const found = nth(supplies(w), position, 'ingredient');
      if (found.radio.hasAttribute('role') || found.radio.hasAttribute('aria-label') || found.radio.hasAttribute('aria-labelledby')) fail('The radio is named or roled apart from its label');
      same(spoken(w, found.label), radio, `The name of radio ${position}`);
      if (!inTree(w, found.radio)) fail('The radio is hidden from screen readers');
      const set = found.radio.closest('fieldset') ?? fail('The radios are in no group');
      same(text(set.querySelector(':scope > legend')), group, 'The name of the group');
      if (!inTree(w, set.querySelector(':scope > legend')!)) fail('The name of the group is not read');
      const radios = radiosOf(w);
      if (radios.some((item) => !set.contains(item)) || new Set(radios.map((item) => item.name)).size !== 1 || !found.radio.name) fail('The six are not one group of radio buttons');
    }),
    step(`the slider of the ${P} still answers`, (w) => {
      const value = Number(sliderOf(w).value);
      const from = w.writes().length;
      press(w, 'the right arrow');
      same(`$${sliderOf(w).value}`, `$${value + 1}`, 'The slider after an arrow');
      const picked = supplies(w).find((item) => item.radio.checked) ?? fail('No ingredient is picked');
      same(picked.price, `$${value + 1}`, 'The ingredient picked');
      same(announcements(w, from).map((item) => item.said).join(' | '), sentence(w), 'What the arrow announces');
    }),
    step(`the three costs of the ${P} read "(.+)", "(.+)" and "(.+)"`, (w, base, cheese, margarita) => {
      const found = costs(w);
      same(found.map((item) => item.name).join(' | '), PYZZA_COSTS.map((item) => item[code(w)]).join(' | '), 'The three costs');
      same(found.map((item) => item.value).join(' | '), [base, cheese, margarita].join(' | '), 'Their amounts');
    }),
    step(`the menu of the ${P} reads, in its order, "(.+)"`, (w, list) => {
      const found = dishes(w);
      same(found.map((item) => item.name).join(' | '), PYZZA_MENU.map((item) => item[code(w)]).join(' | '), 'The order of the menu');
      same(found.map((item) => item.price).join(', '), list, 'The prices of the menu');
    }),
    step(`the sentence of the ${P} reads "(.+)"`, (w, wanted) => same(sentence(w), wanted, 'The sentence')),
    step(`the price of "(.+)" on the ${P} reads "(.+)"`, (w, name, read) => same(spoken(w, dishNamed(w, name).box), read, `The price of ${name}`)),
    step(`no ingredient and none of the three costs of the ${P} says what it was`, (w) => {
      const before = new RegExp(`(^|\\s)${PYZZA_BEFORE[code(w)]}(\\s|$)`, 'i');
      const items = [...supplies(w).map((item) => item.label), ...costs(w).map((item) => item.row)];
      for (const node of items) {
        const read = spoken(w, node);
        if (before.test(read) || (read.match(/\$/g) ?? []).length !== 1) fail(`"${read}" says what it was`);
        if (node.querySelector('s, del, [aria-label], [aria-describedby]') || node.matches('[aria-label], [aria-describedby]')) fail(`"${read}" holds a former price or a name of its own`);
      }
    }),
    step(`the menu part of the ${P} is as on arrival: "(.+)" picked, the 2021 prices, no button and nothing announced`, asOnArrival),
    step(`the six ingredients, the three costs and the menu of the ${P} are at the 2021 prices, none in the accent`, at2021),
    step(`the ingredients of the ${P} in the accent (#[0-9a-f]{6}) are, and are only, "([^"]+)"`, (w, accent, name) => {
      accentedAre(w, supplies(w).map((item) => ({ name: item.name, node: item.label })), accent, `"${name}"`);
    }),
    step(`the costs of the ${P} in the accent (#[0-9a-f]{6}) are, and are only, (.+)`, (w, accent, list) => {
      accentedAre(w, costs(w).map((item) => ({ name: item.name, node: item.row })), accent, list);
    }),
    step(`the pizzas of the ${P} with their price in the accent (#[0-9a-f]{6}) are, and are only, (.+)`, (w, accent, list) => {
      accentedAre(w, dishes(w).map((item) => ({ name: item.name, node: item.amount })), accent, list);
    }),
    step(`the button "(.+)" of the ${P} is (shown|hidden|<button>)`, (w, name, state) => {
      if (state !== 'shown' && state !== 'hidden') fail(`Unknown state "${state}"`);
      const button = resetButton(w, name);
      if (shown(w, button) !== (state === 'shown') || inTree(w, button) !== (state === 'shown')) fail(`The button "${name}" is not ${state}`);
    }),
    step(`the menu part of the ${P} holds, in order and only, its heading, its lead, the six ingredients, the price picked, the slider, the sentence, "(.+)", the button "(.+)" and "(.+)"`, (w, costsName, resetName, menuName) => {
      const found = menuPieces(w, costsName, resetName, menuName);
      const section = menuPart(w);
      const stray = [...textHolders(section), ...all(section, 'input, button, a[href], select, textarea, img')]
        .find((node) => !node.closest('[aria-live], [role="status"]') && !found.some((item) => item.contains(node)));
      if (stray) fail(`The menu part also holds "${text(stray) || stray.tagName}"`);
    }),
    step(`"(.+)" of the ${P} holds, in order and only, "(.+)", "(.+)" and "(.+)"`, (w, title, first, second, third) => {
      const heading = all(menuPart(w), 'h3').find((node) => seen(w, node) === title) ?? fail(`The menu part has no "${title}"`);
      const list = costsList(w);
      if (heading.nextElementSibling !== list) fail(`"${title}" does not head the costs`);
      same(costs(w).map((item) => item.name).join(' | '), [first, second, third].join(' | '), `What "${title}" holds`);
    }),
    step(`pizza (\\S+) of the menu of the ${P} is "(.+)", with "(.+)", at "(.+)"`, (w, position, name, toppings, price) => {
      const found = nth(dishes(w), position, 'pizza');
      same(found.name, name, `Pizza ${position}`);
      const rest = textHolders(found.item).filter((node) => shown(w, node) && !found.heading.contains(node) && !found.box.contains(node));
      same(rest.map((node) => seen(w, node)).join(' | '), toppings, `The toppings of pizza ${position}`);
      same(found.price, price, `The price of pizza ${position}`);
    }),
    step(`every pizza of the menu of the ${P} is a heading, its name, then its toppings and its price`, (w) => {
      for (const [at, found] of dishes(w).entries()) {
        const item = PYZZA_MENU[at];
        const language = code(w);
        if (!inTree(w, found.heading) || !/^H[1-6]$/.test(found.heading.tagName) || found.heading.hasAttribute('role')) fail(`"${found.name}" is no heading`);
        same(spoken(w, found.item), `${item[language]} ${item.toppings[language]} $${item.price}`, `Pizza ${at + 1}, as read`);
        same(spoken(w, found.heading), item[language], `The heading of pizza ${at + 1}`);
      }
    }),
    step(`the photos of the menu of the ${P} are hidden from assistive technology`, (w) => {
      for (const { item, name } of dishes(w)) {
        const image = one(item, 'img');
        const hidden = image.getAttribute('alt') === '' || !inTree(w, image);
        if (!hidden || image.hasAttribute('aria-label') || image.hasAttribute('title') || image.hasAttribute('aria-labelledby')) fail(`The photo of ${name} is read`);
      }
    }),
    step(`every photo of the menu of the ${P} is shown (\\S+) pixels wide, from a file no wider than (\\S+) pixels`, (w, width, file) => {
      for (const { item, name } of dishes(w)) {
        const image = one(item, 'img');
        if (lengthDeclared(w, image, 'width') !== Number(width)) fail(`The photo of ${name} is shown ${declared(w, image, 'width')} wide`);
        const sources = [image.getAttribute('src')!, ...splitList(image.getAttribute('srcset') ?? '').filter(Boolean).map((source) => source.trim().split(/\s+/)[0])];
        for (const source of sources) {
          const got = webpSize(fileOf(w, source)).width;
          if (got > Number(file) || got < Number(width)) fail(`The photo of ${name} comes from ${source}, ${got}px wide`);
        }
      }
    }),

    // ---------- What is announced, focus and scroll ----------
    step(`the ${P} has announced, politely and only, "([^"]+)"`, (w, wanted) => announcedOnly(w, [wanted])),
    step(`the ${P} has announced, politely and only, (<sentences>|"[^"]+"(?: and then "[^"]+")+)`, (w, list) => announcedOnly(w, quoted(list, / and then /))),
    step(`the last thing the ${P} has announced, politely, is "(.+)"`, (w, wanted) => {
      noAssertiveRegion(w);
      const last = announcements(w).at(-1) ?? fail('Nothing was announced');
      if (last.politeness !== 'polite') fail('It is not announced politely');
      same(last.said, wanted, 'The last thing announced');
      // The press that was just made is what announced it.
      if (!lastAct(w).announced.some((item) => item.said === wanted)) fail('The last act did not announce it');
    }),
    step(`focus is on the slider of the ${P}`, (w) => {
      const active = w.document.activeElement;
      if (active !== sliderOf(w)) fail(`Focus is on ${active === w.document.body ? 'the body' : `${active?.tagName} "${text(active)}"`}`);
    }),
    step(`the ${P} has (not scrolled|scrolled to the slider|<scrolled>)`, (w, scrolled) => {
      const found = scrollsOf(w);
      if (scrolled === 'not scrolled') {
        if (found.length) fail(`The page scrolled: ${found.map((item) => item.what).join(', ')}`);
      } else if (scrolled === 'scrolled to the slider') {
        if (!found.length || found.some((item) => !item.to)) fail(`The page did not scroll to the slider: ${found.map((item) => item.what).join(', ') || 'it did not move'}`);
      } else fail(`Unknown outcome "${scrolled}"`);
    }),

    // ---------- Access ----------
    step(`Tab goes through the menu part of the ${P} in this order and no other: (.+)`, (w, controls) => {
      if (all(open(w), '[tabindex]').some((node) => Number(node.getAttribute('tabindex')) > 0)) fail('The page sets an order of its own for Tab');
      const found = all(menuPart(w), 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]').filter((node) => reachableByTab(w.sheet, node, w.media))
        // A group of radio buttons is one stop: the one picked.
        .filter((node) => !node.matches('input[type="radio"]') || (node as HTMLInputElement).checked);
      inPlace(w, found);
      same(found.map((node) => (node === sliderOf(w) ? 'the slider' : node.matches('input[type="radio"]') ? `"${supplyOf(w, node as HTMLInputElement).name}"` : `"${text(node)}"`)).join(', '), controls, 'What Tab goes through');
    }),
    step(`every text of the menu part of the ${P} reaches 4\\.5 to 1`, (w) => {
      h.textsReachContrast(w, menuPart(w), 'The menu part');
      fadedTextsReach(w, menuPart(w));
    }),
    step(`every control of the menu part of the ${P} has a touch target of at least 44 by 44 pixels and a visible focus ring when focused`, touchesAndRings),
    step(`the radio buttons and the slider of the ${P} are disabled`, (w) => {
      const found = [...radiosOf(w), sliderOf(w)];
      if (found.length !== 7) fail(`The menu part has ${found.length} radios and sliders`);
      for (const node of found) if (!node.disabled) fail(`${node.value} is not disabled`);
    }),
    step(`pointing at a disabled control of the ${P} shows the ordinary pointer and underlines nothing`, (w) => {
      const radios = radiosOf(w);
      const slider = sliderOf(w);
      for (const control of [...radios, slider]) if (!control.disabled) fail('A control is not disabled');
      const hovered = (node: Element, property: string) => {
        const found = w.sheet.value(node, property, w.media, { state: 'hover' });
        return found === undefined ? undefined : words(w.sheet.resolve(node, found, w.media));
      };
      for (const node of [slider, ...radios.flatMap((radio) => [radio, labelOf(radio), ...all(labelOf(radio), '*')])]) {
        let cursor: string | undefined;
        for (let at: Element | null = node; at && (cursor === undefined || cursor === 'inherit'); at = at.parentElement) cursor = hovered(at, 'cursor');
        if (![undefined, 'default', 'auto', 'inherit'].includes(cursor)) fail(`Over "${text(node) || node.tagName}" the pointer is ${cursor}`);
        if (/underline/.test(`${hovered(node, 'text-decoration') ?? ''} ${hovered(node, 'text-decoration-line') ?? ''}`)) fail(`"${text(node)}" is underlined under the pointer`);
      }
    }),
    step(`the button "(.+)" and the "(.+)" of each pizza of the ${P} are in the page, hidden from sight and from assistive technology`, (w, resetName, before) => {
      const gone = (node: Element) => !shown(w, node) && !inTree(w, node);
      if (!gone(resetButton(w, resetName))) fail(`The button "${resetName}" is not hidden`);
      for (const [at, { box, name }] of dishes(w).entries()) {
        const former = all(box, '*').find((node) => text(node) === `${before} $${PYZZA_MENU[at].price}`) ?? fail(`${name} has no "${before}" price in the page`);
        if (!gone(former)) fail(`The former price of ${name} is not hidden`);
      }
    }),

    // ---------- Layout and stickiness of the menu part ----------
    step(`the menu of the ${P} stands (under|at the right of|<place>) the rest of its part`, (w, place) => {
      if (place !== 'under' && place !== 'at the right of') fail(`Unknown place "${place}"`);
      const pizzas = dishes(w)[0].item.parentElement!;
      const title = all(menuPart(w), 'h3').filter((node) => after(node, pizzas)).at(-1) ?? fail('The menu has no title');
      const menu = holding([title, pizzas]);
      const others = [one(menuPart(w), 'fieldset'), pricePicked(w), sliderOf(w), sentenceOf(w), costsList(w)];
      const box = holding([menu, ...others]);
      const items = itemsOf(w, box);
      const mine = items.find((item) => item.contains(menu)) ?? fail('The menu is no piece of its part');
      const rest = items.filter((item) => others.some((node) => item.contains(node)));
      if (!rest.length || rest.includes(mine) || rest.some((item) => !after(item, mine))) fail('The menu does not follow the rest of its part');
      inPlace(w, [mine, ...rest]);
      const laid = items.filter((item) => !spans(w, item));
      const columns = columnsIn(w, box);
      let found = 'under';
      if (/flex$/.test(declared(w, box, 'display') ?? '') && laysInRow(w, box)) found = 'at the right of';
      else if (columns === 2) {
        if (reversed(w, box) || laid.length !== 2 || laid[1] !== mine) fail('The two columns do not hold the rest and then the menu');
        found = 'at the right of';
      } else if (columns > 2) fail(`The part has ${columns} columns`);
      same(found, place, 'Where the menu stands');
    }),
    step(`the (slider|column of the ingredients|<block>) of the ${P} (stays in view under the top bar|scrolls with the page|<moves>) while the menu goes by`, (w, block, moving) => {
      const section = menuPart(w);
      const needed = block === 'slider' ? [sliderOf(w), pricePicked(w), sentenceOf(w)]
        : block === 'column of the ingredients' ? [one(section, 'fieldset'), pricePicked(w), sliderOf(w), sentenceOf(w), costsList(w), one(section, 'button')] : fail(`Unknown block "${block}"`);
      const pizzas = dishes(w)[0].item.parentElement!;
      const sticky = stuck(w, block === 'slider' ? needed[0] : holding(needed), section);
      if (moving === 'stays in view under the top bar') {
        if (sticky.length !== 1) fail(`${sticky.length} boxes of the ${block} stick`);
        const [box] = sticky;
        if (needed.some((node) => !box.contains(node)) || box.contains(pizzas)) fail(`What sticks is not the ${block} apart from the menu`);
        staysUnderBar(w, box, `The ${block}`);
        if (!boxOf(w, box).contains(pizzas)) fail(`The ${block} leaves with its own box before the menu goes by`);
      } else if (moving === 'scrolls with the page') {
        const inside = block === 'slider' ? [] : all(holding(needed), '*').filter((node) => declared(w, node, 'display') !== 'contents' && /sticky|fixed/.test(declared(w, node, 'position') ?? ''));
        if (sticky.length || inside.length) fail(`The ${block} sticks`);
      } else fail(`Unknown motion "${moving}"`);
    }),

    // ---------- How it is made ----------
    step(`window (\\S+) of how the app of the ${P} is made shows the capture "(.+)", headed "(.+)"`, (w, position, capture, header) => {
      const frames = all(part(w, '#app'), '.browser');
      if (frames.length !== 2) fail(`How it is made has ${frames.length} windows`);
      const frame = nth(frames, position, 'window');
      const image = one(frame, 'img');
      same(image.getAttribute('alt') ?? '', capture, `The capture of window ${position}`);
      if (!shown(w, image) || !inTree(w, image)) fail('The capture is not shown');
      same(seen(w, one(frame, '.bar')), header, `The header of window ${position}`);
      const source = fileOf(w, image.getAttribute('src')!);
      const wanted = [panel(ID).app.src, 'assets/site/pyzza-ingredientes-lista.webp'][Number(position) - 1];
      same(source, wanted, `The picture of window ${position}`);
      if (!existsSync(source)) fail(`${source} is no file of the site`);
      h.sharedHeader(w, one(frame, '.bar'), 'window');
    }),
    step(`no capture of the ${P} is a button`, (w) => {
      const captures = all(part(w, '#app'), 'img');
      if (captures.length !== 2) fail(`How it is made has ${captures.length} captures`);
      for (const image of captures) {
        if (image.closest('a, button, [role="button"], [role="link"], [tabindex], [onclick], [data-zoom], summary')) fail('A capture is a button');
        perform(w, () => (image as HTMLElement).click());
        if (w.document.querySelector('dialog[open], [role="dialog"]')) fail('A click on a capture opens something');
      }
    }),
    step(`the two windows of how the app of the ${P} is made stand (side by side|one under the other|<place>)`, (w, place) => {
      if (place !== 'side by side' && place !== 'one under the other') fail(`Unknown place "${place}"`);
      const frames = all(part(w, '#app'), 'figure');
      if (frames.length !== 2) fail(`${frames.length} windows`);
      const box = holding(frames);
      const items = itemsOf(w, box).filter((item) => !spans(w, item));
      const mine = frames.map((frame) => items.findIndex((item) => item.contains(frame)));
      inPlace(w, frames);
      const columns = columnsIn(w, box);
      const row = /flex$/.test(declared(w, box, 'display') ?? '') && laysInRow(w, box);
      const side = !reversed(w, box) && (row || (columns >= 2 && mine[0] >= 0 && Math.floor(mine[0] / columns) === Math.floor(mine[1] / columns) && mine[0] !== mine[1]));
      if (!side && !(columns === 1 && !row)) fail('Where the windows stand cannot be decided');
      same(side ? 'side by side' : 'one under the other', place, 'Where the two windows stand');
    }),
    step(`the ingredients list of the ${P} is shown from its top`, (w) => {
      const frame = nth(all(part(w, '#app'), '.browser'), 2, 'window');
      const image = one(frame, 'img');
      for (const node of [image, image.parentElement!]) {
        const margin = sidesIn(w, node, 'margin').top;
        if (margin.startsWith('-')) fail(`The list is pulled up by ${margin}`);
      }
      const cropped = !['auto', undefined].includes(declared(w, image, 'aspect-ratio')) || !['auto', undefined].includes(declared(w, image, 'height'));
      if (!cropped) return;
      const at = declared(w, image, 'object-position') ?? '50% 50%';
      if (declared(w, image, 'object-fit') !== 'cover' || !/(^|\s)top(\s|$)|\s0(%|px)?$/.test(at)) fail(`The list is cropped at ${at}`);
    }),

    // ---------- What left the site ----------
    step('no image registered in src/core ships (\\S+)', (_, file) => {
      const registered = Object.entries(IMAGES as Record<string, { variants?: number[] }>).flatMap(([name, entry]) =>
        [name, ...(entry.variants ?? []).map((width) => name.replace(/(\.\w+)$/, `-${width}$1`))]);
      if (!registered.includes(panel(ID).app.src.split('/').at(-1)!)) fail('The registry does not name its images as this step reads them');
      if (registered.includes(file.replace(/^assets\/site\//, ''))) fail(`${file} is still registered`);
    })
  ];
}
