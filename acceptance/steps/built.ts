// The built site as a browser first meets it (§7, R59, R60): a page of `dist/` parsed with its inline scripts run and no module yet.
// The module the inline loader imports is only recorded, never run: what a visitor sees before it is the page's first frame, and
// when the loader asks for it is what the transition steps judge.
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { staleFiles } from '../../scripts/fresh-dist.mjs';
import { BUILD } from '../../src/core/rules.mjs';
import { createStylesheet, mediaMatches } from './css';
import { SITE_ADDRESS, cookieJar, linkedStyles, placePanels, placeOf, type PortfolioWorld } from './world';

/** A page of the built site, first frame on screen. */
export interface BuiltPage {
  dom: JSDOM;
  document: Document;
  /** The modules the page has asked to load, in order. */
  loads: string[];
  /** Whether the browser handed the page a view transition that has not finished. */
  running: boolean;
  /** Whether the page was revealed with a view transition at all. */
  transitioned: boolean;
  /** The transition ends: the page may load its module. */
  finish: () => void;
}

// The site is built once per test process, and only when dist/ is not built from the current sources.
let built = false;
export function ensureBuilt() {
  if (built) return;
  if (!existsSync(`${BUILD.outputDir}/index.html`) || staleFiles().length) execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  built = true;
}

export const builtFile = (id: string | null, language: 'es' | 'en') => `${BUILD.outputDir}/${language}/${id ? `${id}/` : ''}index.html`;

interface Arrival {
  id: string | null;
  address: string;
  /** The page it came from, for an arrival by a link or the browser's buttons. */
  from: string | null;
  /** Whether a view transition leads into the page. */
  transition: boolean;
  /** The panel the browser restores on the portfolio, going back or forward. */
  restored?: string;
}

// Opens a built page the way a browser does: parsed (inline scripts run, unless scripts are off), then revealed.
// The module import of the inline loader is the one thing stood in for: `import(` is recorded.
export function openBuilt(w: PortfolioWorld, { id, address, from, transition, restored }: Arrival): BuiltPage {
  ensureBuilt();
  const source = readFileSync(builtFile(id, placeOf(address).language ?? 'es'), 'utf8').replace(/\bimport\(/g, '__load(');
  const loads: string[] = [];
  const page = { loads, running: false, transitioned: false } as BuiltPage;
  const callbacks: (() => void)[] = [];
  const dom = new JSDOM(source, {
    url: address,
    pretendToBeVisual: true,
    runScripts: w.scriptsOff ? undefined : 'dangerously',
    beforeParse(window) {
      const scope = window as unknown as Record<string, unknown>;
      scope.__load = (entry: string) => { loads.push(entry); return Promise.resolve({}); };
      const jar = cookieJar(w);
      Object.defineProperty(window.document, 'cookie', { get: () => jar.cookie, set: (line: string) => { jar.cookie = line; }, configurable: true });
      scope.matchMedia = (query: string) => ({ matches: mediaMatches(query, w.media), media: query, addEventListener() {}, removeEventListener() {} });
      // At the reveal the browser already stands where it restores, or on the panel the address names.
      if (!id) placePanels(window, () => restored ?? (new URL(address).hash.slice(1) || 'hero'));
      if (w.supportsTransitions) scope.onpagereveal = null;
      if (from) scope.navigation = { activation: { from: { url: from }, entry: { url: address } } };
    }
  });
  page.dom = dom;
  page.document = dom.window.document;
  page.finish = () => {
    page.running = false;
    for (const run of callbacks.splice(0)) run();
  };
  if (w.supportsTransitions && !w.scriptsOff) {
    // The browser's object for a transition: its `finished` promise settles when the animation ends.
    const finished = { finally(run: () => void) { callbacks.push(run); return finished; }, then(run: () => void) { callbacks.push(run); return finished; }, catch() { return finished; } };
    const event = new dom.window.Event('pagereveal');
    Object.assign(event, { viewTransition: transition ? { finished, ready: finished, skipTransition() {} } : null });
    page.transitioned = transition;
    page.running = transition;
    dom.window.dispatchEvent(event);
  }
  return page;
}

/** A page of the built site on the scenario's screen, read with the stylesheets it links. */
export function builtView(w: PortfolioWorld, id: string | null, language: 'es' | 'en' = 'es'): PortfolioWorld {
  const page = openBuilt(w, { id, address: `${SITE_ADDRESS}${language}/${id ? `${id}/` : ''}`, from: null, transition: false });
  const cssSource = linkedStyles(page.document, builtFile(id, language)).map((file) => readFileSync(file, 'utf8')).join('\n');
  return { ...w, dom: page.dom, document: page.document, cssSource, sheet: createStylesheet(cssSource), kind: id ? 'page' : 'portfolio' };
}
