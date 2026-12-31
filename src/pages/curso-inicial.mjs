// Entry point of the project page served at `curso-inicial/` (R48): only this page's data is loaded.
import { page } from '../core/page-curso-inicial.mjs';
import { openProjectPage } from '../project.mjs';
import { enableMonth } from '../ui/month.mjs';

openProjectPage(page);
const start = () => enableMonth(document, page, document.documentElement.lang);
start();
document.addEventListener('project:change', start);
