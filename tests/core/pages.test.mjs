import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, panel } from '../../src/core/panels.mjs';
import { PAGES, codeParts, groupedNumber, pageStrings, projectPage, usageRows } from '../../src/core/pages.mjs';
import { hasForbiddenText } from '../../src/core/rules.mjs';

const both = (es, en = es) => ({ es, en });
const REPOSITORY = 'https://github.com/reimonlp/bdd-pipeline';
const page = projectPage('bdd-pipeline');
const section = (id) => page.sections.find((item) => item.id === id);

test('R48 (S2, S16): only bdd-pipeline has a project page, and it is the one its panel links to', () => {
  assert.deepEqual(PAGES.map((item) => item.id), ['bdd-pipeline']);
  assert.equal(panel('bdd-pipeline').page.href, `${page.id}/`);
  assert.equal(projectPage('neurohogar'), undefined);
});

test('R48 (S16, S32, S37): every page text is in both languages, states nothing forbidden and never names the author', () => {
  const strings = pageStrings(page);
  assert.ok(strings.includes(page.pitch) && strings.includes(section('speed').rows[5].text), 'nested texts are listed');
  for (const { es, en } of strings) {
    assert.ok(es && en, `missing translation: ${es || en}`);
    for (const text of [es, en]) {
      assert.equal(hasForbiddenText(text), false, text);
      assert.doesNotMatch(text, /Ram[oó]n|Ligorria/i);
    }
  }
});

test('R48 (S18, S19): the document title, its description and the back link to the panel', () => {
  assert.deepEqual(page.documentTitle, both('bdd-pipeline — reimon.dev'));
  assert.deepEqual(page.description, both(
    'bdd-pipeline: una CLI que obliga a los agentes de IA a demostrar su trabajo. Cómo funciona, qué revisa cada gate y dónde se usa.',
    'bdd-pipeline: a CLI that makes AI agents prove their work. How it works, what each gate checks and where it is used.'
  ));
  assert.deepEqual(page.back, { href: '../#bdd-pipeline', label: both('← Volver al portfolio', '← Back to the portfolio') });
});

test('R48 (S20): the header shares the label and title of the panel and offers the code and the contact', () => {
  assert.deepEqual(page.eyebrow, both('Software · Proyecto propio · 2026', 'Software · My own project · 2026'));
  assert.equal(page.chapter, 'software');
  assert.deepEqual(page.title, both('bdd-pipeline'));
  assert.deepEqual(page.highlight, both('pipeline'));
  assert.deepEqual(page.pitch, both(
    'Una CLI que obliga a los agentes de IA a demostrar su trabajo: cada rol escribe, un gate determinista lo juzga y el siguiente arranca solo en verde.',
    'A CLI that makes AI agents prove their work: each role writes, a deterministic gate judges it, and the next one starts only on green.'
  ));
  assert.deepEqual(page.actions, [
    { href: REPOSITORY, label: both('Ver el código en GitHub ↗', 'View the code on GitHub ↗') },
    { href: '#contacto', label: both('Hablemos', "Let's talk") }
  ]);
});

test('R48 (S21): the four figures, each a number and a line in both languages', () => {
  assert.deepEqual(page.figures, [
    { value: both('2.422', '2,422'), label: both('escenarios Gherkin verificados en 5 proyectos', 'verified Gherkin scenarios across 5 projects') },
    { value: both('10'), label: both('roles, cada uno con su propio gate', 'roles, each with its own gate') },
    { value: both('0'), label: both('dependencias en tiempo de ejecución', 'runtime dependencies') },
    { value: both('163'), label: both('commits en 6 semanas', 'commits in 6 weeks') }
  ]);
});

test('R48 (S21): a number groups its thousands with a point in Spanish and a comma in English', () => {
  assert.deepEqual(groupedNumber(999), both('999'));
  assert.deepEqual(groupedNumber(1000), both('1.000', '1,000'));
  assert.deepEqual(groupedNumber(1234567), both('1.234.567', '1,234,567'));
});

test('R48 (S21, S28): the first figure is the sum of the usage counts, and the badge counts are the panels\' own', () => {
  const { uses } = section('used');
  const total = uses.reduce((sum, use) => sum + use.count, 0);
  assert.deepEqual(page.figures[0].value, groupedNumber(total));
  assert.deepEqual([uses[0].count, uses[1].count, uses[3].count], ['proyectos', 'neurohogar', 'disparate'].map((id) => panel(id).scenarios));
});

test('R48 (S22, S26–S29): six numbered sections in order, each with its heading', () => {
  assert.deepEqual(page.sections.map(({ id, name, title }) => [id, name.es, name.en, title.es, title.en]), [
    ['problem', '01 · El problema', '01 · The problem', 'Que un agente diga «listo» no prueba nada', 'An agent saying "done" proves nothing'],
    ['how', '02 · Cómo funciona', '02 · How it works', 'Dos cadenas de roles y mi aprobación en el medio', 'Two chains of roles and my approval in between'],
    ['gates', '03 · Los gates', '03 · The gates', 'Qué revisa cada gate', 'What each gate checks'],
    ['speed', '04 · Velocidad', '04 · Speed', 'Rápido, sin saltear controles', 'Fast, without skipping checks'],
    ['used', '05 · En uso', '05 · In use', 'Dónde se usa', 'Where it is used'],
    ['stack', '06 · Con qué está hecho', '06 · What it is built with', 'TypeScript sin build, sin dependencias', 'TypeScript with no build step, no dependencies']
  ]);
});

