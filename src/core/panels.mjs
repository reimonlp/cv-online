// Copy of the one-pager, panel by panel. Each text keeps both languages side by side.
// `stack` lists technologies (the printed CV must name each one); `tags` lists features or duties.
export const t = (es, en = es) => ({ es, en });
export const site = (file) => `assets/site/${file}`;
export const shot = (file, alt, caption) => ({ src: site(file), alt, caption });
export const tech = (...names) => names.map((name) => t(name));
const role = (id, does) => ({ id, does });
const step = (row, state, es, en) => (es ? { row, state, say: t(es, en) } : { row, state });
const cents = (amount) => Math.round(amount * 100) / 100;

// R27 (S16): an amount in pesos, with a decimal comma in Spanish and a decimal point in English.
export function pesos(amount, decimals = 2) {
  const en = `$${amount.toFixed(decimals)}`;
  return t(en.replace('.', ','), en);
}

// R27 (S16): the app's sale price: cost plus oven gas, times the margin, rounded to the nearest $50.
export function salePrice({ cost, gas, margin }) {
  const withMargin = cents((cost + gas) * (100 + margin) / 100);
  return { withMargin, price: Math.round(withMargin / 50) * 50 };
}

// R27 (S16): the Margarita as the app costed it with 2021 prices, its rows in the app's order.
// Shown on the Pyzza! project page (src/core/pages.mjs).
export function margaritaReceipt() {
  const ingredients = 67.92;
  const preparations = 74.84;
  const box = 23;
  const gas = 1.06;
  const margin = 200;
  const cost = cents(ingredients + preparations + box);
  const { withMargin, price } = salePrice({ cost, gas, margin });
  const row = (label, amount, kind, decimals) => ({ label, amount, value: pesos(amount, decimals), ...(kind && { kind }) });
  return {
    title: t('Margarita · costo real', 'Margarita · real cost'),
    rows: [
      row(t('Ingredientes (5)', 'Ingredients (5)'), ingredients),
      row(t('Preparaciones (3)', 'Preparations (3)'), preparations),
      row(t('Caja', 'Box'), box),
      row(t('Costo', 'Cost'), cost, 'subtotal'),
      row(t('Gas · 20 min de horno', 'Gas · 20 oven minutes'), gas),
      row(t(`Con margen de ${margin} %`, `With a ${margin}% margin`), withMargin),
      row(t('Precio de venta', 'Sale price'), price, 'total', 0)
    ],
    note: t('Redondeado a $50 · precios de 2021', 'Rounded to $50 · Argentine pesos, 2021 prices')
  };
}

export const PROFILE = {
  name: 'Ramón Ligorria',
  email: 'contacto@reimon.dev',
  github: 'https://github.com/reimonlp'
};

export const UI = {
  // Page title and description; index.html repeats the Spanish pair for crawlers and link previews.
  title: t('Ramón Ligorria — Asesor Informático', 'Ramón Ligorria — IT Consultant'),
  description: t(
    'Asesor informático en La Plata: desarrollo web, sistemas Linux e IoT. Proyectos, experiencia y CV descargable.',
    'IT consultant in La Plata, Argentina: web development, Linux systems and IoT. Projects, experience and a downloadable CV.'
  ),
  // What the image of a shared link shows.
  cardAlt: t('Ramón Ligorria como muñeco 3D junto a su nombre y su rol: Asesor Informático', 'Ramón Ligorria as a 3D figure beside the name and the role: IT Consultant'),
  controls: t('Idioma', 'Language'),
  // Written in the language the button switches to (rules.nextLanguage), so the target reader understands it.
  language: { label: t('Switch language to English', 'Cambiar el idioma a español') },
  stack: t('Tecnologías', 'Technologies'),
  features: t('Funciones', 'Features'),
  languages: t('Lenguajes de programación', 'Programming languages'),
  // R40: the tooltip of every built-with badge, and the words of the hero's quality seal, which name it (it has no tooltip).
  builtWith: t('Construido con bdd-pipeline', 'Built with bdd-pipeline'),
  // R40 (S43, S44): the two lines that explain a badge's count.
  badge: {
    scenarios: t('escenarios Gherkin', 'Gherkin scenarios'),
    verified: t('verificados con bdd-pipeline', 'verified with bdd-pipeline')
  },
  viewer: {
    open: t('Ampliar captura', 'Enlarge screenshot'),
    zoomIn: t('Acercar', 'Zoom in'),
    zoomOut: t('Alejar', 'Zoom out'),
    close: t('Cerrar', 'Close'),
    hint: t('Rueda, pellizco o doble toque para acercar · arrastrá para moverte', 'Wheel, pinch or double tap to zoom · drag to move')
  }
};

