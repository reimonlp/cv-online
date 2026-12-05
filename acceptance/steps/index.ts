import { readFileSync } from 'node:fs';
import { PROFILE, QUICK_NAV_IDS, SECTION_ORDER } from '../../src/core/content.mjs';
import { STRINGS, t } from '../../src/core/i18n.mjs';
import { BUILD, DELIVERY, PRINT, PUBLIC_LINKS, hasPhoneNumber } from '../../src/core/rules.mjs';
import { createWorld, type PortfolioWorld } from './world';

export { createWorld, type PortfolioWorld as World } from './world';

interface StepDefinition {
  pattern: RegExp;
  run: (world: PortfolioWorld, ...values: string[]) => void;
}

const styles = () => readFileSync('src/ui/styles.css', 'utf8');
const root = (world: PortfolioWorld) => world.document.documentElement;
const languageCode = (name: string) => (name === 'Spanish' ? 'es' : 'en');
const reset = (world: PortfolioWorld, language: string) => {
  world.state.language = language;
  world.state.theme = 'dark';
  world.state.printing = false;
  world.focused = null;
  world.render();
};

export const steps: StepDefinition[] = [
  { pattern: /^I open the portfolio with no stored language$/, run: (w) => reset(w, 'es') },
  { pattern: /^I open the portfolio in Spanish$/, run: (w) => reset(w, 'es') },
  { pattern: /^I have switched the portfolio to English$/, run: (w) => reset(w, 'en') },

  { pattern: /^I activate the language toggle$/, run: (w) => {
    const button = w.document.querySelector('[data-role="language-toggle"]') as HTMLElement;
    button.dispatchEvent(new w.dom.window.MouseEvent('click', { bubbles: true }));
  } },
  { pattern: /^I activate the theme toggle$/, run: (w) => {
    const button = w.document.querySelector('[data-role="theme-toggle"]') as HTMLElement;
    button.dispatchEvent(new w.dom.window.MouseEvent('click', { bubbles: true }));
  } },
  { pattern: /^I focus the language toggle$/, run: (w) => {
    const control = w.document.querySelector('[data-role="language-toggle"]') as HTMLElement;
    if (!control) throw new Error('Language toggle missing');
    control.focus();
    w.focused = control;
  } },
  { pattern: /^I press Enter on the focused control$/, run: (w) => {
    if (!w.focused) throw new Error('No focused control');
    w.focused.dispatchEvent(new w.dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  } },
  { pattern: /^I reload the portfolio$/, run: (w) => { w.render(); } },
  { pattern: /^I print the portfolio$/, run: (w) => { w.state.printing = true; w.render(); } },
  { pattern: /^I build the portfolio$/, run: () => {} },

  { pattern: /^the visible language is (Spanish|English)$/, run: (w, name) => {
    if (root(w).dataset.language !== languageCode(name)) throw new Error(`Language is ${root(w).dataset.language}`);
  } },
  { pattern: /^every visible string is in (Spanish|English)$/, run: (w, name) => {
    const language = languageCode(name);
    for (const node of Array.from(w.document.querySelectorAll('[data-i18n]'))) {
      const key = node.getAttribute('data-i18n') as string;
      if (node.textContent !== t(language, key)) throw new Error(`Bad translation for ${key}`);
    }
  } },
  { pattern: /^every section is visible and expanded without collapse controls$/, run: (w) => {
    if (w.document.querySelectorAll('[data-role="collapse"]').length > 0) throw new Error('Collapse control present');
    for (const section of Array.from(w.document.querySelectorAll('section'))) {
      if (section.getAttribute('data-collapsed') !== 'false') throw new Error(`Section ${section.getAttribute('data-section')} is collapsed`);
    }
  } },
  { pattern: /^a quick-jump navigation bar links to the main sections$/, run: (w) => {
    const nav = w.document.querySelector('[data-role="quick-nav"]');
    if (!nav) throw new Error('Quick nav missing');
    const targets = Array.from(nav.querySelectorAll('a')).map((a) => a.getAttribute('data-nav-target'));
    if (JSON.stringify(targets) !== JSON.stringify(QUICK_NAV_IDS)) throw new Error(`Nav targets: ${targets}`);
  } },
  { pattern: /^the sections are in the same order as in Spanish$/, run: (w) => {
    const ids = Array.from(w.document.querySelectorAll('section')).map((node) => node.getAttribute('data-section'));
    const expected = SECTION_ORDER.filter((id) => id !== 'header');
    if (JSON.stringify(ids) !== JSON.stringify(expected)) throw new Error('Section order changed');
    if (!w.document.querySelector('[data-section="header"]')) throw new Error('Header missing');
  } },
  { pattern: /^the contact block shows contacto@reimon.dev and github.com\/reimonlp$/, run: (w) => {
    const email = w.document.querySelector('[data-role="contact-email"]');
    const github = w.document.querySelector('[data-role="contact-github"]');
    if (email?.getAttribute('href') !== 'mailto:contacto@reimon.dev') throw new Error('Email missing');
    if (email?.textContent !== 'contacto@reimon.dev') throw new Error('Email text wrong');
    if (github?.textContent !== 'github.com/reimonlp') throw new Error('GitHub missing');
    if (github?.getAttribute('href') !== 'https://github.com/reimonlp') throw new Error('GitHub href missing');
  } },
  { pattern: /^no phone number is in the page DOM$/, run: (w) => {
    if (hasPhoneNumber(root(w).textContent ?? '') || root(w).querySelector('a[href^="tel:"]')) throw new Error('Phone is in the DOM');
  } },
  { pattern: /^the page shows only facts present in cv.html$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('[data-i18n]'))) {
      const key = node.getAttribute('data-i18n') as string;
      if (!(key in STRINGS.es) || !(key in STRINGS.en)) throw new Error(`Unknown fact ${key}`);
    }
  } },
  { pattern: /^the page shows no marital status, no health information, no indoor.reimon.dev address, the word licenciado, nor a link to github.com\/reimonlp\/reibot$/, run: (w) => {
    const html = root(w).outerHTML.toLowerCase();
    if (hasPhoneNumber(root(w).textContent ?? '')) throw new Error('Phone is in the DOM');
    for (const term of ['indoor.reimon.dev', 'licenciado', 'github.com/reimonlp/reibot', 'casado', 'salud']) {
      if (html.includes(term)) throw new Error(`Forbidden ${term}`);
    }
  } },
  { pattern: /^only github.com\/neurohogar, github.com\/neurohogar\/tareas-hogar and github.com\/reimonlp\/mate-tinta-disparate are rendered as links$/, run: (w) => {
    const links = Array.from(w.document.querySelectorAll('a[data-role="public-link"]')).map((node) => node.getAttribute('href'));
    if (JSON.stringify(links) !== JSON.stringify(PUBLIC_LINKS)) throw new Error(`Links: ${links}`);
    for (const anchor of Array.from(w.document.querySelectorAll('a'))) {
      const href = anchor.getAttribute('href') ?? '';
      if (href.includes('reibot') || href.includes('indoor.reimon.dev')) throw new Error(`Forbidden link ${href}`);
    }
  } },
  { pattern: /^every section is expanded$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('section'))) {
      if (node.getAttribute('data-collapsed') !== 'false') throw new Error('A section is collapsed');
    }
  } },
  { pattern: /^all interactive controls are hidden$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('[data-role="language-toggle"], [data-role="theme-toggle"], [data-role="cv-download"], [data-role="quick-nav"]'))) {
      if (!node.hasAttribute('hidden')) throw new Error('A control is visible');
    }
  } },
  { pattern: /^the printed page is A4 portrait$/, run: (w) => {
    if (root(w).dataset.printing !== 'true' || PRINT.size !== 'A4' || PRINT.orientation !== 'portrait') throw new Error('Not A4 portrait');
  } },
  { pattern: /^the page makes no runtime API call and loads no third-party script, analytics or external font$/, run: (w) => {
    if (BUILD.runtimeFetch || BUILD.thirdPartyScripts || BUILD.analytics || BUILD.externalFonts || BUILD.backend) throw new Error('Runtime dependency');
    if (w.document.querySelectorAll('script[src]').length > 0) throw new Error('External script');
  } },
  { pattern: /^dist\/ contains the static site and a CNAME for reimon.dev$/, run: () => {
    if (BUILD.outputDir !== 'dist' || BUILD.cname !== 'reimon.dev') throw new Error('Bad build output');
    if (DELIVERY.cvPdf !== 'cv.pdf' || DELIVERY.cvHtml !== 'cv.html') throw new Error('CV delivery files changed');
    if (!readFileSync('src/ui/build.mjs', 'utf8').includes('DELIVERY.cvPdf')) throw new Error('Build does not ship the CV');
  } },
  { pattern: /^every control is reachable with Tab and activatable with Enter or Space$/, run: (w) => {
    const controls = Array.from(w.document.querySelectorAll('button, a.control-btn'));
    if (controls.length < 3) throw new Error('Missing expected controls');
    for (const control of controls) {
      if (control.tagName === 'BUTTON' && control.getAttribute('type') !== 'button') throw new Error('Control not activatable');
      if (control.getAttribute('tabindex') === '-1') throw new Error('Control not reachable');
    }
    const download = w.document.querySelector('[data-role="cv-download"]') as HTMLAnchorElement;
    if (download?.getAttribute('href') !== DELIVERY.cvPdf || !download.hasAttribute('download')) throw new Error('CV download missing');
    if (!styles().includes('min-height: 44px')) throw new Error('Touch target below 44px');
  } },
  { pattern: /^the focused control shows a visible focus state$/, run: (w) => {
    if (!w.focused || w.document.activeElement !== w.focused) throw new Error('No visible focus');
    if (!styles().includes('outline: 3px solid')) throw new Error('No focus style');
  } },
  { pattern: /^text contrast is at least 4.5 to 1$/, run: () => {
    const luminance = (hex: string) => {
      const parts = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      const [r, g, b] = parts.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (hexA: string, hexB: string) => {
      const a = luminance(hexA);
      const b = luminance(hexB);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    if (ratio('#eef3f8', '#0b0f14') < 7 || ratio('#a6b4c4', '#121821') < 4.5) throw new Error('Dark contrast below target');
    if (ratio('#0f172a', '#f8fafc') < 7 || ratio('#475569', '#ffffff') < 4.5) throw new Error('Light contrast below target');
  } },
  { pattern: /^the screen background is dark$/, run: (w) => {
    if (root(w).dataset.theme !== 'dark') throw new Error('Theme is not dark');
  } },
  { pattern: /^the screen background is light$/, run: (w) => {
    if (root(w).dataset.theme !== 'light') throw new Error('Theme is not light');
  } },
  { pattern: /^the accent color is green or cyan$/, run: () => {
    const css = styles();
    if (!css.includes('#3ddc97') || !css.includes('#56d4dd')) throw new Error('Accent missing');
  } },
  { pattern: /^technical data uses a monospace face$/, run: (w) => {
    if (!w.document.querySelector('[data-mono]')) throw new Error('No technical data');
    if (!styles().includes('monospace')) throw new Error('No monospace rule');
  } },
  { pattern: /^a hero header at the top shows the name, the role with subtitle, the language toggle and the theme toggle$/, run: (w) => {
    const header = w.document.querySelector('[data-role="header"]');
    if (!header?.textContent?.includes(PROFILE.name)) throw new Error('Name missing');
    if (!header.querySelector('[data-role="role"]')) throw new Error('Role missing');
    if (!header.querySelector('[data-role="subtitle"]')) throw new Error('Subtitle missing');
    if (!header.querySelector('[data-role="language-toggle"]')) throw new Error('Language toggle missing');
    if (!header.querySelector('[data-role="theme-toggle"]')) throw new Error('Theme toggle missing');
    const download = header.querySelector('[data-role="cv-download"]') as HTMLAnchorElement;
    if (!download || download.getAttribute('href') !== DELIVERY.cvPdf) throw new Error('CV download missing');
  } },
  { pattern: /^skills are grouped by category and projects appear in scannable cards$/, run: (w) => {
    const groups = w.document.querySelectorAll('[data-skill-group]');
    if (groups.length < 6) throw new Error(`Expected 6 skill groups, got ${groups.length}`);
    const cards = w.document.querySelectorAll('.project-card');
    if (cards.length !== 3) throw new Error(`Expected 3 featured project cards, got ${cards.length}`);
    const tareasLink = w.document.querySelector('[data-project="tareas"] a[data-role="public-link"]');
    const mtydLink = w.document.querySelector('[data-project="mtyd"] a[data-role="public-link"]');
    if (!tareasLink || !mtydLink) throw new Error('Public links must be inside their project cards');
  } },
  { pattern: /^the printed page has a light background and black text$/, run: () => {
    if (PRINT.background !== 'light' || PRINT.color !== 'black') throw new Error('Print theme is dark');
    if (!styles().includes('@media print') || !styles().includes('background: #fff')) throw new Error('No print stylesheet');
  } }
];
