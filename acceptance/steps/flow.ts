// The steps of the transition between a panel and its page (R59) and of the language a page arrives in (R60). The pages are read in two ways:
// the open document, which has run its module as a visitor's tab does, and the built page of `dist/` as the browser first meets it: its inline
// scripts run, its module only recorded (built.ts). What the stylesheets give the shared elements, the pseudo-elements of the transition and the
// reduced motion is read from the stylesheets, never from the code that wrote them.
import { readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { UI, panel, panelStrings } from '../../src/core/panels.mjs';
import { pageStrings, projectPage } from '../../src/core/pages.mjs';
import { PUBLIC_LINKS, STORAGE_KEYS } from '../../src/core/rules.mjs';
import { PYZZA_LATER_TEXTS, TAREAS_LATER_TEXTS, TRANSITION_SECONDS, arrivalLanguage, withoutNumber } from '../oracle';
import { caseFrames, caseRows } from '../../src/core/pipeline.mjs';
import { createStylesheet, mediaMatches, parseStylesheet, type Stylesheet } from './css';
import { animates, shownElement, shownText } from './pieces';
import { builtFile, openBuilt, type BuiltPage } from './built';
import { cursoTexts } from './curso';
import { turneroArriving } from './turnero';
import { SUBJECTS, type Helpers } from './project';
import { SITE_ADDRESS, createWorld, pageAddress, placeOf, type Navigation, type PortfolioWorld } from './world';

type World = PortfolioWorld;
type Language = 'es' | 'en';
type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };
/** A page of the site: the portfolio (no id) or a project page. */
interface Ref { id: string | null; name: string }
interface View { document: Document; sheet: Stylesheet }

const PORTFOLIO: Ref = { id: null, name: 'portfolio' };
const LANGUAGES: Record<string, Language> = { Spanish: 'es', English: 'en' };

