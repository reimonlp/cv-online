import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { entrancePage } from '../../src/ui/entrance.mjs';
import { momentIn, withClock, type Clock } from './clock';
import { HOME_ZONE } from '../oracle';
import { createNetwork, type Network } from './network';
import { createStylesheet, mediaMatches, type Media, type Stylesheet } from './css';

const require = createRequire(import.meta.url);

// A page's own entry point, run afresh for every visit: modules are evaluated once per file, so each
// visit runs a copy of the entry script whose relative imports point back at the real modules. A project page's module in
// src/ui can keep what the visitor did (Curso Inicial's group), which a browser forgets with the document: each visit to a
// project page imports those it names as modules of its own.
let visits = 0;
function runEntry(file: string, fresh: boolean) {
  visits += 1;
  const folder = mkdtempSync(join(tmpdir(), 'acceptance-main-'));
  const copy = join(folder, 'entry.mjs');
  const home = new URL(file, `file://${process.cwd()}/`);
  const absolute = (source: string) => source.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]+)\2/g, (_, lead, quote, path) => `${lead}${quote}${new URL(path, home).href}${fresh && path.startsWith('../ui/') ? `?visit=${visits}` : ''}${quote}`);
  writeFileSync(copy, absolute(readFileSync(file, 'utf8')));
  try { require(copy); } finally { rmSync(folder, { recursive: true }); }
}

/** The project page the build ships, and the address it is served at. */
export const SITE_ADDRESS = 'https://reimon.dev/';
/** The project pages (R48, R49), by the folder each is served from. */
export const PROJECT_PAGES = ['bdd-pipeline', 'germinator', 'tareas-hogar', 'turnero', 'reibot', 'curso-inicial', 'cinema', 'pyzza', 'centro-estudiantes', 'menu', 'disparate'];
/** An address with no language (R18): the site sends it to the one picked before, or to Spanish. */
export const pageAddress = (id: string) => `${SITE_ADDRESS}${id}/`;

/** What an address of the site names: its language, if it says one, and its project, if any. */
export function placeOf(address: string): { language: 'es' | 'en' | null; id: string | null } {
  const found = /^\/(?:(es|en)\/)?(?:([\w-]+)\/)?$/.exec(new URL(address).pathname);
  const [, language, id] = found ?? [];
  if (!found || (id && !PROJECT_PAGES.includes(id))) throw new Error(`${address} is no page of the site`);
  return { language: (language as 'es' | 'en') ?? null, id: id ?? null };
}

export const SIZES = {
  desktop: { width: 1280, height: 720 },
  // A4 portrait inside the 12 mm margins of the print stylesheet, in CSS pixels.
  print: { width: 703, height: 1032 }
};

type State = { language: string | null; panel: number };

/** The page a navigation left: its document and the styles it was laid out with. */
export interface Left { dom: JSDOM; document: Document; kind: 'portfolio' | 'page'; sheet: Stylesheet; cssSource: string; address: string }
/** How a page was reached: by a link, the browser's buttons or, with no page before it, a visit, a reload or a new tab. */
export interface Navigation { kind: 'link' | 'back' | 'forward' | 'direct' | 'reload' | 'new tab'; address: string; from: string | null; transition: boolean; /** The panel the browser restores on the portfolio, going back or forward. */ restored?: string }

