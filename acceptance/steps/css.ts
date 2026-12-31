// A small CSS evaluator for the rules of src/ui/styles.css that apply to an element under a media
// condition (screen size, reduced motion, print). jsdom ignores @media blocks, and the screen-size,
// motion and print rules of the spec live in them, so the stylesheet is read here: rules are matched
// with Element.matches and the cascade is resolved by importance, specificity and source order.

export interface Media {
  type: 'screen' | 'print';
  width: number;
  height: number;
  reducedMotion: boolean;
}

interface Declaration { value: string; important: boolean }
interface Rule { selectors: string[]; declarations: Map<string, Declaration>; conditions: string[]; order: number }

const stripComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, '');

// Index of the brace that closes the block opened at `open`.
function closingBrace(text: string, open: number) {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}' && (depth -= 1) === 0) return i;
  }
  throw new Error('Unbalanced braces in the stylesheet');
}

// Splits at `separator`, ignoring separators inside parentheses, brackets and quotes.
function splitTop(text: string, separator: string) {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quote) { if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '[') depth += 1;
    else if (char === ')' || char === ']') depth -= 1;
    else if (char === separator && depth === 0) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

const TIMING = /^(infinite|alternate(-reverse)?|reverse|normal|forwards|backwards|both|paused|running|linear|ease(-in)?(-out)?|step-(start|end)|steps\(.*\)|cubic-bezier\(.*\)|-?[\d.]+m?s|-?[\d.]+)$/;

// The names a transition or animation shorthand lists: the first token of each item that is not a time or a keyword.
const shorthandNames = (value: string) => splitTop(value, ',')
  .map((item) => splitTop(item.replace(/\s+/g, ' '), ' ').find((token) => !TIMING.test(token)) ?? 'none').join(', ');

function parseDeclarations(body: string) {
  const declarations = new Map<string, Declaration>();
  for (const entry of splitTop(body, ';')) {
    const colon = entry.indexOf(':');
    if (colon < 0) continue;
    const name = entry.slice(0, colon).trim().toLowerCase();
    let value = entry.slice(colon + 1).trim();
    const important = /!important\s*$/.test(value);
    if (important) value = value.replace(/\s*!important\s*$/, '');
    declarations.set(name, { value, important });
    // A shorthand sets its longhands: the cascade below asks for animation-name and transition-property.
    if (name === 'animation') declarations.set('animation-name', { value: shorthandNames(value), important });
    if (name === 'transition') declarations.set('transition-property', { value: shorthandNames(value), important });
    // The font shorthand sets the size, a length or a function, and the family, which comes after it and its line height.
    if (name === 'font') {
      const [, size, family] = /(?:^|\s)((?:clamp|min|max|calc)\((?:[^()]|\([^()]*\))*\)|-?\d*\.?\d+(?:px|rem|em|vw|svh|vh))(?:\s*\/\s*\S+)?(?:\s+(.+))?$/.exec(value) ?? [];
      if (size) declarations.set('font-size', { value: size, important });
      if (family) declarations.set('font-family', { value: family, important });
    }
  }
  return declarations;
}

export function parseStylesheet(source: string): Rule[] {
  const rules: Rule[] = [];
  const walk = (text: string, conditions: string[]) => {
    let at = 0;
    while (at < text.length) {
      const open = text.indexOf('{', at);
      const semicolon = text.indexOf(';', at);
      if (open < 0) break;
      // A statement without a block (@charset, @import) ends at its semicolon.
      if (semicolon >= 0 && semicolon < open && text.slice(at, semicolon).trim().startsWith('@')) { at = semicolon + 1; continue; }
      const close = closingBrace(text, open);
      const prelude = text.slice(at, open).trim();
      const body = text.slice(open + 1, close);
      if (prelude.startsWith('@media')) walk(body, [...conditions, prelude.slice('@media'.length).trim()]);
      else if (!prelude.startsWith('@')) {
        rules.push({ selectors: splitTop(prelude, ','), declarations: parseDeclarations(body), conditions, order: rules.length });
      }
      at = close + 1;
    }
  };
  walk(stripComments(source), []);
  return rules;
}