// The shared elements of the pages with a layout of their own, as each side draws them: the panel's and the page's (R59).
const SHARED: Record<string, Record<string, { panel: string; page: string }>> = {
  'bdd-pipeline': {
    logo: { panel: '.bdd-mark.insignia', page: '.bd-copy .bdd-mark' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.bd-copy .kicker' },
    'role chain': { panel: '.loop', page: '.bd-case .loop' },
    'ghost "Given / When / Then"': { panel: '.ghost', page: '.bd-ghost' }
  },
  Germinator: {
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.kicker' },
    'spec rows': { panel: '.specs', page: '.gm-specs' },
    phone: { panel: '.hero-phone .droid', page: '.gm-phone .droid' },
    caption: { panel: '.hero-phone figcaption', page: '.gm-phone figcaption' }
  },
  reiBOT: {
    rings: { panel: '.rings', page: '.rb-rings' },
    eye: { panel: '.eye', page: '.rb-eye' },
    phone: { panel: '.rb-phone', page: '.rb-phone' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.kicker' }
  },
  'Pyzza!': {
    title: { panel: 'h2.wordmark', page: 'h1.wordmark' },
    label: { panel: '.kicker', page: '.kicker' }
  },
  'Centro de Estudiantes': {
    photo: { panel: '.poster-photo', page: '.cs-photo' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.eyebrow', page: '.cs-hero .kicker' },
    'figure lines': { panel: '.poster-stats', page: '.cs-stats' }
  },
  'Curso Inicial': {
    // The window of the panel becomes the page's month, its title included.
    window: { panel: '.browser', page: '.ci-sheet' },
    seal: { panel: '.seal', page: '.ci-seal' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.ci-hero .kicker' }
  },
  'Cinema CEFI': {
    screen: { panel: '.cinema-screen .screen', page: '.cn-screen .screen' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.cn-bar .kicker' },
    'left curtain': { panel: '.curtain:first-child', page: '.cn-curtain:first-child' },
    'right curtain': { panel: '.curtain + .curtain', page: '.cn-curtain + .cn-curtain' }
  },
  Turnero: {
    // Below 1280px the page's photo travels in its box, from 1280px the picture itself: the one that carries the name is the shared one.
    photo: { panel: '#turnero .work-photo img', page: '.tn-photo, .tn-photo img' },
    card: { panel: '.work-copy', page: '.tn-card' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.eyebrow', page: '.tn-card .kicker' }
  },
  'Tareas Hogar': {
    phone: { panel: '.hero-phone .droid', page: '.th-phone .droid' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.th-copy .kicker' }
  },
  'Menú': {
    phone: { panel: '.hero-phone .droid', page: '.mn-phone .droid' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.kicker', page: '.mn-copy .kicker' }
  },
  'Mate, Tinta y Disparate': {
    window: { panel: '.mtd-desk', page: '.md-window .browser' },
    title: { panel: 'h2', page: 'h1' },
    label: { panel: '.eyebrow', page: '.md-copy .kicker' }
  }
};

export function flowSteps(h: Helpers): StepDefinition[] {
  const { query, words, fail, activate } = h;
  const subjectOf = (name: string) => SUBJECTS.find((page) => page.name === name) ?? fail(`"${name}" is no project page`);
  const refOfProject = (name: string): Ref => ({ id: subjectOf(name).id, name: `${name} project page` });
  const refOfPage = (page: string): Ref => {
    if (page === 'portfolio') return PORTFOLIO;
    const project = /^(.+) project page$/.exec(page)?.[1];
    return project ? refOfProject(project) : fail(`"${page}" is no page of the site`);
  };
  // A sentence about a page is written once: it names the portfolio, a project page, or a placeholder for either.
  // The literal `portfolio` is left to the steps that already say it when `literal` is false.
  const forPage = (build: (page: string) => string, run: (w: World, ref: Ref, ...rest: string[]) => void, literal = true): StepDefinition[] => [
    { pattern: new RegExp(`^${build(literal ? '(<page>|portfolio)' : '(<page>)')}$`), run: (w, page, ...rest) => run(w, refOfPage(page), ...rest) },
    { pattern: new RegExp(`^${build('(<project>) project page')}$`), run: (w, project, ...rest) => run(w, refOfProject(project), ...rest) }
  ];

  const openId = (w: World) => placeOf(w.dom.window.location.href).id;
  const open = (w: World, ref: Ref) => {
    if (openId(w) !== ref.id) fail(`The ${ref.name} is not open`);
  };
  const addressOf = (ref: Ref) => (ref.id ? pageAddress(ref.id) : SITE_ADDRESS);
  const languageOf = (name: string): Language => LANGUAGES[name] ?? fail(`Unknown language "${name}"`);

  // ---------- Reaching a page ----------

  // Opens a page with no page before it: the open document runs its module as a tab does, unless scripts are off and no module runs at all.
  const visit = (w: World, ref: Ref, kind: Navigation['kind']) => {
    if (w.scriptsOff) {
      w.nav = { kind, address: w.entrance(addressOf(ref)), from: null, transition: false };
      return;
    }
    if (ref.id) w.openPage(ref.id, undefined, kind);
    else w.open(undefined, kind);
  };
  const panelLink = (w: World, project: string) => {
    const page = subjectOf(project);
    return query(w, `#${page.panel} a[href="${page.id}/"]`);
  };
  // A visitor clicks a panel they see: that panel is in view when its link is activated.
  const activatePanelLink = (w: World, project: string) => {
    w.scrollTo(subjectOf(project).panel);
    activate(w, panelLink(w, project));
  };
  const arriveBy = (w: World, ref: Ref, how: string) => {
    const kinds: Record<string, Navigation['kind']> = { 'a direct visit': 'direct', 'a reload': 'reload', 'a new tab': 'new tab' };
    if (kinds[how]) return visit(w, ref, kinds[how]);
    const panelOf = /^the (.+) panel's detail link$/.exec(how)?.[1];
    const backOf = /^the back link of the (.+) project page$/.exec(how)?.[1];
    if (panelOf) {
      if (ref.id !== subjectOf(panelOf).id) fail(`The ${panelOf} panel does not lead to the ${ref.name}`);
      if (w.kind !== 'portfolio') w.open();
      return activatePanelLink(w, panelOf);
    }
    if (backOf) {
      if (ref.id !== null) fail(`The back link of the ${backOf} project page does not lead to the ${ref.name}`);
      if (openId(w) !== subjectOf(backOf).id) w.openPage(subjectOf(backOf).id);
      return activate(w, query(w, '.topbar a'));
    }
    return fail(`Unknown arrival "${how}"`);
  };

  // ---------- The built page a visitor first meets ----------

  const arrivals = new WeakMap<Navigation, BuiltPage>();
  const projectIdOf = (address: string) => placeOf(address).id;
  const PROJECT_IDS = SUBJECTS.map((page) => page.id);
  const arrival = (w: World, ref?: Ref) => {
    const nav = w.nav ?? fail('No page has been visited');
    let page = arrivals.get(nav);
    if (!page) {
      page = openBuilt(w, { id: projectIdOf(nav.address), address: nav.address, from: nav.from, transition: nav.transition, restored: nav.restored });
      arrivals.set(nav, page);
    }
    if (ref && projectIdOf(nav.address) !== ref.id) fail(`The page arrived at is not the ${ref.name}`);
    return page;
  };
  // What a document of the built site is laid out with: the stylesheets it links and the ones it holds.
  const cssOf = (document: Document, id: string | null) => {
    const folder = dirname(builtFile(id, 'es'));
    const linked = Array.from(document.querySelectorAll('link[rel="stylesheet"][href]'))
      .map((link) => normalize(join(folder, (link.getAttribute('href') ?? '').replace(/\?.*$/, ''))));
    return [...linked.map((file) => readFileSync(file, 'utf8')), ...Array.from(document.querySelectorAll('style')).map((style) => style.textContent ?? '')].join('\n');
  };
  const viewOfBuilt = (page: BuiltPage, id: string | null): View => ({ document: page.document, sheet: createStylesheet(cssOf(page.document, id)) });

  // ---------- The language of a page ----------

  const clean = (value: string) => words(value.replaceAll('`', ''));
  // The texts of a page's data as the page shows them: a project page's name lines carry no number.
  const pairsOf = (ref: Ref) => (ref.id ? (pageStrings(projectPage(ref.id)) as Record<Language, string>[])
    .map((pair) => ({ es: withoutNumber(pair.es), en: withoutNumber(pair.en) })) : panelStrings()) as Record<Language, string>[];
  const headOf = (ref: Ref, language: Language) => (ref.id
    ? { title: projectPage(ref.id).documentTitle[language], description: projectPage(ref.id).description[language] }
    : { title: UI.title[language], description: UI.description[language] });
  const visibleText = (w: World, view: View) => {
    const found: string[] = [];
    const walker = view.document.createTreeWalker(view.document.body, 4);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      if (node.parentElement?.closest('script, style')) continue;
      if (shownText(view.sheet, node, w.media) && words(node.textContent ?? '')) found.push(words(node.textContent ?? ''));
    }
    // Link addresses are names, not copy: nas-fan-controller is not an untranslated "controller".
    return PUBLIC_LINKS.reduce((rest, url) => rest.replaceAll(url.replace('https://', ''), ''), found.join(' '));
  };
  // What keeps a page from being in a language: its lang, its tab title, its description or a visible text of the other language.
  const languageProblems = (w: World, view: View, ref: Ref, language: Language) => {
    const problems: string[] = [];
    if (view.document.documentElement.lang !== language) problems.push(`its lang is "${view.document.documentElement.lang}"`);
    const head = headOf(ref, language);
    if (view.document.title !== head.title) problems.push(`its tab title is "${view.document.title}"`);
    const description = view.document.querySelector('meta[name="description"]')?.getAttribute('content');
    if (description !== head.description) problems.push(`its description is "${description}"`);
    const other: Language = language === 'es' ? 'en' : 'es';
    const pairs = pairsOf(ref).map((pair) => ({ es: clean(pair.es), en: clean(pair.en) }));
    const visible = view.sheet.still(() => visibleText(w, view));
    const left = pairs.find((pair) => pair.es !== pair.en && pair[other].length >= 8 && visible.includes(pair[other]) && !pairs.some((item) => item[language].includes(pair[other])));
    if (left) problems.push(`it shows "${left[other]}"`);
    return problems;
  };
  const firstFrames = new WeakMap<World, Language>();

  // Everything the page holds, as a reader gets it: its text and its descriptions, whatever is hidden from the picture.
  const readable = (view: View) => [view.document.title, words(view.document.body.textContent ?? ''), ...Array.from(view.document.querySelectorAll('[content], [alt], [aria-label], [title]'))
    .flatMap((node) => ['content', 'alt', 'aria-label', 'title'].map((name) => node.getAttribute(name) ?? ''))].join('\n');
  // The portfolio's strings include the ones a running page never shows (a label of the viewer): what the page holds is what it shows once running.
  const shownByRunning = (language: Language) => {
    const running = createWorld();
    running.storage.set(STORAGE_KEYS.language, language);
    running.open();
    return readable({ document: running.document, sheet: running.sheet });
  };
  const showsAll = (view: View, ref: Ref, language: Language) => {
    const read = readable(view);
    const running = ref.id ? '' : shownByRunning(language);
    // Curso Inicial fills the gaps of its texts with the group it arrives at, and says of a name that does not exist only when one is typed (R53).
    const course = ref.id === 'curso-inicial' ? cursoTexts(language) : undefined;
    for (const pair of pairsOf(ref).filter((item) => ref.id || running.includes(clean(item[language])))) {
      const own = course ? course.filled(pair[language]) : pair[language];
      if (own === null) continue;
      const wanted = clean(own);
      // Tareas Hogar's ten texts of a later moment are no part of the page as it arrives (R50), nor are Pyzza!'s six (R55); the
      // data holds the one of several pizzas with a mark where the number goes.
      const later = (ref.id === 'tareas-hogar' && TAREAS_LATER_TEXTS[language].includes(wanted))
        || (ref.id === 'pyzza' && PYZZA_LATER_TEXTS[language].includes(wanted.replace('{n}', '7')));
      // The Turnero's page arrives without twelve of its texts, and with the others' gaps filled with the values of the arrival (S44).
      const held = ref.id === 'turnero' ? turneroArriving(wanted, language) ?? [] : later ? [] : [wanted];
      for (const value of held) if (value.length >= 8 && !read.includes(value)) fail(`The page does not hold "${value}"`);
    }
  };

  // ---------- Transition names, read from the stylesheets ----------

  const nameOf = (view: View, node: Element, w: World) => {
    const value = view.sheet.value(node, 'view-transition-name', w.media)?.trim();
    return value && value !== 'none' ? value : undefined;
  };
  const named = (view: View, w: World) => Array.from(view.document.querySelectorAll('*')).filter((node) => nameOf(view, node, w));
  const currentView = (w: World): View => ({ document: w.document, sheet: w.sheet });
  const leavingView = (w: World, kind: 'portfolio' | 'page'): View => {
    if (!w.leaving || w.leaving.kind !== kind) fail(`No ${kind === 'page' ? 'project page' : 'portfolio'} was left by the last navigation`);
    return { document: w.leaving!.document, sheet: w.leaving!.sheet };
  };
  // The portfolio at rest: the open one, or the one the tab left.
  const portfolioAtRest = (w: World): View => (w.kind === 'portfolio' ? currentView(w) : leavingView(w, 'portfolio'));
  // The portfolio while a transition runs: the one that leaves for a page, or the built one that a page's way back arrives at.
  const portfolioRunning = (w: World): View => {
    if (w.kind === 'portfolio') {
      const page = arrival(w, PORTFOLIO);
      if (!page.running) fail('No transition is running into the portfolio');
      return viewOfBuilt(page, null);
    }
    if (!w.nav?.transition) fail('No transition runs out of the portfolio');
    return leavingView(w, 'portfolio');
  };
  const pageView = (w: World, id: string): View => {
    if (openId(w) === id) return currentView(w);
    if (w.leaving?.kind === 'page' && placeOf(w.leaving.address).id === id) return leavingView(w, 'page');
    return fail(`The ${id} project page is neither open nor the one just left`);
  };
  const sharedOf = (project: string) => SHARED[project] ?? fail(`The ${project} pages share no element`);
  const find = (view: View, selector: string, what: string) => {
    const found = Array.from(view.document.querySelectorAll(selector));
    return found.length === 1 ? found[0] : fail(`${what} matches ${found.length} elements`);
  };
  // A shared element that one of two nodes may draw is the one that carries the name; two that carry one are two elements.
  const findShared = (view: View, selector: string, what: string, w: World) => {
    const found = Array.from(view.document.querySelectorAll(selector));
    const carrying = found.filter((node) => nameOf(view, node, w));
    return carrying.length === 1 ? carrying[0] : find(view, selector, what);
  };

  // ---------- The pseudo-elements of the transition, as the stylesheet gives them ----------

  const transitionRules = (w: World, source: string) => parseStylesheet(source).filter((rule) => rule.conditions.every((condition) => mediaMatches(condition, w.media)));
  // The value the cascade gives a pseudo-element of the transition: important first, then the last rule that names it.
  const pseudoValue = (w: World, source: string, selector: string, property: string) => {
    let best: { value: string; weight: number[] } | undefined;
    for (const rule of transitionRules(w, source)) {
      const declaration = rule.declarations.get(property);
      if (!declaration || !rule.selectors.includes(selector)) continue;
      const weight = [declaration.important ? 1 : 0, rule.order];
      if (!best || weight[0] > best.weight[0] || (weight[0] === best.weight[0] && weight[1] > best.weight[1])) best = { value: declaration.value, weight };
    }
    return best?.value;
  };
  const seconds = (value: string | undefined) => (value === undefined ? NaN : value.endsWith('ms') ? parseFloat(value) / 1000 : parseFloat(value));
  const takesPart = (source: string) => /@view-transition\s*\{[^}]*navigation:\s*auto/.test(source);
  const nothingAnimates = (w: World, source: string) => {
    if (!w.media.reducedMotion) fail('Reduced motion is off');
    for (const part of ['group', 'old', 'new']) {
      const selector = `::view-transition-${part}(*)`;
      if (pseudoValue(w, source, selector, 'animation-name') !== 'none') fail(`${selector} still animates with reduced motion`);
    }
  };

  // ---------- The bdd-pipeline case with no script ----------

  const stillCase = (w: World, view: View, ref: Ref) => {
    const scope = (ref.id ? view.document.querySelector('main figure.case-frame') : view.document.querySelector('#bdd-pipeline')) ?? fail(`The ${ref.name} shows no case`);
    const rows = Array.from(scope.querySelectorAll('[data-row]'));
    if (!rows.length) fail('The case has no rows');
    const loop = panel('bdd-pipeline').loop;
    const finished = caseFrames(caseRows(loop), loop.case).at(-1).states as Record<string, string>;
    for (const row of rows) if (finished[(row as HTMLElement).dataset.row!] !== (row as HTMLElement).dataset.state) fail(`The case row ${(row as HTMLElement).dataset.row} is not finished`);
    for (const node of [scope, ...Array.from(scope.querySelectorAll('*'))]) if (animates(view.sheet, node, w.media)) fail(`The case moves (${node.className || node.tagName})`);
  };

  // ---------- The ways back ----------

  const goBack = (w: World, way: string) => {
    if (way === "the browser's back button") return w.go(-1);
    const usage = /^the usage row "(.+)" of the bdd-pipeline project page$/.exec(way)?.[1];
    if (usage) {
      if (openId(w) !== 'bdd-pipeline') fail('The bdd-pipeline project page is not open');
      const link = Array.from(w.document.querySelectorAll('main .bd-runs > li a')).find((item) => words(item.querySelector('.name')?.textContent ?? '') === usage);
      return activate(w, link ?? fail(`No usage row is named "${usage}"`));
    }
    const project = /^the (?:back link|contact's way back button) of the (.+) project page$/.exec(way)?.[1] ?? fail(`Unknown way back "${way}"`);
    if (openId(w) !== subjectOf(project).id) fail(`The ${project} project page is not open`);
    if (way.startsWith('the back link')) return activate(w, query(w, '.topbar a'));
    const buttons = Array.from(w.document.querySelectorAll('#contacto .actions a')).filter((link) => (link.getAttribute('href') ?? '').startsWith('../#'));
    if (buttons.length !== 1) fail(`The contact has ${buttons.length} ways back`);
    return activate(w, buttons[0]);
  };

  const moduleOf = (ref: Ref) => (ref.id ? `pages/${ref.id}.mjs` : 'main.mjs');
  const loaded = (page: BuiltPage, ref: Ref) => page.loads.filter((entry) => entry.replace(/\?.*$/, '').endsWith(`/${moduleOf(ref)}`));

  const steps: StepDefinition[] = [
    // ---------- Opening ----------
    { pattern: /^English was stored by an earlier visit$/, run: (w) => { w.storage.set(STORAGE_KEYS.language, 'en'); } },
    { pattern: /^I open reimon\.dev(\/\S*|<address>)$/, run: (w, address) => {
      w.open(new URL(address, SITE_ADDRESS).href);
      // An address names a panel of the page it opens, or none.
      const { hash } = new URL(w.dom.window.location.href);
      if (hash && !w.document.getElementById(hash.slice(1))) fail(`The page has no panel "${hash}"`);
    } },
    { pattern: /^the address is reimon\.dev(\/\S*|<address>|<opened>)$/, run: (w, address) => {
      if (w.dom.window.location.href !== new URL(address, SITE_ADDRESS).href) fail(`The address is ${w.dom.window.location.href}`);
    } },
    { pattern: /^(English|Spanish|<picked>) was picked on an earlier visit$/, run: (w, language) => { w.storage.set(STORAGE_KEYS.language, languageOf(language)); } },
    { pattern: /^scripts are off$/, run: (w) => { w.scriptsOff = true; } },
    { pattern: /^the browser has no cross-document view transitions$/, run: (w) => { w.supportsTransitions = false; } },
    ...forPage((page) => `I open the ${page} with no stored language`, (w, ref) => { w.storage.delete(STORAGE_KEYS.language); visit(w, ref, 'direct'); }, false),
    ...forPage((page) => `I open the ${page} keeping what is stored`, (w, ref) => visit(w, ref, 'direct'), false),
    { pattern: /^I open the (<project>) project page in (<language>)$/, run: (w, project, language) => {
      w.storage.set(STORAGE_KEYS.language, languageOf(language));
      visit(w, refOfProject(project), 'direct');
    } },
    { pattern: /^I activate the (<project>) panel's detail link$/, run: (w, project) => {
      if (w.kind !== 'portfolio') fail('The portfolio is not open');
      activatePanelLink(w, project);
    } },
    ...forPage((page) => `I arrive at the ${page} by (<arrival>)`, (w, ref, how) => arriveBy(w, ref, how)),
    { pattern: /^I go back to the portfolio by (<way>|the browser's back button)$/, run: (w, way) => goBack(w, way) },
    { pattern: /^I go back to the portfolio by the back link of the (<project>) project page$/, run: (w, project) => goBack(w, `the back link of the ${project} project page`) },
    { pattern: /^I go forward by the browser's forward button$/, run: (w) => w.go(1) },
    { pattern: /^the (<project>) project page is open in the same tab$/, run: (w, project) => {
      const page = subjectOf(project);
      if (openId(w) !== page.id) fail(`This tab is at ${w.dom.window.location.href}`);
    } },

    // ---------- The page the project's sentence says it is ----------
    { pattern: /^the (<project>) project page is laid out in (<layout>)$/, run: (w, project, layout) => {
      const page = subjectOf(project);
      if (openId(w) !== page.id) fail(`The ${project} project page is not open`);
      if (layout !== 'its own layout, with no row of figures and no section numbers') fail(`Unknown layout "${layout}"`);
      const names = Array.from(w.document.querySelectorAll('main .tag'));
      // A page whose data has no sections has parts of its own, with no name lines (Tareas Hogar).
      if (w.document.querySelector('main .figures') || (projectPage(page.id)?.sections && !names.length) || names.some((node) => /^\d+\s*·/.test(words(node.textContent ?? '')))) fail('The page has a row of figures or numbered sections');
    } },

    // ---------- The shared elements ----------
    ...forPage((page) => `the ${page} takes part in cross-document view transitions between pages of the site`, (w, ref) => {
      open(w, ref);
      if (!takesPart(w.cssSource)) fail(`The ${ref.name} does not opt into view transitions with navigation: auto`);
    }),
    { pattern: /^the (<element>) of the (<project>) panel and the (<element>) of the (<project>) project page carry the same transition name$/, run: (w, panelElement, panelProject, pageElement, pageProject) => {
      if (panelProject !== pageProject || panelElement !== pageElement) fail('The sentence compares two different elements');
      const elements = sharedOf(panelProject);
      const element = elements[panelElement] ?? fail(`The ${panelProject} pages share no ${panelElement}`);
      const [portfolio, page] = [portfolioRunning(w), pageView(w, subjectOf(panelProject).id)];
      const panelNode = Array.from((portfolio.document.getElementById(subjectOf(panelProject).panel) ?? fail('The panel is missing')).querySelectorAll(element.panel))[0] ?? fail(`The panel has no ${panelElement}`);
      const pageNode = findShared(page, element.page, `The ${panelElement} of the page`, w);
      const [onPanel, onPage] = [nameOf(portfolio, panelNode, w), nameOf(page, pageNode, w)];
      if (!onPanel || onPanel !== onPage) fail(`The ${panelElement} carries "${onPanel}" on the panel and "${onPage}" on the page`);
    } },
    { pattern: /^the elements of the (<project>) project page that carry a transition name are, and are only, "(<elements>)"$/, run: (w, project, list) => {
      const elements = sharedOf(project);
      const wanted = list.split(', ');
      if (JSON.stringify(wanted) !== JSON.stringify(Object.keys(elements))) fail(`The page shares ${JSON.stringify(Object.keys(elements))}, not ${JSON.stringify(wanted)}`);
      const page = pageView(w, subjectOf(project).id);
      const nodes = wanted.map((name) => findShared(page, elements[name].page, `The ${name}`, w));
      const carrying = named(page, w);
      if (carrying.length !== nodes.length || carrying.some((node) => !nodes.includes(node))) fail(`${carrying.length} elements carry a name: ${carrying.map((node) => node.className || node.tagName)}`);
      const names = nodes.map((node) => nameOf(page, node, w));
      if (new Set(names).size !== names.length) fail(`Two elements share a name: ${names}`);
    } },
    { pattern: /^no element of the portfolio carries a transition name$/, run: (w) => {
      const view = portfolioAtRest(w);
      if (named(view, w).length) fail(`${named(view, w).length} elements of the portfolio carry a name: ${named(view, w).map((node) => node.className || node.tagName)}`);
    } },
    { pattern: /^no element of the portfolio carries a transition name while the transition runs$/, run: (w) => {
      const view = portfolioRunning(w);
      const carrying = named(view, w);
      if (carrying.length) fail(`${carrying.length} elements of the portfolio carry a name: ${carrying.map((node) => node.className || node.tagName)}`);
    } },
    { pattern: /^once the transition is over no element of the portfolio carries a transition name$/, run: (w) => {
      const page = arrival(w, PORTFOLIO);
      page.finish();
      const view = viewOfBuilt(page, null);
      if (named(view, w).length) fail(`${named(view, w).length} elements of the portfolio carry a name`);
    } },
    { pattern: /^the (<project>) panel carries the same transition names as the (<project>) project page while the transition runs$/, run: (w, panelProject, pageProject) => {
      if (panelProject !== pageProject) fail('The sentence compares two different projects');
      const [portfolio, page] = [portfolioRunning(w), pageView(w, subjectOf(panelProject).id)];
      const panelId = subjectOf(panelProject).panel;
      const carrying = named(portfolio, w);
      const elements = sharedOf(panelProject);
      const panelNode = portfolio.document.getElementById(panelId) ?? fail(`The portfolio has no #${panelId}`);
      for (const [name, element] of Object.entries(elements)) {
        const node = panelNode.querySelector(element.panel) ?? fail(`The panel has no ${name}`);
        const pageNode = findShared(page, element.page, `The ${name} of the page`, w);
        if (!nameOf(portfolio, node, w) || nameOf(portfolio, node, w) !== nameOf(page, pageNode, w)) fail(`The ${name} carries "${nameOf(portfolio, node, w)}" on the panel and "${nameOf(page, pageNode, w)}" on the page`);
      }
      if (carrying.length !== Object.keys(elements).length) fail(`${carrying.length} elements of the portfolio carry a name`);
    } },
    { pattern: /^no panel of the portfolio other than the (<project>) panel carries a transition name$/, run: (w, project) => {
      const portfolio = portfolioRunning(w);
      const mine = portfolio.document.getElementById(subjectOf(project).panel) ?? fail('The panel is missing');
      const strays = named(portfolio, w).filter((node) => !mine.contains(node));
      if (strays.length) fail(`${strays.length} elements outside the panel carry a name`);
    } },
    // The pieces of the pages that cross with the fade: none of them, nor anything inside, carries a name (R59).
    { pattern: /^no (leaf of traces|figure|section|summary of the run|rail|election row|margin note of the election|field|button of the division|classroom|grid|four bits|app's window|letter board|ticket|film strip|billboard|projector's beam|pitch|header button|row of the chore|phone of a section|band|month window|shopping list|merge|queue|room|printer|settings|line of what to do|rope|hung flyer|hung card|sheet|piece on the clothesline|moment after the first|pizza|cut pizza|bill|menu|window|<piece>) of the (bdd-pipeline|Germinator|Centro de Estudiantes|Curso Inicial|Cinema CEFI|Turnero|Tareas Hogar|Menú|Mate, Tinta y Disparate|Pyzza!|<project>) project page carries a transition name$/, run: (w, piece, project) => {
      if (piece === '<piece>' || project === '<project>') return;
      const page = pageView(w, subjectOf(project).id);
      const pieces: Record<string, Record<string, string>> = {
        'bdd-pipeline': { 'summary of the run': 'main .bd-checks', rail: 'main .bd-rail', section: 'main .bd-rail > .part' },
        Germinator: { 'leaf of traces': 'main .gm-leaf', figure: 'main .gm-taps > li', section: 'main .gm-bus > section' },
        'Centro de Estudiantes': { section: 'main section.part', 'election row': 'main .cs-count > li', 'margin note of the election': 'main .cs-tally' },
        'Curso Inicial': { pitch: 'main .ci-copy .pitch', field: 'main .ci-ask input', 'button of the division': 'main .ci-ask button', classroom: '#aula', grid: '#grilla', 'four bits': '#codigo', "app's window": '#original .browser' },
        'Cinema CEFI': { 'letter board': 'main .cn-marquee', ticket: 'main .cn-programme > .part > .tag, main .cn-tickets > li', 'film strip': 'main .cn-strip', billboard: 'main .cn-billboard', "projector's beam": 'main .cn-beam' },
        Turnero: { queue: '#totem button', ticket: 'main [data-part="ticket"]', room: '#sala', printer: '#impresora', settings: '#configuracion', pitch: 'main .tn-card .pitch', 'line of what to do': 'main .tn-card .tn-ask' },
        'Tareas Hogar': { pitch: 'main .th-copy .pitch', 'header button': 'main .th-start a', 'row of the chore': '#tarea .th-chore', section: 'main > section:not(.th-hero)', 'phone of a section': '#pantallas figure' },
        // The band is drawn by the hero's ::before: the hero holds the shared elements, so only itself and that layer are read.
        'Menú': { pitch: 'main .mn-copy .pitch', figure: 'main .mn-facts li', 'header button': 'main .mn-copy .actions a, main .mn-copy .actions button', band: 'main .mn-hero', section: 'main .part', 'month window': 'main .mn-window', 'phone of a section': 'main .mn-tilt, main .mn-day', 'shopping list': 'main .mn-list', merge: 'main .mn-merge' },
        'Pyzza!': { pitch: 'main .pz-copy .pitch', 'header button': 'main .pz-copy .actions a', pizza: 'main .pz-served', 'cut pizza': 'main .pz-cut', bill: 'main .pz-slip', menu: 'main .pz-menu', window: 'main .pz-made figure, main .pz-made .browser' },
        'Mate, Tinta y Disparate': { pitch: 'main .md-copy .pitch', 'header button': 'main .md-copy .actions a', rope: 'main .md-rope', 'hung flyer': 'main .md-flyer', 'hung card': 'main .md-card', sheet: 'main .md-sheet', 'piece on the clothesline': 'main .md-line li', 'moment after the first': 'main .md-moment' }
      };
      const selector = pieces[project][piece] ?? fail(`The ${project} page has no piece "${piece}"`);
      const found = Array.from(page.document.querySelectorAll(selector));
      if (!found.length) fail(`The page has no ${piece}`);
      if (piece === 'band') {
        for (const node of found) if (nameOf(page, node, w) || page.sheet.value(node, 'view-transition-name', w.media, { pseudo: true })) fail(`The ${piece} carry a name`);
        return;
      }
      for (const node of named(page, w)) if (found.some((item) => item.contains(node))) fail(`The ${piece} carries a name (${node.className || node.tagName})`);
    } },

    // ---------- The role chain on arrival (R61, R59) ----------
    // As the page first paints it: the finished case, still, while the transition runs and the module has not loaded to play it.
    { pattern: /^the role chain of the (<project>) project page stays as the page first paints it while the transition runs$/, run: (w, project) => {
      const ref = refOfProject(project);
      const page = arrival(w, ref);
      if (!page.running) fail('No transition runs');
      if (page.loads.length) fail(`The page asked for ${page.loads} while the transition ran: its chain may already be playing`);
      stillCase(w, viewOfBuilt(page, ref.id), ref);
    } },
    // Once the module is there the chain plays when about a third of it is on screen.
    { pattern: /^once the transition is over the (<project>) project page's case plays while about a third of it is on screen$/, run: (w, project) => {
      const ref = refOfProject(project);
      arrival(w, ref).finish();
      open(w, ref);
      const loop = query(w, 'main .loop');
      const loop0 = panel('bdd-pipeline').loop;
      const finished = caseFrames(caseRows(loop0), loop0.case).at(-1).states as Record<string, string>;
      const rows = () => Array.from(loop.querySelectorAll('[data-row]')) as HTMLElement[];
      const isFinished = () => rows().every((row) => finished[row.dataset.row!] === row.dataset.state);
      if (!isFinished()) fail('The chain is not shown finished before it is on screen');
      w.showShareOn((target) => target.contains(loop) || loop.contains(target), 0.5);
      if (isFinished() || !w.timers.queue.length) fail('The chain does not play with enough of it on screen');
    } },

    // ---------- Duration and motion ----------
    ...forPage((page) => `on the ${page} the shared elements travel in (<shared>) seconds and the rest crosses in (<rest>) seconds`, (w, ref, shared, rest) => {
      open(w, ref);
      const travel = seconds(pseudoValue(w, w.cssSource, '::view-transition-group(*)', 'animation-duration'));
      if (Number(shared) !== TRANSITION_SECONDS.shared || Number(rest) !== TRANSITION_SECONDS.rest) fail(`The spec has the shared elements travel in ${TRANSITION_SECONDS.shared} s and the rest cross in ${TRANSITION_SECONDS.rest} s`);
      if (travel !== Number(shared)) fail(`The shared elements travel in ${travel} s, not ${shared} s`);
      for (const part of ['old', 'new']) {
        const crossing = seconds(pseudoValue(w, w.cssSource, `::view-transition-${part}(root)`, 'animation-duration'));
        if (crossing !== Number(rest)) fail(`The rest crosses in ${crossing} s (${part}), not ${rest} s`);
      }
    }),
    { pattern: /^nothing animates in the transition to the (<project>) project page$/, run: (w, project) => {
      open(w, refOfProject(project));
      nothingAnimates(w, w.cssSource);
    } },
    { pattern: /^nothing animates in the transition to the portfolio$/, run: (w) => {
      open(w, PORTFOLIO);
      nothingAnimates(w, w.cssSource);
    } },
    { pattern: /^no view transition runs$/, run: (w) => {
      const nav = w.nav ?? fail('No page has been visited');
      const page = arrival(w);
      if (nav.transition || page.transitioned || page.running) fail('A view transition runs');
      if (w.leaving && w.leaving.document.querySelector('.flowing')) fail('The page left still marks a panel as flowing');
    } },
    { pattern: /^the (<project>) project page is in place, whole and usable$/, run: (w, project) => {
      const ref = refOfProject(project);
      open(w, ref);
      const view = currentView(w);
      const language: Language = w.document.documentElement.lang === 'en' ? 'en' : 'es';
      showsAll(view, ref, language);
      const [back, toggle] = [w.document.querySelector('.topbar a'), w.document.querySelector('[data-role="language-toggle"]')];
      if (!back || !toggle || !shownElement(w.sheet, back, w.media) || !shownElement(w.sheet, toggle, w.media)) fail('The page lacks its way back or its language toggle');
    } },

    // ---------- When the module loads ----------
    ...forPage((page) => `the module of the ${page} loads at once`, (w, ref) => {
      const page = arrival(w, ref);
      if (page.running || loaded(page, ref).length !== 1) fail(`The module has loaded ${loaded(page, ref).length} times at once, with the transition ${page.running ? 'running' : 'over or none'}`);
    }),
    ...forPage((page) => `the module of the ${page} has not loaded while the transition runs`, (w, ref) => {
      const page = arrival(w, ref);
      if (!page.running) fail('No transition runs');
      if (page.loads.length) fail(`The page asked for ${page.loads} while the transition ran`);
    }),
    ...forPage((page) => `the module of the ${page} loads once the transition is over`, (w, ref) => {
      const page = arrival(w, ref);
      page.finish();
      if (loaded(page, ref).length !== 1) fail(`The module loaded ${loaded(page, ref).length} times once the transition was over`);
    }),
    // ---------- The first frame ----------
    { pattern: /^dist\/(<file>) holds the content of its page before any script runs$/, run: (w, file) => {
      const { language, id } = placeOf(SITE_ADDRESS + file.replace(/index\.html$/, ''));
      if (!language) return fail(`dist/${file} is a page of no language`);
      const ref: Ref = id === null ? PORTFOLIO : refOfProject(SUBJECTS.find((page) => page.id === id)!.name);
      const scripts = w.scriptsOff;
      w.scriptsOff = true;
      try {
        const page = openBuilt(w, { id, address: SITE_ADDRESS + file.replace(/index\.html$/, ''), from: null, transition: false });
        showsAll(viewOfBuilt(page, id), ref, language);
      } finally { w.scriptsOff = scripts; }
    } },
    ...forPage((page) => `the first frame of the ${page} is in (English|Spanish), with its lang, tab title and description in (English|Spanish)`, (w, ref, language, again) => {
      if (language !== again) fail('The sentence names two languages');
      const code = languageOf(language);
      const nav = w.nav ?? fail('No page has been visited');
      const said = placeOf(nav.address).language;
      if (code !== said) fail(`The address ${nav.address} does not say ${language}`);
      // A visit that named no language was sent by the choice picked before; a link keeps the language of the page it is on.
      const expected = nav.from ? placeOf(nav.from).language : arrivalLanguage(w.storage.get(STORAGE_KEYS.language), { refused: w.storageRefused, scripts: !w.scriptsOff });
      if (!['back', 'forward'].includes(nav.kind) && code !== expected) fail(`The page should be in ${expected}, not in ${language}`);
      const problems = languageProblems(w, viewOfBuilt(arrival(w, ref), ref.id), ref, code);
      if (problems.length) fail(`The first frame of the ${ref.name} is not in ${language}: ${problems.join('; ')}`);
      firstFrames.set(w, code);
    }),
    ...forPage((page) => `the language of the ${page} never changes in view`, (w, ref) => {
      const first = firstFrames.get(w) ?? fail('No first frame was read');
      open(w, ref);
      const problems = languageProblems(w, currentView(w), ref, first);
      if (problems.length) fail(`The ${ref.name} is not in the language of its first frame (${first}): ${problems.join('; ')}`);
    }),
    ...forPage((page) => `the ${page} is in Spanish`, (w, ref) => {
      const problems = languageProblems(w, viewOfBuilt(arrival(w, ref), ref.id), ref, 'es');
      if (problems.length) fail(`The ${ref.name} is not in Spanish: ${problems.join('; ')}`);
    }),
    ...forPage((page) => `the ${page} shows all its content`, (w, ref) => showsAll(viewOfBuilt(arrival(w, ref), ref.id), ref, 'es')),
    ...forPage((page) => `the language toggle of the ${page} is a link to its English address`, (w, ref) => {
      const view = viewOfBuilt(arrival(w, ref), ref.id);
      const shown = Array.from(view.document.querySelectorAll<HTMLAnchorElement>('a[data-role="language-toggle"]')).filter((node) => shownElement(view.sheet, node, w.media));
      if (shown.length !== 1) fail(`The ${ref.name} shows ${shown.length} language toggles`);
      const { language, id } = placeOf(shown[0].href);
      if (language !== 'en' || id !== ref.id) fail(`The toggle leads to ${shown[0].href}`);
    }),
    ...forPage((page) => `the bdd-pipeline case of the ${page} stands still`, (w, ref) => stillCase(w, viewOfBuilt(arrival(w, ref), ref.id), ref))
  ];
  return steps;
}
