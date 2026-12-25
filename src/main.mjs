import { openPanelFromAddress, renderPage, setActivePanel, startPage, updateProgress } from './ui/render.mjs';
import { enableViewer } from './ui/viewer.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';
import { storeLanguage, storedLanguage } from './ui/storage.mjs';
import { enableFlow } from './ui/flow.mjs';
import { arrivalLanguage } from './core/rules.mjs';

// One theme, dark (R20): a theme stored by an earlier visit is not read.
const state = { language: arrivalLanguage(storedLanguage), panel: 0 };

// Shows the panel that crosses the middle of the screen in the address.
const observer = new IntersectionObserver((entries) => {
  const panels = [...document.querySelectorAll('main > section')];
  for (const entry of entries) {
    if (entry.isIntersecting) setActivePanel(document, state, panels.indexOf(entry.target));
  }
}, { rootMargin: '-50% 0px -50% 0px' });

// The bdd-pipeline case plays while its panel is on screen; with reduced motion it stays finished.
const caseView = watchCase(createCasePlayer(document));

function track() {
  observer.disconnect();
  document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
  caseView.watch(document.getElementById('bdd-pipeline'));
}

let pending = false;
addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; updateProgress(document); });
}, { passive: true });

startPage(document, state);
enableFlow(document.defaultView);
enableViewer(document);
// Before tracking, so the first report (the hero) does not clear a shared panel address.
openPanelFromAddress(document, state);
track();
updateProgress(document);

document.addEventListener('portfolio:change', ({ detail }) => {
  storeLanguage(detail.language);
  track();
  updateProgress(document);
});

// Back from a page where the language was switched, a portfolio kept in the back/forward cache takes the
// stored language before it is shown again (R60): the switch on one page is the switch on all (R2).
addEventListener('pageshow', (event) => {
  if (!event.persisted || arrivalLanguage(storedLanguage) === state.language) return;
  state.language = arrivalLanguage(storedLanguage);
  renderPage(document, state);
  track();
  updateProgress(document);
});
