// The five pages with no sections, by name: Mate, Tinta y Disparate has moments and a colophon (R64), and Tareas Hogar (R50),
// Pyzza! (R55), Curso Inicial (R53) and Turnero (R51) the parts of their own data. Any other page has to have them; what these five hold is checked
// by tests of their own.
const WITHOUT_SECTIONS = ['disparate', 'tareas-hogar', 'pyzza', 'curso-inicial', 'turnero'];
export const hasSections = (page) => !WITHOUT_SECTIONS.includes(page.id);
export const sectionsOf = (page) => (hasSections(page) ? page.sections : []);
