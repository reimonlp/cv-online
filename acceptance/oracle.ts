// The rules that classify what the stylesheet declares, written from the spec (R40, R11, D37-D41), not from what the page returns.

export type Rgba = [number, number, number, number];

const NAMED: Record<string, Rgba> = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0] };

/** A colour written as #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() or white/black/transparent. */
export function rgbaOf(text: string): Rgba | undefined {
  const value = text.trim().toLowerCase();
  if (NAMED[value]) return NAMED[value];
  const hex = /^#([0-9a-f]{3,8})$/.exec(value)?.[1];
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const digits = hex.length <= 4 ? [...hex].map((digit) => digit + digit) : hex.match(/../g)!;
    const [r, g, b, a] = digits.map((pair) => parseInt(pair, 16));
    return [r, g, b, a === undefined ? 1 : a / 255];
  }
  const fn = /^rgba?\(([^)]+)\)$/.exec(value)?.[1];
  if (fn) {
    const parts = fn.split(/[\s,/]+/).filter(Boolean).map((part) => (part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part)));
    if (parts.length >= 3 && parts.every((part) => !Number.isNaN(part))) return [parts[0], parts[1], parts[2], parts[3] ?? 1];
  }
  return undefined;
}

// `color-mix(in srgb, a p%, b q%)` (CSS Color 5): the two mixed with premultiplied alpha, as the browser paints them.
function mixColours(text: string): string {
  return text.replace(/color-mix\(\s*in srgb\s*,((?:[^()]|\([^()]*\))*)\)/gi, (whole, args: string) => {
    const [first, second, ...rest] = splitList(args).map((item) => {
      const [, colour, share] = /^(.*?)(?:\s+(\d*\.?\d+)%)?$/.exec(item)!;
      return { colour: rgbaOf(colour), share: share === undefined ? undefined : Number(share) / 100 };
    });
    if (rest.length || !first?.colour || !second?.colour) return whole;
    const p = first.share ?? 1 - (second.share ?? 0.5);
    const q = second.share ?? 1 - p;
    const [a, b] = [first.colour, second.colour];
    const alpha = (a[3] * p + b[3] * q) / (p + q);
    const channels = [0, 1, 2].map((i) => (alpha ? (a[i] * a[3] * p + b[i] * b[3] * q) / (p + q) / alpha : 0));
    return `rgba(${channels.join(', ')}, ${alpha * Math.min(1, p + q)})`;
  });
}

/** Every colour a declaration names, in order (gradient stops and layers included; `transparent` has alpha 0). */
export function coloursIn(text: string): Rgba[] {
  const found = mixColours(text).match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black|transparent)\b/gi) ?? [];
  return found.map((item) => rgbaOf(item)).filter((item): item is Rgba => !!item);
}

