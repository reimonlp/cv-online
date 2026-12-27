import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PANELS, UI, badgeParts, externalLinks, logoPlacement, panel, panelStrings } from '../../src/core/panels.mjs';
import { IMAGES, PUBLIC_LINKS, fullSize } from '../../src/core/rules.mjs';

const both = (es, en = es) => ({ es, en });
const PROJECTS = ['bdd-pipeline', 'tareas-hogar', 'disparate', 'germinator', 'ventiladores', 'turnero', 'reibot', 'cinema',
  'curso-inicial', 'centro-estudiantes', 'fau', 'friends', 'pyzza'];
const CHAPTER_NAMES = { software: both('Software'), hardware: both('Hardware'), unlp: both('UNLP'), food: both('Gastronomía', 'Food') };
const WHERE = {
  es: ['CED', 'CEFI', 'CEFAU', 'Taller literario', 'Proyecto propio', 'Negocio propio', 'Negocio familiar'],
  en: ['CED', 'CEFI', 'CEFAU', 'Writing workshop', 'My own project', 'My own business', 'Family business']
};

// Every project label with the chapter it must name: each panel's own, and the archnas half of #ventiladores.
const projectLabels = () => PROJECTS.flatMap((id) => {
  const item = panel(id);
  return [item, ...(item.nas ? [item.nas] : [])].map((part) => ({ id, chapter: part.chapter, eyebrow: part.eyebrow }));
});

test('D24, R57 (S57, S58): eighteen panels, bdd-pipeline first after the hero and Turnero first in UNLP', () => {
  assert.deepEqual(PANELS.map((item) => item.id), [
    'hero', 'bdd-pipeline', 'tareas-hogar', 'menu', 'disparate', 'germinator', 'ventiladores', 'turnero', 'reibot', 'cinema',
    'curso-inicial', 'centro-estudiantes', 'fau', 'friends', 'pyzza', 'conocimientos', 'formacion', 'contacto'
  ]);
});

test('R31 (S17, S19, S20, S21, S64): every project label reads as the table says, archnas included', () => {
  const own = both('Software · Proyecto propio · 2026', 'Software · My own project · 2026');
  const hardware = both('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026');
  assert.deepEqual(projectLabels().map(({ id, eyebrow }) => [id, eyebrow]), [
    ['bdd-pipeline', own],
    ['tareas-hogar', own],
    ['disparate', both('Software · Taller literario · 2026', 'Software · Writing workshop · 2026')],
    ['germinator', hardware],
    ['ventiladores', hardware],
    ['ventiladores', hardware],
    ['turnero', both('UNLP · CED · 2023')],
    ['reibot', both('UNLP · CEFI · 2023')],
    ['cinema', both('UNLP · CEFI · 2022')],
    ['curso-inicial', both('UNLP · CEFI · 2022')],
    ['centro-estudiantes', both('UNLP · CEFI · 2023–2024')],
    ['fau', both('UNLP · CEFAU · 2022–2024')],
    ['friends', both('Gastronomía · Negocio familiar · 2014–2016', 'Food · Family business · 2014–2016')],
    ['pyzza', both('Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022')]
  ]);
});

test('R31 (S18, S25): chapter, where and years in three parts, the chapter its own and the years ascending', () => {
  for (const { id, chapter, eyebrow } of projectLabels()) {
    for (const language of ['es', 'en']) {
      const parts = eyebrow[language].split(' · ');
      assert.equal(parts.length, 3, `${id} ${language}`);
      const [name, where, years] = parts;
      assert.equal(name, CHAPTER_NAMES[chapter][language], `${id} ${language}`);
      assert.ok(WHERE[language].includes(where), `${id} ${language}: ${where}`);
      assert.match(years, /^\d{4}(–\d{4})?$/, `${id} ${language}`);
      const [from, to] = years.split('–').map(Number);
      if (to) assert.ok(from < to, `${id} ${language}: ${years}`);
    }
    assert.equal(eyebrow.es.split(' · ')[2], eyebrow.en.split(' · ')[2], `${id}: the years are the same in both languages`);
  }
  for (const banned of ['Encargo', 'Cliente', 'Commission', 'Client']) {
    assert.ok(!WHERE.es.includes(banned) && !WHERE.en.includes(banned), banned);
  }
});

