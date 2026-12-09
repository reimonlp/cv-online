import test from 'node:test';
import assert from 'node:assert/strict';
import { PANELS, PROFILE, externalLinks, panel, panelStrings, pesos, salePrice, technologies } from '../../src/core/panels.mjs';
import { hasForbiddenText } from '../../src/core/rules.mjs';

test('the one-pager has the approved panels in order', () => {
  assert.deepEqual(PANELS.map((panel) => panel.id), [
    'hero', 'turnero', 'neurohogar', 'bdd-pipeline', 'proyectos', 'ventiladores', 'reibot', 'cinema',
    'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas', 'conocimientos', 'formacion', 'contacto'
  ]);
});

test('every string is translated and none states a forbidden or dropped fact', () => {
  for (const { es, en } of panelStrings()) {
    assert.ok(es && en, `missing translation: ${es || en}`);
    for (const text of [es, en]) {
      assert.equal(hasForbiddenText(text), false, text);
      assert.doesNotMatch(text, /\bPHP\b|Clojure|27[- ](celdas|cell)|Mate Tinta|SI208/i);
    }
  }
});

test('technologies lists every stack, language and skill item once', () => {
  const names = technologies();
  assert.equal(new Set(names).size, names.length);
  for (const name of ['React', 'ESP32-C3', 'KiCad', 'Node.js', 'Flask', 'Python', 'HTML / CSS', 'Playwright']) {
    assert.ok(names.includes(name), name);
  }
});

