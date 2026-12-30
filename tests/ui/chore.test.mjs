import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { FRESH, choreTexts } from '../../src/core/chore.mjs';
import { projectPage } from '../../src/core/pages.mjs';
import { enableChore } from '../../src/ui/chore.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const page = projectPage('tareas-hogar');
const { chore } = page;
const REGIONS = '[aria-live], [role="status"]';

// The page as built, with its row brought to life, and what its live regions are written.
const open = (language = 'es') => {
  const { window } = new JSDOM(readFileSync('tareas-hogar/index.html', 'utf8'), { url: `https://reimon.dev/${language}/tareas-hogar/`, pretendToBeVisual: true });
  const { document } = window;
  renderProjectPage(document, { language }, page);
  const find = (role) => document.querySelector(`[data-role="chore-${role}"]`);
  const observer = new window.MutationObserver(() => {});
  observer.observe(document.querySelector('.th-chore'), { subtree: true, childList: true, characterData: true });
  const said = () => observer.takeRecords().map(({ target }) => target.closest?.(REGIONS)?.textContent).filter(Boolean);
  enableChore(document, chore, language);
  const press = (role) => { find(role).focus(); find(role).click(); };
  const show = (persisted) => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted }));
  const redraw = () => document.dispatchEvent(new window.CustomEvent('project:change'));
  const read = () => ({ done: find('check').checked, step: find('step').textContent, back: find('back').textContent, reason: find('reason').textContent, previous: !find('previous').hidden, undo: !find('undo').hidden });
  return { document, find, press, said, show, redraw, read };
};
const line = (at, language = 'es') => `${(at ? chore.laterLead : chore.stepLead)[language]} ${chore.steps[at][language]}`;
const atStep = (at, language = 'es') => ({ done: false, step: line(at, language), back: '', reason: chore.reasons.steps[at][language], previous: at > 0, undo: false });

test('R50 (S12): the row answers from its arrival and announces nothing on it', () => {
  for (const language of ['es', 'en']) {
    const visit = open(language);
    assert.deepEqual([visit.read(), visit.said()], [atStep(0, language), []]);
    assert.equal(visit.document.querySelectorAll('#tarea [disabled]').length, 0);
  }
});

// The layout writes the arriving row itself: every project page loads it, and only this one loads the rules of the row.
test('R50 (S12, S15): the row the page is built with says what the core says of a fresh row', () => {
  for (const language of ['es', 'en']) {
    const { document } = new JSDOM(readFileSync('tareas-hogar/index.html', 'utf8')).window;
    renderProjectPage(document, { language }, page);
    const text = (role) => document.querySelector(`[data-role="${role}"]`).textContent;
    assert.deepEqual({ step: text('chore-step'), back: text('chore-back'), reason: text('chore-reason'), entry: text('history-hour') }, choreTexts(chore, FRESH, language));
  }
});

test('R50 (S12): each moment is written once in the live regions, the day the chore comes back included', () => {
  const visit = open();
  visit.press('done');
  assert.deepEqual(visit.said(), [line(1), chore.reasons.steps[1].es]);
  visit.press('minimum');
  const [day, reason, ...rest] = visit.said();
  assert.match(day, /^Vuelve el \S+ \d.* · en 7 días$/);
  assert.deepEqual([reason, rest], [chore.reasons.minimum.es, []]);
  visit.press('undo');
  assert.deepEqual(visit.said(), [line(1), chore.reasons.steps[1].es]);
});

test('R50 (S12): the focus goes on from what took the place of the pressed button, and stays on the box', () => {
  const visit = open();
  const focused = () => visit.document.activeElement.dataset.role;
  for (const [role, next] of [['done', 'done'], ['previous', 'done'], ['done', 'done'], ['done', 'done'], ['previous', 'previous'], ['done', 'done'], ['done', 'undo'], ['undo', 'done'], ['minimum', 'undo'], ['undo', 'done'], ['check', 'check'], ['check', 'check']]) {
    visit.press(role);
    assert.equal(focused(), `chore-${next}`, `after ${role}`);
  }
});

test('R50 (S14): Back brings the page whole from the back/forward cache, with a fresh row that answers', () => {
  const visit = open();
  for (const actions of [['done', 'done'], ['done', 'minimum'], ['check']]) {
    actions.forEach(visit.press);
    visit.show(true);
    assert.deepEqual(visit.read(), atStep(0), actions.join());
    assert.equal(visit.document.querySelector('[data-role="history-empty"]').hidden, false);
  }
  visit.press('done');
  assert.deepEqual(visit.read(), atStep(1));
});

test('R50 (S14): what is done before the page first shows stays, and a row redrawn in the other language is let go', () => {
  const visit = open();
  visit.press('done');
  visit.show(false);
  assert.deepEqual(visit.read(), atStep(1));
  visit.redraw();
  visit.show(true);
  assert.deepEqual(visit.read(), atStep(1));
});
