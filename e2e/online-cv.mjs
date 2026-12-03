import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { renderPortfolio, toggleLanguage } from '../src/ui/render.mjs';

const html = readFileSync('index.html', 'utf8');
const dom = new JSDOM(html, { pretendToBeVisual: true, url: 'https://reimon.dev/' });
const { document, localStorage } = dom.window;
const state = { language: 'es', expanded: new Set(), printing: false };
renderPortfolio(document, state);
const click = (selector) => document.querySelector(selector)?.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
const press = (selector, key) => document.querySelector(selector)?.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
const text = () => document.body.textContent ?? '';
const flows = [];

flows.push(['Flow 1 — First visit', () => {
  assert.equal(document.documentElement.dataset.language, 'es');
  assert.ok(text().includes('Asesor Informático'));
  for (const node of document.querySelectorAll('section[data-collapsed="true"]')) {
    assert.equal(node.querySelector('[data-role="collapse"]')?.getAttribute('aria-expanded'), 'false');
  }
  assert.equal(document.querySelectorAll('section[data-collapsed="false"]').length, 1);
}]);

flows.push(['Flow 2 — Language toggle', () => {
  const toggle = document.querySelector('[data-role="language-toggle"]');
  assert.equal(toggle?.textContent, 'English');
  click('[data-role="language-toggle"]');
  assert.equal(document.documentElement.dataset.language, 'en');
  assert.ok(text().includes('IT Consultant'));
  localStorage.setItem('cv-language', state.language);
  assert.equal(localStorage.getItem('cv-language'), 'en');
  toggleLanguage(document, state);
  assert.equal(document.documentElement.dataset.language, 'es');
}]);

flows.push(['Flow 3 — Expand and collapse', () => {
  const control = '[data-role="collapse"][data-target="featuredProjects"]';
  click(control);
  assert.equal(document.querySelector('[data-section="featuredProjects"]')?.getAttribute('data-collapsed'), 'false');
  assert.ok(document.querySelector('[data-target="featuredProjects"]')?.getAttribute('aria-expanded') === 'true');
  click('[data-role="collapse"][data-target="featuredProjects"]');
  assert.equal(document.querySelector('[data-section="featuredProjects"]')?.getAttribute('data-collapsed'), 'true');
}]);

flows.push(['Flow 4 — Keyboard', () => {
  press('[data-role="collapse"][data-target="experience"]', 'Enter');
  assert.equal(document.querySelector('[data-section="experience"]')?.getAttribute('data-collapsed'), 'false');
  press('[data-role="collapse"][data-target="experience"]', ' ');
  assert.equal(document.querySelector('[data-section="experience"]')?.getAttribute('data-collapsed'), 'true');
}]);

flows.push(['Flow 5 — Contact and links', () => {
  assert.equal(document.querySelector('[data-role="contact-email"]')?.getAttribute('href'), 'mailto:contact@reimon.dev');
  assert.equal(document.querySelector('[data-role="contact-github"]')?.textContent, 'github.com/reimonlp');
  assert.ok(!text().includes('221 303-9396'));
  const links = [...document.querySelectorAll('a[data-role="public-link"]')].map((a) => a.getAttribute('href'));
  assert.deepEqual(links, [
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/mate-tinta-disparate'
  ]);
  assert.ok(!text().toLowerCase().includes('licenciado'));
}]);

flows.push(['Flow 6 — Print', () => {
  state.printing = true;
  renderPortfolio(document, state);
  assert.equal(document.documentElement.dataset.printing, 'true');
  for (const node of document.querySelectorAll('section')) assert.equal(node.getAttribute('data-collapsed'), 'false');
  for (const node of document.querySelectorAll('[data-role="collapse"], [data-role="language-toggle"]')) {
    assert.ok(node.hasAttribute('hidden'));
  }
  const css = readFileSync('src/ui/styles.css', 'utf8');
  assert.ok(css.includes('@page { size: A4 portrait; }'));
  state.printing = false;
  renderPortfolio(document, state);
}]);

flows.push(['Flow 7 — Static delivery', () => {
  assert.ok(existsSync('dist/index.html'));
  assert.ok(existsSync('dist/src/ui/render.mjs'));
  assert.equal(readFileSync('dist/CNAME', 'utf8').trim(), 'reimon.dev');
  assert.ok(!existsSync('dist/server.mjs'));
}]);

flows.push(['Flow 8 — Contrast', () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = lum('#e6edf3');
  const b = lum('#0d1117');
  assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5);
}]);

for (const [name, check] of flows) {
  check();
  console.log(`OK ${name}`);
}
console.log(`QA: ${flows.length} flujos verificados por la UI`);