export const PANELS = [
  {
    id: 'hero',
    // R40: the site itself is built with bdd-pipeline; its quality seal, a link to that page, sits at the bottom right of the hero.
    builtWith: true,
    title: t(PROFILE.name),
    role: t('Asesor Informático', 'IT Consultant'),
    subtitle: t('Desarrollo Web, Sistemas Linux & IoT', 'Web Development, Linux Systems & IoT'),
    download: t('Descargar CV', 'Download CV'),
    // R62: what someone who does not know Ramón reads before the first scroll; cv.html backs all three (R6).
    facts: [
      { value: t('+20 años', '20+ years'), label: t('de programación autodidacta', 'of programming, self-taught') },
      { value: t('4 sistemas', '4 systems'), label: t('usados por estudiantes de la Universidad de La Plata', 'used by students at the University of La Plata') },
      { value: t('Open source'), label: t('Neurohogar, herramientas para hogares neurodivergentes', 'Neurohogar, tools for neurodivergent homes') }
    ],
    jumps: { projects: t('Ver proyectos', 'See projects'), contact: t('Contactame', 'Get in touch') },
    // A 3D figure of Ramón, cut at the hips so it stands on the panel's bottom edge; width and height reserve its box.
    portrait: { src: site('avatar.webp'), alt: t('Ramón Ligorria como muñeco 3D, con las manos en los bolsillos', 'Ramón Ligorria as a 3D figure, hands in pockets'), width: 900, height: 982 }
  },
  {
    id: 'bdd-pipeline',
    chapter: 'software',
    eyebrow: t('Software · Proyecto propio · 2026', 'Software · My own project · 2026'),
    title: t('bdd-pipeline'),
    highlight: t('pipeline'),
    lead: t(
      'Una CLI en TypeScript donde los agentes de IA no dicen «listo»: un gate determinista juzga cada paso y nada avanza hasta que tests y mutation testing lo prueban.',
      'A TypeScript CLI where AI agents do not get to say "done": a deterministic gate judges every step, and nothing moves on until tests and mutation testing prove it.'
    ),
    // R44 (S12, S38): its project page (src/core/pages.mjs), inside the site; that page, not the panel, links the repository.
    page: { href: 'bdd-pipeline/', label: t('Ver los gates →', 'See the gates →') },
    stack: tech('TypeScript', 'BDD / Gherkin', 'Mutation Testing'),
    // The real loop of the CLI: role names are its agent ids; the retry rules come from its orchestration guide.
    loop: {
      label: t('Cómo trabajan los agentes, de punta a punta', 'How the agents work, end to end'),
      phases: [
        { title: t('Especificar', 'Specify'), roles: [
          role('analyst', t('Busca las decisiones pendientes.', 'Finds the open product decisions.')),
          role('spec-writer', t('Escribe las reglas en el spec.', 'Writes the rules into the spec.')),
          role('gherkin-writer', t('Convierte las reglas en escenarios.', 'Turns the rules into scenarios.'))
        ] },
        { title: t('Implementar', 'Build'), roles: [
          role('core', t('Implementa las reglas con TDD.', 'Implements the rules test-first.')),
          role('acceptance', t('Corre los escenarios contra el core.', 'Runs the scenarios against the core.')),
          role('ui', t('Conecta la interfaz.', 'Wires up the interface.')),
          role('cleaner', t('Refactoriza: CRAP ≤ 10, sin duplicados.', 'Refactors: CRAP ≤ 10, no duplication.')),
          role('architect', t('Cuida los límites entre módulos.', 'Guards the module boundaries.')),
          role('hardener', t('Mata mutantes con tests nuevos.', 'Kills mutants with new tests.')),
          role('qa', t('Prueba todo por la UI con Playwright.', 'Tests it all through the UI with Playwright.'))
        ] }
      ],
      approval: t('Apruebo los escenarios', 'I approve the scenarios'),
      done: t('Revisión final y merge', 'Final review and merge'),
      // The typical case the panel plays, frame by frame; src/core/pipeline.mjs enforces the gate rules.
      // A step with no text narrates what its row does.
      case: [
        step('analyst', 'working'),
        step('analyst', 'ask', 'Duda: me pregunta y anota mi decisión.', 'Unsure: it asks me and records my answer.'),
        step('analyst', 'working', 'Sigue con la decisión anotada.', 'Carries on with the answer recorded.'),
        step('analyst', 'pass', 'Gate en verde: no quedan decisiones abiertas.', 'Green gate: no open decisions left.'),
        step('spec-writer', 'working'),
        step('spec-writer', 'pass', 'Gate en verde: cada regla está en el spec.', 'Green gate: every rule is in the spec.'),
        step('gherkin-writer', 'working'),
        step('gherkin-writer', 'fail', 'Gate en rojo: una regla quedó sin escenario. Reintenta.', 'Red gate: one rule has no scenario. It retries.'),
        step('gherkin-writer', 'working', 'Escribe el escenario que faltaba.', 'Writes the missing scenario.'),
        step('gherkin-writer', 'pass', 'Gate en verde: cada regla tiene escenarios.', 'Green gate: every rule has scenarios.'),
        step('approval', 'working', 'Los escenarios esperan mi visto bueno.', 'The scenarios wait for my sign-off.'),
        step('approval', 'ask', 'Pido un cambio: falta el caso de error.', 'I ask for a change: the error case is missing.'),
        step('approval', 'working', 'Agregan el caso de error y vuelvo a revisar.', 'The error case is added and I review again.'),
        step('approval', 'pass'),
        step('core', 'working'),
        step('core', 'fail', 'Gate en rojo: fallan 2 tests. Reintenta con el error.', 'Red gate: 2 tests fail. It retries with the error.'),
        step('core', 'working', 'Corrige con el error a la vista.', 'Fixes it with the error in view.'),
        step('core', 'pass', 'Gate en verde: pasan todos los tests.', 'Green gate: every test passes.'),
        step('acceptance', 'working'),
        step('acceptance', 'fail', 'Gate en rojo: un escenario no encuentra su paso.', 'Red gate: one scenario has no step.'),
        step('acceptance', 'working', 'Escribe el paso que faltaba.', 'Writes the missing step.'),
        step('acceptance', 'pass', 'Gate en verde: pasan los escenarios.', 'Green gate: the scenarios pass.'),
        step('ui', 'working'),
        step('ui', 'ask', 'Duda: ¿el error va en un aviso o en el formulario? Me pregunta.', 'Unsure: should the error show as a toast or in the form? It asks me.'),
        step('ui', 'working', 'Sigue con mi respuesta.', 'Carries on with my answer.'),
        step('ui', 'pass', 'Gate en verde: la interfaz usa el core.', 'Green gate: the interface runs on the core.'),
        step('cleaner', 'working'),
        step('cleaner', 'fail', 'Gate en rojo: CRAP 14 > 10. Reintenta.', 'Red gate: CRAP 14 > 10. It retries.'),
        step('cleaner', 'working', 'Parte la función en dos.', 'Splits the function in two.'),
        step('cleaner', 'pass', 'Gate en verde: CRAP ≤ 10, sin duplicados.', 'Green gate: CRAP ≤ 10, no duplication.'),
        step('architect', 'working'),
        step('architect', 'fail', 'Gate en rojo: la interfaz importa un detalle interno del core.', 'Red gate: the interface imports a core internal.'),
        step('architect', 'working', 'Lo expone por la API pública del core.', "Exposes it through the core's public API."),
        step('architect', 'pass', 'Gate en verde: ningún módulo cruza un límite.', 'Green gate: no module crosses a boundary.'),
        step('hardener', 'working'),
        step('hardener', 'fail', 'Gate en rojo: sobreviven 3 mutantes. Reintenta.', 'Red gate: 3 mutants survive. It retries.'),
        step('hardener', 'working', 'Reintenta con los mutantes a la vista.', 'Retries with the mutants in view.'),
        step('hardener', 'fail', 'Gate en rojo otra vez: sobrevive 1 mutante.', 'Red again: 1 mutant survives.'),
        step('hardener', 'escalate', '2.º reintento: lo toma un modelo más potente.', '2nd retry: a stronger model takes over.'),
        step('hardener', 'pass', 'Gate en verde: no sobrevive ningún mutante.', 'Green gate: no mutant survives.'),
        step('qa', 'working'),
        step('qa', 'fail', 'Bloqueado: el botón no responde en el celular.', 'Blocked: the button does not respond on a phone.'),
        step('qa', 'working', 'Reintenta con el video de la prueba.', 'Retries with the test recording.'),
        step('qa', 'fail', 'Bloqueado otra vez: el mismo botón.', 'Blocked again: the same button.'),
        step('qa', 'ask', '2 bloqueos: frena y me pregunta qué hacer.', '2 blocks: it stops and asks me what to do.'),
        step('qa', 'working', 'Sigue con mi respuesta.', 'Carries on with my answer.'),
        step('qa', 'pass', 'Gate en verde: todo anda en el navegador.', 'Green gate: it all works in the browser.'),
        step('done', 'working', 'Revisa 7 puntos: del spec a los mutantes.', 'Checks 7 points: from the spec to the mutants.'),
        step('done', 'pass', 'Todo en verde: revisión final y merge.', 'All green: final review and merge.')
      ]
    }
  },
  {
    id: 'tareas-hogar',
    chapter: 'software',
    eyebrow: t('Software · Proyecto propio · 2026', 'Software · My own project · 2026'),
    title: t('Tareas Hogar'),
    builtWith: true,
    // R40 (S42): the Gherkin scenarios of its own repository, shown by its built-with badge.
    scenarios: 889,
    lead: t(
      'PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, diseñada desde la evidencia sobre TDAH, autismo y altas capacidades.',
      'Open-source (AGPL-3.0) offline-first PWA for neurodivergent households, designed from research on ADHD, autism and giftedness.'
    ),
    callout: t(
      'Sin rachas, sin alertas rojas: cada tarea muestra su primer paso y acepta su versión mínima.',
      'No streaks, no red alerts: every task shows its first step and accepts its minimum version.'
    ),
    // R41, R50: the panel's one link, to its project page; that page, not the panel, links the repository.
    page: { href: 'tareas-hogar/', label: t('Ver más detalles →', 'See more details →') },
    shots: [
      shot('th-pending.webp', t('Lista de pendientes con primer paso y versión mínima', 'Pending list with first step and minimum version'), t('Pendientes · sin culpa', 'Pending · no guilt'))
    ]
  },
  {
    id: 'menu',
    chapter: 'software',
    eyebrow: t('Software · Proyecto propio · 2026', 'Software · My own project · 2026'),
    title: t('Menú'),
    builtWith: true,
    scenarios: 92,
    lead: t(
      'PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real: dos personas pueden editar la misma receta y sus cambios se combinan campo por campo.',
      'Open-source (AGPL-3.0) PWA where a household shares its recipes in real time: two people can edit the same recipe and their changes merge field by field.'
    ),
    page: { href: 'menu/', label: t('Explorar la app →', 'Explore the app →') },
    // Single hero phone capture on the portfolio panel; desktop & full gallery live on the project page.
    shots: [
      shot('menu-receta.webp', t('Receta abierta con ingredientes, porciones, carbohidratos por porción y nota', 'An open recipe with ingredients, servings, carbs per serving and a note'), t('Receta · todos sus datos', 'Recipe · all its data'))
    ]
  },
  {
    id: 'disparate',
    chapter: 'software',
    eyebrow: t('Software · Taller literario · 2026', 'Software · Writing workshop · 2026'),
    // The workshop's name, not translated.
    title: t('Mate, Tinta y Disparate'),
    highlight: t('y Disparate'),
    builtWith: true,
    scenarios: 93,
    lead: t(
      'Sitio en producción del taller de lectura y escritura de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar código.',
      'Live site of the reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own panel, without touching code.'
    ),
    // How a change reaches the live site, step by step.
    flow: [t('Edita en Decap', 'Edits in Decap'), t('Commit'), t('GitHub Actions'), t('Publicado', 'Live')],
    // R35, R64: the first of the panel's two links, to its project page, inside the site.
    page: { href: 'disparate/', label: t('Ver el tendal →', 'To the clothesline →') },
    // R35: the second, to the live site; the repository is not linked.
    live: { href: 'https://disparate.com.ar/', label: t('Visitar disparate.com.ar ↗', 'Visit disparate.com.ar ↗') },
    captures: { desktop: site('mtd-desktop.webp') }
  },
  {
    id: 'germinator',
    chapter: 'hardware',
    eyebrow: t('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'),
    title: t('Germinator'),
    builtWith: true,
    scenarios: 1100,
    lead: t(
      'Sistema IoT edge diseñado de punta a punta: regula calor y luz de un germinador sin depender del wifi y suma un asesor con Gemini que mira cada planta.',
      'End-to-end edge IoT system: regulates a germinator’s heat and light without depending on Wi-Fi, with a Gemini advisor that checks each plant.'
    ),
    specs: [
      { key: t('Control'), val: t('ESP32-C3 · firmware C++') },
      { key: t('Central', 'Hub'), val: t('Moto E5 · Arch Linux ARM') },
      { key: t('Acceso', 'Access'), val: t('Web app · Tailscale · Gemini') }
    ],
    // R41, R49: the panel's one link, to its project page.
    page: { href: 'germinator/', label: t('Ver arquitectura →', 'See architecture →') },
    shots: [
      shot('clima-mobile.webp', t('Clima en vivo: temperatura, humedad, VPD y gráfico', 'Live climate: temperature, humidity, VPD and chart'), t('Clima · en vivo', 'Climate · live'))
    ]
  },
  {
    id: 'ventiladores',
    chapter: 'hardware',
    // Half the panel is the home NAS; the other half, below or beside it, is the board that cools it.
    nas: {
      chapter: 'hardware',
      eyebrow: t('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'),
      title: t('archnas'),
      highlight: t('nas'),
      lead: t(
        'NAS casero sobre hardware reutilizado con Arch Linux: pool bcachefs con caché SSD, discos que se apagan sin uso y servicios en Docker accesibles por Tailscale.',
        'Home NAS on reused hardware with Arch Linux: bcachefs pool with SSD cache, idle disks that spin down and Docker services reached over Tailscale.'
      ),
      stack: tech('Arch Linux', 'bcachefs', 'Docker', 'Tailscale')
    },
    eyebrow: t('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'),
    title: t('Controlador de ventiladores', 'Fan controller'),
    highlight: t('ventiladores', 'controller'),
    lead: t(
      'Placa diseñada en KiCad para Arduino Nano enchufada directo al header USB de la mother. PWM inaudible a 25 kHz; si falla el sensor o se traba uno de los ventiladores, los lleva al 100 %.',
      'KiCad-designed Arduino Nano board plugged straight into the motherboard’s USB header. Inaudible 25 kHz PWM; if the sensor fails or a fan jams, it drives them to 100%.'
    ),
    stack: tech('KiCad', 'Arduino', 'C++', 'PWM'),
    link: 'https://github.com/reimonlp/nas-fan-controller',
    shots: [shot('fan-usb-header.webp', t('Render 3D de la placa enchufada directo al header USB 2.0 de la motherboard', "3D render of the board plugged straight into the motherboard's USB 2.0 header"))]
  },
  {
    id: 'turnero',
    chapter: 'unlp',
    eyebrow: t('UNLP · CED · 2023'),
    title: t('Turnero del CED', 'CED queue system'),
    lead: t(
      'Sistema de turnos en producción para la fotocopiadora de Derecho (UNLP), con más de cinco puestos y un bridge Docker/Java para la impresora térmica de tickets.',
      'Production queue system for the UNLP Law School copy centre, serving over five desks with a Docker/Java bridge for the legacy thermal ticket printer.'
    ),
    stack: tech('React', 'MySQL', 'Docker', 'Java'),
    // R41, R51: the panel's one link, to its project page.
    page: { href: 'turnero/', label: t('Ver las pantallas →', 'See the screens →') },
    photos: [site('turnero-kiosk.webp')]
  },
  {
    id: 'reibot',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2023'),
    title: t('reiBOT'),
    highlight: t('i'),
    lead: t(
      'Bot de WhatsApp del Centro de Estudiantes de Informática (CEFI): buscaba grupos por materia, invitaba con códigos, respondía FAQ y moderaba sin mirar el teléfono.',
      'WhatsApp bot for the Computer Science Student Union (CEFI): found groups by subject, sent invite codes, answered FAQs and moderated hands-free.'
    ),
    stack: tech('Node.js', 'Express', 'MongoDB', 'Puppeteer'),
    // The bot's real group flow, from its source: `!g b` searches, the reply quotes the message,
    // and a successful `!g i` gets a 💜 reaction instead of text. The bot only spoke Spanish.
    chat: {
      label: t('Ejemplo de conversación con reiBOT', 'Sample chat with reiBOT, in Spanish as the bot spoke'),
      you: t('Tú', 'You'),
      // R46 (S81): the phone's header and input bar reproduce the real app, so they stay in Spanish.
      status: t('en línea'),
      input: t('Mensaje'),
      messages: [
        { from: 'student', time: '10:41', text: '!g b taller' },
        { from: 'bot', time: '10:41', quote: '!g b taller', text: 'Para ser invitado utiliza `!g i <código>`\n*Taller de Programación:*\n`c41e9a` [Taller de Programación]' },
        { from: 'student', time: '10:42', text: '!g i c41e9a', reaction: '💜' }
      ]
    },
    // R52: the panel's one link, to its project page.
    page: { href: 'reibot/', label: t('Ver comandos →', 'See commands →') },
    shots: [shot('reibot-avatar.webp', t('Avatar de reiBOT', 'reiBOT avatar'))]
  },
  {
    id: 'cinema',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2022'),
    title: t('Cinema CEFI'),
    highlight: t('CEFI'),
    lead: t(
      'Web de votación semanal para elegir la película de cada miércoles en la Sala CEFI: Google OAuth, cartelera desde Trello y podio en vivo.',
      'Weekly voting web app for Wednesday screenings in the CEFI room: Google OAuth, line-up pulled from Trello and a live podium.'
    ),
    // The week's results, projected on the screen; the other pages live on the Cinema CEFI project page.
    app: shot('cine-resultados.webp', t('Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior', "The week's results: each film's share and the podium of this week and the last")),
    page: { href: 'cinema/', label: t('Seguir leyendo →', 'Keep reading →') }
  },
  {
    id: 'curso-inicial',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2022'),
    title: t('Curso Inicial 2022', 'Intro Course 2022'),
    highlight: t('2022'),
    lead: t(
      'Tras la pandemia, cada comisión alternaba aula y Webex semana a semana. Armé la web en Flask y FullCalendar para que cada ingresante viera su mes en un clic.',
      'After the pandemic, every group rotated between classroom and Webex each week. I built the Flask + FullCalendar app so each incoming student saw their month at a glance.'
    ),
    // R37 (S79, S80): the original app as it was, a 2x capture of its real page; its description is also the viewer's caption.
    shots: [{
      src: site('curso-original.webp'),
      alt: t(
        'Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3',
        'Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar'
      )
    }],
    // R37 (S82): artwork over the window's corner, not enlarged.
    seal: { src: site('curso-sello.webp'), alt: t('Ingreso 2022', '2022 intake') },
    page: { href: 'curso-inicial/', label: t('Ver cómo funcionó →', 'See how it worked →') }
  },
  {
    id: 'centro-estudiantes',
    chapter: 'unlp',
    // R29 (S12): the classes were recorded in 2023, the presidency is 2024.
    eyebrow: t('UNLP · CEFI · 2023–2024'),
    title: t('Centro de Estudiantes', 'Student Union'),
    lead: t(
      'Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé el software que usaron los estudiantes.',
      'I presided over the UNLP Computer Science Student Union (CEFI) in 2024, taught recorded open classes and built the tools students used.'
    ),
    stats: [
      { value: t('61,92 %', '61.92%'), label: t('de los votos en 2023', 'of the vote in 2023') },
      { value: t('+3.500', '3,500+'), label: t('vistas en clases abiertas', 'views on open classes') }
    ],
    photos: [site('centro-estudiantes.webp')],
    page: { href: 'centro-estudiantes/', label: t('Ver la historia →', 'Read the story →') }
  },
  {
    id: 'fau',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFAU · 2022–2024'),
    title: t('Soporte técnico', 'Technical support'),
    // R32 (S32): no server software and no count of machines, here or in the CV.
    lead: t(
      'A cargo de la infraestructura de la fotocopiadora de Arquitectura (CEFAU): renovación de equipos, mantenimiento preventivo y red lista para atención al público.',
      'In charge of IT infrastructure at the Architecture copy centre (CEFAU): hardware upgrades, preventive maintenance and a reliable network for the service counter.'
    ),
    // R32 (S28): the work order beside the photo.
    checklist: {
      title: t('Trabajo realizado', 'Work done'),
      rows: [
        t('Migración de los discos a SATA', 'Drives migrated to SATA'),
        t('Reinstalación de sistemas operativos', 'Operating systems reinstalled'),
        t('Pasta térmica y limpieza de gabinetes', 'Thermal paste and case cleaning'),
        t('Tendido Ethernet y reorganización de red', 'Ethernet cabling and network tidy-up')
      ]
    },
    // R32 (S31): the equipment in his care, each named and drawn with its own decorative icon.
    tiles: [
      { icon: 'workstation', name: t('Puestos de trabajo', 'Workstations') },
      { icon: 'bookshop', name: t('Librería', 'Bookshop') },
      { icon: 'server', name: t('Servidor de archivos', 'File server') },
      { icon: 'plotter', name: t('Plotters') }
    ],
    tilesLabel: t('Equipos a mi cargo', 'Equipment in my care'),
    // R32 (S31): the proof of the cabling, with no callout or caption; its description is all a reader gets. Not enlarged.
    photo: {
      src: site('fau-photocopy.webp'),
      alt: t('Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé', "The copy centre's public PC stations, with the Ethernet cabling I installed")
    }
  },
  {
    id: 'friends',
    chapter: 'food',
    eyebrow: t('Gastronomía · Negocio familiar · 2014–2016', 'Food · Family business · 2014–2016'),
    title: t('Restobar Friends'),
    lead: t(
      'Restobar familiar en La Plata donde cubrí servicio, cocina, barra, sonido en vivo y soporte técnico de PCs, audio y electricidad.',
      'Family restobar in La Plata where I covered service, kitchen, bar, live sound and technical support for PCs, audio and electrics.'
    ),
    tags: [t('Servicio', 'Service'), t('Cocina', 'Kitchen'), t('Barra', 'Bar'), t('Sonido en vivo', 'Live sound'), t('Soporte técnico', 'Tech support')],
    tagsLabel: t('Áreas de trabajo', 'Areas of work'),
    photos: [site('friends-dance.webp')]
  },
  {
    id: 'pyzza',
    chapter: 'food',
    eyebrow: t('Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022'),
    title: t('Pyzza!'),
    lead: t(
      'Pizzas veganas con quesos vegetales propios en La Plata. Para fijar precios reales creé Pyzza!, mi app de costeo con mermas, sub-recetas y gas de horno.',
      'Vegan pizzas with house-made plant cheeses in La Plata. To set real prices I built Pyzza!, my costing app with trim waste, sub-recipes and oven gas.'
    ),
    // R27, R58: the costing is the panel's one capture; the receipt and the other screens live on /pyzza/ (R55).
    app: shot('pyzza-margarita.webp', t('Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio', 'Cost of the Margarita pizza: ingredients, preparations, baking and price'), t('Costeo · Margarita', 'Costing · Margarita')),
    page: { href: 'pyzza/', label: t('Continuar leyendo →', 'Continue reading →') }
  },
  {
    id: 'conocimientos',
    title: t('Con qué trabajo', 'What I work with'),
    languages: [
      { name: 'Python', mark: site('python.svg') },
      { name: 'JavaScript', mark: site('javascript.svg') },
      { name: 'TypeScript', mark: site('typescript.svg') },
      { name: 'Java', mark: site('java.svg') },
      { name: 'C++', mark: site('cpp.svg') },
      { name: 'HTML / CSS', mark: site('html-css.svg') }
    ],
    groups: [
      { title: t('Web'), items: tech('React', 'SvelteKit', 'Astro', 'PWA', 'Offline-first', 'FullCalendar') },
      { title: t('Datos', 'Data'), items: tech('Node.js', 'Express', 'Flask', 'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Firebase') },
      { title: t('Sistemas', 'Systems'), items: [...tech('Linux', 'Arch', 'Ubuntu', 'Docker', 'Nginx', 'Samba'), t('Redes', 'Networking'), t('Reparación de PC', 'PC repair')] },
      { title: t('Hardware'), items: [...tech('ESP32', 'Arduino', 'PlatformIO', 'KiCad', 'SPICE'), t('Diseño de PCB', 'PCB design')] },
      { title: t('Calidad e IA', 'Quality and AI'), items: [...tech('BDD / Gherkin', 'TDD', 'Mutation testing', 'Playwright'), t('Diseño con IA', 'AI-assisted design'), t('Prompt engineering')] }
    ],
    spoken: [
      { name: t('Español', 'Spanish'), level: t('nativo', 'native') },
      { name: t('Inglés', 'English'), level: t('avanzado', 'advanced') },
      { name: t('Francés', 'French'), level: t('básico', 'basic') }
    ]
  },
  {
    id: 'formacion',
    title: t('La formación detrás de mi trabajo', 'The training behind my work'),
    courses: [
      {
        meta: t('UNLP · 2022–2024'),
        title: t('Licenciatura en Informática', 'Computer Science degree'),
        detail: t('Facultad de Informática · 9 materias aprobadas.', 'School of Computer Science · 9 courses passed.'),
        link: 'https://www.info.unlp.edu.ar/',
        linkLabel: t('Sitio oficial de la Facultad de Informática de la UNLP', 'Official site of the UNLP School of Computer Science'),
        // The wide lockup does not fit the narrow phone plate; phones get the square seal.
        logo: { ...shot('logo-informatica-ancho.webp', t('Logo de la Facultad de Informática de la UNLP', 'UNLP School of Computer Science logo')), narrow: site('logo-facultad-informatica.webp') }
      },
      {
        meta: t('Formación gastronómica · IGA', 'Culinary training · IGA'),
        title: t('Chef profesional', 'Professional chef'),
        detail: t('Un año cursado de los dos del programa.', 'One of the two years of the programme completed.'),
        link: 'https://igalaplata.com.ar/',
        linkLabel: t('Sitio de IGA La Plata', 'IGA La Plata website'),
        logo: shot('iga-logo.webp', t('Logo oficial de IGA La Plata', 'Official IGA La Plata logo'))
      },
      {
        meta: t('Aguas Grandes · 2018'),
        title: t('Masajista profesional', 'Professional massage therapist'),
        detail: t('Masaje terapéutico y relajante.', 'Therapeutic and relaxing massage.'),
        link: 'https://www.instagram.com/aguasgrandes/',
        linkLabel: t('Aguas Grandes en Instagram', 'Aguas Grandes on Instagram'),
        logo: shot('aguas-grandes.webp', t('Logo de Aguas Grandes, Espacio de Aprendizaje Terapéutico', 'Aguas Grandes therapeutic learning space logo'))
      }
    ]
  },
  {
    id: 'contacto',
    title: t('Hablemos', "Let's talk"),
    lead: t(
      '25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.',
      '25 years in the world of PCs. I bring hardware, software and AI together, from the client to the solution.'
    ),
    email: PROFILE.email,
    location: t('La Plata, Buenos Aires, Argentina'),
    // Other ways in, beside the email: the public code and the printable CV.
    channels: {
      github: { label: t('GitHub'), detail: t('Código y proyectos', 'Code and projects') },
      cv: { label: t('Descargar CV', 'Download CV') }
    }
  }
];

