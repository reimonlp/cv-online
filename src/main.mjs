import { renderPortfolio, toggleLanguage } from './ui/render.mjs';

const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem('cv-language');
const state = { language: stored === 'en' ? 'en' : 'es', expanded: new Set(), printing: false };

renderPortfolio(document, state);

document.addEventListener('click', (event) => {
  const toggle = event.target.closest?.('[data-role="language-toggle"]');
  if (toggle) {
    toggleLanguage(document, state);
    if (typeof localStorage !== 'undefined') localStorage.setItem('cv-language', state.language);
  }
});
