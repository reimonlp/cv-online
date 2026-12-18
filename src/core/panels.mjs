// Copy of the one-pager, panel by panel. Each text keeps both languages side by side.
// `stack` lists technologies (the printed CV must name each one); `tags` lists features or duties.
export const t = (es, en = es) => ({ es, en });
const site = (file) => `assets/site/${file}`;
const shot = (file, alt, caption) => ({ src: site(file), alt, caption });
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
function margaritaReceipt() {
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
  controls: t('Idioma', 'Language'),
  // Written in the language the button switches to, so the target reader understands it.
  language: { label: t('Switch language to English', 'Cambiar el idioma a español'), lang: t('en', 'es') },
  stack: t('Tecnologías', 'Technologies'),
  features: t('Funciones', 'Features'),
  languages: t('Lenguajes de programación', 'Programming languages'),
  // R40 (S46, S50): the tooltip of every built-with badge and the name and tooltip of the hero's quality seal.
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
    // R40 (S99, D37): the site itself is built with bdd-pipeline; its quality seal sits at the foot of the hero.
    builtWith: true,
    title: t(PROFILE.name),
    role: t('Asesor Informático', 'IT Consultant'),
    subtitle: t('Desarrollo Web, Sistemas Linux & IoT', 'Web Development, Linux Systems & IoT'),
    download: t('Descargar CV', 'Download CV'),
    // Proof a reader can check further down the page, read before the first scroll.
    facts: [
      { value: t('25 años', '25 years'), label: t('con PCs, del hardware al código', 'with PCs, from hardware to code') },
      { value: t('3 sistemas', '3 systems'), label: t('usados por estudiantes de la UNLP', 'used by UNLP students') },
      { value: t('Open source'), label: t('Neurohogar en GitHub', 'Neurohogar on GitHub') }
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
      'Diseñé y construí una CLI en TypeScript que somete cada cambio a pasos fijos: el requisito se escribe como escenario, después el código, y nada avanza hasta que los tests, con mutation testing incluido, lo prueban.',
      'I designed and built a TypeScript CLI that puts every change through fixed steps: the requirement is written as a scenario, then the code, and nothing advances until the tests, mutation testing included, prove it.'
    ),
    // R44 (S12, S38): its project page (src/core/pages.mjs), inside the site; that page, not the panel, links the repository.
    page: { href: 'bdd-pipeline/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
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
    id: 'neurohogar',
    chapter: 'software',
    eyebrow: t('Software · Proyecto propio · 2026', 'Software · My own project · 2026'),
    title: t('Tareas Hogar'),
    builtWith: true,
    // R40 (S42): the Gherkin scenarios of its own repository, shown by its built-with badge.
    scenarios: 889,
    lead: t(
      'Creé Tareas Hogar, una PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, con diseño basado en evidencia sobre TDAH, autismo y altas capacidades.',
      'I created Tareas Hogar, an open-source (AGPL-3.0) offline-first PWA for neurodivergent households, with an evidence-based design for ADHD, autism and giftedness.'
    ),
    bullets: [
      t('Lo que importa ahora, primero: sin contadores, alertas rojas ni rachas que se rompen.', 'What matters now comes first: no counters, red alerts or streaks to break.'),
      t('Lo recurrente no se pierde: «¿cuándo limpié el baño?» tiene respuesta y vuelve sola.', 'Recurring chores are not lost: “when did I clean the bathroom?” has an answer and comes back by itself.'),
      t('Empezar cuesta menos: cada tarea muestra su primer paso concreto, no solo el nombre.', 'Starting is easier: every task shows its first concrete step, not just its name.'),
      t('Hacer menos también cuenta: la versión mínima también se marca como hecha.', 'Doing less counts too: the minimum version can be marked as done.'),
      t('Sin culpa: lo atrasado se lee con fecha, no como reto.', 'No guilt: overdue items read as a date, not a scolding.'),
      t('Actualizaciones sin sorpresas: pide permiso antes de instalar la versión nueva y nunca deja de funcionar sin conexión.', 'No-surprise updates: it asks before installing a new version and never stops working offline.')
    ],
    tags: [
      t('Recurrentes', 'Recurring'), t('Franjas horarias', 'Time slots'), t('Primer paso', 'First step'),
      t('Versión mínima', 'Minimum version'), t('Posponer / pausar', 'Snooze / pause'), t('Historial + deshacer', 'History + undo'),
      t('Offline-first'), t('Instalable', 'Installable'), t('Tipografía legible', 'Readable type')
    ],
    // R41, R50: the panel's one link, to its project page; that page, not the panel, links the repository.
    page: { href: 'tareas-hogar/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    shots: [
      shot('th-pending.webp', t('Lista de pendientes con fecha sin culpa, primer paso y versión mínima', 'Pending list with guilt-free dates, first step and minimum version'), t('Pendientes · sin culpa', 'Pending · no guilt')),
      shot('th-panel.webp', t('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), t('Panel · pasos y mínima', 'Panel · steps and minimum')),
      shot('th-history.webp', t('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), t('Historial · agrupado por día', 'History · grouped by day'))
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
      'Creé Menú, una PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real: lo que carga una persona aparece al instante en el teléfono de las demás.',
      'I created Menú, an open-source (AGPL-3.0) PWA where a household shares its recipes in real time: what one person adds shows up instantly on everyone else’s phone.'
    ),
    bullets: [
      t('Sin fricción para entrar: cuenta de Google y un link de invitación; el grupo se arma en un minuto.', 'No friction to join: a Google account and an invitation link; the group is set up in a minute.'),
      t('Dos personas, la misma receta: si editan a la vez, los cambios se combinan campo por campo y fila por fila.', 'Two people, one recipe: when both edit at once, the changes merge field by field and row by row.'),
      t('Recetas completas: ingredientes, porciones, carbohidratos por porción y nota, con buscador y sugerencias del grupo.', 'Complete recipes: ingredients, servings, carbs per serving and a note, with search and the group’s suggestions.'),
      t('Cada grupo ve solo lo suyo: Row Level Security en Postgres, con 145 pruebas de la base.', 'Each group sees only its own: Row Level Security in Postgres, with 145 database tests.'),
      t('En desarrollo: el calendario del mes, con almuerzo y cena, y la lista de compras.', 'In progress: the month’s calendar, with lunch and dinner, and the shopping list.')
    ],
    tags: [
      t('Tiempo real', 'Real time'), t('Merge por campo', 'Field-level merge'), t('Link de invitación', 'Invitation link'),
      t('Entrar con Google', 'Google sign-in'), t('Row Level Security'), t('Supabase'), t('PWA'), t('Instalable', 'Installable')
    ],
    page: { href: 'menu/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    shots: [
      shot('menu-recetas.webp', t('Lista de recetas del grupo con buscador y botón para agregar', 'The group’s recipe list with search and an add button'), t('Recetas · buscador', 'Recipes · search')),
      shot('menu-receta.webp', t('Receta abierta con ingredientes, porciones, carbohidratos por porción y nota', 'An open recipe with ingredients, servings, carbs per serving and a note'), t('Receta · todos sus datos', 'Recipe · all its data'))
    ],
    // R57: the desktop capture, shown only by the project page's header, framed as a desktop window
    app: shot('menu-escritorio.webp', t('Menú en la computadora: la lista de recetas con buscador y la barra de pestañas arriba', 'Menú on a computer: the recipe list with search and the tab bar at the top'), t('menu.reimon.dev'))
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
      'Diseñé, construí y puse en producción el sitio del taller de lectura y escritura Mate, Tinta y Disparate, de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar una línea de código.',
      'I designed, built and shipped the site of Mate, Tinta y Disparate, a reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own admin panel, without touching a line of code.'
    ),
    // Each bullet is "Head: detail"; phones show only the head (R24). No bullet or step names an endpoint (R47).
    bullets: [
      t('Autonomía total: edita todo desde su panel con Decap CMS, y cada cambio queda como commit en el repositorio.', 'Full autonomy: she edits everything from her panel with Decap CMS, and every change lands as a commit in the repository.'),
      t('Publicación automática: cada commit dispara GitHub Actions y el sitio se actualiza solo, con dominio propio y HTTPS.', 'Automatic publishing: every commit triggers GitHub Actions and the site updates itself, on its own domain with HTTPS.'),
      t('Acceso seguro: inicio de sesión con GitHub a través de un proxy OAuth propio en Cloudflare Workers.', 'Secure access: GitHub sign-in through my own OAuth proxy on Cloudflare Workers.')
    ],
    // How a change reaches the live site, step by step.
    flow: [t('Edita en Decap', 'Edits in Decap'), t('Commit'), t('GitHub Actions'), t('Publicado', 'Live')],
    stack: tech('Astro', 'Decap CMS', 'Cloudflare Workers', 'GitHub Actions', 'TypeScript'),
    // R35 (S74): the panel's only link, to the live site; the repository is not linked.
    live: { href: 'https://disparate.com.ar/', label: t('En producción · disparate.com.ar ↗', 'Live · disparate.com.ar ↗') },
    // R35 (S75): the live site on desktop and on a phone; decorative and not enlarged, the bullets and the flow carry the content.
    captures: { desktop: site('mtd-desktop.webp'), mobile: site('mtd-mobile.webp') }
  },
  {
    id: 'proyectos',
    chapter: 'hardware',
    eyebrow: t('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'),
    title: t('Germinator'),
    builtWith: true,
    scenarios: 1100,
    lead: t(
      'Diseñé y construí de punta a punta un sistema IoT con arquitectura distribuida edge: mide el clima de un germinador y controla su temperatura y su luz desde el celular.',
      "I designed and built end to end an IoT system with a distributed edge architecture: it monitors a germinator's climate and controls its heat and light from a phone."
    ),
    bullets: [
      t('Placa ESP32-C3 con firmware propio en C++ (PlatformIO): lee los sensores y prende o apaga los equipos con relés.', 'ESP32-C3 board with my own C++ firmware (PlatformIO): reads the sensors and switches devices on and off through relays.'),
      t('Un Moto E5 reciclado con Arch Linux ARM hace de central: timelapse, visión computacional y un asesor con Gemini que ubica cada planta en la foto.', 'A recycled Moto E5 running Arch Linux ARM acts as the hub: timelapse, computer vision and a Gemini-powered advisor that locates each plant in the photo.'),
      t('Clima autónomo y seguro: regula sin modos manuales, con topes que protegen los equipos, y se monitorea desde cualquier lugar por Tailscale.', 'Autonomous, safe climate: it regulates itself with no manual modes, within limits that protect the equipment, and is monitored from anywhere over Tailscale.')
    ],
    stack: tech('C++', 'ESP32-C3', 'PlatformIO', 'Arch Linux ARM', 'Gemini', 'Python', 'TypeScript'),
    // R41, R49: the panel's one link, to its project page.
    page: { href: 'germinator/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    shots: [
      shot('clima-mobile.webp', t('Clima en vivo: temperatura, humedad, VPD y gráfico', 'Live climate: temperature, humidity, VPD and chart'), t('Clima · en vivo', 'Climate · live')),
      shot('plantas-mobile.webp', t('Macetas activas con etapa y trasplante', 'Active pots with stage and transplant'), t('Plantas · en vivo', 'Plants · live')),
      shot('energia-mobile.webp', t('Consumo eléctrico: gasto, proyección y equipos', 'Power use: cost, projection and devices'), t('Energía · en vivo', 'Energy · live')),
      shot('asesor-mobile.webp', t('Asesor con Gemini: consultas sobre plantas y clima', 'Gemini advisor: questions about plants and climate'), t('Asesor · en vivo', 'Advisor · live')),
      shot('clima-historial-mobile.webp', t('Historial de cambios con botones de revertir', 'Change history with revert buttons'), t('Historial · en vivo', 'History · live')),
      shot('plantas-historial-mobile.webp', t('Historial de plantas: descartadas y cosechadas', 'Plant history: discarded and harvested'), t('Cosechas · en vivo', 'Harvests · live'))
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
        'Diseñé y armé mi propio NAS sobre hardware reutilizado, con Arch Linux: un pool bcachefs con un SSD de caché y tres discos que se apagan solos sin uso. En Docker corren Jellyfin, qBittorrent, JDownloader y Nginx Proxy Manager con HTTPS; accedo por Tailscale y comparto carpetas por NFS.',
        'I designed and built my own NAS on reused hardware, with Arch Linux: a bcachefs pool with an SSD cache and three disks that spin down by themselves when idle. Docker runs Jellyfin, qBittorrent, JDownloader and Nginx Proxy Manager with HTTPS; I reach it through Tailscale and share folders over NFS.'
      ),
      stack: tech('Arch Linux', 'bcachefs', 'Docker', 'Tailscale', 'NFS')
    },
    eyebrow: t('Hardware · Proyecto propio · 2026', 'Hardware · My own project · 2026'),
    title: t('Controlador de ventiladores', 'Fan controller'),
    highlight: t('ventiladores', 'controller'),
    lead: t(
      'Diseñé en KiCad y armé una placa para Arduino Nano que se enchufa directo al header USB de la mother. Regula los ventiladores de archnas por temperatura con PWM inaudible a 25 kHz y los lleva al 100% si falla el sensor o se traba uno.',
      "I designed in KiCad and built an Arduino Nano board that plugs straight into the motherboard's USB header. It drives archnas's fans by temperature with inaudible 25 kHz PWM, and runs them at 100% if the sensor fails or one stalls."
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
      'Diseñé y puse en producción el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho (CED), para más de cinco puestos de atención, con React, JavaScript y MySQL. El driver de la impresora de tickets solo funcionaba en un Ubuntu antiguo: lo encapsulé en Docker y lo conecté con un bridge en Java.',
      "I designed and deployed to production the queue system of the copy centre of the Law School Student Union (CED), for more than five service desks, with React, JavaScript and MySQL. The ticket printer's driver only worked on an old Ubuntu, so I encapsulated it in Docker and connected it through a Java bridge."
    ),
    stack: tech('React', 'JavaScript', 'MySQL', 'Docker', 'Ubuntu', 'Java'),
    // R41, R51: the panel's one link, to its project page.
    page: { href: 'turnero/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    photos: [site('turnero-ced.webp')],
    shots: [
      shot('turnero-monitor.webp', t('Monitor de la sala con el turno llamado, el puesto y los turnos previos', 'Waiting-room monitor with the called ticket, its desk and the previous tickets'), t('Monitor', 'Monitor')),
      shot('turnero-puesto.webp', t('Puesto de atención con la cola de turnos en espera', 'Service desk with the queue of waiting tickets'), t('Puesto · cola', 'Desk · queue')),
      shot('turnero-config.webp', t('Configuración de las colas que ofrece el totem', 'Settings for the queues the kiosk offers'), t('Configuración', 'Settings'))
    ]
  },
  {
    id: 'reibot',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2023'),
    title: t('reiBOT'),
    highlight: t('i'),
    lead: t(
      'Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) el bot de WhatsApp que administraba los grupos de estudiantes de la Facultad. Node.js con whatsapp-web.js y Puppeteer, API REST en Express y datos en MongoDB.',
      "I built for the Computer Science School Student Union (CEFI) the WhatsApp bot that ran the School's student groups. Node.js with whatsapp-web.js and Puppeteer, a REST API in Express and data in MongoDB."
    ),
    bullets: [t('moderación', 'moderation'), t('FAQ'), t('grupos por materia', 'groups per subject'), t('códigos de invitación', 'invite codes'), t('permisos', 'permissions')],
    stack: tech('Node.js', 'Express', 'MongoDB', 'Puppeteer'),
    // The bot's real group flow, from its source: `!g b` searches, the reply quotes the message,
    // and a successful `!g i` gets a 💜 reaction instead of text. The bot only spoke Spanish.
    // The subject and the 6-character code are examples; the real ones lived in its database.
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
    page: { href: 'reibot/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    shots: [shot('reibot-avatar.webp', t('Avatar de reiBOT', 'reiBOT avatar'))]
  },
  {
    id: 'cinema',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2022'),
    title: t('Cinema CEFI'),
    highlight: t('CEFI'),
    lead: t(
      'Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) la web que elegía la película de cada miércoles en la Sala CEFI. Cada alumno ingresaba con su cuenta de Google y tenía tres votos por semana, uno por película; las candidatas, con póster y tráiler, salían de un tablero de Trello. Mostraba los porcentajes en vivo y el podio de la semana.',
      "I built for the Computer Science School Student Union (CEFI) the site that picked the film shown every Wednesday in the CEFI room. Each student signed in with their Google account and had three votes a week, one per film; the candidates, with poster and trailer, came from a Trello board. It showed the percentages live and the week's podium."
    ),
    stack: tech('Python', 'Flask', 'SQLite', 'Google OAuth'),
    // The week's results, projected on the screen; the other pages sit below it to enlarge.
    app: shot('cine-resultados.webp', t('Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior', "The week's results: each film's share and the podium of this week and the last")),
    shots: [
      shot('cine-peliculas.webp', t('Películas en votación, con sus pósters', 'Films up for the vote, with their posters'), t('Películas', 'Films')),
      shot('cine-pelicula.webp', t('Una película: tráiler, sinopsis y botón para votarla', 'One film: trailer, synopsis and the button to vote for it'), t('Votar', 'Vote')),
      shot('cine-estadisticas.webp', t('Votos y participantes de la semana, del mes y en total', 'Votes and voters this week, this month and overall'), t('Estadísticas', 'Stats'))
    ],
    page: { href: 'cinema/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') }
  },
  {
    id: 'curso-inicial',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFI · 2022'),
    title: t('Curso Inicial 2022', 'Intro Course 2022'),
    highlight: t('2022'),
    lead: t(
      'Tras la pandemia, el curso de ingreso a la Facultad de Informática combinaba clases virtuales y presenciales, con días rotativos según la comisión. Desarrollé en Flask con FullCalendar la aplicación web que publicó los horarios de sus 16 comisiones, para el Centro de Estudiantes de la Facultad de Informática (CEFI).',
      'After the pandemic, the Computer Science School entrance course mixed online and in-person classes, with days rotating by group. I built in Flask with FullCalendar the web app that published the timetables of its 16 groups, for the Computer Science School Student Union (CEFI).'
    ),
    // Each bullet is "Head: detail"; phones show only the head (R24).
    bullets: [
      t('Un buscador por comisión: cada estudiante escribía la suya y veía solo su horario.', 'One search per group: each student typed theirs and saw only their timetable.'),
      t('Alternancia automática: la app calculaba qué semanas tocaban presenciales y cuáles virtuales.', 'Automatic rotation: the app worked out which weeks were in person and which online.'),
      t('Todo el ingreso en una página: 16 comisiones durante las 5 semanas del curso.', "The whole intake on one page: 16 groups across the course's 5 weeks.")
    ],
    stack: tech('Python', 'Flask', 'FullCalendar', 'JavaScript'),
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
    page: { href: 'curso-inicial/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') }
  },
  {
    id: 'leadership',
    chapter: 'unlp',
    // R29 (S12): the classes were recorded in 2023, the presidency is 2024.
    eyebrow: t('UNLP · CEFI · 2023–2024'),
    title: t('Centro de Estudiantes', 'Student Union'),
    lead: t(
      'Ganamos la elección con mi equipo y presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI). También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas.',
      "My team and I won the election, and in 2024 I presided over the Computer Science School Student Union (CEFI). I also taught open classes, recorded on the group's channel: over 3,500 views."
    ),
    tags: [t('Representación estudiantil', 'Student representation'), t('Gestión institucional', 'Institutional management'), t('Trabajo en equipo', 'Teamwork')],
    tagsLabel: t('Responsabilidades', 'Responsibilities'),
    photos: [site('centro-estudiantes.webp')],
    page: { href: 'centro-estudiantes/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') },
    // R29 (S14, S15): the open classes taught, oldest first; each title links to its playlist (R5), the frames are self-hosted (R8).
    lessons: [
      {
        title: t('Taller Fullstack con React', 'Fullstack workshop with React'),
        meta: t('5 clases · 10 h · 2023', '5 classes · 10 h · 2023'),
        link: 'https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym',
        shots: [
          shot('clase-git-ramas.webp', t('Ramas de git dibujadas en clase', 'Git branches drawn in class'), t('Git')),
          shot('clase-git-flujo.webp', t('Del archivo al repositorio: stage, commit y push', 'From file to repository: stage, commit and push'), t('Commits')),
          shot('clase-css-cajas.webp', t('HTML y CSS con el resultado al lado', 'HTML and CSS with the result beside it'), t('CSS')),
          shot('clase-websocket.webp', t('Upgrade de HTTP a WebSocket entre cliente y servidor', 'HTTP upgraded to WebSocket between client and server'), t('WebSocket')),
          shot('clase-socketio.webp', t('Servidor de chat con Express y socket.io, comentado línea por línea', 'Chat server with Express and socket.io, commented line by line'), t('socket.io'))
        ]
      },
      {
        title: t('Organización de Computadoras', 'Computer Organization'),
        meta: t('3 prácticas · ingreso 2023', '3 practice classes · 2023 intake'),
        link: 'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_',
        shots: [
          shot('clase-binario.webp', t('Binario a decimal: cada bit por su potencia de 2', 'Binary to decimal: each bit times its power of 2'), t('Binario', 'Binary')),
          shot('clase-compuertas.webp', t('Tablas de verdad de las compuertas lógicas', 'Truth tables of the logic gates'), t('Compuertas', 'Gates')),
          shot('clase-nand.webp', t('AND, OR y NOT hechas solo con NAND', 'AND, OR and NOT built only from NAND'), t('NAND')),
          shot('clase-memoria.webp', t('Memoria que necesita una terminal, en bits y bytes', 'Memory a terminal needs, in bits and bytes'), t('Memoria', 'Memory'))
        ]
      }
    ]
  },
  {
    id: 'fau',
    chapter: 'unlp',
    eyebrow: t('UNLP · CEFAU · 2022–2024'),
    title: t('Soporte técnico', 'Technical support'),
    // R32 (S32): no server software and no count of machines, here or in the CV.
    lead: t(
      'Estuve a cargo del soporte técnico de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): renové y mantuve sus puestos de trabajo, el servidor de archivos y los plotters, y dejé la red lista para atender a estudiantes y docentes.',
      'I was in charge of technical support for the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU): I renewed and maintained its workstations, file server and plotters, and left the network ready to serve students and teachers.'
    ),
    // R32 (S28): the work order beside the photo.
    checklist: {
      title: t('Trabajo realizado', 'Work done'),
      rows: [
        t('Migración de los discos a SATA', 'Drives migrated to SATA'),
        t('Reinstalación de los sistemas operativos en todos los equipos', 'Operating systems reinstalled on every machine'),
        t('Mantenimiento preventivo: pasta térmica y limpieza de gabinetes', 'Preventive maintenance: thermal paste and case cleaning'),
        t('Reorganización de las conexiones de red', 'Network connections reorganised'),
        t('Tendido Ethernet de los puestos de atención al público', 'Ethernet cabling for the public service stations')
      ]
    },
    tags: [t('Hardware'), t('Redes', 'Networking'), t('Cableado Ethernet', 'Ethernet cabling'), t('Mantenimiento preventivo', 'Preventive maintenance'), t('Atención al público', 'Customer service')],
    tagsLabel: t('Tareas y herramientas', 'Duties and tools'),
    // R32 (S31): the equipment in his care, each named and drawn with its own decorative icon.
    tiles: [
      { icon: 'workstation', name: t('Puestos de trabajo', 'Workstations') },
      { icon: 'bookshop', name: t('Puestos de librería', 'Bookshop stations') },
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
      'Restobar familiar en La Plata donde cubrí todas las áreas: atención al público, cocina y barra, la música del local y el soporte técnico de computadoras, equipos de audio y electricidad.',
      "A family restobar in La Plata where I covered every area: customer service, kitchen and bar, the venue's music and technical support for computers, audio equipment and electrics."
    ),
    tags: [t('Servicio', 'Service'), t('Cocina', 'Kitchen'), t('Barra', 'Bar'), t('Soporte técnico', 'Technical support'), t('Música', 'Music')],
    tagsLabel: t('Áreas de trabajo', 'Areas of work'),
    photos: [site('friends-dance.webp')],
    // Two prints of a show night in 2015 under the main photo: the venue's sign and Ramón at the sound desk.
    prints: [
      shot('friends-sound.webp', t('Ramón operando la consola de sonido del restobar', "Ramón running the restobar's sound desk"), t('Sonido en vivo', 'Live sound')),
      shot('friends-show.webp', t('Un cantante en el escenario de Friends, con Ramón en la consola al fondo', 'A singer on the Friends stage, with Ramón at the sound desk behind him'), t('Noche de show', 'Show night'))
    ]
  },
  {
    id: 'pizzas',
    chapter: 'food',
    eyebrow: t('Gastronomía · Negocio propio · 2018–2022', 'Food · My own business · 2018–2022'),
    title: t('Pyzza!'),
    lead: t(
      'Elaboré y vendí pizzas veganas en La Plata, con quesos vegetales de producción propia: Paparella de papa, mozzarella de girasol y queso de maní. Para fijar sus precios con datos reales, desarrollé Pyzza!, una aplicación propia que calcula el costo de cada receta.',
      'I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own production: potato Paparella, sunflower mozzarella and peanut cheese. To set their prices on real figures, I built Pyzza!, my own application that calculates the cost of every recipe.'
    ),
    // Each bullet is "Head: detail"; below 720px only the head shows (R24).
    bullets: [
      t('El costo real de cada pizza: suma sus ingredientes, sus preparaciones, la caja y el gas de sus minutos de horno.', 'The real cost of every pizza: it adds up its ingredients, its preparations, the box and the gas for its minutes in the oven.'),
      t('Recetas dentro de recetas: la Paparella o la prepizza tienen su propio costo por unidad y entran en cualquier pizza.', 'Recipes inside recipes: Paparella or the pizza base have their own cost per unit and go into any pizza.'),
      t('Lo que se tira también se paga: cada ingrediente lleva su merma, como la cebolla, que rinde 80 %.', 'What gets thrown away is paid for too: every ingredient carries its trim waste, like onion, which yields 80%.'),
      t('Un precio cambia y todo se recalcula: cargás la harina nueva y se actualizan las once pizzas, con cada precio fechado.', 'One price changes and everything follows: enter the new flour price and all eleven pizzas update, every price dated.'),
      t('Lista para vender: margen configurable, precio redondeado a $50 y una carta pública con foto y precio.', 'Ready to sell: an adjustable margin, prices rounded to $50 and a public menu with photo and price.')
    ],
    receipt: margaritaReceipt(),
    stack: tech('Python', 'Flask', 'MySQL'),
    // The Margarita costing capture: in a browser window at 960px or more, the strip's fourth thumbnail below.
    app: shot('pyzza-margarita.webp', t('Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio', 'Cost of the Margarita pizza: ingredients, preparations, baking and price'), t('Costeo', 'Costing')),
    shots: [
      shot('pyzza-recetas.webp', t('Recetas con foto, ingredientes y precio de venta', 'Recipes with photo, ingredients and sale price'), t('Recetas', 'Recipes')),
      shot('pyzza-preparaciones.webp', t('Preparaciones con su rendimiento y costo por unidad', 'Preparations with their yield and cost per unit'), t('Preparaciones', 'Preparations')),
      shot('pyzza-ingredientes.webp', t('Ingredientes con cantidad, rendimiento y precio', 'Ingredients with quantity, yield and price'), t('Ingredientes', 'Ingredients'))
    ],
    polaroids: [
      {
        src: site('pizza-paparella.webp'),
        alt: t('Pizza en su caja: mitad brócoli, morrón y aceitunas, mitad espinaca y tomates cherry', 'A pizza in its box: half broccoli, red pepper and olives, half spinach and cherry tomatoes'),
        caption: t('Brócoli y espinaca', 'Broccoli and spinach')
      },
      {
        src: site('pizza-primera-venta.webp'),
        alt: t('Pizza de tomate en rodajas con ajo y perejil, la de mi primera venta', 'A pizza of sliced tomato with garlic and parsley, the one of my first sale'),
        caption: t('Mi primera venta', 'My first sale')
      }
    ],
    page: { href: 'pyzza/', label: t('Ver el proyecto en detalle →', 'See the project in detail →') }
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
      { title: t('Datos', 'Data'), items: tech('Node.js', 'Express', 'Flask', 'MySQL', 'MongoDB', 'Firebase') },
      { title: t('Sistemas', 'Systems'), items: [...tech('Linux', 'Arch', 'Ubuntu', 'Docker', 'Nginx', 'Samba'), t('Redes', 'Networking'), t('Reparación de PC', 'PC repair')] },
      { title: t('Hardware'), items: [...tech('ESP32', 'Arduino', 'PlatformIO', 'KiCad', 'SPICE'), t('Electrónica básica', 'Basic electronics')] },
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
        meta: t('UNLP · en curso', 'UNLP · in progress'),
        title: t('Licenciatura en Informática', 'Computer Science degree'),
        detail: t('Facultad de Informática · 9 materias aprobadas.', 'Computer Science School · 9 courses passed.'),
        link: 'https://www.info.unlp.edu.ar/',
        linkLabel: t('Sitio oficial de la Facultad de Informática de la UNLP', 'Official site of the UNLP Computer Science School'),
        // The wide lockup does not fit the narrow phone plate; phones get the square seal.
        logo: { ...shot('logo-informatica-ancho.webp', t('Logo de la Facultad de Informática de la UNLP', 'UNLP Computer Science School logo')), narrow: site('logo-facultad-informatica.webp') }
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

// Every technology the page names, once: project stacks, programming languages and skill groups.
export function technologies() {
  const conocimientos = panel('conocimientos');
  return [...new Set([
    ...PANELS.flatMap((item) => [...(item.nas?.stack ?? []), ...(item.stack ?? [])]).map((name) => name.es),
    ...conocimientos.languages.map((language) => language.name),
    ...conocimientos.groups.flatMap((group) => group.items).map((name) => name.es)
  ])];
}

// The printed CV words a few technologies differently from the web on purpose.
export const PRINT_ALIASES = { 'Diseño con IA': 'Diseño asistido por IA', 'Reparación de PC': 'Armado/Reparación PC', 'Prompt engineering': 'Prompt Eng.' };

// R5 (S2, S59): every external URL the page links to, in page order. A project links to its repository once
// `link` is set on its panel (public repositories only), a live site to itself; a course taught links to its playlist.
export function externalLinks() {
  const links = (item) => [item.link, item.live?.href, ...(item.lessons ?? []).map((course) => course.link)].filter(Boolean);
  return [...PANELS.flatMap(links), ...panel('formacion').courses.map((course) => course.link).filter(Boolean), PROFILE.github];
}

// Every { es, en } pair of a piece of copy, wherever it is nested.
export function textPairs(node) {
  if (!node || typeof node !== 'object') return [];
  if ('es' in node) return [node];
  return Object.values(node).flatMap((child) => textPairs(child));
}