export const panel = (id) => PANELS.find((item) => item.id === id);

// R62, R40: where the hero's two-part texts part: before their last word, the name of what the rest says of it
// ("Descargar | CV", "Construido con | bdd-pipeline"). The first part keeps its space, so the two rejoin to the text.
export function splitLastWord(text) {
  const at = text.lastIndexOf(' ') + 1;
  return [text.slice(0, at), text.slice(at)];
}

// R40 (S49): where a panel carries the bdd-pipeline logo: its own insignia, the built-with badge of a panel
// built with the pipeline, or the site's quality seal at the foot of the hero; null for the rest.
const LOGO_PLACEMENTS = { 'bdd-pipeline': 'insignia', hero: 'footer' };
const badge = (item) => (item.builtWith ? 'badge' : null);
export const logoPlacement = (item) => LOGO_PLACEMENTS[item.id] ?? badge(item);

// R40 (S46): the three texts of a built-with badge in a language (count, what it counts, what verified it);
// null for a panel with no badge.
export function badgeParts(item, language) {
  if (logoPlacement(item) !== 'badge') return null;
  return { count: String(item.scenarios), scenarios: UI.badge.scenarios[language], verified: UI.badge.verified[language] };
}

// Every { es, en } pair in the portfolio copy.
export function panelStrings() {
  return textPairs([UI, PANELS]);
}

