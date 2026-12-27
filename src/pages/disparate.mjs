// Entry point of the project page served at `disparate/` (R48): only this page's data is loaded.
import { page } from '../core/page-disparate.mjs';
import { openProjectPage } from '../project.mjs';
import { enableDraft } from '../ui/draft.mjs';

openProjectPage(page);
const startDraft = () => enableDraft(document, page.moments.production.answer[document.documentElement.lang]);
startDraft();
document.addEventListener('project:change', startDraft);
