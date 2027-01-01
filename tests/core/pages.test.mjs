import test from 'node:test';
import assert from 'node:assert/strict';
import { PANELS, PROFILE, panel } from '../../src/core/panels.mjs';
import { PAGES, codeParts, groupedNumber, pageStrings, projectPage, sectionCall, sectionName } from '../../src/core/pages.mjs';
import { IMAGES, hasForbiddenText, imageEntry } from '../../src/core/rules.mjs';
import { deskQueueName } from '../../src/core/page-parts.mjs';
import { ANSWER_LIMIT, publishAnswer } from '../../src/core/answer.mjs';
import { sectionsOf } from './sections.mjs';

const both = (es, en = es) => ({ es, en });
const REPOSITORY = 'https://github.com/reimonlp/bdd-pipeline';
const page = projectPage('bdd-pipeline');
const section = (id) => page.sections.find((item) => item.id === id);
// R58: every image any portfolio panel shows, so a page can prove a capture left the panels.
const portfolioImages = PANELS.flatMap((item) => [...(item.shots ?? []), item.app, ...Object.values(item.captures ?? {}), ...(item.photos ?? [])].filter(Boolean).map((image) => image.src ?? image));
const onlyOnThePage = (src) => !portfolioImages.includes(src);

test('R48, R49, R64 (S2, S3): each project with a page has a panel that links to it, and no other panel links to one', () => {
  assert.deepEqual(PAGES.map((item) => item.id), ['bdd-pipeline', 'germinator', 'tareas-hogar', 'turnero', 'reibot', 'curso-inicial', 'cinema', 'pyzza', 'centro-estudiantes', 'menu', 'disparate']);
  assert.deepEqual(PANELS.filter((item) => item.page).map((item) => [item.id, item.page.href]), [['bdd-pipeline', 'bdd-pipeline/'], ['tareas-hogar', 'tareas-hogar/'], ['menu', 'menu/'], ['disparate', 'disparate/'], ['germinator', 'germinator/'], ['turnero', 'turnero/'], ['reibot', 'reibot/'], ['cinema', 'cinema/'], ['curso-inicial', 'curso-inicial/'], ['centro-estudiantes', 'centro-estudiantes/'], ['pyzza', 'pyzza/']]);
  assert.equal(projectPage('neurohogar'), undefined);
});