// Every technology the page names in a language, once: project stacks, programming languages and skill groups.
export function technologies(language) {
  const conocimientos = panel('conocimientos');
  return [...new Set([
    ...PANELS.flatMap((item) => [...(item.nas?.stack ?? []), ...(item.stack ?? [])]).map((name) => name[language]),
    ...conocimientos.languages.map((item) => item.name),
    ...conocimientos.groups.flatMap((group) => group.items).map((name) => name[language])
  ])];
}

// The printed CV of each language words a few technologies differently from the web on purpose.
export const PRINT_ALIASES = {
  es: { 'Diseño con IA': 'Diseño asistido por IA', 'Reparación de PC': 'Armado/Reparación PC', 'Prompt engineering': 'Prompt Eng.' },
  en: { 'PC repair': 'PC building/repair', 'Prompt engineering': 'Prompt Eng.' }
};

// R5 (S2, S59): every external URL the page links to, in page order. A project links to its repository once
// `link` is set on its panel (public repositories only), a live site to itself.
export function externalLinks() {
  const links = (item) => [item.link, item.live?.href].filter(Boolean);
  return [...PANELS.flatMap(links), ...panel('formacion').courses.map((course) => course.link).filter(Boolean), PROFILE.github];
}

// Every { es, en } pair of a piece of copy, wherever it is nested.
export function textPairs(node) {
  if (!node || typeof node !== 'object') return [];
  if ('es' in node) return [node];
  return Object.values(node).flatMap((child) => textPairs(child));
}
