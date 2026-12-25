import { openPanelFromAddress, renderPage, setActivePanel, startPage, updateProgress } from './ui/render.mjs';
import { enableViewer } from './ui/viewer.mjs';
import { createCasePlayer, watchCase } from './ui/case.mjs';
import { storeLanguage } from './ui/storage.mjs';
import { enableFlow } from './ui/flow.mjs';

// One theme, dark (R20): a theme stored by an earlier visit is not read.
// The address says the language (R60): each one is a file of its own, which arrives with its `lang`.
const state = { language: document.documentElement.lang, panel: 0 };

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
