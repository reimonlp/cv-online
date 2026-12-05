export const PROFILE = {
  name: 'Ramón Ligorria',
  email: 'contacto@reimon.dev',
  github: 'https://github.com/reimonlp'
};

export const PROFILE_HIGHLIGHTS = [
  { key: 'highlight.1', url: null },
  { key: 'highlight.2', url: null },
  { key: 'highlight.3', url: 'https://github.com/neurohogar' }
];

export const FEATURED_PROJECTS = [
  {
    id: 'germinator',
    titleKey: 'project.germinator.title',
    metaKey: 'project.germinator.meta',
    dateKey: 'project.germinator.date',
    bullets: ['project.germinator.bullet1', 'project.germinator.bullet2'],
    stack: ['C++', 'ESP32-C3', 'PlatformIO', 'Arch Linux ARM', 'Gemini AI', 'Python', 'JavaScript'],
    url: null,
    screenshots: [
      { src: 'assets/shots/germinator-mobile-ambiente.webp', captionKey: 'shot.germinator.mobileAmbiente', device: 'mobile' },
      { src: 'assets/shots/germinator-mobile-cultivos.webp', captionKey: 'shot.germinator.mobileCultivos', device: 'mobile' },
      { src: 'assets/shots/germinator-desktop.webp', captionKey: 'shot.germinator.desktop', device: 'desktop' }
    ]
  },
  {
    id: 'tareas',
    titleKey: 'project.tareas.title',
    metaKey: 'project.tareas.meta',
    dateKey: 'project.tareas.date',
    bullets: ['project.tareas.bullet1', 'project.tareas.bullet2'],
    stack: ['SvelteKit', 'TypeScript', 'Firebase', 'PWA', 'BDD / Gherkin', 'Playwright', 'Mutation Testing'],
    url: 'https://github.com/neurohogar/tareas-hogar',
    screenshots: [
      { src: 'assets/shots/tareas-mobile-pendientes.webp', captionKey: 'shot.tareas.mobilePendientes', device: 'mobile' },
      { src: 'assets/shots/tareas-mobile-editar.webp', captionKey: 'shot.tareas.mobileEditar', device: 'mobile' }
    ]
  },
  {
    id: 'turnero',
    titleKey: 'project.turnero.title',
    metaKey: 'project.turnero.meta',
    dateKey: 'project.turnero.date',
    bullets: ['project.turnero.bullet1', 'project.turnero.bullet2'],
    stack: ['React', 'JavaScript', 'MySQL', 'Docker', 'Java', 'Ubuntu'],
    url: null,
    photos: ['assets/projects/turnero-ced.jpg']
  }
];

export const EXPERIENCE_ITEMS = [
  {
    id: 'repair',
    titleKey: 'experience.repair.title',
    subKey: 'experience.repair.sub',
    dateKey: 'experience.repair.date',
    bullets: ['experience.repair.bullet1', 'experience.repair.bullet2'],
    stack: ['Linux', 'Samba', 'Redes LAN', 'Plotters', 'Soporte HW/SW'],
    photos: ['assets/experience/fau-photocopy.jpg']
  },
  {
    id: 'cook',
    titleKey: 'experience.cook.title',
    subKey: 'experience.cook.sub',
    dateKey: 'experience.cook.date',
    bullets: ['experience.cook.bullet1', 'experience.cook.bullet2'],
    stack: [],
    photos: [
      'assets/experience/friends-dance.jpg',
      'assets/experience/friends-salon.jpg'
    ]
  }
];

export const SKILL_GROUPS = [
  {
    id: 'languages',
    labelKey: 'skills.group.languages',
    items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'HTML / CSS']
  },
  {
    id: 'web',
    labelKey: 'skills.group.web',
    items: ['React', 'SvelteKit', 'Astro', 'PWA', 'Offline-first', 'FullCalendar']
  },
  {
    id: 'backend',
    labelKey: 'skills.group.backend',
    items: ['Node.js', 'Express', 'Flask', 'MySQL', 'MongoDB', 'Firebase']
  },
  {
    id: 'systems',
    labelKey: 'skills.group.systems',
    items: ['Linux', 'Arch Linux', 'Ubuntu', 'Docker', 'Nginx', 'Samba', 'Redes', 'Armado/Reparación PC']
  },
  {
    id: 'hardware',
    labelKey: 'skills.group.hardware',
    items: ['ESP32', 'Arduino', 'PlatformIO', 'KiCad', 'SPICE', 'Electrónica básica']
  },
  {
    id: 'quality',
    labelKey: 'skills.group.quality',
    items: ['BDD / Gherkin', 'TDD', 'Mutation Testing', 'Playwright', 'AI-Assisted Design', 'Prompt Eng. (Claude, Gemini)']
  }
];

