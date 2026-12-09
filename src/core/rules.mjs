import { PROFILE, externalLinks } from './panels.mjs';

export const LANGUAGES = ['es', 'en'];
export const DEFAULT_LANGUAGE = 'es';
export const THEMES = ['dark', 'light'];
export const DEFAULT_THEME = 'dark';
// Where the browser remembers the visitor's choices between visits.
export const STORAGE_KEYS = { language: 'cv-language', theme: 'cv-theme' };

// Screens where every panel must fit one screen (R14): portrait phones, a tablet and common desktops.
export const FIT_SIZES = ['360x640', '390x844', '768x1024', '1024x768', '1280x720', '1366x768', '1440x900', '1920x1080'];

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

// Large images in assets/site/ with narrower copies saved next to them as `<name>-<width>.webp`
// by `npm run images`. `sizes` is how wide each layout shows the image (phones first), so the
// browser downloads only the copy the screen needs.
const PANEL_PHOTO = '(max-width: 719px) 100vw, 75vw';
export const IMAGES = {
  'portrait.webp': { width: 1000, variants: [600], sizes: '(max-width: 959px) 260px, 520px' },
  'centro-estudiantes.webp': { width: 1200, variants: [800], sizes: PANEL_PHOTO },
  'fau-photocopy.webp': { width: 1280, variants: [800], sizes: PANEL_PHOTO },
  'friends-dance.webp': { width: 1400, variants: [800], sizes: PANEL_PHOTO },
  ...Object.fromEntries([['turnero-monitor', 2880], ['turnero-puesto', 2560], ['turnero-config', 2560]].map(([name, width]) =>
    [`${name}.webp`, { width, variants: [640], sizes: '(max-width: 959px) 30vw, 170px' }])),
  'th-pending.webp': { width: 1170, variants: [480], sizes: '(max-width: 959px) 130px, 220px' },
  'th-panel.webp': { width: 1170, variants: [480], sizes: '(max-width: 959px) 130px, 220px' },
  'th-history.webp': { width: 1170, variants: [480], sizes: '(max-width: 959px) 130px, 220px' },
  ...Object.fromEntries(['clima', 'plantas', 'energia', 'asesor', 'clima-historial', 'plantas-historial'].map((view) =>
    [`${view}-mobile.webp`, { width: 1170, variants: [480], sizes: '(max-width: 719px) 28vw, 150px' }])),
  'pyzza-receta.webp': { width: 2560, variants: [1000], sizes: '(max-width: 959px) 80vw, 560px' },
  ...Object.fromEntries(['recetas', 'preparaciones', 'ingredientes'].map((name) =>
    [`pyzza-${name}.webp`, { width: 2560, variants: [640], sizes: '(max-width: 959px) 30vw, 170px' }])),
  'cine-resultados.webp': { width: 2880, variants: [1000], sizes: '(max-width: 959px) 90vw, 600px' },
  ...Object.fromEntries(['peliculas', 'pelicula', 'estadisticas'].map((name) =>
    [`cine-${name}.webp`, { width: 2880, variants: [640], sizes: '(max-width: 959px) 30vw, 170px' }])),
  'pizza-paparella.webp': { width: 560, variants: [280], sizes: '(max-width: 719px) 130px, 270px' },
  'pizza-primera-venta.webp': { width: 560, variants: [280], sizes: '(max-width: 719px) 130px, 270px' },
  'nas-desktop.webp': { width: 3808, variants: [1000, 1904], sizes: '(max-width: 719px) 130vw, 70vw' },
  'curso-grilla-desktop.webp': { width: 1400, variants: [1000], sizes: '(max-width: 719px) 140vw, 60vw' },
  'avatar.webp': { width: 900, variants: [450], sizes: '(max-width: 719px) 150px, (max-width: 959px) 260px, 460px' }
};

export const resolveLanguage = (value) => (LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE);
export const resolveTheme = (value) => (THEMES.includes(value) ? value : DEFAULT_THEME);

// The other value of a two-value choice, so the page never spells the pair out itself.
const other = (list, value) => list[(list.indexOf(value) + 1) % list.length];
export const nextLanguage = (value) => other(LANGUAGES, resolveLanguage(value));
export const nextTheme = (value) => other(THEMES, resolveTheme(value));

// Matches any phone number by shape, so that no real number is ever written in the source.
const PHONE_NUMBER = /\btel:|\+54[\d\s.-]{8,}\d|\b\d{2,4}[ .-]?\d{3,4}-\d{4}\b|\b\d{3} \d{3} \d{4}\b/i;

export function hasPhoneNumber(text) {
  return PHONE_NUMBER.test(text);
}

export function hasForbiddenText(text) {
  return hasPhoneNumber(text) || FORBIDDEN_TEXT.some((term) => text.includes(term));
}
