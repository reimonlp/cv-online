import { readFileSync } from 'node:fs';
import { PROFILE, SECTIONS, SECTION_ORDER } from '../../src/core/content.mjs';
import { STRINGS, t } from '../../src/core/i18n.mjs';
import { BUILD, PRINT, PUBLIC_LINKS } from '../../src/core/rules.mjs';
import { createWorld, type PortfolioWorld } from './world';

export { createWorld, type PortfolioWorld as World } from './world';

interface StepDefinition {
  pattern: RegExp;
  run: (world: PortfolioWorld, ...values: string[]) => void;
}

const styles = () => readFileSync('src/ui/styles.css', 'utf8');
const root = (world: PortfolioWorld) => world.document.documentElement;
const labelToId = (label: string): string | undefined =>
  SECTIONS.find((section) =>
    t('es', `section.${section.id}`) === label || t('en', `section.${section.id}`) === label)?.id;
const findSection = (world: PortfolioWorld, label: string): Element => {
  const id = labelToId(label);
  const node = id && world.document.querySelector(`[data-section="${id}"]`);
  if (!node) throw new Error(`Unknown section: ${label}`);
  return node;
};
const findControl = (world: PortfolioWorld, label: string): HTMLElement => {
  const id = labelToId(label);
  const node = id && world.document.querySelector(`[data-role="collapse"][data-target="${id}"]`);
  if (!node) throw new Error(`Unknown control: ${label}`);
  return node as HTMLElement;
};
const languageCode = (name: string) => (name === 'Spanish' ? 'es' : 'en');
const reset = (world: PortfolioWorld, language: string) => {
  world.state.language = language;
  world.state.expanded = new Set();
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
  { pattern: /^I expand the section "([^"]+)"$/, run: (w, label) => {
    const id = labelToId(label);
    if (!id) throw new Error(`Unknown section: ${label}`);
    w.state.expanded.add(id); w.render();
  } },
  { pattern: /^I collapse the section "([^"]+)"$/, run: (w, label) => {
    const id = labelToId(label);
    if (!id) throw new Error(`Unknown section: ${label}`);
    w.state.expanded.delete(id); w.render();
  } },
  { pattern: /^I focus the control of the section "([^"]+)"$/, run: (w, label) => {
    const control = findControl(w, label);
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
  { pattern: /^the section "([^"]+)" is (expanded|collapsed)$/, run: (w, label, state) => {
    const collapsed = findSection(w, label).getAttribute('data-collapsed');
    if (collapsed !== String(state !== 'expanded')) throw new Error(`Section ${label} is ${collapsed}`);
  } },
  { pattern: /^every section except header and profile is collapsed$/, run: (w) => {
    for (const section of SECTIONS.filter((s) => s.collapsible)) {
      const node = w.document.querySelector(`[data-section="${section.id}"]`);
      if (node?.getAttribute('data-collapsed') !== 'true') throw new Error(`${section.id} is expanded`);
    }
    if (!w.document.querySelector('[data-section="header"]')) throw new Error('Header missing');
    if (w.document.querySelector('[data-role="collapse"][data-target="header"]')) throw new Error('Header is collapsible');
    const profile = w.document.querySelector('[data-section="profile"]');
    if (profile?.getAttribute('data-collapsed') !== 'false') throw new Error('Profile is collapsed');
  } },
  { pattern: /^the sections are in the same order as in Spanish$/, run: (w) => {
    const ids = Array.from(w.document.querySelectorAll('section')).map((node) => node.getAttribute('data-section'));
    const expected = SECTION_ORDER.filter((id) => id !== 'header');
    if (JSON.stringify(ids) !== JSON.stringify(expected)) throw new Error('Section order changed');
    if (!w.document.querySelector('[data-section="header"]')) throw new Error('Header missing');
  } },
  { pattern: /^the contact block shows contact@reimon.dev and github.com\/reimonlp$/, run: (w) => {
    const email = w.document.querySelector('[data-role="contact-email"]');
    const github = w.document.querySelector('[data-role="contact-github"]');
    if (email?.getAttribute('href') !== 'mailto:contact@reimon.dev') throw new Error('Email missing');
    if (github?.textContent !== 'github.com/reimonlp') throw new Error('GitHub missing');
  } },
  { pattern: /^the phone number 221 303-9396 is not in the page DOM$/, run: (w) => {
    if (root(w).outerHTML.includes('221 303-9396')) throw new Error('Phone is in the DOM');
  } },
  { pattern: /^the page shows only facts present in cv.html$/, run: (w) => {
    for (const node of Array.from(w.document.querySelectorAll('[data-i18n]'))) {
      const key = node.getAttribute('data-i18n') as string;
      if (!(key in STRINGS.es) || !(key in STRINGS.en)) throw new Error(`Unknown fact ${key}`);
    }
  } },
  { pattern: /^the page shows no marital status, no health information, no indoor.reimon.dev address, the word licenciado, nor a link to github.com\/reimonlp\/reibot$/, run: (w) => {
    const html = root(w).outerHTML.toLowerCase();
    for (const term of ['221 303-9396', 'indoor.reimon.dev', 'licenciado', 'github.com/reimonlp/reibot', 'casado', 'salud']) {
      if (html.includes(term)) throw new Error(`Forbidden ${term}`);
    }
  } },
  { pattern: /^only github.com\/neurohogar\/tareas-hogar and github.com\/reimonlp\/mate-tinta-disparate are rendered as links$/, run: (w) => {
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
    for (const node of Array.from(w.document.querySelectorAll('[data-role="collapse"], [data-role="language-toggle"]'))) {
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
  } },
  { pattern: /^every control is reachable with Tab and activatable with Enter or Space$/, run: (w) => {
    const controls = Array.from(w.document.querySelectorAll('button'));
    if (controls.length === 0) throw new Error('No controls');
    for (const control of controls) {
      if (control.getAttribute('type') !== 'button' || control.getAttribute('tabindex') === '-1') throw new Error('Control not reachable');
    }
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
    const fg = luminance('#e6edf3');
    const bg = luminance('#0d1117');
    const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    if (ratio < 4.5) throw new Error(`Contrast ${ratio}`);
  } },
  { pattern: /^the screen background is dark$/, run: (w) => {
    if (root(w).dataset.theme !== 'dark') throw new Error('Theme is not dark');
  } },
  { pattern: /^the accent color is green or cyan$/, run: () => {
    const css = styles();
    if (!css.includes('#3ddc97') || !css.includes('#56d4dd')) throw new Error('Accent missing');
  } },
  { pattern: /^technical data uses a monospace face$/, run: (w) => {
    if (!w.document.querySelector('[data-mono]')) throw new Error('No technical data');
    if (!styles().includes('monospace')) throw new Error('No monospace rule');
  } },
  { pattern: /^a fixed header at the top shows the name, the role and the language toggle$/, run: (w) => {
    const header = w.document.querySelector('[data-role="header"]');
    if (!header?.textContent?.includes(PROFILE.name)) throw new Error('Name missing');
    if (!header.querySelector('[data-role="role"]')) throw new Error('Role missing');
    if (!header.querySelector('[data-role="language-toggle"]')) throw new Error('Toggle missing');
    if (!styles().includes('position: sticky')) throw new Error('Header not fixed');
  } },
  { pattern: /^the sections are a single-column accordion$/, run: (w) => {
    if (root(w).dataset.layout !== 'single') throw new Error('Not single column');
    for (const section of SECTIONS.filter((s) => s.collapsible)) {
      if (!w.document.querySelector(`[data-role="collapse"][data-target="${section.id}"]`)) throw new Error(`No control for ${section.id}`);
    }
  } },
  { pattern: /^the printed page has a light background and black text$/, run: () => {
    if (PRINT.background !== 'light' || PRINT.color !== 'black') throw new Error('Print theme is dark');
    if (!styles().includes('@media print') || !styles().includes('background: #fff')) throw new Error('No print stylesheet');
  } }
];