export const hexOf = ([r, g, b]: Rgba) => `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

/** `top` painted over an opaque `under`. */
export const over = (top: Rgba, under: Rgba): Rgba => {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1) as Rgba;
};

const luminance = ([r, g, b]: Rgba) => {
  const [lr, lg, lb] = [r, g, b].map((value) => value / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

/** WCAG contrast ratio of two opaque colours. */
export const ratio = (a: Rgba, b: Rgba) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

export type Light = 'white' | 'red' | 'amber' | 'emerald' | 'dim' | 'other';

/** The colour family of a gate's light (R40 panel identity): white while it works, red, amber, emerald, or a dim dark slate before the role runs. */
export function lightFamily(colour: Rgba): Light {
  const [r, g, b] = colour.slice(0, 3).map((value) => value / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (max !== min) {
    if (max === r) hue = ((g - b) / (max - min)) % 6;
    else if (max === g) hue = (b - r) / (max - min) + 2;
    else hue = (r - g) / (max - min) + 4;
    hue = (hue * 60 + 360) % 360;
  }
  if (s <= 0.4 && l >= 0.8) return 'white';
  if (l <= 0.35 && s <= 0.5 && hue >= 200 && hue <= 240) return 'dim';
  if (s >= 0.4 && (hue >= 345 || hue <= 15)) return 'red';
  if (s >= 0.5 && hue >= 30 && hue <= 55) return 'amber';
  if (s >= 0.4 && hue >= 140 && hue <= 175) return 'emerald';
  return 'other';
}

/** The size of the blur of the softest shadow a `filter` or `box-shadow` value declares, or undefined when it declares none. */
export function shadowBlur(value: string | undefined): number | undefined {
  if (!value || /^\s*none\s*$/.test(value)) return undefined;
  const shadows: string[] = [];
  const dropAt = [...value.matchAll(/drop-shadow\(/g)].map((match) => match.index! + match[0].length);
  for (const start of dropAt) {
    let depth = 1;
    let end = start;
    while (end < value.length && depth > 0) { if (value[end] === '(') depth += 1; if (value[end] === ')') depth -= 1; end += 1; }
    shadows.push(value.slice(start, end - 1));
  }
  if (!dropAt.length && !/\b(blur|brightness|contrast|grayscale|hue-rotate|invert|opacity|saturate|sepia)\(/.test(value)) shadows.push(...splitList(value));
  if (!shadows.length) return undefined;
  return Math.max(...shadows.map((shadow) => {
    const lengths = (shadow.replace(/rgba?\([^)]*\)/g, '').match(/-?\d*\.?\d+(?:px)?(?=\s|$)/g) ?? []).map(parseFloat);
    return lengths[2] ?? 0;
  }));
}

export function splitList(text: string) {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    else if (text[i] === ')') depth -= 1;
    else if (text[i] === ',' && depth === 0) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Splits at spaces outside parentheses. */
export function splitSpaces(text: string) {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= text.length; i += 1) {
    const char = text[i];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if ((char === ' ' || i === text.length) && depth === 0) { if (i > start) parts.push(text.slice(start, i)); start = i + 1; }
  }
  return parts;
}

export interface Viewport { width: number; height: number }

/** A length in px, vw, svh/vh/dvh, with calc(), min(), max() and clamp(); undefined for what it cannot decide (%, auto, em...). */
export function lengthOf(text: string, viewport: Viewport): number | undefined {
  const source = text.replace(/\s+/g, ' ').trim();
  let at = 0;
  const skip = () => { while (source[at] === ' ') at += 1; };
  const fail = (): never => { throw new Error('unsupported'); };
  const number = (): number => {
    skip();
    const found = /^-?\d*\.?\d+(px|vw|vh|svh|dvh|lvh|svw|dvw|lvw)?(?![a-z%])/.exec(source.slice(at)) ?? fail();
    at += found[0].length;
    const amount = parseFloat(found[0]);
    switch (found[1]) {
      case undefined: case 'px': return amount;
      case 'vw': case 'svw': case 'dvw': case 'lvw': return (amount * viewport.width) / 100;
      default: return (amount * viewport.height) / 100;
    }
  };
  const call = (name: string): number => {
    const args: number[] = [];
    do { at += 1; args.push(expr()); skip(); } while (source[at] === ',');
    if (source[at] !== ')') fail();
    at += 1;
    if (name === 'min') return Math.min(...args);
    if (name === 'max') return Math.max(...args);
    if (name === 'clamp' && args.length === 3) return Math.max(args[0], Math.min(args[1], args[2]));
    // A bare pair of parentheses groups a sum or a product inside a calc().
    if ((name === 'calc' || name === '') && args.length === 1) return args[0];
    return fail();
  };
  const factor = (): number => {
    skip();
    const name = /^[a-z]*(?=\()/.exec(source.slice(at))?.[0];
    if (name !== undefined) { at += name.length; return call(name); }
    return number();
  };
  const term = (): number => {
    let value = factor();
    for (skip(); source[at] === '*' || source[at] === '/'; skip()) {
      const op = source[at]; at += 1;
      const next = factor();
      value = op === '*' ? value * next : value / next;
    }
    return value;
  };
  function expr(): number {
    let value = term();
    for (skip(); (source[at] === '+' || source[at] === '-') && source[at + 1] === ' '; skip()) {
      const op = source[at]; at += 1;
      const next = term();
      value = op === '+' ? value + next : value - next;
    }
    return value;
  }
  try {
    const value = expr();
    skip();
    return at === source.length ? value : undefined;
  } catch { return undefined; }
}

/**
 * The columns of a grid template that is only fr, minmax(_, fr) and px tracks: the width of the first track
 * in a container `inner` px wide with `gap` between tracks.
 */
export function firstColumn(template: string, inner: number, gap: number, viewport: Viewport): number | undefined {
  const tracks = splitSpaces(template.replace(/\s+/g, ' ').trim()).map((track) => {
    const last = /^minmax\(.*,\s*([^,()]+)\)$/.exec(track)?.[1] ?? track;
    const fr = /^(\d*\.?\d+)fr$/.exec(last.trim());
    if (fr) return { fr: parseFloat(fr[1]) };
    const px = lengthOf(last.trim(), viewport);
    return px === undefined ? undefined : { px };
  });
  if (!tracks.length || tracks.some((track) => !track)) return undefined;
  const fixed = tracks.reduce((sum, track) => sum + (track!.px ?? 0), 0);
  const frs = tracks.reduce((sum, track) => sum + (track!.fr ?? 0), 0);
  const free = inner - gap * (tracks.length - 1) - fixed;
  const first = tracks[0]!;
  return first.px ?? (frs ? (free * first.fr!) / frs : undefined);
}

// ---------- Declared lengths and tracks (R43, R45, R46) ----------

/** A zero length, or a list of zero lengths ("0", "0px", "0 0 0 0"): what a square corner declares. */
export const isZeroLength = (value: string) => /^0(px|em|%)?(\s+0(px|em|%)?)*$/.test(value.trim());

/**
 * Whether a declared value names a length in px other than zero: the unit the spec forbids in the measures of a window
 * header and an Android phone, which are all in em (a hex colour such as #0a0c0b is not a length).
 */
export const hasPx = (value: string) => /(^|[^\w.#-])-?\d*\.?\d+px\b/.test(value.replace(/\b0px\b/g, '0'));

/** How many tracks a grid template names, `repeat(n, track)` counted n times and `none` as no track. */
export function columnsOf(template: string) {
  const expanded = template.replace(/repeat\(\s*(\d+)\s*,([^()]*(\([^()]*\))?[^()]*)\)/g, (_, count, track) =>
    Array(Number(count)).fill(track.trim().replace(/\s+/g, '_')).join(' '));
  return splitSpaces(expanded).filter((track) => track && track !== 'none').length;
}

// ---------- The project page (R48), written from the spec ----------

/** R10: the least size of a control's touch target, in px, on each side. */
export const TOUCH_TARGET = 44;

/** R48: the speed section has seven rows. */
export const SPEED_ROWS = 7;
/** R48: a bar is its count over the largest one of its list, in percent. */
export const barPercent = (count: number, largest: number) => (count / largest) * 100;

/** R47: an endpoint is the path of an admin area or of an API, or the host that serves one. */
export const namesEndpoint = (text: string) =>
  /(^|[\s"'(=:])\/(admin|api|oauth|auth|login|graphql)\b|\b(api|oauth)\.[a-z0-9-]+\.[a-z]{2,}|workers\.dev|https?:\/\/[^\s"']+\/(admin|api|oauth|auth|login|graphql)\b/i.test(text);

/** R5: every github.com address a text names (owner, and repository when it has one), without scheme. */
export const githubAddresses = (text: string) => [...text.matchAll(/github\.com\/[\w.-]+(?:\/[\w.-]+)?/gi)].map((found) => found[0].toLowerCase().replace(/\.$/, ''));

/** R5: an address is public when it is one of the public links or the profile that holds one of them. */
export const isPublicAddress = (address: string, publicLinks: string[]) => {
  const bare = (link: string) => link.replace(/^https?:\/\//, '').toLowerCase().replace(/\/$/, '');
  return publicLinks.map(bare).some((link) => link === address || link.startsWith(`${address}/`));
};

/** R7: on paper the ground is light and the ink is dark. */
export const isLightGround = (colour: Rgba) => luminance(colour) >= 0.85;
export const isDarkInk = (colour: Rgba) => luminance(colour) <= 0.2;

/** R11: a focus ring is an outline of at least 2px in a visible colour, or a shadow spread of at least 2px with no offset. */
export function isFocusRing(outline: string | undefined, shadow: string | undefined) {
  const outlined = (text: string | undefined) => {
    if (!text || /^\s*(none|0)\b/.test(text)) return false;
    const width = /(?:^|\s)(\d*\.?\d+)px(?=\s|$)/.exec(text)?.[1];
    const visible = /currentcolor/i.test(text) || coloursIn(text).some((colour) => colour[3] > 0);
    return !!width && parseFloat(width) >= 2 && /\b(solid|dashed|dotted|double|auto)\b/.test(text) && visible;
  };
  const ringed = (text: string | undefined) => !!text && splitList(text).some((layer) => {
    const [x, y, , spread] = (layer.replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi, '').match(/-?\d*\.?\d+(?:px)?(?=\s|$)/g) ?? []).map(parseFloat);
    return x === 0 && y === 0 && (spread ?? 0) >= 2 && coloursIn(layer).some((colour) => colour[3] > 0);
  });
  return outlined(outline) || ringed(shadow);
}

// ---------- The project panels (R58), written from the spec ----------

/** R45: the site's Android phone is 9:19.5; a phone's height is its width times this. */
export const PHONE_PROPORTIONS = 19.5 / 9;

/** R34: a lead is one or two sentences; a sentence ends at a stop, a question or an exclamation mark that is followed by a space or the end (not the one in "3.0"). */
export const sentencesOf = (text: string) => (text.match(/[.!?]["»”)]*(?=\s|$)/g) ?? []).length;

/** R58: the soft glow behind the capture of Tareas Hogar (sage), Menú (terracotta) and Pyzza! (the app's gold). */
export const PANEL_GLOWS: Record<string, string> = { 'Tareas Hogar': '#9ed0b4', 'Menú': '#f58e5b', 'vegan pizza venture': '#f4b73f' };

/** R58: a figure turned around its vertical axis by a positive angle faces the right, by a negative one the left. */
export const facing = (turn: number) => (turn > 0 ? 'the right' : 'the left');

// ---------- The project pages' layouts and the language a page arrives in (R48, R52, R55, R59, R60) ----------

/** On a project page, each of which has a layout of its own (R49 to R57, R61), a section's name line carries no number: "01 · El problema" is "El problema" (R52, R55). */
export const withoutNumber = (name: string) => name.replace(/^\d+\s*·\s*/, '');

/** The language a page arrives in: the one a visit stored if it is English or Spanish; otherwise Spanish, also when storage is refused or scripts are off (R60, R2). */
export const arrivalLanguage = (stored: string | null | undefined, { refused = false, scripts = true } = {}): 'es' | 'en' =>
  scripts && !refused && stored === 'en' ? 'en' : 'es';

/** How long a view transition lasts: the shared elements travel, the rest of the page crosses with a fade (R59). */
export const TRANSITION_SECONDS = { shared: 0.6, rest: 0.35 };

// ---------- The bdd-pipeline page's own layout (R61), written from the spec ----------

/** R61: the slate of the page and the panel (Tailwind's slate): a grey with a cool blue tint, neither white nor black. */
export const isSlate = ([r, g, b]: Rgba) => r < g && g < b && b - r >= 15 && b - r <= 70;

/** R61: the head of the gates panel counts how many passed out of how many, and every gate passed. */
export const passedOf = (total: number) => `${total}/${total}`;

/** R61: what ages with the project and so the page shows none of: a count of commits, a span of its life and a version of a tool. */
export const AGING_FIGURES: { kind: string; pattern: RegExp }[] = [
  { kind: 'a count of commits', pattern: /\d[\d.,]*\s*(commits?|confirmaciones)\b/i },
  { kind: "a span of the project's life", pattern: /\d[\d.,]*\s*(semanas|weeks?|meses|months?|días|days?|años|years?)\b/i },
  { kind: 'a version of a tool', pattern: /\b(node(\.js)?|npm|vitest|typescript|ts)\s*v?\d+(\.\d+)*\b|\bv\d+\.\d+(\.\d+)?\b/i }
];

/** R61: the page's data holds no count, share, total or scenario figure of the projects that use it. */
export const COUNT_KEYS = /^(count|share|scenarios|total|usageRows|sum)$/i;

/** R61: a rule that puts the amber of the human gate, or the slate border of a stage, on a step must not depend on where the step is. */
export const isPositional = (selector: string) => /:(nth-child|nth-of-type|nth-last-child|nth-last-of-type|first-child|last-child|first-of-type|last-of-type|only-child)\b/.test(selector);

/** R61: a declared value that draws nothing: no border, shadow, outline or ground (a ground of transparent included). */
export const drawsNothing = (value: string | undefined) => value === undefined
  || /^(none|0|0px|transparent|initial|unset|inherit)?(\s+(none|solid|0|0px|transparent))*$/.test(value.trim())
  || !/\d*[1-9]\d*px|#|rgb|[a-z]{3,}\(/.test(value.replace(/\bnone\b|\btransparent\b/g, ''));

// ---------- The Tareas Hogar project page (R50), written from the spec ----------

/** R50 (Tareas order): what the page holds, in order, each part with its address; the hero has none. */
export const TAREAS_PARTS = [
  { name: 'hero', address: '' }, { name: 'chore', address: '#tarea' }, { name: 'late date', address: '#atraso' },
  { name: 'four rules', address: '#evidencia' }, { name: 'screens', address: '#pantallas' }, { name: 'removed features', address: '#fuera' },
  { name: 'how it is made', address: '#hecha' }, { name: 'contact', address: '#contacto' }
];
/** R50 (Tareas look): the app's light theme, its paper, text, muted text and green, and its dark theme's ground and green, on the contact. */
export const TAREAS_COLOURS = ['#f7f5f0', '#1f2421', '#5d655f', '#3f6f5a', '#161917', '#7fb79c'];
/** §7 (R50): the ten texts of the chore that only a later moment of its row shows, the only ones the HTML of the page does not carry. */
export const TAREAS_LATER_TEXTS = {
  es: ['Paso:', 'Poner el lavarropas', 'Colgar la ropa', 'Vuelve el', 'en 7 días', 'El siguiente aparece recién cuando hace falta.',
    'Queda el último. Y si hoy no da para más, la mínima también cuenta.', 'Sin confeti ni puntos. La app dice qué pasó y cuándo vuelve.',
    'Una carga también es lavar la ropa. Queda anotada como mínima, no como un fracaso.', 'Mínima'],
  en: ['Step:', 'Start the washing machine', 'Hang the clothes', 'Back on', 'in 7 days', 'The next one shows up only when it is needed.',
    'One left. And if that is all you have today, the minimum counts too.', 'No confetti, no points. The app says what happened and when it comes back.',
    'One load is doing the laundry too. It is logged as a minimum, not as a failure.', 'Minimum']
};
/** R50 (Tareas return day): what the row completed on Tuesday 10 November 2026 at 14:05 reads, the first example of its table. */
export const TAREAS_COMPLETION = { now: '2026-11-10 14:05', back: { es: 'Vuelve el martes 17 · en 7 días', en: 'Back on Tuesday 17 · in 7 days' }, hour: '14:05' };
/** R8, R50: the three files of the page's typeface, by weight, which no other page is set in. */
export const TAREAS_TYPEFACE_FILES: Record<string, string> = { '400': 'assets/fonts/atkinson-400.woff2', '600': 'assets/fonts/atkinson-600.woff2', '700': 'assets/fonts/atkinson-700.woff2' };
/** The time zones the scenarios name: any other, a misspelt one included, is unknown. */
export const CLOCK_ZONES = ['America/Argentina/Buenos_Aires', 'America/New_York', 'Europe/Madrid', 'Asia/Tokyo'];
/** Where a scenario that names no zone is: one whose dates differ from UTC's around midnight. */
export const HOME_ZONE = 'America/Argentina/Buenos_Aires';
/** R11: a colour drawn inside a box of an opacity, as it shows over what is around the box. */
export const faded = (colour: Rgba, around: Rgba, opacity: number) => over([colour[0], colour[1], colour[2], colour[3] * opacity], around);

/** R50: a phone tilted "about" an angle is within half a degree of it. */
export const isAbout = (angle: number, wanted: number) => Math.abs(angle - wanted) < 0.5;

/** R50: the page shows no count of scenarios: a figure before the word, with at most one word between ("850 Gherkin scenarios"), in either language. */
export const SCENARIO_COUNT = /\d[\d.,]*\s*(?:\S+\s+)?(escenarios?|scenarios?)\b/i;

/** A rounded square has soft corners, short of the fully round ones of a ring. */
export const isRoundedSquare = (radius: number, width: number, height: number) => width === height && radius > 0 && radius < width / 2;

// ---------- The Menú page's own layout, the app's open recipe (R57), written from the spec ----------

/** R57: the words a row of the merge's form says for the side it came from. */
export const MERGE_MARKS = { es: { "the editor's": 'tuyo', "the other person's": 'del otro' }, en: { "the editor's": 'yours', "the other person's": 'theirs' } };
/** R57: the calendar's capture is 1000 by 920, and the cell of the marked day ends at 666 of its width and 611 of its height. */
export const CALENDAR_SHAPE = { width: 1000, height: 920 };
export const MARKED_DAY_END = { x: 666 / 1000, y: 611 / 920 };
/** R57, R15: an image's `sizes` promise at least the width it is drawn at, and at most 15% more. */
export const promisesEnough = (promised: number, drawn: number) => promised >= drawn && promised <= drawn * 1.15;
/** R57: what Menú's CV entry no longer gives: its counts of scenarios and tests, and what was in progress. */
export const RETIRED_MENU_CV_FIGURES = ['92', '145', 'en desarrollo'];
/** R57: any count of scenarios or tests, whatever its figure. */
export const MENU_CV_COUNT = /\d[\d.,]*\s*(?:\S+\s+)?(?:escenarios?|pruebas?|tests?)\b/i;
/** R57: a total of the shopping list is the sum of the amounts of its meals. */
export const sumOf = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);

// ---------- The reiBOT and Germinator figures without boxes (R49, R52), written from the spec ----------

/** R49: a count as a page could write it: with no separator, or grouped by thousands as either language writes it ("1100", "1.100", "1,100"). */
export const writtenCounts = (count: number) => ['', '.', ',', ' '].map((mark) => String(count).replace(/\B(?=(\d{3})+$)/g, mark));
/** R49: each pin touches the chip, so no gap shows between them: a quarter of a pixel is under what a screen draws. */
export const touches = (gap: number) => gap <= 0.25;
/** R49: a name stands level with its pin when their middles are within half a pixel. */
export const isLevel = (offset: number) => Math.abs(offset) <= 0.5;
/** R49: an alignment that leaves a name as tall as its own lines, so the middle of its box is the middle of its text: any but stretching it to its row. */
export const keepsItsHeight = (alignment: string) => /^((safe|unsafe) )?(center|start|end|flex-start|flex-end|self-start|self-end|((first|last) )?baseline)$/.test(alignment);

// ---------- The hero that leads the reader to write to Ramón (R62, R40), written from the spec ----------

/** R13: the lime accent. */
export const LIME = '#e8ff59';

/** R62: a button is filled with the lime accent, or outlined: no fill of its own and a line around it. */
export function buttonStyle(fills: Rgba[], lined: boolean): 'filled with the lime accent' | 'outlined' | 'neither' {
  const painted = fills.filter((colour) => colour[3] > 0);
  if (painted.length) return painted.every((colour) => hexOf(colour) === LIME) ? 'filled with the lime accent' : 'neither';
  return lined ? 'outlined' : 'neither';
}

/** Whether a declared border draws a line: a width above zero, a style and a colour that shows. */
export function drawsBorder(value: string | undefined): boolean {
  if (value === undefined || /\b(none|hidden)\b/.test(value) || /^\s*0(px)?\b/.test(value)) return false;
  return /\b(solid|dashed|dotted|double)\b/.test(value) && !/\btransparent\b/.test(value);
}

/** R62: the columns of the facts are split by hairlines: a line of at most 1px. */
export const isHairline = (value: string | undefined) => drawsBorder(value) && Number(/(?:^|\s)(\d*\.?\d+)px(?=\s|$)/.exec(value!)?.[1] ?? Number.NaN) <= 1;

/** A box around one side of a line of text or all of it: an outline around it, as an outlined button has (R62). */
export const ringsInside = (shadow: string | undefined) => !!shadow && splitList(shadow).some((layer) => {
  const [x, y, , spread] = (layer.replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi, '').match(/-?\d*\.?\d+(?:px)?(?=\s|$)/g) ?? []).map(parseFloat);
  return /\binset\b/.test(layer) && x === 0 && y === 0 && (spread ?? 0) >= 1 && coloursIn(layer).some((colour) => colour[3] > 0);
});

/** An alignment that moves what it aligns off the start of its line: centred, at the end or spread out. */
export const movesOffTheStart = (value: string | undefined) => value !== undefined && /\b(center|end|flex-end|right|space-around|space-evenly)\b/.test(value);

/** The widest a character of the seal's words can be, as a share of its size: JetBrains Mono's advance, above Inter's for these words. */
export const GLYPH_ADVANCE = 0.6;

/** R40: the room the whole seal takes: its logo above its two lines, or beside them, inside the padding of its link. */
export function sealBox({ logo, gap, padding: [top, right, bottom, left], lines, beside }: {
  logo: number; gap: number; padding: [number, number, number, number]; lines: { characters: number; size: number; lineHeight: number }[]; beside: boolean;
}) {
  const textWidth = Math.max(...lines.map((line) => line.characters * line.size * GLYPH_ADVANCE));
  const textHeight = lines.reduce((sum, line) => sum + line.lineHeight, 0);
  return {
    width: left + right + (beside ? logo + gap + textWidth : Math.max(logo, textWidth)),
    height: top + bottom + (beside ? Math.max(logo, textHeight) : logo + gap + textHeight)
  };
}

// ---------- The kiosk photo of the Turnero (R7, R15, R51), written from the spec ----------

/** R51, "Turnero photo": the one picture of the kiosk, and the width of its copy (R15). */
export const KIOSK_PHOTO = { file: 'assets/site/turnero-kiosk.webp', width: 1560, height: 1350, copy: 1000 };
/** R51: the former photo, tilted and with the laptop beside the kiosk, and its copy: neither is shipped. */
export const FORMER_KIOSK_PHOTOS = ['assets/site/turnero-ced.webp', 'assets/site/turnero-ced-720.webp',
  // R58: the captures of the monitor and of the desk, which the page draws, left the site with their narrower copies.
  'assets/site/turnero-monitor.webp', 'assets/site/turnero-monitor-640.webp', 'assets/site/turnero-puesto.webp', 'assets/site/turnero-puesto-640.webp'];
/** R51, "Turnero queues in sight": where the queues and the kiosk's title above them are, in the pixels of the picture. */
export const KIOSK_AREAS: Record<string, { left: number; right: number; top: number; bottom: number }> = {
  'icons and names of the six queues': { left: 500, right: 1200, top: 608, bottom: 1112 },
  "kiosk's title": { left: 372, right: 1212, top: 424, bottom: 494 }
};
/** R51, "Turnero panel": the plum gradient behind the photo from 960px, inner to outer, and the panel's ground it fades into below. */
export const KIOSK_GROUNDS = { radial: ['#3b1438', '#1c0b20', '#0b0710'], panel: '#120a16' };
/** R51: the part of the picture that shows across: 1219 of its pixels from x 326 below 960px, its first 1240 up to 1279px, all of it from 1280px. */
export const kioskPart = (screen: number) => (screen < 960 ? { from: 326, to: 1545 } : screen < 1280 ? { from: 0, to: 1240 } : { from: 0, to: KIOSK_PHOTO.width });
/** A part worked out from a percentage falls a fraction of a pixel off the whole number the spec gives. */
export const withinAPixel = (found: number, wanted: number) => Math.abs(found - wanted) <= 1;
/** R7: the photo prints 120mm wide. */
export const PRINTED_PHOTO_MM = 120;
/** A millimetre in CSS px: an inch is 25.4mm and 96px. */
export const mmToPx = (mm: number) => (mm * 96) / 25.4;
/** R15: what a browser downloads of a `srcset`: the narrowest file that covers the pixels asked for, or else the widest. */
export const widthDownloaded = (offered: number[], asked: number) => {
  const sorted = [...offered].sort((a, b) => a - b);
  return sorted.find((width) => width >= asked) ?? sorted[sorted.length - 1];
};

export type Edge = 'top' | 'right' | 'foot' | 'left';
/** The edges a mask's gradient fades an image at, and the share of that side of the image each fade takes. */
export function fadesOf(layer: string): { edge: Edge; share: number }[] | undefined {
  const found = /^linear-gradient\((.*)\)$/s.exec(layer.trim());
  if (!found) return undefined;
  const parts = splitList(found[1]);
  const turn = /^(-?\d*\.?\d+)deg$/.exec(parts[0])?.[1];
  const to = /^to (top|right|bottom|left)$/.exec(parts[0])?.[1];
  const angle = turn !== undefined ? ((Number(turn) % 360) + 360) % 360 : to ? { top: 0, right: 90, bottom: 180, left: 270 }[to]! : 180;
  if (turn !== undefined || to) parts.shift();
  // The edge a gradient starts from, by its direction, and the one it ends at.
  const ends = ({ 0: ['foot', 'top'], 90: ['left', 'right'], 180: ['top', 'foot'], 270: ['right', 'left'] } as Record<number, Edge[]>)[angle];
  const stops = parts.map((part, at) => {
    const [colour, position] = splitSpaces(part);
    return { alpha: rgbaOf(colour)?.[3], at: position === undefined ? at / (parts.length - 1) : Number(/^(\d*\.?\d+)%$/.exec(position)?.[1] ?? (position === '0' ? 0 : Number.NaN)) / 100 };
  });
  if (!ends || stops.length < 2 || stops.some((stop) => stop.alpha === undefined || Number.isNaN(stop.at))) return undefined;
  const fades: { edge: Edge; share: number }[] = [];
  const solid = stops.filter((stop) => stop.alpha === 1);
  if (!solid.length) return undefined;
  if (stops[0].alpha === 0) fades.push({ edge: ends[0], share: solid[0].at });
  if (stops[stops.length - 1].alpha === 0) fades.push({ edge: ends[1], share: 1 - solid[solid.length - 1].at });
  return fades;
}

// ---------- The Mate, Tinta y Disparate project page (R64), written from the spec ----------

/** R64 (Mate look): the closed palette of the workshop's style guide, which the page shows. */
export const MATE_PALETTE = { cream: '#f0ebd8', creamDark: '#e8e0c8', mate: '#2d4a2d', mustard: '#c9922a' };
/** R64 (Order): the mark each of the five moments opens on. */
export const MATE_MARKS = {
  es: ['Momento 1 · Apertura', 'Momento 2 · Lectura en voz alta', 'Momento 3 · Desarme y debate', 'Momento 4 · Producción', 'Momento 5 · Tendal'],
  en: ['Moment 1 · Opening', 'Moment 2 · Reading aloud', 'Moment 3 · Taking it apart', 'Moment 4 · Production', 'Moment 5 · Clothesline']
};
/** R64 (Colophon): its heading. */
export const MATE_COLOPHON = { es: 'Colofón', en: 'Colophon' };
/** R64 (Moment 5): what hangs on the clothesline, in order. */
export const MATE_CLOTHESLINE = ['visitor\'s piece', 'drawing', 'card "No entiendo nada"', 'fanzine', 'card "La corrección gramatical"', 'card "No hay respuesta correcta"'];
/** R64 (Pieces): words only the description of that piece of the clothesline holds, in either language. */
export const MATE_PIECE_WORDS: Record<string, RegExp> = {
  drawing: /Dibujo con marcadores|Marker drawing/,
  'card "No entiendo nada"': /No entiendo nada|I don’t get any of it/,
  fanzine: /fanzine de papel|paper fanzine/,
  'card "La corrección gramatical"': /corrección gramatical|Punitive grammar correction/,
  'card "No hay respuesta correcta"': /No hay respuesta correcta|There is no right answer/
};
/** R64 (Moment 4): the former answer of the question, which every visit opens on. */
export const MATE_FORMER_ANSWER = {
  es: 'Dos horas reloj. Apertura, lectura, debate, producción y tendal.',
  en: 'Two hours by the clock. Opening, reading, debate, production and clothesline.'
};
/** R64 (Live answer): the most characters the answer field takes. */
export const MATE_ANSWER_LIMIT = 140;
/** R8, R64: the three files of the page's two typefaces, which no other page is set in. */
export const MATE_TYPEFACE_FILES = ['assets/fonts/playfair.woff2', 'assets/fonts/playfair-italic.woff2', 'assets/fonts/dm-sans.woff2'];

const hueOf = ([r, g, b]: Rgba) => {
  const [high, low] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (high === low) return Number.NaN;
  const sector = high === r ? (g - b) / (high - low) : high === g ? 2 + (b - r) / (high - low) : 4 + (r - g) / (high - low);
  return (sector * 60 + 360) % 360;
};
/** R64: a lighter mustard is the same hue, more luminous. */
export const isLighterShade = (colour: Rgba, base: Rgba) => Math.abs(hueOf(colour) - hueOf(base)) <= 10 && luminance(colour) > luminance(base);

// ---------- The Pyzza! project page (R55), written from the spec ----------

/** R55 (Pyzza! order): what the page holds, in order, each part with its address; the hero has none. */
export const PYZZA_PARTS = [
  { name: 'hero', address: '' }, { name: 'bill', address: '#cuenta' }, { name: 'menu', address: '#precios' },
  { name: 'how it is made', address: '#app' }, { name: 'contact', address: '#contacto' }
];
/** R55 (Pyzza! look): the app's bar, the red of the sauce, the yellow of the cheese, the bill's white, the label's grey and the wordmark's two colours. */
export const PYZZA_COLOURS = ['#212529', '#8f2019', '#f4b73f', '#ffffff', '#c9ccce', '#3776ab', '#6c757d'];
export const PYZZA_ACCENT = '#f4b73f';
/** R8, R55: the one file of the page's typeface. */
export const PYZZA_TYPEFACE_FILE = 'assets/fonts/archivo.woff2';
/** R55 (Pyzza! ingredients): the six, each with its pack, its 2021 price and the two ends of its slider. */
export const PYZZA_SUPPLIES = [
  { es: 'Harina', en: 'Flour', pack: { es: 'el kilo', en: 'a kilo' }, price: 45, lowest: 23, highest: 135 },
  { es: 'Papa', en: 'Potato', pack: { es: 'el kilo', en: 'a kilo' }, price: 48, lowest: 24, highest: 144 },
  { es: 'Tomate', en: 'Tomato', pack: { es: 'el kilo', en: 'a kilo' }, price: 98, lowest: 49, highest: 294 },
  { es: 'Limón', en: 'Lemon', pack: { es: 'el kilo', en: 'a kilo' }, price: 150, lowest: 75, highest: 450 },
  { es: 'Levadura nutricional', en: 'Nutritional yeast', pack: { es: 'los 200 g', en: 'for 200 g' }, price: 385, lowest: 193, highest: 1155 },
  { es: 'Aceite de oliva', en: 'Olive oil', pack: { es: 'el medio litro', en: 'a half litre' }, price: 290, lowest: 145, highest: 870 }
];
/** R55 (Pyzza! pizzas): the eleven, in the order the menu keeps, with their toppings and 2021 price. */
export const PYZZA_MENU = [
  { es: 'Margarita', en: 'Margarita', toppings: { es: 'Tomate, albahaca, orégano, oliva', en: 'Tomato, basil, oregano, olive oil' }, price: 500 },
  { es: 'Fugazza', en: 'Fugazza', toppings: { es: 'Cebolla rehogada, orégano, aceitunas verdes', en: 'Softened onion, oregano, green olives' }, price: 550 },
  { es: 'Ratatouille', en: 'Ratatouille', toppings: { es: 'Confit de tomate, zucchini, cebolla y berenjena', en: 'Confit of tomato, courgette, onion and aubergine' }, price: 550 },
  { es: 'Espinaca y cherry', en: 'Spinach and cherry tomato', toppings: { es: 'Espinaca, nuez moscada, cherrys salteados', en: 'Spinach, nutmeg, sautéed cherry tomatoes' }, price: 550 },
  { es: 'Napolitana', en: 'Napolitana', toppings: { es: 'Tomate, orégano, alcaparras, aceitunas verdes', en: 'Tomato, oregano, capers, green olives' }, price: 550 },
  { es: 'Choclo y verdeo', en: 'Corn and spring onion', toppings: { es: 'Salsa blanca vegana, choclo, cebolla de verdeo, aceitunas negras', en: 'Vegan white sauce, corn, spring onion, black olives' }, price: 600 },
  { es: 'Funghi', en: 'Funghi', toppings: { es: 'Champiñones, rúcula, aceitunas negras', en: 'Mushrooms, rocket, black olives' }, price: 600 },
  { es: 'Tomate y ajo', en: 'Tomato and garlic', toppings: { es: 'Tomate, ajo, orégano, perejil, aceitunas verdes', en: 'Tomato, garlic, oregano, parsley, green olives' }, price: 600 },
  { es: 'Morrones asados', en: 'Roasted peppers', toppings: { es: 'Conserva de morrón asado y ajo en aceite', en: 'Preserved roasted pepper and garlic in oil' }, price: 600 },
  { es: 'Escabeche', en: 'Escabeche', toppings: { es: 'Berenjena, zanahoria, cebolla y ajo en escabeche', en: 'Pickled aubergine, carrot, onion and garlic' }, price: 600 },
  { es: 'Brócoli y morrón', en: 'Broccoli and red pepper', toppings: { es: 'Brócoli, morrón asado, ajo, aceitunas negras', en: 'Broccoli, roasted pepper, garlic, black olives' }, price: 650 }
];
/** R55 (Pyzza! menu part): the three costs, at the 2021 prices. */
export const PYZZA_COSTS = [
  { es: 'Prepizza', en: 'Pizza base', cents: 2140 }, { es: 'Queso de papa', en: 'Potato cheese', cents: 4166 }, { es: 'Una Margarita', en: 'One Margarita', cents: 16682 }
];
/** R55 (Pyzza! bill): the ten costs of the Margarita, in the order of the bill. */
export const PYZZA_BILL = [
  { es: 'Queso de papa', en: 'Potato cheese', cents: 4166 }, { es: 'Tomate', en: 'Tomato', cents: 4126 }, { es: 'Caja', en: 'Box', cents: 2300 },
  { es: 'Prepizza', en: 'Pizza base', cents: 2140 }, { es: 'Albahaca', en: 'Basil', cents: 1750 }, { es: 'Salsa de tomate', en: 'Tomato sauce', cents: 1178 },
  { es: 'Aceite de oliva', en: 'Olive oil', cents: 580 }, { es: 'Orégano', en: 'Oregano', cents: 296 }, { es: 'Gas', en: 'Gas', cents: 106 }, { es: 'Sal', en: 'Salt', cents: 40 }
];
/** R55 (Pyzza! recalculation): the five things the sentence says, by the pizzas whose price differs from 2021. */
export const PYZZA_SAYS = {
  es: {
    start: 'Estos son los precios de 2021, en pesos.', same: 'Cambió el costo, pero ningún precio de la carta: el redondeo a $50 lo absorbe.',
    one: 'Cambia 1 de las 11 pizzas.', many: (count: number) => `Cambian ${count} de las 11 pizzas.`, all: 'Cambian las 11 pizzas.'
  },
  en: {
    start: 'These are the 2021 prices, in Argentine pesos.', same: 'The cost changed, but no price on the menu did: rounding to $50 absorbs it.',
    one: '1 of the 11 pizzas changes.', many: (count: number) => `${count} of the 11 pizzas change.`, all: 'All 11 pizzas change.'
  }
};
/** R55 (Pyzza! recalculation): what a pizza that moved says before its new price. */
export const PYZZA_BEFORE = { es: 'antes', en: 'was' };
/** §7 (R55): the six texts that only a moved price or another ingredient shows, the only ones the HTML does not carry; that of several pizzas with seven. */
export const PYZZA_LATER_TEXTS = {
  es: [PYZZA_SUPPLIES[4].pack.es, PYZZA_SUPPLIES[5].pack.es, PYZZA_SAYS.es.same, PYZZA_SAYS.es.one, PYZZA_SAYS.es.many(7), PYZZA_SAYS.es.all],
  en: [PYZZA_SUPPLIES[4].pack.en, PYZZA_SUPPLIES[5].pack.en, PYZZA_SAYS.en.same, PYZZA_SAYS.en.one, PYZZA_SAYS.en.many(7), PYZZA_SAYS.en.all]
};
/** R55 (Pyzza! costing): a price is rounded to the nearest $50, a half going up; in cents. */
export const nearestFifty = (cents: number) => Math.round(cents / 5000) * 5000;
/** R55 (Pyzza! images), D35: the ten files that leave the site. */
export const PYZZA_GONE = [
  ...['pyzza-recetas', 'pyzza-preparaciones', 'pyzza-ingredientes'].flatMap((stem) => ['', '-640', '-1200'].map((width) => `assets/site/${stem}${width}.webp`)),
  'assets/site/pyzza-pizza-420.webp'
];
/** R27, R58: what only the retired till receipt of the Margarita read, its title, note and rows that the bill has not. The receipt is nowhere. */
export const RETIRED_RECEIPT = [
  'Margarita · costo real', 'Margarita · real cost', 'Redondeado a $50 · precios de 2021', 'Rounded to $50 · Argentine pesos, 2021 prices',
  'Ingredientes (5)', 'Ingredients (5)', 'Preparaciones (3)', 'Preparations (3)', 'Gas · 20 min de horno', 'Gas · 20 oven minutes',
  '$67,92', '$67.92', '$74,84', '$74.84', '$165,76', '$165.76'
];

// ---------- The Curso Inicial project page (R53), written from the spec ----------

/** R48, R53: the parts of this page's data, in place of the sections of the others. */
export const CURSO_DATA_PARTS = ['pitch', 'first', 'weekdays', 'months', 'modes', 'lecture', 'until', 'ask', 'month', 'subjects', 'room', 'grid', 'code', 'original', 'capture', 'contact'];
/** R53: the hero and the five parts after it, in order, with the address each keeps. */
export const CURSO_PARTS = [
  { name: 'hero', address: '' }, { name: 'classroom', address: '#aula' }, { name: 'grid', address: '#grilla' },
  { name: 'four bits', address: '#codigo' }, { name: 'app', address: '#original' }, { name: 'contact', address: '#contacto' }
];
export const CURSO_GOLD = '#ffc50f';
export const CURSO_LILAC = '#d3b0ea';
/** R53, R11: the letter of the other division on the gold is this colour or darker. */
export const CURSO_OTHER_LETTER = '#765000';
/** R53: night violet, paper, crimson, gold, lilac, the rest of the label and the white of the field's ring. */
export const CURSO_COLOURS = ['#16021f', '#f4efe6', '#8d1230', CURSO_GOLD, CURSO_LILAC, '#d5c4e2', '#ffffff'];
export const CURSO_TYPEFACE_FILE = 'assets/fonts/saira.woff2';
/** R53: the header of the app's window, not translated. */
export const CURSO_APP_HEADER = 'Curso Inicial 2022 - UNLP Informática';

export interface CursoGroup { shift: 'M' | 'T'; number: number; division: 'A' | 'B' }
type CursoLanguage = 'es' | 'en';

/** R53 group names: M or T, 1 to 20 with a leading zero or not, A or B, in capitals or not, with spaces around or not. */
export function cursoGroup(text: string): CursoGroup | undefined {
  const found = /^([MT])(0?[1-9]|1[0-9]|20)([AB])$/.exec(text.trim().toUpperCase());
  return found ? { shift: found[1] as 'M' | 'T', number: Number(found[2]), division: found[3] as 'A' | 'B' } : undefined;
}
export const cursoName = ({ shift, number, division }: CursoGroup) => `${shift}${number}${division}`;
export const cursoOther = (division: 'A' | 'B') => (division === 'A' ? 'B' : 'A');
/** The block of five consecutive numbers a number belongs to: 0 is 1 to 5, 3 is 16 to 20. */
const cursoBlock = (number: number) => Math.floor((number - 1) / 5);
/** The first and last of the five names that share the timetable. */
export const cursoShared = (group: CursoGroup) => [cursoBlock(group.number) * 5 + 1, cursoBlock(group.number) * 5 + 5].map((number) => cursoName({ ...group, number }));
/** R53 bits: the shift, the division and two for the five numbers. */
export const cursoBits = (group: CursoGroup) => [group.shift === 'M' ? '0' : '1', group.division === 'A' ? '0' : '1', ['00', '01', '10', '11'][cursoBlock(group.number)]];

/** R53 course: five weeks of Monday to Friday from 31 January 2022; Monday 31 January is no part of it. */
export const CURSO_WEEKS: ({ day: number; month: 2 | 3 } | null)[][] = [
  [null, { day: 1, month: 2 }, { day: 2, month: 2 }, { day: 3, month: 2 }, { day: 4, month: 2 }],
  ...[[7, 8, 9, 10, 11], [14, 15, 16, 17, 18], [21, 22, 23, 24, 25]].map((week) => week.map((day) => ({ day, month: 2 as const }))),
  [{ day: 28, month: 2 }, { day: 1, month: 3 }, { day: 2, month: 3 }, { day: 3, month: 3 }, { day: 4, month: 3 }]
];
export const CURSO_WEEKDAYS = {
  es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
};
export const CURSO_MONTHS = { es: { 2: 'feb', 3: 'mar' }, en: { 2: 'Feb', 3: 'Mar' } } as const;
/** R53 month: a day has its number, with the month on 1 February and on every day of March. */
export const cursoDate = ({ day, month }: { day: number; month: 2 | 3 }, language: CursoLanguage) => (month === 3 || day === 1 ? `${day} ${CURSO_MONTHS[language][month]}` : String(day));

// R53 hours: the two times of each shift, for a practice class and for a lecture.
const CURSO_HOURS = {
  M: { practice: [['8:30', '10:30'], ['11:30', '13:30']], lecture: [['8:00', '10:00'], ['12:00', '14:00']] },
  T: { practice: [['14:30', '16:30'], ['17:30', '19:30']], lecture: [['14:00', '16:00'], ['18:30', '20:30']] }
};
export const cursoHours = (shift: 'M' | 'T') => CURSO_HOURS[shift];

// R53 week, by the numbers 1 to 10 and 11 to 20, Monday to Friday: what each day holds in its first and second time. "P" is the practice
// day of MAT0 and EPA with the division that is in the classroom; "COC" is its practice; the rest are lectures.
const CURSO_WEEK: { practice?: 'A' | 'B'; first?: string; second?: string }[][] = [
  [{ practice: 'A' }, { first: 'COC lecture', second: 'MAT0 lecture' }, { first: 'COC practice', second: 'EPA lecture' }, { practice: 'B' }, { first: 'MAT0 lecture', second: 'EPA lecture' }],
  [{ first: 'EPA lecture', second: 'COC lecture' }, { practice: 'A' }, { first: 'MAT0 lecture', second: 'COC practice' }, { first: 'EPA lecture', second: 'MAT0 lecture' }, { practice: 'B' }]
];

export interface CursoClass { subject: string; lecture: boolean; from: string; to: string; room: boolean }
export interface CursoDay { week: number; weekday: number; day: number; month: 2 | 3; classes: CursoClass[]; turn?: { room: 'A' | 'B'; subjects: string[] } }

/** R53: the month of a name, week by week and Monday to Friday; null for 31 January. */
export function cursoMonth(group: CursoGroup): (CursoDay | null)[][] {
  const block = cursoBlock(group.number);
  const half = block < 2 ? 0 : 1;
  // The numbers 1 to 5 and 11 to 15 have MAT0 first and EPA second; 6 to 10 and 16 to 20 the other way round.
  const order = block % 2 === 0 ? ['MAT0', 'EPA'] : ['EPA', 'MAT0'];
  const hours = cursoHours(group.shift);
  const class_ = (subject: string, lecture: boolean, time: number, room: boolean): CursoClass => {
    const [from, to] = hours[lecture ? 'lecture' : 'practice'][time];
    return { subject, lecture, from, to, room };
  };
  return CURSO_WEEKS.map((days, week) => days.map((date, weekday) => {
    if (!date) return null;
    const plan = CURSO_WEEK[half][weekday];
    const classes: CursoClass[] = [];
    let turn: CursoDay['turn'];
    if (plan.practice) {
      order.forEach((subject, time) => classes.push(class_(subject, false, time, plan.practice === group.division)));
      turn = { room: plan.practice, subjects: order };
    } else {
      [plan.first, plan.second].forEach((entry, time) => {
        const [subject, kind] = entry!.split(' ');
        if (kind === 'lecture') { classes.push(class_(subject, true, time, false)); return; }
        // COC's practice changes turns every week, A in weeks 1 and 3 and B in weeks 2 and 4, and there is none in week 5.
        if (week === 4) return;
        const inRoom = week % 2 === 0 ? 'A' : 'B';
        classes.push(class_(subject, false, time, inRoom === group.division));
        turn = { room: inRoom, subjects: [subject] };
      });
    }
    return { week: week + 1, weekday, ...date, classes, turn };
  }));
}

// R53 grid: the lines of each time of a shift, Monday to Friday. "(A)" or "(B)" is the division in the classroom and "(turns)" both taking turns.
export const CURSO_GRID = [
  ['MAT0 1–5 (A), EPA 6–10 (A), EPA 11–20 lecture', 'COC 1–10 lecture, MAT0 11–15 (A), EPA 16–20 (A)', 'COC 1–10 (turns), MAT0 11–20 lecture', 'MAT0 1–5 (B), EPA 6–10 (B), EPA 11–20 lecture', 'MAT0 1–10 lecture, MAT0 11–15 (B), EPA 16–20 (B)'],
  ['EPA 1–5 (A), MAT0 6–10 (A), COC 11–20 lecture', 'MAT0 1–10 lecture, EPA 11–15 (A), MAT0 16–20 (A)', 'EPA 1–10 lecture, COC 11–20 (turns)', 'EPA 1–5 (B), MAT0 6–10 (B), MAT0 11–20 lecture', 'EPA 1–10 lecture, EPA 11–15 (B), MAT0 16–20 (B)']
];
/** A line of the grid without its marks: "MAT0 1–5". */
export const cursoLine = (line: string) => line.split(' ').slice(0, 2).join(' ');
/** R53: the lines of a time and a weekday whose numbers include this one. */
export const cursoMine = (time: number, weekday: number, number: number) => CURSO_GRID[time][weekday].split(', ').map(cursoLine).filter((line) => {
  const [first, last] = line.split(' ')[1].split('–').map(Number);
  return number >= first && number <= last;
});
/** R53: a shift's two bands, headed with the shift and its hours. */
export const cursoBand = (language: CursoLanguage, shift: 'M' | 'T', time: number) => {
  const { practice, lecture } = cursoHours(shift);
  const said = language === 'es' ? { shift: { M: 'Mañana', T: 'Tarde' }, practice: 'prácticas', lecture: 'teorías', to: 'a' } : { shift: { M: 'Morning', T: 'Afternoon' }, practice: 'practice classes', lecture: 'lectures', to: 'to' };
  return `${said.shift[shift]} ${said.practice} ${practice[time].join(` ${said.to} `)}, ${said.lecture} ${lecture[time].join(` ${said.to} `)}`;
};

/** R53: the words the page says of the group in view, and of how a class is given. */
export const CURSO_SAYS = {
  es: {
    room: 'en el aula', webex: 'por Webex', weekly: 'se turnan cada semana', lecture: 'teoría', until: 'a',
    title: (group: string) => `El mes de ${group}`,
    shared: (first: string, last: string) => `El mismo que de ${first} a ${last}, del 1 de febrero al 4 de marzo.`,
    button: (division: string) => `Ver la división ${division}`,
    help: 'Mañana o tarde (M o T), 1 a 20, división A o B.',
    wrong: (typed: string) => `${typed} no existe. Probá con M o T, un número del 1 al 20 y A o B.`,
    caption: (group: string) => `Las prácticas de ${group}: quién iba al aula cada día`,
    week: (week: number) => `Semana ${week}`,
    home: (division: string) => `${division} por Webex`,
    lead: (group: string) => `De esta semana salen los horarios de las 16 comisiones. Está resaltado lo que le toca a ${group}; la aplicación hacía esa lectura por cada ingresante.`,
    parts: (shift: string, division: string, first: number, last: number) => [`turno ${shift}`, `división ${division}`, `del ${first} al ${last}`],
    code: (code: string) => `El código era también la dirección de cada horario, /c/${code}: un solo enlace le servía a todo el grupo.`,
    days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
    keys: { month: ['En el aula', 'Por Webex'], grid: ['en el aula', 'por Webex', 'se turnan cada semana'] }
  },
  en: {
    room: 'in the classroom', webex: 'on Webex', weekly: 'they take turns every week', lecture: 'lecture', until: 'to',
    title: (group: string) => `${group}'s month`,
    shared: (first: string, last: string) => `The same from ${first} to ${last}, 1 February to 4 March.`,
    button: (division: string) => `See division ${division}`,
    help: 'Morning or afternoon (M or T), 1 to 20, division A or B.',
    wrong: (typed: string) => `${typed} does not exist. Try M or T, a number from 1 to 20 and A or B.`,
    caption: (group: string) => `${group}'s practice classes: who went to the classroom each day`,
    week: (week: number) => `Week ${week}`,
    home: (division: string) => `${division} on Webex`,
    lead: (group: string) => `This one week holds the timetables of all 16 groups. What belongs to ${group} is highlighted; the app did that reading for every incoming student.`,
    parts: (shift: string, division: string, first: number, last: number) => [`shift ${shift}`, `division ${division}`, `${first} to ${last}`],
    code: (code: string) => `The code was also the address of each timetable, /c/${code}: one link was enough for the whole group.`,
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    keys: { month: ['In the classroom', 'On Webex'], grid: ['in the classroom', 'on Webex', 'they take turns every week'] }
  }
};

