import test from 'node:test';
import assert from 'node:assert/strict';
import { PANELS, PROFILE, externalLinks, margaritaReceipt, panel, panelStrings, pesos, salePrice, technologies } from '../../src/core/panels.mjs';
import { projectPage } from '../../src/core/pages.mjs';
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

test('technologies lists every stack, language and skill item once, as each language names it', () => {
  const own = { es: ['Redes', 'Reparación de PC', 'Diseño con IA'], en: ['Networking', 'PC repair', 'AI-assisted design'] };
  for (const language of ['es', 'en']) {
    const names = technologies(language);
    assert.equal(new Set(names).size, names.length);
    for (const name of ['React', 'ESP32', 'KiCad', 'Node.js', 'Flask', 'Python', 'HTML / CSS', 'Playwright', 'PostgreSQL', 'SQLite', 'bcachefs', 'Puppeteer', ...own[language]]) {
      assert.ok(names.includes(name), `${language}: ${name}`);
    }
  }
  assert.equal(technologies('es').length, technologies('en').length);
});

test('R5 (S3, S4): external links are the GitHub profile, the public repository, the live site and the course pages, six and no playlist', () => {
  assert.deepEqual(externalLinks(), [
    panel('disparate').live.href,
    panel('ventiladores').link,
    ...panel('formacion').courses.map((course) => course.link).filter(Boolean),
    PROFILE.github
  ]);
  assert.equal(externalLinks().length, 6);
  for (const url of externalLinks()) assert.match(url, /^https:\/\//);
  assert.ok(!externalLinks().some((url) => url.includes('youtube.com')), 'the playlists are linked by the project page only');
});

test('the profile holds name, email and GitHub, with no phone', () => {
  assert.deepEqual(Object.keys(PROFILE), ['name', 'email', 'github']);
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.match(panel('contacto').lead.es, /^25 años en el mundo de las PC\. Integro hardware, software e IA, del cliente a la solución\.$/);
});

test('R62: the hero states three facts, in order and in both languages', () => {
  assert.deepEqual(panel('hero').facts, [
    { value: { es: '+20 años', en: '20+ years' }, label: { es: 'de programación autodidacta', en: 'of programming, self-taught' } },
    { value: { es: '4 sistemas', en: '4 systems' }, label: { es: 'usados por estudiantes de la Universidad de La Plata', en: 'used by students at the University of La Plata' } },
    { value: { es: 'Open source', en: 'Open source' }, label: { es: 'Neurohogar, herramientas para hogares neurodivergentes', en: 'Neurohogar, tools for neurodivergent homes' } }
  ]);
});

test('R27 (S12): the pizza venture is titled with the app name, untranslated, with no highlighted word', () => {
  const venture = panel('pyzza');
  assert.deepEqual(venture.title, { es: 'Pyzza!', en: 'Pyzza!' });
  assert.equal(venture.highlight, undefined);
});


test('R27, R34 (S18): the pizza venture keeps its label and its lead is the short one of R34', () => {
  const venture = panel('pyzza');
  assert.deepEqual(venture.eyebrow, { es: 'Gastronomía · Negocio propio · 2018–2022', en: 'Food · My own business · 2018–2022' });
  assert.deepEqual(venture.lead, {
    es: 'Pizzas veganas con quesos vegetales propios en La Plata. Para fijar precios reales creé Pyzza!, mi app de costeo con mermas, sub-recetas y gas de horno.',
    en: 'Vegan pizzas with house-made plant cheeses in La Plata. To set real prices I built Pyzza!, my costing app with trim waste, sub-recipes and oven gas.'
  });
});

test('R27, R58 (S16, S17, S19, S21): one capture, the costing headed "Costeo · Margarita", one page button and nothing else', () => {
  const venture = panel('pyzza');
  assert.deepEqual(venture.app, {
    src: 'assets/site/pyzza-margarita.webp',
    alt: { es: 'Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio', en: 'Cost of the Margarita pizza: ingredients, preparations, baking and price' },
    caption: { es: 'Costeo · Margarita', en: 'Costing · Margarita' }
  });
  assert.deepEqual(venture.page, { href: 'pyzza/', label: { es: 'Continuar leyendo →', en: 'Continue reading →' } });
  for (const gone of ['bullets', 'stack', 'tags', 'shots', 'receipt', 'polaroids', 'link']) assert.equal(venture[gone], undefined, gone);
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

test('R27, R55 (S22, S72): the Margarita receipt follows the app order and its figures close as the app costed them', () => {
  const receipt = margaritaReceipt();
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

test('R27, R55 (S22, S72): the receipt is printed under the cards of the Pyzza! page\'s rules section, not on the panel', () => {
  const rules = projectPage('pyzza').sections.find((section) => section.id === 'gates');
  assert.deepEqual(rules.receipt, margaritaReceipt());
  assert.equal(panel('pyzza').receipt, undefined);
});

const WORKSHOP = 'https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym';
const COC = 'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_';
const centroCourses = () => projectPage('centro-estudiantes').sections.find((section) => section.id === 'lessons').courses;

test('R29 (S23): the Student Union keeps its title, its label spans 2023–2024 and it has no place, note or chips', () => {
  const union = panel('centro-estudiantes');
  assert.deepEqual(union.title, { es: 'Centro de Estudiantes', en: 'Student Union' });
  assert.deepEqual(union.eyebrow, { es: 'UNLP · CEFI · 2023–2024', en: 'UNLP · CEFI · 2023–2024' });
  for (const gone of ['place', 'note', 'tags', 'stack']) assert.equal(union[gone], undefined, gone);
});

test('R29 (S24, S25, S27): the Student Union poster: its photo, its short lead, two figures and the story button', () => {
  const union = panel('centro-estudiantes');
  assert.deepEqual(union.lead, {
    es: 'Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé el software que usaron los estudiantes.',
    en: 'I presided over the UNLP Computer Science Student Union (CEFI) in 2024, taught recorded open classes and built the tools students used.'
  });
  assert.deepEqual(union.stats.map(({ value, label }) => [value.es, label.es, value.en, label.en]), [
    ['61,92 %', 'de los votos en 2023', '61.92%', 'of the vote in 2023'],
    ['+3.500', 'vistas en clases abiertas', '3,500+', 'views on open classes']
  ]);
  assert.deepEqual(union.photos, ['assets/site/centro-estudiantes.webp']);
  assert.deepEqual(union.page, { href: 'centro-estudiantes/', label: { es: 'Ver la historia →', en: 'Read the story →' } });
});

test('R29, R56 (S26, S28, S74, S75): the two courses, the workshop first, live on the project page; the panel has no course, frame or playlist', () => {
  assert.deepEqual(centroCourses().map(({ title, meta, link }) => ({ title, meta, link })), [
    { title: { es: 'Taller Fullstack con React', en: 'Fullstack workshop with React' }, meta: { es: '5 clases · 10 h · 2023', en: '5 classes · 10 h · 2023' }, link: WORKSHOP },
    { title: { es: 'Organización de Computadoras', en: 'Computer Organization' }, meta: { es: '3 prácticas · ingreso 2023', en: '3 practice classes · 2023 intake' }, link: COC }
  ]);
  const union = panel('centro-estudiantes');
  for (const gone of ['lessons', 'link', 'shots']) assert.equal(union[gone], undefined, gone);
  assert.doesNotMatch(JSON.stringify(union), /youtube|clase-/);
});

test('R29, R56 (S29, S74): nine self-hosted class frames on the project page, each with its description and caption in both languages', () => {
  const [workshop, coc] = centroCourses();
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

test('R57, R58 (S39, S76–S78): the Menú panel: its label, short lead, one phone capture, its page and no bullets, tags or outside link', () => {
  const menu = panel('menu');
  assert.deepEqual(menu.eyebrow, { es: 'Software · Proyecto propio · 2026', en: 'Software · My own project · 2026' });
  assert.equal(menu.chapter, 'software');
  assert.deepEqual(menu.shots.map(({ src, alt, caption }) => [src, alt.es, caption.es]), [
    ['assets/site/menu-receta.webp', 'Receta abierta con ingredientes, porciones, carbohidratos por porción y nota', 'Receta · todos sus datos']
  ]);
  assert.deepEqual(menu.page, { href: 'menu/', label: { es: 'Explorar la app →', en: 'Explore the app →' } });
  for (const gone of ['bullets', 'tags', 'stack', 'link']) assert.equal(menu[gone], undefined, gone);
  assert.doesNotMatch(JSON.stringify(menu), /github|menu\.reimon\.dev/);
});

test('R18: a panel with a project page has the name of its page, and the replaced names are gone', () => {
  const paged = PANELS.filter((item) => item.page);
  assert.equal(paged.length, 10);
  for (const item of paged) assert.equal(item.page.href, `${item.id}/`);
  for (const old of ['proyectos', 'neurohogar', 'leadership', 'pizzas']) assert.ok(!PANELS.some(({ id }) => id === old), old);
});
