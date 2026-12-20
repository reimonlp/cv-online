// Entry point of a project page (R48): it renders the page of the project its address names in the
// language the portfolio stored, so switching on one switches on the other (R2), and plays its case when it has one.
import { projectPage } from './core/pages.mjs';
import { CASE_FRAME, renderProjectPage } from './ui/project.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';
import { storeLanguage, storedLanguage } from './ui/storage.mjs';
import { arrivalLanguage } from './core/rules.mjs';

// The shell at <id>/index.html names its project in data-project.
const page = projectPage(document.documentElement.dataset.project);
const state = { language: arrivalLanguage(storedLanguage) };

renderProjectPage(document, state, page);
const caseView = document.querySelector(CASE_FRAME) && watchCase(createCasePlayer(document, { scope: CASE_FRAME }));
caseView?.watch(document.querySelector(CASE_FRAME));

document.addEventListener('project:change', ({ detail }) => {
  storeLanguage(detail.language);
  caseView?.watch(document.querySelector(CASE_FRAME));
});

// A page kept in the back/forward cache takes the language stored since before it is shown again (R60).
addEventListener('pageshow', (event) => {
  if (!event.persisted || arrivalLanguage(storedLanguage) === state.language) return;
  state.language = arrivalLanguage(storedLanguage);
  renderProjectPage(document, state, page);
  caseView?.watch(document.querySelector(CASE_FRAME));
});
