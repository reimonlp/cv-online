// The language a built page arrives in (R60): the build prerenders every page in each language, the default
// one in place and the others in templates, and an inline script swaps in the stored language before the first
// frame. Scripts off keep the default language, readable but static: the language toggle stays hidden.
import { DEFAULT_LANGUAGE, LANGUAGES, STORAGE_KEYS, arrivalLanguage, resolveLanguage } from '../core/rules.mjs';

const TOGGLE = '[data-role="language-toggle"]';

// The page's head and body in one language, as rendered, with the toggle hidden until a script runs.
export function prerendered(document, language) {
  for (const toggle of document.querySelectorAll(TOGGLE)) toggle.hidden = true;
  return {
    language,
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    app: document.querySelector('#app').innerHTML
  };
}

// Places the other languages' renders after #app, as inert templates that carry their tab title and description,
// and returns the inline script that picks the arriving one. Core's arrival rule is written into the script as it
// is, so the first frame and the module never disagree on the language.
export function addArrivals(document, others) {
  let anchor = document.querySelector('#app');
  for (const other of others) {
    const template = document.createElement('template');
    Object.assign(template.dataset, { arrival: other.language, title: other.title, description: other.description });
    template.innerHTML = other.app;
    anchor.after(template);
    anchor = template;
  }
  return arrivalScript();
}

export function arrivalScript() {
  return `(() => {
  const LANGUAGES = ${JSON.stringify(LANGUAGES)};
  const DEFAULT_LANGUAGE = ${JSON.stringify(DEFAULT_LANGUAGE)};
  const resolveLanguage = ${resolveLanguage};
  const arrivalLanguage = (${arrivalLanguage});
  const language = arrivalLanguage(() => localStorage.getItem(${JSON.stringify(STORAGE_KEYS.language)}));
  const app = document.getElementById('app');
  const template = document.querySelector('template[data-arrival="' + language + '"]');
  if (template) {
    document.documentElement.lang = language;
    document.title = template.dataset.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', template.dataset.description);
    app.replaceChildren(template.content);
  }
  for (const other of document.querySelectorAll('template[data-arrival]')) other.remove();
  for (const toggle of app.querySelectorAll(${JSON.stringify(TOGGLE)})) toggle.hidden = false;
})();`;
}
