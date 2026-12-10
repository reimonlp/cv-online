import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PANELS, PRINT_ALIASES, PROFILE, UI, panel, panelStrings, technologies } from '../../src/core/panels.mjs';
import { BUILD, DELIVERY, IMAGES, PUBLIC_LINKS, hasForbiddenText, hasPhoneNumber } from '../../src/core/rules.mjs';
import { animates, inAccessibilityTree, isHidden, isShown, logo, piece, pieceInAccessibilityTree, reachableByTab, shownElement, transitions, ITEMS, LOGO_ID, PHONE_DROPS, SHORT_PHONE_DROPS } from './pieces';
import { coloursIn, firstColumn, hexOf, lengthOf, lightFamily, over, ratio, rgbaOf, shadowBlur, splitList, splitSpaces, type Rgba } from '../oracle';
import { SIZES, createWorld, type PortfolioWorld } from './world';

export { createWorld, type PortfolioWorld as World } from './world';

interface StepDefinition {
  pattern: RegExp;
  run: (world: PortfolioWorld, ...values: string[]) => void;
}

type Language = 'es' | 'en';

const fail = (message: string): never => { throw new Error(message); };
const styles = () => readFileSync('src/ui/styles.css', 'utf8');
const root = (w: PortfolioWorld) => w.document.documentElement;
const app = (w: PortfolioWorld) => w.document.querySelector('#app') as HTMLElement;
const query = <T extends Element = HTMLElement>(w: PortfolioWorld, selector: string) =>
  (w.document.querySelector(selector) as T | null) ?? fail(`Missing ${selector}`);
const languageCode = (name: string): Language => {
  if (name !== 'Spanish' && name !== 'English') fail(`Unknown language "${name}"`);
  return name === 'Spanish' ? 'es' : 'en';
};
const click = (w: PortfolioWorld, role: string) => query(w, `[data-role="${role}"]`).click();
// The app screenshots the viewer enlarges (R17): Tareas Hogar, Germinator, the intro course grid and the Student Union class frames.
const APP_SCREENSHOTS = [
  ...panel('turnero').shots.map((shot) => ['turnero', shot.src]),
  ...panel('neurohogar').shots.map((shot) => ['neurohogar', shot.src]),
  ...panel('proyectos').shots.map((shot) => ['proyectos', shot.src]),
  ...panel('cinema').shots.map((shot) => ['cinema', shot.src]),
  ['cinema', panel('cinema').app.src],
  ['curso-inicial', panel('curso-inicial').shots[0].src],
  ...panel('pizzas').shots.map((shot) => ['pizzas', shot.src]),
  ['pizzas', panel('pizzas').app.src],
  ...panel('leadership').lessons.flatMap((course: { shots: { src: string }[] }) => course.shots.map((shot) => ['leadership', shot.src]))
] as const;
const sectionIds = (w: PortfolioWorld) => Array.from(w.document.querySelectorAll('main > section')).map((node) => node.id);

// Everything a visitor reads or hears: text, image descriptions, labels and the page title.
function corpus(w: PortfolioWorld) {
  const attributes = Array.from(app(w).querySelectorAll('[alt], [aria-label], [title]'))
    .flatMap((node) => ['alt', 'aria-label', 'title'].map((name) => node.getAttribute(name) ?? ''));
  return [w.document.title, app(w).textContent ?? '', ...attributes].join('\n');
}

// A CSS rule body, found by its exact selector at the start of a line.
function rule(css: string, selector: string) {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) fail(`Missing CSS rule ${selector}`);
  return css.slice(start, css.indexOf('}', start));
}

const printBlock = () => {
  const css = styles();
  const start = css.indexOf('@media print {');
  if (start < 0) fail('No print stylesheet');
  return css.slice(start);
};

