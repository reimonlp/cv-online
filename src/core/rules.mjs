import { PROFILE, externalLinks } from './panels.mjs';

export const LANGUAGES = ['es', 'en'];
export const DEFAULT_LANGUAGE = 'es';
// R2, R20 (S8, S21): the cookie that remembers the language between visits; the site has one theme, dark, so no theme is stored.
export const STORAGE_KEYS = { language: 'cv-language' };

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

// R9, R63: the printable CV of each language: the PDF its pages download, and the page and the stylesheet it is printed from.
export const DELIVERY = {
  cvPdf: { es: 'cv.pdf', en: 'cv-en.pdf' },
  cvHtml: { es: 'cv.html', en: 'cv-en.html' },
  cvStyle: 'cv.css',
  // What the download is saved as: whose CV it is, in letters every file system takes.
  cvName: `${PROFILE.name.normalize('NFD').replace(/\p{M}/gu, '').replaceAll(' ', '-')}-CV.pdf`
};
export const CV_FILES = [...Object.values(DELIVERY.cvPdf), ...Object.values(DELIVERY.cvHtml), DELIVERY.cvStyle];

// Large images in assets/site/ with narrower copies saved next to them as `<name>-<width>.webp`
// by `npm run images`. `width` and `height` are the largest file's pixels; `sizes` is how wide
// each layout shows the image (phones first), so the browser downloads only the copy the screen needs.
// An image already as small as it is shown has no copies: its `variants` are empty. One drawn inside an SVG asks for no size.
const PANEL_PHOTO = '(max-width: 719px) 100vw, 75vw';
const SHOT_STRIP = '(max-width: 959px) 30vw, 170px';
const PHONE = { width: 1170, height: 2532, variants: [480] };
const CLASS_FRAME = '(max-width: 719px) 18vw, 90px';
const named = (names, entry) => Object.fromEntries(names.map((name) => [`${name}.webp`, entry]));

