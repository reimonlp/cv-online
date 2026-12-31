// Entry point of the project page served at `turnero/` (R48): only this page's data is loaded.
import { page } from '../core/page-turnero.mjs';
import { openProjectPage } from '../project.mjs';
import { enableRoom } from '../ui/room.mjs';

openProjectPage(page);
const start = () => enableRoom(document, page, document.documentElement.lang);
start();
document.addEventListener('project:change', start);
