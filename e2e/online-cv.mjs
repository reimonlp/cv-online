import assert from 'node:assert/strict';
import { hasPhoneNumber } from '../src/core/rules.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { DELIVERY } from '../src/core/rules.mjs';
import { renderPortfolio, toggleLanguage, toggleTheme } from '../src/ui/render.mjs';

const html = readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { pretendToBeVisual: true, url: 'https://reimon.dev/' });
const { document, localStorage } = dom.window;
const state = { language: 'es', theme: 'dark', printing: false };
renderPortfolio(document, state);
const click = (selector) => document.querySelector(selector)?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
const press = (selector, key) => document.querySelector(selector)?.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
const text = () => document.body.textContent ?? '';
const flows = [];

flows.push(['Flow 1 — First visit (zero-click scannable)', () => {
  assert.equal(document.documentElement.dataset.language, 'es');
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.ok(text().includes('Asesor Informático'));
  assert.ok(text().includes('Desarrollo Web, Sistemas Linux & IoT'));
  assert.ok(text().includes('Fotocopiadora, Facultad de Arquitectura y Urbanismo (FAU), UNLP'));
  assert.equal(document.querySelectorAll('[data-role="collapse"]').length, 0);
  assert.equal(document.querySelectorAll('section[data-collapsed="true"]').length, 0);
  assert.equal(document.querySelectorAll('section[data-collapsed="false"]').length, 9);
  const download = document.querySelector('[data-role="cv-download"]');
  assert.equal(download?.getAttribute('href'), DELIVERY.cvPdf);
  assert.ok(download?.hasAttribute('download'));
  assert.equal(download?.textContent, 'Descargar CV (PDF A4)');
  assert.equal(document.querySelector('[data-role="print-button"]'), null);
}]);

flows.push(['Flow 2 — Language toggle', () => {
  const toggle = document.querySelector('[data-role="language-toggle"]');
  assert.equal(toggle?.textContent, 'English');
  click('[data-role="language-toggle"]');
  assert.equal(document.documentElement.dataset.language, 'en');
  assert.ok(text().includes('IT Consultant'));
  assert.ok(text().includes('Web Development, Linux Systems & IoT'));
  assert.ok(text().includes('Copy shop, Faculty of Architecture and Urbanism (FAU), UNLP'));
  assert.equal(document.querySelector('[data-role="cv-download"]')?.textContent, 'Download CV (PDF A4)');
  localStorage.setItem('cv-language', state.language);
  assert.equal(localStorage.getItem('cv-language'), 'en');
  toggleLanguage(document, state);
  assert.equal(document.documentElement.dataset.language, 'es');
}]);

flows.push(['Flow 3 — Theme toggle & Scannable structure', () => {
  assert.equal(document.querySelectorAll('[data-skill-group]').length, 6);
  assert.equal(document.querySelectorAll('.project-card').length, 3);
  click('[data-role="theme-toggle"]');
  assert.equal(document.documentElement.dataset.theme, 'light');
  toggleTheme(document, state);
  assert.equal(document.documentElement.dataset.theme, 'dark');
}]);

flows.push(['Flow 4 — Keyboard & Quick nav', () => {
  assert.equal(document.querySelectorAll('[data-role="quick-nav"] a').length, 6);
  press('[data-role="language-toggle"]', 'Enter');
  assert.equal(document.documentElement.dataset.language, 'en');
  press('[data-role="language-toggle"]', ' ');
  assert.equal(document.documentElement.dataset.language, 'es');
}]);

flows.push(['Flow 5 — Contact and inline project links', () => {
  assert.equal(document.querySelector('[data-role="contact-email"]')?.getAttribute('href'), 'mailto:contacto@reimon.dev');
  assert.equal(document.querySelector('[data-role="contact-email"]')?.textContent, 'contacto@reimon.dev');
  const gh = document.querySelector('[data-role="contact-github"]');
  assert.equal(gh?.textContent, 'github.com/reimonlp');
  assert.equal(gh?.getAttribute('href'), 'https://github.com/reimonlp');
  assert.ok(!hasPhoneNumber(text()));
  assert.equal(document.querySelector('a[href^="tel:"]'), null);
  const links = [...document.querySelectorAll('a[data-role="public-link"]')].map((a) => a.getAttribute('href'));
  assert.deepEqual(links, [
    'https://github.com/neurohogar',
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/mate-tinta-disparate'
  ]);
  assert.ok(document.querySelector('[data-project="tareas"] a[data-role="public-link"]'));
  assert.ok(document.querySelector('[data-project="mtyd"] a[data-role="public-link"]'));
  assert.ok(!text().toLowerCase().includes('licenciado'));
}]);

