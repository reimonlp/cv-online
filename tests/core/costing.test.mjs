import test from 'node:test';
import assert from 'node:assert/strict';
import { INGREDIENTS, MENU, PRICES, costToMake, costing, preparationCost, priceRange, salePrice } from '../../src/core/costing.mjs';

// R55 "Pyzza! costing": every number here is the spec's, or worked out by hand from its tables, never read from the code.
const costs = (prices) => Object.fromEntries(MENU.map((id) => [id, costing(id, prices).cost]));
const menu = (prices) => MENU.map((id) => costing(id, prices).price);
const MENU_2021 = [500, 550, 550, 550, 550, 600, 600, 600, 600, 600, 650];
const at = (changes) => ({ ...PRICES, ...changes });
// The pizzas whose price is not that of 2021.
const moved = (prices) => MENU.filter((id, place) => costing(id, prices).price !== MENU_2021[place]);
const LOWEST = { flour: 23, potato: 24, tomato: 49, lemon: 75, yeast: 193, olive: 145 };
const HIGHEST = { flour: 135, potato: 144, tomato: 294, lemon: 450, yeast: 1155, olive: 870 };

test('R55 (S12): six ingredients, each with its 2021 price, what its pack holds and what is left once trimmed', () => {
  assert.deepEqual(INGREDIENTS, {
    flour: { price: 45, pack: 1000, yield: 100 },
    potato: { price: 48, pack: 1000, yield: 90 },
    tomato: { price: 98, pack: 1000, yield: 95 },
    lemon: { price: 150, pack: 1000, yield: 70 },
    yeast: { price: 385, pack: 200, yield: 100 },
    olive: { price: 290, pack: 500, yield: 100 }
  });
  assert.deepEqual(PRICES, { flour: 45, potato: 48, tomato: 98, lemon: 150, yeast: 385, olive: 290 });
});

test('R55 (S12): the price of an ingredient goes from half its 2021 price, rounded up, to three times it', () => {
  for (const id of Object.keys(PRICES)) assert.deepEqual(priceRange(id), { lowest: LOWEST[id], highest: HIGHEST[id] }, id);
});

test('R55 (S14): what a pizza takes of each of the ten preparations, at the 2021 prices', () => {
  const expected = {
    base: 21.4, // ($45,00 + $27,83) / 4 + 60 min, $3,19
    sauce: 11.78, // $47,13 / 4
    paparella: 41.66, // ($26,67 + $5,80 + $57,75 + $42,86 + $30,37) / 4 + 15 min, $0,80
    peppers: 36.55, // ($29,00 + $325,90) / 10 + 20 min, $1,06
    ratatouille: 80.99, // ($51,58 + $29,00 + $230,63) / 4 + 60 min
    escabeche: 69.66, // $204,19 / 3 + 30 min, $1,60
    onion: 61.09, // $60,03 + 20 min
    garlic: 33.07, // ($87,00 + $177,59) / 8
    bechamel: 48.86, // ($4,05 + $287,54) / 6 + 5 min, $0,27
    cherry: 21.01 // $20,48 + 10 min, $0,53
  };
  for (const [id, cost] of Object.entries(expected)) assert.equal(preparationCost(id, PRICES), cost, id);
});

test('R55 (S14): an ingredient at its highest price moves the preparations that take it, by what they take, and no other', () => {
  const highest = {
    flour: { base: 43.9, bechamel: 50.21 },
    potato: { paparella: 54.99 },
    tomato: { ratatouille: 106.78 },
    lemon: { paparella: 63.09 },
    yeast: { paparella: 70.54 },
    olive: { paparella: 44.56, peppers: 42.35, ratatouille: 95.49, garlic: 54.82 }
  };
  const preparations = ['base', 'sauce', 'paparella', 'peppers', 'ratatouille', 'escabeche', 'onion', 'garlic', 'bechamel', 'cherry'];
  for (const [ingredient, expected] of Object.entries(highest)) {
    const prices = at({ [ingredient]: HIGHEST[ingredient] });
    const changed = preparations.filter((id) => preparationCost(id, prices) !== preparationCost(id, PRICES));
    assert.deepEqual(Object.fromEntries(changed.map((id) => [id, preparationCost(id, prices)])), expected, ingredient);
  }
});

test('R55 (S14): what the page shows as made is the whole Margarita or a preparation, with the prices given or those of 2021', () => {
  const read = (prices) => ['base', 'paparella', 'margarita'].map((id) => costToMake(id, prices));
  assert.deepEqual(read(), [21.4, 41.66, 166.82]);
  assert.deepEqual(read(at({ flour: 135 })), [43.9, 41.66, 189.32]);
});

test('R55 (S14): two shares of a preparation double what it takes and pay its minutes once', () => {
  // $70,98 + 20 min, $1,06; with the minutes twice it would be $73,11.
  assert.equal(preparationCost('peppers', PRICES, 2), 72.04);
});

