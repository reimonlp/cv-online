// What every project page (R48) does once its module loads: it shows the page in the language the portfolio stored, so
// switching on one switches on the other (R2), and plays its case when it has one. Each page has an entry point of its
// own in src/pages/, which hands over its data: a page never loads the text of the others.
import { CASE_FRAME, renderProjectPage, startProjectPage } from './ui/project.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';
import { storeLanguage, storedLanguage } from './ui/storage.mjs';
import { arrivalLanguage } from './core/rules.mjs';

export function openProjectPage(page) {
  const state = { language: arrivalLanguage(storedLanguage) };
  startProjectPage(document, state, page);
  const caseView = document.querySelector(CASE_FRAME) && watchCase(createCasePlayer(document, { scope: CASE_FRAME }));
  const watch = () => caseView?.watch(document.querySelector(CASE_FRAME));
  watch();

  document.addEventListener('project:change', ({ detail }) => {
    storeLanguage(detail.language);
    watch();
  });

  // A page kept in the back/forward cache takes the language stored since before it is shown again (R60).
  addEventListener('pageshow', (event) => {
    if (!event.persisted || arrivalLanguage(storedLanguage) === state.language) return;
    state.language = arrivalLanguage(storedLanguage);
    renderProjectPage(document, state, page);
    watch();
  });
}