// jsdom lays nothing out and gives every box 0. A panel of the portfolio is as tall as the window: the one in view fills
// it, crossing the middle of the screen, and the others stand above and below it, out of sight.
export function placePanels(window: JSDOM['window'], inView: () => string) {
  const unlaid = window.Element.prototype.getBoundingClientRect;
  Object.defineProperty(window.HTMLHtmlElement.prototype, 'clientHeight', { get: () => window.innerHeight, configurable: true });
  window.Element.prototype.getBoundingClientRect = function place(this: Element) {
    if (!this.matches('main > section')) return unlaid.call(this);
    const panels = Array.from(this.parentElement!.querySelectorAll(':scope > section'));
    const current = Math.max(panels.findIndex((item) => item.id === inView()), 0);
    const [width, height] = [window.innerWidth, window.innerHeight];
    const top = (panels.indexOf(this) - current) * height;
    return { x: 0, y: top, top, left: 0, right: width, bottom: top + height, width, height, toJSON() { return this; } } as DOMRect;
  };
}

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
  /** The screen's device pixels per CSS pixel: what a browser multiplies the width it is promised by to pick a file (R15). */
  density: number;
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
  open: (address?: string, kind?: Navigation['kind']) => void;
  /** Runs the open project page's own module on the document as it stands: the scripts of a page that was read without them load (R60). */
  loadModule: () => void;
  /** Where an address with no language sends the visitor (R18). */
  entrance: (address: string) => string;
  openPage: (id: string, address?: string, kind?: Navigation['kind']) => void;
  /** Follows an address of the site the way a browser does: the other document opens in the same tab. */
  navigate: (address: string) => void;
  /** The tab's history, and the browser's back and forward buttons over it. */
  history: { entries: string[]; index: number };
  go: (delta: -1 | 1) => void;
  /** Whether the browser has cross-document view transitions (R59); scripts off (R60). */
  supportsTransitions: boolean;
  scriptsOff: boolean;
  /** The document the tab left by the last navigation, as the old page keeps it while its transition runs. */
  leaving: Left | null;
  /** The date, the hour and the time zone the page's code reads; the real ones when the scenario sets none. */
  clock?: Clock;
  /** Scripts on, but the page's module has not run yet. */
  moduleHeld?: boolean;
  /** What the open project page has written in its document since before its module ran, oldest first: what it announces. */
  writes: () => MutationRecord[];
  /** The requests the open page's code has made of the network. */
  sent: string[];
  /** What the browser kept when the open project page was reached, before its module ran. */
  arrived: string;
  /** How the open page was reached: what the built page's first frame and its loader are judged against. */
  nav: Navigation | null;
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
export function linkedStyles(document: Document, file: string) {
  return Array.from(document.querySelectorAll('link[rel="stylesheet"][href]'))
    .map((link) => normalize(join(dirname(file), (link.getAttribute('href') ?? '').replace(/\?.*$/, ''))));
}

// Opens index.html as a visitor would: the real src/main.mjs runs against a jsdom window that has the
// browser parts jsdom lacks (storage that may refuse, matchMedia, IntersectionObserver, dialogs), and
// the steps move the page the way a visitor does: scrolling, resizing, printing, pressing keys.
/** The cookies of the site, kept by the world from one page to the next: a browser that refuses them holds none and says nothing. */
export const cookieJar = (world: PortfolioWorld) => ({
  get cookie() { return world.storageRefused ? '' : [...world.storage].map(([name, value]) => `${name}=${value}`).join('; '); },
  set cookie(line: string) {
    const [, name, value] = /^([^=;]+)=([^;]*)/.exec(line) ?? [];
    if (!world.storageRefused && name) world.storage.set(name, value);
  }
});

/** The cookies and the storage the browser keeps, the address and the tab's history entry. */
export const keptByBrowser = (world: PortfolioWorld) => {
  const { window } = world.dom;
  const entries = (storage: Storage) => Array.from({ length: storage.length }, (_, at) => [storage.key(at), storage.getItem(storage.key(at)!)]);
  return JSON.stringify({ cookies: [...world.storage], local: entries(window.localStorage), session: entries(window.sessionStorage), address: window.location.href, history: [window.history.length, window.history.state] });
};