function contrast(foreground: string, background: string) {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [luminance(foreground), luminance(background)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const masseurLine = () => {
  const items = Array.from(new JSDOM(readFileSync(DELIVERY.cvHtml, 'utf8')).window.document.querySelectorAll('li'));
  return items.find((item) => item.textContent?.includes('Masajista profesional')) ?? fail('cv.html has no masseur line');
};
// A font property as the cascade gives it to an element: its own declaration or the `font` shorthand of the nearest ancestor that sets either.
function fontFace(w: PortfolioWorld, element: Element, property: 'font-style' | 'font-weight') {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const longhand = w.sheet.value(node, property, w.media);
    if (longhand !== undefined && longhand !== 'inherit') return words(w.sheet.resolve(node, longhand, w.media)).toLowerCase();
    const shorthand = w.sheet.value(node, 'font', w.media);
    if (shorthand === undefined || shorthand === 'inherit') continue;
    // Style and weight come before the size, which is the first token with a unit or a function.
    const before = words(w.sheet.resolve(node, shorthand, w.media)).toLowerCase().split(' ').filter(Boolean);
    const upToSize = before.slice(0, Math.max(0, before.findIndex((token) => /^\d.*[a-z%]|\(/.test(token))));
    if (property === 'font-style') return upToSize.find((token) => ['italic', 'oblique'].includes(token)) ?? 'normal';
    const weight = upToSize.find((token) => /^([1-9]00|bold|bolder|lighter)$/.test(token));
    return weight === 'bold' ? '700' : weight ?? '400';
  }
  return property === 'font-style' ? 'normal' : '400';
}
// The Pyzza! receipt: its figure, and its rows as the label and value pairs a reader gets (a description list, or a table with row headers).
const receipt = (w: PortfolioWorld) => query(w, '#pizzas .ticket');
const receiptRows = (w: PortfolioWorld) => {
  const ticket = receipt(w);
  const cells = ticket.querySelector('dl')
    ? Array.from(ticket.querySelectorAll('dt, dd')).reduce<Element[][]>((pairs, node) => {
      if (node.tagName === 'DT') pairs.push([node]); else (pairs.at(-1) ?? fail('A value comes before its label')).push(node);
      return pairs;
    }, [])
    : Array.from(ticket.querySelectorAll('tr')).map((row) => Array.from(row.querySelectorAll('th, td')));
  return cells.map(([label, value, ...extra]) => {
    if (!label || !value || extra.length) fail('A receipt row is not a label and a value');
    return { label: words(label.textContent ?? ''), value: words(value.textContent ?? ''), nodes: [label, value] };
  });
};
// The entries of cv.html the features name, each the card titled by its heading (a project card or a mini card).
const CV_ENTRIES: Record<string, (title: string) => boolean> = {
  'pizza venture': (title) => title === 'Emprendimiento propio de pizzas veganas',
  presidency: (title) => title === 'Presidente — Centro de Estudiantes',
  // The FAU entry is the card whose title names the CEFAU; the others open with their project's name.
  FAU: (title) => title.includes('(CEFAU)'),
  'Mate, Tinta y Disparate': (title) => title.startsWith('Mate, Tinta y Disparate'),
  'bdd-pipeline': (title) => title.startsWith('bdd-pipeline')
};
const TITLES = '.entry-title, .mini-title > span:first-child';
const cvDocument = () => new JSDOM(readFileSync(DELIVERY.cvHtml, 'utf8')).window.document;
const cvEntry = (name: string) => {
  const matches = CV_ENTRIES[name] ?? fail(`Unknown cv.html entry "${name}"`);
  const title = Array.from(cvDocument().querySelectorAll(TITLES)).find((node) => matches(node.textContent?.trim() ?? ''));
  return title?.closest('.card, .mini-card') ?? fail(`cv.html has no ${name} entry`);
};
const cvEntryText = (name: string) => words(cvEntry(name).textContent ?? '');
const contactPanel = (w: PortfolioWorld) => query(w, '#contacto');

// The panel names of the features, mapped once to the published panel addresses (S6, S15).
const PANEL_IDS: Record<string, string> = {
  hero: 'hero', 'bdd-pipeline': 'bdd-pipeline', 'Tareas Hogar': 'neurohogar', 'Mate, Tinta y Disparate': 'disparate', Germinator: 'proyectos',
  'archnas and fan controller': 'ventiladores', 'Turnero del CED': 'turnero', reiBOT: 'reibot', 'Cinema CEFI': 'cinema', 'Curso Inicial 2022': 'curso-inicial',
  'Centro de Estudiantes': 'leadership', 'FAU technical support': 'fau', 'Restobar Friends': 'friends', 'vegan pizza venture': 'pizzas',
  skills: 'conocimientos', education: 'formacion', contact: 'contacto'
};
const panelId = (name: string) => PANEL_IDS[name] ?? fail(`Unknown panel "${name}"`);
const panelNode = (w: PortfolioWorld, name: string) => query(w, `#${panelId(name)}`);
const PANEL_ORDER = Object.values(PANEL_IDS);
// What a visitor reads of an element: its text without what is hidden from assistive technology.
const readText = (node: Element) => Array.from(node.childNodes)
  .filter((child) => !(child.nodeType === 1 && (child as Element).getAttribute('aria-hidden') === 'true'))
  .map((child) => child.textContent ?? '').join('').replace(/\s+/g, ' ').trim();
// What a chat message says: its texts, not the interface label the quoted ones carry ("You").
const said = (message: Element) => Array.from(message.querySelectorAll('.text')).map((item) => words(item.textContent ?? '')).join(' | ');
const words = (text: string) => text.replace(/\s+/g, ' ').trim();

// The classes taught: a heading per course (its title a link, then its meta), the frames in a row under it.
const courseHeadings = (w: PortfolioWorld) => Array.from(panelNode(w, 'Centro de Estudiantes').querySelectorAll('h3'));
const courseHeading = (w: PortfolioWorld, position: string) => courseHeadings(w)[Number(position) - 1] ?? fail(`No course heading ${position}`);
const classFrames = (w: PortfolioWorld) => Array.from(panelNode(w, 'Centro de Estudiantes').querySelectorAll<HTMLElement>('[data-role="zoom"]'));
const classFrame = (w: PortfolioWorld, position: string) => classFrames(w)[Number(position) - 1] ?? fail(`No class frame ${position}`);

// ---------- Browser behaviour the steps drive ----------

const events = (w: PortfolioWorld) => w.dom.window as unknown as Window & typeof globalThis;
// Follows a link as a browser does: the click, then the jump to the panel its address names.
function follow(w: PortfolioWorld, link: HTMLAnchorElement) {
  const { MouseEvent } = events(w);
  const proceed = link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const hash = new URL(link.href, 'https://reimon.dev/').hash;
  if (proceed && hash && w.document.getElementById(hash.slice(1))) w.scrollTo(hash.slice(1));
}
const press = (w: PortfolioWorld, key: string) => {
  const { KeyboardEvent, Event } = events(w);
  const target = w.document.activeElement ?? w.document.body;
  const proceed = target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  // A modal dialog closes on Escape by itself, unless the page cancels the request.
  const dialog = w.document.querySelector('dialog[open]') as HTMLDialogElement | null;
  if (key === 'Escape' && proceed && dialog && dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
};
const clock = new WeakMap<PortfolioWorld, number>();
// One tap of a finger or click of a mouse at a point; the page's own timers run once it is over.
function tap(w: PortfolioWorld, target: Element, x: number, y: number, after = 1000) {
  const { PointerEvent } = events(w);
  const at = (clock.get(w) ?? 1000) + after;
  clock.set(w, at);
  const send = (type: string, stamp: number) => {
    const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: y });
    Object.defineProperty(event, 'timeStamp', { value: stamp });
    target.dispatchEvent(event);
  };
  const before = new Set(w.timers.queue.map((timer) => timer.id));
  w.withTimers(() => { send('pointerdown', at); send('pointerup', at + 20); });
  // Only what the tap scheduled: the case player keeps its own timers.
  for (const timer of w.timers.queue.filter((item) => !before.has(item.id))) {
    w.timers.queue = w.timers.queue.filter((item) => item !== timer);
    timer.run();
  }
}

// ---------- The viewer ----------

const viewerDialog = (w: PortfolioWorld) => query<HTMLDialogElement>(w, '[data-role="viewer"]');
const viewerImage = (w: PortfolioWorld) => query<HTMLImageElement>(w, '.viewer-image');
const viewerZoom = (w: PortfolioWorld) => Number(/scale\(([\d.]+)\)/.exec(viewerImage(w).style.transform)?.[1] ?? 1);
const screenshotButton = (w: PortfolioWorld, description: string) => {
  const found = Array.from(w.document.querySelectorAll<HTMLButtonElement>('[data-role="zoom"]'))
    .filter((button) => button.querySelector('img')?.getAttribute('alt') === description);
  // A screenshot the page draws twice (the Pyzza! costing capture: browser window and fourth thumbnail) is the copy the visitor sees.
  const seen = found.length > 1 ? found.filter((button) => shownElement(w.sheet, button, w.media)) : found;
  if (seen.length !== 1) fail(`${seen.length} screenshot buttons describe "${description}"`);
  return seen[0];
};
// The viewer opens the widest file of a screenshot: the one its srcset lists with the largest width.
const widestFile = (img: Element) => {
  const files = (img.getAttribute('srcset') ?? '').split(',').map((part) => part.trim().split(/\s+/)).filter((part) => part[0])
    .map(([file, width]) => ({ file, width: Number(width?.replace('w', '')) }));
  return files.length ? files.sort((a, b) => b.width - a.width)[0].file : img.getAttribute('src');
};

// The file of a screenshot's thumbnail (the one its page image picks) or of its largest file (the widest of its srcset).
const fileOfShot = (w: PortfolioWorld, which: string, description: string) => {
  if (which !== 'thumbnail' && which !== 'largest file') fail(`Unknown file "${which}": expected "thumbnail" or "largest file"`);
  const img = screenshotButton(w, description).querySelector('img')!;
  const file = which === 'thumbnail' ? w.network.fileOf(img) : new URL(widestFile(img)!, w.document.baseURI).href;
  return file ?? fail(`No ${which} for "${description}"`);
};
// What a visitor sees in the viewer: the file painted in its image while the dialog is open, else nothing.
const paintedInViewer = (w: PortfolioWorld) => {
  const picture = w.document.querySelector('.viewer-image');
  if (!picture?.isConnected || !viewerDialog(w).hasAttribute('open') || !shownElement(w.sheet, picture, w.media)) return null;
  return w.network.painted(picture);
};
const viewerLook = (w: PortfolioWorld) => {
  const picture = viewerImage(w);
  return { transform: picture.style.transform, width: picture.getAttribute('width') ?? picture.style.width, height: picture.getAttribute('height') ?? picture.style.height };
};
const beforeArrival = new WeakMap<PortfolioWorld, { transform: string }>();

// ---------- The bdd-pipeline case ----------

interface Snapshot { states: Record<string, string>; narration: string }
const logs = new WeakMap<PortfolioWorld, Snapshot[]>();
const caseRows = (w: PortfolioWorld) => Array.from(w.document.querySelectorAll<HTMLElement>('#bdd-pipeline .loop [data-row]'));
const snapshot = (w: PortfolioWorld): Snapshot => ({
  states: Object.fromEntries(caseRows(w).map((row) => [row.dataset.row!, row.dataset.state ?? ''])),
  narration: words(w.document.querySelector('#bdd-pipeline .narration')?.textContent ?? '')
});
const record = (w: PortfolioWorld) => logs.set(w, [...(logs.get(w) ?? []), snapshot(w)]);
const finished = (w: PortfolioWorld) => caseRows(w).every((row) => row.dataset.state === 'pass');
const CASE_ROW_NAMES: Record<string, string> = { 'my approval of the scenarios': 'approval', 'final review and merge': 'done' };
const SHARES: Record<string, number> = { half: 0.5, 'a tenth': 0.1 };
const MOST_STEPS = 500;
// A role's id is followed by a colon in the text for screen readers and by nothing in the narration.
const unmark = (text: string) => text.replace(/^([a-z-]+): /, '$1 ');
function playToEnd(w: PortfolioWorld) {
  for (let count = 0; !finished(w); count += 1) {
    if (count > MOST_STEPS) fail('The case never finished');
    if (!w.runTimer()) fail('The case stopped before it finished');
    record(w);
  }
}

// ---------- Colours ----------

const luminanceOf = (colour: string) => {
  const hex = /^#([0-9a-f]{3,8})$/i.exec(colour)?.[1];
  const rgb = /^rgba?\(([^)]+)\)/.exec(colour)?.[1].split(/[\s,\/]+/).map(Number);
  const channels = hex
    ? (hex.length <= 4 ? [...hex].map((digit) => parseInt(digit + digit, 16)) : [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)))
    : rgb ?? [0, 0, 0];
  const [r, g, b] = channels.slice(0, 3).map((value) => value / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// A panel's paint: the mean lightness of the colours its background names (a base colour or a gradient).
function paintOf(w: PortfolioWorld, node: Element): number | undefined {
  const declared = w.sheet.value(node, 'background', w.media) ?? w.sheet.value(node, 'background-color', w.media);
  if (!declared) return undefined;
  const colours = w.sheet.resolve(node, declared, w.media).match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
  const solid = colours.filter((colour) => !/rgba\(.*,\s*0?\.\d+\)/.test(colour) && !/^#[0-9a-f]{8}$/i.test(colour));
  const used = solid.length ? solid : colours;
  return used.length ? used.reduce((sum, colour) => sum + luminanceOf(colour), 0) / used.length : undefined;
}
const CHAPTERS: Record<string, string> = { Software: 'software', Hardware: 'hardware', UNLP: 'unlp', 'Gastronomía': 'food' };


// ---------- Panel labels, chapters and logos ----------

const pageLanguage = (w: PortfolioWorld): Language => (root(w).lang === 'en' ? 'en' : 'es');
// A label is the line a panel opens with ("Capítulo · Dónde · Años"); the hero and the skills, education and contact panels carry none.
const panelLabels = (w: PortfolioWorld, id: string) => Array.from(query(w, `#${id}`).querySelectorAll('.kicker, .eyebrow'));
const labelParts = (item: Element) => words(item.textContent ?? '').split(' · ');
// The project panels of R31 and the chapter each belongs to.
const CHAPTER_OF: Record<string, string> = {
  'bdd-pipeline': 'software', neurohogar: 'software', disparate: 'software', proyectos: 'hardware', ventiladores: 'hardware',
  turnero: 'unlp', reibot: 'unlp', cinema: 'unlp', 'curso-inicial': 'unlp', leadership: 'unlp', fau: 'unlp', friends: 'food', pizzas: 'food'
};
const CHAPTER_NAMES: Record<string, Record<Language, string>> = {
  software: { es: 'Software', en: 'Software' }, hardware: { es: 'Hardware', en: 'Hardware' }, unlp: { es: 'UNLP', en: 'UNLP' }, food: { es: 'Gastronomía', en: 'Food' }
};
const projectLabels = (w: PortfolioWorld) => Object.keys(CHAPTER_OF).flatMap((id) => {
  const found = panelLabels(w, id);
  if (!found.length) fail(`The ${id} panel has no label`);
  return found.map((item) => ({ id, item }));
});
const chapterColour = (w: PortfolioWorld, mark: Element) => {
  const colour = words(w.sheet.resolve(mark, w.sheet.inherited(mark, 'color', w.media) ?? '', w.media)).toLowerCase();
  return colour || fail('A chapter label has no colour');
};
const barColour = (w: PortfolioWorld) => (query(w, '[data-role="progress"]')).style.getPropertyValue('--bar');
// What a visitor reads or hears in a node: its text and the text of its images and labelled parts, with or without its label.
const corpusOf = (node: Element, withoutLabel = false) => {
  const copy = node.cloneNode(true) as Element;
  if (withoutLabel) for (const item of Array.from(copy.querySelectorAll('.kicker, .eyebrow'))) item.remove();
  const attributes = Array.from(copy.querySelectorAll('[alt], [aria-label], [title]')).flatMap((item) => ['alt', 'aria-label', 'title'].map((name) => item.getAttribute(name) ?? ''));
  return [copy.textContent ?? '', ...attributes].join('\n');
};
const skillTools = (w: PortfolioWorld) => {
  const tools = Array.from(w.document.querySelectorAll('#conocimientos .sk-rows dd > *'));
  return tools.length ? tools : fail('The skills panel lists no tools');
};
const LIGHT_PLATE = 'assets/site/bdd-logo-light.svg';
const DARK_PLATE = 'assets/site/bdd-logo.svg';
const allLogos = (w: PortfolioWorld) => {
  const found = Array.from(w.document.querySelectorAll('.bdd-mark, img[src*="bdd-logo"]'));
  return found.length ? found : fail('The page has no bdd-pipeline logo');
};
// The plate files a logo shows right now: the images of it that the stylesheet leaves on the picture.
const platesShown = (w: PortfolioWorld, mark: Element) => Array.from(mark.querySelectorAll('img'))
  .filter((img) => shownElement(w.sheet, img, w.media)).map((img) => (img.getAttribute('src') ?? '').replace(/^\.\//, ''));
// A logo is shown at a width declared in px, with a declared height in px; never under 16px.
function logoSize(w: PortfolioWorld, mark: Element, width: number) {
  if (!shownElement(w.sheet, mark, w.media) || !platesShown(w, mark).length) fail('A logo is not shown');
  const px = (node: Element, property: string) => {
    const value = w.sheet.resolve(node, w.sheet.value(node, property, w.media) ?? '', w.media).trim();
    return /^\d+(\.\d+)?px$/.test(value) ? parseFloat(value) : undefined;
  };
  const holder = [mark, ...Array.from(mark.querySelectorAll('img'))].find((node) => px(node, 'width') !== undefined) ?? fail(`A logo declares no width in px (${mark.className})`);
  const [declared, height] = [px(holder, 'width')!, px(mark, 'height') ?? px(holder, 'height')];
  if (declared !== width) fail(`A logo is ${declared}px wide, not ${width}px`);
  if (height === undefined || height < 16 || declared < 16) fail(`A logo declares a height of ${height}px (the width is ${declared}px)`);
}

// ---------- What the stylesheet declares for the hero seal and the bdd-pipeline panel (R40, D37-D41) ----------

// A property as the cascade declares it on an element, its variables resolved.
const declared = (w: PortfolioWorld, node: Element, property: string) => {
  const value = w.sheet.value(node, property, w.media);
  return value === undefined ? undefined : words(w.sheet.resolve(node, value, w.media));
};
const lengthDeclared = (w: PortfolioWorld, node: Element, property: string) => {
  const value = declared(w, node, property);
  return value === undefined ? undefined : lengthOf(value, w.media);
};
// The four sides (top, right, bottom, left) of padding or margin: the longhands over the shorthand, 0 where nothing is declared.
function sidesOf(w: PortfolioWorld, node: Element, property: 'padding' | 'margin'): [number, number, number, number] {
  const short = splitSpaces(declared(w, node, property) ?? '0');
  const [a, b = a, c = a, d = b] = short;
  const expanded = short.length === 3 ? [short[0], short[1], short[2], short[1]] : [a, b, c, d];
  return ['top', 'right', 'bottom', 'left'].map((side, index) => {
    const text = declared(w, node, `${property}-${side}`) ?? expanded[index];
    return text === 'auto' ? 0 : lengthOf(text, w.media) ?? fail(`${property}-${side} of ${node.className || node.tagName} is "${text}", which the stylesheet reading cannot decide`);
  }) as [number, number, number, number];
}

// The seal sits clear of every text and button of the hero when the geometry the stylesheet declares proves it
// (jsdom lays nothing out; QA Flow 29 measures the real pixels). Either (a) the seal lies inside the strip at the
// bottom of the hero that no text reaches: the bottom padding, plus the portrait when it closes a single column;
// or (b) in the two-column hero the seal lies right of the copy column, which holds every text and button.
function sealIsClear(w: PortfolioWorld) {
  const hero = query(w, '#hero');
  const seal = logo(w.document, 'built-with mark of the hero panel');
  let anchor: Element | undefined;
  for (let node: Element | null = seal; node && node !== hero; node = node.parentElement) {
    if (['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '') && declared(w, node, 'right') !== undefined && declared(w, node, 'bottom') !== undefined) { anchor = node; break; }
  }
  if (!anchor) fail('The seal is not positioned with right and bottom inside the hero');
  if (!['relative', 'absolute'].includes(declared(w, hero, 'position') ?? '')) fail('The hero is not the seal\'s containing block');
  const [right, bottom] = ['right', 'bottom'].map((side) => lengthDeclared(w, anchor!, side));
  const width = lengthDeclared(w, seal, 'width') ?? lengthDeclared(w, anchor!, 'width');
  const height = lengthDeclared(w, seal, 'height') ?? lengthDeclared(w, anchor!, 'height');
  if (right === undefined || bottom === undefined || width === undefined || height === undefined) fail(`The seal's right, bottom, width and height are not all declared in lengths (${right}, ${bottom}, ${width}, ${height})`);
  const texts = Array.from(hero.children).filter((child) => child !== anchor && !child.contains(seal) && child.tagName !== 'IMG' && (words(child.textContent ?? '') || child.querySelector('a, button')));
  if (!texts.length) fail('The hero has no text');
  const [, padRight, padBottom, padLeft] = sidesOf(w, hero, 'padding');
  const here = `${w.media.width}x${w.media.height}`;

  // (a) the strip at the bottom of the hero.
  let strip = padBottom;
  const portrait = hero.querySelector('.portrait');
  const display = declared(w, hero, 'display') ?? '';
  if (portrait && shownElement(w.sheet, portrait, w.media) && /flex$/.test(display) && declared(w, hero, 'flex-direction') === 'column'
    && !['absolute', 'fixed'].includes(declared(w, portrait, 'position') ?? '') && [portrait, ...texts].every((node) => declared(w, node, 'order') === undefined)
    && texts.every((node) => node.compareDocumentPosition(portrait) & 4)) {
    const portraitHeight = lengthDeclared(w, portrait, 'height');
    if (portraitHeight !== undefined) strip += portraitHeight + sidesOf(w, portrait, 'margin')[2];
  }
  if (bottom + height <= strip) return;

  // (b) the copy column of the two-column hero.
  if (display === 'grid') {
    const gap = lengthDeclared(w, hero, 'column-gap') ?? lengthDeclared(w, hero, 'gap') ?? 0;
    const column = firstColumn(declared(w, hero, 'grid-template-columns') ?? '', w.media.width - padLeft - padRight, gap, w.media);
    const inFirst = texts.every((node) => /^(1|1 \/ 2|1 \/ span 1|span 1)$/.test(declared(w, node, 'grid-column') ?? ''));
    if (column !== undefined && inFirst && w.media.width - right - width >= padLeft + column) return;
    fail(`At ${here} the seal (${width}px, ${right}px from the right, ${bottom}px from the bottom) is not proved clear: it is ${bottom + height}px tall from the bottom against ${strip}px of strip, and its left edge is at ${w.media.width - right - width}px against a copy column ending at ${column === undefined ? 'an unknown width' : padLeft + column}px${inFirst ? '' : ' (a text is not in the first column)'}`);
  }
  fail(`At ${here} the seal reaches ${bottom + height}px up from the bottom of the hero, and only ${strip}px at the bottom hold no text`);
}

// Runs a check in the dark and in the light theme, restoring the page's own theme after.
function inBothThemes(w: PortfolioWorld, check: (theme: string) => void) {
  const before = root(w).dataset.theme;
  try {
    for (const theme of ['dark', 'light']) {
      root(w).dataset.theme = theme;
      try { check(theme); } catch (error) { throw new Error(`${theme} theme: ${(error as Error).message}`); }
    }
  } finally {
    if (before === undefined) delete root(w).dataset.theme; else root(w).dataset.theme = before;
  }
}
const colourOf = (text: string | undefined, what: string): Rgba => (text ? rgbaOf(text.trim()) : undefined) ?? fail(`${what} is "${text}", not a colour the reading decides`);
const textColourOf = (w: PortfolioWorld, node: Element, pseudo = false) => {
  const own = pseudo ? w.sheet.value(node, 'color', w.media, { pseudo: true }) : undefined;
  const found = own ?? w.sheet.inherited(node, 'color', w.media);
  return colourOf(found === undefined ? undefined : w.sheet.resolve(node, found, w.media), `The colour of ${node.className || node.tagName}`);
};
// The opaque colours that can lie right behind a node's text: the nearest declared background (every stop of a gradient)
// with the translucent layers above it painted over it.
function backdropsOf(w: PortfolioWorld, node: Element): Rgba[] {
  const layers: Rgba[][] = [];
  for (let at: Element | null = node; at; at = at.parentElement) {
    const text = ['background-color', 'background'].map((property) => declared(w, at!, property)).filter(Boolean).join(' ').replace(/url\([^)]*\)/g, '');
    const colours = coloursIn(text).filter((colour) => colour[3] > 0);
    if (!colours.length) continue;
    layers.push(colours);
    if (colours.some((colour) => colour[3] === 1)) break;
  }
  const ground = layers.at(-1);
  if (!ground || !ground.some((colour) => colour[3] === 1)) return fail(`Nothing opaque is declared behind ${node.className || node.tagName}`);
  const solid = ground.filter((colour) => colour[3] === 1);
  let candidates = [...solid, ...ground.filter((colour) => colour[3] < 1).flatMap((top) => solid.map((under) => over(top, under)))];
  for (const layer of layers.slice(0, -1).reverse()) candidates = [...candidates, ...layer.flatMap((top) => candidates.map((under) => over(top, under)))];
  return candidates;
}
const contrastOf = (w: PortfolioWorld, node: Element, colour: Rgba) =>
  Math.min(...backdropsOf(w, node).map((behind) => ratio(over(colour, behind), behind)));
const hexes = (colours: Rgba[]) => colours.filter((colour) => colour[3] === 1).map(hexOf);
// The colour of a plate drawn as a background: the solid colour under the layers.
function plateOf(w: PortfolioWorld, node: Element) {
  const own = declared(w, node, 'background-color');
  const layersText = declared(w, node, 'background');
  const base = own ?? (layersText === undefined ? undefined : splitList(layersText).at(-1));
  return hexes(coloursIn(base ?? '')).at(-1) ?? fail(`${node.className || node.tagName} declares no plate colour`);
}

// The bdd-pipeline case: the role row a step has stopped at ("that gate").
const gates = new WeakMap<PortfolioWorld, HTMLElement>();
const GATE_STATES: Record<string, string> = {
  working: 'working', failed: 'fail', 'asking me': 'ask', 'handed to a stronger model': 'escalate', passed: 'pass', 'waiting to run': 'pending'
};
const thatGate = (w: PortfolioWorld) => gates.get(w) ?? fail('No gate was chosen');
const gateLight = (w: PortfolioWorld) => {
  const gate = thatGate(w).querySelector('.gate') ?? fail('The role row has no gate');
  const value = w.sheet.inherited(gate, '--s', w.media);
  return { gate, colour: colourOf(value === undefined ? undefined : w.sheet.resolve(gate, value, w.media), 'The gate light') };
};
const PANEL_TEXTS: Record<string, string[]> = {
  label: ['.kicker', '.eyebrow', '.kicker .chapter', '.eyebrow .chapter'],
  title: ['h2'],
  'emphasised word of the title': ['h2 em'],
  lead: ['.lead'],
  chips: ['.chips li'],
  'role names': ['.roles code'],
  'role descriptions': ['.roles span'],
  narration: ['.narration', '.narration code'],
  'terminal prompt': ['.term .prompt'],
  'terminal commands': ['.term p'],
  'phase numbers': ['.step']
};
const EMERALD = '#34d399';
// What marks a part of the panel in the emerald: every match of a selector, by any of its groups; in a group the first property declared is the one painted (a longhand over its shorthand).
const MARKS: Record<string, { selector: string; groups: string[][] }[]> = {
  'emphasised word of the title': [{ selector: 'h2 em', groups: [['color']] }],
  chips: [{ selector: '.chips li', groups: [['color'], ['border-color', 'border']] }],
  'terminal prompt': [{ selector: '.term .prompt', groups: [['color']] }],
  'terminal cursor': [{ selector: '.term .cursor', groups: [['background-color', 'background']] }],
  narration: [{ selector: '.narration', groups: [['border-left-color', 'border-left', 'border-color', 'border']] }, { selector: '.narration code', groups: [['color']] }]
};

// A count of machines: any digit or number word from two to ten.
const COUNT = /\d|\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|two|three|four|five|six|seven|eight|nine|ten)\b/i;


const definitions: StepDefinition[] = [
  { pattern: /^I open the portfolio with no stored language$/, run: (w) => { w.storage.clear(); w.open(); } },
  { pattern: /^I reload the portfolio$/, run: (w) => w.open() },
  { pattern: /^I build the portfolio$/, run: () => { execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' }); } },

  { pattern: /^I activate the (.+) toggle$/, run: (w, which) => click(w, `${which}-toggle`) },
  { pattern: /^I focus the language toggle$/, run: (w) => {
    w.focused = query(w, '[data-role="language-toggle"]');
    w.focused.focus();
  } },
  // Browsers activate a focused native button or link on Enter; the QA flow presses the real key.
  { pattern: /^I press Enter on the focused control$/, run: (w) => {
    const control = w.focused ?? fail('No focused control');
    if (!['BUTTON', 'A'].includes(control.tagName)) fail(`${control.tagName} is not a native control`);
    control.click();
  } },
  { pattern: /^the visible language is (Spanish|English)$/, run: (w, name) => {
    const code = languageCode(name);
    if (root(w).lang !== code) fail(`Language is ${root(w).lang}`);
    if (w.document.title !== UI.title[code]) fail(`Title is ${w.document.title}`);
  } },
  { pattern: /^every visible string is in (Spanish|English)$/, run: (w, name) => {
    const active = languageCode(name);
    const other: Language = active === 'es' ? 'en' : 'es';
    // Link addresses are names, not copy: nas-fan-controller is not an untranslated "controller".
    const text = PUBLIC_LINKS.reduce((rest, url) => rest.replaceAll(url.replace('https://', ''), ''), corpus(w));
    const strings = panelStrings();
    for (const pair of strings.filter((item) => item.es !== item.en && item[other].length >= 8)) {
      const leftover = pair[other];
      if (text.includes(leftover) && !strings.some((item) => item[active].includes(leftover))) fail(`Untranslated: ${leftover}`);
    }
    const description = query(w, 'meta[name="description"]').getAttribute('content');
    if (description !== UI.description[active]) fail('Description not translated');
  } },
  { pattern: /^the panels are in the same order as in Spanish$/, run: (w) => {
    if (JSON.stringify(sectionIds(w)) !== JSON.stringify(PANELS.map((item) => item.id))) fail(`Order: ${sectionIds(w)}`);
  } },

  { pattern: /^the page shows the seventeen panels in order with nothing collapsed$/, run: (w) => {
    const ids = sectionIds(w);
    if (ids.length !== 17 || JSON.stringify(ids) !== JSON.stringify(PANELS.map((item) => item.id))) fail(`Panels: ${ids}`);
    if (w.document.querySelector('main [hidden], details, [aria-expanded="false"]')) fail('Collapsed content');
  } },
  { pattern: /^every app screenshot is a button labelled "([^"]+)" followed by its description$/, run: (w, label) => {
    const shots = APP_SCREENSHOTS.map(([id, src]) => w.document.querySelector(`#${id} img[src="${src}"]`));
    if (shots.some((shot) => !shot)) fail(`Missing screenshots: ${APP_SCREENSHOTS.filter((_, i) => !shots[i]).map(([, src]) => src)}`);
    for (const shot of shots) {
      const button = shot!.closest('button[data-role="zoom"]');
      if (!button) fail(`${shot!.getAttribute('src')} is not a button`);
      if (button!.getAttribute('aria-label') !== `${label}: ${shot!.getAttribute('alt')}`) fail(`Label is "${button!.getAttribute('aria-label')}"`);
    }
  } },
  { pattern: /^each one points to the largest file of its screenshot$/, run: (w) => {
    for (const button of Array.from(w.document.querySelectorAll('[data-role="zoom"] img'))) {
      const src = button.getAttribute('src')!;
      const entry = IMAGES[src.split('/').pop()!];
      const widths = (button.getAttribute('srcset') ?? '').split(',').map((part) => Number(part.trim().split(' ')[1]?.replace('w', '')));
      if (entry && Math.max(...widths) !== entry.width) fail(`${src} is not the widest file in its srcset`);
    }
  } },
  { pattern: /^no photo, logo or artwork is a button that enlarges it$/, run: (w) => {
    const zoomable = Array.from(new Set(Array.from(w.document.querySelectorAll('[data-role="zoom"] img')).map((img) => img.getAttribute('src'))));
    const expected = APP_SCREENSHOTS.map(([, src]) => src);
    if (JSON.stringify(zoomable.sort()) !== JSON.stringify([...expected].sort())) fail(`Enlargeable images: ${zoomable}`);
  } },
  { pattern: /^the page shows a progress bar hidden from assistive technology and no progress dots$/, run: (w) => {
    const bar = w.document.querySelector('[data-role="progress"]');
    if (!bar || bar.getAttribute('aria-hidden') !== 'true') fail('No decorative progress bar');
    if (w.document.querySelector('.rail, .dot')) fail('Progress dots are rendered');
  } },
  { pattern: /^the progress bar takes the colour of the seventh panel's chapter$/, run: (w) => {
    const label = w.document.getElementById(PANELS[6].id).querySelector('.chapter');
    const colour = w.dom.window.getComputedStyle(label).color;
    const bar = w.document.querySelector('[data-role="progress"]').style.getPropertyValue('--bar');
    if (bar !== colour) fail(`Bar colour is "${bar}", chapter is "${colour}"`);
  } },
  { pattern: /^the address ends with the seventh panel's name without a new history entry$/, run: (w) => {
    const { location, history } = w.dom.window;
    if (location.hash !== `#${PANELS[6].id}`) fail(`Address is ${location.href}`);
    if (history.length !== 1) fail(`History has ${history.length} entries`);
  } },
  { pattern: /^the address has no panel name$/, run: (w) => {
    if (w.dom.window.location.href !== 'https://reimon.dev/') fail(`Address is ${w.dom.window.location.href}`);
  } },
  { pattern: /^the page has a single main landmark and Tab starts at the language toggle$/, run: (w) => {
    if (w.document.querySelectorAll('main').length !== 1) fail('There must be one main landmark');
    const first = w.document.querySelector('a[href], button, [tabindex]:not([tabindex="-1"])') as HTMLElement | null;
    if (first?.dataset.role !== 'language-toggle') fail(`Tab starts at ${first?.outerHTML.slice(0, 60)}`);
  } },
  { pattern: /^every control is a native button or link reachable with Tab$/, run: (w) => {
    const controls = Array.from(app(w).querySelectorAll('button, a[href]'));
    if (controls.length < 3) fail('Missing controls');
    for (const control of controls) {
      if (control.getAttribute('tabindex') === '-1') fail(`${control.outerHTML.slice(0, 60)} is not reachable`);
      if (control.tagName === 'BUTTON' && control.getAttribute('type') !== 'button') fail('Button without type');
    }
    if (app(w).querySelector('[role="button"], [onclick], div[tabindex], span[tabindex]')) fail('Non-native control');
  } },
  { pattern: /^the focused control shows a visible focus ring$/, run: (w) => {
    if (!w.focused || w.document.activeElement !== w.focused) fail('The control did not take focus');
    if (!rule(styles(), ':focus-visible').includes('outline: 3px solid')) fail('No focus ring');
  } },
  { pattern: /^every control has a touch target of at least 44 pixels$/, run: () => {
    const css = styles();
    const size = (selector: string, property: string) => Number(rule(css, selector).match(new RegExp(`\\n\\s*${property}:\\s*(\\d+)px`))?.[1] ?? 0);
    if (size('.icon-btn', 'width') < 44 || size('.icon-btn', 'height') < 44) fail('Toggles below 44px');
    if (size('.btn', 'min-height') < 44) fail('Links below 44px');
  } },
  { pattern: /^text contrast is at least 4.5 to 1 in both themes$/, run: () => {
    const css = `\n${styles()}`;
    const token = (name: string) => rule(css, ':root').match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] ?? fail(`Missing ${name}`);
    for (const name of ['--ink', '--muted', '--accent']) {
      if (contrast(token(name), token('--bg')) < 4.5) fail(`${name} on --bg is below 4.5:1`);
    }
    // Light panels paint dark ink and olive accents on a cream base.
    const light = Array.from(css.matchAll(/\n:root\[data-theme="light"\] \.[a-z]+ \{[^}]*?(#[0-9a-f]{6});\n\}/gi)).map((match) => match[1]);
    if (light.length < 4) fail('Light panel bases not found');
    for (const base of light) {
      for (const ink of ['#15161b', '#4d5a00']) {
        if (contrast(ink, base) < 4.5) fail(`${ink} on ${base} is below 4.5:1`);
      }
    }
  } },

  { pattern: /^the contact panel shows "(.+)"$/, run: (w, line) => {
    if (contactPanel(w).querySelector('.lead')?.textContent !== line) fail('Contact line differs');
  } },
  { pattern: /^the contact panel shows contacto@reimon.dev and the location$/, run: (w) => {
    const email = query(w, '#contacto [data-role="contact-email"]');
    if (email.getAttribute('href') !== `mailto:${PROFILE.email}` || !email.textContent?.includes('contacto@reimon.dev')) fail('Email missing');
    if (contactPanel(w).querySelector('.location')?.textContent !== panel('contacto').location.es) fail('Location missing');
  } },
  { pattern: /^the contact panel links to (\S+) in a new tab$/, run: (w, url) => {
    if (url !== PROFILE.github) fail(`GitHub is ${PROFILE.github}, not ${url}`);
    const links = [...contactPanel(w).querySelectorAll('a[href*="github"]')];
    if (links.length !== 1 || links[0].getAttribute('href') !== url) fail('Contact needs exactly one GitHub link');
    if (links[0].getAttribute('target') !== '_blank' || !links[0].getAttribute('rel')?.includes('noopener')) fail('GitHub link must open a new tab without the opener');
  } },
  { pattern: /^the contact panel downloads cv\.pdf$/, run: (w) => {
    const download = contactPanel(w).querySelector('[data-role="contact-cv"]');
    if (download?.getAttribute('href') !== 'cv.pdf' || !download.hasAttribute('download')) fail('Contact CV download missing');
  } },
  { pattern: /^no phone number is in the page DOM$/, run: (w) => {
    if (hasPhoneNumber(root(w).outerHTML) || w.document.querySelector('a[href^="tel:"]')) fail('Phone is in the DOM');
  } },
  { pattern: /^every technology the page names appears in cv.html$/, run: () => {
    const cv = (new JSDOM(readFileSync(DELIVERY.cvHtml, 'utf8')).window.document.body.textContent ?? '').toLowerCase();
    const missing = technologies().filter((name) => !cv.includes((PRINT_ALIASES[name] ?? name).toLowerCase()));
    if (missing.length) fail(`Not in cv.html: ${missing.join(', ')}`);
  } },
  { pattern: /^the page shows no excluded fact$/, run: (w) => {
    const html = root(w).outerHTML;
    if (hasForbiddenText(html)) fail('Forbidden fact');
    for (const term of [/\bPHP\b/, /Clojure/i, /27[- ](celdas|cell)/i, /estado civil|marital status|casado|married/i, /salud|health/i]) {
      if (term.test(app(w).textContent ?? '')) fail(`Excluded fact ${term}`);
    }
  } },

  { pattern: /^the printed page is A4 portrait with dark ink on a light background$/, run: () => {
    const block = printBlock();
    if (!block.includes('@page { size: A4 portrait;')) fail('Not A4 portrait');
    if (!block.includes('body { background: #fff; color: #111; }')) fail('Print page is not light');
    if (!block.includes('color: #111 !important')) fail('Panels keep their screen colors');
  } },
  { pattern: /^the page loads only its own module script and stylesheet$/, run: (w) => {
    if (BUILD.backend || BUILD.runtimeFetch || BUILD.thirdPartyScripts || BUILD.analytics || BUILD.externalFonts) fail('Runtime dependency');
    const scripts = Array.from(w.document.querySelectorAll('script')).map((node) => node.getAttribute('src'));
    if (JSON.stringify(scripts) !== '["./src/main.mjs"]') fail(`Scripts: ${scripts}`);
    for (const link of Array.from(w.document.querySelectorAll('link[href]'))) {
      const href = link.getAttribute('href') ?? '';
      if (/^(https?:)?\/\//.test(href) && link.getAttribute('rel') !== 'canonical') fail(`External resource ${href}`);
    }
  } },
  { pattern: /^Space Grotesk, Inter and JetBrains Mono are served from assets\/fonts$/, run: () => {
    const faces = Array.from(styles().matchAll(/@font-face \{ font-family: "([^"]+)";[^}]*url\("([^"]+)"\)/g));
    for (const family of ['Space Grotesk', 'Inter', 'JetBrains Mono']) {
      const sources = faces.filter((face) => face[1] === family).map((face) => face[2]);
      if (!sources.length) fail(`${family} is not self-hosted`);
      for (const source of sources) {
        if (!source.startsWith('../../assets/fonts/') || !existsSync(source.replace('../../', ''))) fail(`Missing font ${source}`);
      }
    }
  } },
  { pattern: /^dist\/ contains the static site and a CNAME for reimon.dev$/, run: () => {
    for (const file of ['index.html', 'src/main.mjs', 'src/ui/styles.css', 'assets/icon.svg', 'assets/fonts/inter-400.woff2']) {
      if (!existsSync(`${BUILD.outputDir}/${file}`)) fail(`dist/${file} missing`);
    }
    if (readFileSync(`${BUILD.outputDir}/CNAME`, 'utf8').trim() !== 'reimon.dev') fail('Bad CNAME');
  } },
  { pattern: /^dist\/ ships cv.pdf and cv.html unchanged$/, run: () => {
    for (const file of [DELIVERY.cvPdf, DELIVERY.cvHtml]) {
      if (!readFileSync(`${BUILD.outputDir}/${file}`).equals(readFileSync(file))) fail(`dist/${file} differs`);
    }
  } },
  { pattern: /^the hero link "(.+)" downloads cv.pdf$/, run: (w, label) => {
    const download = query(w, '#hero [data-role="cv-download"]');
    if (download.textContent?.trim() !== label) fail(`Download reads ${download.textContent}`);
    if (download.getAttribute('href') !== DELIVERY.cvPdf || !download.hasAttribute('download')) fail('Download does not fetch cv.pdf');
  } },
  { pattern: /^every image below the hero loads lazily$/, run: (w) => {
    const images = Array.from(w.document.querySelectorAll('main > section:not(#hero) img'));
    if (images.length < 10) fail('Too few images');
    for (const image of images) {
      if (image.getAttribute('loading') !== 'lazy') fail(`${image.getAttribute('src')} loads eagerly`);
    }
  } },
  { pattern: /^the faculty logo has a narrow version for small screens$/, run: (w) => {
    const source = query(w, '#formacion picture source');
    const narrow = source.getAttribute('srcset') ?? '';
    if (source.getAttribute('media') !== '(max-width: 719px)' || !existsSync(narrow)) fail('No narrow faculty logo');
  } },
  { pattern: /^the page has a title, a description, a link preview image and a favicon$/, run: (w) => {
    const content = (selector: string) => w.document.querySelector(selector)?.getAttribute('content') ?? '';
    if (!w.document.title || !content('meta[name="description"]')) fail('Title or description missing');
    if (!content('meta[property="og:title"]') || !content('meta[property="og:description"]')) fail('Link preview text missing');
    const image = content('meta[property="og:image"]');
    if (!image.startsWith('https://reimon.dev/') || !existsSync(image.replace('https://reimon.dev/', ''))) fail(`Preview image ${image}`);
    if (content('meta[name="twitter:card"]') !== 'summary_large_image') fail('No large preview card');
    const icon = w.document.querySelector('link[rel="icon"]')?.getAttribute('href') ?? '';
    if (!existsSync(icon.replace('./', ''))) fail('Favicon missing');
  } },

  { pattern: /^the screen background is dark$/, run: (w) => {
    if (root(w).dataset.theme !== 'dark') fail('Theme is not dark');
    if (!rule(`\n${styles()}`, ':root').includes('--bg: #0d0f12')) fail('Background is not dark');
  } },
  { pattern: /^the screen background is light$/, run: (w) => {
    if (root(w).dataset.theme !== 'light') fail('Theme is not light');
  } },
  { pattern: /^the accent color is lime$/, run: () => {
    if (!rule(`\n${styles()}`, ':root').includes('--accent: #e8ff59')) fail('Accent is not lime');
  } },
  { pattern: /^headings use Space Grotesk, body text Inter and technical data JetBrains Mono$/, run: (w) => {
    const tokens = rule(`\n${styles()}`, ':root');
    for (const face of ['--font: "Inter"', '--font-mono: "JetBrains Mono"', '--font-display: "Space Grotesk"']) {
      if (!tokens.includes(face)) fail(`Missing ${face}`);
    }
    if (!w.document.querySelector('.chips')) fail('No technical data on the page');
  } },
  { pattern: /^the theme toggle offers to switch to the dark theme$/, run: (w) => {
    if (query(w, '[data-role="theme-toggle"]').getAttribute('aria-label') !== UI.theme.light.es) fail('Theme toggle label');
  } },
  { pattern: /^the hero shows the name, the role, the specialization and the CV download$/, run: (w) => {
    const hero = query(w, '#hero');
    const text = hero.textContent?.replace(/\s+/g, ' ') ?? '';
    const facts = panel('hero');
    for (const fact of [facts.role.es, facts.subtitle.es, facts.download.es]) {
      if (!text.includes(fact)) fail(`Hero misses ${fact}`);
    }
    if (hero.querySelector('h1')?.textContent?.replace(/\s+/g, '') !== PROFILE.name.replace(/\s+/g, '')) fail('Hero misses the name');
  } },

  // ---------- Opening the page ----------

  { pattern: /^the browser refuses local storage$/, run: (w) => { w.storageRefused = true; } },
  { pattern: /^I open the portfolio in (.+)$/, run: (w, name) => {
    w.storage.clear();
    w.open();
    if (languageCode(name) === 'en') click(w, 'language-toggle');
  } },
  { pattern: /^I have switched the portfolio to English$/, run: (w) => { w.storage.clear(); w.open(); click(w, 'language-toggle'); } },
  { pattern: /^I have switched the portfolio to the light theme$/, run: (w) => { w.storage.clear(); w.open(); click(w, 'theme-toggle'); } },
  { pattern: /^I open the portfolio at an address ending in (.+)$/, run: (w, hash) => {
    if (!/^#[a-z0-9-]+$/.test(hash)) fail(`Bad address ending "${hash}"`);
    w.storage.clear();
    w.open(`https://reimon.dev/${hash}`);
  } },
  { pattern: /^the screen is (.+)$/, run: (w, size) => {
    if (!/^[1-9]\d*x[1-9]\d*$/.test(size)) fail(`Bad screen size "${size}"`);
    const [width, height] = size.split('x').map(Number);
    w.setMedia({ width, height });
  } },
  { pattern: /^reduced motion is (.+)$/, run: (w, setting) => {
    // An unresolved placeholder (a name with a space is not one the runtime replaces) must not read as "off".
    if (!['on', 'off'].includes(setting)) fail(`Reduced motion is "${setting}", not on or off`);
    w.setMedia({ reducedMotion: setting === 'on' });
  } },
  { pattern: /^I open the printable CV$/, run: () => { readFileSync(DELIVERY.cvHtml, 'utf8'); } },
  // Printing: the page is laid out as an A4 sheet under the print media, and tells the page it is about to print.
  { pattern: /^I print the portfolio$/, run: (w) => {
    printBlock();
    w.setMedia({ type: 'print', ...SIZES.print });
    w.dom.window.dispatchEvent(new w.dom.window.Event('beforeprint'));
  } },

  // ---------- Moving around ----------

  { pattern: /^the (.+) panel comes into view$/, run: (w, name) => w.scrollTo(name === 'seventh' ? PANEL_ORDER[6] : panelId(name)) },
  { pattern: /^the first panel comes back into view$/, run: (w) => w.scrollTo(PANEL_ORDER[0]) },
  { pattern: /^I activate the hero link "(.+)"$/, run: (w, label) => {
    const link = Array.from(w.document.querySelectorAll<HTMLAnchorElement>('#hero a')).find((item) => readText(item) === label) ?? fail(`No hero link "${label}"`);
    follow(w, link);
  } },
  { pattern: /^the (.+) panel is in view and the address ends in (.+)$/, run: (w, name, hash) => {
    const id = panelId(name);
    if (w.viewport.panel !== id) fail(`Panel in view is ${w.viewport.panel}, not ${id}`);
    if (w.dom.window.location.hash !== hash) fail(`Address is ${w.dom.window.location.href}`);
    // A panel address is followed by the page; the hero and unknown names are left to the browser.
    if (id === 'hero' && w.scrolled.length) fail(`The page moved to ${w.scrolled}`);
  } },
  { pattern: /^panel (.+) is the (.+) panel$/, run: (w, position, name) => {
    const id = sectionIds(w)[Number(position) - 1];
    if (id !== panelId(name)) fail(`Panel ${position} is ${id}, not ${panelId(name)}`);
  } },
  { pattern: /^focus is on the (.+) toggle$/, run: (w, which) => {
    if (w.document.activeElement?.getAttribute('data-role') !== `${which}-toggle`) fail(`Focus is on ${w.document.activeElement?.outerHTML.slice(0, 60)}`);
  } },
  { pattern: /^the language toggle is labelled "(.+)" in (.+)$/, run: (w, label, target) => {
    const toggle = query(w, '[data-role="language-toggle"]');
    if (toggle.getAttribute('aria-label') !== label) fail(`Label is "${toggle.getAttribute('aria-label')}"`);
    if (toggle.getAttribute('lang') !== languageCode(target)) fail(`The label is not marked as ${target}`);
    if (root(w).lang === languageCode(target)) fail('The label names the language the page already speaks');
  } },
  { pattern: /^the (.+) panel still shows "(.+)"$/, run: (w, name, text) => {
    if (!(panelNode(w, name).textContent ?? '').includes(text)) fail(`${name} does not show "${text}"`);
  } },
  { pattern: /^every message of reiBOT's sample chat is in Spanish and marked as Spanish$/, run: (w) => {
    const spanish = createWorld();
    spanish.open();
    const original = Array.from(spanish.document.querySelectorAll('#reibot .chat > li')).map(said);
    const messages = Array.from(w.document.querySelectorAll('#reibot .chat > li'));
    if (!messages.length || messages.length !== original.length) fail('reiBOT has no sample chat');
    messages.forEach((message, index) => {
      if (message.getAttribute('lang') !== 'es') fail(`Message ${index + 1} is not marked as Spanish`);
      if (said(message) !== original[index]) fail(`Message ${index + 1} is not the Spanish original`);
    });
  } },
  { pattern: /^reiBOT's sample chat is labelled "(.+)"$/, run: (w, label) => {
    if (query(w, '#reibot .chat').getAttribute('aria-label') !== label) fail('The chat is not labelled');
  } },

  // ---------- The hero, the skills and the colours ----------

  { pattern: /^the hero shows the facts "(.+)", "(.+)" and "(.+)"$/, run: (w, ...facts) => {
    const shown = Array.from(w.document.querySelectorAll('#hero .facts dt')).map((item) => words(item.textContent ?? ''));
    if (JSON.stringify(shown) !== JSON.stringify(facts)) fail(`Facts: ${shown}`);
  } },
  { pattern: /^the hero jumps to the projects with "(.+)" and to email with "(.+)"$/, run: (w, projects, email) => {
    const jump = query(w, '#hero [data-role="jump-projects"]');
    const mail = query(w, '#hero [data-role="hero-email"]');
    if (readText(jump) !== projects || jump.getAttribute('href') !== '#bdd-pipeline') fail(`Projects jump: ${readText(jump)} ${jump.getAttribute('href')}`);
    if (readText(mail) !== email || mail.getAttribute('href') !== 'mailto:contacto@reimon.dev') fail(`Email jump: ${readText(mail)} ${mail.getAttribute('href')}`);
  } },
  { pattern: /^the hero shows the 3D figure of Ramón described as "(.+)"$/, run: (w, description) => {
    const figure = query<HTMLImageElement>(w, '#hero img.portrait');
    if (!figure.getAttribute('src')?.endsWith('avatar.webp')) fail(`The hero shows ${figure.getAttribute('src')}`);
    if (figure.getAttribute('alt') !== description) fail(`The figure is described as "${figure.getAttribute('alt')}"`);
  } },
  { pattern: /^the skills panel shows programming languages, technology groups and spoken languages$/, run: (w) => {
    const skills = panel('conocimientos');
    const count = (selector: string) => w.document.querySelectorAll(`#conocimientos ${selector}`).length;
    if (!skills.languages.length || count('.langs li') !== skills.languages.length) fail('Programming languages missing');
    if (!skills.groups.length || count('.sk-rows > div') !== skills.groups.length) fail('Technology groups missing');
    if (!skills.spoken.length || count('.spoken span') !== skills.spoken.length) fail('Spoken languages missing');
  } },
  { pattern: /^the (.+) panel has a (.+) background$/, run: (w, name, shade) => {
    const node = panelNode(w, name);
    // A panel made of halves is painted by them.
    const painted = [node, ...Array.from(node.querySelectorAll('.half'))].map((item) => paintOf(w, item)).filter((value) => value !== undefined) as number[];
    if (!painted.length) fail(`${name} has no background`);
    if (shade !== 'light' && shade !== 'dark') fail(`Unknown background "${shade}"`);
    const lightness = painted.reduce((sum, value) => sum + value, 0) / painted.length;
    if (shade === 'light' && lightness < 0.5) fail(`${name} is dark (${lightness.toFixed(2)})`);
    if (shade === 'dark' && lightness > 0.2) fail(`${name} is not dark (${lightness.toFixed(2)})`);
  } },
  { pattern: /^the (.+) chapter label has the same colour as in the dark theme$/, run: (w, chapter) => {
    const label = Array.from(w.document.querySelectorAll('.chapter')).find((item) => item.textContent?.trim() === chapter) ?? fail(`No "${chapter}" label`);
    if (label.getAttribute('data-chapter') !== CHAPTERS[chapter]) fail(`${chapter} is marked as ${label.getAttribute('data-chapter')}`);
    const colour = () => w.sheet.inherited(label, 'color', w.media);
    const light = colour();
    root(w).dataset.theme = 'dark';
    const dark = colour();
    root(w).dataset.theme = 'light';
    if (!dark || light !== dark) fail(`${chapter} is ${light} in light, ${dark} in dark`);
  } },
  { pattern: /^the (.+) panel has (.+) screenshot buttons$/, run: (w, name, count) => {
    // One screenshot is one button even where the page draws it twice and shows one copy per size.
    const found = new Set(Array.from(panelNode(w, name).querySelectorAll('[data-role="zoom"] img')).map((img) => img.getAttribute('src'))).size;
    if (found !== Number(count)) fail(`${name} has ${found} screenshot buttons`);
  } },

  // ---------- Links ----------

  { pattern: /^the (.+) panel links to (\S+) in a new tab without access to the opener$/, run: (w, name, address) => {
    const links = Array.from(panelNode(w, name).querySelectorAll('a')).filter((link) => link.getAttribute('href') === address);
    if (links.length !== 1) fail(`${name} has ${links.length} links to ${address}`);
    if (links[0].getAttribute('target') !== '_blank' || !/\bnoopener\b/.test(links[0].getAttribute('rel') ?? '')) fail(`${address} keeps the opener`);
  } },
  { pattern: /^the page has (\d+) links that lead outside the site$/, run: (w, count) => {
    const outside = Array.from(w.document.querySelectorAll('a[href]')).filter((link) => /^https?:\/\//.test(link.getAttribute('href')!) && new URL(link.getAttribute('href')!).host !== 'reimon.dev');
    if (outside.length !== Number(count)) fail(`${outside.length} links lead outside: ${outside.map((link) => link.getAttribute('href'))}`);
  } },
  { pattern: /^the (.+) panel has no link that leads outside the site$/, run: (w, name) => {
    const outside = panelNode(w, name).querySelectorAll('a[href^="http"]');
    if (outside.length) fail(`${name} links to ${outside[0].getAttribute('href')}`);
  } },
  { pattern: /^the (.+) logo links to (\S+) with the label "(.+)"$/, run: (w, school, address, label) => {
    const link = query(w, `#formacion a[href="${address}"]`);
    if (link.getAttribute('aria-label') !== label) fail(`${school} link is labelled "${link.getAttribute('aria-label')}"`);
    if (!(link.querySelector('img')?.getAttribute('alt') ?? '').includes(school)) fail(`${school} link is not its logo`);
  } },

  // ---------- Print, screen sizes and motion ----------

  { pattern: /^the (.+) is printed$/, run: (w, name) => {
    if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is not printed`);
  } },
  { pattern: /^the (.+) is not printed$/, run: (w, name) => {
    if (!isHidden(w.sheet, piece(w.document, name), w.media)) fail(`${name} is printed`);
  } },
  { pattern: /^every panel is printed$/, run: (w) => {
    for (const section of Array.from(w.document.querySelectorAll('main > section'))) {
      if (!shownElement(w.sheet, section, w.media)) fail(`${section.id} is not printed`);
    }
  } },
  { pattern: /^the six Germinator captures are printed$/, run: (w) => {
    const captures = Array.from(w.document.querySelectorAll('#proyectos [data-role="zoom"]'));
    if (captures.length !== 6) fail(`${captures.length} captures`);
    for (const capture of captures) if (!shownElement(w.sheet, capture, w.media)) fail(`${capture.getAttribute('aria-label')} is not printed`);
  } },
  { pattern: /^the (.+) is not shown$/, run: (w, name) => {
    if (!isHidden(w.sheet, piece(w.document, name), w.media)) fail(`${name} is shown`);
  } },
  { pattern: /^every public link and every app screenshot is shown$/, run: (w) => {
    const links = Array.from(w.document.querySelectorAll('a[href^="http"]'));
    // A screenshot is one file of one panel, however many buttons draw it: the visitor must meet one of them.
    const copies = new Map<string, Element[]>();
    for (const button of Array.from(w.document.querySelectorAll('[data-role="zoom"]'))) {
      const key = `${button.closest('section')?.id}:${button.querySelector('img')?.getAttribute('src')}`;
      copies.set(key, [...(copies.get(key) ?? []), button]);
    }
    if (links.length !== PUBLIC_LINKS.length || copies.size !== APP_SCREENSHOTS.length) fail(`${links.length} links and ${copies.size} screenshots`);
    for (const link of links) if (!shownElement(w.sheet, link, w.media)) fail(`${link.getAttribute('href')} is not shown`);
    for (const [key, buttons] of copies) if (!buttons.some((button) => shownElement(w.sheet, button, w.media))) fail(`${key} is not shown`);
  } },
  // ---------- The Pyzza! panel ----------

  { pattern: /^the vegan pizza venture panel's title is read as "(.+)"$/, run: (w, name) => {
    const title = query(w, '#pizzas h2');
    if (readText(title) !== name) fail(`The title is read as "${readText(title)}"`);
    if (!inAccessibilityTree(w.sheet, title, w.media)) fail('The title is hidden from screen readers');
  } },
  { pattern: /^the Pyzza! wordmark is a pizza slice, then "(.+)" in (#[0-9A-Fa-f]{6}) and "(.+)" in (#[0-9A-Fa-f]{6}), in italic (\d+)$/, run: (w, first, firstColour, second, secondColour, weight) => {
    const title = query(w, '#pizzas h2');
    const slice = title.querySelector('svg') ?? fail('The wordmark has no pizza slice');
    const firstText = Array.from(title.querySelectorAll('*')).filter((node) => !node.closest('svg')).flatMap((node) => Array.from(node.childNodes))
      .find((child) => child.nodeType === 3 && words(child.textContent ?? ''));
    if (!firstText || !(slice.compareDocumentPosition(firstText) & 4)) fail('The pizza slice does not come before the name');
    // The element a text sits in, and what the cascade declares there (var() resolved).
    const look = (text: string) => {
      const found = Array.from(title.querySelectorAll('*')).filter((node) => !node.closest('svg'))
        .flatMap((node) => Array.from(node.childNodes).filter((child) => child.nodeType === 3 && words(child.textContent ?? '') === text).map(() => node));
      const node = found[0] ?? fail(`The wordmark has no "${text}"`);
      const declared = (property: string) => words(w.sheet.resolve(node, w.sheet.inherited(node, property, w.media) ?? '', w.media)).toLowerCase();
      return { colour: declared('color'), style: fontFace(w, node, 'font-style'), weight: fontFace(w, node, 'font-weight') };
    };
    for (const [text, colour] of [[first, firstColour], [second, secondColour]]) {
      const shown = look(text);
      if (shown.colour !== colour.toLowerCase()) fail(`"${text}" is ${shown.colour}, not ${colour}`);
      if (shown.style !== 'italic') fail(`"${text}" is ${shown.style || 'upright'}, not italic`);
      if (shown.weight !== weight) fail(`"${text}" has weight ${shown.weight}, not ${weight}`);
    }
  } },
  { pattern: /^the (.+) panel's title reads "(.+)"$/, run: (w, name, title) => {
    const read = words(query(w, `#${panelId(name)}-title`).textContent ?? '');
    if (read !== title) fail(`The title reads "${read}"`);
  } },
  { pattern: /^the (.+) panel's (label|lead) reads "(.+)"$/, run: (w, name, part, text) => {
    const selector = { label: '.kicker, .eyebrow', lead: '.lead' }[part]!;
    const read = words((panelNode(w, name).querySelector(selector) ?? fail(`${name} has no ${part}`)).textContent ?? '');
    if (read !== text) fail(`The ${part} reads "${read}"`);
  } },
  { pattern: /^the (.+) panel has (.+) bullets$/, run: (w, name, count) => {
    const found = panelNode(w, name).querySelectorAll('.gains li').length;
    if (found !== Number(count)) fail(`${found} bullets`);
  } },
  { pattern: /^bullet (.+) of the (.+) panel reads "(.+)"$/, run: (w, position, name, bullet) => {
    const item = panelNode(w, name).querySelectorAll('.gains li')[Number(position) - 1] ?? fail(`No bullet ${position}`);
    if (words(item.textContent ?? '') !== bullet) fail(`Bullet ${position} reads "${words(item.textContent ?? '')}"`);
  } },
  { pattern: /^the heads of the five Pyzza! bullets are shown$/, run: (w) => {
    const items = Array.from(w.document.querySelectorAll('#pizzas .gains li'));
    if (items.length !== 5) fail(`${items.length} bullets`);
    for (const item of items) {
      const head = item.querySelector(':scope > strong');
      if (!head || !words(head.textContent ?? '') || !shownElement(w.sheet, head, w.media)) fail(`The head of "${words(item.textContent ?? '')}" is not shown`);
    }
  } },

  { pattern: /^the Pyzza! receipt is titled "(.+)"$/, run: (w, title) => {
    const read = words(receipt(w).querySelector('figcaption, caption, h3, h4')?.textContent ?? '');
    if (read !== title) fail(`The receipt is titled "${read}"`);
  } },
  { pattern: /^the Pyzza! receipt has (.+) rows$/, run: (w, count) => {
    if (receiptRows(w).length !== Number(count)) fail(`${receiptRows(w).length} rows`);
  } },
  { pattern: /^row (.+) of the Pyzza! receipt reads "(.+)" and "(.+)"$/, run: (w, position, label, amount) => {
    const row = receiptRows(w)[Number(position) - 1] ?? fail(`No row ${position}`);
    if (row.label !== label || row.value !== amount) fail(`Row ${position} reads "${row.label}" and "${row.value}"`);
  } },
  { pattern: /^the Pyzza! receipt's note reads "(.+)"$/, run: (w, note) => {
    const read = words(receipt(w).querySelector(':scope > p, .note')?.textContent ?? '');
    if (read !== note) fail(`The note reads "${read}"`);
  } },
  { pattern: /^screen readers get the Pyzza! receipt as label and value pairs$/, run: (w) => {
    const ticket = receipt(w);
    const language = root(w).lang;
    if (language !== 'es' && language !== 'en') fail(`The page language is "${language}"`);
    if (!inAccessibilityTree(w.sheet, ticket, w.media)) fail('The receipt is hidden from screen readers');
    const expected = panel('pizzas').receipt.rows as { label: Record<Language, string>; value: Record<Language, string> }[];
    const rows = receiptRows(w);
    if (rows.length !== expected.length) fail(`${rows.length} pairs`);
    rows.forEach((row, index) => {
      if (row.label !== expected[index].label[language] || row.value !== expected[index].value[language]) fail(`Pair ${index + 1} reads "${row.label}" and "${row.value}" in ${language}`);
      if (!row.nodes.every((node) => inAccessibilityTree(w.sheet, node, w.media))) fail(`Pair ${index + 1} is hidden from screen readers`);
    });
  } },

  { pattern: /^the Pyzza! costing capture shows in the browser window$/, run: (w) => {
    const alt = panel('pizzas').app.alt;
    const window = query(w, '#pizzas .browser');
    const shot = Array.from(window.querySelectorAll('[data-role="zoom"]')).find((button) => Object.values(alt).includes(button.querySelector('img')?.getAttribute('alt') ?? ''));
    if (!shot) fail('The browser window does not hold the costing capture');
    if (!shownElement(w.sheet, window, w.media) || !shownElement(w.sheet, shot!, w.media)) fail('The costing capture is not shown in the browser window');
  } },
  { pattern: /^the Pyzza! strip shows the screenshots captioned, in order, "(.+)"$/, run: (w, captions) => {
    // Captions may be trimmed on the short phone; the thumbnails are not, so a shot counts by its figure.
    const figures = Array.from(w.document.querySelectorAll('#pizzas .screens figure')).filter((figure) => shownElement(w.sheet, figure, w.media));
    const read = figures.map((figure) => words(figure.querySelector('figcaption')?.textContent ?? '')).join(', ');
    if (read !== captions) fail(`The strip shows "${read}"`);
    for (const figure of figures) if (!figure.querySelector('[data-role="zoom"]')) fail(`"${words(figure.textContent ?? '')}" is not a screenshot button`);
  } },
  { pattern: /^the Pyzza! costing capture is announced once by screen readers$/, run: (w) => {
    const found = piece(w.document, 'Pyzza! costing capture').elements!.filter((button) => inAccessibilityTree(w.sheet, button, w.media));
    if (found.length !== 1) fail(`The costing capture is announced ${found.length} times`);
  } },

  { pattern: /^the (pizza venture|presidency|FAU|Mate, Tinta y Disparate|bdd-pipeline) entry of cv.html names "(.+)"$/, run: (_, name, claim) => {
    if (!cvEntryText(name).includes(claim)) fail(`The entry does not name "${claim}"`);
  } },
  { pattern: /^the presidency entry of cv.html has no link$/, run: () => {
    if (cvEntry('presidency').querySelector('a')) fail('The presidency entry has a link');
  } },
  { pattern: /^the pizza venture entry of cv.html does not name "(.+)"$/, run: (_, example) => {
    // The example must be a real one from the panel's copy, so a misspelt example cannot pass by being absent.
    if (!JSON.stringify(panel('pizzas')).includes(example)) fail(`"${example}" is not an example of the panel`);
    if (cvEntryText('pizza venture').includes(example)) fail(`The entry names "${example}"`);
  } },
  { pattern: /^cv.pdf says what the (pizza venture|presidency|FAU|Mate, Tinta y Disparate) entry of cv.html says$/, run: (_, name) => {
    const entry = cvEntry(name);
    const pdf = words(execFileSync('pdftotext', [DELIVERY.cvPdf, '-'], { encoding: 'utf8' }));
    const mini = entry.classList.contains('mini-card');
    for (const part of [entry.querySelector(TITLES), entry.querySelector('.entry-meta'), ...Array.from(entry.querySelectorAll(mini ? '.mini-year, p' : 'li'))].filter(Boolean)) {
      const text = words(part?.textContent ?? '');
      if (!text || !pdf.includes(text)) fail(`cv.pdf does not say "${text}"`);
    }
  } },
  { pattern: /^cv.pdf is two A4 pages$/, run: () => {
    const info = execFileSync('pdfinfo', [DELIVERY.cvPdf], { encoding: 'utf8' });
    if (Number(/^Pages:\s+(\d+)/m.exec(info)?.[1]) !== 2) fail(`cv.pdf is not two pages: ${/^Pages:.*$/m.exec(info)?.[0]}`);
    const [width, height] = /^Page size:\s+([\d.]+) x ([\d.]+)/m.exec(info)?.slice(1).map(Number) ?? [0, 0];
    if (Math.abs(width - 595.28) > 2 || Math.abs(height - 841.89) > 2) fail(`cv.pdf pages are ${width} x ${height} pt, not A4`);
  } },

  { pattern: /^the Tareas Hogar repository link (\S+) is shown alone$/, run: (w, address) => {
    const link = query(w, `#neurohogar a[href="${address}"]`);
    if (!shownElement(w.sheet, link, w.media)) fail('The repository link is not shown');
    if (w.document.querySelector('#neurohogar .note')) fail('The panel has a note');
  } },
  { pattern: /^nothing that drops on phones is hidden$/, run: (w) => {
    for (const name of [...PHONE_DROPS, ...SHORT_PHONE_DROPS]) if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is hidden`);
  } },
  { pattern: /^nothing that drops only on the short phone is hidden$/, run: (w) => {
    for (const name of SHORT_PHONE_DROPS) if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is hidden`);
  } },
  // The drawing of the case stays hidden from screen readers (bdd-pipeline case 8), so the role lines are
  // looked for as text anywhere in the panel that assistive technology reaches, not inside the drawing.
  { pattern: /^the line saying what each bdd-pipeline role does is still read by screen readers$/, run: (w) => {
    const code: Language = root(w).lang === 'en' ? 'en' : 'es';
    const roles = panel('bdd-pipeline').loop.phases.flatMap((phase: { roles: { id: string; does: Record<Language, string> }[] }) => phase.roles);
    if (!roles.length) fail('The case has no roles');
    const holders = Array.from(query(w, '#bdd-pipeline').querySelectorAll('*'));
    for (const item of roles) {
      const line = words(item.does[code]);
      const deepest = holders.filter((el) => words(el.textContent ?? '').includes(line)
        && !Array.from(el.children).some((child) => words(child.textContent ?? '').includes(line)));
      if (!deepest.some((el) => inAccessibilityTree(w.sheet, el, w.media))) fail(`The line of ${item.id} ("${line}") is not read by screen readers`);
    }
  } },
  { pattern: /^the (?!line saying what each bdd-pipeline role does is still)(.+) is still read by screen readers$/, run: (w, name) => {
    const found = piece(w.document, name);
    if (!pieceInAccessibilityTree(w.sheet, found, w.media)) fail(`${name} is not read by screen readers`);
    if (/ (descriptions?|text alternative)$/.test(name) && found.elements!.some((item) => !item.getAttribute('alt'))) fail(`${name} has no text`);
  } },
  { pattern: /^the (.+) is hidden from screen readers$/, run: (w, name) => {
    const found = piece(w.document, name);
    if (found.elements!.some((item) => inAccessibilityTree(w.sheet, item, w.media))) fail(`${name} is read by screen readers`);
  } },
  { pattern: /^the (.+) stands still$/, run: (w, name) => {
    const still = (nodes: Element[]) => {
      if (!nodes.length) fail(`No ${name} on the page`);
      for (const node of nodes) if (animates(w.sheet, node, w.media)) fail(`${name} moves (${node.outerHTML.slice(0, 50)})`);
    };
    const all = (selector: string) => Array.from(w.document.querySelectorAll(selector));
    if (name === 'gate pulse of the bdd-pipeline case') {
      // The pulse belongs to a gate while its role works or waits for a stronger model.
      for (const row of caseRows(w)) {
        const before = row.dataset.state;
        for (const state of ['working', 'escalate']) { row.dataset.state = state; still([row.querySelector('.gate')!]); }
        row.dataset.state = before;
      }
    } else still(all({
      fan: '.fan',
      'NAS disk light': '.tower .disk',
      'golden diagonal': '.seam .bolt, .seam .bolt *',
      'plus on the golden diagonal': '.seam .plus'
    }[name] ?? fail(`Unknown piece "${name}"`)));
  } },
  { pattern: /^the Germinator panel shows its six phone captures at once$/, run: (w) => {
    const captures = Array.from(w.document.querySelectorAll('#proyectos [data-role="zoom"]'));
    if (captures.length !== 6) fail(`${captures.length} captures`);
    for (const capture of captures) if (!shownElement(w.sheet, capture, w.media)) fail(`${capture.getAttribute('aria-label')} is not shown`);
  } },
  { pattern: /^no Germinator capture alternates, fades or pauses$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('#proyectos, #proyectos *'))) {
      if (animates(w.sheet, node, w.media)) fail(`${node.className || node.tagName} in the Germinator panel moves`);
    }
  } },
  { pattern: /^Germinator capture (.+) in Tab order is the screenshot "(.+)"$/, run: (w, position, description) => {
    const order = Array.from(w.document.querySelectorAll('#proyectos [data-role="zoom"]')).filter((item) => reachableByTab(w.sheet, item, w.media));
    if (order.length !== 6) fail(`Tab reaches ${order.length} captures`);
    if (order[Number(position) - 1] !== screenshotButton(w, description)) fail(`Capture ${position} is ${order[Number(position) - 1]?.getAttribute('aria-label')}`);
  } },

  // ---------- The Student Union classes taught ----------

  { pattern: /^the Centro de Estudiantes panel has (.+) course headings$/, run: (w, count) => {
    const found = courseHeadings(w).length;
    if (found !== Number(count)) fail(`${found} course headings`);
  } },
  { pattern: /^course heading (.+) of the Centro de Estudiantes panel reads "(.+)"$/, run: (w, position, heading) => {
    const read = words(courseHeading(w, position).textContent ?? '');
    if (read !== heading) fail(`The course heading reads "${read}"`);
  } },
  { pattern: /^course heading (.+) of the Centro de Estudiantes panel links "(.+)" to (\S+)$/, run: (w, position, title, address) => {
    const links = Array.from(courseHeading(w, position).querySelectorAll('a'));
    if (links.length !== 1) fail(`The course heading holds ${links.length} links`);
    if (words(links[0].textContent ?? '') !== title) fail(`The link reads "${links[0].textContent}"`);
    if (links[0].getAttribute('href') !== address) fail(`The link goes to ${links[0].getAttribute('href')}`);
  } },
  { pattern: /^course heading (.+) of the Centro de Estudiantes panel has (.+) class frames under it$/, run: (w, position, frames) => {
    const row = courseHeading(w, position).parentElement as Element;
    const found = row.querySelectorAll('[data-role="zoom"]').length;
    if (found !== Number(frames)) fail(`${found} class frames under course heading ${position}`);
  } },
  { pattern: /^class frame (.+) of the Centro de Estudiantes panel is a screenshot button for "(.+)" captioned "(.+)"$/, run: (w, position, description, caption) => {
    const button = classFrame(w, position);
    if (button.tagName !== 'BUTTON') fail(`The frame is a ${button.tagName}`);
    const code: Language = root(w).lang === 'en' ? 'en' : 'es';
    if (button.getAttribute('aria-label') !== `${UI.viewer.open[code]}: ${description}`) fail(`The frame is labelled "${button.getAttribute('aria-label')}"`);
    if (button.querySelector('img')?.getAttribute('alt') !== description) fail(`The frame is described "${button.querySelector('img')?.getAttribute('alt')}"`);
    const read = words(button.closest('figure')?.querySelector('figcaption')?.textContent ?? '');
    if (read !== caption) fail(`The frame is captioned "${read}"`);
  } },
  { pattern: /^the (.+) class frames of the Centro de Estudiantes panel are shown$/, run: (w, count) => {
    const frames = classFrames(w);
    if (frames.length !== Number(count)) fail(`${frames.length} class frames`);
    for (const frame of frames) if (!shownElement(w.sheet, frame, w.media)) fail(`${frame.getAttribute('aria-label')} is not shown`);
  } },
  { pattern: /^every class frame of the Centro de Estudiantes panel has a touch target of at least 44 by 44 pixels$/, run: (w) => {
    const px = (node: Element, property: string) => {
      const value = w.sheet.value(node, property, w.media)?.trim();
      return /^\d+(\.\d+)?px$/.test(value ?? '') ? parseFloat(value!) : undefined;
    };
    const frames = classFrames(w);
    for (const frame of frames) {
      const img = frame.querySelector('img') as Element;
      for (const [axis, minimum, size] of [['width', 'min-width', 'width'], ['height', 'min-height', 'height']]) {
        const declared = [frame, img].flatMap((node) => [px(node, minimum), px(node, size)]).filter((value) => value !== undefined) as number[];
        // Below 44px nothing makes the box bigger; a declared 44px or more is the touch target on a phone.
        if (declared.some((value) => value < 44)) fail(`${frame.getAttribute('aria-label')} is ${Math.min(...declared)}px ${axis}`);
        if (w.media.width > 719) continue;
        const fills = [frame, img].some((node) => /%$/.test(w.sheet.value(node, size, w.media)?.trim() ?? ''));
        // The width of a frame that fills its column: the screen shared by the frames of one row, less the card's room.
        const perRow = Math.max(...courseHeadings(w).map((heading) => (heading.parentElement as Element).querySelectorAll('[data-role="zoom"]').length));
        if (axis === 'width' && !declared.length && fills && (w.media.width - 64) / perRow >= 44) continue;
        if (!declared.some((value) => value >= 44)) fail(`${frame.getAttribute('aria-label')} declares no ${axis} of 44px on a phone`);
      }
    }
  } },
  { pattern: /^I focus class frame (.+) of the Centro de Estudiantes panel$/, run: (w, position) => {
    w.focused = classFrame(w, position);
    w.focused.focus();
  } },
  { pattern: /^the (.+) is shown$/, run: (w, name) => {
    if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is not shown`);
  } },
  { pattern: /^screen readers get both course headings of the Centro de Estudiantes panel with their links and meta$/, run: (w) => {
    const code: Language = root(w).lang === 'en' ? 'en' : 'es';
    const courses = panel('leadership').lessons as { title: Record<Language, string>; meta: Record<Language, string>; link: string }[];
    const headings = courseHeadings(w);
    if (headings.length !== courses.length) fail(`${headings.length} course headings`);
    headings.forEach((heading, i) => {
      const link = heading.querySelector('a') ?? fail(`Course heading ${i + 1} has no link`);
      if (link.getAttribute('href') !== courses[i].link) fail(`Course heading ${i + 1} links to ${link.getAttribute('href')}`);
      const text = words(heading.textContent ?? '');
      if (!text.includes(courses[i].title[code]) || !text.includes(courses[i].meta[code])) fail(`Course heading ${i + 1} reads "${text}"`);
      for (const node of [heading, ...Array.from(heading.querySelectorAll('*'))]) {
        if (!inAccessibilityTree(w.sheet, node, w.media)) fail(`Part of course heading ${i + 1} is not read by screen readers`);
      }
    });
  } },
  { pattern: /^screen readers get the description and caption of every class frame of the Centro de Estudiantes panel$/, run: (w) => {
    const code: Language = root(w).lang === 'en' ? 'en' : 'es';
    const shots = (panel('leadership').lessons as { shots: { alt: Record<Language, string>; caption: Record<Language, string> }[] }[]).flatMap((course) => course.shots);
    const frames = classFrames(w);
    if (frames.length !== shots.length) fail(`${frames.length} class frames`);
    frames.forEach((frame, i) => {
      const img = frame.querySelector('img') as Element;
      const caption = frame.closest('figure')?.querySelector('figcaption') ?? fail(`Class frame ${i + 1} has no caption`);
      if (!inAccessibilityTree(w.sheet, frame, w.media) || !inAccessibilityTree(w.sheet, img, w.media)) fail(`Class frame ${i + 1} is not read by screen readers`);
      if (img.getAttribute('alt') !== shots[i].alt[code]) fail(`Class frame ${i + 1} is described "${img.getAttribute('alt')}"`);
      if (!inAccessibilityTree(w.sheet, caption, w.media)) fail(`The caption of class frame ${i + 1} is not read by screen readers`);
      if (words(caption.textContent ?? '') !== shots[i].caption[code]) fail(`Class frame ${i + 1} is captioned "${caption.textContent}"`);
    });
  } },
  { pattern: /^the Centro de Estudiantes panel embeds no video player$/, run: (w) => {
    const found = panelNode(w, 'Centro de Estudiantes').querySelector('iframe, video, embed, object');
    if (found) fail(`The panel embeds a ${found.tagName.toLowerCase()}`);
  } },
  { pattern: /^every class frame of the Centro de Estudiantes panel is a file in assets\/site$/, run: (w) => {
    const frames = classFrames(w);
    if (!frames.length) fail('No class frames');
    for (const frame of frames) {
      const img = frame.querySelector('img') as Element;
      const files = [img.getAttribute('src') ?? '', ...(img.getAttribute('srcset') ?? '').split(',').map((part) => part.trim().split(/\s+/)[0]).filter(Boolean)];
      for (const file of files) if (!/^assets\/site\/[^/:]+$/.test(file)) fail(`${file} is not a relative file in assets/site`);
    }
  } },

  // ---------- The screenshot viewer ----------

  { pattern: /^I activate the screenshot "(.+)"$/, run: (w, description) => {
    const button = screenshotButton(w, description);
    button.focus();
    button.click();
  } },
  { pattern: /^I activate the viewer's "(.+)" button$/, run: (w, mark) => {
    const role = { '+': 'viewer-zoom-in', '−': 'viewer-zoom-out', '×': 'viewer-close' }[mark] ?? fail(`No viewer button "${mark}"`);
    click(w, role);
  } },
  { pattern: /^I press the "([^"]+)" key$/, run: (w, key) => press(w, key) },
  { pattern: /^I press the "([^"]+)" key until the zoom stops changing$/, run: (w, key) => {
    for (let count = 0; count < 50; count += 1) {
      const before = viewerZoom(w);
      press(w, key);
      if (viewerZoom(w) === before) return;
    }
    fail('The zoom never stops changing');
  } },
  { pattern: /^I double click the screenshot$/, run: (w) => {
    const picture = viewerImage(w);
    tap(w, picture, 400, 300);
    tap(w, picture, 400, 300, 120);
  } },
  { pattern: /^I tap beside the screenshot$/, run: (w) => tap(w, query(w, '[data-role="viewer-stage"]'), 5, 5) },
  { pattern: /^the viewer is open with the largest file of "(.+)" at 1x$/, run: (w, description) => {
    if (!viewerDialog(w).hasAttribute('open')) fail('The viewer is closed');
    const opened = widestFile(screenshotButton(w, description).querySelector('img')!);
    if (viewerImage(w).getAttribute('src') !== opened) fail(`Viewer shows ${viewerImage(w).getAttribute('src')}, not ${opened}`);
    if (viewerZoom(w) !== 1) fail(`Zoom is ${viewerZoom(w)}x`);
  } },
  { pattern: /^focus is on the viewer's × button$/, run: (w) => {
    if (w.document.activeElement?.getAttribute('data-role') !== 'viewer-close') fail('Focus is not on the × button');
  } },
  { pattern: /^the viewer shows the title "(.+)"$/, run: (w, title) => {
    if (words(query(w, '.viewer-title').textContent ?? '') !== title) fail(`Title is "${query(w, '.viewer-title').textContent}"`);
  } },
  { pattern: /^the viewer shows the hint "(.+)"$/, run: (w, hint) => {
    if (words(query(w, '.viewer-hint').textContent ?? '') !== hint) fail(`Hint is "${query(w, '.viewer-hint').textContent}"`);
  } },
  { pattern: /^the viewer's buttons are labelled "(.+)", "(.+)" and "(.+)"$/, run: (w, out, zoomIn, close) => {
    const labels = ['viewer-zoom-out', 'viewer-zoom-in', 'viewer-close'].map((role) => query(w, `[data-role="${role}"]`).getAttribute('aria-label'));
    if (JSON.stringify(labels) !== JSON.stringify([out, zoomIn, close])) fail(`Labels: ${labels}`);
  } },
  { pattern: /^the viewer's zoom is (.+)$/, run: (w, zoom) => {
    const scale = viewerZoom(w);
    const holds = zoom === 'between 1x and 4x' ? scale > 1 && scale < 4 : scale === Number(zoom.replace('x', ''));
    if (!holds) fail(`Zoom is ${scale}x, not ${zoom}`);
  } },
  { pattern: /^the viewer is closed$/, run: (w) => { if (viewerDialog(w).hasAttribute('open')) fail('The viewer is open'); } },
  { pattern: /^the viewer is still open$/, run: (w) => { if (!viewerDialog(w).hasAttribute('open')) fail('The viewer closed'); } },
  { pattern: /^focus is on the screenshot "(.+)"$/, run: (w, description) => {
    if (w.document.activeElement !== screenshotButton(w, description)) fail(`Focus is on ${w.document.activeElement?.outerHTML.slice(0, 60)}`);
  } },
  { pattern: /^the viewer's zoom changes without a transition$/, run: (w) => {
    if (viewerZoom(w) <= 1) fail('The zoom did not change');
    if (transitions(w.sheet, viewerImage(w), w.media)) fail('The zoom animates');
  } },

  { pattern: /^the (thumbnail|largest file|<[A-Za-z0-9_]+>) of "(.+)" has not arrived yet$/, run: (w, which, description) => w.network.hold(fileOfShot(w, which, description)) },
  { pattern: /^the (thumbnail|largest file|<[A-Za-z0-9_]+>) of "(.+)" arrives$/, run: (w, which, description) => {
    if (w.document.querySelector('.viewer-image')) beforeArrival.set(w, viewerLook(w));
    w.network.arrive(fileOfShot(w, which, description));
  } },
  { pattern: /^the largest file of "(.+)" fails to load$/, run: (w, description) => w.network.fail(fileOfShot(w, 'largest file', description)) },
  { pattern: /^the viewer shows the (thumbnail|largest file|<[A-Za-z0-9_]+>) of "(.+)"$/, run: (w, which, description) => {
    const expected = fileOfShot(w, which, description);
    const seen = paintedInViewer(w);
    if (seen !== expected) fail(`The viewer shows ${seen ?? 'no image'}, not the ${which} ${expected}`);
  } },
  { pattern: /^the viewer shows no image$/, run: (w) => {
    const seen = paintedInViewer(w);
    if (seen) fail(`The viewer shows ${seen}`);
  } },
  { pattern: /^the viewer's screenshot has the size of the largest file of "(.+)"$/, run: (w, description) => {
    const size = IMAGES[widestFile(screenshotButton(w, description).querySelector('img')!)!.split('/').pop()!] ?? fail('The largest file is not in IMAGES');
    const look = viewerLook(w);
    const px = (value: string) => /^([\d.]+)(px)?$/.exec(value.trim())?.[1];
    if (px(look.width) !== String(size.width) || px(look.height) !== String(size.height)) {
      fail(`The viewer image declares ${look.width || '?'} x ${look.height || '?'}, not ${size.width} x ${size.height}`);
    }
  } },
  { pattern: /^the change of file had no fade, animation or move$/, run: (w) => {
    const swap = w.network.swap() ?? fail('The viewer image never changed file');
    if (JSON.stringify(swap.before) !== JSON.stringify(swap.after)) fail(`The image changed from ${JSON.stringify(swap.before)} to ${JSON.stringify(swap.after)}`);
    if (transitions(w.sheet, viewerImage(w), w.media)) fail('The viewer image has a transition');
    if (animates(w.sheet, viewerImage(w), w.media)) fail('The viewer image has an animation');
    if (query(w, '[data-role="viewer-stage"]').dataset.animate === 'true') fail('The swap triggered the zoom animation');
  } },
  { pattern: /^the viewer has shown nothing but the (thumbnail|largest file|<[A-Za-z0-9_]+>) of "(.+)" since it opened$/, run: (w, which, description) => {
    const expected = fileOfShot(w, which, description);
    const other = w.network.shown().filter((file) => file !== null && file !== expected);
    if (other.length) fail(`The viewer showed ${other.join(', ')}`);
  } },
  { pattern: /^the viewer shows no notice$/, run: (w) => {
    const dialog = viewerDialog(w);
    const stray = Array.from(dialog.querySelectorAll('*')).filter((node) => node.children.length === 0 && (node.textContent ?? '').trim())
      .filter((node) => !node.matches('.viewer-title, .viewer-hint, .viewer-btn'));
    if (stray.length) fail(`The viewer shows ${stray.map((node) => words(node.textContent ?? '')).join(', ')}`);
    const stage = Array.from(query(w, '[data-role="viewer-stage"]').children);
    if (stage.some((node) => node !== viewerImage(w))) fail('The stage holds more than the screenshot');
    const file = w.network.fileOf(viewerImage(w));
    if (file && w.network.fate(file) === 'failed') fail('The viewer shows a broken image');
  } },
  { pattern: /^the viewer's zoom and position are as they were before the largest file arrived$/, run: (w) => {
    const before = beforeArrival.get(w) ?? fail('No view was recorded before the file arrived');
    if (viewerLook(w).transform !== before.transform) fail(`The view is "${viewerLook(w).transform}", it was "${before.transform}"`);
  } },
  { pattern: /^the viewer's label and its screenshot's description are "(.+)"$/, run: (w, description) => {
    const label = viewerDialog(w).getAttribute('aria-label');
    const alt = viewerImage(w).getAttribute('alt');
    if (label !== description || alt !== description) fail(`Label "${label}", description "${alt}"`);
  } },

  // ---------- The bdd-pipeline case ----------

  { pattern: /^(.+) of the bdd-pipeline panel comes on screen$/, run: (w, share) => {
    w.showShare('bdd-pipeline', SHARES[share] ?? fail(`Unknown share "${share}"`));
    record(w);
  } },
  { pattern: /^the bdd-pipeline panel leaves the screen$/, run: (w) => w.showShare('bdd-pipeline', 0) },
  { pattern: /^the bdd-pipeline case plays (\d+) steps$/, run: (w, count) => {
    for (let step = 0; step < Number(count); step += 1) {
      if (!w.runTimer()) fail('The case stopped playing');
      record(w);
    }
  } },
  { pattern: /^the bdd-pipeline case plays to its end$/, run: (w) => playToEnd(w) },
  { pattern: /^the bdd-pipeline case is (playing|finished|<state>)$/, run: (w, state) => {
    if (state !== 'finished' && state !== 'playing') fail(`Unknown case state "${state}"`);
    if (state === 'finished' && !finished(w)) fail(`The case is at ${JSON.stringify(snapshot(w).states)}`);
    if (state === 'playing' && (finished(w) || !w.timers.queue.length)) fail('The case is not playing');
  } },
  { pattern: /^every row of the bdd-pipeline case is green$/, run: (w) => { if (!finished(w)) fail(`Rows: ${JSON.stringify(snapshot(w).states)}`); } },
  { pattern: /^row (.+) of the bdd-pipeline case is (.+)$/, run: (w, position, name) => {
    const row = caseRows(w)[Number(position) - 1];
    if (row?.dataset.row !== (CASE_ROW_NAMES[name] ?? name)) fail(`Row ${position} is ${row?.dataset.row}`);
  } },
  { pattern: /^no row started before every row above it passed$/, run: (w) => {
    const order = caseRows(w).map((row) => row.dataset.row!);
    for (const { states } of logs.get(w) ?? []) {
      order.forEach((id, index) => {
        if (states[id] === 'pending') return;
        const open = order.slice(0, index).find((above) => states[above] !== 'pass');
        if (open) fail(`${id} started while ${open} was ${states[open]}`);
      });
    }
  } },
  { pattern: /^no gate passed work it had not just checked$/, run: (w) => {
    let before: Record<string, string> | undefined;
    for (const { states } of logs.get(w) ?? []) {
      for (const [id, state] of Object.entries(states)) {
        const was = before?.[id] ?? 'pending';
        if (state === 'pass' && was !== 'pass' && !['working', 'escalate'].includes(was)) fail(`${id} passed from ${was}`);
      }
      before = states;
    }
  } },
  { pattern: /^a stronger model took over only after a row's second failed gate$/, run: (w) => {
    const roles = new Set(caseRows(w).filter((row) => row.querySelector('code')).map((row) => row.dataset.row!));
    const failures: Record<string, number> = {};
    let before: Record<string, string> = {};
    for (const { states } of logs.get(w) ?? []) {
      for (const [id, state] of Object.entries(states)) {
        if (state === before[id]) continue;
        if (state === 'fail') failures[id] = (failures[id] ?? 0) + 1;
        if (state === 'escalate' && roles.has(id) && (failures[id] ?? 0) !== 2) fail(`${id} escalated after ${failures[id] ?? 0} failed gates`);
      }
      before = states;
    }
  } },
  { pattern: /^the bdd-pipeline case is at its first step$/, run: (w) => {
    const [first, ...rest] = caseRows(w);
    if (first.dataset.state === 'pending' || first.dataset.state === 'pass') fail(`The first row is ${first.dataset.state}`);
    if (rest.some((row) => row.dataset.state !== 'pending')) fail(`Rows: ${JSON.stringify(snapshot(w).states)}`);
  } },
  { pattern: /^the bdd-pipeline case holds the finished case before it starts over at its first step$/, run: (w) => {
    if (!finished(w)) fail('The case is not finished');
    if (w.timers.queue.length !== 1 || w.timers.queue[0].delay <= 0) fail('The finished case is not held');
    w.runTimer();
    const [first, ...rest] = caseRows(w);
    if (first.dataset.state === 'pending' || rest.some((row) => row.dataset.state !== 'pending')) fail(`It started over at ${JSON.stringify(snapshot(w).states)}`);
  } },
  { pattern: /^screen readers get every gate result of the bdd-pipeline case as text, in order$/, run: (w) => {
    // The results are the frames where a row's gate answers; a second visit plays the case through to list them.
    const played = createWorld();
    played.open();
    played.showShare('bdd-pipeline', 1);
    const results: string[] = [];
    let before = snapshot(played).states;
    while (!finished(played)) {
      if (!played.runTimer()) fail('The case stopped playing');
      const now = snapshot(played);
      if (Object.keys(now.states).some((id) => now.states[id] !== 'working' && now.states[id] !== before[id])) results.push(now.narration);
      before = now.states;
    }
    const listed = Array.from(w.document.querySelectorAll('#bdd-pipeline .sr-only li')).map((item) => words(item.textContent ?? ''));
    if (query(w, '#bdd-pipeline .sr-only').getAttribute('aria-hidden') === 'true') fail('The results are hidden from screen readers');
    if (!results.length || JSON.stringify(listed.map(unmark)) !== JSON.stringify(results.map(unmark))) fail(`Results: ${listed}`);
  } },
  { pattern: /^the bdd-pipeline case drawing and its narration line are hidden from screen readers$/, run: (w) => {
    for (const selector of ['#bdd-pipeline .loop', '#bdd-pipeline .narration']) {
      if (query(w, selector).getAttribute('aria-hidden') !== 'true') fail(`${selector} is read by screen readers`);
    }
  } },

  // ---------- The printable CV ----------

  { pattern: /^the masseur line of cv.html reads "(.+)"$/, run: (_, line) => {
    const read = masseurLine().textContent!.replace(/\s+/g, ' ').trim().replace(/^Masajista profesional:\s*/, '').replace(/\.$/, '');
    if (read !== line) fail(`The line reads "${read}"`);
  } },
  { pattern: /^the masseur line of cv.html has no link$/, run: () => { if (masseurLine().querySelector('a')) fail('The masseur line has a link'); } },
  { pattern: /^cv.pdf names Aguas Grandes in its masseur line$/, run: () => {
    const text = execFileSync('pdftotext', [DELIVERY.cvPdf, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
    const at = text.indexOf('Masajista profesional');
    if (at < 0 || !text.slice(at, at + 160).includes('Aguas Grandes')) fail('cv.pdf does not name Aguas Grandes in the masseur line');
  } },

  // ---------- Panel format (R31) ----------

  { pattern: /^both halves of the archnas and fan controller panel are labelled "(.+)"$/, run: (w, text) => {
    const labels = panelLabels(w, 'ventiladores');
    if (labels.length !== 2) fail(`${labels.length} labels in the archnas and fan controller panel`);
    for (const item of labels) if (words(item.textContent ?? '') !== text) fail(`A half is labelled "${words(item.textContent ?? '')}"`);
  } },
  { pattern: /^every project panel label has three parts joined by " · "$/, run: (w) => {
    for (const { id, item } of projectLabels(w)) {
      const parts = labelParts(item);
      if (parts.length !== 3 || parts.some((part) => !part)) fail(`The label of ${id} is "${words(item.textContent ?? '')}"`);
    }
  } },
  { pattern: /^the first part of every project panel label is the name of the panel's own chapter$/, run: (w) => {
    for (const { id, item } of projectLabels(w)) {
      const chapter = CHAPTER_OF[id];
      const name = CHAPTER_NAMES[chapter][pageLanguage(w)];
      if (labelParts(item)[0] !== name) fail(`The label of ${id} opens with "${labelParts(item)[0]}", not "${name}"`);
      const mark = item.querySelector('.chapter');
      if (mark?.getAttribute('data-chapter') !== chapter || words(mark.textContent ?? '') !== name) fail(`The chapter of ${id} is not marked as ${chapter}`);
    }
  } },
  { pattern: /^the second part of every project panel label is one of "(.+)"$/, run: (w, where) => {
    const allowed = where.split(', ');
    for (const { id, item } of projectLabels(w)) {
      if (!allowed.includes(labelParts(item)[1])) fail(`The label of ${id} says "${labelParts(item)[1]}" where it can say ${allowed}`);
    }
  } },
  { pattern: /^the third part of every project panel label is a four-digit year, or two such years joined by an en dash with the first earlier than the second$/, run: (w) => {
    for (const { id, item } of projectLabels(w)) {
      const years = /^(\d{4})(?:–(\d{4}))?$/.exec(labelParts(item)[2] ?? '') ?? fail(`The years of ${id} read "${labelParts(item)[2]}"`);
      if (years[2] && Number(years[1]) >= Number(years[2])) fail(`The years of ${id} are not in order`);
    }
  } },
  { pattern: /^the (.+) panel's label has the colour of the ([^ ']+) chapter$/, run: (w, name, chapter) => {
    const key = CHAPTERS[chapter] ?? fail(`Unknown chapter "${chapter}"`);
    const marks = panelLabels(w, panelId(name)).map((item) => item.querySelector('.chapter') ?? fail(`The label of ${name} marks no chapter`));
    if (!marks.length) fail(`${name} has no label`);
    for (const mark of marks) {
      if (mark.getAttribute('data-chapter') !== key) fail(`The label of ${name} is marked ${mark.getAttribute('data-chapter')}, not ${key}`);
      // One colour per chapter: shared by every label of it and told apart from the other chapters'.
      const mine = chapterColour(w, mark);
      for (const other of Array.from(w.document.querySelectorAll('.chapter[data-chapter]'))) {
        const same = other.getAttribute('data-chapter') === key;
        if (same !== (chapterColour(w, other) === mine)) fail(`${chapter} is ${mine} in ${name} but ${chapterColour(w, other)} in a ${other.getAttribute('data-chapter')} label`);
      }
    }
  } },
  { pattern: /^the progress bar takes the colour of the ([^ ']+) chapter$/, run: (w, chapter) => {
    const key = CHAPTERS[chapter] ?? fail(`Unknown chapter "${chapter}"`);
    const label = w.document.getElementById(w.viewport.panel)?.querySelector('.chapter') ?? fail(`The panel in view (${w.viewport.panel}) marks no chapter`);
    if (label.getAttribute('data-chapter') !== key) fail(`The panel in view is in the ${label.getAttribute('data-chapter')} chapter, not ${key}`);
    const shown = w.dom.window.getComputedStyle(label).color;
    if (!barColour(w) || barColour(w) !== shown) fail(`Bar colour is "${barColour(w)}", the chapter label's is "${shown}"`);
  } },
  { pattern: /^the progress bar takes the theme accent$/, run: (w) => {
    if (w.document.getElementById(w.viewport.panel)?.querySelector('.chapter, .kicker, .eyebrow')) fail(`${w.viewport.panel} has a label to lend its colour`);
    if (barColour(w)) fail(`The bar keeps the colour "${barColour(w)}" instead of the theme accent`);
  } },
  { pattern: /^the (.+) panel has no label$/, run: (w, name) => {
    const found = panelLabels(w, panelId(name));
    if (found.length) fail(`${name} carries the label "${words(found[0].textContent ?? '')}"`);
  } },
  { pattern: /^the skills panel's title is its only second-level heading and names the section$/, run: (w) => {
    const headings = Array.from(query(w, '#conocimientos').querySelectorAll('h2'));
    if (headings.length !== 1 || headings[0].id !== 'conocimientos-title') fail(`${headings.length} second-level headings`);
    const names = { es: /^con qué trabajo$/i, en: /^what i work with$/i };
    if (!names[pageLanguage(w)].test(words(headings[0].textContent ?? ''))) fail(`The title reads "${words(headings[0].textContent ?? '')}"`);
  } },
  { pattern: /^the (.+) panel has no place line and no note line$/, run: (w, name) => {
    const found = panelNode(w, name).querySelector('.place, .note');
    if (found) fail(`${name} has a ${found.className} line`);
  } },
  { pattern: /^the lead of the (.+) half of the archnas and fan controller panel reads "(.+)"$/, run: (w, half, text) => {
    const lead = query(w, `#ventiladores .half-${{ archnas: 'nas', 'fan controller': 'fan' }[half] ?? fail(`Unknown half "${half}"`)} .lead`);
    if (words(lead.textContent ?? '') !== text) fail(`The lead reads "${words(lead.textContent ?? '')}"`);
  } },
  { pattern: /^no panel lead says "(.+)"$/, run: (w, word) => {
    const leads = Array.from(w.document.querySelectorAll('.lead'));
    if (!leads.length) fail('The page has no panel leads');
    for (const lead of leads) if (words(lead.textContent ?? '').toLowerCase().includes(word.toLowerCase())) fail(`A lead says "${word}": ${words(lead.textContent ?? '')}`);
  } },

  // ---------- Generic panel steps ----------

  { pattern: /^the (.+) read, in order, "(.+)"$/, run: (w, name, items) => {
    const selector = ITEMS[name] ?? fail(`Unknown piece "${name}"`);
    const read = Array.from(w.document.querySelectorAll(selector)).map((node) => words(node.textContent ?? ''));
    if (JSON.stringify(read) !== JSON.stringify(items.split(', '))) fail(`The ${name} read ${JSON.stringify(read)}`);
  } },
  { pattern: /^the (.+) panel has no link$/, run: (w, name) => {
    const link = panelNode(w, name).querySelector('a');
    if (link) fail(`${name} has a link to ${link.getAttribute('href')}`);
  } },
  { pattern: /^the (.+) panel does not say "(.+)"$/, run: (w, name, text) => {
    if (words(panelNode(w, name).textContent ?? '').includes(text)) fail(`${name} says "${text}"`);
  } },
  { pattern: /^the (.+) is not a button that enlarges it$/, run: (w, name) => {
    for (const element of piece(w.document, name).elements ?? []) {
      if (element.closest('button, [data-role="zoom"]') || element.querySelector('button, [data-role="zoom"]')) fail(`${name} is a button that enlarges it`);
    }
  } },

  // ---------- The FAU panel (R32) ----------

  { pattern: /^the FAU checklist is titled "(.+)"$/, run: (w, heading) => {
    const read = words(query(w, '#fau .order figcaption').textContent ?? '');
    if (read !== heading) fail(`The checklist is titled "${read}"`);
  } },
  { pattern: /^the FAU checklist has (.+) rows$/, run: (w, count) => {
    const found = w.document.querySelectorAll('#fau .order li').length;
    if (found !== Number(count)) fail(`${found} rows`);
  } },
  { pattern: /^row (.+) of the FAU checklist reads "(.+)"$/, run: (w, position, row) => {
    const item = w.document.querySelectorAll('#fau .order li')[Number(position) - 1] ?? fail(`No row ${position}`);
    if (words(item.textContent ?? '') !== row) fail(`Row ${position} reads "${words(item.textContent ?? '')}"`);
  } },
  { pattern: /^every FAU tile has an SVG icon$/, run: (w) => {
    const tiles = Array.from(w.document.querySelectorAll('#fau .scope li'));
    if (tiles.length !== 4) fail(`${tiles.length} tiles`);
    for (const tile of tiles) if (!tile.querySelector('svg')) fail(`The tile "${words(tile.textContent ?? '')}" has no SVG icon`);
  } },
  { pattern: /^the FAU photo is captioned "(.+)" and described as "(.+)"$/, run: (w, callout, description) => {
    const photo = query(w, '#fau .bench-photo');
    const caption = words(photo.querySelector('figcaption')?.textContent ?? '');
    const alt = photo.querySelector('img')?.getAttribute('alt');
    if (caption !== callout) fail(`The photo is captioned "${caption}"`);
    if (alt !== description) fail(`The photo is described as "${alt}"`);
  } },
  { pattern: /^the FAU technical support panel states no count of machines$/, run: (w) => {
    const text = corpusOf(panelNode(w, 'FAU technical support'), true);
    const found = COUNT.exec(text);
    if (found) fail(`The panel says "${found[0]}": ${text.slice(Math.max(0, found.index - 30), found.index + 30)}`);
  } },
  { pattern: /^the page names "(.+)" only in the skills panel$/, run: (w, word) => {
    const where = Array.from(w.document.querySelectorAll('main > section')).filter((section) => corpusOf(section).includes(word)).map((section) => section.id);
    if (where.some((id) => id !== 'conocimientos')) fail(`The page names "${word}" in ${where}`);
  } },
  { pattern: /^screen readers get the FAU lead, checklist, chips and four tiles$/, run: (w) => {
    const fau = panel('fau');
    const lang = pageLanguage(w);
    const read = (selector: string) => Array.from(w.document.querySelectorAll(selector)).map((node) => {
      if (!inAccessibilityTree(w.sheet, node, w.media)) fail(`${selector} is not read by screen readers`);
      return words(node.textContent ?? '');
    });
    const same = (found: string[], expected: string[], what: string) => { if (JSON.stringify(found) !== JSON.stringify(expected)) fail(`${what} reads ${JSON.stringify(found)}`); };
    same(read('#fau .lead'), [fau.lead[lang]], 'The lead');
    same(read('#fau .order li'), fau.checklist.rows.map((row: Record<Language, string>) => row[lang]), 'The checklist');
    same(read('#fau .chips li'), fau.tags.map((tag: Record<Language, string>) => tag[lang]), 'The chips');
    same(read('#fau .scope li'), fau.tiles.map((tile: { name: Record<Language, string> }) => tile.name[lang]), 'The tiles');
  } },
  { pattern: /^screen readers get the FAU photo's description and its callout$/, run: (w) => {
    const fau = panel('fau');
    const lang = pageLanguage(w);
    const img = query(w, '#fau .bench-photo img');
    const callout = query(w, '#fau .callout');
    if (img.getAttribute('alt') !== fau.photo.alt[lang] || !inAccessibilityTree(w.sheet, img, w.media)) fail('The photo description is not read by screen readers');
    if (words(callout.textContent ?? '') !== fau.photo.caption[lang] || !inAccessibilityTree(w.sheet, callout, w.media)) fail('The callout is not read by screen readers');
  } },

  // ---------- Mate, Tinta y Disparate (R35) ----------

  { pattern: /^the Mate, Tinta y Disparate panel's only link reads "(.+)"$/, run: (w, text) => {
    const links = Array.from(query(w, '#disparate').querySelectorAll('a'));
    if (links.length !== 1) fail(`The panel has ${links.length} links`);
    if (words(links[0].textContent ?? '') !== text) fail(`The link reads "${words(links[0].textContent ?? '')}"`);
  } },
  { pattern: /^the Mate, Tinta y Disparate panel shows (.+) captures of the site, each with an empty text alternative$/, run: (w, count) => {
    const captures = piece(w.document, 'Mate, Tinta y Disparate captures').elements!;
    if (captures.length !== Number(count)) fail(`${captures.length} captures`);
    for (const capture of captures) if (capture.getAttribute('alt') !== '') fail(`A capture is described as "${capture.getAttribute('alt')}"`);
  } },
  { pattern: /^no capture of the Mate, Tinta y Disparate panel is a button that enlarges it$/, run: (w) => {
    if (query(w, '#disparate').querySelector('button, [data-role="zoom"]')) fail('The panel has a button');
    for (const capture of piece(w.document, 'Mate, Tinta y Disparate captures').elements!) if (capture.closest('button, a')) fail('A capture is inside a control');
  } },

  // ---------- Curso Inicial (R37) ----------

  { pattern: /^the Curso Inicial window frame holds only the capture of the original app$/, run: (w) => {
    const frame = query(w, '#curso-inicial .browser');
    const content = Array.from(frame.children).filter((child) => !child.matches('.bar'));
    if (content.length !== 1 || !content[0].matches('button[data-role="zoom"]')) fail(`The frame holds ${content.map((child) => child.tagName)} besides its bar`);
    const images = Array.from(frame.querySelectorAll('img'));
    if (images.length !== 1 || images[0].getAttribute('src') !== panel('curso-inicial').shots[0].src) fail('The frame does not hold the capture alone');
    const rebuilt = frame.querySelector('table, tr, td, ul, ol, dl, h1, h2, h3, h4, h5, h6, form, input, select, canvas, [class*="week"], [class*="grid"], [class*="class"]');
    if (rebuilt) fail(`The frame holds a ${rebuilt.tagName.toLowerCase()} of its own`);
  } },
  // The step writes the label as "<label>: <description>"; each part is its own column of the examples.
  { pattern: /^the Curso Inicial capture is a button labelled "(.+): (.+)"$/, run: (w, label, description) => {
    const buttons = Array.from(w.document.querySelectorAll('#curso-inicial [data-role="zoom"]'));
    if (buttons.length !== 1 || buttons[0].tagName !== 'BUTTON') fail(`${buttons.length} capture buttons`);
    if (buttons[0].getAttribute('aria-label') !== `${label}: ${description}`) fail(`The capture is labelled "${buttons[0].getAttribute('aria-label')}"`);
  } },
  { pattern: /^the Curso Inicial capture is described as "(.+)"$/, run: (w, description) => {
    const alt = query(w, '#curso-inicial [data-role="zoom"] img').getAttribute('alt');
    if (alt !== description) fail(`The capture is described as "${alt}"`);
  } },
  { pattern: /^the Curso Inicial capture is shown whole$/, run: (w) => {
    const button = query(w, '#curso-inicial [data-role="zoom"]');
    const img = query(w, '#curso-inicial [data-role="zoom"] img');
    const frame = query(w, '#curso-inicial .browser');
    const get = (node: Element, property: string) => w.sheet.value(node, property, w.media)?.trim();
    if (['cover', 'none', 'scale-down'].includes(get(img, 'object-fit') ?? '')) fail(`The capture is ${get(img, 'object-fit')}`);
    if (get(img, 'object-position')) fail(`The capture is cropped with object-position ${get(img, 'object-position')}`);
    const fixed = (value: string | undefined) => value !== undefined && !['auto', 'none', 'initial', 'unset', 'inherit'].includes(value) && !/%$/.test(value);
    for (const node of [img, button, frame]) {
      if (fixed(get(node, 'max-height')) || (node !== img && fixed(get(node, 'height')))) fail(`${node.className || node.tagName} clips the capture to a height`);
    }
    // Its box keeps the file's own ratio: a height that follows the width, or the ratio declared.
    const size = IMAGES[(img.getAttribute('src') ?? '').split('/').pop()!] ?? fail('The capture is not in IMAGES');
    const ratio = get(img, 'aspect-ratio');
    if (fixed(get(img, 'height'))) fail(`The capture has a fixed height ${get(img, 'height')}`);
    if (ratio && ratio !== 'auto') {
      const [a, b] = ratio.split('/').map((part) => parseFloat(part));
      if (Math.abs(a / (b ?? 1) - size.width / size.height) > 0.01) fail(`The capture's aspect ratio is ${ratio}`);
    } else if (Number(img.getAttribute('width')) / Number(img.getAttribute('height')) !== size.width / size.height) {
      fail('The capture declares neither the aspect ratio nor the width and height of its file');
    }
    if (!isShown(w.sheet, { elements: [button, img] }, w.media)) fail('The capture is not shown');
  } },
  { pattern: /^the Curso Inicial seal reads "(.+)"$/, run: (w, seal) => {
    const node = query(w, '#curso-inicial .seal');
    const read = node.getAttribute('alt') ?? words(node.textContent ?? '');
    if (read !== seal) fail(`The seal reads "${read}"`);
  } },

  // ---------- Restobar Friends (R38) ----------

  { pattern: /^the Restobar Friends photo is an image with an empty text alternative, not a background$/, run: (w) => {
    const frame = query(w, '#friends .rb-frame');
    const images = Array.from(frame.querySelectorAll('img'));
    if (images.length !== 1) fail(`${images.length} images in the photo frame`);
    if (images[0].getAttribute('alt') !== '') fail(`The photo is described as "${images[0].getAttribute('alt')}"`);
    for (const node of [frame, images[0], query(w, '#friends')]) {
      if (/url\(/.test(`${w.sheet.value(node, 'background', w.media) ?? ''} ${w.sheet.value(node, 'background-image', w.media) ?? ''}`)) fail(`${node.className || node.tagName} paints the photo as a background`);
    }
  } },

  // ---------- The skills panel (R39) ----------

  { pattern: /^the skills panel has one row per field, each with the field's name and its tools$/, run: (w) => {
    const lang = pageLanguage(w);
    const groups = panel('conocimientos').groups as { title: Record<Language, string>; items: Record<Language, string>[] }[];
    const rows = Array.from(w.document.querySelectorAll('#conocimientos .sk-rows > div'));
    if (rows.length !== groups.length) fail(`${rows.length} rows for ${groups.length} fields`);
    rows.forEach((row, index) => {
      if (words(row.querySelector('dt')?.textContent ?? '') !== groups[index].title[lang]) fail(`Row ${index + 1} is named "${row.querySelector('dt')?.textContent}"`);
      const tools = Array.from(row.querySelectorAll('dd > *')).map((tool) => words(tool.textContent ?? ''));
      if (JSON.stringify(tools) !== JSON.stringify(groups[index].items.map((item) => item[lang]))) fail(`Row ${index + 1} lists ${JSON.stringify(tools)}`);
    });
  } },
  { pattern: /^every tool of the skills panel is in the accent colour, none highlighted over the others$/, run: (w) => {
    const tools = skillTools(w);
    const accent = words(w.sheet.resolve(tools[0], 'var(--accent)', w.media)).toLowerCase();
    const looks = new Set(tools.map((tool) => JSON.stringify({
      colour: words(w.sheet.resolve(tool, w.sheet.inherited(tool, 'color', w.media) ?? '', w.media)).toLowerCase(),
      weight: fontFace(w, tool, 'font-weight'), size: words(w.sheet.resolve(tool, w.sheet.inherited(tool, 'font-size', w.media) ?? '', w.media))
    })));
    if (looks.size !== 1) fail(`The tools are drawn ${looks.size} ways: ${[...looks]}`);
    const { colour } = JSON.parse([...looks][0]);
    if (colour !== accent) fail(`The tools are ${colour}, the accent is ${accent}`);
  } },
  { pattern: /^the tools of the skills panel sit three per row in fixed aligned columns, never wrapping inside a tool name$/, run: (w) => {
    for (const tool of skillTools(w)) {
      const grid = tool.parentElement as Element;
      if (!/grid$/.test(w.sheet.value(grid, 'display', w.media)?.trim() ?? '')) fail(`The tools of "${words(grid.parentElement?.textContent ?? '').slice(0, 20)}" are not in a grid`);
      const columns = w.sheet.resolve(grid, w.sheet.value(grid, 'grid-template-columns', w.media) ?? '', w.media).trim();
      const three = /^repeat\(\s*3\s*,/.test(columns) || columns.split(/\s+(?![^(]*\))/).filter(Boolean).length === 3;
      if (!three) fail(`The columns are "${columns}", not three`);
      if (w.sheet.inherited(tool, 'white-space', w.media)?.trim() !== 'nowrap') fail(`"${tool.textContent}" can wrap`);
    }
  } },

  // ---------- The bdd-pipeline logo (R40) ----------

  { pattern: /^the bdd-pipeline insignia sits above the bdd-pipeline panel's title$/, run: (w) => {
    if (logo(w.document, LOGO_ID).nextElementSibling !== query(w, '#bdd-pipeline-title')) fail('The insignia does not come right before the title');
  } },
  { pattern: /^the bdd-pipeline insignia is named "bdd-pipeline"$/, run: (w) => {
    const insignia = logo(w.document, LOGO_ID);
    if (insignia.getAttribute('role') !== 'img' || insignia.getAttribute('aria-label') !== 'bdd-pipeline') fail(`The insignia is ${insignia.getAttribute('role')} "${insignia.getAttribute('aria-label')}"`);
  } },
  { pattern: /^the built-with mark of the (.+) panel sits (at the end of its title|at its bottom right|<place>)$/, run: (w, name, place) => {
    const mark = logo(w.document, `built-with mark of the ${name} panel`);
    const id = panelId(name);
    const title = w.document.getElementById(`${id}-title`) ?? fail(`${name} has no title`);
    if (place !== 'at the end of its title' && place !== 'at its bottom right') fail(`Unknown place "${place}"`);
    if (place === 'at the end of its title') {
      // A title that ends in an emphasised part carries the mark inside it, as its last child, with nothing readable after it.
      const kids = Array.from(title.childNodes);
      const em = Array.from(title.children).filter((child) => child.tagName === 'EM').at(-1);
      const endsInEm = !!em && !kids.slice(kids.indexOf(em) + 1).some((node) => node !== mark && words(node.textContent ?? ''));
      const holder = endsInEm ? em! : title;
      if (mark.parentElement !== holder) fail(`The mark is not the end of ${endsInEm ? "the title's last emphasis" : 'the title'}`);
      const after = Array.from(holder.childNodes).slice(Array.from(holder.childNodes).indexOf(mark) + 1);
      if (after.some((node) => node.nodeType === 1 || words(node.textContent ?? ''))) fail('Something follows the mark in the title');
      return;
    }
    if (title.contains(mark)) fail(`The ${name} mark is in the title`);
    let positioned = false;
    for (let node: Element | null = mark; node && node.id !== id; node = node.parentElement) {
      const declares = (property: string) => w.sheet.value(node!, property, w.media) !== undefined;
      if (declares('right') && declares('bottom') && ['absolute', 'fixed'].includes(w.sheet.value(node, 'position', w.media) ?? '')) positioned = true;
    }
    if (!positioned) fail(`The ${name} mark is not positioned with right and bottom`);
  } },
  { pattern: /^the built-with mark of the (.+) panel is named "(.+)" with the same tooltip$/, run: (w, name, text) => {
    const mark = logo(w.document, `built-with mark of the ${name} panel`);
    if (mark.getAttribute('role') !== 'img' || mark.getAttribute('aria-label') !== text) fail(`The mark is named "${mark.getAttribute('aria-label')}"`);
    if (mark.getAttribute('title') !== text) fail(`The tooltip is "${mark.getAttribute('title')}"`);
  } },
  { pattern: /^the page carries (.+) built-with marks$/, run: (w, count) => {
    const found = Array.from(w.document.querySelectorAll('.bdd-mark')).filter((mark) => !mark.classList.contains('insignia')).length;
    if (found !== Number(count)) fail(`${found} built-with marks`);
  } },
  { pattern: /^the bdd-pipeline insignia is shown (.+)px wide$/, run: (w, width) => logoSize(w, logo(w.document, LOGO_ID), Number(width)) },
  // The three marks in the titles; the hero's quality seal has its own size (R40).
  { pattern: /^every built-with mark of a project panel is shown (.+)px wide$/, run: (w, width) => {
    const marks = Array.from(w.document.querySelectorAll('.bdd-mark')).filter((mark) => !mark.classList.contains('insignia') && !mark.closest('#hero'));
    if (marks.length !== 3) fail(`${marks.length} built-with marks in project panels`);
    for (const mark of marks) logoSize(w, mark, Number(width));
  } },
  { pattern: /^the built-with mark of the hero panel is shown (.+)px wide$/, run: (w, width) => logoSize(w, logo(w.document, 'built-with mark of the hero panel'), Number(width)) },
  { pattern: /^the built-with mark of the hero panel casts (a soft shadow|no shadow)$/, run: (w, shadow) => {
    const mark = logo(w.document, 'built-with mark of the hero panel');
    // The shadow can sit on the seal, on its plate images or on what holds it inside the hero.
    const holders: Element[] = [mark, ...Array.from(mark.querySelectorAll('img'))];
    for (let node = mark.parentElement; node && node.id !== 'hero'; node = node.parentElement) holders.push(node);
    const blurs = holders.flatMap((node) => ['filter', 'box-shadow'].map((property) => shadowBlur(w.sheet.value(node, property, w.media)))).filter((blur) => blur !== undefined);
    if (shadow === 'no shadow' && blurs.length) fail('The seal casts a shadow');
    if (shadow === 'a soft shadow' && !blurs.some((blur) => blur! > 0)) fail('The seal casts no soft shadow');
  } },
  { pattern: /^the built-with mark of the hero panel sits clear of every text and button of the hero$/, run: (w) => sealIsClear(w) },
  { pattern: /^the (.+) shows the (.+) plate$/, run: (w, name, plate) => {
    const shown = platesShown(w, logo(w.document, name));
    const expected = { light: LIGHT_PLATE, dark: DARK_PLATE }[plate] ?? fail(`Unknown plate "${plate}"`);
    if (shown.length !== 1 || shown[0] !== expected) fail(`The ${name} shows ${JSON.stringify(shown)}, not ${expected}`);
  } },
  { pattern: /^the (.+) is printed with the dark plate$/, run: (w, name) => {
    const mark = logo(w.document, name);
    if (!shownElement(w.sheet, mark, w.media)) fail(`The ${name} is not printed`);
    const shown = platesShown(w, mark);
    if (shown.length !== 1 || shown[0] !== DARK_PLATE) fail(`The ${name} prints ${JSON.stringify(shown)}`);
  } },
  { pattern: /^no bdd-pipeline logo is a link or inside one$/, run: (w) => {
    for (const mark of allLogos(w)) if (mark.closest('a') || mark.querySelector('a')) fail('A logo is a link');
  } },
  { pattern: /^no bdd-pipeline logo is a button that enlarges it$/, run: (w) => {
    for (const mark of allLogos(w)) if (mark.closest('button, [data-role="zoom"]') || mark.querySelector('button, [data-role="zoom"]')) fail('A logo is a button');
  } },
  { pattern: /^screen readers get the bdd-pipeline insignia as "bdd-pipeline" and every built-with mark as "(.+)"$/, run: (w, name) => {
    const marks = Array.from(w.document.querySelectorAll('.bdd-mark')).filter((mark) => !mark.classList.contains('insignia'));
    if (marks.length !== 4) fail(`${marks.length} built-with marks`);
    const named: [Element, string][] = [[logo(w.document, LOGO_ID), 'bdd-pipeline'], ...marks.map((mark): [Element, string] => [mark, name])];
    for (const [mark, expected] of named) {
      if (mark.getAttribute('role') !== 'img' || mark.getAttribute('aria-label') !== expected) fail(`A logo is named "${mark.getAttribute('aria-label')}", not "${expected}"`);
      if (!inAccessibilityTree(w.sheet, mark, w.media)) fail(`"${expected}" is not read by screen readers`);
      for (const img of Array.from(mark.querySelectorAll('img'))) if (img.getAttribute('alt') !== '') fail('A logo image has a text alternative of its own');
    }
  } },
  // ---------- The hero seal's neighbours and the bdd-pipeline panel in the logo's identity (R40, D40, D41) ----------

  { pattern: /^the bdd-pipeline panel's ground is the slate #020617 with a #1e293b glow in both themes$/, run: (w) => {
    const ground = query(w, '#bdd-pipeline');
    inBothThemes(w, () => {
      const names = hexes(coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, ground, property)).join(' ')));
      for (const colour of ['#020617', '#1e293b']) if (!names.includes(colour)) fail(`The panel's ground names ${JSON.stringify(names)}, not ${colour}`);
    });
  } },
  { pattern: /^the (.+) of the bdd-pipeline panel is marked in the emerald #34d399$/, run: (w, part) => {
    const marks = MARKS[part] ?? fail(`Unknown part "${part}"`);
    const found = marks.map(({ selector, groups }) => {
      const nodes = Array.from(w.document.querySelectorAll(`#bdd-pipeline ${selector}`));
      if (!nodes.length) return [false];
      return nodes.map((node) => groups.some((group) => {
        const property = group.find((name) => (name === 'color' ? w.sheet.inherited(node, name, w.media) : w.sheet.value(node, name, w.media)) !== undefined);
        const value = property === undefined ? undefined : property === 'color' ? w.sheet.inherited(node, property, w.media) : w.sheet.value(node, property, w.media);
        return hexes(coloursIn(value === undefined ? '' : w.sheet.resolve(node, value, w.media))).includes(EMERALD);
      }));
    });
    // The first way of marking it that every node of the part follows.
    if (!found.some((nodes) => nodes.every(Boolean))) fail(`The ${part} is not marked in ${EMERALD}`);
  } },
  { pattern: /^the bdd-pipeline case plays until a role's gate is (.+)$/, run: (w, name) => {
    const state = GATE_STATES[name] ?? fail(`Unknown gate state "${name}"`);
    for (let count = 0; ; count += 1) {
      const row = Array.from(w.document.querySelectorAll<HTMLElement>('#bdd-pipeline .roles [data-row]')).find((item) => item.dataset.state === state);
      if (row) { gates.set(w, row); return; }
      if (count > MOST_STEPS) fail(`No role's gate was ${name}`);
      if (!w.runTimer()) fail(`The case stopped before a role's gate was ${name}`);
      record(w);
    }
  } },
  { pattern: /^that gate's light is (.+)$/, run: (w, light) => {
    if (!['pulsing white', 'red', 'amber', 'emerald', 'dim'].includes(light)) fail(`Unknown light "${light}"`);
    const { gate, colour } = gateLight(w);
    const family = light === 'pulsing white' ? 'white' : light;
    if (lightFamily(colour) !== family) fail(`The gate's light is ${hexOf(colour)} (${lightFamily(colour)}), not ${family}`);
    if (light === 'pulsing white') {
      const animation = declared(w, gate, 'animation-name') ?? 'none';
      if (animation === 'none') fail('The gate does not pulse');
    }
  } },
  { pattern: /^that gate's stretch of the line is (.+)$/, run: (w, line) => {
    if (!['white', 'red', 'amber', 'emerald'].includes(line)) fail(`Unknown line "${line}"`);
    const row = thatGate(w);
    const painted = ['background-color', 'background'].map((property) => {
      const value = w.sheet.value(row, property, w.media, { pseudo: true });
      return value === undefined ? undefined : w.sheet.resolve(row, value, w.media);
    }).find((value) => value !== undefined) ?? fail("The row's stretch of the line is not painted");
    const [colour] = coloursIn(painted);
    if (!colour) fail(`The line is painted "${painted}"`);
    if (lightFamily(colour) !== line) fail(`The line is ${hexOf(colour)} (${lightFamily(colour)}), not ${line}`);
  } },
  { pattern: /^that gate is the logo's (.+) plate in small, a 16px rounded square$/, run: (w, plate) => {
    if (plate !== 'light' && plate !== 'dark') fail(`Unknown plate "${plate}"`);
    const { gate } = gateLight(w);
    for (const property of ['width', 'height']) if (lengthDeclared(w, gate, property) !== 16) fail(`The gate declares ${property} ${declared(w, gate, property)}, not 16px`);
    const radius = declared(w, gate, 'border-radius') ?? fail('The gate has no rounded corners');
    const corner = splitSpaces(radius)[0];
    const rounded = corner.endsWith('%') ? parseFloat(corner) > 0 && parseFloat(corner) < 50 : (lengthOf(corner, w.media) ?? 0) > 0 && (lengthOf(corner, w.media) ?? 0) < 8;
    if (!rounded) fail(`The gate's corners are "${radius}", not a rounded square`);
    const colour = plateOf(w, gate);
    const accepted = plate === 'light' ? ['#f1f5f9'] : ['#0f172a', '#1e293b'];
    if (!accepted.includes(colour)) fail(`The gate's plate is ${colour}, not the ${plate} plate ${accepted.join(' or ')}`);
  } },
  { pattern: /^the phase numbers of the bdd-pipeline case sit on the logo's dark plate #0f172a$/, run: (w) => {
    const numbers = Array.from(w.document.querySelectorAll('#bdd-pipeline .step'));
    if (!numbers.length) fail('The case has no phase numbers');
    for (const number of numbers) if (plateOf(w, number) !== '#0f172a') fail(`A phase number sits on ${plateOf(w, number)}`);
  } },
  { pattern: /^the ghost "Given When Then" of the bdd-pipeline panel is drawn in outline$/, run: (w) => {
    const ghost = query(w, '#bdd-pipeline .ghost');
    const read = words(Array.from(ghost.childNodes).map((part) => (part.nodeName === 'BR' ? ' ' : part.textContent)).join(''));
    if (read !== 'Given When Then') fail(`The ghost reads "${read}"`);
    const fill = declared(w, ghost, '-webkit-text-fill-color') ?? declared(w, ghost, 'color') ?? fail('The ghost declares no fill');
    if (colourOf(fill, 'The ghost fill')[3] !== 0) fail(`The ghost is filled with ${fill}`);
    const stroke = declared(w, ghost, '-webkit-text-stroke') ?? declared(w, ghost, '-webkit-text-stroke-width') ?? fail('The ghost has no outline');
    if (!(parseFloat(stroke) > 0)) fail(`The ghost's outline is "${stroke}"`);
  } },
  { pattern: /^the (.+) of the bdd-pipeline panel reaches 4.5 to 1 against what is behind it in both themes$/, run: (w, text) => {
    const selectors = PANEL_TEXTS[text] ?? fail(`Unknown text "${text}"`);
    inBothThemes(w, () => {
      const nodes = selectors.flatMap((selector) => Array.from(w.document.querySelectorAll(`#bdd-pipeline ${selector}`)));
      if (!nodes.length) fail(`The panel has no ${text}`);
      for (const node of nodes) {
        const got = contrastOf(w, node, textColourOf(w, node));
        if (got < 4.5) fail(`The ${text} (${node.className || node.tagName}) reaches ${got.toFixed(2)} to 1`);
      }
    });
  } },
  { pattern: /^the role chip of that gate ends in "(.+)"$/, run: (w, mark) => {
    const chip = thatGate(w).querySelector('code') ?? fail('The role has no chip');
    const content = w.sheet.value(chip, 'content', w.media, { pseudo: true }) ?? fail('The chip has no mark');
    if (content.replace(/^["']|["']$/g, '') !== mark) fail(`The chip ends in ${content}`);
  } },
  { pattern: /^the mark of that role chip reaches 4.5 to 1 against what is behind it in both themes$/, run: (w) => {
    const chip = thatGate(w).querySelector('code') ?? fail('The role has no chip');
    inBothThemes(w, () => {
      const got = contrastOf(w, chip, textColourOf(w, chip, true));
      if (got < 4.5) fail(`The chip's mark reaches ${got.toFixed(2)} to 1`);
    });
  } },

  // ---------- Curso Inicial seal click (R37, D36) ----------

  // jsdom has no hit testing: the seal takes the click unless it or an ancestor declares pointer-events none, which sends it to the capture under it.
  { pattern: /^I click the centre of the Curso Inicial seal$/, run: (w) => {
    const seal = query(w, '#curso-inicial .seal');
    const through = (w.sheet.inherited(seal, 'pointer-events', w.media) ?? 'auto').trim() === 'none';
    (through ? query(w, '#curso-inicial [data-role="zoom"]') : seal).click();
  } },

  { pattern: /^dist\/ ships (\S+)$/, run: (_, file) => {
    if (!existsSync(`${BUILD.outputDir}/${file}`)) fail(`dist/${file} is missing`);
    if (!readFileSync(`${BUILD.outputDir}/${file}`).equals(readFileSync(file))) fail(`dist/${file} differs from ${file}`);
  } },

  // ---------- The printable CV (R33, R36) ----------

  { pattern: /^the title of the FAU entry of cv.html names "(.+)"$/, run: (_, text) => {
    if (!words(cvEntry('FAU').querySelector(TITLES)?.textContent ?? '').includes(text)) fail(`The title does not name "${text}"`);
  } },
  { pattern: /^the (FAU|Mate, Tinta y Disparate|bdd-pipeline) entry of cv.html does not name "(.+)"$/, run: (_, name, text) => {
    if (cvEntryText(name).includes(text)) fail(`The ${name} entry names "${text}"`);
  } },
  { pattern: /^the FAU entry of cv.html states no count of machines$/, run: () => {
    const entry = cvEntry('FAU').cloneNode(true) as Element;
    for (const badge of Array.from(entry.querySelectorAll('.date-badge'))) badge.remove();
    const found = COUNT.exec(words(entry.textContent ?? ''));
    if (found) fail(`The entry says "${found[0]}"`);
  } },
  { pattern: /^cv.html names "(.+)" only in its skills section$/, run: (_, word) => {
    const document = cvDocument();
    const start = Array.from(document.querySelectorAll('h2')).find((heading) => words(heading.textContent ?? '') === 'Habilidades técnicas') ?? fail('cv.html has no skills section');
    for (let node = start.nextElementSibling; node && node.tagName !== 'H2';) { const next: Element | null = node.nextElementSibling; node.remove(); node = next; }
    start.remove();
    if (document.body.textContent?.includes(word)) fail(`cv.html names "${word}" outside its skills section`);
  } },
  { pattern: /^cv.pdf names "(.+)" once$/, run: (_, word) => {
    const found = execFileSync('pdftotext', [DELIVERY.cvPdf, '-'], { encoding: 'utf8' }).split(word).length - 1;
    if (found !== 1) fail(`cv.pdf names "${word}" ${found} times`);
  } },
];

// After every step the page's image requests that can finish do, as they would between a visitor's actions.
export const steps: StepDefinition[] = definitions.map((step) => ({
  ...step,
  run: (world, ...values) => { step.run(world, ...values); world.network?.deliver(); }
}));
