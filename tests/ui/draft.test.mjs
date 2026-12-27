import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { projectPage } from '../../src/core/pages.mjs';
import { enableDraft } from '../../src/ui/draft.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const page = projectPage('disparate');
const FORMER = page.moments.production.answer;

// The page as built, its field holding `kept` when the module loads: what a browser may bring back on a reload.
const open = (language = 'es', kept = FORMER[language]) => {
  const { window } = new JSDOM(readFileSync('disparate/index.html', 'utf8'), { url: `https://reimon.dev/${language}/disparate/` });
  const { document } = window;
  renderProjectPage(document, { language }, page);
  const field = document.querySelector('[data-role="answer"]');
  field.value = kept;
  enableDraft(document, FORMER[language]);
  const type = (text) => { field.value = text; field.dispatchEvent(new window.Event('input', { bubbles: true })); };
  const show = (persisted) => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted }));
  const read = () => ({
    field: field.value,
    file: [...document.querySelectorAll('[data-role="answer-file"] > span')].map((line) => `${line.className}: ${line.textContent}`),
    shown: [...document.querySelectorAll('[data-role="answer-shown"]')].map((place) => place.textContent)
  });
  const redraw = () => document.dispatchEvent(new window.CustomEvent('project:change'));
  return { type, show, read, redraw, document };
};
const former = (language = 'es') => ({ field: FORMER[language], file: [`kept: ${FORMER[language]}`], shown: [FORMER[language], FORMER[language]] });
const typed = { field: 'Tres horas.', file: [`removed: - ${FORMER.es}`, 'added: + Tres horas.'], shown: ['Tres horas.', 'Tres horas.'] };

test('R64 (S10): what the visitor types shows in the file, on the site and on the clothesline', () => {
  const visit = open();
  visit.type('Tres horas.');
  assert.deepEqual(visit.read(), typed);
});

test('R64 (S10): Back brings the page whole from the back/forward cache, and it opens on the former answer in the four places', () => {
  for (const language of ['es', 'en']) {
    const visit = open(language);
    visit.type('Tres horas.');
    visit.show(true);
    assert.deepEqual(visit.read(), former(language));
    // The page still answers after that.
    visit.type('Una hora.');
    visit.show(true);
    assert.deepEqual(visit.read(), former(language));
  }
});

test('R64 (S10): a field the browser fills again, before the module loads or before the page shows, holds the former answer', () => {
  assert.deepEqual(open('es', 'Tres horas.').read(), former());
  const visit = open();
  visit.show(false);
  assert.deepEqual(visit.read(), former());
});

test('R64 (S10): what is typed while the page is still loading stays when it shows for the first time', () => {
  const visit = open();
  visit.type('Tres horas.');
  visit.show(false);
  assert.deepEqual(visit.read(), typed);
});

test('R64 (S10): whatever is typed, the file gains only its lines, the page no other element, and the three places show one answer', () => {
  const visit = open();
  const all = () => visit.document.querySelectorAll('*').length;
  const outsideTheFile = all() - visit.read().file.length;
  const parts = ['<b>', '</b>', '<img src=x onerror=alert(1)>', '&amp;', '"', ' ', '\n', '\t', 'mate', '- ', '+ '];
  let seed = 1;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 200; i += 1) {
    const text = Array.from({ length: Math.floor(next() * 30) }, () => parts[Math.floor(next() * parts.length)]).join('');
    visit.type(text);
    const { file, shown } = visit.read();
    assert.equal(all(), outsideTheFile + file.length, text);
    assert.equal(shown[0], shown[1], text);
    assert.equal(file.at(-1), file.length === 2 ? `added: + ${shown[0]}` : `kept: ${shown[0]}`, text);
  }
});

test('R64 (S10): a page redrawn in the other language lets the former field go, which nothing rewrites any more', () => {
  const visit = open();
  visit.type('Tres horas.');
  visit.redraw();
  visit.show(true);
  assert.deepEqual(visit.read(), typed);
});
