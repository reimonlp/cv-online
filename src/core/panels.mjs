// Copy of the one-pager, panel by panel. Each text keeps both languages side by side.
// `stack` lists technologies (the printed CV must name each one); `tags` lists features or duties.
const t = (es, en = es) => ({ es, en });
const site = (file) => `assets/site/${file}`;
const shot = (file, alt, caption) => ({ src: site(file), alt, caption });
const tech = (...names) => names.map((name) => t(name));

export const PROFILE = {
  name: 'Ramón Ligorria',
  email: 'contacto@reimon.dev'
};

export const UI = {
  // Page title and description; index.html repeats the Spanish pair for crawlers and link previews.
  title: t('Ramón Ligorria — Asesor Informático', 'Ramón Ligorria — IT Consultant'),
  description: t(
    'Asesor informático en La Plata: desarrollo web, sistemas Linux e IoT. Proyectos, experiencia y CV descargable.',
    'IT consultant in La Plata, Argentina: web development, Linux systems and IoT. Projects, experience and a downloadable CV.'
  ),
  skip: t('Saltar al contenido', 'Skip to content'),
  controls: t('Idioma y tema', 'Language and theme'),
  // Written in the language the button switches to, so the target reader understands it.
  language: { label: t('Switch language to English', 'Cambiar el idioma a español'), lang: t('en', 'es') },
  theme: {
    dark: t('Cambiar a tema claro', 'Switch to light theme'),
    light: t('Cambiar a tema oscuro', 'Switch to dark theme')
  },
  stack: t('Tecnologías', 'Technologies'),
  features: t('Funciones', 'Features'),
  languages: t('Lenguajes de programación', 'Programming languages'),
  carousel: t('Capturas reales de la app móvil', 'Real captures of the mobile app')
};

