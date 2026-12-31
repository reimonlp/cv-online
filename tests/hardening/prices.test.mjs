// The menu of Pyzza!'s page brought to life by the page's own entry point: what is announced, where the focus goes, what
// every way back leaves, and the portions of the bill that are pulled out (R55). The rules of the costing are core/costing's.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';

const { prices, bill } = projectPage('pyzza');
const { says } = prices;
const REGIONS = '[aria-live], [role="status"]';

const open = async () => {
  const { window } = new JSDOM(readFileSync('pyzza/index.html', 'utf8'), { url: 'https://reimon.dev/es/pyzza/', pretendToBeVisual: true });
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
  await import('../../src/pages/pyzza.mjs');
  const said = () => observer.takeRecords().map(({ target }) => (target.nodeType === 1 ? target : target.parentElement).closest(REGIONS)?.textContent).filter((text) => text !== undefined);

  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const fire = (node, type) => node.dispatchEvent(new window.Event(type, { bubbles: true }));
  const pick = (id) => document.querySelector(`[name="supply"][value="${id}"]`).click();
  const drag = (value) => { find('price').value = value; fire(find('price'), 'input'); };
  const release = () => fire(find('price'), 'change');
  const move = (id, value) => { pick(id); drag(value); release(); };
  const show = (persisted) => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted }));
  const read = () => {
    const slider = find('price');
    return {
      picked: document.querySelector('[name="supply"]:checked').value,
      supplies: [...document.querySelectorAll('[data-supply]')].map((node) => node.textContent).join(' '),
      now: `${find('price-now').textContent} ${find('price-pack').textContent}`,
      slider: [slider.min, slider.value, slider.max, slider.getAttribute('aria-label'), slider.getAttribute('aria-valuetext')].join(' | '),
      at: Number.parseFloat(slider.style.getPropertyValue('--at')),
      costs: [...document.querySelectorAll('[data-cost]')].map((node) => node.textContent).join(' '),
      menu: [...document.querySelectorAll('[data-dish] b')].map((node) => node.textContent).join(' '),
      moved: [...document.querySelectorAll('.moved')].map((node) => node.dataset.supply ?? node.dataset.cost ?? node.dataset.dish).join(' '),
      sentence: find('summary').textContent,
      reset: !find('reset').hidden,
      announced: find('announced').textContent
    };
  };
  return { document, window, find, pick, drag, release, move, show, read, said, focused, listening, press: (role) => find(role).click() };
};

const MENU_2021 = '$500 $550 $550 $550 $550 $600 $600 $600 $600 $600 $650';
const arrival = (language = 'es') => ({
  picked: 'flour',
  supplies: '$45 $48 $98 $150 $385 $290',
  now: { es: '$45 Harina, el kilo', en: '$45 Flour, a kilo' }[language],
  slider: { es: '23 | 45 | 135 | Harina | $45 el kilo', en: '23 | 45 | 135 | Flour | $45 a kilo' }[language],
  at: expect.closeTo(100 * 22 / 112, 3),
  costs: { es: '$21,40 $41,66 $166,82', en: '$21.40 $41.66 $166.82' }[language],
  menu: MENU_2021,
  moved: '',
  sentence: says.start[language],
  reset: false,
  announced: ''
});

afterEach(() => vi.unstubAllGlobals());

describe('the menu of Pyzza! as it arrives and as a price moves', () => {
  test('its module answers the controls and changes nothing the page was drawn with (R55)', async () => {
    const markup = new JSDOM(readFileSync('pyzza/index.html', 'utf8'));
    expect(markup.window.document.querySelector('[data-role="price"]'), 'the source page holds no menu: the build draws it').toBeNull();
    const visit = await open();
    expect(visit.read()).toEqual(arrival());
    expect(visit.document.querySelectorAll('[data-role="prices"] :disabled')).toHaveLength(0);
    expect(visit.said()).toEqual([]);
  });

  test('each ingredient brings its own ends, price and pack, and the ones moved stay moved (R55)', async () => {
    const visit = await open();
    visit.move('flour', 135);
    for (const { id, name, pack, price, lowest, highest } of prices.supplies.slice(1)) {
      visit.pick(id);
      expect(visit.read()).toMatchObject({ picked: id, now: `$${price} ${name.es}, ${pack.es}`, slider: `${lowest} | ${price} | ${highest} | ${name.es} | $${price} ${pack.es}`, supplies: '$135 $48 $98 $150 $385 $290' });
    }
    visit.move('tomato', 294);
    expect(visit.read()).toMatchObject({ costs: '$43,90 $41,66 $271,85', at: 100, reset: true, sentence: says.all.es });
    expect(visit.read().menu.split(' ')[0]).toBe('$800');
  });

  test('only what differs from 2021 is marked, and a price taken back by hand has not moved (R55)', async () => {
    const visit = await open();
    visit.move('tomato', 105);
    expect(visit.read()).toMatchObject({ moved: 'tomato margarita tomate-ajo', sentence: says.one.es, reset: true });
    visit.drag(98);
    visit.release();
    expect(visit.read()).toEqual({ ...arrival(), picked: 'tomato', now: '$98 Tomate, el kilo', slider: '49 | 98 | 294 | Tomate | $98 el kilo', at: expect.closeTo(20, 3), announced: says.start.es });
  });

  test('the sentence tells no price, one, several and all of them (R55)', async () => {
    const visit = await open();
    for (const [value, sentence] of [[46, says.same.es], [23, 'Cambian 4 de las 11 pizzas.'], [108, 'Cambian 10 de las 11 pizzas.'], [109, says.all.es], [45, says.start.es]]) {
      visit.drag(value);
      expect(visit.read().sentence, `flour at $${value}`).toBe(sentence);
    }
  });
});

