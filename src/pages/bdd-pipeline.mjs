// Entry point of the project page served at `bdd-pipeline/` (R48): only this page's data is loaded.
import { page } from '../core/page-bdd-pipeline.mjs';
import { openProjectPage } from '../project.mjs';

openProjectPage(page);
