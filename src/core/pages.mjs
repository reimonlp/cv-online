// Copy of the project pages (R48 to R57, R64), one entry per project, each text in both languages side by side.
// Another project can get a page: it needs its data here, in both languages, and a layout of its own in the UI.
// Addresses are relative to the page, which lives one level below the portfolio.
// Each page is a module of its own, so the browser never loads the eleven: this list is for the build, the checks and the tests.
import { page as bddPipeline } from './page-bdd-pipeline.mjs';
import { page as germinator } from './page-germinator.mjs';
import { page as tareasHogar } from './page-tareas-hogar.mjs';
import { page as turnero } from './page-turnero.mjs';
import { page as reibot } from './page-reibot.mjs';
import { page as cursoInicial } from './page-curso-inicial.mjs';
import { page as cinema } from './page-cinema.mjs';
import { page as pyzza } from './page-pyzza.mjs';
import { page as centro } from './page-centro-estudiantes.mjs';
import { page as menu } from './page-menu.mjs';
import { page as disparate } from './page-disparate.mjs';
import { textPairs } from './panels.mjs';

export { codeParts, groupedNumber, sectionCall, sectionName } from './page-parts.mjs';
export { shoppingNeed } from './page-menu.mjs';

// R48 (S2, S16): the projects with a page of their own; each is served at `<id>/`.
export const PAGES = [bddPipeline, germinator, tareasHogar, turnero, reibot, cursoInicial, cinema, pyzza, centro, menu, disparate];

// R48 (S16): the page of a project by its address; undefined when it has none.
export const projectPage = (id) => PAGES.find((page) => page.id === id);

// R48 (S16): every { es, en } pair of a project page, wherever it is nested.
export const pageStrings = (page) => textPairs(page);
