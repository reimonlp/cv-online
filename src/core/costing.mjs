// How Pyzza! works out what a pizza costs, with the prices, recipes and settings of its last database (July 2021).
// Pure rules: the page draws them and its island works them out again with the prices the visitor sets.

// To the cent, a half going up, also one that a float holds a little under it ($2,175 is 217.49999999999997 cents).
const cents = (amount) => Math.round(Number((amount * 100).toFixed(6))) / 100;

// Gas is what the oven burns in an hour by its price.
const SETTINGS = { box: 23, margin: 200, step: 50, gasPerHour: 0.32 * 9.97 };

// The ingredients whose price the page lets move: the price of a pack, what it holds and the share left once trimmed.
export const INGREDIENTS = {
  flour: { price: 45, pack: 1000, yield: 100 },
  potato: { price: 48, pack: 1000, yield: 90 },
  tomato: { price: 98, pack: 1000, yield: 95 },
  lemon: { price: 150, pack: 1000, yield: 70 },
  yeast: { price: 385, pack: 200, yield: 100 },
  olive: { price: 290, pack: 500, yield: 100 }
};

// Recipes inside recipes: how many pizzas each preparation makes for, its minutes of heat, how much it takes of the
// ingredients above, and what the rest of them cost.
const PREPARATIONS = {
  base: { makes: 4, minutes: 60, uses: { flour: 1000 }, rest: 27.83 },
  sauce: { makes: 4, minutes: 0, uses: {}, rest: 47.13 },
  paparella: { makes: 4, minutes: 15, uses: { potato: 500, olive: 10, yeast: 30, lemon: 200 }, rest: 30.37 },
  peppers: { makes: 10, minutes: 20, uses: { olive: 50 }, rest: 325.9 },
  ratatouille: { makes: 4, minutes: 60, uses: { tomato: 500, olive: 50 }, rest: 230.63 },
  escabeche: { makes: 3, minutes: 30, uses: {}, rest: 204.19 },
  onion: { makes: 1, minutes: 20, uses: {}, rest: 60.03 },
  garlic: { makes: 8, minutes: 0, uses: { olive: 150 }, rest: 177.59 },
  bechamel: { makes: 6, minutes: 5, uses: { flour: 90 }, rest: 287.54 },
  cherry: { makes: 1, minutes: 10, uses: {}, rest: 20.48 }
};

// The menu, from the cheapest to make to the dearest, as the app lists it.
const usual = { base: 1, sauce: 1, paparella: 1 };
// What the Margarita carries whose price the page does not let move.
const TOPPINGS = { basil: 17.5, oregano: 2.96, salt: 0.4 };
const PIZZAS = {
  margarita: { minutes: 20, uses: { olive: 10, tomato: 400 }, rest: TOPPINGS.basil + TOPPINGS.oregano + TOPPINGS.salt, takes: usual },
  fugazza: { minutes: 15, uses: {}, rest: 28, takes: { base: 1, paparella: 1, onion: 1 } },
  ratatouille: { minutes: 20, uses: {}, rest: 0, takes: { ...usual, ratatouille: 1 } },
  espinaca: { minutes: 15, uses: {}, rest: 64.2, takes: { ...usual, cherry: 1 } },
  napolitana: { minutes: 15, uses: { olive: 5, tomato: 400 }, rest: 41.96, takes: usual },
  choclo: { minutes: 15, uses: {}, rest: 86, takes: { base: 1, sauce: 1, bechamel: 1 } },
  funghi: { minutes: 15, uses: {}, rest: 100.87, takes: usual },
  'tomate-ajo': { minutes: 15, uses: { tomato: 400 }, rest: 32.56, takes: { ...usual, garlic: 1 } },
  morrones: { minutes: 15, uses: {}, rest: 2.96, takes: { ...usual, garlic: 1, peppers: 2 } },
  escabeche: { minutes: 15, uses: {}, rest: 5.92, takes: { ...usual, escabeche: 1, garlic: 1 } },
  brocoli: { minutes: 15, uses: {}, rest: 40.96, takes: { ...usual, peppers: 1, garlic: 1 } }
};