export const PANELS = [
  {
    id: 'hero',
    title: t(PROFILE.name),
    role: t('Asesor Informático', 'IT Consultant'),
    subtitle: t('Desarrollo Web, Sistemas Linux & IoT', 'Web Development, Linux Systems & IoT'),
    download: t('Descargar CV', 'Download CV'),
    // Decorative collage, in the order the layout places it.
    collage: ['germinator-collage.webp', 'curso-grilla-desktop.webp', 'nas-board.webp', 'reibot-avatar.webp', 'th-pending.webp', 'turnero-ced.webp'].map(site)
  },
  {
    id: 'turnero',
    eyebrow: t('Proyecto · UNLP · 2023', 'Project · UNLP · 2023'),
    title: t('Turnero del CED', 'CED queue system'),
    place: t('Fotocopiadora · Facultad de Derecho', 'Copy centre · Law School'),
    lead: t(
      'Diseñé un sistema de turnos para más de cinco puestos con React, JavaScript y MySQL; mantuve la impresora térmica con Docker sobre Ubuntu y un bridge Java.',
      'I designed a queue system for more than five stations with React, JavaScript and MySQL, and maintained the thermal printer with Docker on Ubuntu and a Java bridge.'
    ),
    stack: tech('React', 'JavaScript', 'MySQL', 'Docker', 'Ubuntu', 'Java'),
    note: t('Diseño e implementación en producción · La Plata', 'Designed and deployed to production · La Plata'),
    photos: [site('turnero-ced.webp')]
  },
  {
    id: 'neurohogar',
    eyebrow: t('Neurohogar · Open source'),
    title: t('Tareas Hogar'),
    lead: t(
      'Una lista de tareas calmada para cerebros que olvidan, se congelan o se saturan. Sin culpa.',
      'A calm to-do list for brains that forget, freeze or get overwhelmed. No guilt.'
    ),
    bullets: [
      t('Lo que importa ahora, primero: sin contadores, alertas rojas ni rachas que se rompen.', 'What matters now comes first: no counters, red alerts or streaks to break.'),
      t('Lo recurrente no se pierde: «¿cuándo limpié el baño?» tiene respuesta y vuelve sola.', 'Recurring chores are not lost: “when did I clean the bathroom?” has an answer and comes back by itself.'),
      t('Empezar cuesta menos que leer el título: cada tarea muestra su primer paso concreto.', 'Starting costs less than reading the title: every task shows its first concrete step.'),
      t('Hacer menos también cuenta: la versión mínima también se marca como hecha.', 'Doing less counts too: the minimum version can be marked as done.'),
      t('Sin culpa: lo atrasado se lee con fecha, no como reto.', 'No guilt: overdue items read as a date, not a scolding.')
    ],
    tags: [
      t('Recurrentes', 'Recurring'), t('Franjas horarias', 'Time slots'), t('Primer paso', 'First step'),
      t('Versión mínima', 'Minimum version'), t('Posponer / pausar', 'Snooze / pause'), t('Historial + deshacer', 'History + undo'),
      t('Offline-first'), t('Instalable', 'Installable'), t('Tipografía legible', 'Readable type')
    ],
    note: t(
      'Diseño basado en evidencia (TDAH, autismo, altas capacidades). 2026 · AGPL-3.0',
      'Evidence-based design (ADHD, autism, giftedness). 2026 · AGPL-3.0'
    ),
    link: 'https://github.com/neurohogar/tareas-hogar',
    shots: [
      shot('th-pending.webp', t('Lista de pendientes con fecha sin culpa, primer paso y versión mínima', 'Pending list with guilt-free dates, first step and minimum version'), t('Pendientes · sin culpa', 'Pending · no guilt')),
      shot('th-panel.webp', t('Panel de tarea con primer paso, otros pasos y versión mínima', 'Task panel with first step, further steps and minimum version'), t('Panel · pasos y mínima', 'Panel · steps and minimum')),
      shot('th-history.webp', t('Historial agrupado por día con una mínima marcada', 'History grouped by day with one minimum marked'), t('Historial · agrupado por día', 'History · grouped by day'))
    ]
  },
  {
    id: 'bdd-pipeline',
    eyebrow: t('Herramienta propia · 2026', 'Own tool · 2026'),
    title: t('bdd-pipeline'),
    highlight: t('pipeline'),
    lead: t(
      'Diseñé y construí una CLI en TypeScript que convierte requisitos en cambios verificables mediante BDD, gates deterministas y mutation testing; integrada en Tareas Hogar.',
      'I designed and built a TypeScript CLI that turns requirements into verifiable changes through BDD, deterministic gates and mutation testing; integrated into Tareas Hogar.'
    ),
    stack: tech('TypeScript', 'BDD / Gherkin', 'Mutation Testing'),
    commands: ['bdd-pipeline gate <rol>', 'bdd-pipeline acceptance-mutate'],
    steps: [
      { title: t('Analizar', 'Analyse'), detail: t('Objetivo y límites claros.', 'Clear goal and limits.') },
      { title: t('Especificar', 'Specify'), detail: t('Reglas hechas escenarios Gherkin.', 'Rules written as Gherkin scenarios.') },
      { title: t('Implementar', 'Implement'), detail: t('Cada rol en sus superficies.', 'Each role in its own surfaces.') },
      { title: t('Probar', 'Test'), detail: t('El gate del rol ejecuta los tests.', "The role's gate runs the tests.") }
    ],
    gate: {
      question: t('¿Pasa el gate?', 'Gate passed?'),
      yes: t('Sí', 'Yes'),
      yesDetail: t('handoff al siguiente rol', 'handoff to the next role'),
      no: t('No'),
      noDetail: t('corregir y volver a probar', 'fix and test again')
    }
  },
  {
    id: 'proyectos',
    eyebrow: t('Proyectos · IoT', 'Projects · IoT'),
    title: t('Germinator'),
    lead: t('Germinación en macetas húmedas cubiertas con film plástico.', 'Germination in damp pots covered with plastic wrap.'),
    bullets: [
      t('Firmware C++ en ESP32-C3 (PlatformIO) para sensado y conmutación de relés.', 'C++ firmware on ESP32-C3 (PlatformIO) for sensing and relay switching.'),
      t('Moto E5 con Arch Linux ARM como gateway: visión computacional, timelapse y asesor Gemini.', 'Moto E5 running Arch Linux ARM as gateway: computer vision, timelapse and a Gemini advisor.'),
      t('Monitoreo en vivo de temperatura, humedad y VPD, históricos y control térmico y de iluminación.', 'Live temperature, humidity and VPD monitoring, history, and climate and lighting control.'),
      t('Suite de tests en Python y JavaScript cubriendo el ciclo completo.', 'Python and JavaScript test suite covering the whole cycle.')
    ],
    stack: tech('C++', 'ESP32-C3', 'PlatformIO', 'Arch Linux ARM', 'Gemini', 'Python', 'JavaScript'),
    note: t('2026 · Proyecto propio · arquitectura distribuida Edge + IoT.', '2026 · Own project · distributed Edge + IoT architecture.'),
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
    eyebrow: t('Hardware · 2026'),
    title: t('Controlador de ventiladores', 'Fan controller'),
    highlight: t('ventiladores', 'controller'),
    lead: t(
      'Diseño KiCad y simulación SPICE de un PWM ultrasónico con NE555 y failsafe por NTC para un NAS; verificado con BDD, TDD y mutation testing.',
      'KiCad design and SPICE simulation of an ultrasonic NE555 PWM with an NTC failsafe for a NAS; verified with BDD, TDD and mutation testing.'
    ),
    stack: tech('KiCad', 'SPICE', 'NE555', 'PWM'),
    shots: [shot('nas-desktop.webp', t('Render 3D del controlador', '3D render of the controller'))]
  },
  {
    id: 'reibot',
    eyebrow: t('Franja Morada Informática · 2023'),
    title: t('reiBOT'),
    highlight: t('i'),
    lead: t(
      'Bot de WhatsApp en Node.js con whatsapp-web.js y Puppeteer; API REST con Express y persistencia en MongoDB.',
      'WhatsApp bot in Node.js with whatsapp-web.js and Puppeteer; REST API with Express and MongoDB persistence.'
    ),
    bullets: [t('moderación', 'moderation'), t('FAQ'), t('grupos por materia', 'groups per subject'), t('códigos de invitación', 'invite codes'), t('permisos', 'permissions')],
    stack: tech('Node.js', 'Express', 'MongoDB', 'Puppeteer'),
    shots: [shot('reibot-avatar.webp', t('Avatar de reiBOT', 'reiBOT avatar'))]
  },
  {
    id: 'curso-inicial',
    eyebrow: t('Proyecto · UNLP · 2022', 'Project · UNLP · 2022'),
    title: t('Curso Inicial 2022', 'Intro Course 2022'),
    highlight: t('2022'),
    lead: t(
      'Al volver a la normalidad después de la pandemia, algunas clases eran virtuales y otras presenciales, y los días iban rotando según la comisión. Hice esta aplicación web en Flask con FullCalendar para publicar los horarios de las 16 comisiones del curso de ingreso a la Facultad de Informática.',
      'As things returned to normal after the pandemic, some classes were online and others in person, with days rotating by group. I built this Flask web app with FullCalendar to publish the timetables of the 16 groups in the Computer Science School entrance course.'
    ),
    rotation: [t('presencial', 'in person'), t('virtual', 'online')],
    stack: tech('Python', 'Flask', 'FullCalendar', 'JavaScript'),
    shots: [
      shot('curso-grilla-desktop.webp', t('Grilla de horarios de una comisión', 'Timetable grid for one group')),
      shot('curso-sello.webp', t('Ingreso 2022', '2022 intake'))
    ]
  },
  {
    id: 'leadership',
    eyebrow: t('Liderazgo · Facultad de Informática · UNLP', 'Leadership · Computer Science School · UNLP'),
    title: t('Centro de Estudiantes', 'Student Union'),
    place: t('Presidencia · 2024', 'President · 2024'),
    lead: t(
      'El equipo con el que ganamos la elección y asumí la representación estudiantil en la Facultad de Informática.',
      'The team we won the election with, when I took on student representation at the Computer Science School.'
    ),
    tags: [t('Representación estudiantil', 'Student representation'), t('Gestión institucional', 'Institutional management'), t('Trabajo en equipo', 'Teamwork')],
    tagsLabel: t('Responsabilidades', 'Responsibilities'),
    note: t('Facultad de Informática · Universidad Nacional de La Plata', 'Computer Science School · National University of La Plata'),
    photos: [site('centro-estudiantes.webp')]
  },
  {
    id: 'fau',
    eyebrow: t('Experiencia · UNLP · 2022–2024', 'Experience · UNLP · 2022–2024'),
    title: t('Soporte técnico', 'Technical support'),
    place: t('Fotocopiadora · Facultad de Arquitectura y Urbanismo', 'Copy centre · School of Architecture and Urbanism'),
    lead: t(
      'Soporte a puestos de trabajo y servidor Samba, operación de plotters y atención a estudiantes y docentes.',
      'Workstation and Samba server support, plotter operation, and service to students and teachers.'
    ),
    tags: [t('Samba'), t('Plotters'), t('Puestos de trabajo', 'Workstations'), t('Atención', 'Customer service')],
    tagsLabel: t('Tareas y herramientas', 'Duties and tools'),
    note: t('La Plata · Universidad Nacional de La Plata', 'La Plata · National University of La Plata'),
    photos: [site('fau-photocopy.webp')]
  },
  {
    id: 'friends',
    eyebrow: t('Experiencia · La Plata · 2014–2016', 'Experience · La Plata · 2014–2016'),
    title: t('Restobar Friends'),
    place: t('Cocina · barra · atención · soporte · música', 'Kitchen · bar · service · support · music'),
    lead: t(
      'Un rol multifunción: atención al público, cocina y barra, soporte técnico y música, además de otras tareas según la necesidad del local.',
      'A multi-purpose role: customer service, kitchen and bar, technical support and music, plus whatever else the venue needed.'
    ),
    tags: [t('Servicio', 'Service'), t('Cocina', 'Kitchen'), t('Barra', 'Bar'), t('Soporte técnico', 'Technical support'), t('Música', 'Music')],
    tagsLabel: t('Áreas de trabajo', 'Areas of work'),
    note: t('Restobar Friends · La Plata'),
    photos: [site('friends-dance.webp'), site('friends-salon.webp')]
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
      { title: t('Sistemas', 'Systems'), items: [...tech('Linux', 'Arch', 'Ubuntu', 'Docker', 'Nginx', 'Samba'), t('Redes', 'Networking')] },
      { title: t('Hardware'), items: [...tech('ESP32', 'Arduino', 'PlatformIO', 'KiCad', 'SPICE'), t('Electrónica', 'Electronics')] },
      { title: t('Calidad e IA', 'Quality and AI'), items: tech('BDD / Gherkin', 'TDD', 'Mutation testing', 'Playwright', 'AI-assisted design', 'Prompt engineering') }
    ],
    spoken: [
      { name: t('Español', 'Spanish'), level: t('nativo', 'native') },
      { name: t('Inglés', 'English'), level: t('avanzado', 'advanced') },
      { name: t('Francés', 'French'), level: t('básico', 'basic') }
    ]
  },
  {
    id: 'formacion',
    eyebrow: t('Formación', 'Education'),
    title: t('Aprendizajes que me trajeron hasta acá', 'The learning that brought me here'),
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
        logo: shot('iga-logo.webp', t('Logo oficial de IGA La Plata', 'Official IGA La Plata logo'))
      },
      {
        meta: t('Aguas Grandes · 2018'),
        title: t('Masajista profesional', 'Professional massage therapist'),
        detail: t('Masaje terapéutico y relajante.', 'Therapeutic and relaxing massage.'),
        link: 'https://www.instagram.com/p/Bzq4gmoFFeX/',
        linkLabel: t('Publicación original de Aguas Grandes', 'Original Aguas Grandes post'),
        logo: shot('aguas-grandes.webp', t('Logo de Aguas Grandes, Espacio de Aprendizaje Terapéutico', 'Aguas Grandes therapeutic learning space logo'))
      }
    ]
  },
  {
    id: 'contacto',
    eyebrow: t('Contacto', 'Contact'),
    title: t('Hablemos', "Let's talk"),
    lead: t(
      'Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución.',
      'Around 25 years in the world of PCs. I bring hardware, software and AI together, from the client to the solution.'
    ),
    email: PROFILE.email,
    location: t('La Plata, Buenos Aires, Argentina')
  }
];

export const panel = (id) => PANELS.find((item) => item.id === id);

// Every { es, en } pair in the page copy, wherever it is nested.
export function panelStrings() {
  return collect([UI, PANELS]);
}

// Every technology the page names, once: project stacks, programming languages and skill groups.
export function technologies() {
  const conocimientos = panel('conocimientos');
  return [...new Set([
    ...PANELS.flatMap((item) => item.stack ?? []).map((name) => name.es),
    ...conocimientos.languages.map((language) => language.name),
    ...conocimientos.groups.flatMap((group) => group.items).map((name) => name.es)
  ])];
}

// The printed CV words a few technologies differently from the web on purpose.
export const PRINT_ALIASES = { 'AI-assisted design': 'Diseño asistido por IA', 'Prompt engineering': 'Prompt Eng.' };

// Every external URL the page links to.
export function externalLinks() {
  return [panel('neurohogar').link, ...panel('formacion').courses.map((course) => course.link).filter(Boolean)];
}

function collect(node) {
  if (!node || typeof node !== 'object') return [];
  if ('es' in node) return [node];
  return Object.values(node).flatMap((child) => collect(child));
}