// ---------- Media queries ----------

const LENGTH = /^(-?\d+(?:\.\d+)?)px$/;

function featureHolds(feature: string, media: Media) {
  const [name, value] = feature.split(':').map((part) => part.trim());
  const px = (text: string) => Number(LENGTH.exec(text)?.[1] ?? Number.NaN);
  switch (name) {
    case 'min-width': return media.width >= px(value);
    case 'max-width': return media.width <= px(value);
    case 'min-height': return media.height >= px(value);
    case 'max-height': return media.height <= px(value);
    case 'prefers-reduced-motion': return value === 'reduce' ? media.reducedMotion : !media.reducedMotion;
    case 'orientation': return value === (media.width >= media.height ? 'landscape' : 'portrait');
    // The scenarios describe the page in its own colours.
    case 'forced-colors': return value === 'none';
    default: throw new Error(`Media feature not supported by the acceptance evaluator: ${name}`);
  }
}

// One query is true when its media type and every feature hold; a list is true when any query is.
export function mediaMatches(query: string, media: Media): boolean {
  return splitTop(query, ',').some((single) => {
    let text = single.trim().replace(/^only\s+/, '');
    const negated = /^not\s+/.test(text);
    text = text.replace(/^not\s+/, '');
    const type = /^(screen|print|all)\b/.exec(text)?.[1];
    if (type) text = text.slice(type.length);
    const features = Array.from(text.matchAll(/\(([^)]+)\)/g)).map((match) => match[1]);
    const holds = (!type || type === 'all' || type === media.type) && features.every((feature) => featureHolds(feature, media));
    return negated ? !holds : holds;
  });
}

// ---------- Selectors ----------

// What the browser would call a pseudo-element rule applies to the element that generates it.
const PSEUDO_ELEMENT = /::?(before|after|first-line|first-letter|marker|placeholder|backdrop)\s*$/;

export function specificity(selector: string): number {
  // :is(), :not() and :has() weigh as their most specific argument, as the browser counts them; :where() weighs nothing.
  const flat = selector.replace(PSEUDO_ELEMENT, '').replace(/:where\([^)]*\)/g, '');
  const text = flat.replace(/:(?:is|not|has)\(([^()]*)\)/g, (_, list: string) =>
    ' ' + list.split(',').map((part) => part.trim()).reduce((best, part) => (specificity(part) > specificity(best) ? part : best), ''));
  const ids = (text.match(/#[\w-]+/g) ?? []).length;
  const classes = (text.match(/\.[\w-]+|\[[^\]]*\]|:(?!is\b|not\b|has\b|where\b)[\w-]+/g) ?? []).length;
  const types = (text.replace(/\[[^\]]*\]|\([^)]*\)/g, '').match(/(^|[\s>+~(])[a-z][\w-]*/gi) ?? []).length;
  return ids * 10000 + classes * 100 + types;
}

/** What the reader does to an element, or to the control that holds it: points at it, or reaches it with the keyboard. */
export type State = 'hover' | 'focus';
const STATES: Record<State, RegExp> = { hover: /:hover\b/g, focus: /:focus(-visible)?(?![\w-])/g };

// jsdom has no pointer: a rule for a state applies as if its element were in it, when the step says so.
function selectorMatches(element: Element, selector: string, state?: State) {
  const plain = selector.replace(PSEUDO_ELEMENT, '');
  try { return element.matches((state ? plain.replace(STATES[state], '') : plain) || '*'); } catch { return false; }
}

/** `true` reads the rules of any pseudo-element; a name, only those of that one. */
export type Pseudo = boolean | 'before' | 'after';
const targets = (selector: string, pseudo: Pseudo) => {
  const drawn = PSEUDO_ELEMENT.exec(selector)?.[1];
  return typeof pseudo === 'string' ? drawn === pseudo : (drawn !== undefined) === pseudo;
};

