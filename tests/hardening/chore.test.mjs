// The row of Tareas Hogar brought to life by the page's own entry point, with its language toggle: what only several
// redraws and the browser's focus show (tests/ui/chore.test.mjs holds the row on a single drawing).
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';

const { chore } = projectPage('tareas-hogar');
const REGIONS = '[aria-live], [role="status"]';

const open = async () => {
  const { window } = new JSDOM(readFileSync('tareas-hogar/index.html', 'utf8'), { url: 'https://reimon.dev/es/tareas-hogar/', pretendToBeVisual: true });
  const { document } = window;

  // The listeners of `pageshow` that are set and not let go.
  const listening = new Set();
  const [add, remove] = [window.addEventListener.bind(window), window.removeEventListener.bind(window)];
  window.addEventListener = (type, listener, options) => { if (type === 'pageshow') listening.add(listener); add(type, listener, options); };
  window.removeEventListener = (type, listener, options) => { if (type === 'pageshow') listening.delete(listener); remove(type, listener, options); };

  // Every move of the focus the page asks for, with how it asks.
  const focused = [];
  const focus = window.HTMLElement.prototype.focus;
  window.HTMLElement.prototype.focus = function (options) { focused.push([this.dataset.role, options]); focus.call(this, options); };

  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.resetModules();
  // What the live regions on the page are written, from before its module runs.
  const observer = new window.MutationObserver(() => {});
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  await import('../../src/pages/tareas-hogar.mjs');

  const said = () => observer.takeRecords().map(({ target }) => (target.nodeType === 1 ? target : target.parentElement).closest(REGIONS)?.textContent).filter((text) => text !== undefined);

  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const press = (role) => find(role).click();
  const comeBack = () => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: true }));
  const read = () => ({ done: find('chore-check').checked, step: find('chore-step').textContent, hour: find('history-hour').textContent, empty: !find('history-empty').hidden });
  return { document, listening, focused, said, press, comeBack, read };
};

const fresh = (language) => ({ done: false, step: `${chore.stepLead[language]} ${chore.steps[0][language]}`, hour: '', empty: true });
const second = (language) => `${chore.laterLead[language]} ${chore.steps[1][language]}`;

describe('the row of Tareas Hogar across changes of language', () => {
  afterEach(() => vi.unstubAllGlobals());

  test('each redraw leaves a fresh row that says nothing on arrival, and one listener of the page being shown (R50)', async () => {
    const visit = await open();
    expect([visit.listening.size, visit.said()]).toEqual([1, []]);
    for (const language of ['en', 'es', 'en']) {
      visit.press('chore-minimum');
      visit.said();
      visit.press('language-toggle');
      expect(visit.document.documentElement.lang).toBe(language);
      expect([visit.listening.size, visit.said()]).toEqual([1, []]);
      expect(visit.read()).toEqual(fresh(language));
    }
    // One press is one step: the redrawn row is brought to life once.
    visit.press('chore-done');
    expect(visit.read().step).toBe(second('en'));
    visit.comeBack();
    expect(visit.read()).toEqual(fresh('en'));
  });

  test('the focus goes on from a button that leaves without scrolling the page (R50)', async () => {
    const visit = await open();
    for (const [pressed, next] of [['chore-done', undefined], ['chore-previous', 'chore-done'], ['chore-minimum', 'chore-undo'], ['chore-undo', 'chore-done']]) {
      visit.focused.length = 0;
      visit.press(pressed);
      expect(visit.focused, `after ${pressed}`).toEqual(next ? [[next, { preventScroll: true }]] : []);
    }
  });
});
