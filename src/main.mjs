import { STORAGE_KEYS as STORAGE } from './core/rules.mjs';
import { openPanelFromAddress, renderPage, setActivePanel } from './ui/render.mjs';

const read = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* private mode: the choice lasts for this visit */ }
};

const state = { language: read(STORAGE.language), theme: read(STORAGE.theme), panel: 0 };

// Lights the progress dot of the panel that crosses the middle of the screen and shows it in the address.
const observer = new IntersectionObserver((entries) => {
  const panels = [...document.querySelectorAll('main > section')];
  for (const entry of entries) {
    if (entry.isIntersecting) setActivePanel(document, state, panels.indexOf(entry.target));
  }
}, { rootMargin: '-50% 0px -50% 0px' });

function track() {
  observer.disconnect();
  document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
}

renderPage(document, state);
// Before tracking, so the first report (the hero) does not clear a shared panel address.
openPanelFromAddress(document, state);
track();

document.addEventListener('portfolio:change', ({ detail }) => {
  write(STORAGE.language, detail.language);
  write(STORAGE.theme, detail.theme);
  track();
});
