// R64: Mate, Tinta y Disparate is the one page with no sections: it has moments and a colophon.
export const hasSections = (page) => page.id !== 'disparate';
export const sectionsOf = (page) => (hasSections(page) ? page.sections : []);