test('R55 (S13, S14): the eleven pizzas from the cheapest to make to the dearest, with what each costs and its price in 2021', () => {
  assert.deepEqual(MENU, ['margarita', 'fugazza', 'ratatouille', 'espinaca', 'napolitana', 'choclo', 'funghi', 'tomate-ajo', 'morrones', 'escabeche', 'brocoli']);
  assert.deepEqual(costs(), {
    margarita: 166.82, fugazza: 175.95, ratatouille: 179.89, espinaca: 183.85, napolitana: 184.76, choclo: 191.84,
    funghi: 199.51, 'tomate-ajo': 205.53, morrones: 206.71, escabeche: 207.29, brocoli: 209.22
  });
  assert.deepEqual(menu(), MENU_2021);
  assert.deepEqual([costs(PRICES), menu(PRICES)], [costs(), menu()], 'with no prices given, those of 2021');
});

test('R55 (S15): one price moved from arrival moves the preparations, the Margarita and the menu as in the examples', () => {
  const only = (id, price) => MENU_2021.map((was, place) => (MENU[place] === id ? price : was));
  const examples = [
    [{ flour: 46 }, 21.65, 41.66, 167.07, MENU_2021],
    [{ tomato: 104 }, 21.4, 41.66, 169.35, MENU_2021],
    [{ tomato: 105 }, 21.4, 41.66, 169.77, only('tomate-ajo', 650)],
    [{ potato: 24 }, 21.4, 38.33, 163.49, [500, 500, 550, 550, 550, 600, 600, 600, 600, 600, 600]]
  ];
  for (const [change, base, cheese, margarita, prices] of examples) {
    const now = at(change);
    assert.deepEqual([preparationCost('base', now), preparationCost('paparella', now), costing('margarita', now).cost, menu(now)], [base, cheese, margarita, prices], JSON.stringify(change));
  }
  const [ten, eleven] = [108, 109].map((flour) => at({ flour }));
  assert.deepEqual([preparationCost('base', ten), costing('margarita', ten), moved(ten)], [37.15, { cost: 182.57, price: 550 }, MENU.filter((id) => id !== 'brocoli')]);
  assert.deepEqual([preparationCost('base', eleven), costing('margarita', eleven), moved(eleven)], [37.4, { cost: 182.82, price: 550 }, MENU]);
  assert.equal(costing('brocoli', eleven).price, 700);
});

test('R55 (S15): at each end of the six ranges the Margarita costs and is priced as in the table, and as many pizzas change', () => {
  const ends = {
    flour: [[161.32, 500, 4], [189.32, 550, 11]],
    potato: [[163.49, 500, 2], [180.15, 550, 8]],
    tomato: [[146.19, 450, 4], [249.35, 750, 4]],
    lemon: [[161.46, 500, 3], [188.25, 550, 10]],
    yeast: [[159.62, 500, 3], [195.7, 600, 10]],
    olive: [[163.2, 500, 1], [181.32, 550, 7]]
  };
  for (const [id, expected] of Object.entries(ends)) {
    const read = [LOWEST, HIGHEST].map((end) => {
      const prices = at({ [id]: end[id] });
      const { cost, price } = costing('margarita', prices);
      return [cost, price, moved(prices).length];
    });
    assert.deepEqual(read, expected, id);
  }
});

test('R55 (S15): the six at their lowest and at their highest, and two changes that add up', () => {
  assert.equal(costing('margarita', LOWEST).cost, 121.17);
  assert.deepEqual(menu(LOWEST), [350, 450, 450, 500, 400, 550, 550, 450, 550, 550, 550]);
  assert.equal(costing('margarita', HIGHEST).cost, 349.99);
  assert.deepEqual(menu(HIGHEST), [1050, 800, 950, 800, 1100, 650, 850, 1200, 1000, 950, 1000]);
  assert.deepEqual(costing('margarita', at({ flour: 135, tomato: 294 })), { cost: 271.85, price: 800 });
});

test('R55 (S14): the price comes from the sum before it is rounded to the cent', () => {
  // Three times $225,00 is $675, which would round to $700: the sum is a little under it.
  assert.deepEqual(costing('escabeche', at({ lemon: 398 })), { cost: 225, price: 650 });
  assert.equal(costing('escabeche', at({ lemon: 399 })).price, 700);
  assert.deepEqual([748, 749].map((olive) => costing('tomate-ajo', at({ olive })).price), [650, 700]);
});

test('R55 (S8, S14): a sale price is the cost with a 200% margin, to the cent, and then to the nearest $50, a half going up', () => {
  assert.deepEqual(salePrice(166.82), { withMargin: 500.46, price: 500 });
  assert.deepEqual([174.99, 175, 191.66, 191.67].map((cost) => salePrice(cost).price), [500, 550, 550, 600]);
  assert.deepEqual([174.99, 175].map((cost) => salePrice(cost).withMargin), [524.97, 525]);
  // Halves of a cent, $1,005, $1,695 and $2,175, which a float holds a little under or over them.
  assert.deepEqual([0.335, 0.565, 0.725].map((cost) => salePrice(cost).withMargin), [1.01, 1.7, 2.18]);
});
