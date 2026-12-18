import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { createNetwork, type Network } from './network';
import { createStylesheet, mediaMatches, type Media, type Stylesheet } from './css';

const require = createRequire(import.meta.url);
const COPIES = `${tmpdir()}/acceptance-main-${process.pid}`;
let visits = 0;

// A page's own entry point, run afresh for every visit: modules are evaluated once per file, so each
// visit runs a copy of the entry script whose relative imports point back at the real modules.
function runEntry(file: string) {
  mkdirSync(COPIES, { recursive: true });
  visits += 1;
  const copy = `${COPIES}/entry-${visits}.mjs`;
  const home = new URL(file, `file://${process.cwd()}/`);
  const absolute = (source: string) => source.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]+)\2/g, (_, lead, quote, path) => `${lead}${quote}${new URL(path, home).href}${quote}`);
  writeFileSync(copy, absolute(readFileSync(file, 'utf8')));
  try { require(copy); } finally { rmSync(copy); }
}

/** The project page the build ships, and the address it is served at. */
export const SITE_ADDRESS = 'https://reimon.dev/';
/** The project pages (R48, R49), by the folder each is served from. */
export const PROJECT_PAGES = ['bdd-pipeline', 'germinator', 'tareas-hogar', 'turnero', 'reibot', 'curso-inicial', 'cinema', 'pyzza', 'centro-estudiantes', 'menu'];
export const pageAddress = (id: string) => `${SITE_ADDRESS}${id}/`;

export const SIZES = {
  desktop: { width: 1280, height: 720 },
  // A4 portrait inside the 12 mm margins of the print stylesheet, in CSS pixels.
  print: { width: 703, height: 1032 }
};

type State = { language: string | null; panel: number };

interface Timer { id: number; run: () => void; at: number; delay: number }
interface Listener { query: string; matches: boolean; handlers: Set<(event: unknown) => void> }

interface Watched {
  callback: (entries: unknown[], observer: unknown) => void;
  options: { threshold?: number | number[]; rootMargin?: string };
  seen: Map<Element, { index: number; intersecting: boolean }>;
}

export interface PortfolioWorld {
  dom: JSDOM;
  document: Document;
  /** The panel state the page keeps for itself is private to src/main.mjs; this one is kept for the steps that move the page. */
  state: State;
  storage: Map<string, string>;
  storageRefused: boolean;
  focused: HTMLElement | null;
  media: Media;
  /** The image files the page asks for: they arrive at once unless a scenario holds them. */
  network: Network;
  sheet: Stylesheet;
  /** The panel across the middle of the screen, and how much of each panel shows (by id, or for a given element the page observes). */
  viewport: { panel: string; share: Map<string, number>; elements: Map<Element, number> };
  /** What is open: the portfolio, or a project page (a second document of the site, against the same storage). */
  kind: 'portfolio' | 'page';
  /** The text of the stylesheets the open document links. */
  cssSource: string;
  scrolled: string[];
  timers: { now: number; queue: Timer[]; fired: number };
  open: (address?: string) => void;
  openPage: (id: string, address?: string) => void;
  /** Follows an address of the site the way a browser does: the other document opens in the same tab. */
  navigate: (address: string) => void;
  withTimers: <T>(run: () => T) => T;
  runTimer: () => boolean;
  scrollTo: (id: string) => void;
  showShare: (id: string, share: number) => void;
  /** Shows `share` of every element the page observes that the selector picks. */
  showShareOn: (select: (target: Element) => boolean, share: number) => void;
  setMedia: (change: Partial<Media>) => void;
}

const PORTFOLIO_CSS = 'src/ui/styles.css';

// The stylesheets a document links, as files on disk: its addresses are relative to the file that holds it.
function linkedStyles(document: Document, file: string) {
  return Array.from(document.querySelectorAll('link[rel="stylesheet"][href]'))
    .map((link) => normalize(join(dirname(file), (link.getAttribute('href') ?? '').replace(/\?.*$/, ''))));
}

