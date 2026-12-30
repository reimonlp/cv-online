// Entry point of the project page served at `tareas-hogar/` (R48): only this page's data is loaded.
import { page } from '../core/page-tareas-hogar.mjs';
import { openProjectPage } from '../project.mjs';
import { enableChore } from '../ui/chore.mjs';

openProjectPage(page);
const startChore = () => enableChore(document, page.chore, document.documentElement.lang);
startChore();
document.addEventListener('project:change', startChore);
