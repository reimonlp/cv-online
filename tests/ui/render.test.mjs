import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { SECTION_ORDER } from '../../src/core/content.mjs';
import { renderPortfolio, toggleLanguage, toggleTheme } from '../../src/ui/render.mjs';

function setup(initialState = { language: 'es', theme: 'dark', printing: false }) {
  const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { pretendToBeVisual: true });
  const { document } = dom.window;
  const app = renderPortfolio(document, initialState);
  return { dom, document, state: initialState, app };
}

test('renderPortfolio returns app root, sets layout single, and renders all sections with content', () => {
  const { document, app } = setup();
  assert.equal(app, document.querySelector('#app'));
  assert.equal(document.documentElement.dataset.layout, 'single');

  for (const id of SECTION_ORDER.filter((s) => s !== 'header')) {
    const section = document.querySelector(`#section-${id}[data-section="${id}"]`);
    assert.ok(section, `missing section ${id}`);
    assert.ok(section.classList.contains('cv-section'), `missing cv-section class for ${id}`);
    assert.ok(section.classList.contains(`section-${id}`), `missing section-${id} class`);
    const content = section.querySelector(`#content-${id}[data-role="content"]`);
    assert.ok(content && content.children.length > 0, `empty content for ${id}`);
  }

  for (const link of document.querySelectorAll('[data-role="quick-nav"] a')) {
    const target = link.getAttribute('data-nav-target');
    assert.equal(link.getAttribute('href'), `#section-${target}`);
    assert.ok(document.querySelector(link.getAttribute('href')));
  }

  const neurohogarLink = document.querySelector('#section-profile a[data-role="public-link"]');
  assert.equal(neurohogarLink?.getAttribute('href'), 'https://github.com/neurohogar');
});

test('tech chips render in project cards, skill groups, and repair experience, but not cook experience', () => {
  const { document } = setup();
  const germinatorChips = document.querySelectorAll('[data-project="germinator"] [data-role="tech-chips"] .chip');
  assert.ok(germinatorChips.length > 0);

  const repairChips = document.querySelectorAll('[data-experience="repair"] [data-role="tech-chips"] .chip');
  assert.ok(repairChips.length > 0);

  const cookChips = document.querySelectorAll('[data-experience="cook"] [data-role="tech-chips"]');
  assert.equal(cookChips.length, 0);

  const skillChips = document.querySelectorAll('[data-skill-group="languages"] [data-role="tech-chips"] .chip');
  assert.ok(skillChips.length > 0);
});

test('real project captures render with translated captions and local sources', () => {
  const { document } = setup();
  const frames = document.querySelectorAll('[data-role="shot-frame"]');
  assert.equal(frames.length, 6);
  for (const frame of frames) {
    const image = frame.querySelector('img');
    assert.ok(image?.getAttribute('src')?.startsWith('assets/shots/'));
    assert.equal(image?.getAttribute('loading'), 'lazy');
    assert.equal(image?.getAttribute('alt'), frame.querySelector('figcaption')?.textContent);
  }
  const germinator = document.querySelectorAll('[data-project="germinator"] [data-role="shot-frame"]');
  assert.equal(germinator.length, 3);
  assert.equal(document.querySelectorAll('[data-project="tareas"] [data-role="shot-frame"]').length, 2);
  assert.equal(document.querySelectorAll('[data-project="nas"] [data-role="shot-frame"]').length, 1);
  assert.equal(document.querySelectorAll('[data-device="mobile"]').length, 4);
  assert.equal(document.querySelectorAll('[data-device="desktop"]').length, 2);
});

test('language and theme toggles work via click, Enter, and Space and fall back safely on invalid values', () => {
  const { dom, document, state } = setup({ language: 'fr', theme: 'sepia', printing: false });
  assert.equal(state.language, 'es');
  assert.equal(state.theme, 'dark');

  const langBtn = () => document.querySelector('[data-role="language-toggle"]');
  const themeBtn = () => document.querySelector('[data-role="theme-toggle"]');
  assert.equal(themeBtn().textContent, 'Tema claro');
  assert.equal(themeBtn().getAttribute('aria-label'), 'Cambiar a tema claro');

  langBtn().dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  assert.equal(state.language, 'en');
  assert.equal(themeBtn().textContent, 'Light theme');
  assert.equal(themeBtn().getAttribute('aria-label'), 'Switch to light theme');

  themeBtn().dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  assert.equal(state.theme, 'light');
  assert.equal(themeBtn().textContent, 'Dark theme');
  assert.equal(themeBtn().getAttribute('aria-label'), 'Switch to dark theme');

  themeBtn().dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  assert.equal(state.theme, 'dark');

  toggleLanguage(document, state);
  assert.equal(state.language, 'es');
  toggleTheme(document, state);
  assert.equal(state.theme, 'light');
  assert.equal(themeBtn().textContent, 'Tema oscuro');

  const download = document.querySelector('[data-role="cv-download"]');
  assert.equal(download?.getAttribute('href'), 'cv.pdf');
  assert.ok(download?.hasAttribute('download'));
  assert.equal(download?.textContent, 'Descargar CV (PDF A4)');
});