/** §7: the one message only a name that does not exist shows. */
export const CURSO_WRONG = { es: CURSO_SAYS.es.wrong('{group}'), en: CURSO_SAYS.en.wrong('{group}') };
/** §7: the other texts with a gap to fill, as the HTML carries them, with M7A's values. The second of the two paragraphs of the four bits has the code of M7A. */
export const CURSO_WITH_GAPS = {
  es: ['Ver la división B', 'El mes de M7A', CURSO_SAYS.es.shared('M6A', 'M10A'), CURSO_SAYS.es.caption('M7A'), 'Semana 1', 'A por Webex', CURSO_SAYS.es.lead('M7A'), 'turno M', 'división A', 'del 6 al 10', CURSO_SAYS.es.code('0001')],
  en: ['See division B', 'M7A\'s month', CURSO_SAYS.en.shared('M6A', 'M10A'), CURSO_SAYS.en.caption('M7A'), 'Week 1', 'A on Webex', CURSO_SAYS.en.lead('M7A'), 'shift M', 'division A', '6 to 10', CURSO_SAYS.en.code('0001')]
};

// ---------- The Turnero's room (R51), written from the spec ----------

/** R51, "Turnero queues": six, in the kiosk's order, each with its full name and its short one. */
export const TURN_QUEUES = ([
  ['L', 'Librería', 'Librería', 'Bookshop', 'Bookshop'],
  ['P', 'Programas', 'Programas', 'Programmes', 'Programmes'],
  ['F', 'Fotocopias', 'Fotocopias', 'Copies', 'Copies'],
  ['E', 'Encargues de libros', 'Encargues', 'Book orders', 'Orders'],
  ['A', 'Embarazadas, personas con discapacidad y profesores', 'Prioridad', 'Pregnancy, disability and teaching staff', 'Priority'],
  ['R', 'Retiro de pedidos', 'Retiros', 'Order pick-up', 'Pick-up']
] as const).map(([letter, es, shortEs, en, shortEn]) => ({ letter: letter as string, full: { es: es as string, en: en as string }, short: { es: shortEs as string, en: shortEn as string } }));
export const turnQueue = (letter: string) => TURN_QUEUES.find((queue) => queue.letter === letter) ?? (() => { throw new Error(`"${letter}" is no queue`); })();