export const MENU = Object.keys(PIZZAS);
// What each ingredient cost in 2021.
export const PRICES = Object.fromEntries(Object.entries(INGREDIENTS).map(([id, { price }]) => [id, price]));

// The price of an ingredient moves from half its 2021 price, rounded up, to three times it, in whole pesos.
export const priceRange = (id) => ({ lowest: Math.ceil(PRICES[id] / 2), highest: PRICES[id] * 3 });

// What some minutes of oven burn.
const gas = (minutes) => SETTINGS.gasPerHour * minutes / 60;
// What is used is paid with what is trimmed away.
const ingredientCost = (id, amount, prices) => cents(prices[id] / INGREDIENTS[id].pack * (amount * 100 / INGREDIENTS[id].yield));
const ingredientsCost = ({ uses, rest }, prices) => Object.entries(uses).reduce((sum, [id, amount]) => sum + ingredientCost(id, amount, prices), rest);

// What a pizza pays for the shares it takes of a preparation: its part of what the preparation takes, and its minutes whole
// and once, however many shares it takes.
export function preparationCost(id, prices, amount = 1) {
  const preparation = PREPARATIONS[id];
  return cents(ingredientsCost(preparation, prices) / preparation.makes * amount + gas(preparation.minutes));
}

// The price the app proposes for a cost: with the margin, to the cent, and then to the nearest $50, a half going up.
export function salePrice(cost) {
  const withMargin = cents(cost * (100 + SETTINGS.margin) / 100);
  return { withMargin, price: Math.round(withMargin / SETTINGS.step) * SETTINGS.step };
}

// What a pizza costs to make, its box and its oven included, and its price, which comes from the sum before it is rounded.
export function costing(id, prices = PRICES) {
  const pizza = PIZZAS[id];
  const taken = Object.entries(pizza.takes).reduce((sum, [preparation, amount]) => sum + preparationCost(preparation, prices, amount), 0);
  const cost = ingredientsCost(pizza, prices) + taken + SETTINGS.box + gas(pizza.minutes);
  return { cost: cents(cost), price: salePrice(cost).price };
}

// One of the costs the page shows beside the menu: the whole Margarita's, or a preparation's.
export const costToMake = (id, prices = PRICES) => (id === 'margarita' ? costing(id, prices).cost : preparationCost(id, prices));

// The ten costs the Margarita is made of, with the prices of 2021: each to the cent, as the app's costing lists them.
export function margaritaCosts() {
  const { uses, minutes } = PIZZAS.margarita;
  return {
    ...TOPPINGS,
    base: preparationCost('base', PRICES),
    sauce: preparationCost('sauce', PRICES),
    paparella: preparationCost('paparella', PRICES),
    tomato: ingredientCost('tomato', uses.tomato, PRICES),
    olive: ingredientCost('olive', uses.olive, PRICES),
    gas: cents(gas(minutes)),
    box: SETTINGS.box
  };
}

// A pizza cut by what each part costs (R55): every portion with where it starts and ends, in turns of the pizza, one after
// the other and each as wide as its amount.
export function cutByCost(portions) {
  const total = portions.reduce((sum, { amount }) => sum + amount, 0);
  let from = 0;
  return portions.map((portion) => {
    const start = from;
    from += portion.amount / total;
    return { ...portion, start, end: from };
  });
}

// Whether every ingredient is at its 2021 price.
export const asIn2021 = (prices) => Object.keys(PRICES).every((id) => prices[id] === PRICES[id]);

// The pizzas whose price at these prices of the ingredients is not that of 2021.
export const repriced = (prices) => MENU.filter((id) => costing(id, prices).price !== costing(id).price);

// What these prices do to the menu, as the page says it (R55): which of its sentences, and how many pizzas change price.
export function menuNews(prices) {
  if (asIn2021(prices)) return { says: 'start', count: 0 };
  const count = repriced(prices).length;
  return { says: count === 0 ? 'same' : count === 1 ? 'one' : count === MENU.length ? 'all' : 'many', count };
}