test('R48 (S16, S32, S37): every page text is in both languages, states nothing forbidden and never names the author', () => {
  const strings = PAGES.flatMap(pageStrings);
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

test('R48, R61 (S5, S45): the run\'s summary, four figures in order, each a number and a line in both languages', () => {
  assert.deepEqual(page.figures, [
    { value: both('6'), label: both('proyectos que lo usan, este sitio incluido', 'projects that use it, this site included') },
    { value: both('10'), label: both('roles, cada uno con su propio gate', 'roles, each with its own gate') },
    { value: both('1'), label: both('aprobación humana, la mía, antes de escribir código', 'human approval, mine, before any code is written') },
    { value: both('0'), label: both('dependencias en tiempo de ejecución', 'runtime dependencies') }
  ]);
});

test('R61 (S46, S47): no figure ages with the project: no count of commits, no span of its life, no version of a tool', () => {
  const texts = pageStrings(page).flatMap(({ es, en }) => [es, en]);
  for (const text of texts) {
    assert.doesNotMatch(text, /\bcommits? (en|in) \d|\d+ commits\b/i, text);
    assert.doesNotMatch(text, /\b(en|in) \d+ (semanas|weeks|meses|months|días|days)\b/i, text);
    assert.doesNotMatch(text, /\bNode(\.js)? ?v?\d/i, text);
  }
});

test('R48 (S21): a number groups its thousands with a point in Spanish and a comma in English', () => {
  assert.deepEqual(groupedNumber(999), both('999'));
  assert.deepEqual(groupedNumber(1000), both('1.000', '1,000'));
  assert.deepEqual(groupedNumber(1234567), both('1.234.567', '1,234,567'));
});

test('R48, R61 (S6, S27, S11): the first figure counts the uses list and the second the panel\'s roles; the badges keep their own counts', () => {
  const { uses } = section('used');
  const roles = panel('bdd-pipeline').loop.phases.flatMap((phase) => phase.roles);
  assert.deepEqual(page.figures[0].value, groupedNumber(uses.length));
  assert.deepEqual(page.figures[1].value, groupedNumber(roles.length));
  for (const id of ['germinator', 'tareas-hogar', 'disparate', 'menu']) assert.ok(Number.isInteger(panel(id).scenarios) && panel(id).scenarios > 0, id);
});

test('R48 (S22, S26–S29): six numbered sections in order, each with its heading', () => {
  assert.deepEqual(page.sections.map(({ id, name, title }) => [id, name.es, name.en, title.es, title.en]), [
    ['problem', '01 · El problema', '01 · The problem', 'Que un agente diga «listo» no prueba nada', 'An agent saying “done” proves nothing'],
    ['how', '02 · Cómo funciona', '02 · How it works', 'Dos cadenas de roles y mi aprobación en el medio', 'Two chains of roles and my approval in between'],
    ['gates', '03 · Los gates', '03 · The gates', 'Qué revisa cada gate', 'What each gate checks'],
    ['speed', '04 · Velocidad', '04 · Speed', 'Rápido, sin saltear controles', 'Fast, without skipping checks'],
    ['used', '05 · En uso', '05 · In use', 'Dónde se usa', 'Where it is used'],
    ['stack', '06 · Con qué está hecho', '06 · What it is built with', 'TypeScript sin build, sin dependencias', 'TypeScript with no build step, no dependencies']
  ]);
});

test('R48, R61 (S31): the approval carries the human gate mark and the fix the way back, and no other step carries a mark', () => {
  assert.deepEqual(section('how').steps.map((step) => step.gate), [undefined, 'human', undefined, 'loop']);
});

test('R48 (S49): the build step names its roles by their ends, with no count of them', () => {
  assert.deepEqual(section('how').steps[2].text, both(
    'Los roles de implementación, de `core` a `qa`, trabajan por turnos en un worktree compartido, cada uno desde el commit del anterior. Mientras tanto, la feature siguiente ya se puede especificar.',
    "The build roles, from `core` to `qa`, work in turns in a shared worktree, each from the previous one's commit. Meanwhile, the next feature can already be specified."
  ));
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

test('R61 (S53): the gates panel has its head text in the data, and no typed count of the gates that passed', () => {
  const gates = section('gates');
  assert.deepEqual(gates.summary, both('Todos los gates en verde', 'All gates green'));
  for (const text of [gates.summary.es, gates.summary.en]) assert.doesNotMatch(text, /\d/);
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

test('R48, R57 (S9, S12, S15): six projects in their fixed order, each a name and a note, inside the site but for the public repository', () => {
  assert.deepEqual(section('used').uses.map(({ name, note, href }) => [name.es, name.en, note.es, note.en, href]), [
    ['Germinator', 'Germinator', 'IoT de punta a punta: firmware, gateway y web', 'end-to-end IoT: firmware, gateway and web', '../#germinator'],
    ['Tareas Hogar', 'Tareas Hogar', 'PWA offline-first para hogares neurodivergentes', 'offline-first PWA for neurodivergent households', '../#tareas-hogar'],
    ['Este sitio', 'This site', 'el portfolio que estás leyendo', 'the portfolio you are reading', '../'],
    ['Mate, Tinta y Disparate', 'Mate, Tinta y Disparate', 'sitio en producción de un taller literario', "a writing workshop's site, live in production", '../#disparate'],
    ['Menú', 'Menú', 'PWA de recetas compartidas en tiempo real', 'a PWA for recipes shared in real time', '../#menu'],
    ['bdd-pipeline', 'bdd-pipeline', 'se desarrolla con su propia copia estable', 'developed with its own stable copy', REPOSITORY]
  ]);
});

test('R48 (S10): the uses hold no count of scenarios, no bar and no total', () => {
  for (const use of section('used').uses) assert.deepEqual(Object.keys(use).sort(), ['href', 'name', 'note'], use.name.en);
  assert.equal(section('used').total, undefined);
  assert.equal(page.scenarios, undefined);
});

test('R48 (S29, S48): the chips are names, the same in both languages, with no version of a tool', () => {
  assert.deepEqual(section('stack').chips, ['TypeScript', 'Node.js', 'Claude Code', 'Gherkin / APS', 'Vitest', 'Mutation testing', 'GPLv3'].map((name) => both(name)));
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

// ---------- The Germinator page (R49) ----------

const germinator = projectPage('germinator');
const part = (id) => germinator.sections.find((item) => item.id === id);

test('R49 (S12, S13, S14): the header is the panel\'s, with the way back to it, the contact and the bdd-pipeline page', () => {
  const home = panel('germinator');
  assert.deepEqual([germinator.title, germinator.eyebrow, germinator.chapter], [home.title, home.eyebrow, 'hardware']);
  assert.deepEqual(germinator.documentTitle, both('Germinator — reimon.dev'));
  assert.equal(germinator.back.href, '../#germinator');
  assert.deepEqual(germinator.actions.map((action) => action.href), [`#${germinator.contact.id}`, '../bdd-pipeline/']);
  assert.deepEqual(germinator.capture, { src: home.shots[0].src, alt: home.shots[0].alt });
});

test('R49 (S15): four facts in order, each its value and its label, none a count of scenarios', () => {
  assert.deepEqual(germinator.figures, [
    { value: both('2 s'), label: both('entre un control de seguridad y el siguiente', 'between one safety check and the next') },
    { value: both('5'), label: both('condiciones que cortan el calefactor por sí solas', 'conditions that each cut the heater on their own') },
    { value: both('32 °C'), label: both('es el techo que la IA no puede subir', 'is the ceiling the AI cannot raise') },
    { value: both('90 días', '90 days'), label: both('de historial de clima, minuto a minuto', 'of climate history, minute by minute') }
  ]);
});

test('R49 (S15): the ceiling of the facts is the one the advisor\'s fourth step gives', () => {
  const ceiling = part('advisor').steps[3];
  assert.deepEqual(ceiling.lead, both('Tiene un techo.', 'It has a ceiling.'));
  for (const language of ['es', 'en']) assert.deepEqual(ceiling.text[language].match(/\d+ °C/g), [germinator.figures[2].value[language]]);
});

test('R49 (S16): eight numbered sections in order', () => {
  assert.deepEqual(germinator.sections.map((item) => item.id), ['problem', 'cabinet', 'layers', 'safety', 'advisor', 'app', 'tested', 'stack']);
  assert.deepEqual(part('cabinet').name, both('02 · El gabinete', '02 · The cabinet'));
  assert.deepEqual(part('cabinet').title, both('Un clima completo en un gabinete hecho a medida', 'A complete climate in a cabinet built to measure'));
  germinator.sections.forEach(({ name }, index) => { for (const text of [name.es, name.en]) assert.ok(text.startsWith(`0${index + 1} · `), text); });
  assert.deepEqual(part('tested').title, both('Todo probado, del relé a la pantalla', 'Everything tested, from the relay to the screen'));
});

test('R49 (S28): the cabinet\'s six parts in order, each with its bold lead and a marker inside the image', () => {
  const { parts } = part('cabinet');
  assert.deepEqual(parts.map(({ lead, text }) => [`${lead.es} ${text.es}`, `${lead.en} ${text.en}`]), [
    ['Calefactor infrarrojo de 250 W. En el centro y apuntando hacia abajo. Pasa por los cinco cortes de seguridad.', '250 W infrared heater. In the middle, pointing down. It goes through the five safety cuts.'],
    ['Ocho focos LED de cultivo. Dos grupos de cuatro, a cada lado del calefactor.', 'Eight LED grow bulbs. Two groups of four, one on each side of the heater.'],
    ['Extractor de 120 mm a 3.000 rpm. Lo maneja un relé: renueva el aire y baja la temperatura cuando se pasa del rango.', '120 mm exhaust fan at 3,000 rpm. A relay drives it: it renews the air and brings the temperature down when it goes over the range.'],
    ['ESP32-C3 y relés. La placa decide; los relés encienden y cortan la potencia.', 'ESP32-C3 and relays. The board decides; the relays switch the power on and off.'],
    ['El teléfono servidor. Guarda el historial, sirve la web app y saca el timelapse desde su brazo.', 'The server phone. It keeps the history, serves the web app and takes the timelapse from its arm.'],
    ['Dos ventiladores de entrada de 80 mm a 5.000 rpm. Abajo y del lado opuesto al extractor, siempre encendidos: el aire fresco cruza todo el gabinete antes de salir.', 'Two 80 mm intake fans at 5,000 rpm. Low on the side opposite the exhaust and always on: fresh air crosses the whole cabinet before it leaves.']
  ]);
  assert.deepEqual(parts.map(({ marker }) => [marker.x, marker.y]), [[50.8, 22.6], [28.2, 38.3], [75.4, 33.9], [41.1, 26.4], [65.1, 51.7], [31.1, 76.6]]);
});

test('R49 (S28): the cabinet\'s render, its alternative and its caption', () => {
  const { figure } = part('cabinet');
  assert.deepEqual(figure, {
    src: 'assets/site/germinator-gabinete.webp',
    alt: both('Modelo 3D del gabinete de Germinator', "3D model of Germinator's cabinet"),
    caption: both('Con un lateral abierto para ver el interior.', 'With one side cut open to show the inside.')
  });
});

test('R49 (S17): three layers, each with what happens when it fails, and a link between each two', () => {
  const { layers } = part('layers');
  assert.deepEqual(layers.map((layer) => layer.title.es), ['Web app', 'Moto E5 con Arch Linux ARM', 'ESP32-C3 con firmware en C++']);
  assert.ok(layers.every((layer) => layer.when && layer.then));
  assert.deepEqual(layers.map((layer) => Boolean(layer.link)), [true, true, false]);
  assert.deepEqual(layers.map((layer) => layer.parts?.length), [undefined, undefined, 4]);
});

test('R49 (S18): as many cuts as the figure says, in the order of the firmware, with no heater cycle under them', () => {
  const { cuts } = part('safety');
  assert.deepEqual(cuts.map((cut) => cut.title.es), ['Sensor sin lectura válida', 'Sensor trabado', 'Sobretemperatura', 'Pausa obligatoria', 'Tope continuo']);
  assert.equal(germinator.figures[1].value.es, String(cuts.length));
  assert.deepEqual(Object.keys(part('safety')), ['id', 'name', 'title', 'lead', 'cuts']);
});

test('R49 (S10, S60, S61): the advisor\'s four steps and five app screens; only the live climate is the panel\'s, the rest live on this page', () => {
  assert.deepEqual(part('advisor').steps.map((step) => step.lead.es), ['Mira.', 'Fundamenta.', 'Propone.', 'Tiene un techo.']);
  const name = (src) => src.replace('assets/site/', '');
  assert.equal(name(part('advisor').capture.src), 'asesor-mobile.webp');
  assert.deepEqual(part('app').screens.map(({ src, title }) => [name(src), title.es, title.en]), [
    ['clima-mobile.webp', 'Clima', 'Climate'], ['plantas-mobile.webp', 'Plantas', 'Plants'], ['energia-mobile.webp', 'Energía', 'Energy'],
    ['clima-historial-mobile.webp', 'Historial', 'History'], ['plantas-historial-mobile.webp', 'Cosechas', 'Harvests']
  ]);
  const [climate, ...rest] = part('app').screens;
  assert.deepEqual(climate.alt, panel('germinator').shots[0].alt);
  for (const { src, alt } of [part('advisor').capture, ...rest]) {
    assert.ok(onlyOnThePage(src), `${src} left the panel`);
    assert.ok(alt.es && alt.en, `${src} is described`);
  }
});

test('R49 (S22): nine areas by name only, from the board to the advisor, with no total beside them', () => {
  const tested = part('tested');
  assert.deepEqual(tested.uses, [
    both('Seguridad de actuadores', 'Actuator safety'), both('Control de clima', 'Climate control'), both('Relés y escrituras firmadas', 'Relays and signed writes'),
    both('Telemetría y energía', 'Telemetry and energy'), both('Alertas', 'Alerts'), both('Cámara y timelapse', 'Camera and timelapse'),
    both('Plantas', 'Plants'), both('Programas agronómicos', 'Growing programmes'), both('Asesor con IA', 'AI advisor')
  ].map((name) => ({ name })));
  assert.deepEqual(Object.keys(tested), ['id', 'name', 'title', 'lead', 'uses', 'more']);
  assert.deepEqual(tested.more, { href: '../bdd-pipeline/', label: both('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') });
});

test('R49, R3 (S23, S24): the chips are names, and the contact has the address and the way back', () => {
  assert.ok(part('stack').chips.every((chip) => chip.es === chip.en));
  assert.deepEqual(germinator.contact.actions.map((action) => action.href), [`mailto:${PROFILE.email}`, '../#germinator']);
});

test('R49, R5 (S26): no text of the page names or links a repository', () => {
  assert.doesNotMatch(JSON.stringify(germinator), /github/i);
});

// ---------- R50: the Tareas Hogar page ----------

const hogar = projectPage('tareas-hogar');
const HOGAR_REPOSITORY = 'https://github.com/neurohogar/tareas-hogar';
// Every node of the data, itself included.
const nodesOf = (value) => (value && typeof value === 'object' ? [value, ...Object.values(value).flatMap(nodesOf)] : []);

test('R50 (S2, S3, S7): the header follows the panel and shows its capture; the panel links the page and not the repository', () => {
  const home = panel('tareas-hogar');
  assert.deepEqual([hogar.title, hogar.eyebrow, hogar.chapter], [home.title, home.eyebrow, 'software']);
  assert.deepEqual(hogar.documentTitle, both('Tareas Hogar — reimon.dev'));
  assert.deepEqual(hogar.back, { href: '../#tareas-hogar', label: both('← Volver al portfolio', '← Back to the portfolio') });
  assert.deepEqual(hogar.capture, { src: home.shots[0].src, alt: home.shots[0].alt });
  assert.deepEqual(home.page, { href: 'tareas-hogar/', label: both('Ver más detalles →', 'See more details →') });
  assert.equal(home.link, undefined);
});

test('R50 (S7): the page starts as a task of the app: the minimum leads to the contact and the first step to the chore', () => {
  assert.deepEqual(hogar.start, {
    minimum: { lead: both('Mínima:', 'Minimum:'), text: both('quedarte con esas dos frases.', 'keep those two sentences.'), action: { href: '#contacto', label: both('Hablemos', "Let's talk") } },
    first: { lead: both('Primer paso:', 'First step:'), text: both('lavar la ropa, acá abajo.', 'do the laundry, right below.'), action: { href: '#tarea', label: both('Empezar ↓', 'Start ↓') } }
  });
  assert.deepEqual([hogar.chore.id, hogar.contact.id], ['tarea', 'contacto'], 'both jumps have where to land');
});

test('R50 (S1, S6, S33), R41 (S31): the page is its own eight parts, those after the start with their address and heading in order, with no sections, figures or callout', () => {
  const { start, chore, late, rules, screens, removed, made, contact } = hogar;
  const parts = [start, chore, late, rules, screens, removed, made, contact];
  assert.ok(parts.every(Boolean));
  assert.deepEqual(Object.values(hogar).filter((value) => parts.includes(value)), parts, 'in the order of the page');
  assert.deepEqual(parts.slice(1).map(({ id, title }) => [id, title]), [
    ['tarea', both('Lo difícil no es acordarse: es empezar', 'The hard part is not remembering: it is starting')],
    ['atraso', both('¿Y si se pasó la fecha?', 'And when the date slips by?')],
    ['evidencia', both('Cuatro reglas, con su evidencia a la vista', 'Four rules, with their evidence in plain sight')],
    ['pantallas', both('Tres pantallas. La primera ya la usaste.', 'Three screens. You have already used the first.')],
    ['fuera', both('Lo que no se usa, se saca', 'What nobody uses comes out')],
    ['hecha', both('Cómo está hecha', 'How it is made')],
    ['contacto', both('¿Un producto que tiene que cuidar a quien lo usa?', 'A product that has to look after the people who use it?')]
  ]);
  for (const key of ['sections', 'moments', 'figures', 'callout']) assert.equal(key in hogar, false, key);
});

test('R50 (S8): the row of the chore says at each moment its step, its reason and what the history holds', () => {
  const { id, title, lead, ...row } = hogar.chore;
  assert.deepEqual(row, {
    name: both('Lavar la ropa', 'Do the laundry'),
    check: both('Completar Lavar la ropa', 'Complete Do the laundry'),
    stepLead: both('Primer paso:', 'First step:'),
    laterLead: both('Paso:', 'Step:'),
    steps: [both('Separar la ropa blanca', 'Set the whites apart'), both('Poner el lavarropas', 'Start the washing machine'), both('Colgar la ropa', 'Hang the clothes')],
    done: both('Hecho', 'Done'),
    previous: both('Paso anterior', 'Previous step'),
    minimum: { lead: both('Mínima:', 'Minimum:'), text: both('Solo una carga', 'Just one load'), action: both('Hice la mínima', 'I did the minimum') },
    back: { lead: both('Vuelve el', 'Back on'), distance: both('en 7 días', 'in 7 days') },
    undo: both('Deshacer', 'Undo'),
    reasons: {
      steps: [
        both('Un solo paso a la vista, el más chico. Verlos todos juntos devuelve el agobio.', 'Only one step in view, the smallest. Seeing them all at once brings the overwhelm back.'),
        both('El siguiente aparece recién cuando hace falta.', 'The next one shows up only when it is needed.'),
        both('Queda el último. Y si hoy no da para más, la mínima también cuenta.', 'One left. And if that is all you have today, the minimum counts too.')
      ],
      whole: both('Sin confeti ni puntos. La app dice qué pasó y cuándo vuelve.', 'No confetti, no points. The app says what happened and when it comes back.'),
      minimum: both('Una carga también es lavar la ropa. Queda anotada como mínima, no como un fracaso.', 'One load is doing the laundry too. It is logged as a minimum, not as a failure.')
    },
    history: { title: both('Historial', 'History'), empty: both('Todavía no completaste nada', 'You haven’t completed anything yet'), today: both('Hoy', 'Today'), minimum: both('Mínima', 'Minimum') }
  });
});

test('R50 (S16, S17): the late date is a fixed example, each rule says how strong its evidence is, and the closing line claims no more than its source', () => {
  assert.deepEqual(hogar.late.line, { due: both('Tocaba el lunes 13 20:00', 'Was due Monday 13 20:00'), ago: both('hace 2 días', '2 days ago') });
  assert.deepEqual(hogar.rules.items.map(({ title, strength }) => [title, strength]), [
    [both('Ni puntos ni premios', 'No points, no prizes'), both('Evidencia fuerte.', 'Strong evidence.')],
    [both('Hacer menos también cuenta', 'Doing less counts too'), both('Evidencia fuerte.', 'Strong evidence.')],
    [both('Ninguna racha', 'No streaks'), both('Evidencia moderada.', 'Moderate evidence.')],
    [both('Un paso por vez', 'One step at a time'), both('Evidencia moderada, indirecta.', 'Moderate, indirect evidence.')]
  ]);
  assert.deepEqual(hogar.rules.unknown, both(
    'Lo que no encontré estudiado: las tareas del hogar en adultos con altas capacidades. Ahí la app es una hipótesis, y la pone a prueba el uso.',
    'What I found no study of: household chores in gifted adults. There the app is a hypothesis, and daily use puts it to the test.'
  ));
});

test('R50, R58 (S18, S19, S34): two screens that live only on this page, and the three features that were removed', () => {
  assert.deepEqual(hogar.screens.items.map(({ src, alt, title }) => [src, alt, title]), [
    ['assets/site/th-panel.webp', both('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), both('Tarea', 'Task')],
    ['assets/site/th-history.webp', both('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), both('Historial', 'History')]
  ]);
  for (const { src } of hogar.screens.items) assert.ok(onlyOnThePage(src), `${src} left the panel`);
  assert.deepEqual(hogar.removed.items, [
    { name: both('Etiquetas', 'Labels'), why: both('Nadie las usaba.', 'Nobody used them.') },
    { name: both('Nivel de esfuerzo', 'Effort level'), why: both('Tampoco.', 'Nobody used it either.') },
    { name: both('Anotaciones', 'Annotations'), why: both('No ayudaban y se prestaban a confusión.', 'They did not help, and they were ambiguous.') }
  ]);
});

test('R50 (S20): the page holds no count of scenarios and no share, though its panel\'s badge has one', () => {
  for (const node of nodesOf(hogar)) for (const key of ['uses', 'count', 'share', 'scenarios']) assert.equal(key in node, false, key);
  const { scenarios } = panel('tareas-hogar');
  assert.ok(scenarios > 0);
  for (const text of pageStrings(hogar).flatMap(({ es, en }) => [es, en])) {
    assert.ok(!text.includes(String(scenarios)), text);
    assert.doesNotMatch(text, /\d\s*(escenarios|scenarios)/i);
  }
});

test('R50 (S20, S21, S22): the technologies are names, the same in both languages, and the page\'s seven links are these, the repository included', () => {
  assert.deepEqual(hogar.made.chips, ['SvelteKit', 'TypeScript', 'Vite', 'Firebase Auth', 'Firestore', 'PWA', 'Vitest', 'Playwright', 'AGPL-3.0'].map((name) => both(name)));
  assert.deepEqual(hogar.made.links, [
    { href: HOGAR_REPOSITORY, label: both('Ver el código en GitHub ↗', 'View the code on GitHub ↗') },
    { href: '../bdd-pipeline/', label: both('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') }
  ]);
  assert.deepEqual(hogar.contact.actions, [
    { href: `mailto:${PROFILE.email}`, label: both(PROFILE.email) },
    { href: '../#tareas-hogar', label: both('Volver al portfolio', 'Back to the portfolio') }
  ]);
  assert.deepEqual(nodesOf(hogar).map((node) => node.href).filter(Boolean).sort(), [
    '#contacto', '#tarea', '../#tareas-hogar', '../#tareas-hogar', '../bdd-pipeline/', HOGAR_REPOSITORY, `mailto:${PROFILE.email}`
  ].sort());
});

// ---------- R51: the Turnero del CED page ----------

const turnero = projectPage('turnero');

test('R51 (S1, S7): the hero follows the panel, with the title, the description and the way back of the page; the pitch spells CED out; the panel links the page', () => {
  const home = panel('turnero');
  assert.deepEqual([turnero.title, turnero.eyebrow, turnero.chapter], [home.title, home.eyebrow, 'unlp']);
  assert.deepEqual([turnero.title, turnero.eyebrow, turnero.highlight], [both('Turnero del CED', 'CED queue system'), both('UNLP · CED · 2023'), both('CED')]);
  assert.deepEqual(turnero.documentTitle, both('Turnero del CED — reimon.dev', 'CED queue system — reimon.dev'));
  assert.deepEqual(turnero.description, both(
    'Turnero del CED: el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho de la UNLP. Tótem, puestos de atención y monitor, del botón al ticket impreso.',
    'CED queue system: the ticket system of the copy centre of the Law School Student Union at UNLP. Kiosk, service desks and monitor, from the button to the printed ticket.'
  ));
  assert.deepEqual(turnero.back, { href: '../#turnero', label: both('← Volver al portfolio', '← Back to the portfolio') });
  assert.deepEqual(turnero.pitch, both(
    'La fotocopiadora del Centro de Estudiantes de Derecho tenía una sola fila para todo. Diseñé el sistema de turnos que la reemplazó y lo dejé andando con el hardware que ya había.',
    'The Law School Student Union copy centre had a single line for everything. I designed the queue system that replaced it, and got it running on the hardware already there.'
  ));
  assert.deepEqual(home.page, { href: 'turnero/', label: both('Ver las pantallas →', 'See the screens →') });
  assert.equal(home.link, undefined);
});

test('R51, R48 (S38): its data is what every page takes from its panel and its eleven parts, with no sections, figures or actions', () => {
  const HEADER = ['id', 'documentTitle', 'description', 'back', 'chapter', 'eyebrow', 'title', 'highlight'];
  const PARTS = ['pitch', 'first', 'desk', 'kiosk', 'queues', 'ticket', 'room', 'print', 'made', 'capture', 'contact'];
  assert.deepEqual(Object.keys(turnero).sort(), [...HEADER, ...PARTS].sort());
});

test('R51 (S2, S7, S8): the kiosk is the one photo of the panel, described here, with what to do and the name of its buttons', () => {
  assert.deepEqual(panel('turnero').photos, ['assets/site/turnero-kiosk.webp'], 'one photo of the kiosk, the same on the panel and on the page');
  assert.deepEqual(turnero.kiosk, {
    id: 'totem',
    ask: both('El tótem de la foto funciona: tocá una cola y sacá tu turno.', 'The kiosk in the photo works: touch a queue and take your ticket.'),
    photo: { src: 'assets/site/turnero-kiosk.webp', alt: both('El tótem de la fotocopiadora del CED, con sus seis colas', 'The CED copy centre kiosk, with its six queues') },
    take: both('Sacar turno: {queue}', 'Take a ticket: {queue}')
  });
});

test('R51 (S10, S28): the six queues in the kiosk\'s order, each with its full name and, where it differs, its short one; the name of a desk button begins with what it shows and goes on with the full one', () => {
  assert.deepEqual(Object.entries(turnero.queues), [
    ['L', { name: both('Librería', 'Bookshop') }],
    ['P', { name: both('Programas', 'Programmes') }],
    ['F', { name: both('Fotocopias', 'Copies') }],
    ['E', { name: both('Encargues de libros', 'Book orders'), short: both('Encargues', 'Orders') }],
    ['A', { name: both('Embarazadas, personas con discapacidad y profesores', 'Pregnancy, disability and teaching staff'), short: both('Prioridad', 'Priority') }],
    ['R', { name: both('Retiro de pedidos', 'Order pick-up'), short: both('Retiros', 'Pick-up') }]
  ]);
  assert.deepEqual(Object.keys(turnero.queues).map((letter) => deskQueueName(turnero.queues, letter)), [
    both('L Librería', 'L Bookshop'), both('P Programas', 'P Programmes'), both('F Fotocopias', 'F Copies'),
    both('E Encargues, Encargues de libros', 'E Orders, Book orders'),
    both('A Prioridad, Embarazadas, personas con discapacidad y profesores', 'A Priority, Pregnancy, disability and teaching staff'),
    both('R Retiros, Retiro de pedidos', 'R Pick-up, Order pick-up')
  ]);
});

test('R51 (S11, S21): it opens on the room of the arrival, at desk 3', () => {
  const { first } = turnero;
  assert.equal(turnero.desk, 3);
  assert.deepEqual([first.printed.name, first.next.name, first.next.minutes, first.monitor.current.name, first.attends.join(), first.mine], ['L38', 'F12', 9, 'F11', 'P,F', undefined]);
});

test('R51 (S15, S16): what the paper says, what stands beside it with a ticket and without one, and where a ticket stands', () => {
  assert.deepEqual(turnero.ticket, {
    logo: both('Fotocopiadora del CED', 'CED copy centre'),
    last: both('El último número que salió', 'The last number issued'),
    invite: both('El próximo puede ser el tuyo.', 'The next one can be yours.'),
    mine: both('Tu turno es {ticket}', 'Your ticket is {ticket}'),
    ahead: {
      none: both('Sos el próximo en {queue}.', 'You are next in {queue}.'),
      one: both('Hay 1 persona antes que vos en {queue}.', 'There is 1 person ahead of you in {queue}.'),
      many: both('Hay {ahead} personas antes que vos en {queue}.', 'There are {ahead} people ahead of you in {queue}.')
    },
    called: both('Te toca: pasá al puesto {desk}.', "It's your turn: go to desk {desk}."),
    toRoom: { href: '#sala', label: both('Pasar a la sala ↓', 'Go to the waiting room ↓') }
  });
});

test('R51 (S18–S20, S28): the room, its monitor, the visitor\'s paper before a ticket and what is said of a call', () => {
  const { counter, ...room } = turnero.room;
  assert.deepEqual(room, {
    id: 'sala',
    title: both('Ahora atendé vos', 'Now run the desk'),
    lead: both(
      'Elegí qué colas atiende tu puesto y llamá. El sistema trae a quien llegó primero entre esas colas, y la sala se entera por el monitor.',
      'Choose which queues your desk takes, then call. The system brings whoever arrived first among those queues, and the room finds out from the monitor.'
    ),
    monitor: {
      label: both('Monitor de la sala', 'Waiting-room monitor'),
      head: both('Fotocopiadora del CED', 'CED copy centre'),
      desk: both('Puesto', 'Desk'),
      ticket: both('Turno', 'Ticket'),
      previous: both('Turnos previos', 'Previous tickets'),
      average: both('Demora promedio', 'Average wait'),
      notice: both('Por favor, retire número para su atención', 'Please take a number to be served')
    },
    none: both('Todavía no sacaste turno.', 'You have no ticket yet.'),
    toKiosk: { href: '#totem', label: both('Volver al tótem ↑', 'Back to the kiosk ↑') },
    said: both('Turno {ticket}, puesto {desk}.', 'Ticket {ticket}, desk {desk}.')
  });
});

test('R51 (S21–S23): the desk, its two buttons, the four lines of who is next and its list', () => {
  assert.deepEqual(turnero.room.counter, {
    title: both('Puesto {desk}', 'Desk {desk}'),
    attends: both('Colas que atiende', 'Queues it takes'),
    call: both('Llamar al siguiente', 'Call the next one'),
    again: both('Repetir', 'Repeat'),
    next: both('Sigue {ticket}, esperando hace {minutes} min', '{ticket} is next, {minutes} min waiting'),
    justNow: both('Sigue {ticket}, recién llegado', '{ticket} is next, just arrived'),
    nobody: both('Nadie espera en estas colas. Sumá otra.', 'Nobody is waiting in these queues. Add another.'),
    list: both('En espera, por orden de llegada', 'Waiting, in order of arrival'),
    columns: { ticket: both('Turno', 'Ticket'), queue: both('Cola', 'Queue'), wait: both('Espera', 'Wait') },
    minutes: both('{minutes} min'),
    you: both('vos', 'you'),
    more: both('y {count} más', 'and {count} more'),
    empty: both('No queda nadie esperando.', 'Nobody is left waiting.')
  });
});

test('R51 (S24): the way of the number, four stops in order, the bridge and the paper inside the container', () => {
  const { stops, ...print } = turnero.print;
  assert.deepEqual(print, {
    id: 'impresora',
    title: both('Una impresora que solo hablaba con un Ubuntu viejo', 'A printer that only spoke to an old Ubuntu'),
    lead: both(
      'La impresora térmica solo tenía driver para una versión antigua de Ubuntu. En lugar de atar todo el sistema a esa máquina, encerré el driver en un contenedor y le puse adelante un puente en Java. Este es el camino de {ticket}:',
      'The thermal printer only had a driver for an old Ubuntu release. Instead of tying the whole system to that machine, I sealed the driver in a container and put a Java bridge in front of it. This is the way {ticket} went:'
    ),
    container: both('Contenedor Docker con el Ubuntu viejo', 'Docker container with the old Ubuntu')
  });
  assert.deepEqual(Object.values(stops).map(({ title, text }) => [title, text]), [
    [both('El tótem', 'The kiosk'), both('Manda la cola elegida.', 'It sends the chosen queue.')],
    [both('MySQL'), both('Le suma uno al último número de esa cola.', 'It adds one to the last number of that queue.')],
    [both('El puente en Java', 'The Java bridge'), both('Recibe el número y le habla al driver.', 'It receives the number and talks to the driver.')],
    [both('El papel', 'The paper'), both('Logo, fecha, número en grande y corte.', 'Logo, date, the number in large type, and the cut.')]
  ]);
});

test('R51 (S25, S40): who runs the queues, the seven technologies and the settings capture, the only one left, in a window', () => {
  assert.deepEqual([turnero.made.id, turnero.made.title], ['configuracion', both('Las colas las maneja el CED', 'The CED runs its own queues')]);
  assert.deepEqual(turnero.made.texts, [
    both('Qué colas ofrece el tótem, con qué letra, en qué orden y qué avisos rota el monitor: todo se cambia desde la configuración, sin tocar código.',
      'Which queues the kiosk offers, with which letter, in which order, and which notices the monitor rotates: all of it changes from the settings, without touching code.'),
    both('Tótem, puestos y monitor son aplicaciones web sobre una misma API. Cada puesto entra con su usuario, y el monitor pregunta cada cinco segundos a quién se llamó.',
      'Kiosk, desks and monitor are web apps on one API. Each desk signs in with its own user, and the monitor asks every five seconds who has been called.')
  ]);
  assert.deepEqual(turnero.made.chips, ['React', 'Vite', 'Node.js', 'Express', 'MySQL', 'Java', 'Docker'].map((name) => both(name)));
  assert.deepEqual(turnero.capture, {
    src: 'assets/site/turnero-config.webp', alt: both('Configuración de las colas que ofrece el tótem', 'Settings for the queues the kiosk offers'),
    caption: both('Configuración', 'Settings'), frame: 'window'
  });
  assert.ok(onlyOnThePage(turnero.capture.src), 'the settings live on this page, not on the panel');
});

test('R51 (S1, S26): its links are the two ways back, the mail and its two jumps; nothing names or links a repository', () => {
  const links = (node) => (node && typeof node === 'object' ? [...(typeof node.href === 'string' ? [node.href] : []), ...Object.values(node).flatMap(links)] : []);
  assert.deepEqual(links(turnero).sort(), ['#sala', '#totem', '../#turnero', '../#turnero', `mailto:${PROFILE.email}`].sort());
  assert.deepEqual([turnero.contact.id, turnero.contact.title, turnero.contact.text], ['contacto',
    both('¿Tu atención al público todavía depende de una fila?', 'Does your front desk still depend on a line?'),
    both('Puedo diseñar el sistema y dejarlo andando con el hardware que ya tenés.', 'I can design the system and get it running on the hardware you already have.')]);
  assert.deepEqual(turnero.contact.actions.map(({ label }) => label), [both(PROFILE.email), both('Volver al portfolio', 'Back to the portfolio')]);
  assert.doesNotMatch(JSON.stringify(turnero), /github|reimonlp|https?:/i);
});

// ---------- R52: the reiBOT page ----------

const reibot = projectPage('reibot');
const reibotPart = (id) => reibot.sections.find((item) => item.id === id);

test('R52 (S4–S8, S19): the header follows the panel, shows its sample chat in the phone and jumps to the commands; the panel links the page', () => {
  const home = panel('reibot');
  assert.deepEqual([reibot.title, reibot.eyebrow, reibot.chapter, reibot.highlight], [home.title, home.eyebrow, 'unlp', home.highlight]);
  assert.deepEqual(reibot.documentTitle, both('reiBOT — reimon.dev'));
  assert.equal(reibot.back.href, '../#reibot');
  assert.deepEqual(reibot.actions.map((action) => action.href), ['#contacto', '#advisor-title']);
  assert.deepEqual(reibot.capture, { of: 'reibot', frame: 'chat' });
  assert.deepEqual(reibot.figures, [
    { value: both('22'), label: both('respuestas frecuentes, cada una a un comando de distancia', 'frequent answers, each one command away') },
    { value: both('6'), label: both('caracteres en el código de cada grupo', "characters in each group's code") },
    { value: both('1'), label: both('grupo por comisión, creado desde la API', 'group per class section, created from the API') },
    { value: both('4'), label: both('comandos de lista negra para los administradores', 'blacklist commands for the admins') }
  ]);
  assert.deepEqual(home.page, { href: 'reibot/', label: both('Ver comandos →', 'See commands →') });
  assert.equal(home.link, undefined);
});

test('R52 (S9): five numbered sections in order', () => {
  assert.deepEqual(reibot.sections.map((item) => item.id), ['problem', 'advisor', 'gates', 'safety', 'stack']);
  reibot.sections.forEach(({ name }, index) => { for (const text of [name.es, name.en]) assert.ok(text.startsWith(`0${index + 1} · `), text); });
});

test('R52 (S11–S14): four command steps, four moderation cards and four API items', () => {
  assert.deepEqual(reibotPart('advisor').steps.map((step) => step.lead.es), ['Buscar.', 'Sumarse.', 'Preguntar.', 'Sumar respuestas.']);
  assert.deepEqual(reibotPart('gates').cards.map((card) => card.title.es), ['Lista negra', 'Limpieza con confirmación', 'Enlaces vigilados', 'Grupos cerrados']);
  assert.deepEqual(reibotPart('safety').cuts.map((cut) => cut.title.es), ['Crea los grupos', 'Los cierra', 'Les da un código', 'Los renombra']);
});

test('R52 (S3, S15–S17): the chips are names; the contact has the address and the way back; nothing names or links a repository', () => {
  assert.deepEqual(reibotPart('stack').chips.map((chip) => chip.es), ['Node.js', 'JavaScript', 'whatsapp-web.js', 'Puppeteer', 'Express', 'MongoDB', 'Mongoose']);
  assert.deepEqual(reibot.contact.actions.map((action) => action.href), [`mailto:${PROFILE.email}`, '../#reibot']);
  assert.doesNotMatch(JSON.stringify(reibot), /github|https?:/i);
});

// ---------- R53: the Curso Inicial page ----------

const course = projectPage('curso-inicial');

test('R53 (S2, S3, S7): the header follows the panel, with the title, the description and the way back of the page', () => {
  const home = panel('curso-inicial');
  assert.deepEqual([course.title, course.eyebrow, course.chapter, course.highlight], [home.title, home.eyebrow, 'unlp', home.highlight]);
  assert.deepEqual([course.title, course.eyebrow, course.highlight], [both('Curso Inicial 2022', 'Intro Course 2022'), both('UNLP · CEFI · 2022'), both('2022')]);
  assert.deepEqual(course.documentTitle, both('Curso Inicial 2022 — reimon.dev', 'Intro Course 2022 — reimon.dev'));
  assert.deepEqual(course.description, both(
    'Curso Inicial 2022: la aplicación web que publicó los horarios del ingreso a la Facultad de Informática de la UNLP. Cada ingresante escribía su comisión y veía su mes, en el aula o por Webex.',
    'Intro Course 2022: the web app that published the timetables of the intake at the School of Computer Science, UNLP. Each incoming student typed their group and saw their month, in the classroom or on Webex.'
  ));
  assert.deepEqual(course.back, { href: '../#curso-inicial', label: both('← Volver al portfolio', '← Back to the portfolio') });
  assert.deepEqual(course.pitch, both(
    'En 2022, el ingreso a la Facultad de Informática volvió al aula a medias: la otra mitad seguía por Webex. Hice la aplicación que le mostraba a cada ingresante su mes con solo escribir su comisión.',
    "In 2022, the School of Computer Science's intake went back to the classroom only halfway: the other half followed on Webex. I built the app that showed every incoming student their month from nothing but their group."
  ));
  assert.deepEqual(home.page, { href: 'curso-inicial/', label: both('Ver cómo funcionó →', 'See how it worked →') });
});

test('R53, R48 (S1, S33): its data is what every page takes from its panel and its sixteen parts, with no sections, figures or actions', () => {
  const HEADER = ['id', 'documentTitle', 'description', 'back', 'chapter', 'eyebrow', 'title', 'highlight'];
  const PARTS = ['pitch', 'first', 'weekdays', 'months', 'modes', 'lecture', 'until', 'ask', 'month', 'subjects', 'room', 'grid', 'code', 'original', 'capture', 'contact'];
  assert.deepEqual(Object.keys(course).sort(), [...HEADER, ...PARTS].sort());
});

test('R53 (S8, S13, S14): it opens with M7A; the field has its label, its help and the message for a name that does not exist, and the button the other division', () => {
  assert.deepEqual(course.first.group, { shift: 'M', number: 7, division: 'A' });
  assert.deepEqual([course.first.name, course.first.other, course.first.longest], ['M7A', 'B', 4]);
  assert.deepEqual(course.ask, {
    label: both('Escribí tu comisión', 'Type your group'),
    hint: both('Mañana o tarde (M o T), 1 a 20, división A o B.', 'Morning or afternoon (M or T), 1 to 20, division A or B.'),
    wrong: both('{group} no existe. Probá con M o T, un número del 1 al 20 y A o B.', '{group} does not exist. Try M or T, a number from 1 to 20 and A or B.'),
    swap: both('Ver la división {division}', 'See division {division}')
  });
});

test('R53 (S17): the texts of the month, its weekdays, its two dated months, how a class is given and the names of the subjects', () => {
  assert.deepEqual(course.month, {
    title: both('El mes de {group}', "{group}'s month"),
    shared: both('El mismo que de {first} a {last}, del 1 de febrero al 4 de marzo.', 'The same from {first} to {last}, 1 February to 4 March.')
  });
  assert.deepEqual(course.weekdays, [both('Lunes', 'Monday'), both('Martes', 'Tuesday'), both('Miércoles', 'Wednesday'), both('Jueves', 'Thursday'), both('Viernes', 'Friday')]);
  assert.deepEqual(course.months, { 2: both('feb', 'Feb'), 3: both('mar', 'Mar') });
  assert.deepEqual(course.modes, { room: both('En el aula', 'In the classroom'), webex: both('Por Webex', 'On Webex') });
  assert.deepEqual([course.lecture, course.until], [both('teoría', 'lecture'), both('a', 'to')]);
  assert.deepEqual(course.subjects, [
    { id: 'MAT0', name: both('Matemática 0', 'Mathematics 0') },
    { id: 'EPA', name: both('Expresión de Problemas y Algoritmos', 'Expressing Problems and Algorithms') },
    { id: 'COC', name: both('Conceptos de Organización de Computadoras', 'Concepts of Computer Organization') }
  ]);
});

test('R53 (S6, S18–S22): the parts after the hero, with their address, their heading and their texts', () => {
  assert.deepEqual([course.room, course.grid, course.code, course.original, course.contact].map(({ id, title }) => [id, title]), [
    ['aula', both('Dos divisiones, un aula', 'Two divisions, one classroom')],
    ['grilla', both('Todo el ingreso, en una sola grilla', 'The whole intake, in a single grid')],
    ['codigo', both('Cuatro bits por comisión', 'Four bits per group')],
    ['original', both('Así lo veía cada ingresante', 'What every incoming student saw')],
    ['contacto', both('¿Tus horarios cambian según quién los mire?', 'Do your timetables change depending on who reads them?')]
  ]);
  assert.deepEqual([course.room.lead, course.grid.lead, ...course.code.texts, course.original.text, course.contact.text], [
    both('Cuando la división A tenía práctica en el aula, la B la seguía desde su casa. En MAT0 y EPA cada división tenía su día de aula; en COC se turnaban semana por medio, hasta la cuarta. Las teorías fueron siempre por Webex, para todos.',
      'While division A had its practice in the classroom, B followed it from home. In MAT0 and EPA each division had its classroom day; in COC they took turns every other week, up to the fourth. Lectures were always on Webex, for everyone.'),
    both('De esta semana salen los horarios de las 16 comisiones. Está resaltado lo que le toca a {group}; la aplicación hacía esa lectura por cada ingresante.',
      'This one week holds the timetables of all 16 groups. What belongs to {group} is highlighted; the app did that reading for every incoming student.'),
    both('La app no guardaba ningún horario. Traducía la comisión a un código de cuatro bits, lo buscaba en la grilla y recorría el curso día por día para decidir qué clase tocaba y si era en el aula o por Webex.',
      'The app stored no timetable. It turned the group into a four-bit code, looked it up in the grid and walked the course day by day to decide which class came next and whether it was in the classroom or on Webex.'),
    both('El código era también la dirección de cada horario, `/c/{code}`: un solo enlace le servía a todo el grupo.',
      'The code was also the address of each timetable, `/c/{code}`: one link was enough for the whole group.'),
    both('Un mes por pantalla, con la materia, la hora y un ícono para el aula, la cámara o la teoría; también se podía imprimir. Sin cuentas ni base de datos: la comisión alcanzaba.',
      'One month per screen, with the subject, the time and an icon for the classroom, the camera or the lecture; it could be printed too. No accounts and no database: the group was enough.'),
    both('Puedo convertir una grilla complicada en la vista que cada persona necesita.', 'I can turn a complicated grid into the view each person needs.')
  ]);
});

test('R53 (S18–S20): the words of the classroom, of the grid and of the four bits; nothing says a division by itself', () => {
  const { id, title, lead, ...room } = course.room;
  assert.deepEqual(room, {
    caption: both('Las prácticas de {group}: quién iba al aula cada día', "{group}'s practice classes: who went to the classroom each day"),
    place: both('El aula', 'The classroom'),
    week: both('Semana {week}', 'Week {week}'),
    home: both('{division} por Webex', '{division} on Webex')
  });
  assert.deepEqual([course.grid.caption, course.grid.shifts, course.grid.practices, course.grid.lectures, course.grid.key], [
    both('La grilla semanal de todas las comisiones', 'The weekly grid of every group'),
    { M: both('Mañana', 'Morning'), T: both('Tarde', 'Afternoon') }, both('prácticas', 'practice classes'), both('teorías', 'lectures'),
    { room: both('en el aula', 'in the classroom'), webex: both('por Webex', 'on Webex'), weekly: both('se turnan cada semana', 'they take turns every week') }
  ]);
  assert.deepEqual(course.code.parts, {
    shift: both('turno {shift}', 'shift {shift}'), division: both('división {division}', 'division {division}'), numbers: both('del {first} al {last}', '{first} to {last}')
  });
});

test('R53, R1 (S8, S19): the course had 16 groups: no text of the page counts 80', () => {
  for (const { es, en } of pageStrings(course)) for (const text of [es, en]) assert.doesNotMatch(text, /\b80\b|ochenta|eighty/i, text);
});

test('R53, R58 (S21, S34): the app itself, with the technologies that left the panel and its capture in a window, described as there', () => {
  const [shot] = panel('curso-inicial').shots;
  assert.deepEqual(course.original.chips, ['Python', 'Flask', 'Jinja', 'FullCalendar', 'JavaScript', 'Bootstrap', 'jQuery'].map((name) => both(name)));
  assert.deepEqual(course.capture, { src: 'assets/site/curso-original.webp', alt: shot.alt, caption: both('Curso Inicial 2022 - UNLP Informática'), frame: 'window' });
});

test('R53 (S1, S22, S23): its three links are the two ways back and the mail; nothing names or links the repository', () => {
  const links = (node) => (node && typeof node === 'object' ? [...(typeof node.href === 'string' ? [node.href] : []), ...Object.values(node).flatMap(links)] : []);
  assert.deepEqual(links(course), ['../#curso-inicial', `mailto:${PROFILE.email}`, '../#curso-inicial']);
  assert.deepEqual(course.contact.actions.map(({ label }) => label), [both(PROFILE.email), both('Volver al portfolio', 'Back to the portfolio')]);
  assert.doesNotMatch(JSON.stringify(course), /github|reimonlp|ingreso_info_unlp|https?:/i);
});

// ---------- R54: the Cinema CEFI page ----------

const cinema = projectPage('cinema');
const cinemaPart = (id) => cinema.sections.find((item) => item.id === id);

test('R54 (S4–S8, S19, S23): the header follows the panel, shows its projected results on a screen and jumps to the vote; the panel links the page', () => {
  const home = panel('cinema');
  assert.deepEqual([cinema.title, cinema.eyebrow, cinema.chapter, cinema.highlight], [home.title, home.eyebrow, 'unlp', home.highlight]);
  assert.deepEqual(cinema.documentTitle, both('Cinema CEFI — reimon.dev'));
  assert.equal(cinema.back.href, '../#cinema');
  assert.deepEqual(cinema.actions.map((action) => action.href), ['#contacto', '#advisor-title']);
  assert.deepEqual(cinema.capture, { src: home.app.src, alt: home.app.alt, frame: 'screen' });
  assert.deepEqual(cinema.figures.map((figure) => figure.value.es), ['3', '1', '3', '1']);
  assert.deepEqual(home.page, { href: 'cinema/', label: both('Seguir leyendo →', 'Keep reading →') });
});

test('R54 (S10, S11): seven sections in the order of the night, the screens fifth, the billboard sixth and the stack last', () => {
  assert.deepEqual(cinema.sections.map((item) => item.id), ['problem', 'advisor', 'gates', 'safety', 'app', 'billboard', 'stack']);
  assert.deepEqual(cinema.sections.map((item) => [item.name, item.title]), [
    [both('01 · El problema', '01 · The problem'), both('Una sala, una función, muchas opiniones', 'One room, one screening, many opinions')],
    [both('02 · Cómo se vota', '02 · How the vote works'), both('De la cartelera al podio', 'From the line-up to the podium')],
    [both('03 · Las reglas', '03 · The rules'), both('Una semana de jueves a miércoles', 'A week from Thursday to Wednesday')],
    [both('04 · De Trello a la pantalla', '04 · From Trello to the screen'), both('El equipo cambia la cartelera, la web se actualiza sola', 'The team edits the line-up, the site updates itself')],
    [both('05 · Las pantallas', '05 · The screens'), both('Votar y mirar los números', 'Voting and watching the numbers')],
    [both('06 · En cartelera', '06 · Now showing'), both('La cartelera de 2022', 'The 2022 line-up')],
    [both('07 · Con qué está hecho', '07 · What it is built with'), both('Sin contraseñas ni panel de carga', 'No passwords, no admin panel')]
  ]);
});

test('R54 (S12): the billboard shows the three 2022 flyers in screening order, each with its description, film and date', () => {
  assert.deepEqual(cinemaPart('billboard').posters.map(({ src, alt, caption, when }) => [src, alt, caption, when]), [
    ['assets/site/cine-flyer-broly.webp', both('Flyer de la función del miércoles 14/9 en la Sala CEFI: Dragon Ball Super: Broly', 'Flyer for the Wednesday 14 September screening in the CEFI room: Dragon Ball Super: Broly'),
      both('Dragon Ball Super: Broly'), both('14 sep. 2022 · función inaugural', '14 Sep 2022 · opening night')],
    ['assets/site/cine-flyer-animatrix.webp', both('Flyer de la función del miércoles 28/9 en la Sala CEFI: The Animatrix', 'Flyer for the Wednesday 28 September screening in the CEFI room: The Animatrix'),
      both('The Animatrix'), both('28 sep. 2022', '28 Sep 2022')],
    ['assets/site/cine-flyer-moonfall.webp', both('Flyer de la función del miércoles 5/10 en la Sala CEFI: Moonfall', 'Flyer for the Wednesday 5 October screening in the CEFI room: Moonfall'),
      both('Moonfall'), both('5 oct. 2022', '5 Oct 2022')]
  ]);
});

test('R54 (S13): the billboard has the Cinema CEFI card, a square image with its description and caption; its images are registered and live only on this page', () => {
  const { call, posters } = cinemaPart('billboard');
  assert.equal(call.src, 'assets/site/cine-placa.webp');
  assert.deepEqual(call.alt, both('Placa de Cinema CEFI: «Elegí la película», con la dirección cinecefi.franjainfounlp.ar', 'Cinema CEFI card: “Pick the film”, with the address cinecefi.franjainfounlp.ar'));
  assert.deepEqual(call.caption, both('La placa que llevaba a la votación', 'The card that sent students to the vote'));
  assert.equal(imageEntry(call.src).width, imageEntry(call.src).height);
  for (const { src } of [...posters, call]) {
    assert.ok(imageEntry(src), `${src} is registered`);
    assert.ok(onlyOnThePage(src), `${src} is on no panel`);
  }
});

test('R54 (S16): the billboard claims the announcements and the vote from October on, and calls no film of the three voted', () => {
  const { lead, posters } = cinemaPart('billboard');
  assert.deepEqual(lead, both(
    'Cada función se anunciaba en las redes del Centro de Estudiantes; desde octubre, la película salía de la votación:',
    "Every screening was announced on the Student Union's social accounts; from October on, the film came out of the vote:"
  ));
  assert.doesNotMatch(JSON.stringify(posters), /vot/i);
});

test('R54 (S11–S14, S84): four steps with no code beside the films window, which left the panel; four rule cards and four pass items', () => {
  const steps = cinemaPart('advisor').steps;
  assert.deepEqual(steps.map((step) => step.lead.es), ['Entrar.', 'Elegir.', 'Votar.', 'Seguir.']);
  assert.deepEqual(steps.flatMap((step) => [step.text.es, step.text.en]).flatMap((text) => codeParts(text).filter((part) => part.code)), []);
  assert.deepEqual(cinemaPart('advisor').capture, {
    src: 'assets/site/cine-peliculas.webp',
    alt: both('Películas en votación, con sus pósters', 'Films up for the vote, with their posters'),
    caption: both('Cinema CEFI'),
    frame: 'window'
  });
  assert.ok(onlyOnThePage(cinemaPart('advisor').capture.src));
  assert.deepEqual(cinemaPart('gates').cards.map((card) => card.title.es), ['Abre el jueves, cierra el miércoles', 'Tres votos, uno por película', 'El 2º y el 3º siguen', 'Semanas sin función']);
  assert.deepEqual(cinemaPart('safety').cuts.map((cut) => cut.title.es), ['Lee el tablero', 'Prepara cada película', 'Cuenta los votos', 'Publica']);
});

test('R54, R58 (S8, S68): the vote and stats screens, each in a window headed "Cinema CEFI", live only on this page', () => {
  assert.deepEqual(cinemaPart('app').screens.map(({ src, alt, caption, frame, title, text }) => [src, alt.es, alt.en, caption, frame, title, text]), [
    ['assets/site/cine-pelicula.webp', 'Una película: tráiler, sinopsis y botón para votarla', 'One film: trailer, synopsis and the button to vote for it', both('Cinema CEFI'), 'window',
      both('Votar', 'Vote'), both('El tráiler, la sinopsis y el botón del voto en la misma pantalla.', 'The trailer, the synopsis and the vote button on the same screen.')],
    ['assets/site/cine-estadisticas.webp', 'Votos y participantes de la semana, del mes y en total', 'Votes and voters this week, this month and overall', both('Cinema CEFI'), 'window',
      both('Estadísticas', 'Stats'), both('Votos y participantes de la semana, del mes y desde el primer día.', 'Votes and voters this week, this month and since day one.')]
  ]);
  for (const { src } of cinemaPart('app').screens) assert.ok(onlyOnThePage(src), `${src} left the panel`);
});

test('R54 (S3, S15–S17): the chips are names; the contact has the address and the way back; nothing names or links the repository', () => {
  assert.deepEqual(cinemaPart('stack').chips.map((chip) => chip.es), ['Python', 'Flask', 'Jinja', 'SQLite', 'Google OAuth', 'Trello', 'Bootstrap']);
  assert.deepEqual(cinema.contact.actions.map((action) => action.href), [`mailto:${PROFILE.email}`, '../#cinema']);
  assert.doesNotMatch(JSON.stringify(cinema), /github|cine_cefi|https?:/i);
});

// ---------- R55: the Pyzza! page ----------

const pyzza = projectPage('pyzza');

test('R55 (S1, S2, S3, S7): the Pyzza! page: its label and title are the panel\'s, its title, description, back link, pitch and two jumps, and the panel links to it', () => {
  const home = panel('pyzza');
  assert.deepEqual([pyzza.title, pyzza.eyebrow, pyzza.chapter], [home.title, home.eyebrow, 'food']);
  assert.deepEqual([pyzza.title, pyzza.eyebrow], [both('Pyzza!'), both('Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022')]);
  assert.deepEqual(pyzza.documentTitle, both('Pyzza! — reimon.dev'));
  assert.deepEqual(pyzza.description, both(
    'Pyzza!: la aplicación que calculaba el costo real de cada pizza vegana de un emprendimiento propio en La Plata. Ingredientes, preparaciones, merma, gas y margen, en un solo precio.',
    'Pyzza!: the app that worked out the real cost of every vegan pizza I sold from my own business in La Plata. Ingredients, preparations, trim waste, gas and margin, in a single price.'
  ));
  assert.deepEqual(pyzza.back, { href: '../#pyzza', label: both('← Volver al portfolio', '← Back to the portfolio') });
  assert.deepEqual(pyzza.pitch, both(
    'Vendía pizzas veganas con quesos vegetales propios y necesitaba saber cuánto me costaba cada una de verdad. Desarrollé la aplicación que hace esa cuenta y propone el precio de venta.',
    'I sold vegan pizzas with plant-based cheeses of my own making, and I needed to know what each one really cost me. I built the app that does that sum and proposes the sale price.'
  ));
  assert.deepEqual(pyzza.actions, [
    { href: '#contacto', label: both('Hablemos', "Let's talk") },
    { href: '#cuenta', label: both('Ver la cuenta ↓', 'See the sum ↓') }
  ]);
  assert.deepEqual(home.page, { href: 'pyzza/', label: both('Continuar leyendo →', 'Continue reading →') });
});

test('R55 (S7): the Margarita is served whole, described and with its price of 2021', () => {
  assert.deepEqual(pyzza.served, {
    src: 'assets/site/pyzza-pizza.webp',
    alt: both('Pizza Margarita vegana con tomate, albahaca y orégano', 'Vegan Margarita pizza with tomato, basil and oregano'),
    name: both('Margarita'),
    price: both('$500'),
    when: both('precio de 2021', '2021 price, in pesos')
  });
});

test('R55 (S6, S8, S11, S19, S20): the parts after the hero, each with its address, its heading and its lead', () => {
  assert.deepEqual([pyzza.bill, pyzza.prices, pyzza.made, pyzza.contact].map(({ id, title }) => [id, title]), [
    ['cuenta', both('La misma pizza, cortada por lo que cuesta', 'The same pizza, cut by what it costs')],
    ['precios', both('Subí un precio y mirá la carta', 'Raise a price and watch the menu')],
    ['app', both('No guarda ningún costo: lo calcula cada vez', 'It stores no cost: it works it out every time')],
    ['contacto', both('¿Sabés cuánto te cuesta de verdad lo que vendés?', 'Do you know the real cost of what you sell?')]
  ]);
  assert.deepEqual([pyzza.bill.lead, pyzza.prices.lead, ...pyzza.made.texts, pyzza.contact.text], [
    both('El cliente ve una Margarita a $500. Pyzza! ve diez costos, y acá cada porción es tan ancha como el suyo.', 'The customer sees a Margarita for $500. Pyzza! sees ten costs, and here each portion is as wide as its own.'),
    both('Los insumos cambiaban de precio seguido. La app vuelve a calcular las preparaciones, las once pizzas y la carta con cada precio nuevo. Acá hace lo mismo.', 'Supplies changed price often. With every new price the app works out the preparations, the eleven pizzas and the menu again. Here it does the same.'),
    both('Cambiar un precio no obliga a corregir nada más. Cada costo sale del último precio de cada ingrediente en el momento de abrir la página, y los precios anteriores quedan guardados con su fecha.', 'Changing a price leaves nothing else to correct. Every cost comes from the latest price of each ingredient the moment the page opens, and the former prices are kept with their date.'),
    both('La carta, con fotos y precios, es pública. El detalle de los costos queda detrás del inicio de sesión.', 'The menu, with photos and prices, is public. The cost breakdown stays behind the sign-in.'),
    both('Puedo convertir tus recetas, insumos y precios en una herramienta que calcule el costo real y el precio de venta.', 'I can turn your recipes, supplies and prices into a tool that works out the real cost and the sale price.')
  ]);
});

test('R55 (S8): the bill has the ten costs of the Margarita in order, four of them with the rule of the app that shows there', () => {
  assert.deepEqual(pyzza.bill.portions.map(({ name, value, note }) => [name.es, name.en, value.es, value.en, note?.es, note?.en]), [
    ['Queso de papa', 'Potato cheese', '$41,66', '$41.66', 'Es otra receta. Rinde para cuatro pizzas y cada una paga su parte.', 'It is a recipe of its own. It makes enough for four pizzas, and each one pays its share.'],
    ['Tomate', 'Tomato', '$41,26', '$41.26', 'Lleva 400 g y se pagan 421: el tomate rinde 95 %, y lo que se descarta también cuesta.', 'It takes 400 g and pays for 421: tomato yields 95%, and what is trimmed away costs money too.'],
    ['Caja', 'Box', '$23,00', '$23.00', undefined, undefined],
    ['Prepizza', 'Pizza base', '$21,40', '$21.40', 'Otra receta dentro de la receta, con su propia hora de horno.', 'Another recipe inside the recipe, with an hour of oven of its own.'],
    ['Albahaca', 'Basil', '$17,50', '$17.50', undefined, undefined],
    ['Salsa de tomate', 'Tomato sauce', '$11,78', '$11.78', undefined, undefined],
    ['Aceite de oliva', 'Olive oil', '$5,80', '$5.80', undefined, undefined],
    ['Orégano', 'Oregano', '$2,96', '$2.96', undefined, undefined],
    ['Gas', 'Gas', '$1,06', '$1.06', '20 minutos de horno, por lo que consume y lo que vale el gas.', '20 minutes in the oven, by what it burns and what gas costs.'],
    ['Sal', 'Salt', '$0,40', '$0.40', undefined, undefined]
  ]);
});

test('R55 (S8): the ten costs add up to what making it costs, three times the cost shown is the margin, and that rounds to the menu\'s price', () => {
  assert.deepEqual(pyzza.bill.totals, [
    { label: both('Hacerla cuesta', 'Making it costs'), value: both('$166,82', '$166.82') },
    { label: both('Con un margen de 200 %', 'With a 200% margin'), value: both('$500,46', '$500.46') },
    { label: both('En la carta', 'On the menu'), value: both('$500'), note: both('redondeado a los $50 más cercanos', 'rounded to the nearest $50') }
  ]);
  const centsOf = (text) => Math.round(Number(text.en.slice(1)) * 100);
  const [cost, margin] = pyzza.bill.totals.map(({ value }) => centsOf(value));
  assert.equal(pyzza.bill.portions.reduce((sum, { value }) => sum + centsOf(value), 0), cost);
  assert.equal(margin, 3 * cost);
});

test('R55 (S9): a price card on each of the six widest portions, a photo in five of them and one colour in the other five', () => {
  assert.deepEqual(pyzza.bill.portions.map(({ src, tone, tag }) => [src ?? tone, tag?.es, tag?.en]), [
    ['assets/site/pyzza-porcion-paparella.webp', 'Queso', 'Cheese'],
    ['assets/site/pyzza-porcion-tomate.webp', 'Tomate', 'Tomato'],
    ['box', 'Caja', 'Box'],
    ['assets/site/pyzza-porcion-prepizza.webp', 'Prepizza', 'Base'],
    ['assets/site/pyzza-porcion-albahaca.webp', 'Albahaca', 'Basil'],
    ['assets/site/pyzza-porcion-salsa.webp', 'Salsa', 'Sauce'],
    ['oil', undefined, undefined], ['herb', undefined, undefined], ['gas', undefined, undefined], ['salt', undefined, undefined]
  ]);
});

test('R55 (S11, S12): six ingredients in order, each with its pack, its 2021 price and the ends of its slider; the three costs and the texts of the part', () => {
  const { supplies, costs, pick, costsTitle, reset, menuTitle, before } = pyzza.prices;
  assert.deepEqual(supplies.map(({ name, pack, price, lowest, highest }) => [name.es, name.en, pack.es, pack.en, price, lowest, highest]), [
    ['Harina', 'Flour', 'el kilo', 'a kilo', 45, 23, 135],
    ['Papa', 'Potato', 'el kilo', 'a kilo', 48, 24, 144],
    ['Tomate', 'Tomato', 'el kilo', 'a kilo', 98, 49, 294],
    ['Limón', 'Lemon', 'el kilo', 'a kilo', 150, 75, 450],
    ['Levadura nutricional', 'Nutritional yeast', 'los 200 g', 'for 200 g', 385, 193, 1155],
    ['Aceite de oliva', 'Olive oil', 'el medio litro', 'a half litre', 290, 145, 870]
  ]);
  assert.deepEqual(costs.map(({ name, value }) => [name, value]), [
    [both('Prepizza', 'Pizza base'), both('$21,40', '$21.40')],
    [both('Queso de papa', 'Potato cheese'), both('$41,66', '$41.66')],
    [both('Una Margarita', 'One Margarita'), both('$166,82', '$166.82')]
  ]);
  assert.deepEqual([pick, costsTitle, reset, menuTitle, before], [
    both('Ingrediente', 'Ingredient'), both('Lo que cuesta hacer', 'What it costs to make'), both('Volver a los precios de 2021', 'Back to the 2021 prices'),
    both('La carta', 'The menu'), both('antes', 'was')
  ]);
});

test('R55 (S15): what the menu says, in five sentences', () => {
  assert.deepEqual(pyzza.prices.says, {
    start: both('Estos son los precios de 2021, en pesos.', 'These are the 2021 prices, in Argentine pesos.'),
    same: both('Cambió el costo, pero ningún precio de la carta: el redondeo a $50 lo absorbe.', 'The cost changed, but no price on the menu did: rounding to $50 absorbs it.'),
    one: both('Cambia 1 de las 11 pizzas.', '1 of the 11 pizzas changes.'),
    many: both('Cambian {n} de las 11 pizzas.', '{n} of the 11 pizzas change.'),
    all: both('Cambian las 11 pizzas.', 'All 11 pizzas change.')
  });
});

test('R55 (S13): the eleven pizzas in the order of the app, each with the toppings its menu says, its price of 2021 and a photo of its own', () => {
  const { menu } = pyzza.prices;
  assert.deepEqual(menu.map(({ name, toppings, price }) => [name.es, name.en, toppings.es, toppings.en, price]), [
    ['Margarita', 'Margarita', 'Tomate, albahaca, orégano, oliva', 'Tomato, basil, oregano, olive oil', 500],
    ['Fugazza', 'Fugazza', 'Cebolla rehogada, orégano, aceitunas verdes', 'Softened onion, oregano, green olives', 550],
    ['Ratatouille', 'Ratatouille', 'Confit de tomate, zucchini, cebolla y berenjena', 'Confit of tomato, courgette, onion and aubergine', 550],
    ['Espinaca y cherry', 'Spinach and cherry tomato', 'Espinaca, nuez moscada, cherrys salteados', 'Spinach, nutmeg, sautéed cherry tomatoes', 550],
    ['Napolitana', 'Napolitana', 'Tomate, orégano, alcaparras, aceitunas verdes', 'Tomato, oregano, capers, green olives', 550],
    ['Choclo y verdeo', 'Corn and spring onion', 'Salsa blanca vegana, choclo, cebolla de verdeo, aceitunas negras', 'Vegan white sauce, corn, spring onion, black olives', 600],
    ['Funghi', 'Funghi', 'Champiñones, rúcula, aceitunas negras', 'Mushrooms, rocket, black olives', 600],
    ['Tomate y ajo', 'Tomato and garlic', 'Tomate, ajo, orégano, perejil, aceitunas verdes', 'Tomato, garlic, oregano, parsley, green olives', 600],
    ['Morrones asados', 'Roasted peppers', 'Conserva de morrón asado y ajo en aceite', 'Preserved roasted pepper and garlic in oil', 600],
    ['Escabeche', 'Escabeche', 'Berenjena, zanahoria, cebolla y ajo en escabeche', 'Pickled aubergine, carrot, onion and garlic', 600],
    ['Brócoli y morrón', 'Broccoli and red pepper', 'Brócoli, morrón asado, ajo, aceitunas negras', 'Broccoli, roasted pepper, garlic, black olives', 650]
  ]);
  assert.deepEqual(menu.map(({ src }) => src), ['margarita', 'fugazza', 'ratatouille', 'espinaca', 'napolitana', 'choclo', 'funghi', 'tomate-ajo', 'morrones', 'escabeche', 'brocoli'].map((id) => `assets/site/pyzza-carta-${id}.webp`));
});

test('R55 (S19): how it is made has its technologies and two windows, the panel\'s costing and the ingredients list, which is on no panel', () => {
  assert.deepEqual(pyzza.made.chips, ['Python', 'Flask', 'Jinja', 'MySQL', 'Bootstrap', 'JavaScript'].map((name) => both(name)));
  assert.deepEqual(pyzza.made.windows, [
    { src: 'assets/site/pyzza-margarita.webp', alt: panel('pyzza').app.alt, caption: both('Costeo · Margarita', 'Costing · Margarita'), frame: 'window' },
    { src: 'assets/site/pyzza-ingredientes-lista.webp', alt: both('Ingredientes con cantidad, rendimiento y precio', 'Ingredients with quantity, yield and price'), caption: both('Ingredientes', 'Ingredients'), frame: 'window' }
  ]);
  assert.ok(onlyOnThePage('assets/site/pyzza-ingredientes-lista.webp'));
});

test('R55 (S1, S20, S21): its links are the way back, the two jumps, the mail and the portfolio; nothing names or links the repository or the image host', () => {
  const links = (node) => (node && typeof node === 'object' ? [...(typeof node.href === 'string' ? [node.href] : []), ...Object.values(node).flatMap(links)] : []);
  assert.deepEqual(links(pyzza), ['../#pyzza', '#contacto', '#cuenta', `mailto:${PROFILE.email}`, '../#pyzza']);
  assert.deepEqual(pyzza.contact.actions.map(({ label }) => label), [both(PROFILE.email), both('Volver al portfolio', 'Back to the portfolio')]);
  assert.doesNotMatch(JSON.stringify(pyzza), /github|reimonlp|imgur|https?:/i);
});

const centro = projectPage('centro-estudiantes');
const centroPart = (id) => centro.sections.find((item) => item.id === id);

test('R56 (S1, S4, S5, S6, S7, S8, S19): the Centro de Estudiantes page: its title, back link, header photo and figures, and the panel links to it', () => {
  const home = panel('centro-estudiantes');
  assert.deepEqual([centro.title, centro.eyebrow, centro.chapter], [home.title, home.eyebrow, 'unlp']);
  assert.deepEqual(centro.highlight, both('Centro', 'Student'));
  assert.deepEqual(centro.documentTitle, both('Centro de Estudiantes — reimon.dev', 'Student Union — reimon.dev'));
  assert.equal(centro.back.href, '../#centro-estudiantes');
  assert.deepEqual(centro.actions.map((action) => action.href), ['#contacto', '#election-title']);
  assert.deepEqual(centro.actions[1].label, both('Ver la elección ↓', 'See the election ↓'));
  assert.deepEqual(centro.capture, {
    src: home.photos[0],
    alt: both('El equipo de Franja Morada frente a la Facultad de Informática', 'The Franja Morada team in front of the School of Computer Science'),
    frame: 'photo'
  });
  // R56 (S6): the 1.670 is no figure of its own; it shows only as Franja Morada's votes under its bar.
  assert.deepEqual(centro.figures.map((figure) => [figure.value.es, figure.value.en]), [['61,92 %', '61.92%'], ['+888', '+888'], ['+3.500', '3,500+']]);
  assert.deepEqual(home.page, { href: 'centro-estudiantes/', label: both('Ver la historia →', 'Read the story →') });
});

test('R56 (S9, S10, S11): three sections; the election rows give each list its votes and share, the bar its votes over the larger count', () => {
  assert.deepEqual(centro.sections.map((item) => item.id), ['election', 'built', 'lessons']);
  centro.sections.forEach(({ name }, index) => { for (const text of [name.es, name.en]) assert.ok(text.startsWith(`0${index + 1} · `), text); });
  const rows = centroPart('election').lists;
  assert.deepEqual(rows.map((row) => [row.name.es, row.note.es, row.note.en, row.count.es, row.count.en, row.percent.es, row.percent.en]), [
    ['Franja Morada', 'mi lista', 'my list', '1.670', '1,670', '61,92 %', '61.92%'],
    ['La Fuente', 'la segunda lista', 'the runner-up list', '782', '782', '29 %', '29%']
  ]);
  assert.deepEqual(rows.map((row) => row.share), [1, 782 / 1670]);
  // R56 (S8): the word after each list's votes is page data in both languages, not text of the layout.
  assert.deepEqual(centroPart('election').votesWord, both('votos', 'votes'));
  // The lead, the second figure, is the difference of the two lists.
  assert.equal(centro.figures[1].value.es, `+${1670 - 782}`);
});

test('R56 (S12, S14, S16, S17, S74): the systems lead to their own pages, the courses live only on this page, the contact leads back to the panel', () => {
  const cards = centroPart('built').apps;
  assert.deepEqual(cards.map((card) => [card.title, card.href]), [[panel('reibot').title, '../reibot/'], [panel('cinema').title, '../cinema/'], [both('Curso Inicial 2022', 'Curso Inicial 2022'), '../curso-inicial/']]);
  // R56 names the third card by the course, in Spanish in both languages, not by the panel's English title.
  assert.deepEqual(centroPart('built').more, both('Ver el proyecto →', 'See the project →'));
  const { courses } = centroPart('lessons');
  assert.deepEqual(courses.map((course) => course.link), [
    'https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym',
    'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_'
  ]);
  assert.deepEqual(courses.map((course) => course.shots.length), [5, 4]);
  for (const { src } of courses.flatMap((course) => course.shots)) assert.ok(onlyOnThePage(src), `${src} is not on the portfolio`);
  assert.equal(panel('centro-estudiantes').lessons, undefined);
  assert.deepEqual(centro.contact.actions.map((action) => action.href), [`mailto:${PROFILE.email}`, '../#centro-estudiantes']);
  assert.doesNotMatch(JSON.stringify(centro), /github|reimonlp|instagram|blanco|blank/i);
});

const menu = projectPage('menu');
const menuPart = (id) => menu.sections.find((item) => item.id === id);

test('R57 (S25, S26, S27): the Menú page: its title, description, back link, pitch, the panel\'s open recipe and three buttons, and the panel links to it', () => {
  const home = panel('menu');
  assert.deepEqual([menu.title, menu.eyebrow, menu.chapter], [home.title, home.eyebrow, 'software']);
  assert.deepEqual(menu.documentTitle, both('Menú — reimon.dev'));
  assert.deepEqual(menu.description, both(
    'Menú: una PWA de código abierto donde una casa comparte sus recetas, arma el menú del mes y saca la lista de compras, todo en tiempo real.',
    'Menú: an open-source PWA where a household shares its recipes, plans the month’s meals and gets its shopping list, all in real time.'
  ));
  assert.equal(menu.back.href, '../#menu');
  assert.deepEqual(menu.pitch, both(
    '«¿Qué comemos esta semana y qué compramos?» se contesta en un solo lugar. La casa carga sus recetas, las reparte en el mes y la lista de compras sale sumada, en el teléfono de todos y al instante.',
    '“What are we eating this week, and what do we buy?” gets answered in one place. The household adds its recipes, spreads them over the month, and the shopping list comes out added up, on everyone’s phone at once.'
  ));
  assert.deepEqual(menu.capture, { src: 'assets/site/menu-receta.webp', alt: home.shots[0].alt });
  assert.deepEqual(menu.actions, [
    { href: '#contacto', label: both('Hablemos', "Let's talk") },
    { href: 'https://menu.reimon.dev/', label: both('Abrir Menú ↗', 'Open Menú ↗') },
    { href: 'https://github.com/neurohogar/meal-planner', label: both('Ver el código en GitHub ↗', 'View the code on GitHub ↗') }
  ]);
  assert.deepEqual(home.page, { href: 'menu/', label: both('Explorar la app →', 'Explore the app →') });
});

test('R57 (S28, S38): three facts, none a count that ages; the second counts the tested areas, which are names only, in their written order', () => {
  assert.deepEqual(menu.figures, [
    { value: both('1'), label: both('link para sumar a toda la casa', 'link to bring in the whole household') },
    { value: both('5'), label: both('áreas con escenarios Gherkin, probadas por mutación', 'areas with Gherkin scenarios, tested by mutation') },
    { value: both('0'), label: both('reglas o avisos sobre lo que se come', 'rules or warnings about what you eat') }
  ]);
  const { uses, more } = menuPart('tested');
  assert.deepEqual(uses, [
    { name: both('Entrar, grupos e invitaciones', 'Sign-in, groups and invitations') },
    { name: both('Recetas, buscador y sugerencias', 'Recipes, search and suggestions') },
    { name: both('Dos personas editando la misma receta', 'Two people editing the same recipe') },
    { name: both('El calendario del mes', 'The month’s calendar') },
    { name: both('La lista de compras y sus tildes', 'The shopping list and its ticks') }
  ]);
  assert.deepEqual(more, { href: '../bdd-pipeline/', label: both('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') });
});

test('R57 (S29): seven sections, from the problem to the stack, each with its name line and its heading; none tells the progress', () => {
  assert.deepEqual(menu.sections.map(({ name, title }) => [name, title]), [
    [both('01 · El problema', '01 · The problem'), both('Qué comemos y qué compramos', 'What we eat and what we buy')],
    [both('02 · Cómo se usa', '02 · How it works'), both('De la invitación a la mesa', 'From the invitation to the table')],
    [both('03 · El mes', '03 · The month'), both('Todo el mes a la vista', 'The whole month in view')],
    [both('04 · Las compras', '04 · The shopping'), both('La lista se escribe sola', 'The list writes itself')],
    [both('05 · En tiempo real', '05 · In real time'), both('Dos personas, la misma receta', 'Two people, one recipe')],
    [both('06 · Cómo está probado', '06 · How it is tested'), both('Todo probado, del link a los tildes', 'Everything tested, from the link to the ticks')],
    [both('07 · Con qué está hecho', '07 · What it is built with'), both('Un core puro y cáscaras finas', 'A pure core and thin shells')]
  ]);
  assert.ok(menu.sections.every((item) => !item.rows), 'no dated progress rows');
});

test('R57 (S31, S32): four steps beside the recipe list, and the month in a window with one open day; the three captures live only on this page', () => {
  assert.deepEqual(menuPart('advisor').steps.map((step) => [step.lead.es, step.lead.en]), [['Invitar.', 'Invite.'], ['Cargar.', 'Add.'], ['Buscar.', 'Search.'], ['Planificar.', 'Plan.']]);
  const list = menuPart('advisor').capture;
  const { month, day } = menuPart('app');
  assert.deepEqual(list, { src: 'assets/site/menu-recetas.webp', alt: both('Lista de recetas del grupo con buscador y botón para agregar', 'The group’s recipe list with search and an add button') });
  assert.deepEqual(month, {
    src: 'assets/site/menu-mes.webp',
    alt: both('El calendario de diciembre en la computadora: almuerzos y cenas de cada día, con el jueves 17 marcado', 'The December calendar on a computer: each day’s lunches and dinners, with Thursday 17 marked'),
    caption: both('menu.reimon.dev'),
    frame: 'window'
  });
  assert.deepEqual(day, {
    src: 'assets/site/menu-dia.webp',
    alt: both('Jueves 17 de diciembre: tarta de zapallo y ensalada mixta en el almuerzo, omelette en la cena', 'Thursday 17 December: pumpkin tart and mixed salad for lunch, an omelette for dinner')
  });
  for (const { src } of [list, month, day]) assert.ok(onlyOnThePage(src), `${src} is not on the portfolio`);
  assert.deepEqual(Object.keys(IMAGES).filter((file) => file.startsWith('menu-')).sort(), ['menu-dia.webp', 'menu-mes.webp', 'menu-receta.webp', 'menu-recetas.webp'], 'no other Menú capture is on the site');
});

test('R57 (S33, S34, S35): four items of the shopping, each with the total of its meals, in the order of their Spanish names', () => {
  const { needs } = menuPart('shopping');
  const written = (language) => needs.map(({ name, amount, uses }) => [`${name[language]} ${amount}`, uses.map((use) => `${use.recipe[language]} ${use.amount}`)]);
  assert.deepEqual(written('es'), [
    ['Cebolla 6', ['Guiso de lentejas 1', 'Ensalada mixta 1', 'Sopa de calabaza 1', 'Tarta de zapallo 2', 'Ensalada mixta 1']],
    ['Huevos 9', ['Tarta de zapallo 3', 'Omelette 4', 'Milanesas 2']],
    ['Papa 8', ['Guiso de lentejas 3', 'Sopa de calabaza 1', 'Pollo al limón 4']],
    ['Queso cremoso 300 g', ['Tarta de zapallo 200 g', 'Omelette 100 g']]
  ]);
  assert.deepEqual(written('en'), [
    ['Onion 6', ['Lentil stew 1', 'Mixed salad 1', 'Squash soup 1', 'Pumpkin tart 2', 'Mixed salad 1']],
    ['Eggs 9', ['Pumpkin tart 3', 'Omelette 4', 'Milanesas 2']],
    ['Potato 8', ['Lentil stew 3', 'Squash soup 1', 'Lemon chicken 4']],
    ['Soft cheese 300 g', ['Pumpkin tart 200 g', 'Omelette 100 g']]
  ]);
  const names = needs.map(({ name }) => name.es);
  assert.deepEqual(names, [...names].sort((one, other) => one.localeCompare(other, 'es')));
});

test('R57 (S36, S37): the merge of two people on one recipe: what each wrote, the row that loses, and the form with whose each row is', () => {
  const { merge: { yours, theirs, result }, cards } = menuPart('gates');
  assert.deepEqual(yours, { who: both('Vos, editando', 'You, editing'), rows: [{ text: both('Porciones: 8', 'Servings: 8') }, { text: both('Zapallo 1,5 kg', 'Pumpkin 1.5 kg') }] });
  assert.deepEqual(theirs, {
    who: both('Otra persona guarda', 'Someone else saves'),
    rows: [{ text: both('Porciones: 6', 'Servings: 6'), lost: both('queda la tuya', 'yours wins') }, { text: both('Cebolla 3', 'Onion 3') }, { text: both('Nuez moscada', 'Nutmeg') }]
  });
  assert.deepEqual([result.who, result.notice, result.title], [both('Tu formulario', 'Your form'), both('Otro miembro cambió esta receta.', 'Another member changed this recipe.'), both('Tarta de zapallo', 'Pumpkin tart')]);
  assert.deepEqual(result.marks, { yours: both('tuyo', 'yours'), theirs: both('del otro', 'theirs') });
  assert.deepEqual(result.rows.map(({ text, by }) => [text.es, text.en, by]), [
    ['Porciones: 8', 'Servings: 8', 'yours'],
    ['Zapallo 1,5 kg', 'Pumpkin 1.5 kg', 'yours'],
    ['Cebolla 3', 'Onion 3', 'theirs'],
    ['Queso cremoso 200 g', 'Soft cheese 200 g', undefined],
    ['Huevos 3', 'Eggs 3', undefined],
    ['Sal a gusto', 'Salt to taste', undefined],
    ['Nuez moscada', 'Nutmeg', 'theirs']
  ]);
  // The marked rows are exactly each side's rows minus the one that lost, which is not in the form.
  const marked = (side) => result.rows.filter((row) => row.by === side).map((row) => row.text);
  assert.deepEqual(marked('yours'), yours.rows.map((row) => row.text));
  assert.deepEqual(marked('theirs'), theirs.rows.filter((row) => !row.lost).map((row) => row.text));
  for (const { text } of theirs.rows.filter((row) => row.lost)) assert.ok(result.rows.every((row) => row.text.es !== text.es && row.text.en !== text.en), text.es);
  assert.deepEqual(cards.map((card) => [card.title.es, card.title.en]), [
    ['Lo tuyo se queda', 'Yours stays'], ['Lo del otro llega', 'Theirs arrives'], ['Fila por fila', 'Row by row'], ['Un aviso, solo si hace falta', 'One notice, only when needed']
  ]);
});

test('R57 (S23, S25): the contact leads back to the panel; the page names no progress, no count that ages, no author, endpoint or private notes', () => {
  assert.deepEqual(menu.contact.actions.map((action) => action.href), [`mailto:${PROFILE.email}`, '../#menu']);
  assert.doesNotMatch(JSON.stringify(menu), /Ramón|Ligorria|Agus|service_role|supabase\.co|localhost/i);
  assert.doesNotMatch(JSON.stringify(menu), /\b92\b|\b145\b|casos de edición|simultaneous-editing|Cómo avanza|How it is going|18 dic|en desarrollo|pronto|\bsoon\b/i);
});

// Every capture a page shows, wherever it is nested.
const capturesOf = (value) => (value && typeof value === 'object'
  ? [...(value.frame ? [value] : []), ...Object.values(value).flatMap(capturesOf)]
  : []);

test('R52 (S8): the phone with the sample chat is the only capture of the reiBOT page; no avatar beside the commands', () => {
  assert.deepEqual(capturesOf(reibot), [{ of: 'reibot', frame: 'chat' }]);
  assert.equal(reibotPart('advisor').capture, undefined);
});

test('R48, R64 (S1): there are eleven project pages, Mate, Tinta y Disparate included', () => {
  assert.deepEqual(PAGES.map((item) => item.id), ['bdd-pipeline', 'germinator', 'tareas-hogar', 'turnero', 'reibot', 'curso-inicial', 'cinema', 'pyzza', 'centro-estudiantes', 'menu', 'disparate']);
});

test('R48 (S4), R49, R52, R54, R56, R57, R61: every page with sections names its sections without the number their data carries', () => {
  assert.deepEqual(germinator.sections.map((item) => sectionName(item)), [
    both('El problema', 'The problem'), both('El gabinete', 'The cabinet'), both('Arquitectura', 'Architecture'), both('Seguridad', 'Safety'),
    both('Asesor', 'Advisor'), both('La app', 'The app'), both('Cómo está probado', 'How it is tested'), both('Con qué está hecho', 'What it is built with')
  ]);
  assert.deepEqual(reibot.sections.map((item) => sectionName(item)), [
    both('El problema', 'The problem'), both('Cómo se usa', 'How it is used'), both('Moderación', 'Moderation'),
    both('La API', 'The API'), both('Con qué está hecho', 'What it is built with')
  ]);
  assert.deepEqual(cinema.sections.map((item) => sectionName(item)), [
    both('El problema', 'The problem'), both('Cómo se vota', 'How the vote works'), both('Las reglas', 'The rules'), both('De Trello a la pantalla', 'From Trello to the screen'),
    both('Las pantallas', 'The screens'), both('En cartelera', 'Now showing'), both('Con qué está hecho', 'What it is built with')
  ]);
  assert.deepEqual(centro.sections.map((item) => sectionName(item)), [
    both('La elección', 'The election'), both('Software para el CEFI', 'Software for the union'), both('Clases abiertas', 'Open classes')
  ]);
  assert.deepEqual(page.sections.map((item) => sectionName(item)), [
    both('El problema', 'The problem'), both('Cómo funciona', 'How it works'), both('Los gates', 'The gates'),
    both('Velocidad', 'Speed'), both('En uso', 'In use'), both('Con qué está hecho', 'What it is built with')
  ]);
  assert.deepEqual(menu.sections.map((item) => sectionName(item)), [
    both('El problema', 'The problem'), both('Cómo se usa', 'How it works'), both('El mes', 'The month'), both('Las compras', 'The shopping'),
    both('En tiempo real', 'In real time'), both('Cómo está probado', 'How it is tested'), both('Con qué está hecho', 'What it is built with')
  ]);
  for (const item of PAGES) {
    for (const part of sectionsOf(item)) for (const text of Object.values(sectionName(part))) assert.doesNotMatch(text, /\d\s*·/, text);
  }
});

// ---------- Mate, Tinta y Disparate (R64) ----------

const disparate = projectPage('disparate');
const FORMER = 'Dos horas reloj. Apertura, lectura, debate, producción y tendal.';
const { opening, reading, debate, production, line } = disparate.moments;
const PIECE = (name) => `assets/site/mtd-${name}.webp`;

test('R64 (S1, S39, S41): the page is five moments, a colophon and the contact, with neither sections nor figures', () => {
  assert.deepEqual(Object.keys(disparate.moments), ['opening', 'reading', 'debate', 'production', 'line']);
  assert.deepEqual(Object.values(disparate.moments).map(({ mark }) => mark), [
    both('Momento 1 · Apertura', 'Moment 1 · Opening'), both('Momento 2 · Lectura en voz alta', 'Moment 2 · Reading aloud'),
    both('Momento 3 · Desarme y debate', 'Moment 3 · Taking it apart'), both('Momento 4 · Producción', 'Moment 4 · Production'),
    both('Momento 5 · Tendal', 'Moment 5 · Clothesline')
  ]);
  assert.deepEqual([opening.id, reading.id, debate.id, production.id, line.id, disparate.colophon.id, disparate.contact.id], [undefined, 'lectura', 'debate', 'produccion', 'tendal', 'colofon', 'contacto']);
  assert.deepEqual([disparate.sections, disparate.figures], [undefined, undefined]);
  for (const moment of [reading, debate, production, line]) assert.ok(moment.title.es && moment.title.en && moment.lead.es && moment.lead.en, moment.id);
});

test('R64 (S2, S3, S6): its title, back link, label and three buttons, with "y Disparate" apart in the title', () => {
  assert.deepEqual(disparate.documentTitle, both('Mate, Tinta y Disparate — reimon.dev'));
  assert.deepEqual(disparate.description, both(
    'Mate, Tinta y Disparate: la identidad, los impresos y el sitio de un taller de lectura y escritura, que su coordinadora edita sin tocar código.',
    'Mate, Tinta y Disparate: the identity, the printed pieces and the site of a reading and writing workshop, edited by its coordinator without touching code.'
  ));
  assert.deepEqual(disparate.back, { href: '../#disparate', label: both('← Volver al portfolio', '← Back to the portfolio') });
  assert.deepEqual([disparate.eyebrow, disparate.title, disparate.highlight], [both('Software · Taller literario · 2026', 'Software · Writing workshop · 2026'), both('Mate, Tinta y Disparate'), both('y Disparate')]);
  assert.deepEqual(disparate.actions, [
    { href: '#contacto', label: both('Hablemos', "Let's talk") },
    { href: 'https://disparate.com.ar/', label: both('Visitar disparate.com.ar ↗', 'Visit disparate.com.ar ↗') },
    { href: '#produccion', label: both('Colgar algo tuyo ↓', 'Hang something of yours ↓') }
  ]);
});

test('R64 (S7): the workshop\'s voice, and its closed palette of three colours and two typefaces', () => {
  assert.deepEqual([reading.never.es, reading.always.es], ['Un espacio mágico para despertar el escritor que llevás dentro.', 'No hace falta saber de literatura. Hace falta tener ganas.']);
  assert.deepEqual(reading.colours, [
    { name: both('Crema', 'Cream'), hex: '#F0EBD8', use: both('el papel', 'the paper') },
    { name: both('Verde mate', 'Mate green'), hex: '#2D4A2D', use: both('la voz', 'the voice') },
    { name: both('Mostaza', 'Mustard'), hex: '#C9922A', use: both('la tinta que salpica', 'the ink that splashes') }
  ]);
  assert.deepEqual(reading.letters, [
    { name: both('Playfair Display'), use: both('para decir', 'to say it') }, { name: both('DM Sans'), use: both('para explicar', 'to explain it') }
  ]);
});

test('R64 (S8): the architecture is four corrected sentences, each struck part with what replaced it', () => {
  assert.deepEqual(debate.draft, [
    { text: both('El sitio vive en', 'The site lives on'), struck: both('un servidor con Docker', 'a server with Docker'), now: both('GitHub Pages.') },
    { text: both('Se edita desde', 'It is edited from'), struck: both('un panel hecho a mano', 'a hand-made panel'), now: both('Decap CMS.') },
    { text: both('Se entra con', 'You sign in with'), struck: both('usuario, clave y JWT', 'a user, a password and a JWT'), now: both('la cuenta de GitHub.', 'a GitHub account.') },
    { text: both('Y cada cambio lo publica', 'And each change goes live through'), struck: both('una cola y un webhook', 'a queue and a webhook'), now: both('un commit.', 'a commit.') }
  ]);
  assert.deepEqual(debate.tally, both('Fue un solo commit: 126 líneas nuevas, 1.766 borradas.', 'It was a single commit: 126 lines added, 1,766 deleted.'));
});

test('R64 (S9, S10): the production moment asks one question, holds the former answer and its limit, and names the file and its commit alike in both languages', () => {
  assert.deepEqual(production.question, both('¿Cuánto dura cada encuentro?', 'How long is each meeting?'));
  assert.deepEqual(production.answer, both(FORMER, 'Two hours by the clock. Opening, reading, debate, production and clothesline.'));
  assert.equal(production.limit, ANSWER_LIMIT);
  assert.deepEqual([production.file.commit, production.file.path], [both('CMS: editar Duda "duracion"'), both('src/content/dudas/duracion.md')]);
  for (const answer of Object.values(production.answer)) assert.equal(publishAnswer('', answer).answer, answer, 'the former answer is already as an answer is published');
});

test('R64 (S6, S11, S12): the pieces of the first screen and of the clothesline, in order, each a registered image but the panel\'s own window', () => {
  const { window: site, flyer, card } = disparate.hung;
  assert.deepEqual([site.src, site.frame, site.caption], [panel('disparate').captures.desktop, 'window', both('disparate.com.ar')]);
  assert.deepEqual([flyer.src, card.src, reading.logo.src], [PIECE('panfleto'), PIECE('placa-animarnos'), PIECE('logo')]);
  assert.deepEqual(line.pieces.map(({ src }) => src), ['dibujo', 'placa-entender', 'fanzine', 'placa-correccion', 'placa-lecturas'].map(PIECE));
  for (const { src, alt } of [flyer, card, reading.logo, ...line.pieces]) {
    assert.ok(imageEntry(src)?.variants.length, `${src} is registered with a narrower copy`);
    assert.ok(onlyOnThePage(src) && alt.es && alt.en && alt.es !== alt.en, `${src} is described in each language`);
  }
});

test('R64 (S1, S13, S14, S15): its links are the back link, three buttons, the bdd-pipeline page, the mail and the portfolio; the repository is not linked', () => {
  const links = (node) => (node && typeof node === 'object' ? [...(typeof node.href === 'string' ? [node.href] : []), ...Object.values(node).flatMap(links)] : []);
  assert.deepEqual(links(disparate), ['../#disparate', '#contacto', 'https://disparate.com.ar/', '#produccion', '../bdd-pipeline/', `mailto:${PROFILE.email}`, '../#disparate']);
  assert.deepEqual(disparate.colophon.chips.map(({ es }) => es), ['Astro', 'TypeScript', 'Decap CMS', 'Cloudflare Workers', 'GitHub Actions', 'GitHub Pages', 'Vitest', 'fast-check', 'Playwright']);
  assert.doesNotMatch(JSON.stringify(disparate), /github\.com|https?:\/\/(?!disparate\.com\.ar\/")/i);
});

test('R51, R64: a moment is no section, so it has no call', () => {
  for (const moment of Object.values(disparate.moments)) assert.equal(sectionCall(disparate, moment), undefined);
});

const unchanged = { answer: FORMER, changed: false, lines: [{ mark: ' ', text: FORMER }] };
const changedTo = (answer) => ({ answer, changed: true, lines: [{ mark: '-', text: FORMER }, { mark: '+', text: answer }] });

test('R64 (S10): a new answer strikes the former line and adds its own, with runs of spaces, tabs and line breaks as one space and its ends trimmed', () => {
  assert.deepEqual(publishAnswer(FORMER, 'Tres horas, con mate.'), changedTo('Tres horas, con mate.'));
  assert.deepEqual(publishAnswer(FORMER, '  Tres   horas,\ncon mate.  '), changedTo('Tres horas, con mate.'));
  assert.deepEqual(publishAnswer(FORMER, '\tTres \r\n\n\t horas'), changedTo('Tres horas'));
  assert.deepEqual(publishAnswer(FORMER, '<b>Hola</b>'), changedTo('<b>Hola</b>'), 'the characters stay as they were typed');
});

test('R64 (S10): an answer left empty, blank or equal to the former one is the former one, with no mark and nothing struck', () => {
  for (const written of ['', '   ', '\n \t\r\n', undefined, null, FORMER, `  ${FORMER}\n`, FORMER.replaceAll(' ', '  ')]) {
    assert.deepEqual(publishAnswer(FORMER, written), unchanged, JSON.stringify(written));
  }
});

test('R64 (S10): an answer keeps at most 140 characters, counted once its spaces are joined, and never ends in a space', () => {
  assert.equal(ANSWER_LIMIT, 140);
  assert.equal(publishAnswer(FORMER, 'a'.repeat(140)).answer, 'a'.repeat(140));
  assert.equal(publishAnswer(FORMER, `${'a'.repeat(140)}b`).answer, 'a'.repeat(140));
  assert.equal(publishAnswer(FORMER, `  a${' '.repeat(200)}${'b'.repeat(138)}`).answer, `a ${'b'.repeat(138)}`);
  assert.deepEqual(publishAnswer(FORMER, `${'a'.repeat(139)} b`), changedTo('a'.repeat(139)), 'character 140 is the space before another word');
});
