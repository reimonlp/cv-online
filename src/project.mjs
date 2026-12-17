// Entry point of a project page (R48): it renders the page of the project its address names in the
// language the portfolio stored, so switching on one switches on the other (R2), and plays its case.
import { STORAGE_KEYS as STORAGE } from './core/rules.mjs';
import { projectPage } from './core/pages.mjs';
import { CASE_FRAME, renderProjectPage } from './ui/project.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';

const read = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* private mode: the choice lasts for this visit */ }
};

// The shell at <id>/index.html names its project in data-project.
const page = projectPage(document.documentElement.dataset.project);
const state = { language: read(STORAGE.language) };
const caseView = watchCase(createCasePlayer(document, { scope: CASE_FRAME }));

renderProjectPage(document, state, page);
caseView.watch(document.querySelector(CASE_FRAME));

document.addEventListener('project:change', ({ detail }) => {
  write(STORAGE.language, detail.language);
  caseView.watch(document.querySelector(CASE_FRAME));
});