/** R51, "Turnero desk": the visitor's is desk 3. */
export const TURN_DESK = 3;

const MINUTE = 60000;
/** Times are in ms from the visitor's arrival. */
export interface TurnTicket { name: string; letter: string; number: number; arrived: number }
export interface TurnCall { name: string; desk: number; arrived: number; waited: number }
export interface TurnRoom {
  /** The latest moment the room has seen: a clock set back takes nothing off a wait (R51, "Turnero time"). */
  now: number;
  /** First arrived first. */
  waiting: TurnTicket[];
  /** The latest first. */
  calls: TurnCall[];
  last: Record<string, number>;
  takes: Set<string>;
  /** The ticket on the printer's paper, and when it was taken. */
  printed: TurnTicket;
  /** The visitor's latest ticket, none before they take one. */
  mine: string | null;
}

/** "Turnero tickets": the queue's letter and its number in two digits at least. */
export const turnName = (letter: string, number: number) => `${letter}${String(number).padStart(2, '0')}`;

/** "Turnero room on arrival". */
export function turnArrival(): TurnRoom {
  const ticket = (letter: string, number: number, minutes: number): TurnTicket => ({ name: turnName(letter, number), letter, number, arrived: -minutes * MINUTE });
  const call = (name: string, desk: number, ago: number, waited: number): TurnCall => ({ name, desk, arrived: -(ago + waited) * MINUTE, waited });
  return {
    now: 0,
    waiting: [ticket('F', 12, 9), ticket('L', 37, 8), ticket('P', 13, 6), ticket('F', 13, 5), ticket('R', 3, 3), ticket('L', 38, 2)],
    calls: [call('F11', 2, 1, 9), call('L36', 1, 3, 7), call('P12', 3, 5, 6), call('E02', 1, 7, 5), call('A03', 2, 8, 3)],
    last: { L: 38, P: 13, F: 13, E: 2, A: 3, R: 3 },
    takes: new Set(['P', 'F']),
    printed: ticket('L', 38, 2),
    mine: null
  };
}

