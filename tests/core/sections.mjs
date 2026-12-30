// The two pages with no sections, by name: Mate, Tinta y Disparate has moments and a colophon (R64), and Tareas Hogar the
// parts of its own data (R50). Any other page has to have them; what these two hold is checked by tests of their own.
const WITHOUT_SECTIONS = ['disparate', 'tareas-hogar'];
export const hasSections = (page) => !WITHOUT_SECTIONS.includes(page.id);
export const sectionsOf = (page) => (hasSections(page) ? page.sections : []);