test('R31 (S23): Turnero belongs to the UNLP chapter and keeps its address', () => {
  assert.equal(panel('turnero').chapter, 'unlp');
});

test('R31 (S24): the hero and the skills, education and contact panels carry no label', () => {
  for (const id of ['hero', 'conocimientos', 'formacion', 'contacto']) assert.equal(panel(id).eyebrow, undefined, id);
});

test('R31 (S22): no project panel has a place line or a note line', () => {
  for (const id of PROJECTS) {
    assert.equal(panel(id).place, undefined, `${id} place`);
    assert.equal(panel(id).note, undefined, `${id} note`);
  }
});

test('R34, R62: the contact button of the hero reads "Contactame", and education and contact keep their titles', () => {
  assert.deepEqual(panel('hero').jumps.contact, both('Contactame', 'Get in touch'));
  assert.deepEqual(panel('formacion').title, both('La formación detrás de mi trabajo', 'The training behind my work'));
  assert.deepEqual(panel('contacto').title, both('Hablemos', "Let's talk"));
  assert.deepEqual(panel('conocimientos').title, both('Con qué trabajo', 'What I work with'));
});

test('R3 (S35): the contact lead drops the hedge', () => {
  assert.deepEqual(panel('contacto').lead, both(
    '25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.',
    '25 years in the world of PCs. I bring hardware, software and AI together, from the client to the solution.'
  ));
});