export const turnClock = (room: TurnRoom, now: number) => { room.now = Math.max(room.now, now); };
/** "Turnero time": the whole minutes gone by since the ticket arrived, never negative. */
export const turnWaited = (room: TurnRoom, ticket: { arrived: number }) => Math.max(0, Math.floor((room.now - ticket.arrived) / MINUTE));

export function turnTake(room: TurnRoom, letter: string) {
  turnQueue(letter);
  const number = (room.last[letter] += 1);
  const ticket = { name: turnName(letter, number), letter, number, arrived: room.now };
  room.waiting.push(ticket);
  room.printed = ticket;
  room.mine = ticket.name;
}
const turnFirst = (room: TurnRoom) => room.waiting.find((ticket) => room.takes.has(ticket.letter));
/** "Turnero calls": the first that arrived among the desk's queues; false when nobody waits there. */
export function turnCall(room: TurnRoom) {
  const found = turnFirst(room);
  if (!found) return false;
  room.waiting = room.waiting.filter((ticket) => ticket !== found);
  room.calls.unshift({ name: found.name, desk: TURN_DESK, arrived: found.arrived, waited: turnWaited(room, found) });
  return true;
}
/** The last ticket desk 3 called passes to the first place, once, and its wait counts up to the new call. */
export function turnRepeat(room: TurnRoom) {
  const found = room.calls.find((item) => item.desk === TURN_DESK)!;
  room.calls = [{ ...found, waited: turnWaited(room, found) }, ...room.calls.filter((item) => item !== found)];
}
export function turnToggle(room: TurnRoom, letter: string) {
  if (!room.takes.delete(letter)) room.takes.add(letter);
}

