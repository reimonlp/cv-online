import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { panel } from '../../src/core/panels.mjs';

const cvHtml = readFileSync(new URL('../../cv.html', import.meta.url), 'utf8');
const englishHtml = readFileSync(new URL('../../cv-en.html', import.meta.url), 'utf8');

// The list item of cv.html whose label is «Masajista profesional».
function masseurLine() {
  const item = cvHtml.match(/<li><strong>Masajista profesional:<\/strong>(.*?)<\/li>/s);
  assert.ok(item, 'cv.html has a masseur line');
  return item[1];
}

test('R26: the masseur line names Aguas Grandes as where the credential was obtained', () => {
  assert.equal(masseurLine().trim(), 'credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante).');
});

test('R26: the masseur line links nowhere', () => {
  assert.doesNotMatch(masseurLine(), /<a\b/);
});

// The card of cv.html titled «Emprendimiento propio de pizzas veganas», up to the next card.
function pizzaVentureEntry() {
  const entry = cvHtml.match(/<span class="entry-title">Emprendimiento propio de pizzas veganas<\/span>(.*?)<div class="card">/s);
  assert.ok(entry, 'cv.html has the pizza venture entry');
  return entry[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

test('R28 (S20): the pizza venture entry names what Pyzza! does', () => {
  const text = pizzaVentureEntry();
  for (const claim of ['Pyzza!', 'costo real', 'merma', 'recetas dentro de recetas', 'costo por unidad', 'caja', 'gas del horno',
    'fecha', 'recalculan', 'margen ajustable', 'redondeado a $50', 'carta pública', 'foto y precio', 'once pizzas']) {
    assert.ok(text.includes(claim), claim);
  }
});

test('R28 (S2, S20): the panel worked examples stay out of the CV', () => {
  const text = pizzaVentureEntry();
  for (const example of ['Margarita', '$500', '80 %', 'cebolla', 'harina']) assert.ok(!text.includes(example), example);
});

// The card of cv.html titled «Presidente — Centro de Estudiantes», as text, up to the next heading.
function presidencyEntry() {
  const entry = cvHtml.match(/<span>Presidente — Centro de Estudiantes<\/span>(.*?)<h2>/s);
  assert.ok(entry, 'cv.html has the presidency entry');
  return entry[1];
}

test('R30 (S17): the presidency entry names both courses of 2023, their technologies and the view count', () => {
  const text = presidencyEntry().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const claim of ['2023', 'fullstack', 'React', 'Git', 'HTML/CSS', 'WebSocket', 'socket.io', 'Express',
    'Organización de Computadoras', 'más de 3.500 vistas']) {
    assert.ok(text.includes(claim), claim);
  }
});

test('R30 (S17): the presidency entry links nowhere', () => {
  assert.doesNotMatch(presidencyEntry(), /<a\b/);
});

// The text of the card or mini-card of a CV whose title starts with `title`, up to the next card.
function entryText(title, html = cvHtml) {
  const entry = html.match(new RegExp(`<span(?: class="entry-title")?>${title}(.*?)<div class="(?:mini-)?card`, 's'));
  assert.ok(entry, `the CV has the ${title} entry`);
  return entry[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

test('R42 (S59): the Germinator entry names the advisor that locates each plant, the autonomous climate over Tailscale and its 1.100 BDD scenarios', () => {
  const text = entryText('Germinator');
  for (const claim of ['cada planta', 'automática, manual o de la IA', 'Tailscale', '1.100 escenarios BDD', 'Python', 'TypeScript']) assert.ok(text.includes(claim), claim);
  assert.ok(!text.includes('suite de tests en Python y JavaScript'));
});

test('R42 (S60): the Tareas Hogar entry names the update that asks before installing, works offline, and its 889 BDD scenarios', () => {
  const text = entryText('Tareas Hogar');
  for (const claim of ['antes de instalar', 'sin conexión', '889 escenarios BDD']) assert.ok(text.includes(claim), claim);
});

test('R42 (S61): the bdd-pipeline entry names the estimate per role, the reopen, its stacks, its reruns, and shows its repository as the fan controller does', () => {
  const text = entryText('bdd-pipeline');
  for (const claim of ['por rol', 'reabre la cadena', 'TS, Flutter o Python', 'lo que cambió']) assert.ok(text.includes(claim), claim);
  assert.match(cvHtml, /<span class="mono-link">github\.com\/reimonlp\/bdd-pipeline<\/span>/);
  assert.match(cvHtml, /<span class="mono-link">github\.com\/reimonlp\/nas-fan-controller<\/span>/);
});

test('R47 (S84): cv.html names no endpoint', () => {
  assert.doesNotMatch(cvHtml.replace(/<[^>]+>/g, ' '), /(^|\s)\/(admin|api)\b/i);
});

test('R62: the hero has the role and the specialization of the CV, in English "IT Consultant"', () => {
  const { role, subtitle } = panel('hero');
  const cvSubtitle = cvHtml.match(/<p class="subtitle">(.*?)<\/p>/s)?.[1].replaceAll('&amp;', '&');
  assert.equal(cvSubtitle, `${role.es} · ${subtitle.es}`);
  assert.deepEqual(role, { es: 'Asesor Informático', en: 'IT Consultant' });
  assert.deepEqual(subtitle, { es: 'Desarrollo Web, Sistemas Linux & IoT', en: 'Web Development, Linux Systems & IoT' });
});

test('R62, R6: cv.html backs the three facts of the hero, with an entry for each of the systems it counts', () => {
  const text = cvHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  assert.ok(text.includes('más de dos décadas de práctica autodidacta en programación'));
  assert.ok(text.includes('organización de código abierto dedicada a herramientas basadas en evidencia para hogares neurodivergentes'));
  // Each system by the title of its entry, with the words that say students of the UNLP used it.
  const systems = {
    'Sistema de turnos': 'Centro de Estudiantes de Derecho (CED), UNLP',
    reiBOT: 'grupos estudiantiles',
    'Cinema CEFI': 'por alumno',
    'Curso Inicial 2022': 'curso de ingreso'
  };
  for (const [title, students] of Object.entries(systems)) {
    const entry = entryText(title);
    assert.ok(entry.includes(students), `${title}: ${students}`);
    assert.ok(entry.includes('UNLP'), `${title}: UNLP`);
  }
  assert.equal(panel('hero').facts[1].value.es, `${Object.keys(systems).length} sistemas`);
});

test('the NAS entry names the two services it runs, in both CVs', () => {
  assert.ok(entryText('archnas').includes('; Jellyfin y Nginx Proxy Manager en Docker con HTTPS,'));
  assert.ok(entryText('archnas', englishHtml).includes('; Jellyfin and Nginx Proxy Manager in Docker with HTTPS,'));
});

// ---------- The CV in English (R63) ----------

const body = (html) => html.slice(html.indexOf('<body>')).replace(/<!--.*?-->/gs, '');
const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();
// Every element with its class, in order: what a CV is made of once its texts are taken out.
const markup = (html) => [...body(html).matchAll(/<(\/?[a-z]+\d?)\b(?:[^>]*? class="([^"]*)")?/g)].map(([, tag, name]) => (name ? `${tag}.${name}` : tag));
// Its texts in order, one for each line, title, date or chip.
const lines = (html) => body(html).split(/<\/(?:li|p|h[1-3]|span|div)>/).map(textOf);
// The figures of a text, whatever mark splits the thousands and in the order of either language.
const figures = (text) => (text.match(/\d[\d.,]*\d|\d/g) ?? []).map((figure) => figure.replace(/[.,](?=\d{3}\b)/g, '')).sort();

test('R63: both CVs have the same entries, lines and chips in the same order, and one stylesheet', () => {
  assert.deepEqual(markup(englishHtml), markup(cvHtml));
  for (const html of [cvHtml, englishHtml]) {
    assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(([, href]) => href), ['cv.css']);
    assert.doesNotMatch(html, /<style\b/);
  }
  assert.match(cvHtml, /<html lang="es">/);
  assert.match(englishHtml, /<html lang="en">/);
});

test('R63: each line of the English CV gives the figures of its line in the Spanish one; only the grade adds its scale', () => {
  const [spanish, english] = [lines(cvHtml), lines(englishHtml)];
  const scaled = english.filter((line) => line.includes('9 out of 10'));
  assert.equal(scaled.length, 1);
  english[english.indexOf(scaled[0])] = scaled[0].replace(' out of 10', '');
  assert.deepEqual(english.map(figures), spanish.map(figures));
});

test('R63: the English CV shows the addresses of the Spanish one, and its own page of the site', () => {
  const addresses = (html) => textOf(body(html)).match(/[\w.@-]+\.(?:dev|com\.ar|com)\b[\w/-]*/g);
  const english = addresses(englishHtml);
  assert.deepEqual(english.filter((address) => /\/en\b/.test(address)), ['reimon.dev/en', 'reimon.dev/en/']);
  assert.deepEqual(english.map((address) => address.replace(/\/en\/?$/, '')), addresses(cvHtml));
});

test('R63: the English CV names the role and the specialization of the hero, and the degree as studies', () => {
  const { role, subtitle } = panel('hero');
  const text = textOf(body(englishHtml));
  assert.equal(textOf(englishHtml.match(/<p class="subtitle">(.*?)<\/p>/s)[1]), `${role.en} · ${subtitle.en}`);
  for (const claim of ['Degree studies in Computer Science — UNLP', '9 courses passed', 'more than two decades of self-taught programming',
    'an open-source organization that builds evidence-based tools for neurodivergent homes']) assert.ok(text.includes(claim), claim);
  assert.doesNotMatch(text, /bachelor|licentiate|graduated?\b/i);
});

test('R63: nothing of the English CV is left in Spanish but the names of people, places and projects', () => {
  const names = ['Ramón Ligorria', 'La Plata', 'Mate, Tinta y Disparate', 'Franja Morada Informática'];
  const text = names.reduce((rest, name) => rest.replaceAll(name, ''), textOf(body(englishHtml)));
  assert.deepEqual(text.match(/(?<![\p{L}\d])(?:de|del|la|el|los|las|con|para|por|una?|y|sin|cada|que|su|más)(?![\p{L}\d])/giu) ?? [], []);
});
