import { STORAGE_KEYS as STORAGE } from './core/rules.mjs';
import { openPanelFromAddress, renderPage, setActivePanel, updateProgress } from './ui/render.mjs';
import { enableViewer } from './ui/viewer.mjs';
import { createCasePlayer } from './ui/case.mjs';

const read = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* private mode: the choice lasts for this visit */ }
};

// One theme, dark (R20): a theme stored by an earlier visit is not read.
const state = { language: read(STORAGE.language), panel: 0 };

// Shows the panel that crosses the middle of the screen in the address.
const observer = new IntersectionObserver((entries) => {
  const panels = [...document.querySelectorAll('main > section')];
  for (const entry of entries) {
    if (entry.isIntersecting) setActivePanel(document, state, panels.indexOf(entry.target));
  }
}, { rootMargin: '-50% 0px -50% 0px' });

// The bdd-pipeline case plays while its panel is on screen; with reduced motion it stays finished.
const player = createCasePlayer(document);
const still = matchMedia('(prefers-reduced-motion: reduce)');
let caseInView = false;
const playCase = () => (caseInView && !still.matches ? player.play() : player.reset());
// About a third of the panel on screen (R22): the share itself, since any overlap counts as intersecting.
const CASE_SHARE = 0.35;
const caseObserver = new IntersectionObserver(([entry]) => {
  caseInView = entry.intersectionRatio >= CASE_SHARE;
  playCase();
}, { threshold: CASE_SHARE });
still.addEventListener('change', playCase);
// Paper shows the finished case (§5); the screen picks up again after printing.
addEventListener('beforeprint', () => player.reset());
addEventListener('afterprint', playCase);

function track() {
  observer.disconnect();
  document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
  caseObserver.disconnect();
  const pipeline = document.getElementById('bdd-pipeline');
  if (pipeline) caseObserver.observe(pipeline);
}

let pending = false;
addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; updateProgress(document); });
}, { passive: true });

renderPage(document, state);
enableViewer(document);
// Before tracking, so the first report (the hero) does not clear a shared panel address.
openPanelFromAddress(document, state);
track();
updateProgress(document);

document.addEventListener('portfolio:change', ({ detail }) => {
  write(STORAGE.language, detail.language);
  track();
  updateProgress(document);
});
