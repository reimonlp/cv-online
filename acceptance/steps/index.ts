import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { projectPage } from '../../src/core/pages.mjs';
import { staleFiles } from '../../scripts/fresh-dist.mjs';
import { PANELS, PRINT_ALIASES, PROFILE, UI, margaritaReceipt, panel, panelStrings, technologies } from '../../src/core/panels.mjs';
import { BUILD, CV_FILES, DELIVERY, IMAGES, PUBLIC_LINKS, STORAGE_KEYS, hasForbiddenText, hasPhoneNumber } from '../../src/core/rules.mjs';
import { animates, badge, inAccessibilityTree, isHidden, isShown, logo, piece, pieceInAccessibilityTree, reachableByTab, shownElement, spokenText, transitions, ITEMS, LOGO_ID, PHONE_DROPS, SHORT_PHONE_DROPS } from './pieces';
import { PANEL_GLOWS, PHONE_PROPORTIONS, RETIRED_MENU_CV_FIGURES, MENU_CV_COUNT, coloursIn, drawsBorder, ringsInside, columnsOf, facing, firstColumn, hasPx, hexOf, isZeroLength, lengthOf, lightFamily, over, ratio, rgbaOf, sentencesOf, shadowBlur, splitList, splitSpaces, type Rgba } from '../oracle';
import { SIZES, createWorld, type PortfolioWorld } from './world';
import { projectSteps } from './project';
import { flowSteps } from './flow';
import { tareasSteps } from './tareas';
import { tendalSteps } from './tendal';
import { heroSteps } from './hero';
import { lookSteps } from './look';
import { photoSteps } from './photo';
import { kioskAtTheRight } from './photo-layout';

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
// The app screenshots the viewer enlarges (R17): each project panel shows one; the rest live on its project page.
const APP_SCREENSHOTS = [
  ['tareas-hogar', panel('tareas-hogar').shots[0].src],
  ['menu', panel('menu').shots[0].src],
  ['germinator', panel('germinator').shots[0].src],
  ['cinema', panel('cinema').app.src],
  ['curso-inicial', panel('curso-inicial').shots[0].src],
  ['pyzza', panel('pyzza').app.src]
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

const printBlock = (css = styles()) => {
  const start = css.indexOf('@media print {');
  if (start < 0) fail('No print stylesheet');
  return css.slice(start);
};
// Printing: the page is laid out as an A4 sheet under the print media, and tells the page it is about to print.
const print = (w: PortfolioWorld) => {
  printBlock(w.cssSource);
  w.setMedia({ type: 'print', ...SIZES.print });
  w.dom.window.dispatchEvent(new w.dom.window.Event('beforeprint'));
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

// Every page the build ships loads its code with the `?v=` stamp of the portfolio (§7).
function shippedPageIsStamped(file: string) {
  const stamp = /\?v=([0-9a-f]{10})/.exec(readFileSync(`${BUILD.outputDir}/es/index.html`, 'utf8'))?.[1] ?? fail('dist/es/index.html carries no stamp');
  const code = Array.from(new JSDOM(readFileSync(`${BUILD.outputDir}/${file}`, 'utf8')).window.document.querySelectorAll('link[rel="stylesheet"][href], script[src]'))
    .map((node) => node.getAttribute('href') ?? node.getAttribute('src') ?? '');
  for (const address of code) if (!address.endsWith(`?v=${stamp}`)) fail(`dist/${file} loads ${address}, not stamped with ?v=${stamp}`);
}
const masseurLine = () => {
  const items = Array.from(cvDocument().querySelectorAll('li'));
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
// The element that holds a part of Mate's title: the title itself, or the emphasis inside it.
const titlePart = (w: PortfolioWorld, text: string) => {
  const title = query(w, '#disparate-title');
  const own = (node: Element) => words(Array.from(node.childNodes).filter((child) => child.nodeType === 3).map((child) => child.textContent ?? '').join(''));
  return [title, ...Array.from(title.children)].find((node) => own(node) === text) ?? fail(`The title has no "${text}" of its own`);
};
// The Pyzza! receipt: its figure, and its rows as the label and value pairs a reader gets (a description list, or a table with row headers).
const receipt = (w: PortfolioWorld) => query(w, '.ticket');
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
  'bdd-pipeline': (title) => title.startsWith('bdd-pipeline'),
  'Tareas Hogar': (title) => title.startsWith('Tareas Hogar'),
  'Menú': (title) => title.startsWith('Menú'),
  Germinator: (title) => title.startsWith('Germinator'),
  'fan controller': (title) => title.startsWith('Controlador de ventiladores')
};
const TITLES = '.entry-title, .mini-title > span:first-child';
// The rules fix the entries of the CV in Spanish (R6); the English one is held to them, line by line (R63).
const cvDocument = (file: string = DELIVERY.cvHtml.es) => new JSDOM(readFileSync(file, 'utf8')).window.document;
const pdfText = (file: string = DELIVERY.cvPdf.es) => words(execFileSync('pdftotext', [file, '-'], { encoding: 'utf8' }));
// The lines of a CV, in order: its headings, titles, dates, chips and paragraphs, and the addresses some paragraphs end in, which the sheet sets apart.
const CV_LINES = 'h1, h2, h3, .subtitle, .contact-item, .qr-label, .entry-title, .entry-meta, .date-badge, .mini-title > span, .mini-year, .chip, li, p, p .mono-link, .page-2-head > *, .page-2-footer span';
const cvLines = (file: string) => Array.from(cvDocument(file).querySelectorAll(CV_LINES)).map((node) => {
  const line = node.cloneNode(true) as Element;
  if (node.matches('p')) for (const address of Array.from(line.querySelectorAll('.mono-link'))) address.remove();
  return words(line.textContent ?? '');
});
const figuresIn = (text: string) => (text.match(/\d[\d.,]*\d|\d/g) ?? []).map((figure) => figure.replace(/[.,](?=\d{3}\b)/g, '')).sort();
const addressesIn = (file: string) => words(cvDocument(file).body.textContent ?? '').match(/[\w.@-]+\.(?:dev|com\.ar|com)\b[\w/-]*/g) ?? [];
const cvEntry = (name: string) => {
  const matches = CV_ENTRIES[name] ?? fail(`Unknown cv.html entry "${name}"`);
  const title = Array.from(cvDocument().querySelectorAll(TITLES)).find((node) => matches(node.textContent?.trim() ?? ''));
  return title?.closest('.card, .mini-card') ?? fail(`cv.html has no ${name} entry`);
};
const cvEntryText = (name: string) => words(cvEntry(name).textContent ?? '');
const contactPanel = (w: PortfolioWorld) => query(w, '#contacto');

// The panel names of the features, mapped once to the published panel addresses (S6, S15).
const PANEL_IDS: Record<string, string> = {
  hero: 'hero', 'bdd-pipeline': 'bdd-pipeline', 'Tareas Hogar': 'tareas-hogar', 'Menú': 'menu', 'Mate, Tinta y Disparate': 'disparate', Germinator: 'germinator',
  'archnas and fan controller': 'ventiladores', 'Turnero del CED': 'turnero', Turnero: 'turnero', reiBOT: 'reibot', 'Cinema CEFI': 'cinema', 'Pyzza!': 'pyzza', 'Curso Inicial 2022': 'curso-inicial',
  'Centro de Estudiantes': 'centro-estudiantes', 'FAU technical support': 'fau', 'Restobar Friends': 'friends', 'vegan pizza venture': 'pyzza',
  skills: 'conocimientos', education: 'formacion', contact: 'contacto', 'Curso Inicial': 'curso-inicial'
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

// ---------- Browser behaviour the steps drive ----------

const events = (w: PortfolioWorld) => w.dom.window as unknown as Window & typeof globalThis;
// Follows a link as a browser does: the click, then the jump to the panel its address names.
function follow(w: PortfolioWorld, link: HTMLAnchorElement) {
  const { MouseEvent } = events(w);
  const proceed = link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const hash = new URL(link.href, 'https://reimon.dev/').hash;
  if (proceed && hash && w.document.getElementById(hash.slice(1))) w.scrollTo(hash.slice(1));
}
// Follows a link of the site the way a browser does: the click, which the page may cancel, then the other document opens in the same tab.
export function activate(w: PortfolioWorld, link: Element) {
  const { MouseEvent } = events(w);
  let prevented = false;
  // At the window, after every handler of the page: the browser's own navigation is stood in for by the world.
  const settle = (event: Event) => { prevented = event.defaultPrevented; event.preventDefault(); };
  w.dom.window.addEventListener('click', settle, { once: true });
  link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  w.dom.window.removeEventListener('click', settle);
  if (!prevented) w.navigate(link.getAttribute('href') ?? fail('The link leads nowhere'));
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
// The case stands in its panel on the portfolio and in the frame of section 02 on the project page.
const caseScope = (w: PortfolioWorld) => (w.kind === 'page' ? 'main' : '#bdd-pipeline');
const caseRows = (w: PortfolioWorld) => Array.from(w.document.querySelectorAll<HTMLElement>(`${caseScope(w)} .loop [data-row]`));
const snapshot = (w: PortfolioWorld): Snapshot => ({
  states: Object.fromEntries(caseRows(w).map((row) => [row.dataset.row!, row.dataset.state ?? ''])),
  narration: words(w.document.querySelector(`${caseScope(w)} .narration`)?.textContent ?? '')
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
  'bdd-pipeline': 'software', 'tareas-hogar': 'software', menu: 'software', disparate: 'software', germinator: 'hardware', ventiladores: 'hardware',
  turnero: 'unlp', reibot: 'unlp', cinema: 'unlp', 'curso-inicial': 'unlp', 'centro-estudiantes': 'unlp', fau: 'unlp', friends: 'food', pyzza: 'food'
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
  .filter((img) => shownElement(w.sheet, img, w.media)).map((img) => (img.getAttribute('src') ?? '').replace(/^(\.{1,2}\/)+/, ''));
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

// Runs a check in Spanish and in English, leaving the page in the language it opened in.
function inBothLanguages(w: PortfolioWorld, check: (language: Language) => void) {
  const start = pageLanguage(w);
  try {
    for (const language of [start, start === 'es' ? 'en' : 'es'] as Language[]) {
      if (pageLanguage(w) !== language) click(w, 'language-toggle');
      try { check(language); } catch (error) { throw new Error(`${language === 'es' ? 'Spanish' : 'English'}: ${(error as Error).message}`); }
    }
  } finally {
    if (pageLanguage(w) !== start) click(w, 'language-toggle');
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
    const text = ['background-color', 'background', 'background-image'].map((property) => declared(w, at!, property)).filter(Boolean).join(' ').replace(/url\([^)]*\)/g, '');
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
// The base colour behind a node's text: what is painted where a gradient or a picture is not, and all the browser's audit sees.
function baseOf(w: PortfolioWorld, node: Element): Rgba | undefined {
  const layers: Rgba[] = [];
  for (let at: Element | null = node; at; at = at.parentElement) {
    const own = declared(w, at, 'background-color') ?? splitList(declared(w, at, 'background') ?? '').at(-1);
    const [colour] = coloursIn((own ?? '').replace(/[\w-]+-gradient\((?:[^()]|\([^()]*\))*\)|url\([^)]*\)/g, ''));
    if (!colour || colour[3] === 0) continue;
    layers.push(colour);
    if (colour[3] === 1) return layers.reverse().reduce((under, top) => over(top, under));
  }
  return undefined;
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

const PLATINUM_PLATE = 'assets/site/bdd-logo-platinum.svg';
// The panels that carry the built-with badge (R40) and the badge's two lines in the page's language.
const BADGE_IDS = ['tareas-hogar', 'menu', 'disparate', 'germinator'];
const badgeCopy = (language: Language) => [UI.badge.scenarios[language], UI.badge.verified[language]] as const;

// ---------- Layout the stylesheet declares (jsdom lays nothing out, so the steps read the declarations) ----------

// The ancestors of a node, nearest first, up to (not including) the element with that id.
function ancestorsUntil(node: Element, id: string | undefined): Element[] {
  const found: Element[] = [];
  for (let at = node.parentElement; at && at.id !== id; at = at.parentElement) found.push(at);
  return found;
}
// Whether an element lays its children side by side: a flex row or a grid of two or more columns.
function laysInRow(w: PortfolioWorld, node: Element) {
  const display = declared(w, node, 'display') ?? '';
  if (/flex$/.test(display)) return !/^column/.test(declared(w, node, 'flex-direction') ?? declared(w, node, 'flex-flow') ?? 'row');
  if (display === 'grid' || display === 'inline-grid') {
    return /^column/.test(declared(w, node, 'grid-auto-flow') ?? '') || columnsOf(declared(w, node, 'grid-template-columns') ?? '') >= 2;
  }
  return false;
}
// The node, itself or an ancestor inside the panel, that is out of the flow with a right and a bottom offset.
function positionedAnchor(w: PortfolioWorld, node: Element, id: string, sides = ['right', 'bottom']) {
  return [node, ...ancestorsUntil(node, id)].find((item) => ['absolute', 'fixed'].includes(declared(w, item, 'position') ?? '')
    && sides.every((side) => { const value = declared(w, item, side); return value !== undefined && value !== 'auto'; }));
}

// ---------- The built-with badge (R40) ----------

// The deepest element of a node whose text is exactly this.
const textHolder = (node: Element, text: string) => {
  const found = Array.from(node.querySelectorAll('*')).filter((item) => words(item.textContent ?? '') === text);
  return found.find((item) => !Array.from(item.children).some((child) => words(child.textContent ?? '') === text));
};
function badgeParts(w: PortfolioWorld, box: Element, count: string | undefined, first: string, second: string | undefined) {
  const countNode = count === undefined
    ? Array.from(box.querySelectorAll('*')).find((item) => /^\d+$/.test(words(item.textContent ?? '')) && !item.children.length)
    : textHolder(box, count);
  const found = {
    count: countNode ?? fail(`The badge shows no count "${count}"`),
    first: textHolder(box, first) ?? fail(`The badge has no line "${first}"`),
    second: second === undefined ? undefined : textHolder(box, second) ?? fail(`The badge has no line "${second}"`),
    logo: box.querySelector('img[src*="bdd-logo"]') ?? fail('The badge has no logo')
  };
  return { ...found, second: found.second ?? found.first };
}
// A thin divider before the logo: a border of the logo or of what holds it, or a separator between it and the lines.
function dividerBefore(w: PortfolioWorld, box: Element, logoNode: Element) {
  const thin = (value: string | undefined) => value !== undefined && /^\s*([\d.]+)px\s+(solid|dashed|dotted)/.test(value) && parseFloat(value) <= 2;
  for (let node: Element | null = logoNode; node && node !== box; node = node.parentElement) {
    if (thin(declared(w, node, 'border-left')) || thin(declared(w, node, 'border-inline-start'))) return true;
    const before = node.previousElementSibling;
    if (before && (before.matches('hr, [role="separator"], .divider, .sep') || thin(declared(w, before, 'border-right')))) return true;
  }
  return false;
}
// What assistive technology reads in a node: the texts it reaches, a labelled image once with its label, an image by its description.
function readByScreenReaders(w: PortfolioWorld, node: Element): string[] {
  const read: string[] = [];
  const walk = (item: Element) => {
    if (!inAccessibilityTree(w.sheet, item, w.media)) return;
    if (item.getAttribute('role') === 'img' && item.getAttribute('aria-label')) { read.push(words(item.getAttribute('aria-label')!)); return; }
    if (item.tagName === 'IMG') { if (item.getAttribute('alt')) read.push(words(item.getAttribute('alt')!)); return; }
    for (const child of Array.from(item.childNodes)) {
      if (child.nodeType === 3) { const text = words(child.textContent ?? ''); if (text) read.push(text); } else if (child.nodeType === 1) walk(child as Element);
    }
  };
  walk(node);
  return read;
}
// Whether a box is the last thing a panel lays out: by `order`, then by place in the document, display: contents wrappers looked through.
function endsItsPanel(w: PortfolioWorld, box: Element, panelEl: Element) {
  const flat = (parent: Element): Element[] => Array.from(parent.children).flatMap((child) =>
    (declared(w, child, 'display') === 'contents' ? flat(child) : shownElement(w.sheet, child, w.media) ? [child] : []));
  const items = flat(panelEl);
  const at = items.findIndex((item) => item.contains(box));
  if (at < 0) return false;
  const order = (item: Element) => Number(declared(w, item, 'order') ?? 0);
  return items.every((item, index) => index === at || order(item) < order(items[at]) || (order(item) === order(items[at]) && index < at));
}
// The colours a text is inked with: its own, or the stops of the gradient clipped to its letters.
function inkOf(w: PortfolioWorld, node: Element): { colours: Rgba[]; clipped: boolean } {
  const own = textColourOf(w, node);
  const fill = declared(w, node, '-webkit-text-fill-color');
  const filled = fill === undefined ? own : colourOf(fill, 'The text fill');
  const clip = `${declared(w, node, '-webkit-background-clip') ?? ''} ${declared(w, node, 'background-clip') ?? ''}`.includes('text');
  if (filled[3] === 0 && clip) {
    const stops = coloursIn(['background-image', 'background'].map((property) => declared(w, node, property) ?? '').join(' ')).filter((colour) => colour[3] > 0);
    if (stops.length) return { colours: stops, clipped: true };
  }
  return { colours: [filled], clipped: false };
}
const inkContrast = (w: PortfolioWorld, node: Element) => {
  const { colours, clipped } = inkOf(w, node);
  if (colours.length === 1 && colours[0][3] === 0) fail(`"${words(node.textContent ?? '').slice(0, 30)}" has a transparent colour`);
  return Math.min(...colours.map((colour) => contrastOf(w, clipped ? node.parentElement! : node, colour)));
};
// Every text of a node that is shown reaches 4.5 to 1 against what is behind it.
function textsReachContrast(w: PortfolioWorld, container: Element, what: string, exempt?: string) {
  const holders = Array.from(container.querySelectorAll('*')).filter((node) => !(exempt && node.closest(exempt)) &&
    Array.from(node.childNodes).some((child) => child.nodeType === 3 && words(child.textContent ?? '')) && shownElement(w.sheet, node, w.media));
  if (!holders.length) fail(`${what} has no text`);
  for (const node of holders) {
    // Outlined lettering (a transparent fill with a stroke) is drawing, not text to read.
    if (declared(w, node, '-webkit-text-stroke') !== undefined && textColourOf(w, node)[3] === 0) continue;
    // R11's one exception: the Pyzza! wordmark (R27), a logotype that keeps its original colours.
    if (node.closest('.wordmark')) continue;
    const got = inkContrast(w, node);
    if (got < 4.5) fail(`"${words(node.textContent ?? '').slice(0, 40)}" (${node.className || node.tagName}) reaches ${got.toFixed(2)} to 1`);
    // A gradient needs a solid colour under it that carries the text too.
    const { colours, clipped } = inkOf(w, node);
    const base = baseOf(w, clipped ? node.parentElement! : node);
    const onBase = base ? Math.min(...colours.map((colour) => ratio(over(colour, base), base))) : Infinity;
    if (onBase < 4.5) fail(`"${words(node.textContent ?? '').slice(0, 40)}" (${node.className || node.tagName}) reaches ${onBase.toFixed(2)} to 1 on the solid colour under its gradient; give the gradient a background colour`);
  }
}
// The badge covers nothing. jsdom lays nothing out (QA's flow measures the pixels), so the steps hold the placement that makes
// covering impossible: on phones the badge is part of the flow, at the end of a title row that keeps it beside the title; above
// 600px it is out of the flow at the panel's bottom right, inside the panel, and sits in none of the panel's contents.
function badgeIsClear(w: PortfolioWorld, name: string) {
  const box = badge(w.document, name);
  const id = panelId(name);
  if (!shownElement(w.sheet, box, w.media)) fail(`The ${name} badge is not shown`);
  // Anchored at the panel's bottom right, or at its bottom left where the figure stands at the right (Menú from 960px, R57).
  const corner = ['right', 'left'].find((side) => positionedAnchor(w, box, id, [side, 'bottom']));
  const anchor = corner ? positionedAnchor(w, box, id, [corner, 'bottom']) : undefined;
  if (!anchor || !corner) {
    const row = box.parentElement!;
    if (!laysInRow(w, row) || row.lastElementChild !== box || ['wrap', 'wrap-reverse'].includes(declared(w, row, 'flex-wrap') ?? 'nowrap')) fail('The badge is in the flow but not at the end of a title row that keeps it beside the title');
    return;
  }
  const [across, bottom] = [corner, 'bottom'].map((side) => lengthDeclared(w, anchor, side));
  if (across === undefined || bottom === undefined || across < 0 || bottom < 0) fail(`The badge is not inside its panel's corner (${corner} ${across}, bottom ${bottom})`);
  const content = box.closest('.chips, figure, a, button, li, p, [data-role="zoom"]');
  if (content && content !== box) fail(`The badge sits inside ${content.className || content.tagName}`);
}

// ---------- Window frames (R43) and Android phones (R45) ----------

// The solid colour a header is painted with.
const paintGround = (w: PortfolioWorld, node: Element) =>
  hexes(coloursIn(['background', 'background-color'].map((property) => declared(w, node, property) ?? '').join(' '))).at(-1) ?? fail(`${node.className || node.tagName} declares no ground`);
// What a part looks like under print is what it looks like on screen: no print rule restyles it.
function asOnScreen(w: PortfolioWorld, nodes: Element[], what: string) {
  const screen = { ...w.media, type: 'screen' as const };
  for (const node of nodes) {
    for (const property of ['background', 'background-color', 'color', 'border', 'border-color', 'border-radius', 'padding', 'box-shadow']) {
      const [onScreen, onPaper] = [w.sheet.value(node, property, screen), w.sheet.value(node, property, w.media)];
      if (onScreen !== onPaper) fail(`${what} prints with ${property}: ${onPaper} instead of ${onScreen} (${node.className || node.tagName})`);
    }
  }
}
const PORTFOLIO_FRAMES: Record<string, string> = {
  'Mate, Tinta y Disparate desktop window': '#disparate .mtd-desk',
  'Curso Inicial window': '#curso-inicial .browser',
  'Pyzza! browser window': '#pyzza .browser'
};
const FRAMES: Record<string, string> = { ...PORTFOLIO_FRAMES };
const frameOf = (w: PortfolioWorld, name: string) => query(w, FRAMES[name] ?? fail(`Unknown frame "${name}"`));
const barOf = (w: PortfolioWorld, name: string) => frameOf(w, name).querySelector('.bar') ?? fail(`The ${name} has no header`);
// The grounds of every window header of the portfolio (R43).
function frameGrounds(w: PortfolioWorld) {
  const home = w.kind === 'portfolio' ? w : createWorld();
  if (w.kind === 'page') home.open();
  return Object.keys(PORTFOLIO_FRAMES).map((other) => paintGround(home, barOf(home, other)));
}
// A window header drawn on a project page is the site's one: the ground of the portfolio's three and dark (R43, R61).
function sharedHeader(w: PortfolioWorld, bar: Element, what: string) {
  const grounds = [...frameGrounds(w), paintGround(w, bar)];
  if (new Set(grounds).size !== 1) fail(`The ${what} header has a ground of its own: ${grounds.join(', ')}`);
  const lightness = paintOf(w, bar);
  if (lightness === undefined || lightness > 0.2) fail(`The ${what} header is not dark`);
}
const controlsOf = (bar: Element) => bar.querySelector('.ctl') ?? fail('The header has no controls');
const titleOf = (bar: Element) => Array.from(bar.children).find((child) => !child.matches('.ctl')) ?? bar;
// What a header's title reads: its text without the controls.
const barTitle = (bar: Element) => {
  const copy = bar.cloneNode(true) as Element;
  for (const item of Array.from(copy.querySelectorAll('.ctl'))) item.remove();
  return words(copy.textContent ?? '');
};
const PX_PROPERTIES = ['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'gap', 'row-gap', 'column-gap', 'border', 'border-width', 'border-top', 'border-right', 'border-bottom',
  'border-left', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-radius', 'top', 'right', 'bottom', 'left', 'line-height', 'letter-spacing', 'font-size'];
// Every measure of the nodes is in em or a relative unit: none declares a length in px. `font` shorthands count by their size.
function noPx(w: PortfolioWorld, nodes: Element[], what: string) {
  for (const node of nodes) {
    for (const property of PX_PROPERTIES) {
      const value = declared(w, node, property);
      if (property === 'font-size' && value !== undefined && /^clamp\(/.test(value)) continue;
      if (value !== undefined && hasPx(value)) fail(`${what}: ${node.className || node.tagName} declares ${property}: ${value}`);
    }
    const font = declared(w, node, 'font');
    if (font !== undefined && hasPx(font.split('/')[0])) fail(`${what}: ${node.className || node.tagName} declares font: ${font}`);
  }
}
// The one font size a figure or a phone gives its parts: it follows the container's width with container query units, clamped.
function followsContainer(w: PortfolioWorld, node: Element, what: string) {
  const size = declared(w, node, 'font-size') ?? fail(`${what} declares no font size of its own`);
  if (!/^clamp\(/.test(size) || !/\d(cqi|cqw)\b/.test(size)) fail(`${what}'s font size is "${size}", not a clamp of container query units`);
  const container = [node, ...ancestorsUntil(node, undefined)].find((item) => ['inline-size', 'size'].includes(declared(w, item, 'container-type') ?? ''));
  if (!container) fail(`${what} has no container to measure by`);
}
// The root of a phone: the node that holds its bezel, bars and screen.
const PHONE_PANELS: Record<string, string> = { 'Mate, Tinta y Disparate': 'disparate', 'Tareas Hogar': 'tareas-hogar', 'Menú': 'menu', Germinator: 'germinator', reiBOT: 'reibot' };
const phonesOf = (w: PortfolioWorld, name: string) => {
  const id = PHONE_PANELS[name] ?? fail(`Unknown phone panel "${name}"`);
  return Array.from(w.document.querySelectorAll(`#${id} .android`));
};
const PHONE_PARTS: Record<string, string> = { status: 'status bar', omni: 'address pill', 'screen-area': 'screen', gesture: 'gesture bar' };
const partOf = (phone: Element, name: string) => phone.querySelector(`:scope > .${name}`);
const phoneBars = (phone: Element) => ['status', 'omni', 'gesture'].map((name) => partOf(phone, name)).filter((part): part is Element => !!part);
// The measures of a phone: its bezel and bars with what they hold, and its screen itself, not the capture inside it.
const phoneMeasures = (phone: Element) => [phone, ...phoneBars(phone).flatMap((bar) => [bar, ...Array.from(bar.querySelectorAll('*'))]), ...(partOf(phone, 'screen-area') ? [partOf(phone, 'screen-area')!] : [])];
const aspectOf = (w: PortfolioWorld, node: Element): number | undefined => {
  const value = declared(w, node, 'aspect-ratio');
  if (!value || value === 'auto') return undefined;
  const [a, b = '1'] = value.replace('auto', '').split('/').map((part) => parseFloat(part));
  return a / b;
};
// A corner radius as the cascade gives it, `inherit` taking the parent's.
const radiusOf = (w: PortfolioWorld, node: Element): string | undefined => {
  const value = declared(w, node, 'border-radius');
  return value === 'inherit' && node.parentElement ? radiusOf(w, node.parentElement) : value;
};
const isRounded = (value: string | undefined) => value !== undefined && !isZeroLength(value) && value !== 'none';
// Which corners of an element are rounded: 'top' and 'bottom' stand for both corners of that side.
const cornersOf = (w: PortfolioWorld, node: Element) => {
  const [a = '0', b = a, c = a, d = b] = splitSpaces((radiusOf(w, node) ?? '0').split('/')[0]);
  const [topLeft, topRight, bottomRight, bottomLeft] = [a, b, c, d].map(isRounded);
  if (topLeft !== topRight || bottomLeft !== bottomRight) return 'some';
  return topLeft && bottomLeft ? 'top and bottom' : topLeft ? 'top' : bottomLeft ? 'bottom' : 'none';
};
// The Mate, Tinta y Disparate figure: the desktop window with the phone over it, and the block that holds them in the panel.
const mateFigure = (w: PortfolioWorld) => query(w, '#disparate .mtd-tiles');
const mateBlocks = (w: PortfolioWorld) => {
  const panelEl = query(w, '#disparate');
  const blockOf = (node: Element) => Array.from(ancestorsUntil(node, 'disparate')).concat(node).find((item) => item.parentElement === panelEl) ?? fail('A block of the panel is missing');
  return { figure: blockOf(mateFigure(w)), copy: blockOf(query(w, '#disparate .mtd-copy')) };
};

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
  'detail link': ['a[href="bdd-pipeline/"]'],
  'phase numbers': ['.step']
};
const EMERALD = '#34d399';
// What marks a part of the panel in the emerald: every match of a selector, by any of its groups; in a group the first property declared is the one painted (a longhand over its shorthand).
const MARKS: Record<string, { selector: string; groups: string[][] }[]> = {
  'emphasised word of the title': [{ selector: 'h2 em', groups: [['color']] }],
  chips: [{ selector: '.chips li', groups: [['color'], ['border-color', 'border']] }],
  narration: [{ selector: '.narration', groups: [['border-left-color', 'border-left', 'border-color', 'border']] }, { selector: '.narration code', groups: [['color']] }]
};

// A count of machines: any digit or number word from two to ten.
const COUNT = /\d|\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|two|three|four|five|six|seven|eight|nine|ten)\b/i;


export { query, words, fail, declared, lengthDeclared, sidesOf, laysInRow, ancestorsUntil, readText, languageCode, inBothLanguages, textsReachContrast, chapterColour, logoSize, hexes, inkOf, backdropsOf, print, record, sharedHeader, panelId };

const helpers = { query, words, fail, declared, lengthDeclared, sidesOf, laysInRow, ancestorsUntil, readText, languageCode, inBothLanguages, textsReachContrast, chapterColour, logoSize, hexes, inkOf, backdropsOf, print, activate, record, sharedHeader, panelId };
const project = projectSteps(helpers);
const tendal = tendalSteps(helpers, project.hasFocusRing);
const tareas = tareasSteps(helpers, { hasFocusRing: project.hasFocusRing, touchTarget: project.touchTarget });
const flow = flowSteps(helpers);
const hero = heroSteps(helpers);
const look = lookSteps(helpers);

// ---------- Panels variety (R58): less content, one capture per panel, layouts, page buttons ----------

const PANEL_LOOKUP: Record<string, string> = { ...PANEL_IDS, 'Curso Inicial': 'curso-inicial' };
const panelOf = (w: PortfolioWorld, name: string) => query(w, `#${PANEL_LOOKUP[name] ?? fail(`Unknown panel "${name}"`)}`);

// What a panel no longer carries, by the name the features give it: every element of the panel the selector picks.
const CONTENT: Record<string, string> = {
  bullets: '.gains, .why, .gains li, .why li',
  tags: '.chips',
  chips: '.chips',
  'feature list': '.feats',
  thumbnails: '.screens, .strip, .thumbs',
  'class frames': '.frames, .lessons, .class-frames, [data-role="zoom"]',
  'course headings': 'h3',
  'playlist links': 'a[href*="youtube"], a[href*="playlist"]',
  receipt: '.ticket',
  polaroids: '.polaroids, .polaroid'
};
const noContent = (w: PortfolioWorld, name: string, content: string) => {
  const found = panelOf(w, name).querySelectorAll(CONTENT[content] ?? fail(`Unknown content "${content}"`));
  if (found.length) fail(`The ${name} panel still has ${content}: ${found.length}`);
};

// The protagonist of each project panel, and the copy beside it: the element each is found by, and the file its image is (R58).
const PROTAGONISTS: Record<string, { id: string; kind: 'phone' | 'window' | 'photo' | 'screen'; figure: string; copy: string; image: () => string }> = {
  'Tareas Hogar': { id: 'tareas-hogar', kind: 'phone', figure: '.hero-phone', copy: '.spot-copy', image: () => panel('tareas-hogar').shots[0].src },
  'Menú': { id: 'menu', kind: 'phone', figure: '.hero-phone', copy: '.spot-copy', image: () => panel('menu').shots[0].src },
  'Mate, Tinta y Disparate': { id: 'disparate', kind: 'window', figure: '.mtd-figure', copy: '.mtd-copy', image: () => panel('disparate').captures.desktop },
  Germinator: { id: 'germinator', kind: 'phone', figure: '.hero-phone', copy: '.bp-copy', image: () => panel('germinator').shots[0].src },
  'Turnero del CED': { id: 'turnero', kind: 'photo', figure: '.work-photo', copy: '.work-copy', image: () => panel('turnero').photos[0] },
  reiBOT: { id: 'reibot', kind: 'phone', figure: '.art-figure', copy: '.art-copy', image: () => panel('reibot').shots[0].src },
  'Cinema CEFI': { id: 'cinema', kind: 'screen', figure: '.cinema-screen', copy: '.cinema-bar', image: () => panel('cinema').app.src },
  'Curso Inicial 2022': { id: 'curso-inicial', kind: 'window', figure: '.art-figure', copy: '.art-copy', image: () => panel('curso-inicial').shots[0].src },
  'Centro de Estudiantes': { id: 'centro-estudiantes', kind: 'photo', figure: '.poster-photo', copy: '.poster-band', image: () => panel('centro-estudiantes').photos[0] },
  'FAU technical support': { id: 'fau', kind: 'photo', figure: '.bench-proof', copy: '.bench-copy', image: () => panel('fau').photo.src },
  'Restobar Friends': { id: 'friends', kind: 'photo', figure: '.rb-frame', copy: '.rb-copy', image: () => panel('friends').photos[0] },
  'vegan pizza venture': { id: 'pyzza', kind: 'window', figure: '.art-figure', copy: '.art-copy', image: () => panel('pyzza').app.src }
};
// What each protagonist is, in the words of the spec: the description the Gherkin gives has to be this one.
const PROTAGONIST_DESCRIPTIONS: Record<string, string> = {
  'Tareas Hogar': 'the pending list in a phone',
  'Menú': 'the open recipe in a phone',
  'Mate, Tinta y Disparate': "the site's desktop window",
  Germinator: 'the live climate in a phone',
  'Turnero del CED': 'a photo of the kiosk',
  reiBOT: 'the eye and the chat in a phone',
  'Cinema CEFI': "the week's results on a projected screen",
  'Curso Inicial 2022': 'the original timetable in a window',
  'Centro de Estudiantes': 'the team photo',
  'FAU technical support': 'the photo of the public stations',
  'Restobar Friends': 'its photo',
  'vegan pizza venture': 'the costing window'
};
// The labels the page buttons wore before R58.
const OLD_PAGE_BUTTONS = ['Ver el proyecto en detalle →', 'See the project in detail →'];
// R58: the least share of its panel's height the protagonist takes, by the width of the screen and the panel.
const PROTAGONIST_SHARES: Record<string, number> = {
  '1024|Tareas Hogar': 75, '1440|Menú': 75, '1920|Germinator': 50, '1366|vegan pizza venture': 40, '1280|Cinema CEFI': 45, '1440|Curso Inicial 2022': 60,
  '768|Tareas Hogar': 40, '768|Menú': 40, '768|Germinator': 35, '768|vegan pizza venture': 40, '768|Cinema CEFI': 35, '768|Curso Inicial 2022': 35,
  '360|Tareas Hogar': 25, '390|Menú': 25, '360|Germinator': 25, '390|vegan pizza venture': 25, '360|Cinema CEFI': 25, '390|Curso Inicial 2022': 25
};
// R29: the most of the screen's height the team photo takes, by the width of the screen.
const TEAM_PHOTO_SHARES: Record<number, number> = { 360: 36, 390: 36, 768: 36, 1440: 46, 1920: 46 };
const protagonist = (w: PortfolioWorld, name: string) => {
  const found = PROTAGONISTS[name] ?? fail(`"${name}" has no protagonist`);
  const section = query(w, `#${found.id}`);
  return { ...found, section, figure: section.querySelector(found.figure) ?? fail(`The ${name} panel has no ${found.figure}`), copy: section.querySelector(found.copy) ?? fail(`The ${name} panel has no ${found.copy}`) };
};

// Where one part of a panel stands against another, by what the stylesheet declares of the box that holds both: the parts the
// flow places go by their `order` and their place in the document; one the stylesheet takes out of the flow stands behind.
type Side = 'left' | 'right' | 'above' | 'below' | 'behind';
function arrange(w: PortfolioWorld, first: Element, second: Element): Side {
  let box = first.parentElement;
  while (box && !box.contains(second)) box = box.parentElement;
  if (!box) fail('The two parts share no box');
  const holder = (node: Element) => (node === box ? node : Array.from(box!.children).find((child) => child === node || child.contains(node)) ?? fail('A part is outside its box'));
  const [a, b] = [holder(first), holder(second)];
  if (a === b) {
    // They share one child of the box: look inside it.
    return arrangeInside(w, a, first, second);
  }
  const out = (node: Element) => ['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '');
  if (out(a) && !out(b)) return 'behind';
  const order = (node: Element) => [Number(declared(w, node, 'order') ?? 0), Array.from(box!.children).indexOf(node)];
  const [ka, kb] = [order(a), order(b)];
  const firstComes = ka[0] !== kb[0] ? ka[0] < kb[0] : ka[1] < kb[1];
  const row = laysInRow(w, box);
  return row ? (firstComes ? 'left' : 'right') : (firstComes ? 'above' : 'below');
}
function arrangeInside(w: PortfolioWorld, box: Element, first: Element, second: Element): Side {
  const down = (node: Element) => (node === box ? node : Array.from(box.children).find((child) => child === node || child.contains(node)));
  const [a, b] = [down(first), down(second)];
  if (!a || !b || a === b) fail('The two parts cannot be told apart inside their box');
  return arrange(w, first, second);
}
const arrangedAs = (w: PortfolioWorld, first: Element, second: Element, side: Side, what: string) => {
  const found = arrange(w, first, second);
  if (found !== side) fail(`${what}: the first stands ${found} the second, not ${side}`);
};

// The width the spec gives a panel's capture: its column of the panel's grid (the first track, or the last when the
// figure comes second), in px, from the grid the stylesheet declares.
const track = (w: PortfolioWorld, section: Element, which: 'first' | 'last') => {
  const template = declared(w, section, 'grid-template-columns') ?? fail('The panel declares no columns');
  const tracks = splitSpaces(template);
  const ordered = which === 'first' ? tracks : [...tracks].reverse();
  const gap = lengthDeclared(w, section, 'gap') ?? lengthDeclared(w, section, 'column-gap') ?? 0;
  const [, rightPad, , leftPad] = sidesOf(w, section, 'padding');
  const inline = lengthDeclared(w, section, 'padding-inline');
  const inner = w.media.width - (inline === undefined ? leftPad + rightPad : 2 * inline);
  return firstColumn(ordered.join(' '), inner, gap, w.media) ?? fail(`The columns "${template}" cannot be measured`);
};

// The height the stylesheet gives a protagonist, in px (R58): a phone is as tall as its width times the phone's proportions;
// an image is its width over its proportions, held at its `max-height`.
function protagonistHeight(w: PortfolioWorld, name: string) {
  const { kind, section, figure } = protagonist(w, name);
  const viewport = w.media;
  if (kind === 'phone') {
    const phone = figure.querySelector('.droid, .android') ?? fail('The figure has no phone');
    // A `%` term of the width is the figure's column, wider than the other terms at every R14 size: it takes no part in the minimum.
    const width = declared(w, phone, 'width') ?? fail('The phone declares no width');
    const px = lengthOf(width.replace(/\bmin\(\s*100%\s*,/, 'min('), viewport) ?? lengthOf(width.replace(/100%/g, '99999px'), viewport) ?? fail(`The phone's width "${width}" cannot be measured`);
    return px * PHONE_PROPORTIONS;
  }
  const image = figure.querySelector('img') ?? fail('The protagonist has no image');
  const cap = lengthDeclared(w, image, 'max-height');
  const entry = IMAGES[(image.getAttribute('src') ?? '').split('/').pop()!] as { width: number; height: number } | undefined;
  const ratioDeclared = aspectOf(w, image) ?? (entry ? entry.width / entry.height : undefined);
  if (cap === undefined && ratioDeclared === undefined) fail('The image has neither a cap nor proportions');
  const inline = (sidesOf(w, section, 'padding')[1] + sidesOf(w, section, 'padding')[3]);
  const width = laysInRow(w, section) ? track(w, section, arrange(w, figure, query(w, `#${PROTAGONISTS[name].id} ${PROTAGONISTS[name].copy}`)) === 'right' ? 'last' : 'first') : viewport.width - inline;
  const capWidth = lengthDeclared(w, figure, 'max-width');
  const natural = ratioDeclared === undefined ? Infinity : Math.min(width, capWidth ?? Infinity) / ratioDeclared;
  return Math.min(cap ?? Infinity, natural);
}

// What a panel counts as a capture: an image of the app or the site that the panel shows (a photo, a logo or artwork is not one).
const captureImages = (section: Element) => Array.from(new Set(Array.from(section.querySelectorAll('[data-role="zoom"] img, .browser img, .mtd-desk img, .android .screen-area img, .screen img'))));


// Where the transform of an element turns it around its vertical axis: positive turns it toward the right.
const turnOf = (w: PortfolioWorld, node: Element) => {
  const transform = declared(w, node, 'transform') ?? fail('The protagonist is not transformed');
  const found = /rotateY\(\s*(-?\d*\.?\d+)deg\s*\)/.exec(transform) ?? fail(`"${transform}" does not turn it around its vertical axis`);
  return parseFloat(found[1]);
};

// The panel's one link to its project page: the button of R58.
const pageButton = (w: PortfolioWorld, name: string) => {
  const links = Array.from(panelOf(w, name).querySelectorAll('a')).filter((link) => link.closest('.to-page'));
  return links.length === 1 ? links[0] : fail(`The ${name} panel has ${links.length} page buttons`);
};

const monospaced = (w: PortfolioWorld, node: Element) => /monospace|JetBrains Mono/i.test(`${declared(w, node, 'font-family') ?? ''} ${declared(w, node, 'font') ?? ''}`);


type Protagonist = ReturnType<typeof protagonist>;
const rowsIn = (copy: Element, count: number) => { if (copy.querySelectorAll('.specs > div').length !== count) fail(`The copy holds ${copy.querySelectorAll('.specs > div').length} spec rows`); };
const LAYOUTS: Record<string, (w: PortfolioWorld, found: Protagonist) => void> = {
  'the phone at the left, the copy and its callout at the right': (w, { figure, copy }) => {
    arrangedAs(w, figure, copy, 'left', 'The phone and the copy');
    if (!copy.querySelector('.callout')) fail('The copy holds no callout');
  },
  'the copy, then the phone': (w, { figure, copy }) => arrangedAs(w, copy, figure, 'above', 'The copy and the phone'),
  'the copy at the left, the phone at the right': (w, { figure, copy }) => arrangedAs(w, copy, figure, 'left', 'The copy and the phone'),
  'the window at the left, the copy at the right': (w, { figure, copy }) => arrangedAs(w, figure, copy, 'left', 'The window and the copy'),
  'the window on top': (w, { figure, copy }) => arrangedAs(w, figure, copy, 'above', 'The window and the copy'),
  'the copy and three spec rows at the left, the phone at the right': (w, { figure, copy }) => { arrangedAs(w, copy, figure, 'left', 'The copy and the phone'); rowsIn(copy, 3); },
  'the copy and the rows, then the phone': (w, { figure, copy }) => { arrangedAs(w, copy, figure, 'above', 'The copy and the phone'); rowsIn(copy, 3); },
  'the photo on top, the copy under it': (w, { figure, copy }) => {
    if (['absolute', 'fixed'].includes(declared(w, figure, 'position') ?? '')) {
      const inset = splitSpaces(declared(w, figure, 'inset') ?? '');
      const top = declared(w, figure, 'top') ?? inset[0];
      if (!/^0(px)?$/.test(top ?? '') || !(inset[2] === 'auto' || declared(w, figure, 'bottom') === 'auto')) fail('The photo is not pinned to the top');
      if (parseFloat(declared(w, figure, 'height') ?? '100') >= 100) fail('The photo covers the copy');
      if (!(figure.compareDocumentPosition(copy) & 4)) fail('The copy comes before the photo');
    } else arrangedAs(w, figure, copy, 'above', 'The photo and the copy');
  },
  'the figure at the left, the copy at the right': (w, { figure, copy }) => arrangedAs(w, figure, copy, 'left', 'The figure and the copy'),
  'the copy, the phone rising from the bottom edge': (w, { section, figure, copy }) => {
    arrangedAs(w, copy, figure, 'above', 'The copy and the phone');
    const phone = query(w, '#reibot .rb-phone');
    if (!/\+/.test(declared(w, phone, 'height') ?? '') && declared(w, phone, 'position') !== 'absolute') fail('The phone does not run past the bottom of its figure');
    if (declared(w, section, 'overflow') !== 'hidden') fail('The panel does not clip the phone');
  },
  'the screen on top, under it the title and lead at the left and the button at the right': (w, { section, figure, copy }) => {
    arrangedAs(w, figure, copy, 'above', 'The screen and the bar');
    arrangedAs(w, section.querySelector('.cinema-head')!, section.querySelector('.to-page')!, 'left', 'The title and the button');
  },
  'the screen on top, then the title, the lead and the button': (w, { section, figure, copy }) => {
    arrangedAs(w, figure, copy, 'above', 'The screen and the bar');
    arrangedAs(w, section.querySelector('.cinema-head')!, section.querySelector('.to-page')!, 'above', 'The title and the button');
  },
  'the copy at the left, the window at the right': (w, { figure, copy }) => arrangedAs(w, copy, figure, 'left', 'The copy and the window'),
  'the photo on top, under it the copy at the left and two figures at the right': (w, { section, figure, copy }) => {
    arrangedAs(w, figure, copy, 'above', 'The photo and the band');
    arrangedAs(w, section.querySelector('.poster-copy')!, section.querySelector('.poster-stats')!, 'left', 'The copy and the figures');
  },
  'the photo, then the copy, then the figures': (w, { section, figure, copy }) => {
    arrangedAs(w, figure, copy, 'above', 'The photo and the band');
    arrangedAs(w, section.querySelector('.poster-copy')!, section.querySelector('.poster-stats')!, 'above', 'The copy and the figures');
  },
  'the photo and the tiles at the left, the work order at the right': (w, { section, figure, copy }) => {
    arrangedAs(w, figure, copy, 'left', 'The photo and the work order');
    if (!figure.querySelector('.bench-photo') || !figure.querySelector('.scope')) fail('The photo and the tiles are not together');
    if (!copy.querySelector('.order') || !section.contains(copy)) fail('The work order is not in the copy');
  },
  'the photo on top': (w, { figure, copy }) => arrangedAs(w, figure, copy, 'above', 'The photo and the copy'),
  'the copy at the left, the photo at the right': (w, { figure, copy }) => arrangedAs(w, copy, figure, 'left', 'The copy and the photo'),
  // The photo's box spans the panel, so its place is the image's (R51).
  'the copy on a card at the bottom left, the photo at the right': (w, { section, copy }) => {
    if (declared(w, section, 'justify-content') !== 'flex-end' || declared(w, section, 'align-items') !== 'flex-start') fail('The copy is not at the bottom left');
    if (!coloursIn(['background', 'background-color'].map((property) => declared(w, copy, property) ?? '').join(' ')).length) fail('The copy is not on a card');
    kioskAtTheRight(w);
  }
};

const varietyDefinitions: StepDefinition[] = [
  { pattern: /^the (.+) panel has no (<content>|bullets|chips|feature list)$/, run: (w, name, content) => noContent(w, name, content) },
  { pattern: /^the (.+) panel's chips read, in order, "(.+)"$/, run: (w, name, items) => {
    const scope = name === 'archnas' ? '#ventiladores .half-nas' : name === 'fan controller' ? '#ventiladores .half-fan' : `#${PANEL_LOOKUP[name] ?? fail(`Unknown panel "${name}"`)}`;
    const read = Array.from(query(w, scope).querySelectorAll('.chips li')).map((node) => words(node.textContent ?? ''));
    if (JSON.stringify(read) !== JSON.stringify(items.split(', '))) fail(`The ${name} chips read ${JSON.stringify(read)}`);
  } },
  { pattern: /^cv.html still names "(.+)"$/, run: (_, technology) => {
    if (!words(cvDocument().body.textContent ?? '').includes(technology)) fail(`cv.html does not name "${technology}"`);
  } },
  { pattern: /^the protagonist of the (.+) panel is (<protagonist>)$/, run: (w, name, description) => {
    const { image, figure } = protagonist(w, name);
    if (PROTAGONIST_DESCRIPTIONS[name] !== description) fail(`The protagonist of the ${name} panel is ${PROTAGONIST_DESCRIPTIONS[name]}, not ${description}`);
    const file = image().split('/').pop()!;
    const drawn = Array.from(figure.querySelectorAll('img')).find((img) => (img.getAttribute('src') ?? '').endsWith(file));
    if (!drawn) fail(`The ${name} panel does not draw ${file} as ${description}`);
    if (!shownElement(w.sheet, drawn!, w.media)) fail(`The protagonist of the ${name} panel is not shown`);
  } },
  { pattern: /^the (.+) panel shows at most 1 capture$/, run: (w, name) => {
    const found = captureImages(panelOf(w, name));
    if (found.length > 1) fail(`The ${name} panel shows ${found.length} captures`);
  } },
  { pattern: /^the (.+) panel lays out (<layout>)$/, run: (w, name, layout) => {
    const arrangement = LAYOUTS[layout] ?? fail(`Unknown layout "${layout}"`);
    arrangement(w, protagonist(w, name));
  } },
  { pattern: /^no two neighbouring project panels put the same kind of figure on the same side of the copy$/, run: (w) => {
    const ids = Array.from(w.document.querySelectorAll('main > section')).map((node) => node.id);
    const figures = Object.entries(PROTAGONISTS).map(([name, found]) => ({ name, id: found.id, kind: found.kind, side: arrange(w, protagonist(w, name).figure, protagonist(w, name).copy) }));
    for (let at = 1; at < figures.length; at += 1) {
      const [before, after] = [figures[at - 1], figures[at]];
      if (ids.indexOf(after.id) - ids.indexOf(before.id) !== 1) continue;
      if (before.kind === after.kind && before.side === after.side) fail(`${before.name} and ${after.name} put a ${after.kind} ${after.side} of the copy`);
    }
  } },
  { pattern: /^the protagonist of the (.+) panel takes at least (<share>) % of the panel's height$/, run: (w, name, share) => {
    if (PROTAGONIST_SHARES[`${w.media.width}|${name}`] !== Number(share)) fail(`R58 asks ${PROTAGONIST_SHARES[`${w.media.width}|${name}`]} % of ${name} at ${w.media.width}px, not ${share} %`);
    const height = protagonistHeight(w, name);
    const panelHeight = lengthDeclared(w, panelOf(w, name), 'min-height') ?? w.media.height;
    if ((height / panelHeight) * 100 < Number(share)) fail(`The protagonist takes ${((height / panelHeight) * 100).toFixed(0)} % of the panel's height, not ${share} %`);
  } },
  { pattern: /^the Pyzza! browser window takes at least 55 % of its panel's width$/, run: (w) => {
    const { section, figure, copy } = protagonist(w, 'vegan pizza venture');
    if (!laysInRow(w, section)) fail('The panel is not in two columns');
    const column = track(w, section, arrange(w, figure, copy) === 'right' ? 'last' : 'first');
    if ((column / w.media.width) * 100 < 55) fail(`The window's column is ${((column / w.media.width) * 100).toFixed(0)} % of the panel's width`);
    const holder = figure.querySelector('.browser') ?? fail('The panel has no browser window');
    const width = declared(w, figure, 'max-width');
    if (width !== undefined && width !== 'none' && (lengthOf(width, w.media) ?? Infinity) < column) fail(`The window's figure is capped at ${width}`);
    if (!shownElement(w.sheet, holder, w.media)) fail('The window is not shown');
  } },
  { pattern: /^the protagonist of the (.+) panel is turned about (<angle>)deg toward (<direction>)$/, run: (w, name, angle, direction) => {
    const target = name === 'vegan pizza venture' ? query(w, '#pyzza .browser') : protagonist(w, name).figure.querySelector('.droid') ?? fail('No phone');
    const turn = turnOf(w, target);
    if (Math.abs(Math.abs(turn) - Number(angle)) > 1) fail(`The protagonist is turned ${turn}deg, not about ${angle}deg`);
    const toward = facing(turn);
    if (toward !== direction) fail(`The protagonist is turned toward ${toward}, not ${direction}`);
  } },
  { pattern: /^the protagonist of the (.+) panel has a soft glow of the panel's colour behind it$/, run: (w, name) => {
    const { figure } = protagonist(w, name);
    const get = (property: string) => w.sheet.value(figure, property, w.media, { pseudo: true });
    if (get('content') === undefined) fail('The figure draws no glow behind it');
    const background = get('background') ?? fail('The glow has no background');
    const colour = hexes(coloursIn(w.sheet.resolve(figure, background, w.media)).filter((item) => item[3] === 1));
    if (!/radial-gradient/.test(background) || !colour.includes(PANEL_GLOWS[name] ?? fail(`No glow colour for ${name}`))) fail(`The glow is "${background}", not ${PANEL_GLOWS[name]}`);
    if (!/blur\(/.test(get('filter') ?? '')) fail('The glow is not soft');
    if (!(Number(get('z-index') ?? 0) < 0)) fail('The glow is not behind the figure');
    if (Number(get('opacity') ?? 1) > 0.5) fail('The glow is not soft');
  } },
  { pattern: /^every (<panel>) capture is shown whole$/, run: (w, name) => {
    const found = protagonist(w, name);
    for (const img of Array.from(found.figure.querySelectorAll<HTMLImageElement>('img'))) {
      if (['none', 'scale-down'].includes(declared(w, img, 'object-fit') ?? '')) fail('A capture is clipped');
      for (const node of [img, img.closest('[data-role="zoom"]')!]) {
        const height = declared(w, node, 'max-height');
        if (height !== undefined && !['none', 'auto'].includes(height)) fail(`A capture is held to a height of ${height}`);
      }
      if (!shownElement(w.sheet, img, w.media)) fail('A capture is not shown');
    }
  } },
  { pattern: /^the (<panel>) panel's detail link reads "(.+)" and leads to (<page>) in the same tab$/, run: (w, name, label, address) => {
    const link = pageButton(w, name);
    if (words(link.textContent ?? '') !== label) fail(`The button reads "${words(link.textContent ?? '')}"`);
    if (link.getAttribute('href') !== address) fail(`The button leads to ${link.getAttribute('href')}`);
    if (link.hasAttribute('target') || link.hasAttribute('download')) fail('The button does not open in the same tab');
  } },
  { pattern: /^the (<panel>) panel's detail link has at most 20 characters$/, run: (w, name) => {
    const text = words(pageButton(w, name).textContent ?? '');
    if (text.length > 20) fail(`"${text}" has ${text.length} characters`);
  } },
  { pattern: /^the labels of the 11 page buttons all differ$/, run: (w) => {
    const labels = Array.from(w.document.querySelectorAll('.to-page a')).map((link) => words(link.textContent ?? ''));
    if (labels.length !== 11 || new Set(labels).size !== 11) fail(`The page has ${labels.length} page buttons: ${JSON.stringify(labels)}`);
  } },
  { pattern: /^no page button reads "(.+)"$/, run: (w, old) => {
    if (!OLD_PAGE_BUTTONS.includes(old)) fail(`"${old}" is not a label the page buttons wore before`);
    for (const link of Array.from(w.document.querySelectorAll('.to-page a'))) if (words(link.textContent ?? '') === old) fail(`A page button reads "${old}"`);
  } },
  { pattern: /^the (<panel>) panel's lead has (<sentences>) sentences$/, run: (w, name, count) => {
    const lead = words(panelOf(w, name).querySelector('.lead')?.textContent ?? '');
    if (sentencesOf(lead) !== Number(count)) fail(`The lead has ${sentencesOf(lead)} sentences: "${lead}"`);
  } },
  { pattern: /^the Pyzza! detail link sits under the lead of the Pyzza! panel$/, run: (w) => {
    arrangedAs(w, query(w, '#pyzza .lead'), pageButton(w, 'Pyzza!'), 'above', 'The lead and the button');
  } },
  { pattern: /^the Centro de Estudiantes detail link sits under the lead of the Centro de Estudiantes panel$/, run: (w) => {
    arrangedAs(w, query(w, '#centro-estudiantes .lead'), pageButton(w, 'Centro de Estudiantes'), 'above', 'The lead and the button');
  } },
  { pattern: /^the lead of the Centro de Estudiantes panel is set (smaller|no smaller|<relation>) than on the 390x844 phone$/, run: (w, relation) => {
    const lead = query(w, '#centro-estudiantes .lead');
    const sizeAt = (media: PortfolioWorld['media']) => lengthOf(w.sheet.resolve(lead, w.sheet.value(lead, 'font-size', media) ?? fail('The lead sets no size'), media), media) ?? fail('The lead\'s size cannot be measured');
    const here = sizeAt(w.media);
    const there = sizeAt({ ...w.media, width: 390, height: 844 });
    if (relation === 'smaller' ? !(here < there) : relation === 'no smaller' ? here < there : fail(`Unknown relation "${relation}"`)) fail(`The lead is ${here}px, on the taller phone ${there}px`);
  } },
  { pattern: /^the (Tareas Hogar) panel's callout reads "(.+)"$/, run: (w, name, callout) => {
    const read = words(panelOf(w, name).querySelector('.callout')?.textContent ?? '');
    if (read !== callout) fail(`The callout reads "${read}"`);
  } },
  { pattern: /^the (Tareas Hogar|Menú) capture is in the Android phone, labelled "(<label>): (<description>)"$/, run: (w, name, label, description) => {
    const buttons = Array.from(panelOf(w, name).querySelectorAll('[data-role="zoom"]'));
    if (buttons.length !== 1) fail(`${buttons.length} captures`);
    if (!buttons[0].closest('.android .screen-area')) fail('The capture is not in the Android phone\'s screen');
    if (buttons[0].getAttribute('aria-label') !== `${label}: ${description}`) fail(`The capture is labelled "${buttons[0].getAttribute('aria-label')}"`);
  } },
  { pattern: /^the caption of the (Tareas Hogar|Menú) capture is neither shown nor read$/, run: (w, name) => {
    const caption = panelOf(w, name).querySelector('figcaption') ?? fail('The capture has no caption to hide');
    if (shownElement(w.sheet, caption, w.media)) fail('The caption is shown');
    if (inAccessibilityTree(w.sheet, caption, w.media)) fail('The caption is read by screen readers');
  } },
  { pattern: /^the Germinator panel shows only the phone capture "(.+)"$/, run: (w, description) => {
    const buttons = Array.from(query(w, '#germinator').querySelectorAll('[data-role="zoom"]'));
    if (buttons.length !== 1) fail(`${buttons.length} captures`);
    if (!buttons[0].closest('.android .screen-area')) fail('The capture is not in the Android phone');
    if (buttons[0].querySelector('img')?.getAttribute('alt') !== description) fail(`The capture is described "${buttons[0].querySelector('img')?.getAttribute('alt')}"`);
    if (!shownElement(w.sheet, buttons[0], w.media)) fail('The capture is not shown');
  } },
  { pattern: /^the Germinator panel has 3 spec rows$/, run: (w) => {
    const rows = query(w, '#germinator').querySelectorAll('.specs > div');
    if (rows.length !== 3) fail(`${rows.length} spec rows`);
  } },
  { pattern: /^spec row (.+) of the Germinator panel reads "(.+)" with "(.+)" in monospace$/, run: (w, position, key, value) => {
    const row = query(w, '#germinator').querySelectorAll('.specs > div')[Number(position) - 1] ?? fail(`No spec row ${position}`);
    const [name, text] = [row.querySelector('dt'), row.querySelector('dd')];
    if (words(name?.textContent ?? '') !== key || words(text?.textContent ?? '') !== value) fail(`Row ${position} reads "${words(name?.textContent ?? '')}" with "${words(text?.textContent ?? '')}"`);
    for (const node of [name!, text!]) if (!monospaced(w, node)) fail('A spec row is not in monospace');
  } },
  { pattern: /^the Restobar Friends photo is the panel's only image$/, run: (w) => {
    const images = Array.from(query(w, '#friends').querySelectorAll('img'));
    if (images.length !== 1 || !images[0].closest('.rb-frame')) fail(`The panel draws ${images.length} images`);
  } },
  { pattern: /^the Pyzza! costing capture shows whole in the browser window headed "(.+)", with nothing over it$/, run: (w, caption) => {
    const window = query(w, '#pyzza .browser');
    if (words(window.querySelector('.bar .addr')?.textContent ?? '') !== caption) fail(`The window is headed "${words(window.querySelector('.bar .addr')?.textContent ?? '')}"`);
    const found = window.querySelectorAll('img');
    if (found.length !== 1) fail(`The window holds ${found.length} images`);
    if (window.querySelector('.seal, .polaroid, .badge, .built-badge')) fail('Something stands over the capture');
    if (!shownElement(w.sheet, found[0], w.media)) fail('The capture is not shown');
  } },
  { pattern: /^the Pyzza! browser window is at the left of the copy, turned about 8deg around its vertical axis and rotated -1deg$/, run: (w) => {
    const { figure, copy } = protagonist(w, 'vegan pizza venture');
    arrangedAs(w, figure, copy, 'left', 'The window and the copy');
    const transform = declared(w, query(w, '#pyzza .browser'), 'transform') ?? fail('The window is not transformed');
    if (!/rotateY\(\s*8deg\s*\)/.test(transform) || !/rotate\(\s*-1deg\s*\)/.test(transform)) fail(`The window's transform is "${transform}"`);
  } },
  { pattern: /^the Pyzza! browser window headed "(.+)" is on top of the copy, full width and not rotated$/, run: (w, caption) => {
    const window = query(w, '#pyzza .browser');
    if (words(window.querySelector('.bar .addr')?.textContent ?? '') !== caption) fail('The window is headed otherwise');
    const { figure, copy } = protagonist(w, 'vegan pizza venture');
    arrangedAs(w, figure, copy, 'above', 'The window and the copy');
    const transform = declared(w, window, 'transform');
    if (transform !== undefined && transform !== 'none' && !/^rotate\(\s*-?\d*\.?\d+deg\s*\)$/.test(transform)) fail(`The window is turned: ${transform}`);
    if (Math.abs(parseFloat(/-?\d*\.?\d+/.exec(transform ?? '0')?.[0] ?? '0')) > 1.5) fail('The window is rotated');
    const width = declared(w, figure, 'max-width');
    if (width !== undefined && width !== 'none') fail(`The window's figure is capped at ${width}`);
  } },
  { pattern: /^the Pyzza! browser window shows the costing capture cropped to a square from its top left corner$/, run: (w) => {
    const image = query(w, '#pyzza .browser img');
    if (declared(w, image, 'aspect-ratio') !== '1') fail(`The capture's proportions are ${declared(w, image, 'aspect-ratio')}`);
    if (declared(w, image, 'object-fit') !== 'cover' || declared(w, image, 'object-position') !== 'left top') fail('The capture is not cropped from its top left corner');
  } },
  { pattern: /^the Pyzza! costing capture is printed whole, uncropped and without the tilt, in its window with its header$/, run: (w) => {
    const window = query(w, '#pyzza .browser');
    for (const node of [window, window.querySelector('.bar') ?? fail('No header'), window.querySelector('img') ?? fail('No capture')]) if (!shownElement(w.sheet, node, w.media)) fail('A part of the window does not print');
    const transform = declared(w, window, 'transform');
    if (transform !== undefined && transform !== 'none') fail(`The window prints with "${transform}"`);
    const image = window.querySelector('img')!;
    if (declared(w, image, 'aspect-ratio') !== 'auto' || ['none', 'auto'].every((none) => declared(w, image, 'max-height') !== none)) fail('The capture prints cropped');
  } },
  { pattern: /^the Mate, Tinta y Disparate panel shows one capture of the site, its desktop window, with an empty text alternative$/, run: (w) => {
    const images = captureImages(query(w, '#disparate'));
    if (images.length !== 1 || !images[0].closest('.mtd-desk')) fail(`The panel shows ${images.length} captures`);
    if (images[0].getAttribute('alt') !== '') fail('The capture has a text alternative');
  } },
  { pattern: /^the Mate, Tinta y Disparate desktop window stands alone, with no phone over it$/, run: (w) => {
    const figure = query(w, '#disparate .mtd-tiles');
    if (figure.querySelector('.android, .mtd-phone')) fail('A phone stands over the window');
    if (figure.querySelectorAll('img').length !== 1) fail('The window is not alone');
  } },
  { pattern: /^the Centro de Estudiantes photo is (<ratio>) and at most (<share>) % of the screen's height$/, run: (w, ratio, share) => {
    const image = query(w, '#centro-estudiantes .poster-photo img');
    const [a, b] = ratio.split(':').map(Number);
    if (!(a > 0 && b > 0)) fail(`"${ratio}" is not a proportion`);
    if (!(Math.abs((aspectOf(w, image) ?? 0) - a / b) <= 0.01)) fail(`The photo's proportions are ${declared(w, image, 'aspect-ratio')}, not ${ratio}`);
    if (TEAM_PHOTO_SHARES[w.media.width] !== Number(share)) fail(`R29 allows ${TEAM_PHOTO_SHARES[w.media.width]} % at ${w.media.width}px, not ${share} %`);
    const cap = lengthDeclared(w, image, 'max-height') ?? fail('The photo has no height cap');
    if ((cap / w.media.height) * 100 > Number(share) + 0.01) fail(`The photo is capped at ${((cap / w.media.height) * 100).toFixed(1)} % of the screen`);
  } },
  { pattern: /^the (Centro de Estudiantes|Turnero del CED) photo is decorative and not a button that enlarges it$/, run: (w, name) => {
    const found = protagonist(w, name);
    const images = Array.from(found.figure.querySelectorAll('img'));
    if (!images.length) fail('The panel has no photo');
    for (const image of images) {
      if (image.closest('button, a, [data-role="zoom"]')) fail('The photo is a control');
      if (image.getAttribute('alt') !== '' && !image.closest('[aria-hidden="true"]')) fail('The photo has a text alternative and is not hidden');
    }
    if (found.section.querySelector('[data-role="zoom"]')) fail('The panel has a screenshot button');
  } },
  { pattern: /^the Centro de Estudiantes panel has 2 figures$/, run: (w) => {
    const found = query(w, '#centro-estudiantes').querySelectorAll('.poster-stats > li');
    if (found.length !== 2) fail(`${found.length} figures`);
  } },
  { pattern: /^figure (.+) of the Centro de Estudiantes panel reads "(.+)" with "(.+)"$/, run: (w, position, value, label) => {
    const item = query(w, '#centro-estudiantes').querySelectorAll('.poster-stats > li')[Number(position) - 1] ?? fail(`No figure ${position}`);
    const number = words(item.querySelector('b')?.textContent ?? '');
    const line = words(item.textContent ?? '').slice(number.length).trim();
    if (number !== value || line !== label) fail(`Figure ${position} reads "${number}" with "${line}"`);
  } },
  { pattern: /^screen readers get the lead of the Centro de Estudiantes panel and both figures with their lines$/, run: (w) => {
    const panelNode = query(w, '#centro-estudiantes');
    const heard = [panelNode.querySelector('.lead'), ...Array.from(panelNode.querySelectorAll('.poster-stats li'))];
    if (heard.length !== 3) fail(`${heard.length} texts`);
    for (const node of heard) if (!inAccessibilityTree(w.sheet, node!, w.media)) fail(`"${words(node!.textContent ?? '')}" is not read by screen readers`);
  } },
  { pattern: /^screen readers get the FAU lead, checklist and four tiles$/, run: (w) => {
    const heard = [query(w, '#fau .lead'), query(w, '#fau .order'), ...Array.from(query(w, '#fau').querySelectorAll('.scope li'))];
    if (heard.length !== 6) fail(`${heard.length} pieces`);
    for (const node of heard) if (!inAccessibilityTree(w.sheet, node, w.media)) fail(`"${words(node.textContent ?? '')}" is not read by screen readers`);
  } },
  { pattern: /^the page has 6 screenshot buttons$/, run: (w) => {
    const found = new Set(Array.from(w.document.querySelectorAll('[data-role="zoom"] img')).map((img) => img.getAttribute('src')));
    if (found.size !== 6) fail(`The page has ${found.size} screenshot buttons`);
  } }
];

const definitions: StepDefinition[] = [
  ...photoSteps({ arrange }),
  ...project.steps,
  ...tendal,
  ...tareas,
  ...flow,
  ...hero,
  ...look,
  ...varietyDefinitions,
  { pattern: /^I open the portfolio with no stored language$/, run: (w) => { w.storage.delete(STORAGE_KEYS.language); w.open(); } },
  { pattern: /^I reload the portfolio$/, run: (w) => w.open(w.dom.window.location.href, 'reload') },
  // The build is deterministic: a dist/ already built from the current sources is the one this build would place. Building it
  // again in every worker swapped dist/ under the steps of other workers that were reading it.
  { pattern: /^I build the portfolio$/, run: () => { if (!existsSync(`${BUILD.outputDir}/index.html`) || staleFiles().length) execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' }); } },
  // R40: a plate file of the current logo, read as text: the plate is a rect filled with a gradient that passes through
  // the plate's colour, and the light is drawn with that colour in a gradient, under a translucent halo or aura of it.
  { pattern: /^(assets\/site\/\S+\.svg|<file>) draws its plate as a gradient through (#[0-9a-f]{6}|<plate>) with a glowing (#[0-9a-f]{6}|<light>) light$/i, run: (_w, file, plate, light) => {
    if (!/^assets\/site\//.test(file) || !/^#/.test(plate) || !/^#/.test(light)) fail(`Unknown logo file, plate or light: ${file}, ${plate}, ${light}`);
    const svg = readFileSync(file, 'utf8');
    const gradients = new Map(Array.from(svg.matchAll(/<(linear|radial)Gradient\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/\1Gradient>/g)).map((found) => [found[2], found[3].toLowerCase()]));
    const stopsOf = (id: string) => gradients.get(id) ?? fail(`${file} has no gradient #${id}`);
    const filled = (tag: string) => Array.from(svg.matchAll(new RegExp(`<${tag}\\b[^>]*\\bfill="url\\(#([^)]+)\\)"`, 'g'))).map((found) => found[1]);
    const plates = filled('rect');
    if (!plates.length) fail(`${file} draws no plate with a gradient`);
    if (!/stop-color="#[0-9a-f]{6}"[\s\S]*stop-color="#[0-9a-f]{6}"/.test(stopsOf(plates[0]))) fail(`The plate of ${file} is not a gradient`);
    if (!stopsOf(plates[0]).includes(`stop-color="${plate.toLowerCase()}"`)) fail(`The plate of ${file} does not pass through ${plate}`);
    const lights = filled('circle');
    if (!lights.some((id) => stopsOf(id).includes(`stop-color="${light.toLowerCase()}"`))) fail(`The light of ${file} is not drawn with ${light}`);
    const halo = new RegExp(`<circle\\b[^>]*fill="${light}"[^>]*fill-opacity="0?\\.\\d+"`, 'i').test(svg)
      || plates.slice(1).some((id) => /stop-opacity="0?\.\d+"/.test(stopsOf(id)) && stopsOf(id).includes(`stop-color="${light.toLowerCase()}"`))
      || plates.slice(1).some((id) => /stop-opacity="0?\.\d+"/.test(stopsOf(id)) && /stop-color="#10b981"/.test(stopsOf(id)));
    if (!halo) fail(`The light of ${file} does not glow`);
  } },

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
  { pattern: /^the visible language is (Spanish|English|<language>)$/, run: (w, name) => {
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

  { pattern: /^the page shows the eighteen panels in order with nothing collapsed$/, run: (w) => {
    const ids = sectionIds(w);
    if (ids.length !== 18 || JSON.stringify(ids) !== JSON.stringify(PANELS.map((item) => item.id))) fail(`Panels: ${ids}`);
    if (w.document.querySelector('main [hidden], details, [aria-expanded="false"]')) fail('Collapsed content');
  } },
  { pattern: /^every app screenshot is a button labelled "([^"]+)" followed by its description$/, run: (w, label) => {
    const shots = APP_SCREENSHOTS.map(([id, src]) => w.document.querySelector(`#${id} img[src="../${src}"]`));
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
    const expected = APP_SCREENSHOTS.map(([, src]) => `../${src}`);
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
    if (w.dom.window.location.href !== 'https://reimon.dev/es/') fail(`Address is ${w.dom.window.location.href}`);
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
    if (download?.getAttribute('href') !== '../cv.pdf' || !download.hasAttribute('download')) fail('Contact CV download missing');
  } },
  { pattern: /^no phone number is in the page DOM$/, run: (w) => {
    if (hasPhoneNumber(root(w).outerHTML) || w.document.querySelector('a[href^="tel:"]')) fail('Phone is in the DOM');
  } },
  { pattern: /^every technology the page names appears in (cv(?:-en)?\.html|<cv>)$/, run: (w, file) => {
    const language = root(w).lang as Language;
    if (file !== DELIVERY.cvHtml[language]) fail(`${file} is not the CV of a page in "${language}"`);
    const cv = (cvDocument(file).body.textContent ?? '').toLowerCase();
    const missing = technologies(language).filter((name) => !cv.includes((PRINT_ALIASES[language][name] ?? name).toLowerCase()));
    if (missing.length) fail(`Not in ${file}: ${missing.join(', ')}`);
  } },
  { pattern: /^the page shows no excluded fact$/, run: (w) => {
    const html = root(w).outerHTML;
    if (hasForbiddenText(html)) fail('Forbidden fact');
    for (const term of [/\bPHP\b/, /Clojure/i, /27[- ](celdas|cell)/i, /estado civil|marital status|casado|married/i, /salud|health/i]) {
      if (term.test(app(w).textContent ?? '')) fail(`Excluded fact ${term}`);
    }
  } },

  { pattern: /^the printed page is A4 portrait with dark ink on a light background$/, run: (w) => {
    if (w.kind === 'page') return project.printedPage(w);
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
  { pattern: /^Space Grotesk, Inter, JetBrains Mono and Playfair Display are served from assets\/fonts$/, run: () => {
    const faces = Array.from(styles().matchAll(/@font-face \{ font-family: "([^"]+)";[^}]*url\("([^"]+)"\)/g));
    for (const family of ['Space Grotesk', 'Inter', 'JetBrains Mono', 'Playfair Display']) {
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
  { pattern: /^dist\/ ships (.+) unchanged$/, run: (_, names) => {
    const files = names.split(/, | and /);
    if (JSON.stringify([...files].sort()) !== JSON.stringify([...CV_FILES].sort())) fail(`The CV is ${CV_FILES.join(', ')}`);
    for (const file of files) if (!readFileSync(`${BUILD.outputDir}/${file}`).equals(readFileSync(file))) fail(`dist/${file} differs`);
  } },
  { pattern: /^the hero link "(.+)" downloads (cv(?:-en)?\.pdf|<cv>)$/, run: (w, label, file) => {
    const download = query(w, '#hero [data-role="cv-download"]');
    // Its name, without the arrow the button shows on phones, which is decoration (R62).
    const name = spokenText(w.sheet, download, w.media);
    if (name !== label) fail(`Download reads "${name}"`);
    if (download.getAttribute('href') !== `../${file}` || !download.hasAttribute('download')) fail(`Download fetches ${download.getAttribute('href')}, not ${file}`);
  } },
  { pattern: /^the hero and the contact panel save (cv(?:-en)?\.pdf|<cv>) as "(.+)"$/, run: (w, file, name) => {
    for (const place of ['#hero', '#contacto']) {
      const links = Array.from(w.document.querySelectorAll(`${place} a[href="../${file}"]`));
      if (links.length !== 1) fail(`${place} has ${links.length} links to ${file}`);
      if (links[0].getAttribute('download') !== name) fail(`${place} saves ${file} as "${links[0].getAttribute('download')}"`);
    }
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
    if (source.getAttribute('media') !== '(max-width: 719px)' || !narrow.startsWith('../') || !existsSync(narrow.slice(3))) fail('No narrow faculty logo');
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

  // The site has one theme, dark (R20): a theme stored by an earlier visit is ignored and the stylesheet has no light one.
  { pattern: /^the screen background is dark$/, run: (w) => {
    if (root(w).dataset.theme === 'light') fail('Theme is light');
    if (!rule(`\n${styles()}`, ':root').includes('--bg: #0d0f12')) fail('Background is not dark');
    if (/data-theme\s*=\s*["']?light/.test(styles())) fail('The stylesheet has rules for a light theme');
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

  // ---------- Opening the page ----------

  { pattern: /^the browser refuses cookies$/, run: (w) => { w.storageRefused = true; } },
  { pattern: /^I open the portfolio in (.+)$/, run: (w, name) => {
    w.storage.clear();
    w.open();
    if (languageCode(name) === 'en') click(w, 'language-toggle');
  } },
  { pattern: /^I have switched the portfolio to English$/, run: (w) => { w.storage.clear(); w.open(); click(w, 'language-toggle'); } },
  // The key an earlier visit's theme choice was stored under; the page no longer reads it (R2, R20).
  { pattern: /^a light theme was stored by an earlier visit$/, run: (w) => { w.storage.set('cv-theme', 'light'); } },
  { pattern: /^I open the portfolio at an address ending in (.+)$/, run: (w, hash) => {
    if (!/^#[a-z0-9-]+$/.test(hash)) fail(`Bad address ending "${hash}"`);
    w.storage.clear();
    w.open(`https://reimon.dev/${hash}`);
  } },
  { pattern: /^the screen is (.+?)(?: with (\S+) pixels per point)?$/, run: (w, size, density) => {
    if (!/^[1-9]\d*x[1-9]\d*$/.test(size)) fail(`Bad screen size "${size}"`);
    const [width, height] = size.split('x').map(Number);
    w.setMedia({ width, height });
    if (density === undefined) return;
    if (!(Number(density) > 0)) fail(`Bad density "${density}"`);
    w.density = Number(density);
  } },
  { pattern: /^reduced motion is (.+)$/, run: (w, setting) => {
    // An unresolved placeholder (a name with a space is not one the runtime replaces) must not read as "off".
    if (!['on', 'off'].includes(setting)) fail(`Reduced motion is "${setting}", not on or off`);
    w.setMedia({ reducedMotion: setting === 'on' });
  } },
  { pattern: /^I open the printable CV$/, run: () => { for (const file of Object.values(DELIVERY.cvHtml)) readFileSync(file, 'utf8'); } },
  { pattern: /^I print the portfolio$/, run: (w) => print(w) },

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
  { pattern: /^the (.+) panel does not show "(.+)"$/, run: (w, name, text) => {
    const node = panelNode(w, name);
    if ((node.textContent ?? '').includes(text) || node.innerHTML.includes(text)) fail(`${name} shows "${text}"`);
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
  // Every label of a chapter is marked as that chapter and shares one colour, a stored light theme changing nothing (R20, R2).
  { pattern: /^every label of the (.+) chapter has the same colour$/, run: (w, chapter) => {
    const labels = Array.from(w.document.querySelectorAll('.chapter')).filter((item) => item.textContent?.trim() === chapter);
    if (labels.length < 2) fail(`Only ${labels.length} "${chapter}" labels`);
    if (root(w).dataset.theme === 'light') fail('The page opened in the light theme');
    const colours = new Set(labels.map((label) => {
      if (label.getAttribute('data-chapter') !== CHAPTERS[chapter]) fail(`${chapter} is marked as ${label.getAttribute('data-chapter')}`);
      return chapterColour(w, label);
    }));
    if (colours.size !== 1) fail(`${chapter} labels have the colours ${[...colours].join(', ')}`);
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

  { pattern: /^the (?!.* of the Curso Inicial project page is printed$)(.+) is printed$/, run: (w, name) => {
    if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is not printed`);
  } },
  { pattern: /^the (?!.* of the (?:bdd-pipeline|Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) project page is not printed$)(.+) is not printed$/, run: (w, name) => {
    if (!isHidden(w.sheet, piece(w.document, name), w.media)) fail(`${name} is printed`);
  } },
  { pattern: /^every panel is printed$/, run: (w) => {
    for (const section of Array.from(w.document.querySelectorAll('main > section'))) {
      if (!shownElement(w.sheet, section, w.media)) fail(`${section.id} is not printed`);
    }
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
    const title = query(w, '#pyzza h2');
    if (readText(title) !== name) fail(`The title is read as "${readText(title)}"`);
    if (!inAccessibilityTree(w.sheet, title, w.media)) fail('The title is hidden from screen readers');
  } },
  { pattern: /^the Pyzza! wordmark is a pizza slice, then "(.+)" in (#[0-9A-Fa-f]{6}) and "(.+)" in (#[0-9A-Fa-f]{6}), in italic (\d+)$/, run: (w, first, firstColour, second, secondColour, weight) => {
    const title = query(w, '#pyzza h2');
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
  { pattern: /^the receipt of the Pyzza! project page is titled "(.+)"$/, run: (w, title) => {
    const read = words(receipt(w).querySelector('figcaption, caption, h3, h4')?.textContent ?? '');
    if (read !== title) fail(`The receipt is titled "${read}"`);
  } },
  { pattern: /^the receipt of the Pyzza! project page has (.+) rows$/, run: (w, count) => {
    if (receiptRows(w).length !== Number(count)) fail(`${receiptRows(w).length} rows`);
  } },
  { pattern: /^row (.+) of the receipt of the Pyzza! project page reads "(.+)" and "(.+)"$/, run: (w, position, label, amount) => {
    const row = receiptRows(w)[Number(position) - 1] ?? fail(`No row ${position}`);
    if (row.label !== label || row.value !== amount) fail(`Row ${position} reads "${row.label}" and "${row.value}"`);
  } },
  { pattern: /^the receipt's note of the Pyzza! project page reads "(.+)"$/, run: (w, note) => {
    const read = words(receipt(w).querySelector(':scope > p, .note')?.textContent ?? '');
    if (read !== note) fail(`The note reads "${read}"`);
  } },
  { pattern: /^screen readers get the receipt of the Pyzza! project page as label and value pairs$/, run: (w) => {
    const ticket = receipt(w);
    const language = root(w).lang;
    if (language !== 'es' && language !== 'en') fail(`The page language is "${language}"`);
    if (!inAccessibilityTree(w.sheet, ticket, w.media)) fail('The receipt is hidden from screen readers');
    const expected = margaritaReceipt().rows as { label: Record<Language, string>; value: Record<Language, string> }[];
    const rows = receiptRows(w);
    if (rows.length !== expected.length) fail(`${rows.length} pairs`);
    rows.forEach((row, index) => {
      if (row.label !== expected[index].label[language] || row.value !== expected[index].value[language]) fail(`Pair ${index + 1} reads "${row.label}" and "${row.value}" in ${language}`);
      if (!row.nodes.every((node) => inAccessibilityTree(w.sheet, node, w.media))) fail(`Pair ${index + 1} is hidden from screen readers`);
    });
  } },

  { pattern: /^the Pyzza! costing capture is announced once by screen readers$/, run: (w) => {
    const found = piece(w.document, 'Pyzza! costing capture').elements!.filter((button) => inAccessibilityTree(w.sheet, button, w.media));
    if (found.length !== 1) fail(`The costing capture is announced ${found.length} times`);
  } },

  { pattern: /^the (pizza venture|presidency|FAU|Mate, Tinta y Disparate|bdd-pipeline|Tareas Hogar|Menú|Germinator) entry of cv.html names "(.+)"$/, run: (_, name, claim) => {
    if (!cvEntryText(name).includes(claim)) fail(`The entry does not name "${claim}"`);
  } },
  { pattern: /^the presidency entry of cv.html has no link$/, run: () => {
    if (cvEntry('presidency').querySelector('a')) fail('The presidency entry has a link');
  } },
  { pattern: /^the pizza venture entry of cv.html does not name "(.+)"$/, run: (_, example) => {
    // The example must be a real one from the app's worked examples, which live on its project page (R55, R58), so a misspelt example cannot pass by being absent.
    if (!JSON.stringify([panel('pyzza'), projectPage('pyzza')]).includes(example)) fail(`"${example}" is not an example of the app`);
    if (cvEntryText('pizza venture').includes(example)) fail(`The entry names "${example}"`);
  } },
  { pattern: /^cv.pdf says what the (pizza venture|presidency|FAU|Mate, Tinta y Disparate|bdd-pipeline|Tareas Hogar|Menú|Germinator) entry of cv.html says$/, run: (_, name) => {
    const entry = cvEntry(name);
    const pdf = pdfText();
    const mini = entry.classList.contains('mini-card');
    for (const part of [entry.querySelector(TITLES), entry.querySelector('.entry-meta'), ...Array.from(entry.querySelectorAll(mini ? '.mini-year, p' : 'li'))].filter(Boolean)) {
      const text = words(part?.textContent ?? '');
      if (!text || !pdf.includes(text)) fail(`cv.pdf does not say "${text}"`);
    }
  } },
  { pattern: /^(cv(?:-en)?\.pdf|<pdf>) is two A4 pages$/, run: (_, file) => {
    const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
    if (Number(/^Pages:\s+(\d+)/m.exec(info)?.[1]) !== 2) fail(`${file} is not two pages: ${/^Pages:.*$/m.exec(info)?.[0]}`);
    const [width, height] = /^Page size:\s+([\d.]+) x ([\d.]+)/m.exec(info)?.slice(1).map(Number) ?? [0, 0];
    if (Math.abs(width - 595.28) > 2 || Math.abs(height - 841.89) > 2) fail(`${file} pages are ${width} x ${height} pt, not A4`);
  } },

  // ---------- The CV in English (R63) ----------

  { pattern: /^cv-en\.html has the entries, the lines and the chips of cv\.html, in the same order$/, run: () => {
    const [spanish, english] = (['es', 'en'] as const).map((language) => Array.from(cvDocument(DELIVERY.cvHtml[language]).body.querySelectorAll('*'))
      .map((node) => `${node.tagName.toLowerCase()}.${node.getAttribute('class') ?? ''}`));
    const at = spanish.findIndex((node, index) => node !== english[index]);
    if (at >= 0 || spanish.length !== english.length) fail(`Element ${at} is ${spanish[at]} in cv.html and ${english[at]} in cv-en.html`);
  } },
  { pattern: /^each line of cv-en\.html gives the figures of its line in cv\.html, and only "(.+)" adds one$/, run: (_, scaled) => {
    const [spanish, english] = [cvLines(DELIVERY.cvHtml.es), cvLines(DELIVERY.cvHtml.en)];
    const added = spanish.flatMap((line, index) => (JSON.stringify(figuresIn(line)) === JSON.stringify(figuresIn(english[index])) ? [] : [{ line, english: english[index] }]));
    if (added.length !== 1) fail(`The figures differ in ${added.length} lines: ${added.map((item) => item.english).join(' | ')}`);
    // Without the scale, the line gives the same figures.
    const [grade, scale] = scaled.split(' out of ');
    if (!added[0].english.includes(scaled) || JSON.stringify(figuresIn(added[0].english.replace(scaled, grade))) !== JSON.stringify(figuresIn(added[0].line)) || !scale) fail(`"${added[0].english}" is not the line with its scale`);
  } },
  { pattern: /^cv-en\.html shows the addresses of cv\.html, with "(\/en)" after those that lead to the site in English$/, run: (_, folder) => {
    const [spanish, english] = [addressesIn(DELIVERY.cvHtml.es), addressesIn(DELIVERY.cvHtml.en)];
    const own = english.filter((address) => address.includes(folder));
    if (JSON.stringify(own) !== JSON.stringify([`${BUILD.cname}${folder}`, `${BUILD.cname}${folder}/`])) fail(`cv-en.html leads to ${own.join(' and ')}`);
    if (JSON.stringify(english.map((address) => address.replace(/\/en\/?$/, ''))) !== JSON.stringify(spanish)) fail(`cv-en.html shows ${english.join(', ')}`);
  } },
  { pattern: /^cv\.html and cv-en\.html are drawn by (.+) alone$/, run: (_, stylesheet) => {
    for (const file of Object.values(DELIVERY.cvHtml)) {
      const drawn = Array.from(cvDocument(file).querySelectorAll('link[rel="stylesheet"], style')).map((node) => node.getAttribute('href') ?? 'a style of its own');
      if (JSON.stringify(drawn) !== JSON.stringify([stylesheet])) fail(`${file} is drawn by ${drawn.join(' and ')}`);
    }
  } },
  { pattern: /^(cv(?:-en)?\.pdf|<pdf>) says every line of (cv(?:-en)?\.html|<page>)$/, run: (_, pdf, page) => {
    // Lower case: the sheet draws its headings in capitals.
    const printed = pdfText(pdf).toLowerCase();
    for (const line of cvLines(page)) if (!line || !printed.includes(line.toLowerCase())) fail(`${pdf} does not say "${line}"`);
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
  { pattern: /^the (?!.+ of the Germinator project page is hidden from screen readers$|logo of the built-with badge|bar of row |drawing of the heater cycle )(.+) is hidden from screen readers$/, run: (w, name) => {
    const found = piece(w.document, name);
    if (found.elements!.some((item) => inAccessibilityTree(w.sheet, item, w.media))) fail(`${name} is read by screen readers`);
  } },
  { pattern: /^the (?!bdd-pipeline case of the )(.+) stands still$/, run: (w, name) => {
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
  { pattern: /^no Germinator capture alternates, fades or pauses$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('#germinator, #germinator *'))) {
      if (animates(w.sheet, node, w.media)) fail(`${node.className || node.tagName} in the Germinator panel moves`);
    }
  } },
  { pattern: /^Germinator capture (.+) in Tab order is the screenshot "(.+)"$/, run: (w, position, description) => {
    const order = Array.from(w.document.querySelectorAll('#germinator [data-role="zoom"]')).filter((item) => reachableByTab(w.sheet, item, w.media));
    if (order.length !== 1) fail(`Tab reaches ${order.length} captures`);
    if (order[Number(position) - 1] !== screenshotButton(w, description)) fail(`Capture ${position} is ${order[Number(position) - 1]?.getAttribute('aria-label')}`);
  } },

  { pattern: /^the (.+) is shown$/, run: (w, name) => {
    if (!isShown(w.sheet, piece(w.document, name), w.media)) fail(`${name} is not shown`);
  } },
  { pattern: /^the Centro de Estudiantes panel embeds no video player$/, run: (w) => {
    const found = panelNode(w, 'Centro de Estudiantes').querySelector('iframe, video, embed, object');
    if (found) fail(`The panel embeds a ${found.tagName.toLowerCase()}`);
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
  { pattern: /^the bdd-pipeline (?:case|project page's case) plays (\d+) steps$/, run: (w, count) => {
    for (let step = 0; step < Number(count); step += 1) {
      if (!w.runTimer()) fail('The case stopped playing');
      record(w);
    }
  } },
  { pattern: /^the bdd-pipeline (?:case|project page's case) plays to its end$/, run: (w) => playToEnd(w) },
  { pattern: /^the bdd-pipeline (?:case|project page's case) is (playing|finished|<state>)$/, run: (w, state) => {
    if (state !== 'finished' && state !== 'playing') fail(`Unknown case state "${state}"`);
    if (state === 'finished' && !finished(w)) fail(`The case is at ${JSON.stringify(snapshot(w).states)}`);
    if (state === 'playing' && (finished(w) || !w.timers.queue.length)) fail('The case is not playing');
  } },
  { pattern: /^every row of the bdd-pipeline (?:case|project page's case) is green$/, run: (w) => { if (!finished(w)) fail(`Rows: ${JSON.stringify(snapshot(w).states)}`); } },
  { pattern: /^row (.+) of the bdd-pipeline (?:case|project page's case) is (.+)$/, run: (w, position, name) => {
    const row = caseRows(w)[Number(position) - 1];
    if (row?.dataset.row !== (CASE_ROW_NAMES[name] ?? name)) fail(`Row ${position} is ${row?.dataset.row}`);
  } },
  { pattern: /^no row (?:of the bdd-pipeline project page's case )?started before every row above it passed$/, run: (w) => {
    const order = caseRows(w).map((row) => row.dataset.row!);
    for (const { states } of logs.get(w) ?? []) {
      order.forEach((id, index) => {
        if (states[id] === 'pending') return;
        const open = order.slice(0, index).find((above) => states[above] !== 'pass');
        if (open) fail(`${id} started while ${open} was ${states[open]}`);
      });
    }
  } },
  { pattern: /^no gate (?:of the bdd-pipeline project page's case )?passed work it had not just checked$/, run: (w) => {
    let before: Record<string, string> | undefined;
    for (const { states } of logs.get(w) ?? []) {
      for (const [id, state] of Object.entries(states)) {
        const was = before?.[id] ?? 'pending';
        if (state === 'pass' && was !== 'pass' && !['working', 'escalate'].includes(was)) fail(`${id} passed from ${was}`);
      }
      before = states;
    }
  } },
  { pattern: /^a stronger model took over (?:only after a row's second failed gate|a row of the bdd-pipeline project page's case only after its second failed gate)$/, run: (w) => {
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
  { pattern: /^the bdd-pipeline (?:case|project page's case) is at its first step$/, run: (w) => {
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
    const text = pdfText();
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
  { pattern: /^the progress bar takes the accent$/, run: (w) => {
    if (w.document.getElementById(w.viewport.panel)?.querySelector('.chapter, .kicker, .eyebrow')) fail(`${w.viewport.panel} has a label to lend its colour`);
    if (barColour(w)) fail(`The bar keeps the colour "${barColour(w)}" instead of the accent`);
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

  // ---------- Generic panel steps ----------

  { pattern: /^the (?!.+ panel's chips read, in order|meals under shopping item |name lines of the .+ project page's sections|chips of section \d+ of the (?:bdd-pipeline|Germinator|Tareas Hogar|Turnero|reiBOT|Curso Inicial|Cinema CEFI|Pyzza!|Centro de Estudiantes|Menú) project page)(.+) read, in order, "(.+)"$/, run: (w, name, items) => {
    const selector = ITEMS[name] ?? fail(`Unknown piece "${name}"`);
    const read = Array.from(w.document.querySelectorAll(selector)).map((node) => words(node.textContent ?? ''));
    if (JSON.stringify(read) !== JSON.stringify(items.split(', '))) fail(`The ${name} read ${JSON.stringify(read)}`);
  } },
  // R53: a panel with a project page links only to it.
  { pattern: /^the (.+) panel's only link is its detail link to (\S+)$/, run: (w, name, address) => {
    const links = Array.from(panelNode(w, name).querySelectorAll('a')).map((link) => link.getAttribute('href'));
    if (JSON.stringify(links) !== JSON.stringify([address])) fail(`${name} links ${JSON.stringify(links)}`);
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
  // The photo is proof with no callout and no caption (D-photo, R32): its text alternative is all a reader gets from it.
  { pattern: /^the FAU photo has no caption and is described as "(.+)"$/, run: (w, description) => {
    const photo = query(w, '#fau .bench-photo');
    if (photo.querySelector('figcaption, .callout, [class*="callout"], [class*="caption"]')) fail('The photo has a caption or callout');
    if (words(photo.textContent ?? '')) fail(`The photo holds the text "${words(photo.textContent ?? '')}"`);
    const alt = photo.querySelector('img')?.getAttribute('alt');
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
  { pattern: /^screen readers get the FAU photo only as its description$/, run: (w) => {
    const fau = panel('fau');
    const lang = pageLanguage(w);
    const photo = query(w, '#fau .bench-photo');
    const img = query(w, '#fau .bench-photo img');
    if (img.getAttribute('alt') !== fau.photo.alt[lang] || !inAccessibilityTree(w.sheet, img, w.media)) fail('The photo description is not read by screen readers');
    // Nothing else of the photo is read: no text, no label, no title.
    const extra = Array.from(photo.querySelectorAll('*')).filter((node) => node !== img && inAccessibilityTree(w.sheet, node, w.media)
      && (words(node.textContent ?? '') || node.getAttribute('aria-label') || node.getAttribute('title') || node.getAttribute('alt')));
    if (extra.length) fail(`The photo gives screen readers more than its description: ${extra[0].outerHTML.slice(0, 80)}`);
    if (photo.getAttribute('aria-label') || photo.getAttribute('title')) fail('The photo carries a label of its own');
  } },

  // ---------- Mate, Tinta y Disparate (R35) ----------

  { pattern: /^"(.+)" in the Mate, Tinta y Disparate title is set in (\S+) (\S+) Playfair Display served from assets\/fonts$/, run: (w, text, style, weight) => {
    const node = titlePart(w, text);
    const family = w.sheet.resolve(node, w.sheet.inherited(node, 'font-family', w.media) ?? '', w.media);
    if (!family.startsWith('"Playfair Display"')) fail(`"${text}" is set in ${family}`);
    const slant = fontFace(w, node, 'font-style') === 'italic' ? 'italic' : 'upright';
    if (slant !== style) fail(`"${text}" is ${slant}, not ${style}`);
    if (fontFace(w, node, 'font-weight') !== weight) fail(`"${text}" has weight ${fontFace(w, node, 'font-weight')}, not ${weight}`);
    // The file of that very face: without it the browser would slant or thicken another one.
    const face = Array.from(styles().matchAll(/@font-face \{([^}]*)\}/g)).map((match) => match[1])
      .find((own) => own.includes('font-family: "Playfair Display";') && own.includes(`font-weight: ${weight};`) && own.includes('font-style: italic;') === (style === 'italic')) ?? fail(`No Playfair Display ${style} ${weight} is declared`);
    const source = /url\("\.\.\/\.\.\/(assets\/fonts\/[^"]+)"\)/.exec(face)?.[1] ?? fail(`The ${style} ${weight} face is not served from assets/fonts`);
    if (!existsSync(source)) fail(`Missing font ${source}`);
  } },
  { pattern: /^"(.+)" stands on a line of its own in the Mate, Tinta y Disparate title, in (#[0-9a-f]{6})$/, run: (w, text, colour) => {
    const node = titlePart(w, text);
    const display = declared(w, node, 'display');
    if (display !== 'block') fail(`"${text}" is laid out as ${display ?? 'inline'}`);
    const ink = words(w.sheet.resolve(node, w.sheet.inherited(node, 'color', w.media) ?? '', w.media)).toLowerCase();
    if (ink !== colour) fail(`"${text}" is ${ink}, not ${colour}`);
  } },
  { pattern: /^the links of the Mate, Tinta y Disparate panel are, in order and only, "(.+)" and "(.+)"$/, run: (w, page, live) => {
    const links = Array.from(query(w, '#disparate').querySelectorAll('a'));
    const read = links.map((link) => words(link.textContent ?? ''));
    if (JSON.stringify(read) !== JSON.stringify([page, live])) fail(`The links read ${JSON.stringify(read)}`);
    const addresses = links.map((link) => link.getAttribute('href'));
    if (JSON.stringify(addresses) !== JSON.stringify(['disparate/', 'https://disparate.com.ar/'])) fail(`The links lead to ${JSON.stringify(addresses)}`);
  } },
  { pattern: /^the Mate, Tinta y Disparate live link is outlined and not filled$/, run: (w) => {
    const link = query(w, '#disparate a[href="https://disparate.com.ar/"]');
    // An outline is a border, or a line ringed inside the box.
    if (!drawsBorder(declared(w, link, 'border')) && !ringsInside(declared(w, link, 'box-shadow'))) fail('The live link has no outline');
    const fill = ['background', 'background-color', 'background-image'].map((property) => declared(w, link, property) ?? '').join(' ');
    if (coloursIn(fill).some((colour) => colour[3] > 0) || /gradient|url\(/.test(fill)) fail(`The live link is filled with ${fill}`);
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
    if (images.length !== 1 || images[0].getAttribute('src') !== `../${panel('curso-inicial').shots[0].src}`) fail('The frame does not hold the capture alone');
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

  { pattern: /^every programming language of the skills panel shows its logo and, (under|beside|<place>) it, its name$/, run: (w, place) => {
    const tiles = Array.from(query(w, '#conocimientos .langs').children);
    if (tiles.length !== panel('conocimientos').languages.length) fail(`The skills panel shows ${tiles.length} programming languages`);
    for (const tile of tiles) {
      const [logo, name] = ['img', 'figcaption'].map((part) => tile.querySelector(part) ?? fail(`"${words(tile.textContent ?? '')}" has no ${part}`));
      if (!words(name.textContent ?? '')) fail('A programming language has no name');
      for (const part of [logo, name]) if (!shownElement(w.sheet, part, w.media)) fail(`The ${part === logo ? 'logo' : 'name'} of ${words(name.textContent ?? '')} is not shown`);
      const stands = { left: 'beside', above: 'under' }[arrange(w, logo, name) as string];
      if (stands !== place) fail(`The name of ${words(name.textContent ?? '')} stands ${stands ?? 'before'} its logo, not ${place} it`);
    }
  } },
  { pattern: /^the programming languages of the skills panel sit in the three columns of its tools$/, run: (w) => {
    const [languages, tools] = ['.langs', '.sk-rows dd'].map((selector) => query(w, `#conocimientos ${selector}`));
    const columns = (grid: Element) => `${/grid$/.test(declared(w, grid, 'display') ?? '') ? declared(w, grid, 'grid-template-columns') : 'none'} ${declared(w, grid, 'column-gap')} apart`;
    if (columnsOf(declared(w, tools, 'grid-template-columns') ?? '') !== 3) fail(`The tools sit in ${columns(tools)}`);
    if (columns(languages) !== columns(tools)) fail(`The languages sit in ${columns(languages)} and the tools in ${columns(tools)}`);
  } },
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

  { pattern: /^the bdd-pipeline insignia sits (above|beside|<[A-Za-z0-9_]+>) the bdd-pipeline panel's title$/, run: (w, place) => {
    if (place !== 'above' && place !== 'beside') fail(`Unknown place "${place}"`);
    const insignia = logo(w.document, LOGO_ID);
    const title = query(w, '#bdd-pipeline-title');
    // The insignia comes right before the title; above it when they are stacked, beside it when the row they share lays them side by side.
    if (insignia.nextElementSibling !== title && insignia.parentElement?.nextElementSibling !== title) fail('The insignia does not come right before the title');
    const row = insignia.parentElement?.contains(title) ? insignia.parentElement : insignia.parentElement?.parentElement;
    const inRow = !!row && laysInRow(w, row);
    if (place === 'beside' && !inRow) fail('The insignia and the title are not laid side by side in one row');
    if (place === 'above' && inRow) fail('The insignia is beside the title, not above it');
  } },
  { pattern: /^the bdd-pipeline insignia is named "bdd-pipeline"$/, run: (w) => {
    const insignia = logo(w.document, LOGO_ID);
    if (insignia.getAttribute('role') !== 'img' || insignia.getAttribute('aria-label') !== 'bdd-pipeline') fail(`The insignia is ${insignia.getAttribute('role')} "${insignia.getAttribute('aria-label')}"`);
  } },
  { pattern: /^the built-with mark of the hero panel sits at its bottom right$/, run: (w) => {
    const mark = logo(w.document, 'built-with mark of the hero panel');
    const title = query(w, '#hero h1');
    if (title.contains(mark)) fail('The hero mark is in the title');
    let positioned = false;
    for (let node: Element | null = mark; node && node.id !== 'hero'; node = node.parentElement) {
      const declares = (property: string) => w.sheet.value(node!, property, w.media) !== undefined;
      if (declares('right') && declares('bottom') && ['absolute', 'fixed'].includes(w.sheet.value(node, 'position', w.media) ?? '')) positioned = true;
    }
    if (!positioned) fail('The hero mark is not positioned with right and bottom');
  } },
  // The badge of a project panel (R40): a box of its own, at the panel's bottom right above 600px and at the end of the title row on phones.
  { pattern: /^the built-with badge of the (.+) panel sits (at its bottom right, out of the content flow|at its bottom left, out of the content flow|at the end of its title row, beside the title|<[A-Za-z0-9_]+>)$/, run: (w, name, place) => {
    const box = badge(w.document, name);
    const id = panelId(name);
    const title = w.document.getElementById(`${id}-title`) ?? fail(`${name} has no title`);
    if (title.contains(box)) fail(`The ${name} badge is in the title`);
    if (place === 'at its bottom right, out of the content flow' || place === 'at its bottom left, out of the content flow') {
      const sides = place.includes('left') ? ['left', 'bottom'] : ['right', 'bottom'];
      const anchor = positionedAnchor(w, box, id, sides);
      if (!anchor) fail(`The ${name} badge is not out of the flow with ${sides.join(' and ')}`);
      // Its containing block is the panel: a positioned ancestor, or the panel itself.
      const holder = Array.from(ancestorsUntil(box, id)).slice(Array.from(ancestorsUntil(box, id)).indexOf(anchor!) + 1);
      const block = [...holder, query(w, `#${id}`)].find((node) => ['relative', 'absolute', 'fixed', 'sticky'].includes(declared(w, node, 'position') ?? ''));
      if (!block || !block.matches(`#${id}`) && !query(w, `#${id}`).contains(block)) fail(`The ${name} badge is not placed against its panel`);
    } else if (place === 'at the end of its title row, beside the title') {
      const row = box.parentElement ?? fail('The badge has no row');
      if (!row.contains(title)) fail('The badge and the title do not share a row');
      if (row.lastElementChild !== box) fail('The badge is not the end of its title row');
      if (!laysInRow(w, row)) fail('The title row does not lay its parts side by side');
      if (['absolute', 'fixed'].includes(declared(w, box, 'position') ?? '')) fail('The badge is out of its title row');
      if (['wrap', 'wrap-reverse'].includes(declared(w, row, 'flex-wrap') ?? 'nowrap')) fail('The title row wraps, so the badge can fall under the title');
    } else fail(`Unknown place "${place}"`);
  } },
  { pattern: /^the built-with badge of the (.+) panel has the tooltip "(.+)"$/, run: (w, name, tooltip) => {
    const box = badge(w.document, name);
    if (box.getAttribute('title') !== tooltip) fail(`The tooltip is "${box.getAttribute('title')}"`);
  } },
  { pattern: /^the page carries 4 built-with badges and 1 quality seal$/, run: (w) => {
    const badges = w.document.querySelectorAll('.built-badge').length;
    const marks = Array.from(w.document.querySelectorAll('.bdd-mark')).filter((mark) => !mark.classList.contains('insignia'));
    if (badges !== 4) fail(`${badges} built-with badges`);
    if (marks.length !== 1 || !marks[0].closest('#hero')) fail(`${marks.length} other built-with marks, the seal of the hero being the only one allowed`);
    // No panel carries the inline mark at the end of its title any more, nor Contacto a logo.
    if (w.document.querySelector('#contacto .bdd-mark, #contacto .built-badge')) fail('Contacto carries a logo');
    for (const id of BADGE_IDS) if (query(w, `#${id}-title`).querySelector('.bdd-mark, img')) fail(`The ${id} title still carries a mark`);
  } },
  { pattern: /^the bdd-pipeline insignia is shown (.+)px wide$/, run: (w, width) => logoSize(w, logo(w.document, LOGO_ID), Number(width)) },
  { pattern: /^the logo of every built-with badge is shown (.+)px wide$/, run: (w, width) => {
    const badges = Array.from(w.document.querySelectorAll('.built-badge'));
    if (badges.length !== BADGE_IDS.length) fail(`${badges.length} built-with badges`);
    for (const box of badges) logoSize(w, box, Number(width));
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
  { pattern: /^the (.+) shows the (.+) plate$/, run: (w, name, plate) => {
    const shown = platesShown(w, logo(w.document, name));
    const expected = { light: LIGHT_PLATE, dark: DARK_PLATE, platinum: PLATINUM_PLATE }[plate] ?? fail(`Unknown plate "${plate}"`);
    if (shown.length !== 1 || shown[0] !== expected) fail(`The ${name} shows ${JSON.stringify(shown)}, not ${expected}`);
  } },
  { pattern: /^the (.+) is printed with the dark plate$/, run: (w, name) => {
    const mark = logo(w.document, name);
    if (!shownElement(w.sheet, mark, w.media)) fail(`The ${name} is not printed`);
    const shown = platesShown(w, mark);
    if (shown.length !== 1 || shown[0] !== DARK_PLATE) fail(`The ${name} prints ${JSON.stringify(shown)}`);
  } },
  { pattern: /^no bdd-pipeline logo is a button that enlarges it$/, run: (w) => {
    for (const mark of allLogos(w)) if (mark.closest('button, [data-role="zoom"]') || mark.querySelector('button, [data-role="zoom"]')) fail('A logo is a button');
  } },
  // The badge's parts (R40): its count and two lines of explanation, then its logo.
  { pattern: /^the built-with badge of the (.+) panel is a dark box showing the count "(.+)" beside the lines "(.+)" and "(.+)", and past a thin divider its logo$/, run: (w, name, count, first, second) => {
    const box = badge(w.document, name);
    if (!shownElement(w.sheet, box, w.media)) fail(`The ${name} badge is not shown`);
    const parts = badgeParts(w, box, count, first, second);
    for (const node of [parts.count, parts.first, parts.second]) if (!shownElement(w.sheet, node, w.media)) fail(`"${words(node.textContent ?? '')}" is not shown in the badge`);
    const lightness = paintOf(w, box);
    if (lightness === undefined || lightness > 0.2) fail(`The badge is not a dark box (${lightness})`);
    // Side by side: the count, then its two lines, then the logo, in one row.
    const ends = [parts.count, parts.first, parts.second, parts.logo];
    for (let i = 1; i < ends.length; i += 1) if (!(ends[i - 1].compareDocumentPosition(ends[i]) & 4)) fail('The badge parts are not in the order count, lines, logo');
    const rowHolder = (node: Element) => Array.from(ancestorsUntil(node, undefined)).find((item) => box.contains(item) && laysInRow(w, item));
    if (!rowHolder(parts.count) || !laysInRow(w, box) && !(rowHolder(parts.first) && rowHolder(parts.logo))) fail('The count, the lines and the logo are not laid side by side');
    if (!dividerBefore(w, box, parts.logo)) fail('No thin divider stands between the lines and the logo');
  } },
  { pattern: /^the built-with badge of the (.+) panel shows the count "(.+)", the line "(.+)" and its logo$/, run: (w, name, count, first) => {
    const box = badge(w.document, name);
    const parts = badgeParts(w, box, count, first, undefined);
    for (const node of [box, parts.count, parts.first]) if (!shownElement(w.sheet, node, w.media)) fail(`"${words(node.textContent ?? '')}" is not shown`);
    if (platesShown(w, box).length !== 1) fail('The badge shows no logo');
  } },
  { pattern: /^the line "(.+)" of the built-with badge of the (.+) panel is hidden visually$/, run: (w, second, name) => {
    const box = badge(w.document, name);
    const line = textHolder(box, second) ?? fail(`The badge has no line "${second}"`);
    if (shownElement(w.sheet, line, w.media)) fail(`The line "${second}" is shown`);
  } },
  { pattern: /^screen readers get the built-with badge of the (.+) panel once, as "(.+)"$/, run: (w, name, expected) => {
    const box = badge(w.document, name);
    const read = readByScreenReaders(w, box);
    const squash = (text: string) => words(text).replace(/,/g, '');
    if (squash(read.join(' ')) !== squash(expected)) fail(`Screen readers get "${read.join(' | ')}", not "${expected}"`);
    // The explanation is announced once in the whole panel, not twice (a label and the text under it).
    const second = expected.split(', ').at(-1)!;
    const everything = readByScreenReaders(w, panelNode(w, name)).join(' | ');
    const times = everything.split(squash(second) === second ? second : second).length - 1;
    if (times !== 1) fail(`The badge's explanation is announced ${times} times`);
  } },
  { pattern: /^the logo of the built-with badge of the (.+) panel is hidden from screen readers$/, run: (w, name) => {
    const images = Array.from(badge(w.document, name).querySelectorAll('img'));
    if (!images.length) fail('The badge has no logo');
    for (const img of images) {
      if (img.getAttribute('alt') !== '') fail('The badge logo has a text alternative');
      if (inAccessibilityTree(w.sheet, img, w.media) && img.closest('[aria-hidden="true"]') === null && img.getAttribute('role') !== 'presentation') fail('The badge logo is reachable by screen readers');
    }
  } },
  { pattern: /^the built-with badge of the (.+) panel is printed in the flow at the end of its panel$/, run: (w, name) => {
    const box = badge(w.document, name);
    if (!shownElement(w.sheet, box, w.media)) fail('The badge is not printed');
    for (const node of ancestorsUntil(box, panelId(name))) if (['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '')) fail('The printed badge is out of the flow');
    if (!endsItsPanel(w, box, panelNode(w, name))) fail('The printed badge is not the end of its panel');
  } },
  { pattern: /^the built-with badge of the (.+) panel is printed with the count "(.+)" and the lines "(.+)" and "(.+)" in dark ink, with no box, shadow or blur$/, run: (w, name, count, first, second) => {
    const box = badge(w.document, name);
    const parts = badgeParts(w, box, count, first, second);
    for (const node of [parts.count, parts.first, parts.second]) {
      if (!shownElement(w.sheet, node, w.media)) fail(`"${words(node.textContent ?? '')}" is not printed`);
      const ink = textColourOf(w, node);
      const fill = declared(w, node, '-webkit-text-fill-color');
      if (ink[3] === 0 || (fill !== undefined && colourOf(fill, 'The text fill')[3] === 0) || luminanceOf(hexOf(ink)) > 0.25) fail(`"${words(node.textContent ?? '')}" is not in dark ink (${hexOf(ink)})`);
    }
    const nothing = (value: string | undefined) => value === undefined || ['none', 'initial', '0', '0px', 'transparent'].includes(value) || /^0(px)?\s+0(px)?\s+0(px)?/.test(value);
    for (const node of [box, ...Array.from(box.querySelectorAll('*'))].filter((item) => shownElement(w.sheet, item, w.media))) {
      for (const property of ['box-shadow', 'text-shadow', 'filter', 'backdrop-filter']) {
        const value = declared(w, node, property);
        if (!nothing(value)) fail(`The printed badge has ${property}: ${value}`);
      }
    }
    const border = declared(w, box, 'border') ?? declared(w, box, 'border-style');
    if (border !== undefined && !/(^|\s)(none|0|0px)(\s|$)/.test(border) && !/hidden/.test(border)) fail(`The printed badge has a border: ${border}`);
    const sides = ['top', 'right', 'bottom', 'left'].map((side) => declared(w, box, `border-${side}`)).filter((value) => value !== undefined && !/none|\b0(px)?\b/.test(value));
    if (sides.length) fail(`The printed badge has a border: ${sides[0]}`);
    for (const property of ['background', 'background-color']) {
      const value = declared(w, box, property);
      if (value !== undefined && !/^(none|transparent)$/.test(value) && coloursIn(value).some((colour) => colour[3] > 0)) fail(`The printed badge has a ${property}: ${value}`);
    }
  } },
  { pattern: /^the built-with badge of the (.+) panel sits clear of every text, link, chip, capture and caption of its panel$/, run: (w, name) => {
    badgeIsClear(w, name);
  } },
  { pattern: /^the (.+) panel (?:does not overflow its screen|fits one screen)$/, run: (w, name) => {
    const node = panelNode(w, name);
    // jsdom lays nothing out (QA's fit measures the pixels): what the stylesheet can prove is that nothing of the panel
    // asks for more than the screen: its height is at most the screen's, and the badge does not add height to the flow.
    const height = lengthDeclared(w, node, 'height') ?? lengthDeclared(w, node, 'max-height');
    const minimum = lengthDeclared(w, node, 'min-height');
    if (minimum !== undefined && minimum > w.media.height + 0.5) fail(`The panel asks for ${minimum}px, the screen is ${w.media.height}px tall`);
    if (height !== undefined && height > w.media.height + 0.5) fail(`The panel is ${height}px tall, the screen is ${w.media.height}px tall`);
    if (height === undefined && minimum === undefined) fail('The panel declares no height of its own');
    const box = node.querySelector('.built-badge');
    if (box && !['absolute', 'fixed'].includes(declared(w, box, 'position') ?? '') && !laysInRow(w, box.parentElement!)) fail('The badge adds a row to the flow of its panel');
  } },
  { pattern: /^the count and the lines of the built-with badge of the (.+) panel reach 4.5 to 1 against its box$/, run: (w, name) => {
    const box = badge(w.document, name);
    const [first, second] = badgeCopy(pageLanguage(w));
    const parts = badgeParts(w, box, undefined, first, second);
    for (const node of [parts.count, parts.first, parts.second]) {
      const got = inkContrast(w, node);
      if (got < 4.5) fail(`"${words(node.textContent ?? '')}" reaches ${got.toFixed(2)} to 1 against the badge's box`);
    }
  } },
  // ---------- The hero seal's neighbours and the bdd-pipeline panel in the logo's identity (R40, D40, D41) ----------

  { pattern: /^the bdd-pipeline panel's ground is the slate #020617 with a #1e293b glow$/, run: (w) => {
    const ground = query(w, '#bdd-pipeline');
    const names = hexes(coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, ground, property)).join(' ')));
    for (const colour of ['#020617', '#1e293b']) if (!names.includes(colour)) fail(`The panel's ground names ${JSON.stringify(names)}, not ${colour}`);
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
  { pattern: /^the (.+) of the bdd-pipeline panel reaches 4.5 to 1 against what is behind it in both languages$/, run: (w, text) => {
    const selectors = PANEL_TEXTS[text] ?? fail(`Unknown text "${text}"`);
    inBothLanguages(w, () => {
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
  { pattern: /^the mark of that role chip reaches 4.5 to 1 against what is behind it in both languages$/, run: (w) => {
    const chip = thatGate(w).querySelector('code') ?? fail('The role has no chip');
    inBothLanguages(w, () => {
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

  // ---------- Window frames (R43) ----------

  { pattern: /^the (.+) has the shared dark window header with "(.+)" on the left and the minimise, maximise and close glyphs on the right$/, run: (w, name, title) => {
    const frame = frameOf(w, name);
    if (!shownElement(w.sheet, frame, w.media)) fail(`The ${name} is not shown`);
    const bar = barOf(w, name);
    if (barTitle(bar) !== title) fail(`The ${name} header reads "${barTitle(bar)}", not "${title}"`);
    // The title is first and the controls last, laid out in one row, nothing reversing them.
    const ctl = controlsOf(bar);
    if (bar.lastElementChild !== ctl || titleOf(bar) === ctl || !(titleOf(bar).compareDocumentPosition(ctl) & 4)) fail('The title does not come before the controls');
    if (!laysInRow(w, bar) || /reverse/.test(declared(w, bar, 'flex-direction') ?? '')) fail('The header does not lay its title and controls in a row');
    if ([titleOf(bar), ctl].some((part) => declared(w, part, 'order') !== undefined)) fail('The header reorders its title and controls');
    // Minimise, maximise and close, drawn as glyphs: three of them, in this order.
    const glyphs = Array.from(ctl.children);
    const kinds = glyphs.map((glyph) => (/\bmin/.test(glyph.className) ? 'minimise' : /\bmax/.test(glyph.className) ? 'maximise' : /\b(cls|close)/.test(glyph.className) ? 'close' : 'other'));
    if (kinds.join() !== 'minimise,maximise,close') fail(`The header controls are ${kinds.join(', ')}`);
    // One dark palette for every frame.
    const grounds = frameGrounds(w);
    if (new Set(grounds).size !== 1) fail(`The headers have different grounds ${grounds.join(', ')}`);
    const lightness = paintOf(w, bar);
    if (lightness === undefined || lightness > 0.2) fail(`The ${name} header is not dark`);
  } },
  { pattern: /^the page has 3 window frames$/, run: (w) => {
    const bars = Array.from(w.document.querySelectorAll('.bar'));
    if (bars.length !== 3) fail(`${bars.length} window headers`);
    for (const name of Object.keys(PORTFOLIO_FRAMES)) if (!frameOf(w, name).contains(barOf(w, name))) fail(`The ${name} has no header`);
    if (bars.some((bar) => !Object.values(PORTFOLIO_FRAMES).some((selector) => bar.closest(selector)))) fail('A header belongs to none of the three frames');
  } },
  { pattern: /^no window frame of the page has coloured dots$/, run: (w) => {
    for (const bar of Array.from(w.document.querySelectorAll('.bar'))) {
      for (const node of [bar, ...Array.from(bar.querySelectorAll('*'))]) {
        const tints = coloursIn(['background', 'background-color'].map((property) => declared(w, node, property) ?? '').join(' ')).filter((colour) => colour[3] > 0.5)
          .map((colour) => lightFamily(colour)).filter((family) => ['red', 'amber', 'emerald'].includes(family));
        if (tints.length) fail(`A window header has a ${tints[0]} dot (${node.className || node.tagName})`);
      }
      if (Array.from(bar.children).some((child) => child.tagName === 'I' && !child.closest('.ctl'))) fail('A window header carries bare dots');
    }
  } },
  { pattern: /^the title of the (.+) header reaches 4.5 to 1 against the header$/, run: (w, name) => {
    const bar = barOf(w, name);
    const title = titleOf(bar);
    const got = inkContrast(w, title);
    if (got < 4.5) fail(`The ${name} title reaches ${got.toFixed(2)} to 1`);
  } },
  { pattern: /^every measure of the (.+) header is in em of one font size that follows the figure's width with container query units, clamped$/, run: (w, name) => {
    const bar = barOf(w, name);
    followsContainer(w, bar, `The ${name} header`);
    // The header and what it holds: no measure in px, the font size of the header being the clamp itself.
    noPx(w, [bar, ...Array.from(bar.querySelectorAll('*'))], `The ${name} header`);
  } },
  { pattern: /^the controls of the (.+) header are smaller than the text of its capture$/, run: (w, name) => {
    // The capture's text shrinks with the figure; a capture's text is about 1.5% of its width. The glyph drawn in a control is half its box.
    const bar = barOf(w, name);
    const size = lengthOf(declared(w, bar, 'font-size')!.replace(/(\d*\.?\d+)cq[iw]/g, (_, n) => `${(Number(n) * (w.media.width - 32)) / 100}px`), w.media) ?? fail('The header font size cannot be decided');
    const glyph = Array.from(controlsOf(bar).children)[0] ?? fail('The header has no glyphs');
    const box = /^(\d*\.?\d+)em$/.exec(declared(w, glyph, 'width') ?? '')?.[1];
    if (!box) fail(`The glyph's box is "${declared(w, glyph, 'width')}", not in em`);
    const drawn = (Number(box) / 2) * size;
    const text = 0.015 * (w.media.width - 32);
    if (drawn >= text) fail(`A control glyph is ${drawn.toFixed(1)}px, the capture's text is about ${text.toFixed(1)}px`);
  } },
  { pattern: /^only the outer corners of the (.+) are rounded$/, run: (w, name) => {
    const frame = frameOf(w, name);
    if (cornersOf(w, frame) !== 'top and bottom') fail(`The ${name} has no rounded corners`);
    // A window cuts what it holds to its corners. One that lets the mark of its capture out (R17) cannot: there its header rounds the top ones and its capture the bottom ones.
    const cuts = ['hidden', 'clip'].includes(declared(w, frame, 'overflow') ?? '');
    const bar = barOf(w, name);
    const captures = Array.from(frame.querySelectorAll('[data-role="zoom"], .zoom, img'));
    for (const node of [bar, ...Array.from(bar.querySelectorAll('*')), ...captures]) {
      const wanted = cuts ? 'none' : node === bar ? 'top' : captures.includes(node) ? 'bottom' : 'none';
      if (cornersOf(w, node) !== wanted) fail(`Inside the ${name}, ${node.className || node.tagName} rounds these corners: ${cornersOf(w, node)}, not ${wanted}`);
    }
  } },
  { pattern: /^the Mate, Tinta y Disparate figure sits (beside|at the left of|on top of|<[A-Za-z0-9_]+>) the copy$/, run: (w, where) => {
    const { figure, copy } = mateBlocks(w);
    const panelEl = query(w, '#disparate');
    const columns = columnsOf(declared(w, panelEl, 'grid-template-columns') ?? '');
    const order = (node: Element) => Number(declared(w, node, 'order') ?? 0);
    const before = order(figure) < order(copy) || (order(figure) === order(copy) && !!(figure.compareDocumentPosition(copy) & 4));
    if (where === 'beside' || where === 'at the left of') {
      if (declared(w, panelEl, 'display') !== 'grid' || columns < 2) fail(`The panel has ${columns} columns, so the figure is not beside the copy`);
      if (where === 'at the left of' && !before) fail('The figure does not come before the copy');
    } else if (where === 'on top of') {
      if (columns >= 2) fail(`The panel has ${columns} columns, so the figure is beside the copy`);
      if (!before) fail('The figure does not come before the copy');
    } else fail(`Unknown place "${where}"`);
  } },
  { pattern: /^the Pyzza! browser window is rotated -1deg with nothing over it$/, run: (w) => {
    const frame = frameOf(w, 'Pyzza! browser window');
    const turned = [frame, ...ancestorsUntil(frame, 'pyzza')].map((node) => `${declared(w, node, 'transform') ?? ''} ${declared(w, node, 'rotate') ?? ''}`).join(' ');
    if (!/rotate\(\s*-1deg\s*\)/.test(turned) && !/(^|\s)-1deg(\s|$)/.test(turned)) fail(`The window is not rotated -1deg (${turned.trim() || 'no transform'})`);
    // Nothing positioned over it: nothing else of the panel is out of the flow in its place, after it in the document.
    const panelEl = query(w, '#pyzza');
    for (const node of Array.from(panelEl.querySelectorAll('*'))) {
      if (frame.contains(node) || node.contains(frame) || !(frame.compareDocumentPosition(node) & 4)) continue;
      if (node.closest('[aria-hidden="true"]') && !node.querySelector('img')) continue;
      if (['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '') && shownElement(w.sheet, node, w.media)) fail(`${node.className || node.tagName} is placed over the window`);
    }
  } },
  { pattern: /^the Curso Inicial seal sits over the corner of its window$/, run: (w) => {
    const seal = query(w, '#curso-inicial .seal');
    const frame = frameOf(w, 'Curso Inicial window');
    if (frame.contains(seal)) fail('The seal is inside the window');
    if (!['absolute'].includes(declared(w, seal, 'position') ?? '')) fail('The seal is not placed over the window');
    const holder = ancestorsUntil(seal, 'curso-inicial').find((node) => ['relative', 'absolute'].includes(declared(w, node, 'position') ?? ''));
    if (!holder || !holder.contains(frame)) fail('The seal does not share a containing block with the window');
    const [a, b] = [['right', 'left'], ['bottom', 'top']].map((sides) => sides.map((side) => lengthDeclared(w, seal, side)).find((value) => value !== undefined));
    if (a === undefined || b === undefined) fail('The seal is not pinned to a corner');
    if (Math.abs(a!) > 80 || Math.abs(b!) > 80) fail(`The seal is ${a}px and ${b}px from the corner`);
    if (!(frame.compareDocumentPosition(seal) & 4) && Number(declared(w, seal, 'z-index') ?? 0) <= 0) fail('The seal is not painted over the window');
  } },
  { pattern: /^the Pyzza! caption "(.+)" is announced once by screen readers$/, run: (w, caption) => {
    const holders = Array.from(query(w, '#pyzza').querySelectorAll('*')).filter((node) => words(node.textContent ?? '') === caption
      && !Array.from(node.children).some((child) => words(child.textContent ?? '') === caption));
    const read = holders.filter((node) => inAccessibilityTree(w.sheet, node, w.media));
    if (read.length !== 1) fail(`The caption "${caption}" is announced ${read.length} times`);
  } },
  { pattern: /^the (.+) is printed with its header$/, run: (w, name) => {
    const frame = frameOf(w, name);
    const bar = barOf(w, name);
    if (!shownElement(w.sheet, frame, w.media) || !shownElement(w.sheet, bar, w.media)) fail(`The ${name} prints without its header`);
    asOnScreen(w, [frame, bar, ...Array.from(bar.querySelectorAll('*'))], name);
  } },

  // ---------- Android phones (R45) ----------

  { pattern: /^the page has (\d+) Android phones$/, run: (w, count) => {
    const found = w.document.querySelectorAll('.android').length;
    if (found !== Number(count)) fail(`${found} Android phones`);
  } },
  { pattern: /^the (.+) panel shows (.+) Android phones$/, run: (w, name, count) => {
    const found = phonesOf(w, name);
    if (found.length !== Number(count)) fail(`${found.length} Android phones in ${name}`);
    for (const phone of found) if (!shownElement(w.sheet, phone, w.media)) fail('An Android phone is not shown');
  } },
  { pattern: /^every Android phone of the (.+) panel has, from top to bottom, exactly "(.+)"$/, run: (w, name, parts) => {
    const found = phonesOf(w, name);
    if (!found.length) fail(`${name} has no Android phone`);
    for (const phone of found) {
      const read = Array.from(phone.children).map((child) => PHONE_PARTS[Object.keys(PHONE_PARTS).find((key) => child.classList.contains(key)) ?? ''] ?? `unknown (${child.className || child.tagName})`);
      const bezel = (declared(w, phone, 'padding') !== undefined && !isZeroLength(declared(w, phone, 'padding')!)) || declared(w, phone, 'border') !== undefined;
      const got = [...(bezel ? ['bezel'] : []), ...read].join(', ');
      if (got !== parts) fail(`A phone of ${name} has "${got}", not "${parts}"`);
      if (phone.querySelector('.bar, .ctl')) fail('A phone carries a window header or controls');
    }
  } },
  { pattern: /^the status bar of every Android phone of the (.+) panel shows a fixed time, signal, wifi and battery, with a punch-hole camera in the middle$/, run: (w, name) => {
    const times = new Set<string>();
    for (const phone of phonesOf(w, name)) {
      const bar = partOf(phone, 'status') ?? fail('A phone has no status bar');
      const time = Array.from(bar.children).find((child) => /^\d{1,2}:\d{2}$/.test(words(child.textContent ?? '')));
      if (!time) fail('The status bar shows no time');
      times.add(words(time!.textContent ?? ''));
      for (const icon of ['sig', 'wifi', 'bat']) if (!bar.querySelector(`.${icon}`)) fail(`The status bar has no ${icon === 'sig' ? 'signal' : icon === 'bat' ? 'battery' : 'wifi'}`);
      const camera = bar.querySelector('.cam') ?? fail('The status bar has no punch-hole camera');
      const middle = declared(w, camera, 'left') === '50%' || (bar.children.length === 3 && bar.children[1] === camera && /space-between|space-around/.test(declared(w, bar, 'justify-content') ?? ''));
      if (!middle) fail('The camera is not in the middle of the status bar');
    }
    if (times.size > 1) fail(`The phones show different times ${[...times]}`);
  } },
  { pattern: /^every measure of the Android phones of the (.+) panel is in em of one font size that follows the phone's width with container query units, clamped$/, run: (w, name) => {
    const found = phonesOf(w, name);
    if (!found.length) fail(`${name} has no Android phone`);
    for (const phone of found) {
      followsContainer(w, phone, `A phone of ${name}`);
      noPx(w, phoneMeasures(phone), `A phone of ${name}`);
    }
  } },
  { pattern: /^the screen of every Android phone of the (.+) panel has rounded corners$/, run: (w, name) => {
    for (const phone of phonesOf(w, name)) {
      const screen = partOf(phone, 'screen-area') ?? fail('A phone has no screen');
      // The screen's corners are rounded by its own radius, or by the phone's radius with the screen clipped to it.
      const own = isRounded(radiusOf(w, screen));
      const clipped = isRounded(declared(w, phone, 'border-radius')) && ['hidden', 'clip'].includes(declared(w, phone, 'overflow') ?? '');
      const bars = phoneBars(phone).some((bar) => isRounded(declared(w, bar, 'border-radius')));
      if (!own && !clipped && !bars) fail('The screen of a phone has square corners');
    }
  } },
  { pattern: /^the screen of every Android phone of the (.+) panel is about 9:19.5$/, run: (w, name) => {
    const target = 19.5 / 9;
    for (const phone of phonesOf(w, name)) {
      const screen = partOf(phone, 'screen-area') ?? fail('A phone has no screen');
      const image = screen.querySelector('img');
      const ratios = [phone, screen, ...(image ? [image] : [])].map((node) => aspectOf(w, node)).filter((value): value is number => value !== undefined)
        .map((value) => 1 / value);
      if (!ratios.length) fail('The screen of a phone declares no proportions');
      // About 9:19.5, a phone's proportions: the declared ratio of the phone, its screen or its capture, within 15%.
      if (!ratios.some((tall) => Math.abs(tall - target) / target <= 0.15)) fail(`The screen's proportions are ${ratios.map((tall) => `9:${(tall * 9).toFixed(1)}`).join(', ')}, not about 9:19.5`);
      if (ratios.some((tall) => tall < 1.5 || tall > 3)) fail('A phone has a wide or squat box');
    }
  } },
  { pattern: /^the capture fills the screen of every Android phone of the (.+) panel from the top$/, run: (w, name) => {
    for (const phone of phonesOf(w, name)) {
      const image = partOf(phone, 'screen-area')?.querySelector('img') ?? fail('A phone shows no capture');
      if (!['cover', 'fill'].includes(declared(w, image, 'object-fit') ?? 'fill')) fail(`The capture is ${declared(w, image, 'object-fit')}`);
      const position = (declared(w, image, 'object-position') ?? 'top').replace(/\s+/g, ' ');
      if (!/^(top|center top|50% 0%?|left top|0% 0%?|0 0)$/.test(position)) fail(`The capture is placed at "${position}", not from the top`);
      if ((declared(w, image, 'width') ?? '100%') !== '100%') fail(`The capture is ${declared(w, image, 'width')} wide, not the screen's width`);
    }
  } },
  { pattern: /^the status bar, the address pill and the gesture bar of every Android phone of the (.+) panel are hidden from screen readers$/, run: (w, name) => {
    const found = phonesOf(w, name);
    if (!found.length) fail(`${name} has no Android phone`);
    for (const phone of found) {
      const bars = phoneBars(phone);
      if (bars.length < 2) fail('A phone has no bars');
      for (const bar of bars) if (inAccessibilityTree(w.sheet, bar, w.media)) fail(`The ${PHONE_PARTS[Object.keys(PHONE_PARTS).find((key) => bar.classList.contains(key))!]} is read by screen readers`);
    }
  } },
  { pattern: /^the (.+) panel has (.+) screenshot buttons inside the screens of its Android phones$/, run: (w, name, count) => {
    const inside = new Set<string>();
    for (const phone of phonesOf(w, name)) {
      for (const button of Array.from(partOf(phone, 'screen-area')?.querySelectorAll('[data-role="zoom"]') ?? [])) inside.add(button.querySelector('img')?.getAttribute('src') ?? '');
    }
    if (inside.size !== Number(count)) fail(`${inside.size} screenshot buttons inside the screens`);
    // Every screenshot button of the panel is inside a screen.
    const all = new Set(Array.from(panelNode(w, name).querySelectorAll('[data-role="zoom"] img')).map((img) => img.getAttribute('src')));
    if (all.size !== inside.size) fail('A screenshot button of the panel is outside the screens of its phones');
  } },
  { pattern: /^the Android phones of the (.+) panel are printed as on screen$/, run: (w, name) => {
    const found = phonesOf(w, name);
    if (!found.length) fail(`${name} has no Android phone`);
    for (const phone of found) {
      for (const part of [phone, ...Array.from(phone.querySelectorAll(':scope > *'))]) if (!shownElement(w.sheet, part, w.media)) fail(`A part of a phone of ${name} does not print`);
      asOnScreen(w, [phone, ...phoneBars(phone)], `A phone of ${name}`);
    }
  } },

  // ---------- reiBOT's phone (R46) ----------

  { pattern: /^the reiBOT phone shows, from top to bottom, its header, the sample chat and its input bar$/, run: (w) => {
    const screen = partOf(phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone'), 'screen-area') ?? fail('The phone has no screen');
    const parts = ['.wa-head', '.chat', '.wa-input'].map((selector) => screen.querySelector(selector) ?? fail(`The phone shows no ${selector}`));
    for (let i = 1; i < parts.length; i += 1) if (!(parts[i - 1].compareDocumentPosition(parts[i]) & 4)) fail('The phone does not show its header, chat and input bar in order');
    if (!parts[1].querySelectorAll(':scope > li').length) fail('The sample chat has no messages');
  } },
  { pattern: /^the reiBOT phone's header shows a back arrow, an avatar, "(.+)", "(.+)" and the menu dots$/, run: (w, title, status) => {
    const head = query(w, '#reibot .wa-head');
    for (const part of ['.back', 'img', '.acts']) if (!head.querySelector(part)) fail(`The header has no ${part}`);
    if (head.querySelectorAll('.acts > *').length !== 3) fail('The menu is not three dots');
    for (const text of [title, status]) if (!textHolder(head, text)) fail(`The header does not read "${text}"`);
    if (!(textHolder(head, title)!.compareDocumentPosition(textHolder(head, status)!) & 4)) fail('The header reads its status before its name');
    if (head.querySelector('img')?.getAttribute('alt') !== '' && inAccessibilityTree(w.sheet, head, w.media)) fail('The header avatar is announced');
  } },
  { pattern: /^the reiBOT phone's input bar reads "(.+)" beside a send button$/, run: (w, text) => {
    const bar = query(w, '#reibot .wa-input');
    const field = Array.from(bar.children).find((child) => words(child.textContent ?? '') === text) ?? fail(`The input bar does not read "${text}"`);
    const send = bar.lastElementChild;
    if (!send || send === field) fail('The input bar has no send button');
    if (!laysInRow(w, bar)) fail('The input bar does not lay the field and the button side by side');
  } },
  { pattern: /^the reiBOT phone stands in front of the bot's glowing eye$/, run: (w) => {
    const phone = phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone');
    const eye = query(w, '#reibot .eye');
    const level = (node: Element) => {
      for (let at: Element | null = node; at && at.id !== 'reibot'; at = at.parentElement) {
        const value = declared(w, at, 'z-index');
        if (value !== undefined && /^-?\d+$/.test(value)) return Number(value);
      }
      return 0;
    };
    if (level(phone) < level(eye) || (level(phone) === level(eye) && !(eye.compareDocumentPosition(phone) & 4))) fail('The phone is not in front of the eye');
    if (!shownElement(w.sheet, eye, w.media) || !shownElement(w.sheet, phone, w.media)) fail('The eye or the phone is not shown');
  } },
  { pattern: /^the reiBOT phone is shown (.+)px wide$/, run: (w, width) => {
    const phone = phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone');
    const holder = [phone, ...ancestorsUntil(phone, 'reibot')].find((node) => lengthDeclared(w, node, 'width') !== undefined) ?? fail('The phone declares no width in px');
    const declaredWidth = lengthDeclared(w, holder, 'width');
    if (declaredWidth !== Number(width)) fail(`The phone is ${declaredWidth}px wide, not ${width}px`);
  } },
  { pattern: /^the reiBOT phone rises from the panel's bottom edge, clipped by it, below the copy$/, run: (w) => {
    const panelEl = query(w, '#reibot');
    const phone = phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone');
    if (!['hidden', 'clip'].includes(declared(w, panelEl, 'overflow') ?? '')) fail('The panel does not clip the phone');
    const copy = query(w, '#reibot h2');
    if (!(copy.compareDocumentPosition(phone) & 4)) fail('The phone does not come after the copy');
    const orderOf = (node: Element) => Number([node, ...ancestorsUntil(node, 'reibot')].map((item) => declared(w, item, 'order')).find((value) => value !== undefined) ?? 0);
    if (orderOf(phone) < orderOf(copy)) fail('The phone is reordered above the copy');
    const height = lengthDeclared(w, panelEl, 'height') ?? lengthDeclared(w, panelEl, 'max-height');
    const screens = declared(w, panelEl, 'height') ?? '';
    if (height === undefined && !/100d?s?v?h|100%/.test(screens)) fail('The panel is not one screen tall, so the phone does not rise from its bottom edge');
    if (height !== undefined && height > w.media.height + 0.5) fail('The panel is taller than the screen');
    // The phone is taller than what is left under the copy, or hangs below the panel's edge.
    const bottom = lengthDeclared(w, phone.closest('.rb-phone') ?? phone, 'bottom');
    const pinned = bottom !== undefined && bottom <= 0;
    const fills = [phone, ...ancestorsUntil(phone, 'reibot')].some((node) => /flex$/.test(declared(w, node.parentElement!, 'display') ?? '') && Number(declared(w, node, 'flex-grow') ?? /^(\d)/.exec(declared(w, node, 'flex') ?? '')?.[1] ?? 0) > 0);
    if (!pinned && !fills) fail('Nothing makes the phone rise from the bottom edge');
  } },
  { pattern: /^the reiBOT phone shows its header and every message of the sample chat, the quoted messages included$/, run: (w) => {
    const phone = phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone');
    const head = phone.querySelector('.wa-head') ?? fail('The phone has no header');
    if (!shownElement(w.sheet, head, w.media)) fail('The header is not shown');
    const messages = Array.from(phone.querySelectorAll('.chat > li'));
    if (messages.length !== panel('reibot').chat.messages.length) fail(`${messages.length} messages`);
    for (const node of [...messages, ...Array.from(phone.querySelectorAll('.chat blockquote'))]) if (!shownElement(w.sheet, node, w.media)) fail(`A message is not shown: ${words(node.textContent ?? '').slice(0, 30)}`);
    if (!phone.querySelector('.chat blockquote')) fail('The chat shows no quoted message');
  } },
  // R46: on short phones the phone is taller than the room left by the copy, so the panel's edge cuts it below the chat.
  { pattern: /^the reiBOT phone runs past the panel's bottom edge, with its input bar out of view$/, run: (w) => {
    const panelEl = query(w, '#reibot');
    if (!['hidden', 'clip'].includes(declared(w, panelEl, 'overflow') ?? '')) fail('The panel does not clip the phone');
    const holder = query(w, '#reibot .rb-phone');
    const past = Number(/^calc\(100% \+ (\d+(?:\.\d+)?)px\)$/.exec(words(declared(w, holder, 'height') ?? ''))?.[1] ?? 0);
    if (past <= 0) fail(`The phone is ${declared(w, holder, 'height') ?? 'no height'} tall: it does not run past its figure`);
    if ((lengthDeclared(w, holder, 'bottom') ?? -1) >= 0) fail('The phone is pinned above the bottom edge');
    const input = query(w, '#reibot .wa-input');
    if (declared(w, input, 'margin-top') !== 'auto') fail('The input bar does not sit at the phone\'s foot, where the edge cuts it');
  } },
  { pattern: /^the newest message of reiBOT's sample chat is in view, above the panel's bottom edge$/, run: (w) => {
    const chat = query(w, '#reibot .chat');
    if (declared(w, chat, 'align-content') !== 'end') fail('The chat does not keep its newest message at its foot');
    if (!['hidden', 'clip'].includes(declared(w, chat, 'overflow') ?? '')) fail('The chat does not scroll its oldest messages out of view');
    const last = chat.lastElementChild ?? fail('The chat has no messages');
    if (!shownElement(w.sheet, last, w.media)) fail('The newest message is not shown');
    if (!said(last).includes(panel('reibot').chat.messages.at(-1).text)) fail(`The chat ends on "${said(last)}", not on its newest message`);
  } },
  { pattern: /^the reiBOT sample chat is printed inside its phone$/, run: (w) => {
    const phone = phonesOf(w, 'reiBOT')[0] ?? fail('reiBOT has no phone');
    const chat = phone.querySelector('.chat') ?? fail('The chat is not inside the phone');
    if (!shownElement(w.sheet, phone, w.media) || !shownElement(w.sheet, chat, w.media)) fail('The chat does not print inside its phone');
    for (const message of Array.from(chat.querySelectorAll(':scope > li'))) if (!shownElement(w.sheet, message, w.media)) fail('A message does not print');
  } },
  { pattern: /^every text of the reiBOT panel reaches 4.5 to 1 against what is behind it$/, run: (w) => textsReachContrast(w, query(w, '#reibot'), 'The reiBOT panel') },

  // ---------- The bdd-pipeline panel (R44) ----------

  { pattern: /^the bdd-pipeline panel has no terminal window$/, run: (w) => {
    if (w.document.querySelector('#bdd-pipeline .term, #bdd-pipeline [class*="terminal"], #bdd-pipeline [data-role*="terminal"]')) fail('The panel has a terminal window');
    if ('commands' in panel('bdd-pipeline')) fail('The panel still carries the data of a terminal');
  } },
  { pattern: /^no text of the bdd-pipeline panel names a terminal, in either language, on screen, in print or for screen readers$/, run: (w) => {
    inBothLanguages(w, (language) => {
      const node = query(w, '#bdd-pipeline');
      const seen = corpusOf(node);
      if (/terminal/i.test(seen)) fail(`The panel names a terminal in ${language}: ${/.{0,30}terminal.{0,30}/i.exec(seen)?.[0]}`);
    });
  } },
  { pattern: /^the bdd-pipeline entry of cv.html shows the repository "(.+)" as the fan controller entry shows its own$/, run: (_, repository) => {
    const own = Array.from(cvEntry('bdd-pipeline').querySelectorAll('.mono-link')).filter((item) => words(item.textContent ?? '') === repository);
    if (own.length !== 1) fail(`The entry shows the repository ${own.length} times`);
    const fan = Array.from(cvEntry('fan controller').querySelectorAll('.mono-link')).find((item) => words(item.textContent ?? '').startsWith('github.com/')) ?? fail('The fan controller entry shows no repository');
    if (own[0].tagName !== fan.tagName || own[0].className !== fan.className || own[0].parentElement?.tagName !== fan.parentElement?.tagName) fail('The repository is not shown the way the fan controller shows its own');
    if (own[0].querySelector('a') || own[0].closest('a')) fail('The repository is a link');
  } },

  // ---------- The corner controls, Tareas Hogar and Germinator (R2, R20, R41) ----------

  { pattern: /^the corner controls are exactly the language toggle$/, run: (w) => {
    const controls = Array.from(query(w, '.corner-controls').querySelectorAll('button, a, [role="button"], input, select'));
    if (controls.length !== 1 || controls[0].getAttribute('data-role') !== 'language-toggle') fail(`The corner controls are ${controls.map((item) => item.getAttribute('data-role') ?? item.tagName)}`);
    if (w.document.querySelector('[data-role="theme-toggle"]')) fail('The page has a theme toggle');
  } },
  { pattern: /^text contrast is at least 4.5 to 1 in both languages$/, run: (w) => {
    // The page has one theme (R20): its ink, muted and accent tokens on the one dark screen, in each language's rendering.
    // The panels' own palettes are held to R11 by their own steps; a page-wide pass over every gradient stop would fail
    // texts that sit over the dark end of a gradient (the stops are not where the text is).
    const token = (name: string) => rule(`\n${styles()}`, ':root').match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] ?? fail(`Missing ${name}`);
    inBothLanguages(w, () => {
      for (const name of ['--ink', '--muted', '--accent']) if (contrast(token(name), token('--bg')) < 4.5) fail(`${name} on --bg is below 4.5:1`);
      if (root(w).dataset.theme === 'light') fail('The page is in a light theme');
    });
  } },
  { pattern: /^every (Tareas Hogar|Menú) capture is shown whole$/, run: (w, name) => {
    const images = Array.from(panelNode(w, name).querySelectorAll<HTMLImageElement>('[data-role="zoom"] img'));
    if (images.length !== panel(panelId(name)).shots.length) fail(`${images.length} captures`);
    for (const img of images) {
      const get = (node: Element, property: string) => declared(w, node, property);
      const size = IMAGES[(img.getAttribute('src') ?? '').split('/').pop()!] ?? fail('A capture is not in IMAGES');
      if (['none', 'scale-down'].includes(get(img, 'object-fit') ?? '')) fail(`A capture is ${get(img, 'object-fit')}`);
      const fixed = (value: string | undefined) => value !== undefined && !['auto', 'none', 'initial', 'unset', 'inherit'].includes(value) && !/%$/.test(value);
      for (const node of [img, img.closest('[data-role="zoom"]')!]) if (fixed(get(node, 'max-height')) || fixed(get(node, 'height'))) fail(`A capture is clipped to a height (${node.className || node.tagName}: height ${get(node, 'height')}, max-height ${get(node, 'max-height')})`);
      const ratio = aspectOf(w, img);
      const natural = size.width / size.height;
      if (ratio !== undefined ? Math.abs(ratio - natural) / natural > 0.02 : Number(img.getAttribute('width')) / Number(img.getAttribute('height')) !== natural) fail(`A capture's box does not keep the proportions of its file (${ratio ?? 'none declared'})`);
      if (!isShown(w.sheet, { elements: [img] }, w.media)) fail('A capture is not shown');
    }
  } },

  // The build prerenders the pages and stamps their code URLs with the sources' version (§7): a shipped
  // page is fresh by the rule of scripts/fresh-dist.mjs; any other file is the source as it is.
  { pattern: /^dist\/ ships (\S+)$/, run: (_, file) => {
    if (!existsSync(`${BUILD.outputDir}/${file}`)) fail(`dist/${file} is missing`);
    const fresh = file.endsWith('.html') ? !staleFiles().includes(file) : readFileSync(`${BUILD.outputDir}/${file}`).equals(readFileSync(file));
    if (!fresh) fail(`dist/${file} is not built from ${file}`);
    if (file.endsWith('.html') && file !== 'index.html') shippedPageIsStamped(file);
  } },

  // ---------- The printable CV (R33, R36) ----------

  { pattern: /^the title of the FAU entry of cv.html names "(.+)"$/, run: (_, text) => {
    if (!words(cvEntry('FAU').querySelector(TITLES)?.textContent ?? '').includes(text)) fail(`The title does not name "${text}"`);
  } },
  { pattern: /^the (FAU|Mate, Tinta y Disparate|bdd-pipeline|Tareas Hogar|Germinator) entry of cv.html does not name "(.+)"$/, run: (_, name, text) => {
    if (cvEntryText(name).includes(text)) fail(`The ${name} entry names "${text}"`);
  } },
  { pattern: /^the Menú entry of cv.html does not name "(.+)"$/, run: (_, text) => {
    // The example must be one of the figures the entry gave up, so a misspelt one cannot pass by being absent.
    if (!RETIRED_MENU_CV_FIGURES.includes(text)) fail(`"${text}" is no figure the Menú entry gave up`);
    if (cvEntryText('Menú').includes(text)) fail(`The Menú entry names "${text}"`);
    // Nor any newer count in their place (D28).
    const count = MENU_CV_COUNT.exec(cvEntryText('Menú'));
    if (count) fail(`The Menú entry counts "${count[0]}"`);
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
    const found = pdfText().split(word).length - 1;
    if (found !== 1) fail(`cv.pdf names "${word}" ${found} times`);
  } },

  // ---------- Menú (R57) ----------

  { pattern: /^the portfolio has (\d+) panels$/, run: (w, count) => {
    if (sectionIds(w).length !== Number(count)) fail(`${sectionIds(w).length} panels`);
  } },
  { pattern: /^the (.+) panel comes right after the (.+) panel$/, run: (w, name, before) => {
    if (panelNode(w, before).nextElementSibling !== panelNode(w, name)) fail(`${name} does not follow ${before}`);
  } },
  { pattern: /^the (.+) panel has the address #(\S+)$/, run: (w, name, id) => {
    if (panelNode(w, name).id !== id) fail(`The panel is #${panelNode(w, name).id}`);
  } },
  { pattern: /^the (label|title|lead) of the Menú panel reads "(.+)"$/, run: (w, part, text) => {
    const selector = { label: '.kicker, .eyebrow', title: '#menu-title', lead: '.lead' }[part]!;
    const read = words((query(w, '#menu').querySelector(selector) ?? fail(`Menú has no ${part}`)).textContent ?? '');
    if (read !== text) fail(`The ${part} reads "${read}"`);
  } },
  { pattern: /^the Menú panel's built-with badge shows (\d+) with "(.+)"$/, run: (w, count, line) => {
    const box = badge(w.document, 'Menú');
    const parts = badgeParts(w, box, count, line, undefined);
    for (const node of [parts.count, parts.first, parts.logo]) if (!shownElement(w.sheet, node, w.media)) fail(`${node.textContent || 'The logo'} is not shown`);
  } },
  { pattern: /^the Menú panel has no other link$/, run: (w) => {
    const links = Array.from(query(w, '#menu').querySelectorAll('a[href]'));
    if (links.length !== 1 || links[0].getAttribute('href') !== 'menu/') fail(`The panel links ${JSON.stringify(links.map((link) => link.getAttribute('href')))}`);
  } },
  { pattern: /^the accent of the Menú panel is the terracotta (#[0-9a-f]{6})$/, run: (w, colour) => {
    const button = query(w, '#menu a[href="menu/"]');
    const fill = hexes(coloursIn(['background', 'background-color'].map((property) => declared(w, button, property) ?? '').join(' ')));
    if (!fill.includes(colour)) fail(`The detail button is filled with ${JSON.stringify(fill)}`);
  } },
  { pattern: /^the Menú panel's ground is a gradient from (#[0-9a-f]{6}) to (#[0-9a-f]{6})$/, run: (w, from, to) => {
    const image = declared(w, query(w, '#menu'), 'background-image') ?? declared(w, query(w, '#menu'), 'background') ?? '';
    if (!/gradient\(/.test(image)) fail(`The panel's ground is "${image}", no gradient`);
    const names = hexes(coloursIn(image));
    if (names[0] !== from || !names.includes(to)) fail(`The gradient names ${JSON.stringify(names)}`);
  } },
  // An outline step whose state is an example value: the piece is shown or hidden.
  { pattern: /^the (?!bdd-pipeline )(.+) is (<state>)$/, run: (w, name, state) => {
    const found = piece(w.document, name);
    if (state === 'shown' ? !isShown(w.sheet, found, w.media) : state === 'hidden' ? !isHidden(w.sheet, found, w.media) : fail(`Unknown state "${state}"`)) fail(`${name} is not ${state}`);
  } },
  { pattern: /^the Menú entry of cv.html is full width and comes right after the Mate, Tinta y Disparate entry$/, run: () => {
    const entry = cvEntry('Menú');
    if (!entry.classList.contains('span-2')) fail('The Menú entry is not full width');
    const before = entry.previousElementSibling?.querySelector(TITLES)?.textContent?.trim() ?? '';
    if (!CV_ENTRIES['Mate, Tinta y Disparate'](before)) fail(`The Menú entry follows "${before}"`);
  } },
];

// After every step the page's image requests that can finish do, as they would between a visitor's actions.
export const steps: StepDefinition[] = definitions.map((step) => ({
  ...step,
  run: (world, ...values) => { step.run(world, ...values); world.network?.deliver(); }
}));
