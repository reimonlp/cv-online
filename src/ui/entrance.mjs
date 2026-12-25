// What answers at an address that names no language (R18): `/`, and `/menu/` and the like, where the pages were served
// before each language had its own. It sends to the language the reader picked before (R2), or to Spanish, keeping the
// hash. The CDN redirects before this page is asked for (docs/cloudflare.md); this is what stands in for it, so these
// addresses never fail: with scripts off a refresh sends to Spanish, and it carries the share card, because the robots
// that draw a link in a chat run no script.
import { pagePath } from '../core/addresses.mjs';
import { DEFAULT_LANGUAGE, LANGUAGES, STORAGE_KEYS, arrivalLanguage, resolveLanguage } from '../core/rules.mjs';

const NAMES = { es: 'Español', en: 'English' };

export function entrancePage(id = '') {
  const site = id ? '../' : '';
  const address = (language) => site + pagePath(language, id);
  // Core's rule is written into the script as it is.
  return `<!DOCTYPE html>
<html lang="${DEFAULT_LANGUAGE}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title></title>
  <meta name="description" content="">
  <script>(() => {
  const LANGUAGES = ${JSON.stringify(LANGUAGES)};
  const DEFAULT_LANGUAGE = ${JSON.stringify(DEFAULT_LANGUAGE)};
  const resolveLanguage = ${resolveLanguage};
  const arrivalLanguage = (${arrivalLanguage});
  const addresses = ${JSON.stringify(Object.fromEntries(LANGUAGES.map((language) => [language, address(language)])))};
  const language = arrivalLanguage(() => (${/(?:^|; )NAME=([^;]*)/.toString().replace('NAME', STORAGE_KEYS.language)}.exec(document.cookie) ?? [])[1]);
  // Replaced, so Back does not return here and be sent on again.
  location.replace(addresses[language] + location.search + location.hash);
})();</script>
  <noscript><meta http-equiv="refresh" content="0; url=${address(DEFAULT_LANGUAGE)}"></noscript>
  <link rel="icon" href="${site}assets/icon.svg" type="image/svg+xml">
  <style>body { background: #0d0f12; color: #cbd5e1; font: 17px/1.6 system-ui, sans-serif; } a { color: #e8ff59; }</style>
</head>
<body>
  <noscript><p>${LANGUAGES.map((language) => `<a href="${address(language)}" lang="${language}" hreflang="${language}">${NAMES[language]}</a>`).join(' · ')}</p></noscript>
</body>
</html>
`;
}
