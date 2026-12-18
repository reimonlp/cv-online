import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, externalLinks, panel, panelStrings, pesos, salePrice, technologies } from '../../src/core/panels.mjs';
import { hasForbiddenText } from '../../src/core/rules.mjs';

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

test('external links are the GitHub profile, the public repositories, the live site, the class playlists and the course pages', () => {
  assert.deepEqual(externalLinks(), [
    panel('disparate').live.href,
    panel('ventiladores').link,
    ...panel('leadership').lessons.map((course) => course.link),
    ...panel('formacion').courses.map((course) => course.link).filter(Boolean),
    PROFILE.github
  ]);
  for (const url of externalLinks()) assert.match(url, /^https:\/\//);
});

test('the profile holds name, email and GitHub, with no phone', () => {
  assert.deepEqual(Object.keys(PROFILE), ['name', 'email', 'github']);
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.match(panel('contacto').lead.es, /^25 años en el mundo de las PC\. Integro hardware, software e IA, del cliente a la solución\.$/);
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
    es: 'Elaboré y vendí pizzas veganas en La Plata, con quesos vegetales de producción propia: Paparella de papa, mozzarella de girasol y queso de maní. Para fijar sus precios con datos reales, desarrollé Pyzza!, una aplicación propia que calcula el costo de cada receta.',
    en: 'I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own production: potato Paparella, sunflower mozzarella and peanut cheese. To set their prices on real figures, I built Pyzza!, my own application that calculates the cost of every recipe.'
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

const WORKSHOP = 'https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym';
const COC = 'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_';

test('R29 (S14): the Student Union keeps its title, its label spans 2023–2024 and it has no place or note', () => {
  const leadership = panel('leadership');
  assert.deepEqual(leadership.title, { es: 'Centro de Estudiantes', en: 'Student Union' });
  assert.deepEqual(leadership.eyebrow, { es: 'UNLP · CEFI · 2023–2024', en: 'UNLP · CEFI · 2023–2024' });
  assert.equal(leadership.tags.length, 3);
  assert.equal(leadership.place, undefined);
  assert.equal(leadership.note, undefined);
});

test('R29 (S15): the Student Union lead states the presidency, the open classes and their view count', () => {
  assert.deepEqual(panel('leadership').lead, {
    es: 'Ganamos la elección con mi equipo y presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI). También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas.',
    en: "My team and I won the election, and in 2024 I presided over the Computer Science School Student Union (CEFI). I also taught open classes, recorded on the group's channel: over 3,500 views."
  });
});

test('R29 (S2, S14): two courses, the workshop first, each with its title, meta and playlist; the panel itself links nowhere', () => {
  const leadership = panel('leadership');
  assert.deepEqual(leadership.lessons.map(({ title, meta, link }) => ({ title, meta, link })), [
    { title: { es: 'Taller Fullstack con React', en: 'Fullstack workshop with React' }, meta: { es: '5 clases · 10 h · 2023', en: '5 classes · 10 h · 2023' }, link: WORKSHOP },
    { title: { es: 'Organización de Computadoras', en: 'Computer Organization' }, meta: { es: '3 prácticas · ingreso 2023', en: '3 practice classes · 2023 intake' }, link: COC }
  ]);
  assert.equal(leadership.link, undefined);
});

test('R29 (S4, S15): nine self-hosted class frames, each with its description and caption in both languages', () => {
  const [workshop, coc] = panel('leadership').lessons;
  const frames = (course) => course.shots.map(({ src, alt, caption }) => [src, alt.es, alt.en, caption.es, caption.en]);
  assert.deepEqual(frames(workshop), [
    ['assets/site/clase-git-ramas.webp', 'Ramas de git dibujadas en clase', 'Git branches drawn in class', 'Git', 'Git'],
    ['assets/site/clase-git-flujo.webp', 'Del archivo al repositorio: stage, commit y push', 'From file to repository: stage, commit and push', 'Commits', 'Commits'],
    ['assets/site/clase-css-cajas.webp', 'HTML y CSS con el resultado al lado', 'HTML and CSS with the result beside it', 'CSS', 'CSS'],
    ['assets/site/clase-websocket.webp', 'Upgrade de HTTP a WebSocket entre cliente y servidor', 'HTTP upgraded to WebSocket between client and server', 'WebSocket', 'WebSocket'],
    ['assets/site/clase-socketio.webp', 'Servidor de chat con Express y socket.io, comentado línea por línea', 'Chat server with Express and socket.io, commented line by line', 'socket.io', 'socket.io']
  ]);
  assert.deepEqual(frames(coc), [
    ['assets/site/clase-binario.webp', 'Binario a decimal: cada bit por su potencia de 2', 'Binary to decimal: each bit times its power of 2', 'Binario', 'Binary'],
    ['assets/site/clase-compuertas.webp', 'Tablas de verdad de las compuertas lógicas', 'Truth tables of the logic gates', 'Compuertas', 'Gates'],
    ['assets/site/clase-nand.webp', 'AND, OR y NOT hechas solo con NAND', 'AND, OR and NOT built only from NAND', 'NAND', 'NAND'],
    ['assets/site/clase-memoria.webp', 'Memoria que necesita una terminal, en bits y bytes', 'Memory a terminal needs, in bits and bytes', 'Memoria', 'Memory']
  ]);
});

test('R5 (S2): the two playlists sit among the external links in page order, after the fan controller repository', () => {
  const links = externalLinks();
  assert.equal(links.length, 8);
  assert.deepEqual(links.slice(links.indexOf(panel('ventiladores').link), links.indexOf(panel('ventiladores').link) + 3),
    [panel('ventiladores').link, WORKSHOP, COC]);
});

test('R57 (S3–S9): the Menú panel: its label, five bullets with heads, eight tags, two phone captures, its page and no outside link', () => {
  const menu = panel('menu');
  assert.deepEqual(menu.eyebrow, { es: 'Software · Proyecto propio · 2026', en: 'Software · My own project · 2026' });
  assert.equal(menu.chapter, 'software');
  assert.equal(menu.bullets.length, 5);
  for (const bullet of menu.bullets) for (const text of [bullet.es, bullet.en]) assert.match(text, /^[^:]+: /);
  assert.match(menu.bullets[4].es, /^En desarrollo: /);
  assert.equal(menu.tags.length, 8);
  assert.deepEqual(menu.shots.map((shot) => shot.src), ['assets/site/menu-recetas.webp', 'assets/site/menu-receta.webp']);
  assert.equal(menu.page.href, 'menu/');
  assert.equal(menu.link, undefined);
  assert.doesNotMatch(JSON.stringify({ ...menu, app: undefined }), /github|menu\.reimon\.dev/);
});
