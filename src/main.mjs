import { renderPortfolio, toggleLanguage, toggleTheme } from './ui/render.mjs';

const storedLang = typeof localStorage === 'undefined' ? null : localStorage.getItem('cv-language');
const storedTheme = typeof localStorage === 'undefined' ? null : localStorage.getItem('cv-theme');
const state = {
  language: storedLang === 'en' ? 'en' : 'es',
  theme: storedTheme === 'light' ? 'light' : 'dark',
  printing: false
};

renderPortfolio(document, state);

document.addEventListener('click', (event) => {
  if (event.target.closest?.('[data-role="language-toggle"]')) {
    if (typeof localStorage !== 'undefined') localStorage.setItem('cv-language', state.language);
  }
  if (event.target.closest?.('[data-role="theme-toggle"]')) {
    if (typeof localStorage !== 'undefined') localStorage.setItem('cv-theme', state.theme);
  }
});

export { toggleLanguage, toggleTheme };
