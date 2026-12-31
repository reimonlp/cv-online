// Curso Inicial's page as it is drawn, before its module answers: how each day of the month and of the classroom is written
// for M7A, the group the page arrives with (R53). Every date, subject and hour here is the spec's.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, test } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const render = (language = 'es') => {
  const { document } = new JSDOM(readFileSync('curso-inicial/index.html', 'utf8'), { url: 'https://reimon.dev/es/curso-inicial/' }).window;
  renderProjectPage(document, { language }, projectPage('curso-inicial'));
  return document;
};

const said = (node) => node.textContent.replace(/\s+/g, ' ').trim();
const all = (node, selector) => [...node.querySelectorAll(selector)];
const monthWeek = (document, week) => all(document.querySelectorAll('.ci-month tbody tr')[week], 'td');
const day = (cell) => cell.querySelector('.ci-date') && [said(cell.querySelector('.ci-date')), all(cell, '.ci-class').map(said)];

describe('the month of Curso Inicial as it is drawn', () => {
  test('a day says its month on 1 February and all through March, and nothing else does (R53)', () => {
    for (const [language, dates] of [['es', ['', '1 feb', '2', '3', '4', '28', '1 mar', '2 mar', '3 mar', '4 mar']], ['en', ['', '1 Feb', '2', '3', '4', '28', '1 Mar', '2 Mar', '3 Mar', '4 Mar']]]) {
      const document = render(language);
      const cells = [...monthWeek(document, 0), ...monthWeek(document, 4)];
      expect(cells.map((cell) => (cell.querySelector('.ci-date') ? said(cell.querySelector('.ci-date')) : ''))).toEqual(dates);
    }
  });

  test('a class says its subject, that it is a lecture only when it is one, its hours and where it is given (R53)', () => {
    const [, tuesday, wednesday] = monthWeek(render(), 0);
    expect(day(tuesday)).toEqual(['1 feb', ['COC teoría 8:00 a 10:00 por Webex', 'MAT0 teoría 12:00 a 14:00 por Webex']]);
    expect(day(wednesday)).toEqual(['2', ['COC 8:30 a 10:30 en el aula', 'EPA teoría 12:00 a 14:00 por Webex']]);
  });
});

describe('the classroom of Curso Inicial as it is drawn', () => {
  test('its five weeks are numbered from 1, each day with the first three letters of its weekday (R53)', () => {
    for (const [language, weeks, days] of [['es', 'Semana', ['Mié 2', 'Jue 3']], ['en', 'Week', ['Wed 2', 'Thu 3']]]) {
      const turns = render(language).querySelector('.ci-weeks');
      expect(all(turns, 'h3').map(said)).toEqual([1, 2, 3, 4, 5].map((week) => `${weeks} ${week}`));
      expect(all(turns.firstElementChild, '.ci-when').map(said)).toEqual(days);
    }
  });

  test('the division of the visitor, A on arrival, stands out on either side of the classroom, and B does not (R53)', () => {
    const seats = all(render(), '.ci-weeks .ci-seat');
    expect(seats).toHaveLength(26);
    const marked = (division) => new Set(seats.filter((seat) => seat.querySelector('b').textContent === division).map((seat) => seat.classList.contains('mine')));
    expect([marked('A'), marked('B')]).toEqual([new Set([true]), new Set([false])]);
  });
});

describe('the field and the button of Curso Inicial before their module answers', () => {
  test('both arrive disabled, the field with the group in view and the button offering the other division (R53)', () => {
    const document = render();
    const field = document.querySelector('.ci-ask input');
    const button = document.querySelector('.ci-ask button');
    expect([field.disabled, field.getAttribute('value'), button.disabled, said(button)]).toEqual([true, 'M7A', true, 'Ver la división B']);
  });
});