test('R48 (S22): four steps, each with its lead word, and the same role ids as code in both languages', () => {
  const { steps, caption } = section('how');
  assert.deepEqual(steps.map((step) => step.lead), [
    both('Especificar.', 'Specify.'), both('Aprobar.', 'Approve.'), both('Implementar.', 'Build.'), both('Corregir.', 'Fix.')
  ]);
  const ids = (language) => steps.flatMap((step) => codeParts(step.text[language])).filter((part) => part.code).map((part) => part.text);
  assert.deepEqual(ids('es'), ['analyst', 'spec-writer', 'gherkin-writer', 'core', 'qa']);
  assert.deepEqual(ids('en'), ids('es'));
  assert.deepEqual(caption, both('un caso típico, cuadro por cuadro', 'a typical case, frame by frame'));
});

test('R48 (S22): text between backticks is code and the rest is prose, with no empty parts', () => {
  assert.deepEqual(codeParts('`analyst` asks; `qa`'), [
    { text: 'analyst', code: true }, { text: ' asks; ', code: false }, { text: 'qa', code: true }
  ]);
  assert.deepEqual(codeParts('No code here.'), [{ text: 'No code here.', code: false }]);
});

test('R48 (S26): six gate cards in order, each a title and a line', () => {
  const { cards } = section('gates');
  assert.deepEqual(cards.map((card) => card.title), [
    both('Tests'), both('Mutación del código', 'Code mutation'), both('Mutación del Gherkin', 'Gherkin mutation'),
    both('Complejidad y duplicación', 'Complexity and duplication'), both('Superficie', 'Surface'), both('Firma', 'Signature')
  ]);
  for (const { text } of cards) assert.ok(text.es && text.en);
});

test('R48 (S8): the acceptance-mutate row tells the in-process Gherkin mutation and its measured speed-up', () => {
  assert.deepEqual(section('speed').rows[2].text, both(
    'La mutación del Gherkin corre en el mismo proceso, cada worker en su propia copia del proyecto, y puede repetir solo los mutantes que sobrevivieron: en una feature de este sitio bajó de 42 s a 2 s.',
    'Gherkin mutation runs in-process, each worker in its own copy of the project, and can rerun only the mutants that survived: on a feature of this site it went from 42 s to 2 s.'
  ));
});

test('R48 (S27, S7): seven speed rows, whose command and setting tags are not translated', () => {
  assert.deepEqual(section('speed').rows.map((row) => row.tag), [
    both('ya pasó, no se repite', 'already passed, never repeated'),
    both('mutate'), both('acceptance-mutate'), both('skip'), both('roles.parallel'), both('eta'), both('init --preset')
  ]);
});

test('R48 (S28, S31, S9, S11): five usage rows from the largest count down, inside the site but for the public repository', () => {
  assert.deepEqual(section('used').uses.map(({ name, count, href }) => [name.es, name.en, count, href]), [
    ['Germinator', 'Germinator', 1100, '../#proyectos'],
    ['Tareas Hogar', 'Tareas Hogar', 889, '../#neurohogar'],
    ['Este sitio', 'This site', 292, '../'],
    ['Mate, Tinta y Disparate', 'Mate, Tinta y Disparate', 93, '../#disparate'],
    ['bdd-pipeline', 'bdd-pipeline', 48, REPOSITORY]
  ]);
});

test('R48 (S28): a usage bar is its count over the largest, wherever the largest stands', () => {
  assert.deepEqual(usageRows([{ count: 50 }, { count: 200 }, { count: 100 }]).map((use) => use.share), [0.25, 1, 0.5]);
  assert.deepEqual(section('used').uses.map((use) => use.share), [1, 889 / 1100, 292 / 1100, 93 / 1100, 48 / 1100]);
});

test('R48 (S29): the chips are names, the same in both languages', () => {
  assert.deepEqual(section('stack').chips, ['TypeScript', 'Node 24', 'Claude Code', 'Gherkin / APS', 'Vitest', 'Mutation testing', 'GPLv3'].map((name) => both(name)));
});

test('R48, R3 (S30): the contact call to action is where the header jumps, with the address and the way back', () => {
  const { contact } = page;
  assert.equal(page.actions[1].href, `#${contact.id}`);
  assert.deepEqual(contact, {
    id: 'contacto',
    title: both('¿Tu equipo trabaja con agentes de IA?', 'Does your team work with AI agents?'),
    text: both('Puedo ayudarte a que lo que entregan llegue probado.', 'I can help make sure what they deliver arrives tested.'),
    actions: [
      { href: `mailto:${PROFILE.email}`, label: both('contacto@reimon.dev') },
      { href: '../#bdd-pipeline', label: both('Volver al portfolio', 'Back to the portfolio') }
    ]
  });
});