export const IMAGES = {
  'centro-estudiantes.webp': { width: 1200, height: 849, variants: [800], sizes: PANEL_PHOTO },
  'fau-photocopy.webp': { width: 1280, height: 720, variants: [800], sizes: PANEL_PHOTO },
  'friends-dance.webp': { width: 1400, height: 1050, variants: [800], sizes: PANEL_PHOTO },
  // The kiosk seen from the front: the photo, enlarged from a 720px original, with its tilt and its perspective straightened.
  // Phones draw it wider than the 333px promised here: so three pixels per point ask for 999px and take the 1000px copy, with no visible loss (R51).
  'turnero-kiosk.webp': { width: 1560, height: 1350, variants: [1000], sizes: '(max-width: 719px) 333px, (max-width: 959px) 108vw, 83vw' },
  // The queues' settings, framed in the page's window: across the page, and in the wider of two columns from 960px (R51).
  'turnero-config.webp': { width: 2560, height: 1440, variants: [640], sizes: '(max-width: 959px) calc(100vw - 42px), (max-width: 1319px) calc((100vw - 120px) * .614 - 2px), 735px' },
  ...named(['th-pending', 'th-panel', 'th-history'], { ...PHONE, sizes: '(max-width: 959px) 130px, 220px' }),
  // R57: the Menú phone captures, and the desktop calendar framed in the page's month section
  ...named(['menu-recetas', 'menu-receta', 'menu-dia'], { width: 780, height: 1560, variants: [480], sizes: '(max-width: 959px) 130px, 220px' }),
  // Menú's month spans its page's column, less the open day's room from 960px, inside the window's 1px borders.
  'menu-mes.webp': { width: 2000, height: 1840, variants: [1000], sizes: '(max-width: 719px) calc(100vw - 42px), (max-width: 959px) calc(100vw - 82px), (max-width: 1119px) calc(100vw - 202px), 918px' },
  ...named(['clima', 'plantas', 'energia', 'asesor', 'clima-historial', 'plantas-historial'].map((view) => `${view}-mobile`),
    { ...PHONE, sizes: '(max-width: 719px) 28vw, 150px' }),
  'pyzza-margarita.webp': { width: 2276, height: 1150, variants: [1000, 1600], sizes: '(max-width: 959px) 30vw, 640px' },
  'pyzza-ingredientes-lista.webp': { width: 1118, height: 1214, variants: [560], sizes: '(max-width: 959px) 90vw, 420px' },
  // R55: the pizza of Pyzza!'s page, the photos its portions are cut from, drawn in an SVG, and those of its menu
  'pyzza-pizza.webp': { width: 696, height: 696, variants: [], sizes: '(max-width: 719px) 122vw, (max-width: 959px) 104vw, 60vw' },
  ...named(['paparella', 'tomate', 'prepizza', 'salsa'].map((portion) => `pyzza-porcion-${portion}`), { width: 480, height: 480, variants: [] }),
  'pyzza-porcion-albahaca.webp': { width: 420, height: 420, variants: [] },
  ...named(['margarita', 'fugazza', 'ratatouille', 'espinaca', 'napolitana', 'choclo', 'funghi', 'tomate-ajo', 'morrones', 'escabeche', 'brocoli'].map((pizza) => `pyzza-carta-${pizza}`),
    { width: 144, height: 144, variants: [], sizes: '72px' }),
  'cine-resultados.webp': { width: 2880, height: 1800, variants: [1000, 1800], sizes: '(max-width: 959px) 90vw, 600px' },
  ...named(['cine-peliculas', 'cine-pelicula', 'cine-estadisticas'], { width: 2880, height: 1800, variants: [640, 1200], sizes: SHOT_STRIP }),
  // The 2022 screening flyers (frames of the Student Union's reels) and the card that sent students to the vote
  ...named(['cine-flyer-broly', 'cine-flyer-moonfall'], { width: 720, height: 1280, variants: [360], sizes: '(max-width: 959px) 30vw, 200px' }),
  'cine-flyer-animatrix.webp': { width: 480, height: 854, variants: [360], sizes: '(max-width: 959px) 30vw, 200px' },
  'cine-placa.webp': { width: 1080, height: 1080, variants: [540], sizes: '300px' },
  'fan-usb-header.webp': { width: 2400, height: 1200, variants: [1000, 1600], sizes: '(max-width: 719px) 100vw, 45vw' },
  // R37 (S79): the 2x capture of the original Curso Inicial app, shown whole at the panel width.
  'curso-original.webp': { width: 1968, height: 1770, variants: [1000], sizes: '(max-width: 959px) 100vw, 55vw' },
  // R29 (S15): the nine class frames of the Student Union, cropped to their content.
  'clase-git-ramas.webp': { width: 1500, height: 540, variants: [640], sizes: CLASS_FRAME },
  'clase-git-flujo.webp': { width: 1500, height: 600, variants: [640], sizes: CLASS_FRAME },
  'clase-css-cajas.webp': { width: 1600, height: 758, variants: [640], sizes: CLASS_FRAME },
  'clase-websocket.webp': { width: 1500, height: 670, variants: [640], sizes: CLASS_FRAME },
  'clase-socketio.webp': { width: 1600, height: 876, variants: [640], sizes: CLASS_FRAME },
  'clase-binario.webp': { width: 1270, height: 600, variants: [640], sizes: CLASS_FRAME },
  'clase-compuertas.webp': { width: 1280, height: 590, variants: [640], sizes: CLASS_FRAME },
  'clase-nand.webp': { width: 1280, height: 600, variants: [640], sizes: CLASS_FRAME },
  'clase-memoria.webp': { width: 1270, height: 600, variants: [640], sizes: CLASS_FRAME },
  // R49 (S28): the 3D render of Germinator's cabinet, above its list on phones and beside it from 960px.
  'germinator-gabinete.webp': { width: 1200, height: 1354, variants: [600], sizes: '(max-width: 959px) 92vw, 520px' },
  // R64: what hangs on the lines of Mate, Tinta y Disparate's page, and the workshop's logo.
  'mtd-panfleto.webp': { width: 898, height: 1268, variants: [480], sizes: '(max-width: 719px) 40vw, 260px' },
  ...named(['animarnos', 'entender', 'correccion', 'lecturas'].map((card) => `mtd-placa-${card}`), { width: 900, height: 900, variants: [480], sizes: '(max-width: 719px) 60vw, 280px' }),
  'mtd-dibujo.webp': { width: 700, height: 1100, variants: [400], sizes: '(max-width: 719px) 60vw, 270px' },
  'mtd-fanzine.webp': { width: 780, height: 675, variants: [480], sizes: '(max-width: 719px) 70vw, 330px' },
  'mtd-logo.webp': { width: 720, height: 720, variants: [360], sizes: '(max-width: 959px) 200px, 340px' },
  'avatar.webp': { width: 900, height: 982, variants: [450], sizes: '(max-width: 959px) 320px, 590px' }
};

// The IMAGES entry of an image, from its path; null when it is not listed.
// R17 (S3): the pixel size of an image's largest file, from its path, so the viewer can show the
// thumbnail at that size before the file arrives; null for an image not listed in IMAGES.
export function imageEntry(src) {
  if (typeof src !== 'string') return null;
  const name = src.split(/[?#]/)[0].split('/').pop();
  return Object.hasOwn(IMAGES, name) ? IMAGES[name] : null;
}

export function fullSize(src) {
  const entry = imageEntry(src);
  return entry ? { width: entry.width, height: entry.height } : null;
}

export const resolveLanguage = (value) => (LANGUAGES.includes(value) ? value : DEFAULT_LANGUAGE);

// R2: the language an address that names none sends to: the stored one when it is a known language; Spanish
// when nothing is stored, the value is unknown or the storage refuses to be read.
export function arrivalLanguage(readStored) {
  try { return resolveLanguage(readStored()); } catch { return DEFAULT_LANGUAGE; }
}

// The other language, so the page never spells the pair out itself.
export const nextLanguage = (value) => LANGUAGES[(LANGUAGES.indexOf(resolveLanguage(value)) + 1) % LANGUAGES.length];

// Matches any phone number by shape, so that no real number is ever written in the source.
const PHONE_NUMBER = /\btel:|\+54[\d\s.-]{8,}\d|\b\d{2,4}[ .-]?\d{3,4}-\d{4}\b|\b\d{3} \d{3} \d{4}\b/i;

export function hasPhoneNumber(text) {
  return PHONE_NUMBER.test(text);
}

export function hasForbiddenText(text) {
  return hasPhoneNumber(text) || FORBIDDEN_TEXT.some((term) => text.includes(term));
}