// Opens index.html as a visitor would: the real src/main.mjs runs against a jsdom window that has the
// browser parts jsdom lacks (storage that may refuse, matchMedia, IntersectionObserver, dialogs), and
// the steps move the page the way a visitor does: scrolling, resizing, printing, pressing keys.
export function createWorld(): PortfolioWorld {
  const world = {
    storage: new Map<string, string>(),
    storageRefused: false,
    focused: null,
    media: { type: 'screen', ...SIZES.desktop, reducedMotion: false },
    kind: 'portfolio',
    cssSource: readFileSync(PORTFOLIO_CSS, 'utf8'),
    viewport: { panel: 'hero', share: new Map<string, number>(), elements: new Map<Element, number>() },
    scrolled: [],
    timers: { now: 0, queue: [], fired: 0 }
  } as unknown as PortfolioWorld;
  world.sheet = createStylesheet(world.cssSource);
  const portfolio = { sheet: world.sheet, cssSource: world.cssSource };

  const watchers = new Set<{ watched: Watched; targets: Set<Element> }>();
  const lists = new Set<Listener>();
  let nextTimer = 0;

  const shareOf = (id: string) => world.viewport.share.get(id) ?? (world.viewport.panel === id ? 1 : 0);

  // What the browser reports for a target: any overlap counts as intersecting, whatever the thresholds;
  // an observer is told again only when the threshold it is in, or whether it intersects, changes.
  const measure = (watched: Watched, target: Element) => {
    const ratio = watched.options.rootMargin ? (world.viewport.panel === target.id ? 1 : 0) : world.viewport.elements.get(target) ?? shareOf(target.id);
    const intersecting = watched.options.rootMargin ? world.viewport.panel === target.id : ratio > 0;
    const thresholds = [watched.options.threshold ?? 0].flat();
    const above = thresholds.findIndex((limit) => limit > ratio);
    const index = intersecting ? (above < 0 ? thresholds.length : above) : -1;
    return { ratio, intersecting, index };
  };
  const report = (watcher: { watched: Watched }, target: Element) => {
    const { watched } = watcher;
    const { ratio, intersecting, index } = measure(watched, target);
    const before = watched.seen.get(target) ?? { index: -1, intersecting: false };
    if (before.index === index && before.intersecting === intersecting) return;
    watched.seen.set(target, { index, intersecting });
    watched.callback([{ target, isIntersecting: intersecting, intersectionRatio: ratio }], watcher);
  };
  const reportAll = () => {
    for (const watcher of [...watchers]) for (const target of [...watcher.targets]) report(watcher, target);
  };

  world.withTimers = (run) => {
    const real = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
    Object.assign(globalThis, {
      setTimeout: (run: () => void, delay = 0) => {
        nextTimer += 1;
        world.timers.queue.push({ id: nextTimer, run, at: world.timers.now + delay, delay });
        return nextTimer;
      },
      clearTimeout: (id: number) => { world.timers.queue = world.timers.queue.filter((timer) => timer.id !== id); }
    });
    try { return run(); } finally { Object.assign(globalThis, real); }
  };
  world.runTimer = () => {
    const [next] = [...world.timers.queue].sort((a, b) => a.at - b.at || a.id - b.id);
    if (!next) return false;
    world.timers.queue = world.timers.queue.filter((timer) => timer !== next);
    world.timers.now = next.at;
    world.timers.fired += 1;
    next.run();
    return true;
  };

  world.scrollTo = (id) => {
    world.viewport.panel = id;
    world.viewport.share.clear();
    world.viewport.elements.clear();
    reportAll();
  };
  world.showShare = (id, share) => {
    world.viewport.share.set(id, share);
    reportAll();
  };
  world.showShareOn = (select, share) => {
    const targets = [...watchers].flatMap((watcher) => [...watcher.targets]).filter(select);
    if (!targets.length) throw new Error('The page observes nothing there');
    for (const target of targets) world.viewport.elements.set(target, share);
    reportAll();
  };
  world.setMedia = (change) => {
    Object.assign(world.media, change);
    for (const list of lists) {
      const matches = mediaMatches(list.query, world.media);
      if (matches === list.matches) continue;
      list.matches = matches;
      for (const handler of list.handlers) handler({ matches, media: list.query, type: 'change' });
    }
  };

  const storage = {
    getItem: (key: string) => { if (world.storageRefused) throw new Error('Storage refused'); return world.storage.get(key) ?? null; },
    setItem: (key: string, value: string) => { if (world.storageRefused) throw new Error('Storage refused'); world.storage.set(key, String(value)); }
  };

  // Opens one document of the site as a visitor would: the file, at its address, with its own stylesheets and entry script.
  const launch = (file: string, address: string, kind: PortfolioWorld['kind']) => {
    world.dom = new JSDOM(readFileSync(file, 'utf8'), { url: address, pretendToBeVisual: true });
    const { window } = world.dom;
    world.document = window.document;
    world.kind = kind;
    if (kind === 'portfolio') Object.assign(world, portfolio);
    else {
      world.cssSource = linkedStyles(world.document, file).map((css) => readFileSync(css, 'utf8')).join('\n');
      world.sheet = createStylesheet(world.cssSource);
    }
    world.state = { language: world.storage.get(STORAGE_KEYS.language) ?? null, panel: 0 };
    world.focused = null;
    world.viewport = { panel: 'hero', share: new Map(), elements: new Map() };
    world.scrolled = [];
    world.timers = { now: 0, queue: [], fired: 0 };
    watchers.clear();
    lists.clear();

    // jsdom has no scrolling, dialogs, hit testing, matchMedia or IntersectionObserver: the browser behaviour the page relies on.
    window.Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
      world.scrolled.push(this.id);
      world.scrollTo(this.id);
    };
    window.scrollTo = () => {};
    const dialog = window.HTMLDialogElement.prototype as unknown as { showModal: () => void; close: () => void; open: boolean };
    let opener: Element | null = null;
    dialog.showModal = function showModal(this: HTMLDialogElement) {
      opener = world.document.activeElement;
      this.setAttribute('open', '');
    };
    dialog.close = function close(this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      (opener as HTMLElement | null)?.focus?.();
      this.dispatchEvent(new window.Event('close'));
    };
    // After the dialog stand-ins above, so the network wraps them and records what the viewer shows from showModal on.
    world.network = createNetwork(world.dom, world.withTimers);
    (world.document as unknown as { elementFromPoint: (x: number, y: number) => Element | null }).elementFromPoint =
      (x, y) => world.document.querySelector(x === 5 && y === 5 ? '[data-role="viewer-stage"]' : '.viewer-image');
    (window.Element.prototype as unknown as { setPointerCapture: () => void }).setPointerCapture = () => {};

    const globals = {
      document: world.document,
      Image: window.Image,
      localStorage: storage,
      addEventListener: window.addEventListener.bind(window),
      requestAnimationFrame: (run: () => void) => { run(); return 0; },
      matchMedia: (query: string) => {
        const list: Listener = { query, matches: mediaMatches(query, world.media), handlers: new Set() };
        lists.add(list);
        return {
          get matches() { return list.matches; },
          media: query,
          addEventListener: (_type: string, handler: (event: unknown) => void) => list.handlers.add(handler),
          removeEventListener: (_type: string, handler: (event: unknown) => void) => list.handlers.delete(handler)
        };
      },
      IntersectionObserver: class {
        private readonly watcher: { watched: Watched; targets: Set<Element> };
        constructor(callback: Watched['callback'], options: Watched['options'] = {}) {
          this.watcher = { watched: { callback, options, seen: new Map() }, targets: new Set() };
          watchers.add(this.watcher);
        }
        observe(target: Element) { this.watcher.targets.add(target); report(this.watcher, target); }
        unobserve(target: Element) { this.watcher.targets.delete(target); this.watcher.watched.seen.delete(target); }
        disconnect() { this.watcher.targets.clear(); this.watcher.watched.seen.clear(); }
      }
    };
    Object.assign(globalThis, globals);
    // A fresh run of the page's own entry point for every visit.
    const script = kind === 'portfolio' ? 'src/main.mjs' : world.document.querySelector('script[type="module"][src]')?.getAttribute('src');
    if (script) world.withTimers(() => runEntry(kind === 'portfolio' ? script : normalize(join(dirname(file), script.replace(/\?.*$/, '')))));
  };
  world.open = (address = 'https://reimon.dev/') => launch('index.html', address, 'portfolio');
  world.openPage = (id, address = pageAddress(id)) => launch(`${id}/index.html`, address, 'page');
  world.navigate = (address) => {
    const target = new URL(address, world.dom.window.location.href);
    if (target.origin !== 'https://reimon.dev') throw new Error(`${target.href} leads outside the site`);
    const page = PROJECT_PAGES.find((id) => target.pathname === `/${id}/`);
    if (page) world.openPage(page, target.href);
    else world.open(target.href);
  };
  return world;
}