export interface Stylesheet {
  /** The value the cascade gives a property on an element, or undefined when no rule sets it. */
  value(element: Element, property: string, media: Media, { pseudo, state }?: { pseudo?: Pseudo; state?: State }): string | undefined;
  /** The same, taking the nearest ancestor that sets it for inherited properties. */
  inherited(element: Element, property: string, media: Media): string | undefined;
  /** A value with its var(--name) references replaced by what the element inherits. */
  resolve(element: Element, text: string, media: Media): string;
  /** Runs a reading that changes nothing of the document: each value of an element is worked out once while it lasts. */
  still<T>(read: () => T): T;
}

const known = new Map<string, Stylesheet>();

/** The stylesheet with that text. Every visit of a scenario asks for one of the same few, so each is read only once. */
export function createStylesheet(source: string): Stylesheet {
  const stylesheet = known.get(source) ?? readStylesheet(source);
  known.set(source, stylesheet);
  return stylesheet;
}

function readStylesheet(source: string): Stylesheet {
  const rules = parseStylesheet(source);
  // The rules that hold under a media state and set a property, worked out once per state.
  const applying = new Map<string, Rule[]>();
  const rulesFor = (property: string, media: Media) => {
    const key = `${property}|${JSON.stringify(media)}`;
    if (!applying.has(key)) applying.set(key, rules.filter((rule) => rule.declarations.has(property) && rule.conditions.every((condition) => mediaMatches(condition, media))));
    return applying.get(key)!;
  };
  // What a reading under way has worked out already; nothing is kept from one to the next.
  let known: Map<Element, Map<string, string | undefined>> | undefined;
  const value: Stylesheet['value'] = (element, property, media, { pseudo = false, state } = {}) => {
    if (!known) return cascaded(element, property, media, pseudo, state);
    const key = `${property}|${pseudo}|${state}|${JSON.stringify(media)}`;
    let found = known.get(element);
    if (!found) known.set(element, found = new Map());
    if (!found.has(key)) found.set(key, cascaded(element, property, media, pseudo, state));
    return found.get(key);
  };
  const still: Stylesheet['still'] = (read) => {
    if (known) return read();
    known = new Map();
    try { return read(); } finally { known = undefined; }
  };
  const cascaded = (element: Element, property: string, media: Media, pseudo: Pseudo, state?: State) => {
    let best: { declaration: Declaration; weight: number[] } | undefined;
    for (const rule of rulesFor(property, media)) {
      const declaration = rule.declarations.get(property)!;
      for (const selector of rule.selectors) {
        if (!targets(selector, pseudo) || !selectorMatches(element, selector, state)) continue;
        const weight = [declaration.important ? 1 : 0, specificity(selector), rule.order];
        if (!best || weight[0] > best.weight[0] || (weight[0] === best.weight[0] && (weight[1] > best.weight[1] || (weight[1] === best.weight[1] && weight[2] > best.weight[2])))) {
          best = { declaration, weight };
        }
      }
    }
    // The element's own style attribute wins over every rule that is not important; no layer of it has one.
    const inline = typeof pseudo === 'string' ? undefined : (element as HTMLElement).style?.getPropertyValue(property);
    if (inline && !(best && best.weight[0] === 1)) return inline;
    return best?.declaration.value;
  };
  const inherited: Stylesheet['inherited'] = (element, property, media) => {
    for (let node: Element | null = element; node; node = node.parentElement) {
      const found = value(node, property, media);
      if (found !== undefined && found !== 'inherit') return found;
    }
    return undefined;
  };
  const resolve: Stylesheet['resolve'] = (element, text, media) => {
    let result = text;
    for (let pass = 0; pass < 5 && result.includes('var('); pass += 1) {
      result = result.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (_, name, fallback) => inherited(element, name, media) ?? fallback ?? '');
    }
    return result;
  };
  return { value, inherited, resolve, still };
}