export function createWorld(): PortfolioWorld {
  const world = {
    storage: new Map<string, string>(),
    storageRefused: false,
    focused: null,
    media: { type: 'screen', ...SIZES.desktop, reducedMotion: false },
    density: 1,
    kind: 'portfolio',
    history: { entries: [], index: -1 },
    supportsTransitions: true,
    scriptsOff: false,
    leaving: null,
    nav: null,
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

  // What a page's code reaches for besides its document: the browser's storage, address and history, and the network, which
  // only records what it is asked for.
  const standIns = () => {
    const { window } = world.dom;
    const asks = (kind: string) => function ask(...values: unknown[]) {
      world.sent.push(`${kind} ${String(values[0] ?? '')}`);
      return { open() {}, send() {}, close() {}, addEventListener() {}, setRequestHeader() {}, then() {} };
    };
    const given: Record<string, unknown> = {
      localStorage: window.localStorage, sessionStorage: window.sessionStorage, history: window.history, location: window.location,
      fetch: asks('fetch'), XMLHttpRequest: asks('XMLHttpRequest'), WebSocket: asks('WebSocket'), EventSource: asks('EventSource'),
      navigator: { language: world.state.language, sendBeacon: asks('sendBeacon') },
      // A picture made by code asks for a file with no element of the page.
      Image: function picture() { asks('Image')(); return window.document.createElement('img'); }
    };
    const before = Object.keys(given).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
    for (const [name, value] of Object.entries(given)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    Object.assign(window, { fetch: given.fetch, XMLHttpRequest: given.XMLHttpRequest, WebSocket: given.WebSocket, EventSource: given.EventSource });
    Object.defineProperty(window.navigator, 'sendBeacon', { value: asks('sendBeacon'), configurable: true });
    return () => {
      for (const [name, descriptor] of before) {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else delete (globalThis as Record<string, unknown>)[name];
      }
    };
  };

  world.withTimers = (run) => {
    const real = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, setInterval: globalThis.setInterval, clearInterval: globalThis.clearInterval };
    const queued = (run: () => void, delay: number, id: number) => { world.timers.queue.push({ id, run, at: world.timers.now + delay, delay }); };
    const clear = (id: number) => { world.timers.queue = world.timers.queue.filter((timer) => timer.id !== id); };
    const stubs = {
      setTimeout: (run: () => void, delay = 0) => {
        nextTimer += 1;
        queued(run, delay, nextTimer);
        return nextTimer;
      },
      clearTimeout: clear,
      // An interval is a timer that queues itself again, under the same number, each time it runs.
      setInterval: (run: () => void, delay = 0) => {
        nextTimer += 1;
        const id = nextTimer;
        const again = () => queued(() => { again(); run(); }, Math.max(1, delay), id);
        again();
        return id;
      },
      clearInterval: clear
    };
    const own = world.dom?.window as unknown as Record<string, unknown> | undefined;
    const ofWindow = own && Object.keys(stubs).map((name) => [name, own[name]] as const);
    Object.assign(globalThis, stubs);
    if (own) Object.assign(own, stubs);
    const restore = world.kind === 'page' ? standIns() : undefined;
    try { return world.clock ? withClock(world.clock, run) : run(); } finally {
      restore?.();
      Object.assign(globalThis, real);
      if (own) Object.assign(own, Object.fromEntries(ofWindow!));
    }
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

  // The page behind an address with no language, as built: its own script sends the visitor on, or its refresh with scripts off.
  world.entrance = (address) => {
    const { language, id } = placeOf(address);
    if (language) return address;
    const { document } = new JSDOM(entrancePage(id ?? '')).window;
    const base = new URL(address);
    if (world.scriptsOff) {
      const refresh = /url=([^"]+)/.exec(document.querySelector('noscript')?.innerHTML ?? '')?.[1] ?? '';
      return new URL(refresh, base).href;
    }
    let sent = '';
    const location = { search: base.search, hash: base.hash, replace: (to: string) => { sent = to; } };
    new Function('document', 'location', document.querySelector('script')!.textContent!)(cookieJar(world), location);
    return new URL(sent, base).href;
  };

  // Opens one document of the site as a visitor would: the file, at its address, with its own stylesheets and entry script.
  const launch = (file: string, address: string, kind: PortfolioWorld['kind']) => {
    world.dom = new JSDOM(readFileSync(file, 'utf8'), { url: address, pretendToBeVisual: true });
    const { window } = world.dom;
    world.document = window.document;
    // The source is one for both languages; the build gives each its own file, which arrives with its `lang`.
    world.document.documentElement.lang = placeOf(address).language!;
    const jar = cookieJar(world);
    Object.defineProperty(world.document, 'cookie', { get: () => jar.cookie, set: (line: string) => { jar.cookie = line; }, configurable: true });
    world.kind = kind;
    if (kind === 'portfolio') Object.assign(world, portfolio);
    else {
      world.cssSource = linkedStyles(world.document, file).map((css) => readFileSync(css, 'utf8')).join('\n');
      world.sheet = createStylesheet(world.cssSource);
    }
    mount(kind, kind === 'portfolio' ? 'src/main.mjs' : scriptOf(file, world.document));
  };
  const scriptOf = (file: string, document: Document) => {
    const script = document.querySelector('script[type="module"][src]')?.getAttribute('src');
    return script ? normalize(join(dirname(file), script.replace(/\?.*$/, ''))) : undefined;
  };
  // The browser around the open document, and the page's own code run in it.
  const mount = (kind: PortfolioWorld['kind'], script: string | undefined) => {
    const { window } = world.dom;
    const address = window.location.href;
    // The Turnero's room runs on the visitor's clock (R51): a scenario that sets none gets one that only its own steps move.
    if (kind === 'page' && placeOf(address).id === 'turnero') world.clock ??= { zone: HOME_ZONE, now: momentIn(HOME_ZONE, '2026-12-31 20:45') };
    world.state = { language: placeOf(address).language, panel: 0 };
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
    if (kind === 'portfolio') placePanels(window, () => world.viewport.panel);
    // After the dialog stand-ins above, so the network wraps them and records what the viewer shows from showModal on.
    world.network = createNetwork(world.dom, world.withTimers);
    (world.document as unknown as { elementFromPoint: (x: number, y: number) => Element | null }).elementFromPoint =
      (x, y) => world.document.querySelector(x === 5 && y === 5 ? '[data-role="viewer-stage"]' : '.viewer-image');
    (window.Element.prototype as unknown as { setPointerCapture: () => void }).setPointerCapture = () => {};

    const globals = {
      document: world.document,
      Image: window.Image,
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
    world.sent = [];
    const records: MutationRecord[] = [];
    const observer = kind === 'page' ? new window.MutationObserver((found) => records.push(...found)) : undefined;
    observer?.observe(world.document.documentElement, { subtree: true, childList: true, characterData: true, characterDataOldValue: true });
    world.writes = () => {
      records.push(...(observer?.takeRecords() ?? []));
      return records;
    };
    world.arrived = kind === 'page' ? keptByBrowser(world) : '';
    // A fresh run of the page's own entry point for every visit.
    if (script) world.withTimers(() => runEntry(script, kind === 'page'));
  };
  world.loadModule = () => {
    const file = `${placeOf(world.dom.window.location.href).id}/index.html`;
    world.moduleHeld = false;
    world.kind = 'page';
    mount('page', scriptOf(file, new JSDOM(readFileSync(file, 'utf8')).window.document));
  };
  const visit = (address: string) => {
    const target = new URL(address);
    const page = placeOf(address).id;
    if (page) launch(`${page}/index.html`, target.href, 'page');
    else launch('index.html', target.href, 'portfolio');
  };
  // A visit with no page before it: a direct visit, a reload or a new tab.
  const start = (asked: string, kind: Navigation['kind'] = 'direct') => {
    const address = world.entrance(asked);
    world.leaving = null;
    positions.length = 0;
    visit(address);
    world.history = { entries: [address], index: 0 };
    world.nav = { kind, address, from: null, transition: false };
  };
  world.open = (address = 'https://reimon.dev/', kind) => start(address, kind);
  world.openPage = (id, address = pageAddress(id), kind) => start(address, kind);
  // The panel in view on each entry of the tab's history, as the browser keeps the scroll position of each.
  const positions: (string | undefined)[] = [];
  // The page being left is told a view transition starts (pageswap) when the browser has them, and its document is kept as it was.
  const leave = (address: string, kind: Navigation['kind'], restored?: string) => {
    const from = world.dom.window.location.href;
    positions[world.history.index] = world.kind === 'portfolio' ? world.viewport.panel : undefined;
    // The page may have replaced its own address: a panel in view, a switch of language.
    world.history.entries[world.history.index] = from;
    if (world.supportsTransitions) {
      const event = new world.dom.window.Event('pageswap');
      Object.assign(event, { viewTransition: {}, activation: { from: { url: from }, entry: { url: address } } });
      world.dom.window.dispatchEvent(event);
    }
    world.leaving = { dom: world.dom, document: world.document, kind: world.kind, sheet: world.sheet, cssSource: world.cssSource, address: from };
    visit(address);
    world.nav = { kind, address, from, transition: world.supportsTransitions, restored };
    // The browser puts the portfolio back where the tab left it.
    if (restored && world.kind === 'portfolio' && world.viewport.panel !== restored) world.scrollTo(restored);
  };
  world.navigate = (address) => {
    const target = new URL(address, world.dom.window.location.href);
    if (target.origin !== 'https://reimon.dev') throw new Error(`${target.href} leads outside the site`);
    leave(target.href, 'link');
    const { entries, index } = world.history;
    positions.length = index + 1;
    world.history = { entries: [...entries.slice(0, index + 1), target.href], index: index + 1 };
  };
  world.go = (delta) => {
    const index = world.history.index + delta;
    const address = world.history.entries[index];
    if (!address) throw new Error(`The tab has no page to go ${delta < 0 ? 'back' : 'forward'} to`);
    leave(address, delta < 0 ? 'back' : 'forward', positions[index]);
    world.history.index = index;
  };
  return world;
}
