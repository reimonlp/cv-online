// The four pages with no sections, by name: Mate, Tinta y Disparate has moments and a colophon (R64), and Tareas Hogar (R50),
// Pyzza! (R55) and Curso Inicial (R53) the parts of their own data. Any other page has to have them; what these four hold is checked
// by tests of their own.
const WITHOUT_SECTIONS = ['disparate', 'tareas-hogar', 'pyzza', 'curso-inicial'];
export const hasSections = (page) => !WITHOUT_SECTIONS.includes(page.id);
export const sectionsOf = (page) => (hasSections(page) ? page.sections : []);
