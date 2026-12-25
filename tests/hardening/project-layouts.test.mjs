import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { panel } from '../../src/core/panels.mjs';
import { projectPage } from '../../src/core/pages.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const render = (id, language = 'es') => {
  const { document } = new JSDOM(readFileSync(`${id}/index.html`, 'utf8'), { url: `https://reimon.dev/${id}/` }).window;
  renderProjectPage(document, { language }, projectPage(id));
  return document;
};

describe('Germinator header', () => {
  test('the phone is captioned with the words of its capture, in the page language', () => {
    for (const language of ['es', 'en']) {
      const captions = [...render('germinator', language).querySelectorAll('.gm-phone figcaption')];
      expect(captions.map((node) => node.textContent)).toEqual([panel('germinator').shots[0].caption[language]]);
    }
  });
});

describe('Turnero calls', () => {
  test('each section opens on its decorative call, with the word and the number of its turn', () => {
    const calls = [...render('turnero').querySelectorAll('.tn-call')];
    expect(calls.map((call) => [call.querySelector('small').textContent, call.querySelector('b').textContent, call.getAttribute('aria-hidden')]))
      .toEqual(['T01', 'T02', 'T03', 'T04', 'T05'].map((number) => ['Turno', number, 'true']));
  });
});

describe('Centro de Estudiantes election bars', () => {
  test('each list\'s bar is filled to its votes over the most voted list\'s', () => {
    const fills = [...render('centro-estudiantes').querySelectorAll('.cs-count .fill')];
    expect(fills.map((fill) => fill.getAttribute('style'))).toEqual(['--w:100.0%', '--w:46.8%']);
  });
});

describe('Menú merge', () => {
  const rows = (selector) => [...render('menu', 'en').querySelectorAll(`.mn-merge ${selector} li`)].map((row) => [row.getAttribute('class'), row.innerHTML]);

  test('only the row that lost is struck and says so; the other rows are their words alone', () => {
    expect(rows('.yours')).toEqual([[null, 'Servings: 8'], [null, 'Pumpkin 1.5 kg']]);
    expect(rows('.theirs')).toEqual([['lost', '<s>Servings: 6</s> <small>yours wins</small>'], [null, 'Onion 3'], [null, 'Nutmeg']]);
  });

  test('a row of the form says whose it is only when one of the two wrote it', () => {
    expect(rows('.mn-form')).toEqual([
      ['yours', 'Servings: 8 <small>yours</small>'],
      ['yours', 'Pumpkin 1.5 kg <small>yours</small>'],
      ['theirs', 'Onion 3 <small>theirs</small>'],
      [null, 'Soft cheese 200 g'],
      [null, 'Eggs 3'],
      [null, 'Salt to taste'],
      ['theirs', 'Nutmeg <small>theirs</small>']
    ]);
  });
});
