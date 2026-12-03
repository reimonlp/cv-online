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
  '221 303-9396',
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

export function hasForbiddenText(text) {
  return FORBIDDEN_TEXT.some((term) => text.includes(term));
}

export function sectionOrder() {
  return [...SECTION_ORDER];
}
