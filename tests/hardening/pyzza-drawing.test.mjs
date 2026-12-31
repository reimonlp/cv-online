// Pyzza!'s page as it is drawn: its cut pizza read back from its geometry, the totals of its bill, and the menu part as
// it is before its module answers (R55). Every amount and angle here is the spec's, or worked out from it.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, test } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const render = (language = 'es') => {
  const { document } = new JSDOM(readFileSync('pyzza/index.html', 'utf8'), { url: 'https://reimon.dev/es/pyzza/' }).window;
  renderProjectPage(document, { language }, projectPage('pyzza'));
  return document;
};

// The drawing is 600 wide and tall, and its pizza, of radius 270, is at its centre.
const CENTRE = 300;
const RADIUS = 270;
// The ten costs of the Margarita, in the order of the bill, and whether the portion shows a photo of what it is.
const COSTS = [
  ['paparella', 41.66, true], ['tomate', 41.26, true], ['caja', 23, false], ['prepizza', 21.4, true], ['albahaca', 17.5, true],
  ['salsa', 11.78, true], ['oliva', 5.8, false], ['oregano', 2.96, false], ['gas', 1.06, false], ['sal', 0.4, false]
];
const TOTAL = 166.82;
// Where each portion starts, is half way and ends, in degrees clockwise from the top.
const PORTIONS = COSTS.map(([id, amount, photo], index) => {
  const before = COSTS.slice(0, index).reduce((sum, [, cost]) => sum + cost, 0);
  const at = (cost) => cost / TOTAL * 360;
  return { id, photo, start: at(before), middle: at(before + amount / 2), end: at(before + amount) };
});
const photos = PORTIONS.filter(({ photo }) => photo);

const bearing = (x, y) => (Math.atan2(x - CENTRE, CENTRE - y) * 180 / Math.PI + 360) % 360;
const distance = (x, y) => Math.hypot(x - CENTRE, y - CENTRE);
const pointAt = (degrees, radius) => [CENTRE + radius * Math.sin(degrees * Math.PI / 180), CENTRE - radius * Math.cos(degrees * Math.PI / 180)];
// How far apart two bearings are, the top being both 0 and 360.
const apart = (one, other) => Math.abs((one - other + 540) % 360 - 180);
const NUMBER = String.raw`(-?[\d.]+)`;
const POINT = `${NUMBER} ${NUMBER}`;
// An arc from one point to another: its radius, whether it takes the long way round and whether it runs clockwise.
const ARC = String.raw`${POINT} A${NUMBER} ${NUMBER} 0 ([01]) ([01]) ${POINT}`;
const arcOf = (match) => {
  const [x1, y1, rx, ry, long, clockwise, x2, y2] = match.slice(1).map(Number);
  return { from: [x1, y1], to: [x2, y2], rx, ry, long, clockwise };
};
const expectAt = ([x, y], degrees, radius) => {
  expect(apart(bearing(x, y), degrees)).toBeLessThan(0.05);
  expect(distance(x, y)).toBeCloseTo(radius, 0);
};
const expectArc = (arc, { start, end }, radius) => {
  expect([arc.rx, arc.ry, arc.long, arc.clockwise]).toEqual([radius, radius, 0, 1]);
  expectAt(arc.from, start, radius);
  expectAt(arc.to, end, radius);
};

