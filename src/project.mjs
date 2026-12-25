// What every project page (R48) does once its module loads: it keeps the page in the language of its
// address, remembers the one the reader switches to (R2), and plays its case when it has one. Each page has an entry point of its
// own in src/pages/, which hands over its data: a page never loads the text of the others.
import { CASE_FRAME, startProjectPage } from './ui/project.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';
import { storeLanguage } from './ui/storage.mjs';

export function openProjectPage(page) {
  const state = { language: document.documentElement.lang };
  startProjectPage(document, state, page);
  const caseView = document.querySelector(CASE_FRAME) && watchCase(createCasePlayer(document, { scope: CASE_FRAME }));
  const watch = () => caseView?.watch(document.querySelector(CASE_FRAME));
  watch();

  document.addEventListener('project:change', ({ detail }) => {
    storeLanguage(detail.language);
    watch();
  });
}
