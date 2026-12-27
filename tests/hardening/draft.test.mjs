import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, test } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';
import { enableDraft } from '../../src/ui/draft.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const page = projectPage('disparate');
const FORMER = page.moments.production.answer.es;

describe('live answer', () => {
  // A browser may put a field back as it was once the module has run, and says so with no input event.
  test('a field the browser fills again after the module loads holds the former answer when the page shows (R64)', () => {
    const { window } = new JSDOM(readFileSync('disparate/index.html', 'utf8'), { url: 'https://reimon.dev/es/disparate/' });
    const { document } = window;
    renderProjectPage(document, { language: 'es' }, page);
    enableDraft(document, FORMER);
    const field = document.querySelector('[data-role="answer"]');

    field.value = 'Tres horas.';
    window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted: false }));

    expect(field.value).toBe(FORMER);
    expect([...document.querySelectorAll('[data-role="answer-shown"]')].map((place) => place.textContent)).toEqual([FORMER, FORMER]);
  });
});
