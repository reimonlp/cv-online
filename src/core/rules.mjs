import { PROFILE, SECTION_ORDER } from './content.mjs';

export const CONTACT = {
  email: PROFILE.email,
  github: PROFILE.github,
  phone: null
};

export const PUBLIC_LINKS = [
  'https://github.com/neurohogar',
  'https://github.com/neurohogar/tareas-hogar',
  'https://github.com/reimonlp/mate-tinta-disparate'
];

export const FORBIDDEN_TEXT = [
  'indoor.reimon.dev',
  'licenciado',
  'github.com/reimonlp/reibot'
];

export const PRINT = {
  size: 'A4',
  orientation: 'portrait',
  expandSections: true,
  hideControls: true,
  background: 'light',
  color: 'black'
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

export const THEMES = ['dark', 'light'];
export const DEFAULT_THEME = 'dark';

export const THEME = {
  background: 'dark',
  accent: ['green', 'cyan'],
  monospaceForTechnicalData: true
};

export const LAYOUT = {
  fixedHeader: false,
  columns: 1,
  accordion: false,
  alwaysVisible: [...SECTION_ORDER]
};

export function isAllowedExternalLink(url) {
  return url === CONTACT.github || PUBLIC_LINKS.includes(url);
}

export function startsCollapsed(sectionId) {
  return !LAYOUT.alwaysVisible.includes(sectionId);
}

// Matches any phone number by shape, so that no real number is ever written in the source.
const PHONE_NUMBER = /\btel:|\+54[\d\s.-]{8,}\d|\b\d{2,4}[ .-]?\d{3,4}-\d{4}\b|\b\d{3} \d{3} \d{4}\b/i;

export function hasPhoneNumber(text) {
  return PHONE_NUMBER.test(text);
}

export function hasForbiddenText(text) {
  return hasPhoneNumber(text) || FORBIDDEN_TEXT.some((term) => text.includes(term));
}

export function sectionOrder() {
  return [...SECTION_ORDER];
}
