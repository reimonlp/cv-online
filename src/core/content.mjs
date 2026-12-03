export const PROFILE = {
  name: 'Ramón Ligorria',
  email: 'contact@reimon.dev',
  github: 'https://github.com/reimonlp'
};

export const SECTIONS = [
  { id: 'header', collapsible: false, keys: ['role', 'city'] },
  { id: 'profile', collapsible: false, keys: ['profile'] },
  { id: 'experience', collapsible: true, keys: ['experience.repair.title', 'experience.repair.sub', 'experience.repair.bullet1', 'experience.repair.bullet2', 'experience.cook.title', 'experience.cook.sub', 'experience.cook.period', 'experience.cook.bullet1', 'experience.cook.bullet2'] },
  { id: 'featuredProjects', collapsible: true, keys: ['project.turnero.title', 'project.turnero.meta', 'project.turnero.bullet1', 'project.turnero.bullet2', 'project.germinator.title', 'project.germinator.meta', 'project.germinator.bullet1', 'project.germinator.bullet2', 'project.tareas.title', 'project.tareas.meta', 'project.tareas.bullet1', 'project.tareas.bullet2'] },
  { id: 'leadership', collapsible: true, keys: ['leadership.title', 'leadership.meta'] },
  { id: 'education', collapsible: true, keys: ['education.title', 'education.meta'] },
  { id: 'complementaryTraining', collapsible: true, keys: ['training.massage', 'training.chef', 'training.english'] },
  { id: 'otherProjects', collapsible: true, keys: ['other.bdd', 'other.nas', 'other.curso', 'other.mtyd'] },
  { id: 'skills', collapsible: true, keys: ['skills'] },
  { id: 'languages', collapsible: true, keys: ['languages'] }
];

export const SECTION_ORDER = SECTIONS.map((section) => section.id);
