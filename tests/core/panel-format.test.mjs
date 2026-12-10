import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PANELS, UI, externalLinks, panel, panelStrings } from '../../src/core/panels.mjs';
import { IMAGES, PUBLIC_LINKS, fullSize } from '../../src/core/rules.mjs';

const both = (es, en = es) => ({ es, en });
const PROJECTS = ['bdd-pipeline', 'neurohogar', 'disparate', 'proyectos', 'ventiladores', 'turnero', 'reibot', 'cinema',
  'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas'];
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

test('D24 (S57, S58): seventeen panels, bdd-pipeline first after the hero and Turnero first in UNLP', () => {
  assert.deepEqual(PANELS.map((item) => item.id), [
    'hero', 'bdd-pipeline', 'neurohogar', 'disparate', 'proyectos', 'ventiladores', 'turnero', 'reibot', 'cinema',
    'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas', 'conocimientos', 'formacion', 'contacto'
  ]);
});

test('R31 (S17, S19, S20, S21, S64): every project label reads as the table says, archnas included', () => {
  const own = both('Software · Proyecto propio · 2026', 'Software · My own project · 2026');
  const hardware = both('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026');
  assert.deepEqual(projectLabels().map(({ id, eyebrow }) => [id, eyebrow]), [
    ['bdd-pipeline', own],
    ['neurohogar', own],
    ['disparate', both('Software · Taller literario · 2026', 'Software · Writing workshop · 2026')],
    ['proyectos', hardware],
    ['ventiladores', hardware],
    ['ventiladores', hardware],
    ['turnero', both('UNLP · CED · 2023')],
    ['reibot', both('UNLP · CEFI · 2023')],
    ['cinema', both('UNLP · CEFI · 2022')],
    ['curso-inicial', both('UNLP · CEFI · 2022')],
    ['leadership', both('UNLP · CEFI · 2023–2024')],
    ['fau', both('UNLP · CEFAU · 2022–2024')],
    ['friends', both('Gastronomía · Negocio familiar · 2014–2016', 'Food · Family business · 2014–2016')],
    ['pizzas', both('Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022')]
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

test('R34 (S37): the hero jumps to contact with "Contactame", and education and contact keep their titles', () => {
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

test('R34 (S40–S52, S65, S66): every project lead is the approved text', () => {
  const leads = {
    'bdd-pipeline': both(
      'Diseñé y construí una CLI en TypeScript que somete cada cambio a pasos fijos: el requisito se escribe como escenario, después el código, y nada avanza hasta que los tests, con mutation testing incluido, lo prueban.',
      'I designed and built a TypeScript CLI that puts every change through fixed steps: the requirement is written as a scenario, then the code, and nothing advances until the tests, mutation testing included, prove it.'),
    neurohogar: both(
      'Creé Tareas Hogar, una PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, con diseño basado en evidencia sobre TDAH, autismo y altas capacidades.',
      'I created Tareas Hogar, an open-source (AGPL-3.0) offline-first PWA for neurodivergent households, with an evidence-based design for ADHD, autism and giftedness.'),
    disparate: both(
      'Diseñé, construí y puse en producción el sitio del taller de lectura y escritura Mate, Tinta y Disparate, de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar una línea de código.',
      'I designed, built and shipped the site of Mate, Tinta y Disparate, a reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own admin panel, without touching a line of code.'),
    proyectos: both(
      'Diseñé y construí de punta a punta un sistema IoT con arquitectura distribuida edge: mide el clima de un germinador y controla su temperatura y su luz desde el celular.',
      "I designed and built end to end an IoT system with a distributed edge architecture: it monitors a germinator's climate and controls its heat and light from a phone."),
    ventiladores: both(
      'Diseñé en KiCad, de una sola cara, y armé una placa para un Arduino Nano que regula los ventiladores de archnas con PWM a 25 kHz, fuera del rango audible, según la temperatura. Su firmware en C++ los lleva al 100% si falla el sensor o se traba uno.',
      "I designed in KiCad, single-sided, and built a board for an Arduino Nano that drives archnas's fans with 25 kHz PWM, above the audible range, by temperature. Its C++ firmware runs them at 100% if the sensor fails or one stalls."),
    turnero: both(
      'Diseñé y puse en producción el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho (CED), para más de cinco puestos de atención, con React, JavaScript y MySQL. El driver de la impresora de tickets solo funcionaba en un Ubuntu antiguo: lo encapsulé en Docker y lo conecté con un bridge en Java.',
      "I designed and deployed to production the queue system of the copy centre of the Law School Student Union (CED), for more than five service desks, with React, JavaScript and MySQL. The ticket printer's driver only worked on an old Ubuntu, so I encapsulated it in Docker and connected it through a Java bridge."),
    reibot: both(
      'Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) el bot de WhatsApp que administraba los grupos de estudiantes de la Facultad. Node.js con whatsapp-web.js y Puppeteer, API REST en Express y datos en MongoDB.',
      "I built for the Computer Science School Student Union (CEFI) the WhatsApp bot that ran the School's student groups. Node.js with whatsapp-web.js and Puppeteer, a REST API in Express and data in MongoDB."),
    cinema: both(
      'Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) la web que elegía la película de cada miércoles en la Sala CEFI. Cada alumno ingresaba con su cuenta de Google y tenía tres votos por semana, uno por película; las candidatas, con póster y tráiler, salían de un tablero de Trello. Mostraba los porcentajes en vivo y el podio de la semana.',
      "I built for the Computer Science School Student Union (CEFI) the site that picked the film shown every Wednesday in the CEFI room. Each student signed in with their Google account and had three votes a week, one per film; the candidates, with poster and trailer, came from a Trello board. It showed the percentages live and the week's podium."),
    'curso-inicial': both(
      'Tras la pandemia, el curso de ingreso a la Facultad de Informática combinaba clases virtuales y presenciales, con días rotativos según la comisión. Desarrollé en Flask con FullCalendar la aplicación web que publicó los horarios de sus 16 comisiones, para el Centro de Estudiantes de la Facultad de Informática (CEFI).',
      'After the pandemic, the Computer Science School entrance course mixed online and in-person classes, with days rotating by group. I built in Flask with FullCalendar the web app that published the timetables of its 16 groups, for the Computer Science School Student Union (CEFI).'),
    leadership: both(
      'Ganamos la elección con mi equipo y presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI). También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas.',
      "My team and I won the election, and in 2024 I presided over the Computer Science School Student Union (CEFI). I also taught open classes, recorded on the group's channel: over 3,500 views."),
    fau: both(
      'Estuve a cargo del soporte técnico de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): renové y mantuve sus puestos de trabajo, el servidor de archivos y los plotters, y dejé la red lista para atender a estudiantes y docentes.',
      'I was in charge of technical support for the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU): I renewed and maintained its workstations, file server and plotters, and left the network ready to serve students and teachers.'),
    friends: both(
      'Restobar familiar en La Plata donde cubrí todas las áreas: atención al público, cocina y barra, la música del local y el soporte técnico de computadoras, equipos de audio y electricidad.',
      "A family restobar in La Plata where I covered every area: customer service, kitchen and bar, the venue's music and technical support for computers, audio equipment and electrics."),
    pizzas: both(
      'Elaboré y vendí pizzas veganas en La Plata, con quesos vegetales de producción propia: Paparella de papa, mozzarella de girasol y queso de maní. Para fijar sus precios con datos reales, desarrollé Pyzza!, una aplicación propia que calcula el costo de cada receta.',
      'I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own production: potato Paparella, sunflower mozzarella and peanut cheese. To set their prices on real figures, I built Pyzza!, my own application that calculates the cost of every recipe.')
  };
  for (const [id, lead] of Object.entries(leads)) assert.deepEqual(panel(id).lead, lead, id);
  assert.deepEqual(panel('ventiladores').nas.lead, both(
    'Diseñé y armé mi propio NAS sobre hardware reutilizado, con Arch Linux: un pool bcachefs con un SSD de caché y tres discos que se apagan solos sin uso. En Docker corren Jellyfin, qBittorrent, JDownloader y Nginx Proxy Manager con HTTPS; accedo por Tailscale y comparto carpetas por NFS.',
    'I designed and built my own NAS on reused hardware, with Arch Linux: a bcachefs pool with an SSD cache and three disks that spin down by themselves when idle. Docker runs Jellyfin, qBittorrent, JDownloader and Nginx Proxy Manager with HTTPS; I reach it through Tailscale and share folders over NFS.'));
});

test('R34 (S36): no page text hedges or sounds junior', () => {
  for (const { es, en } of panelStrings()) {
    for (const text of [es, en]) assert.doesNotMatch(text, /\bintenté\b|\bayudé a\b|appcita|\bpequeñ[oa]\b/i, text);
  }
});

test('R32 (S27–S31): the FAU work order: checklist, chips, tiles, callout and photo description', () => {
  const fau = panel('fau');
  assert.deepEqual(fau.title, both('Soporte técnico', 'Technical support'));
  assert.deepEqual(fau.checklist.title, both('Trabajo realizado', 'Work done'));
  assert.deepEqual(fau.checklist.rows, [
    both('Migración de los discos a SATA', 'Drives migrated to SATA'),
    both('Reinstalación de los sistemas operativos en todos los equipos', 'Operating systems reinstalled on every machine'),
    both('Mantenimiento preventivo: pasta térmica y limpieza de gabinetes', 'Preventive maintenance: thermal paste and case cleaning'),
    both('Reorganización de las conexiones de red', 'Network connections reorganised'),
    both('Tendido Ethernet de los puestos de atención al público', 'Ethernet cabling for the public service stations')
  ]);
  assert.deepEqual(fau.tags, [
    both('Hardware'), both('Redes', 'Networking'), both('Cableado Ethernet', 'Ethernet cabling'),
    both('Mantenimiento preventivo', 'Preventive maintenance'), both('Atención al público', 'Customer service')
  ]);
  assert.deepEqual(fau.tiles.map(({ name }) => name), [
    both('Puestos de trabajo', 'Workstations'), both('Puestos de librería', 'Bookshop stations'),
    both('Servidor de archivos', 'File server'), both('Plotters')
  ]);
  assert.equal(new Set(fau.tiles.map(({ icon }) => icon)).size, 4, 'each tile has its own icon');
  assert.deepEqual(fau.photo.caption, both('Tendido Ethernet propio', 'My Ethernet cabling'));
  assert.deepEqual(fau.photo.alt, both(
    'Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé',
    "The copy centre's public PC stations, with the Ethernet cabling I installed"));
  assert.equal(fau.photo.src, 'assets/site/fau-photocopy.webp');
  assert.equal(fau.link, undefined);
});

test('R32 (S32): the FAU panel names no server software and states no count outside its label', () => {
  const { eyebrow, photo, ...rest } = panel('fau');
  const { src, ...photoText } = photo;
  const text = JSON.stringify({ ...rest, photoText });
  assert.doesNotMatch(text, /samba/i);
  assert.doesNotMatch(text, /\d/);
  assert.doesNotMatch(text, /\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|two|three|four|five|six|seven|eight|nine|ten)\b/i);
});

test('R35 (S69–S74): Mate, Tinta y Disparate: title, four bullets, flow, chips and its only link', () => {
  const mate = panel('disparate');
  assert.equal(mate.chapter, 'software');
  assert.deepEqual(mate.title, both('Mate, Tinta y Disparate'));
  assert.deepEqual(mate.bullets, [
    both('Autonomía total: edita todo desde /admin con Decap CMS, y cada cambio queda como commit en el repositorio.', 'Full autonomy: she edits everything from /admin with Decap CMS, and every change lands as a commit in the repository.'),
    both('Publicación automática: cada commit dispara GitHub Actions y el sitio se actualiza solo, con dominio propio y HTTPS.', 'Automatic publishing: every commit triggers GitHub Actions and the site updates itself, on its own domain with HTTPS.'),
    both('Acceso seguro: inicio de sesión con GitHub a través de un proxy OAuth propio en Cloudflare Workers.', 'Secure access: GitHub sign-in through my own OAuth proxy on Cloudflare Workers.'),
    both('Calidad verificable: 93 escenarios BDD lo respaldan.', 'Verifiable quality: 93 BDD scenarios back it.')
  ]);
  assert.deepEqual(mate.flow, [both('Edita en /admin', 'Edit in /admin'), both('Commit'), both('GitHub Actions'), both('Publicado', 'Live')]);
  assert.deepEqual(mate.stack.map(({ es }) => es), ['Astro', 'Decap CMS', 'Cloudflare Workers', 'GitHub Actions', 'TypeScript']);
  assert.deepEqual(mate.live, { href: 'https://disparate.com.ar/', label: both('En producción · disparate.com.ar ↗', 'Live · disparate.com.ar ↗') });
  assert.equal(mate.link, undefined, 'the repository is not linked');
});

test('R35 (S75): the two captures of the live site are decorative and self-hosted', () => {
  const { captures } = panel('disparate');
  assert.deepEqual(captures, { desktop: 'assets/site/mtd-desktop.webp', mobile: 'assets/site/mtd-mobile.webp' });
  for (const src of Object.values(captures)) assert.equal(readFileSync(src).toString('ascii', 8, 12), 'WEBP', src);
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

test('R37 (S78–S82): Curso Inicial shows the capture of the original app, three bullets, chips and a seal, and no link', () => {
  const course = panel('curso-inicial');
  assert.deepEqual(course.shots, [{ src: 'assets/site/curso-original.webp', alt: CAPTURE }]);
  assert.deepEqual(course.bullets, [
    both('Un buscador por comisión: cada estudiante escribía la suya y veía solo su horario.', 'One search per group: each student typed theirs and saw only their timetable.'),
    both('Alternancia automática: la app calculaba qué semanas tocaban presenciales y cuáles virtuales.', 'Automatic rotation: the app worked out which weeks were in person and which online.'),
    both('Todo el ingreso en una página: 16 comisiones durante las 5 semanas del curso.', "The whole intake on one page: 16 groups across the course's 5 weeks.")
  ]);
  assert.deepEqual(course.stack.map(({ es }) => es), ['Python', 'Flask', 'FullCalendar', 'JavaScript']);
  assert.deepEqual(course.seal, { src: 'assets/site/curso-sello.webp', alt: both('Ingreso 2022', '2022 intake') });
  for (const gone of ['link', 'rotation', 'demo', 'note']) assert.equal(course[gone], undefined, gone);
});

test('R37, R17 (S79, S80): the capture is registered at its 2x size with a narrower copy; the old screenshot is gone', () => {
  assert.deepEqual(fullSize('assets/site/curso-original.webp'), { width: 1968, height: 1770 });
  assert.ok(IMAGES['curso-original.webp'].variants.length > 0);
  assert.equal(IMAGES['curso-grilla-desktop.webp'], undefined);
});

test('R5 (S59): the live site joins the outside links, the course repository leaves, and there are still nine', () => {
  assert.equal(PUBLIC_LINKS.length, 9);
  assert.ok(PUBLIC_LINKS.includes('https://disparate.com.ar/'));
  assert.ok(!PUBLIC_LINKS.includes('https://github.com/reimonlp/ingreso_info_unlp'));
  assert.deepEqual(externalLinks(), PUBLIC_LINKS);
});

test('R38 (S84): Restobar Friends: its five chips and its photo, with no extra blocks', () => {
  const friends = panel('friends');
  assert.deepEqual(friends.tags, [both('Servicio', 'Service'), both('Cocina', 'Kitchen'), both('Barra', 'Bar'), both('Soporte técnico', 'Technical support'), both('Música', 'Music')]);
  assert.deepEqual(friends.photos, ['assets/site/friends-dance.webp']);
  assert.equal(friends.areas, undefined);
});

test('R40 (S92, S99, D37): the built-with mark goes on the hero, Tareas Hogar, Mate, Tinta y Disparate and Germinator only; Contacto carries none', () => {
  assert.deepEqual(PANELS.filter((item) => item.builtWith).map((item) => item.id), ['hero', 'neurohogar', 'disparate', 'proyectos']);
  assert.equal(panel('contacto').builtWith, undefined);
  for (const item of PANELS) assert.ok(item.builtWith === undefined || item.builtWith === true, item.id);
});

test('R40 (S92): the mark is named "Construido con bdd-pipeline" / "Built with bdd-pipeline"', () => {
  assert.deepEqual(UI.builtWith, both('Construido con bdd-pipeline', 'Built with bdd-pipeline'));
});

test('R40 (S89): both logo plates are self-hosted SVGs, the dark one on #0f172a and the light one on #f1f5f9', () => {
  const dark = readFileSync('assets/site/bdd-logo.svg', 'utf8');
  const light = readFileSync('assets/site/bdd-logo-light.svg', 'utf8');
  for (const file of [dark, light]) assert.match(file, /^\s*(<\?xml[^>]*>\s*)?<svg\b/);
  assert.match(dark, /fill="#0f172a"/i);
  assert.match(light, /fill="#f1f5f9"/i);
  assert.equal(IMAGES['bdd-logo.svg'], undefined);
  assert.equal(IMAGES['bdd-logo-light.svg'], undefined);
});