/** "Turnero standing": where the visitor's ticket stands; none before they take one. */
export function turnStanding(room: TurnRoom, language: 'es' | 'en') {
  if (!room.mine) return null;
  const at = room.waiting.findIndex((ticket) => ticket.name === room.mine);
  if (at < 0) return language === 'es' ? `Te toca: pasá al puesto ${TURN_DESK}.` : `It's your turn: go to desk ${TURN_DESK}.`;
  const { letter } = room.waiting[at];
  const ahead = room.waiting.slice(0, at).filter((ticket) => ticket.letter === letter).length;
  const queue = turnQueue(letter).short[language];
  if (language === 'es') return ahead === 0 ? `Sos el próximo en ${queue}.` : ahead === 1 ? `Hay 1 persona antes que vos en ${queue}.` : `Hay ${ahead} personas antes que vos en ${queue}.`;
  return ahead === 0 ? `You are next in ${queue}.` : ahead === 1 ? `There is 1 person ahead of you in ${queue}.` : `There are ${ahead} people ahead of you in ${queue}.`;
}

/** "Turnero next": the line under the desk's buttons, and whether the call button is on. */
export function turnNext(room: TurnRoom, language: 'es' | 'en') {
  const found = turnFirst(room);
  if (!found) {
    const line = room.waiting.length
      ? { es: 'Nadie espera en estas colas. Sumá otra.', en: 'Nobody is waiting in these queues. Add another.' }
      : { es: 'No queda nadie esperando.', en: 'Nobody is left waiting.' };
    return { line: line[language], on: false };
  }
  const minutes = turnWaited(room, found);
  if (!minutes) return { line: language === 'es' ? `Sigue ${found.name}, recién llegado` : `${found.name} is next, just arrived`, on: true };
  return { line: language === 'es' ? `Sigue ${found.name}, esperando hace ${minutes} min` : `${found.name} is next, ${minutes} min waiting`, on: true };
}