test('external links are the GitHub profile, the public repositories and the course pages', () => {
  assert.deepEqual(externalLinks(), [
    panel('neurohogar').link,
    panel('ventiladores').link,
    panel('curso-inicial').link,
    ...panel('formacion').courses.map((course) => course.link).filter(Boolean),
    PROFILE.github
  ]);
  for (const url of externalLinks()) assert.match(url, /^https:\/\//);
});

test('the profile holds name, email and GitHub, with no phone', () => {
  assert.deepEqual(Object.keys(PROFILE), ['name', 'email', 'github']);
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.match(panel('contacto').lead.es, /^Unos 25 años en el mundo de las PC\. Integro hardware, software e IA, del cliente a la solución\.$/);
});

test('R27 (S12): the pizza venture is titled with the app name, untranslated, with no highlighted word', () => {
  const pizzas = panel('pizzas');
  assert.deepEqual(pizzas.title, { es: 'Pyzza!', en: 'Pyzza!' });
  assert.equal(pizzas.highlight, undefined);
});

test('R27 (S11, S14): the pizza venture keeps its label and tells the business that Pyzza! priced', () => {
  const pizzas = panel('pizzas');
  assert.deepEqual(pizzas.eyebrow, { es: 'Gastronomía · Negocio propio · 2018–2022', en: 'Food · My own business · 2018–2022' });
  assert.deepEqual(pizzas.lead, {
    es: 'Hacía y vendía pizzas veganas en La Plata, con quesos vegetales propios: Paparella de papa, mozzarella de girasol y queso de maní. Para ponerles precio sin adivinar, programé Pyzza!.',
    en: 'I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own: potato Paparella, sunflower mozzarella and peanut cheese. To price them without guessing, I built Pyzza!.'
  });
});

test('R27 (S15): five benefit bullets, each "Head: detail", the fourth with flour and eleven pizzas', () => {
  const { bullets } = panel('pizzas');
  assert.deepEqual(bullets.map((bullet) => bullet.es), [
    'El costo real de cada pizza: suma sus ingredientes, sus preparaciones, la caja y el gas de sus minutos de horno.',
    'Recetas dentro de recetas: la Paparella o la prepizza tienen su propio costo por unidad y entran en cualquier pizza.',
    'Lo que se tira también se paga: cada ingrediente lleva su merma, como la cebolla, que rinde 80 %.',
    'Un precio cambia y todo se recalcula: cargás la harina nueva y se actualizan las once pizzas, con cada precio fechado.',
    'Lista para vender: margen configurable, precio redondeado a $50 y una carta pública con foto y precio.'
  ]);
  assert.deepEqual(bullets.map((bullet) => bullet.en), [
    'The real cost of every pizza: it adds up its ingredients, its preparations, the box and the gas for its minutes in the oven.',
    'Recipes inside recipes: Paparella or the pizza base have their own cost per unit and go into any pizza.',
    'What gets thrown away is paid for too: every ingredient carries its trim waste, like onion, which yields 80%.',
    'One price changes and everything follows: enter the new flour price and all eleven pizzas update, every price dated.',
    'Ready to sell: an adjustable margin, prices rounded to $50 and a public menu with photo and price.'
  ]);
  for (const bullet of bullets) {
    for (const text of [bullet.es, bullet.en]) assert.equal(text.split(': ').length, 2, `one head and one detail: ${text}`);
  }
});

test('R27 (S16): an amount in pesos has a decimal comma in Spanish and a decimal point in English', () => {
  assert.deepEqual(pesos(67.92), { es: '$67,92', en: '$67.92' });
  assert.deepEqual(pesos(23), { es: '$23,00', en: '$23.00' });
  assert.deepEqual(pesos(500, 0), { es: '$500', en: '$500' });
});

test('R27 (S16): the sale price adds the gas to the cost, applies the margin and rounds to the nearest $50', () => {
  assert.deepEqual(salePrice({ cost: 165.76, gas: 1.06, margin: 200 }), { withMargin: 500.46, price: 500 });
  assert.deepEqual(salePrice({ cost: 100, gas: 0, margin: 26 }), { withMargin: 126, price: 150 });
  assert.deepEqual(salePrice({ cost: 100, gas: 0, margin: 24 }), { withMargin: 124, price: 100 });
});

test('R27 (S16): the Margarita receipt follows the app order and its figures close as the app costed them', () => {
  const { receipt } = panel('pizzas');
  assert.deepEqual(receipt.title, { es: 'Margarita · costo real', en: 'Margarita · real cost' });
  assert.deepEqual(receipt.note, { es: 'Redondeado a $50 · precios de 2021', en: 'Rounded to $50 · Argentine pesos, 2021 prices' });
  assert.deepEqual(receipt.rows.map((row) => [row.label.es, row.value.es]), [
    ['Ingredientes (5)', '$67,92'], ['Preparaciones (3)', '$74,84'], ['Caja', '$23,00'], ['Costo', '$165,76'],
    ['Gas · 20 min de horno', '$1,06'], ['Con margen de 200 %', '$500,46'], ['Precio de venta', '$500']
  ]);
  assert.deepEqual(receipt.rows.map((row) => [row.label.en, row.value.en]), [
    ['Ingredients (5)', '$67.92'], ['Preparations (3)', '$74.84'], ['Box', '$23.00'], ['Cost', '$165.76'],
    ['Gas · 20 oven minutes', '$1.06'], ['With a 200% margin', '$500.46'], ['Sale price', '$500']
  ]);
  const [ingredients, preparations, box, cost, gas, withMargin, price] = receipt.rows.map((row) => row.amount);
  assert.equal(Math.round((ingredients + preparations + box) * 100) / 100, cost);
  assert.deepEqual(salePrice({ cost, gas, margin: 200 }), { withMargin, price });
  assert.deepEqual(receipt.rows.map((row) => row.kind), [undefined, undefined, undefined, 'subtotal', undefined, undefined, 'total']);
});

test('R27 (S6, S19): the costing capture is the cropped Margarita, captioned Costeo, and the panel links nowhere', () => {
  const pizzas = panel('pizzas');
  assert.deepEqual(pizzas.app, {
    src: 'assets/site/pyzza-margarita.webp',
    alt: { es: 'Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio', en: 'Cost of the Margarita pizza: ingredients, preparations, baking and price' },
    caption: { es: 'Costeo', en: 'Costing' }
  });
  assert.deepEqual(pizzas.shots.map((shot) => shot.caption.es), ['Recetas', 'Preparaciones', 'Ingredientes']);
  assert.equal(pizzas.link, undefined);
  assert.deepEqual(pizzas.stack.map((name) => name.es), ['Python', 'Flask', 'MySQL']);
});

test('R25 (S10): each pizza polaroid has a description and a caption in both languages', () => {
  const { polaroids } = panel('pizzas');
  assert.deepEqual(polaroids.map((polaroid) => polaroid.caption.es), ['Brócoli y espinaca', 'Mi primera venta']);
  for (const { alt, caption } of polaroids) {
    assert.ok(alt?.es && alt?.en, 'a description in both languages');
    assert.notEqual(alt.es, caption.es);
  }
});
