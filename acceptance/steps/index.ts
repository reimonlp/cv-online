import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PANELS, PRINT_ALIASES, PROFILE, UI, panel, panelStrings, technologies } from '../../src/core/panels.mjs';
import { BUILD, DELIVERY, IMAGES, PUBLIC_LINKS, hasForbiddenText, hasPhoneNumber } from '../../src/core/rules.mjs';
import { setActivePanel } from '../../src/ui/render.mjs';
import { createWorld, type PortfolioWorld } from './world';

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
const languageCode = (name: string): Language => (name === 'Spanish' ? 'es' : 'en');
const click = (w: PortfolioWorld, role: string) => query(w, `[data-role="${role}"]`).click();
// The app screenshots the viewer enlarges (R17): Tareas Hogar, Germinator and the intro course grid.
const APP_SCREENSHOTS = [
  ...panel('turnero').shots.map((shot) => ['turnero', shot.src]),
  ...panel('neurohogar').shots.map((shot) => ['neurohogar', shot.src]),
  ...panel('proyectos').shots.map((shot) => ['proyectos', shot.src]),
  ...panel('cinema').shots.map((shot) => ['cinema', shot.src]),
  ['cinema', panel('cinema').app.src],
  ['curso-inicial', panel('curso-inicial').shots[0].src],
  ...panel('pizzas').shots.map((shot) => ['pizzas', shot.src]),
  ['pizzas', panel('pizzas').app.src]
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

const contactPanel = (w: PortfolioWorld) => query(w, '#contacto');

export const steps: StepDefinition[] = [
  { pattern: /^I open the portfolio with no stored language$/, run: (w) => { w.storage.clear(); w.open(); } },
  { pattern: /^I open the portfolio in Spanish$/, run: (w) => { w.storage.clear(); w.open(); } },
  { pattern: /^I have switched the portfolio to English$/, run: (w) => { w.storage.clear(); w.open(); click(w, 'language-toggle'); } },
  { pattern: /^I have switched the portfolio to the light theme$/, run: (w) => { w.storage.clear(); w.open(); click(w, 'theme-toggle'); } },
  { pattern: /^I reload the portfolio$/, run: (w) => w.open() },
  { pattern: /^I build the portfolio$/, run: () => { execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' }); } },

  { pattern: /^I activate the language toggle$/, run: (w) => click(w, 'language-toggle') },
  { pattern: /^I activate the theme toggle$/, run: (w) => click(w, 'theme-toggle') },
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
  { pattern: /^the seventh panel comes into view$/, run: (w) => setActivePanel(w.document, w.state, 6) },
  { pattern: /^the first panel comes back into view$/, run: (w) => setActivePanel(w.document, w.state, 0) },
  { pattern: /^I open the portfolio at the address of the education panel$/, run: (w) => w.open('https://reimon.dev/#formacion') },
  { pattern: /^I print the portfolio$/, run: () => { printBlock(); } },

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

  { pattern: /^the page shows the sixteen panels in order with nothing collapsed$/, run: (w) => {
    const ids = sectionIds(w);
    if (ids.length !== 16 || JSON.stringify(ids) !== JSON.stringify(PANELS.map((item) => item.id))) fail(`Panels: ${ids}`);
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
    const zoomable = Array.from(w.document.querySelectorAll('[data-role="zoom"] img')).map((img) => img.getAttribute('src'));
    const expected = APP_SCREENSHOTS.map(([, src]) => src);
    if (JSON.stringify(zoomable.sort()) !== JSON.stringify([...expected].sort())) fail(`Enlargeable images: ${zoomable}`);
  } },
  { pattern: /^the page shows a progress bar hidden from assistive technology and no progress dots$/, run: (w) => {
    const bar = w.document.querySelector('[data-role="progress"]');
    if (!bar || bar.getAttribute('aria-hidden') !== 'true') fail('No decorative progress bar');
    if (w.document.querySelector('.rail, .dot')) fail('Progress dots are rendered');
  } },
  { pattern: /^the progress bar takes the colour of the seventh panel's label$/, run: (w) => {
    const label = w.document.getElementById(PANELS[6].id).querySelector('.kicker, .eyebrow');
    const colour = w.dom.window.getComputedStyle(label).color;
    const bar = w.document.querySelector('[data-role="progress"]').style.getPropertyValue('--bar');
    if (bar !== colour) fail(`Bar colour is "${bar}", label is "${colour}"`);
  } },
  { pattern: /^the address ends with the seventh panel's name without a new history entry$/, run: (w) => {
    const { location, history } = w.dom.window;
    if (location.hash !== `#${PANELS[6].id}`) fail(`Address is ${location.href}`);
    if (history.length !== 1) fail(`History has ${history.length} entries`);
  } },
  { pattern: /^the address has no panel name$/, run: (w) => {
    if (w.dom.window.location.href !== 'https://reimon.dev/') fail(`Address is ${w.dom.window.location.href}`);
  } },
  { pattern: /^the education panel is in view and the address keeps its name$/, run: (w) => {
    const index = PANELS.findIndex((item) => item.id === 'formacion');
    if (w.state.panel !== index) fail(`Panel in view is ${w.state.panel}`);
    if (w.dom.window.location.hash !== '#formacion') fail(`Address is ${w.dom.window.location.href}`);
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

  { pattern: /^only the Tareas Hogar repository, the course pages and the GitHub profile are rendered as links, in page order$/, run: (w) => {
    const links = Array.from(w.document.querySelectorAll('a[href^="http"]')).map((node) => node.getAttribute('href'));
    if (JSON.stringify(links) !== JSON.stringify(PUBLIC_LINKS)) fail(`Links: ${links}`);
  } },
  { pattern: /^every external link opens in a new tab without access to the opener$/, run: (w) => {
    for (const link of Array.from(w.document.querySelectorAll('a[href^="http"]'))) {
      if (link.getAttribute('target') !== '_blank' || !/\bnoopener\b/.test(link.getAttribute('rel') ?? '')) fail(`${link.getAttribute('href')} keeps the opener`);
    }
  } },
  { pattern: /^every panel is printed$/, run: () => {
    if (/(^|[\s,])(\.panel|main|section)(?=[\s,{])[^{]*\{[^}]*display:\s*none/.test(printBlock())) fail('A panel is hidden in print');
  } },
  { pattern: /^the toggles, the hero portrait and decorative artwork are hidden$/, run: () => {
    const hidden = printBlock().match(/\n\s*([^{}\n]+)\{\s*display:\s*none;\s*\}/)?.[1] ?? '';
    for (const selector of ['.corner-controls', '.art-bg', '.hero .portrait']) {
      if (!hidden.includes(selector)) fail(`${selector} is printed`);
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
  } }
];
