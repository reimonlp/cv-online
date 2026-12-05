import { PROFILE, externalLinks } from './panels.mjs';

export const LANGUAGES = ['es', 'en'];
export const DEFAULT_LANGUAGE = 'es';
export const THEMES = ['dark', 'light'];
export const DEFAULT_THEME = 'dark';
// Where the browser remembers the visitor's choices between visits.
export const STORAGE_KEYS = { language: 'cv-language', theme: 'cv-theme' };

export const CONTACT = {
  email: PROFILE.email,
  phone: null
};

export const PUBLIC_LINKS = externalLinks();

export const FORBIDDEN_TEXT = [
  'indoor.reimon.dev',
  'licenciado',
  'github.com/reimonlp/reibot'
];

export const PRINT = {
  size: 'A4',
  orientation: 'portrait',
  allPanels: true,
  hideControls: true,
  background: 'light'
};

export const BUILD = {
  outputDir: 'dist',
  cname: 'reimon.dev',
  backend: false,
  runtimeFetch: false,
  thirdPartyScripts: false,
  analytics: false,
  externalFonts: false
};

export const DELIVERY = {
  cvPdf: 'cv.pdf',
  cvHtml: 'cv.html'
};

export const resolveLanguage = (value) => (LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE);
export const resolveTheme = (value) => (THEMES.includes(value) ? value : DEFAULT_THEME);

export function isAllowedExternalLink(url) {
  return PUBLIC_LINKS.includes(url);
}

// Matches any phone number by shape, so that no real number is ever written in the source.
const PHONE_NUMBER = /\btel:|\+54[\d\s.-]{8,}\d|\b\d{2,4}[ .-]?\d{3,4}-\d{4}\b|\b\d{3} \d{3} \d{4}\b/i;

export function hasPhoneNumber(text) {
  return PHONE_NUMBER.test(text);
}

export function hasForbiddenText(text) {
  return hasPhoneNumber(text) || FORBIDDEN_TEXT.some((term) => text.includes(term));
}