describe('the pizza of Pyzza!, cut by what each part costs', () => {
  const drawing = render().querySelector('.pz-cut svg');
  const portion = (id) => drawing.querySelector(`[data-portion="${id}"]`);
  const wedge = (id) => portion(id).querySelector('path:not(.crust)');

  test('ten wedges from the centre to the edge, one after the other from the top, each as wide as its cost (R55)', () => {
    expect([...drawing.querySelectorAll('[data-portion]')].map((node) => node.dataset.portion)).toEqual(PORTIONS.map(({ id }) => id));
    for (const expected of PORTIONS) {
      const match = wedge(expected.id).getAttribute('d').match(new RegExp(`^M${CENTRE} ${CENTRE} L${ARC} Z$`));
      expectArc(arcOf(match), expected, RADIUS);
    }
  });

  test('a portion comes out of the pizza straight away from the centre, through its middle (R55)', () => {
    for (const { id, middle } of PORTIONS) {
      const x = Number(portion(id).style.getPropertyValue('--x'));
      const y = Number(portion(id).style.getPropertyValue('--y'));
      // The drawing keeps the direction to a tenth, a few degrees: nothing to see in a pull this short.
      expect(Math.abs(Math.hypot(x, y) - 1), id).toBeLessThan(0.08);
      expect(apart(bearing(CENTRE + x, CENTRE + y), middle), id).toBeLessThan(5);
    }
  });

  test('the photo of a portion covers the whole of its wedge and is cut to it, with its crust along the edge (R55)', () => {
    expect([...drawing.querySelectorAll('image')].map((node) => node.closest('[data-portion]').dataset.portion)).toEqual(photos.map(({ id }) => id));
    for (const expected of photos) {
      const photo = portion(expected.id).querySelector('image');
      const [left, top, width, height] = ['x', 'y', 'width', 'height'].map((name) => Number(photo.getAttribute(name)));
      const corners = [[CENTRE, CENTRE], ...[expected.start, expected.middle, expected.end].map((degrees) => pointAt(degrees, RADIUS))];
      for (const [x, y] of corners) {
        expect(x >= left && x <= left + width && y >= top && y <= top + height, `${expected.id}: ${x} ${y} is outside its photo`).toBe(true);
      }
      expect(photo.getAttribute('clip-path')).toBe(`url(#cut-${expected.id})`);
      expect(drawing.querySelector(`#cut-${expected.id} path`).getAttribute('d')).toBe(wedge(expected.id).getAttribute('d'));
      const crust = arcOf(portion(expected.id).querySelector('.crust').getAttribute('d').match(new RegExp(`^M${ARC}$`)));
      expect(crust.rx).toBeLessThan(RADIUS);
      expectArc(crust, expected, crust.rx);
    }
  });

  test('a price card is stuck on each of the six widest portions, with its short name and what it costs (R55)', () => {
    const cards = {
      es: [['Queso', '$41,66'], ['Tomate', '$41,26'], ['Caja', '$23,00'], ['Prepizza', '$21,40'], ['Albahaca', '$17,50'], ['Salsa', '$11,78']],
      en: [['Cheese', '$41.66'], ['Tomato', '$41.26'], ['Box', '$23.00'], ['Base', '$21.40'], ['Basil', '$17.50'], ['Sauce', '$11.78']]
    };
    for (const language of ['es', 'en']) {
      const shown = [...render(language).querySelectorAll('.pz-cut .pz-card')];
      expect(shown.map((card) => [card.firstChild.textContent, card.querySelector('b').textContent])).toEqual(cards[language]);
      // Left and top are shares of the drawing, which is 600 wide and tall.
      shown.forEach((card, index) => {
        const [x, y] = [card.style.left, card.style.top].map((share) => Number.parseFloat(share) * 6);
        const { id, start, end } = PORTIONS[index];
        expect(bearing(x, y), id).toBeGreaterThan(start);
        expect(bearing(x, y), id).toBeLessThan(end);
        expect(distance(x, y), id).toBeGreaterThan(0);
        expect(distance(x, y), id).toBeLessThan(RADIUS);
      });
    }
  });
});

describe('the totals of the bill of Pyzza!', () => {
  test('each label reads as it is written, and only the one with a note goes on to say it (R55)', () => {
    const labels = {
      es: ['Hacerla cuesta', 'Con un margen de 200 %', 'En la carta redondeado a los $50 más cercanos'],
      en: ['Making it costs', 'With a 200% margin', 'On the menu rounded to the nearest $50']
    };
    for (const language of ['es', 'en']) {
      const shown = [...render(language).querySelectorAll('.pz-totals dt')].map((node) => node.textContent.replaceAll('\u00a0', ' '));
      expect(shown).toEqual(labels[language]);
    }
  });
});

describe('the menu of Pyzza! before its module answers, as with scripts off', () => {
  test('flour is picked, the six ingredients and the slider are disabled, there is no way back to take and nothing is announced (R55)', () => {
    const board = render().querySelector('[data-role="prices"]');
    const radios = [...board.querySelectorAll('[name="supply"]')];
    expect(radios.map((radio) => [radio.value, radio.checked, radio.disabled])).toEqual(
      ['flour', 'potato', 'tomato', 'lemon', 'yeast', 'olive'].map((id) => [id, id === 'flour', true]));
    expect(board.querySelector('[data-role="price"]').disabled).toBe(true);
    expect(board.querySelector('[data-role="reset"]').hidden).toBe(true);
    expect(board.querySelector('[data-role="announced"]').textContent).toBe('');
  });
});