/** "Turnero list": seven rows at most, the visitor's among them, and how many are not shown. */
export function turnList(room: TurnRoom) {
  const mine = room.waiting.findIndex((ticket) => ticket.name === room.mine);
  const shown = room.waiting.length <= 7 ? room.waiting : mine >= 7 ? [...room.waiting.slice(0, 6), room.waiting[mine]] : room.waiting.slice(0, 7);
  return {
    rows: shown.map((ticket) => ({ name: ticket.name, letter: ticket.letter, minutes: turnWaited(room, ticket), mine: ticket.name === room.mine, dimmed: !room.takes.has(ticket.letter) })),
    more: room.waiting.length - shown.length
  };
}

/** "Turnero monitor": the last five calls, and what those five waited on average, to the nearest minute. */
export const turnPrevious = (room: TurnRoom) => room.calls.slice(0, 5);
export const turnAverage = (room: TurnRoom) => {
  const five = turnPrevious(room);
  return Math.round(five.reduce((sum, call) => sum + call.waited, 0) / five.length);
};

/** "Turnero paper": "31 dic 2026 20:43:45" / "31 Dec 2026 20:43:45", in 24 hours, at the visitor's local time. */
const TURN_MONTHS = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
export function turnDate(instant: number, zone: string, language: 'es' | 'en') {
  const read: Record<string, string> = {};
  const format = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  for (const { type, value } of format.formatToParts(instant)) read[type] = value;
  return `${Number(read.day)} ${TURN_MONTHS[language][Number(read.month) - 1]} ${read.year} ${read.hour}:${read.minute}:${read.second}`;
}