flows.push(['Flow 6 — Browser print', () => {
  state.printing = true;
  renderPortfolio(document, state);
  assert.equal(document.documentElement.dataset.printing, 'true');
  for (const node of document.querySelectorAll('section')) assert.equal(node.getAttribute('data-collapsed'), 'false');
  for (const node of document.querySelectorAll('[data-role="language-toggle"], [data-role="theme-toggle"], [data-role="cv-download"], [data-role="quick-nav"]')) {
    assert.ok(node.hasAttribute('hidden'));
  }
  const css = readFileSync('src/ui/styles.css', 'utf8');
  assert.ok(css.includes('size: A4 portrait;'));
  state.printing = false;
  renderPortfolio(document, state);
}]);

flows.push(['Flow 7 — Static delivery', () => {
  assert.ok(existsSync('dist/index.html'));
  assert.ok(existsSync('dist/src/ui/render.mjs'));
  assert.ok(existsSync('dist/assets/shots/germinator-mobile-ambiente.webp'));
  assert.ok(existsSync('dist/assets/germinator-pcb-leaf.svg'));
  for (const photo of [
    'assets/projects/turnero-ced.jpg',
    'assets/experience/fau-photocopy.jpg',
    'assets/experience/friends-salon.jpg',
    'assets/experience/friends-dance.jpg'
  ]) {
    assert.ok(existsSync(`dist/${photo}`), `${photo} missing from dist`);
  }
  assert.equal(readFileSync('dist/CNAME', 'utf8').trim(), 'reimon.dev');
  assert.ok(!existsSync('dist/server.mjs'));
  for (const file of [DELIVERY.cvPdf, DELIVERY.cvHtml]) {
    assert.ok(existsSync(`dist/${file}`), `${file} missing from dist`);
    assert.ok(readFileSync(`dist/${file}`).equals(readFileSync(file)), `${file} differs from the source`);
  }
}]);

flows.push(['Flow 8 — Automatic showcase captures', () => {
  const slides = document.querySelectorAll('[data-role="showcase-slide"]');
  assert.equal(slides.length, 5);
  assert.equal(document.querySelectorAll('[data-role="showcase"] .showcase-pip').length, 5);
  assert.equal(document.querySelectorAll('[data-project="nas"] .shot-frame img').length, 1);
  assert.equal(document.querySelectorAll('[data-device="mobile"]').length, 4);
  for (const image of document.querySelectorAll('.showcase-image, .shot-frame img')) {
    const src = image.getAttribute('src') ?? '';
    assert.ok(src.startsWith('assets/shots/') && src.endsWith('.webp'), `Unexpected capture ${src}`);
    assert.ok(image.getAttribute('alt')?.trim().length > 0, 'Capture missing alt text');
  }
  const captions = [...document.querySelectorAll('.showcase-detail')].map((node) => node.textContent);
  assert.ok(captions.includes('Panel ambiental · móvil'));
  assert.ok(captions.includes('Tareas pendientes · móvil'));
  assert.ok(captions.includes('Prototipo inicial'));
}]);

flows.push(['Flow 9 — Contrast (WCAG AAA)', () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (hexA, hexB) => {
    const a = lum(hexA);
    const b = lum(hexB);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const css = `\n${readFileSync('src/ui/styles.css', 'utf8')}`;
  const declared = (selector, property) => {
    const start = css.indexOf(`\n${selector} {`);
    assert.ok(start >= 0, `Missing CSS rule ${selector}`);
    const block = css.slice(start, css.indexOf('}', start));
    const value = block.match(new RegExp(`\\n\\s*${property}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
    assert.ok(value, `Missing hex ${property} in ${selector}`);
    return value;
  };
  const contrast = (selector, foreground, background, minimum) => {
    const value = ratio(declared(selector, foreground), declared(selector, background));
    assert.ok(value >= minimum, `${selector} contrast ${value.toFixed(2)} < ${minimum}`);
  };
  contrast(':root', '--fg', '--bg', 7);
  contrast(':root[data-theme="light"]', '--fg', '--bg', 7);
  contrast('.project-card[data-project="turnero"]', '--turnero-accent', '--turnero-surface', 4.5);
  contrast('.project-card[data-project="turnero"] .chip:last-child', 'color', 'background', 4.5);
  contrast('.experience-card', '--experience-accent', '--experience-surface', 4.5);
  contrast('.experience-card[data-experience="cook"]', '--experience-accent', '--experience-surface', 4.5);
}]);

for (const [name, check] of flows) {
  check();
  console.log(`OK ${name}`);
}
console.log(`QA: ${flows.length} flujos verificados por la UI`);