describe('what the menu of Pyzza! announces', () => {
  test('a drag says nothing until it is let go, and picking an ingredient nothing at all (R55)', async () => {
    const visit = await open();
    for (const value of [60, 80, 109]) visit.drag(value);
    expect(visit.said()).toEqual([]);
    visit.release();
    expect(visit.said()).toEqual([says.all.es]);
    visit.pick('lemon');
    expect(visit.said()).toEqual([]);
  });

  test('picking an ingredient is not a move: before any price has moved it says nothing either (R55)', async () => {
    const visit = await open();
    for (const { id } of prices.supplies.slice(1)) visit.pick(id);
    expect(visit.said()).toEqual([]);
    expect(visit.read().announced).toBe('');
  });

  test('with the keys each press ends a move, and only a new sentence is said (R55)', async () => {
    const visit = await open();
    const said = [46, 47, 48, 49, 50, 49, 48].flatMap((value) => { visit.move('flour', value); return visit.said(); });
    expect(said).toEqual([says.same.es, says.one.es, says.same.es]);
  });

  test('going back to 2021 is said, keeps the ingredient picked and takes the focus to the slider, without holding the page still (R55)', async () => {
    const visit = await open();
    visit.move('tomato', 294);
    visit.said();
    visit.focused.length = 0;
    visit.press('reset');
    expect(visit.said()).toEqual([says.start.es]);
    expect(visit.focused).toEqual([['price', undefined]]);
    expect(visit.read()).toMatchObject({ picked: 'tomato', menu: MENU_2021, moved: '', reset: false });
  });
});

describe('every way back to the menu of Pyzza!', () => {
  test('Back brings it as on arrival, with nothing left to announce, and it answers (R55)', async () => {
    const visit = await open();
    visit.move('olive', 870);
    visit.said();
    visit.show(true);
    expect(visit.read()).toEqual(arrival());
    expect(visit.said().filter(Boolean)).toEqual([]);
    visit.move('flour', 46);
    expect(visit.said()).toEqual([says.same.es]);
  });

  test('the page shown for the first time leaves what the visitor has moved (R55)', async () => {
    const visit = await open();
    visit.move('tomato', 294);
    const before = visit.read();
    visit.show(false);
    expect(visit.read()).toEqual(before);
  });

  test('each redraw leaves a menu as on arrival that says nothing, and one listener of the page being shown (R55)', async () => {
    const visit = await open();
    expect(visit.listening.size).toBe(1);
    for (const language of ['en', 'es', 'en']) {
      visit.move('tomato', 294);
      visit.said();
      visit.press('language-toggle');
      expect([visit.document.documentElement.lang, visit.listening.size, visit.said()]).toEqual([language, 1, []]);
      expect(visit.read()).toEqual(arrival(language));
    }
    visit.move('flour', 46);
    expect(visit.said()).toEqual([says.same.en]);
    visit.show(true);
    expect(visit.read()).toEqual(arrival('en'));
  });
});

describe('the bill of Pyzza! and its pizza', () => {
  test('a line and its portion are pulled out together, one at a time, until the pointer leaves the bill (R55)', async () => {
    const visit = await open();
    const { document, window } = visit;
    const pointed = () => [...document.querySelectorAll('.pointed')].map((node) => node.dataset.portion);
    const over = (node) => node.dispatchEvent(new window.Event('pointerover', { bubbles: true }));
    for (const { id } of bill.portions) {
      for (const node of [document.querySelector(`dl [data-portion="${id}"] dt`), document.querySelector(`svg [data-portion="${id}"] path`)]) {
        over(node);
        expect(pointed()).toEqual([id, id]);
      }
    }
    over(document.querySelector('.pz-totals dt'));
    expect(pointed()).toEqual([]);
    over(document.querySelector('dl [data-portion="gas"] dd'));
    document.querySelector('[data-role="bill"]').dispatchEvent(new window.Event('pointerleave'));
    expect(pointed()).toEqual([]);
  });
});