/** R51: the page's parts, in order, with the address of each (the hero has none). */
export const TURN_PARTS = [{ name: 'hero', address: '' }, { name: 'room', address: '#sala' }, { name: 'printer', address: '#impresora' }, { name: 'settings', address: '#configuracion' }, { name: 'contact', address: '#contacto' }];
/** "Turnero look": the ground, the wine, the red, the paper with its ink, the gold, the two greys of the hero's text and the wine of the ring on the desk. */
export const TURN_COLOURS = ['#120812', '#490e20', '#c8102e', '#f6f1e7', '#1d1418', '#ffb91c', '#cfc0cb', '#7a1030'];
export const TURN_GOLD = '#ffb91c';
export const TURN_TYPEFACE_FILE = 'assets/fonts/overpass.woff2';
/** "Turnero queues in sight": the rows of the six queues share, from top to bottom, the area of their icons and names. */
export const turnRow = (at: number) => {
  const { left, right, top, bottom } = KIOSK_AREAS['icons and names of the six queues'];
  const height = (bottom - top) / TURN_QUEUES.length;
  return { left, right, top: top + at * height, bottom: top + (at + 1) * height };
};
/** §7: the twelve texts that only a later moment of the room shows. */
export const TURN_LATER_TEXTS = {
  es: ['Tu turno es {ticket}', 'Sos el próximo en {queue}.', 'Hay 1 persona antes que vos en {queue}.', 'Hay {ahead} personas antes que vos en {queue}.', 'Te toca: pasá al puesto {desk}.', 'Pasar a la sala ↓',
    'Sigue {ticket}, recién llegado', 'Nadie espera en estas colas. Sumá otra.', 'vos', 'y {count} más', 'No queda nadie esperando.', 'Turno {ticket}, puesto {desk}.'],
  en: ['Your ticket is {ticket}', 'You are next in {queue}.', 'There is 1 person ahead of you in {queue}.', 'There are {ahead} people ahead of you in {queue}.', "It's your turn: go to desk {desk}.", 'Go to the waiting room ↓',
    '{ticket} is next, just arrived', 'Nobody is waiting in these queues. Add another.', 'you', 'and {count} more', 'Nobody is left waiting.', 'Ticket {ticket}, desk {desk}.']
};
/** §7: the other texts with a gap to fill, each with the value of the arrival; the kiosk's names are one for each queue. */
export function turnFilled(wanted: string, language: 'es' | 'en'): string[] {
  const arrival = turnArrival();
  const next = turnNext(arrival, language).line;
  const own = language === 'es'
    ? { 'Sacar turno: {queue}': TURN_QUEUES.map((queue) => `Sacar turno: ${queue.full.es}`), 'Puesto {desk}': [`Puesto ${TURN_DESK}`], 'Sigue {ticket}, esperando hace {minutes} min': [next] }
    : { 'Take a ticket: {queue}': TURN_QUEUES.map((queue) => `Take a ticket: ${queue.full.en}`), 'Desk {desk}': [`Desk ${TURN_DESK}`], '{ticket} is next, {minutes} min waiting': [next] };
  if (wanted === '{minutes} min') return turnList(arrival).rows.map((row) => `${row.minutes} min`);
  // The lead of the printer's way names the arrival's ticket, and ends with a colon.
  if (wanted.includes('{ticket}') && wanted.endsWith(':')) return [wanted.replace('{ticket}', arrival.printed.name)];
  return (own as Record<string, string[]>)[wanted] ?? [wanted];
}

