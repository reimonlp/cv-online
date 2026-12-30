// Entry point of the project page served at `pyzza/` (R48): only this page's data is loaded.
import { page } from '../core/page-pyzza.mjs';
import { openProjectPage } from '../project.mjs';
import { enableBill, enablePrices } from '../ui/prices.mjs';

openProjectPage(page);
const start = () => { enableBill(document); enablePrices(document, page.prices, document.documentElement.lang); };
start();
document.addEventListener('project:change', start);