test('R34 (S36, S37, S38, S39): every project lead is the approved text of R34, one or two sentences', () => {
  const leads = {
    'bdd-pipeline': both(
      'Una CLI en TypeScript donde los agentes de IA no dicen «listo»: un gate determinista juzga cada paso y nada avanza hasta que tests y mutation testing lo prueban.',
      'A TypeScript CLI where AI agents do not get to say "done": a deterministic gate judges every step, and nothing moves on until tests and mutation testing prove it.'),
    'tareas-hogar': both(
      'PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, diseñada desde la evidencia sobre TDAH, autismo y altas capacidades.',
      'Open-source (AGPL-3.0) offline-first PWA for neurodivergent households, designed from research on ADHD, autism and giftedness.'),
    menu: both(
      'PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real: dos personas pueden editar la misma receta y sus cambios se combinan campo por campo.',
      'Open-source (AGPL-3.0) PWA where a household shares its recipes in real time: two people can edit the same recipe and their changes merge field by field.'),
    disparate: both(
      'Sitio en producción del taller de lectura y escritura de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar código.',
      'Live site of the reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own panel, without touching code.'),
    germinator: both(
      'Sistema IoT edge diseñado de punta a punta: regula calor y luz de un germinador sin depender del wifi y suma un asesor con Gemini que mira cada planta.',
      'End-to-end edge IoT system: regulates a germinator’s heat and light without depending on Wi-Fi, with a Gemini advisor that checks each plant.'),
    ventiladores: both(
      'Placa diseñada en KiCad para Arduino Nano enchufada directo al header USB de la mother. PWM inaudible a 25 kHz; si falla el sensor o se traba uno de los ventiladores, los lleva al 100 %.',
      'KiCad-designed Arduino Nano board plugged straight into the motherboard’s USB header. Inaudible 25 kHz PWM; if the sensor fails or a fan jams, it drives them to 100%.'),
    turnero: both(
      'Sistema de turnos en producción para la fotocopiadora de Derecho (UNLP), con más de cinco puestos y un bridge Docker/Java para la impresora térmica de tickets.',
      'Production queue system for the UNLP Law School copy centre, serving over five desks with a Docker/Java bridge for the legacy thermal ticket printer.'),
    reibot: both(
      'Bot de WhatsApp del Centro de Estudiantes de Informática (CEFI): buscaba grupos por materia, invitaba con códigos, respondía FAQ y moderaba sin mirar el teléfono.',
      'WhatsApp bot for the Computer Science Student Union (CEFI): found groups by subject, sent invite codes, answered FAQs and moderated hands-free.'),
    cinema: both(
      'Web de votación semanal para elegir la película de cada miércoles en la Sala CEFI: Google OAuth, cartelera desde Trello y podio en vivo.',
      'Weekly voting web app for Wednesday screenings in the CEFI room: Google OAuth, line-up pulled from Trello and a live podium.'),
    'curso-inicial': both(
      'Tras la pandemia, cada comisión alternaba aula y Webex semana a semana. Armé la web en Flask y FullCalendar para que cada ingresante viera su mes en un clic.',
      'After the pandemic, every group rotated between classroom and Webex each week. I built the Flask + FullCalendar app so each incoming student saw their month at a glance.'),
    'centro-estudiantes': both(
      'Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé el software que usaron los estudiantes.',
      'I presided over the UNLP Computer Science Student Union (CEFI) in 2024, taught recorded open classes and built the tools students used.'),
    fau: both(
      'A cargo de la infraestructura de la fotocopiadora de Arquitectura (CEFAU): renovación de equipos, mantenimiento preventivo y red lista para atención al público.',
      'In charge of IT infrastructure at the Architecture copy centre (CEFAU): hardware upgrades, preventive maintenance and a reliable network for the service counter.'),
    friends: both(
      'Restobar familiar en La Plata donde cubrí servicio, cocina, barra, sonido en vivo y soporte técnico de PCs, audio y electricidad.',
      'Family restobar in La Plata where I covered service, kitchen, bar, live sound and technical support for PCs, audio and electrics.'),
    pyzza: both(
      'Pizzas veganas con quesos vegetales propios en La Plata. Para fijar precios reales creé Pyzza!, mi app de costeo con mermas, sub-recetas y gas de horno.',
      'Vegan pizzas with house-made plant cheeses in La Plata. To set real prices I built Pyzza!, my costing app with trim waste, sub-recipes and oven gas.')
  };
  for (const [id, lead] of Object.entries(leads)) assert.deepEqual(panel(id).lead, lead, id);
  assert.deepEqual(panel('ventiladores').nas.lead, both(
    'NAS casero sobre hardware reutilizado con Arch Linux: pool bcachefs con caché SSD, discos que se apagan sin uso y servicios en Docker accesibles por Tailscale.',
    'Home NAS on reused hardware with Arch Linux: bcachefs pool with SSD cache, idle disks that spin down and Docker services reached over Tailscale.'));
  // One or two sentences: a sentence ends at a full stop followed by a space and a capital, or at the end of the lead.
  const sentences = (text) => text.split(/(?<=\.) (?=[A-ZÁÉÍÓÚÑ¿«"])/).length;
  for (const id of [...PROJECTS, 'menu']) for (const text of [panel(id).lead.es, panel(id).lead.en]) assert.ok(sentences(text) <= 2, `${id}: ${text}`);
});

test('R34 (S36): no page text hedges or sounds junior', () => {
  for (const { es, en } of panelStrings()) {
    for (const text of [es, en]) assert.doesNotMatch(text, /\bintenté\b|\bayudé a\b|appcita|\bpequeñ[oa]\b/i, text);
  }
});

test('R32, R58 (S32–S35): the FAU work order: a four-row checklist, tiles and a photo with only its description, no chips and no callout', () => {
  const fau = panel('fau');
  assert.deepEqual(fau.title, both('Soporte técnico', 'Technical support'));
  assert.deepEqual(fau.checklist.title, both('Trabajo realizado', 'Work done'));
  assert.deepEqual(fau.checklist.rows, [
    both('Migración de los discos a SATA', 'Drives migrated to SATA'),
    both('Reinstalación de sistemas operativos', 'Operating systems reinstalled'),
    both('Pasta térmica y limpieza de gabinetes', 'Thermal paste and case cleaning'),
    both('Tendido Ethernet y reorganización de red', 'Ethernet cabling and network tidy-up')
  ]);
  for (const gone of ['tags', 'stack', 'callout', 'link', 'page']) assert.equal(fau[gone], undefined, gone);
  assert.deepEqual(fau.tiles.map(({ name }) => name), [
    both('Puestos de trabajo', 'Workstations'), both('Librería', 'Bookshop'),
    both('Servidor de archivos', 'File server'), both('Plotters')
  ]);
  assert.equal(new Set(fau.tiles.map(({ icon }) => icon)).size, 4, 'each tile has its own icon');
  assert.deepEqual(Object.keys(fau.photo).sort(), ['alt', 'src'], 'the photo has no caption');
  assert.deepEqual(fau.photo.alt, both(
    'Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé',
    "The copy centre's public PC stations, with the Ethernet cabling I installed"));
  assert.equal(fau.photo.src, 'assets/site/fau-photocopy.webp');
});

test('R32 (S32): the FAU panel names no server software and states no count outside its label', () => {
  const { eyebrow, photo, ...rest } = panel('fau');
  const { src, ...photoText } = photo;
  const text = JSON.stringify({ ...rest, photoText });
  assert.doesNotMatch(text, /samba/i);
  assert.doesNotMatch(text, /\d/);
  assert.doesNotMatch(text, /\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|two|three|four|five|six|seven|eight|nine|ten)\b/i);
});

test('R35, R47, R58 (S40, S41, S42): Mate, Tinta y Disparate: title, flow with no endpoint, its two links, and no bullets or chips', () => {
  const mate = panel('disparate');
  assert.equal(mate.chapter, 'software');
  assert.deepEqual(mate.title, both('Mate, Tinta y Disparate'));
  assert.deepEqual(mate.flow, [both('Edita en Decap', 'Edits in Decap'), both('Commit'), both('GitHub Actions'), both('Publicado', 'Live')]);
  assert.deepEqual(mate.live, { href: 'https://disparate.com.ar/', label: both('Visitar disparate.com.ar ↗', 'Visit disparate.com.ar ↗') });
  assert.deepEqual(mate.page, { href: 'disparate/', label: both('Ver el tendal →', 'To the clothesline →') });
  for (const gone of ['bullets', 'stack', 'tags', 'link']) assert.equal(mate[gone], undefined, gone);
});

test('R35, R58 (S43): the desktop capture of the live site stands alone, self-hosted; its phone version left the panel', () => {
  const { captures } = panel('disparate');
  assert.deepEqual(captures, { desktop: 'assets/site/mtd-desktop.webp' });
  assert.equal(readFileSync(captures.desktop).toString('ascii', 8, 12), 'WEBP');
});

test('R35, R40 (S71, S98): the page no longer says in words what bdd-pipeline drives', () => {
  const text = JSON.stringify(panelStrings());
  for (const phrase of ['Hoy gobierna', 'Today it drives', 'desarrollado con bdd-pipeline', 'built with bdd-pipeline.', 'Integrada en Tareas Hogar']) {
    assert.ok(!text.includes(phrase), phrase);
  }
});

const CAPTURE = both(
  'Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3',
  'Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar');

test('R37, R58 (S44, S45): Curso Inicial shows the capture of the original app and a seal, its page button, and no bullets or chips', () => {
  const course = panel('curso-inicial');
  assert.deepEqual(course.shots, [{ src: 'assets/site/curso-original.webp', alt: CAPTURE }]);
  assert.deepEqual(course.seal, { src: 'assets/site/curso-sello.webp', alt: both('Ingreso 2022', '2022 intake') });
  assert.deepEqual(course.page, { href: 'curso-inicial/', label: both('Ver cómo funcionó →', 'See how it worked →') });
  for (const gone of ['bullets', 'stack', 'tags', 'link', 'rotation', 'demo', 'note']) assert.equal(course[gone], undefined, gone);
});

test('R37, R17 (S79, S80): the capture is registered at its 2x size with a narrower copy; the old screenshot is gone', () => {
  assert.deepEqual(fullSize('assets/site/curso-original.webp'), { width: 1968, height: 1770 });
  assert.ok(IMAGES['curso-original.webp'].variants.length > 0);
  assert.equal(IMAGES['curso-grilla-desktop.webp'], undefined);
});

test('R5, R44, R50 (S3, S4): the portfolio has six outside links: no repository a project page links, no playlist', () => {
  assert.equal(PUBLIC_LINKS.length, 6);
  for (const linkedByItsPage of ['https://github.com/neurohogar/tareas-hogar', 'https://github.com/reimonlp/bdd-pipeline', 'https://github.com/neurohogar/meal-planner', 'https://menu.reimon.dev/']) {
    assert.ok(!PUBLIC_LINKS.includes(linkedByItsPage), linkedByItsPage);
  }
  assert.ok(!PUBLIC_LINKS.some((link) => link.includes('youtube.com')), 'the playlists are the project page\'s');
  assert.ok(PUBLIC_LINKS.includes('https://disparate.com.ar/'));
  assert.ok(!PUBLIC_LINKS.includes('https://github.com/reimonlp/ingreso_info_unlp'));
  assert.deepEqual(externalLinks(), PUBLIC_LINKS);
});

test('R38, R58 (S46, S47): Restobar Friends: its five areas as chips and its photo, the panel\'s only image', () => {
  const friends = panel('friends');
  assert.deepEqual(friends.tags, [both('Servicio', 'Service'), both('Cocina', 'Kitchen'), both('Barra', 'Bar'), both('Sonido en vivo', 'Live sound'), both('Soporte técnico', 'Tech support')]);
  assert.deepEqual(friends.tagsLabel, both('Áreas de trabajo', 'Areas of work'));
  assert.deepEqual(friends.photos, ['assets/site/friends-dance.webp']);
  for (const gone of ['prints', 'shots', 'areas']) assert.equal(friends[gone], undefined, gone);
});

test('R40 (S92, S99, D37): the built-with mark goes on the hero, Tareas Hogar, Menú, Mate, Tinta y Disparate and Germinator only; Contacto carries none', () => {
  assert.deepEqual(PANELS.filter((item) => item.builtWith).map((item) => item.id), ['hero', 'tareas-hogar', 'menu', 'disparate', 'germinator']);
  assert.equal(panel('contacto').builtWith, undefined);
  for (const item of PANELS) assert.ok(item.builtWith === undefined || item.builtWith === true, item.id);
});

test('R40: the badge tooltip and the words of the hero seal are "Construido con bdd-pipeline" / "Built with bdd-pipeline"', () => {
  assert.deepEqual(UI.builtWith, both('Construido con bdd-pipeline', 'Built with bdd-pipeline'));
});

test('R40 (S42, S57): each built-with badge counts the Gherkin scenarios of its own repository; no other panel has a count', () => {
  const counts = Object.fromEntries(PANELS.filter((item) => item.scenarios !== undefined).map((item) => [item.id, item.scenarios]));
  assert.deepEqual(counts, { 'tareas-hogar': 889, menu: 92, disparate: 93, germinator: 1100 });
  for (const item of PANELS) assert.equal(item.scenarios !== undefined, logoPlacement(item) === 'badge', item.id);
});

test('R40 (S43, S44): the badge explains its count in two lines', () => {
  assert.deepEqual(UI.badge, {
    scenarios: both('escenarios Gherkin', 'Gherkin scenarios'),
    verified: both('verificados con bdd-pipeline', 'verified with bdd-pipeline')
  });
});

const badgeText = (item, language) => {
  const parts = badgeParts(item, language);
  return parts && `${parts.count} ${parts.scenarios}, ${parts.verified}`;
};

test('R40 (S46): a badge reads as its count with both lines, and only the badge panels have one', () => {
  assert.equal(badgeText(panel('tareas-hogar'), 'es'), '889 escenarios Gherkin, verificados con bdd-pipeline');
  assert.equal(badgeText(panel('tareas-hogar'), 'en'), '889 Gherkin scenarios, verified with bdd-pipeline');
  assert.equal(badgeText(panel('germinator'), 'es'), '1100 escenarios Gherkin, verificados con bdd-pipeline');
  assert.equal(badgeText(panel('disparate'), 'es'), '93 escenarios Gherkin, verificados con bdd-pipeline');
  for (const id of ['hero', 'bdd-pipeline', 'contacto']) assert.equal(badgeParts(panel(id), 'es'), null, id);
});

test('R35, R41 (S33, S42, S53, S54): no panel keeps a «Calidad verificable» bullet; the counts live in the badges', () => {
  const text = JSON.stringify(panelStrings());
  for (const phrase of ['Calidad verificable', 'Verifiable quality', 'Suite de tests', 'test suite']) assert.ok(!text.includes(phrase), phrase);
});

test('R47 (S84): no page text names an endpoint', () => {
  for (const { es, en } of panelStrings()) {
    for (const text of [es, en]) assert.doesNotMatch(text, /(^|\s)\/(admin|api)\b/i, text);
  }
});

test('R41, R58 (S49, S50, S51): Germinator has three spec rows in monospace order, one phone capture, its page button, and no bullets or chips', () => {
  const germinator = panel('germinator');
  assert.deepEqual(germinator.specs.map(({ key, val }) => [key, val]), [
    [both('Control'), both('ESP32-C3 · firmware C++')],
    [both('Central', 'Hub'), both('Moto E5 · Arch Linux ARM')],
    [both('Acceso', 'Access'), both('Web app · Tailscale · Gemini')]
  ]);
  assert.deepEqual(germinator.shots.map(({ src, alt, caption }) => [src, alt, caption]), [
    ['assets/site/clima-mobile.webp', both('Clima en vivo: temperatura, humedad, VPD y gráfico', 'Live climate: temperature, humidity, VPD and chart'), both('Clima · en vivo', 'Climate · live')]
  ]);
  assert.deepEqual(germinator.page, { href: 'germinator/', label: both('Ver arquitectura →', 'See architecture →') });
  for (const gone of ['bullets', 'stack', 'tags']) assert.equal(germinator[gone], undefined, gone);
});

test('R41, R58 (S49, S52, S53): Tareas Hogar has a callout, one phone capture, its page button, and no bullets or chips', () => {
  const hogar = panel('tareas-hogar');
  assert.deepEqual(hogar.callout, both(
    'Sin rachas, sin alertas rojas: cada tarea muestra su primer paso y acepta su versión mínima.',
    'No streaks, no red alerts: every task shows its first step and accepts its minimum version.'));
  assert.deepEqual(hogar.shots.map(({ src, alt, caption }) => [src, alt, caption]), [
    ['assets/site/th-pending.webp', both('Lista de pendientes con primer paso y versión mínima', 'Pending list with first step and minimum version'), both('Pendientes · sin culpa', 'Pending · no guilt')]
  ]);
  assert.deepEqual(hogar.page, { href: 'tareas-hogar/', label: both('Ver más detalles →', 'See more details →') });
  for (const gone of ['bullets', 'stack', 'tags', 'link']) assert.equal(hogar[gone], undefined, gone);
});

test('R44, R48 (S56): the bdd-pipeline panel links to its detail page inside the site, as the Germinator, Tareas Hogar, Menú, Mate, Tinta y Disparate, Turnero, reiBOT, Cinema CEFI, Curso Inicial, Centro de Estudiantes and Pyzza! ones do, and no other', () => {
  assert.deepEqual(panel('bdd-pipeline').page, { href: 'bdd-pipeline/', label: both('Ver los gates →', 'See the gates →') });
  assert.deepEqual(PANELS.filter((item) => item.page).map((item) => item.id), ['bdd-pipeline', 'tareas-hogar', 'menu', 'disparate', 'germinator', 'turnero', 'reibot', 'cinema', 'curso-inicial', 'centro-estudiantes', 'pyzza']);
  assert.ok(!externalLinks().includes('bdd-pipeline/'));
});

test('R44 (S38, S69, S71): the bdd-pipeline panel names no repository and has no terminal commands', () => {
  const pipeline = panel('bdd-pipeline');
  assert.equal(pipeline.link, undefined);
  assert.doesNotMatch(JSON.stringify(pipeline), /github\.com/i);
  assert.equal(pipeline.commands, undefined);
  assert.doesNotMatch(JSON.stringify(pipeline), /terminal/i);
});

test('R20, R2 (S2, S21): the corner controls are the language toggle only, and the page copy has no theme labels', () => {
  assert.deepEqual(UI.controls, both('Idioma', 'Language'));
  assert.equal(UI.theme, undefined);
  assert.doesNotMatch(JSON.stringify(panelStrings()), /tema claro|tema oscuro|light theme|dark theme/i);
});

test('R46 (S81): the reiBOT phone header and input bar reproduce the real app, in Spanish in both languages', () => {
  const { chat } = panel('reibot');
  assert.deepEqual(chat.status, both('en línea'));
  assert.deepEqual(chat.input, both('Mensaje'));
});

test('R40 (S38, S39): the platinum plate is a self-hosted SVG with a graphite BDD and the emerald light', () => {
  const platinum = readFileSync('assets/site/bdd-logo-platinum.svg', 'utf8');
  assert.match(platinum, /^\s*(<\?xml[^>]*>\s*)?<svg\b/);
  assert.match(platinum, /<linearGradient\b/);
  assert.equal(IMAGES['bdd-logo-platinum.svg'], undefined);
});

test('R40 (S89, S1, S2): both logo plates are self-hosted SVGs, the dark one through #0f172a and the light one through #f1f5f9', () => {
  const dark = readFileSync('assets/site/bdd-logo.svg', 'utf8');
  const light = readFileSync('assets/site/bdd-logo-light.svg', 'utf8');
  for (const file of [dark, light]) assert.match(file, /^\s*(<\?xml[^>]*>\s*)?<svg\b/);
  assert.match(dark, /(fill|stop-color)="#0f172a"/i);
  assert.match(light, /(fill|stop-color)="#f1f5f9"/i);
  assert.equal(IMAGES['bdd-logo.svg'], undefined);
  assert.equal(IMAGES['bdd-logo-light.svg'], undefined);
});

// ---------- R58: panels variety ----------

const PROJECT_PANELS = PANELS.filter((item) => item.eyebrow || item.nas);

test('R58 (S80): no project panel has a bullet list, a feature list, thumbnails, a till receipt, polaroids, prints, courses or a second capture', () => {
  for (const item of PROJECT_PANELS) {
    for (const gone of ['bullets', 'features', 'thumbnails', 'receipt', 'polaroids', 'prints', 'lessons']) assert.equal(item[gone], undefined, `${item.id} ${gone}`);
  }
});

test('R58 (S1, S81): each project panel keeps at most one capture as its protagonist', () => {
  const captures = (item) => [...(item.shots ?? []), ...(item.app ? [item.app] : []), ...Object.values(item.captures ?? {})];
  for (const item of PROJECT_PANELS) assert.ok(captures(item).length <= 1, `${item.id}: ${captures(item).length} captures`);
  const protagonists = Object.fromEntries(PROJECT_PANELS.map((item) => [item.id, captures(item).map((capture) => capture.src ?? capture)]));
  assert.deepEqual(protagonists, {
    'bdd-pipeline': [],
    'tareas-hogar': ['assets/site/th-pending.webp'],
    menu: ['assets/site/menu-receta.webp'],
    disparate: ['assets/site/mtd-desktop.webp'],
    germinator: ['assets/site/clima-mobile.webp'],
    ventiladores: ['assets/site/fan-usb-header.webp'],
    turnero: [],
    reibot: ['assets/site/reibot-avatar.webp'],
    cinema: ['assets/site/cine-resultados.webp'],
    'curso-inicial': ['assets/site/curso-original.webp'],
    'centro-estudiantes': [],
    fau: [],
    friends: [],
    pyzza: ['assets/site/pyzza-margarita.webp']
  });
});

test('R58 (S80): chips remain only on bdd-pipeline, archnas, the fan controller, Turnero, reiBOT and Restobar Friends', () => {
  const chips = (part) => [...(part.stack ?? []), ...(part.tags ?? [])].map((chip) => chip.es);
  const withChips = PROJECT_PANELS.flatMap((item) => [[item.id, item], ...(item.nas ? [[`${item.id}.nas`, item.nas]] : [])])
    .filter(([, part]) => chips(part).length > 0)
    .map(([id, part]) => [id, chips(part)]);
  assert.deepEqual(withChips, [
    ['bdd-pipeline', ['TypeScript', 'BDD / Gherkin', 'Mutation Testing']],
    ['ventiladores', ['KiCad', 'Arduino', 'C++', 'PWM']],
    ['ventiladores.nas', ['Arch Linux', 'bcachefs', 'Docker', 'Tailscale']],
    ['turnero', ['React', 'MySQL', 'Docker', 'Java']],
    ['reibot', ['Node.js', 'Express', 'MongoDB', 'Puppeteer']],
    ['friends', ['Servicio', 'Cocina', 'Barra', 'Sonido en vivo', 'Soporte técnico']]
  ]);
});

test('R58 (S83): every page button has its own label of at most 20 characters with its arrow, leads inside the site, and none reads the old label', () => {
  const buttons = PANELS.filter((item) => item.page).map((item) => [item.id, item.page.href, item.page.label.es, item.page.label.en]);
  assert.deepEqual(buttons, [
    ['bdd-pipeline', 'bdd-pipeline/', 'Ver los gates →', 'See the gates →'],
    ['tareas-hogar', 'tareas-hogar/', 'Ver más detalles →', 'See more details →'],
    ['menu', 'menu/', 'Explorar la app →', 'Explore the app →'],
    ['disparate', 'disparate/', 'Ver el tendal →', 'To the clothesline →'],
    ['germinator', 'germinator/', 'Ver arquitectura →', 'See architecture →'],
    ['turnero', 'turnero/', 'Ver las pantallas →', 'See the screens →'],
    ['reibot', 'reibot/', 'Ver comandos →', 'See commands →'],
    ['cinema', 'cinema/', 'Seguir leyendo →', 'Keep reading →'],
    ['curso-inicial', 'curso-inicial/', 'Ver cómo funcionó →', 'See how it worked →'],
    ['centro-estudiantes', 'centro-estudiantes/', 'Ver la historia →', 'Read the story →'],
    ['pyzza', 'pyzza/', 'Continuar leyendo →', 'Continue reading →']
  ]);
  for (const language of [2, 3]) {
    const labels = buttons.map((button) => button[language]);
    assert.equal(new Set(labels).size, labels.length, 'every label differs from the others');
    for (const label of labels) {
      assert.ok([...label].length <= 20, `${label} has at most 20 characters`);
      assert.ok(label.endsWith(' →'), label);
      assert.ok(!['Ver el proyecto en detalle →', 'See the project in detail →'].includes(label), label);
    }
  }
  for (const [, href] of buttons) assert.match(href, /^[a-z-]+\/$/, `${href} leads inside the site`);
});