export const OTHER_PROJECTS = [
  {
    id: 'bdd',
    titleKey: 'other.bdd.title',
    dateKey: 'other.bdd.date',
    descKey: 'other.bdd.desc',
    stack: ['TypeScript', 'BDD / Gherkin', 'Mutation Testing'],
    workflow: {
      titleKey: 'other.bdd.flow.title',
      whyLabelKey: 'other.bdd.flow.why',
      steps: [
        {
          titleKey: 'other.bdd.flow.analyze.title',
          descriptionKey: 'other.bdd.flow.analyze.description',
          whyKey: 'other.bdd.flow.analyze.why'
        },
        {
          titleKey: 'other.bdd.flow.specify.title',
          descriptionKey: 'other.bdd.flow.specify.description',
          whyKey: 'other.bdd.flow.specify.why'
        },
        {
          titleKey: 'other.bdd.flow.implement.title',
          descriptionKey: 'other.bdd.flow.implement.description',
          whyKey: 'other.bdd.flow.implement.why'
        },
        {
          titleKey: 'other.bdd.flow.gate.title',
          descriptionKey: 'other.bdd.flow.gate.description',
          whyKey: 'other.bdd.flow.gate.why'
        }
      ],
      decisionKey: 'other.bdd.flow.decision',
      decisionHintKey: 'other.bdd.flow.decisionHint',
      passTitleKey: 'other.bdd.flow.pass.title',
      passDescriptionKey: 'other.bdd.flow.pass.description',
      failTitleKey: 'other.bdd.flow.fail.title',
      failDescriptionKey: 'other.bdd.flow.fail.description',
      mutationKey: 'other.bdd.flow.mutation'
    },
    url: null
  },
  {
    id: 'nas',
    titleKey: 'other.nas.title',
    dateKey: 'other.nas.date',
    descKey: 'other.nas.desc',
    stack: ['KiCad', 'SPICE', 'NE555', 'PWM'],
    url: null,
    screenshot: { src: 'assets/shots/nas-desktop.webp', captionKey: 'shot.nas.render', device: 'desktop' }
  },
  {
    id: 'mtyd',
    titleKey: 'other.mtyd.title',
    dateKey: 'other.mtyd.date',
    descKey: 'other.mtyd.desc',
    stack: ['Astro', 'JWT', 'Git CMS', 'Docker', 'Nginx'],
    url: 'https://github.com/reimonlp/mate-tinta-disparate'
  },
  {
    id: 'curso',
    titleKey: 'other.curso.title',
    dateKey: 'other.curso.date',
    descKey: 'other.curso.desc',
    stack: ['Python', 'Flask', 'FullCalendar'],
    url: null
  },
  {
    id: 'reibot',
    titleKey: 'other.reibot.title',
    dateKey: 'other.reibot.date',
    subKey: 'other.reibot.sub',
    descKey: 'other.reibot.desc',
    stack: ['Node.js', 'Express', 'MongoDB', 'Puppeteer'],
    url: null
  }
];

export const QUICK_NAV_IDS = ['profile', 'featuredProjects', 'experience', 'skills', 'otherProjects', 'education'];

const workflowKeys = ({ steps, ...workflow }) => [
  ...Object.values(workflow),
  ...steps.flatMap((step) => Object.values(step))
];

export const SECTIONS = [
  { id: 'header', collapsible: false, keys: ['role', 'subtitle', 'city'] },
  { id: 'profile', collapsible: false, keys: ['profile', ...PROFILE_HIGHLIGHTS.map((item) => item.key)] },
  {
    id: 'featuredProjects',
    collapsible: false,
    keys: FEATURED_PROJECTS.flatMap((p) => [
      p.titleKey, p.metaKey, p.dateKey, ...p.bullets,
      ...(p.screenshots ?? []).map((shot) => shot.captionKey)
    ])
  },
  {
    id: 'experience',
    collapsible: false,
    keys: EXPERIENCE_ITEMS.flatMap((e) => [e.titleKey, e.subKey, e.dateKey, ...e.bullets])
  },
  {
    id: 'skills',
    collapsible: false,
    keys: SKILL_GROUPS.map((g) => g.labelKey)
  },
  {
    id: 'otherProjects',
    collapsible: false,
    keys: OTHER_PROJECTS.flatMap((p) => [
      ...(p.subKey ? [p.titleKey, p.dateKey, p.subKey, p.descKey] : [p.titleKey, p.dateKey, p.descKey]),
      ...(p.screenshot ? [p.screenshot.captionKey] : []),
      ...(p.workflow ? workflowKeys(p.workflow) : [])
    ])
  },
  { id: 'leadership', collapsible: false, keys: ['leadership.title', 'leadership.date', 'leadership.desc'] },
  { id: 'education', collapsible: false, keys: ['education.title', 'education.date', 'education.desc'] },
  { id: 'complementaryTraining', collapsible: false, keys: ['training.english', 'training.chef', 'training.massage'] },
  { id: 'languages', collapsible: false, keys: ['languages.es', 'languages.en', 'languages.fr'] }
];

export const SECTION_ORDER = SECTIONS.map((section) => section.id);
