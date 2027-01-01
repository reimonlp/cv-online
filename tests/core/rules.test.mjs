import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as rules from '../../src/core/rules.mjs';
import {
  BUILD, CONTACT, CV_FILES, DEFAULT_LANGUAGE, DELIVERY, FORBIDDEN_TEXT, IMAGES, LANGUAGES, PUBLIC_LINKS, STORAGE_KEYS,
  arrivalLanguage, fullSize, hasForbiddenText, hasPhoneNumber, nextLanguage, resolveLanguage
} from '../../src/core/rules.mjs';

test('contact is an email only, with no phone number', () => {
  assert.deepEqual(CONTACT, { email: 'contacto@reimon.dev', phone: null });
});

test('R5 (S3, S4): only the GitHub profile, the public repository, the live site, the faculty and the course posts are allowed as links on the portfolio', () => {
  assert.deepEqual(PUBLIC_LINKS, [
    'https://disparate.com.ar/',
    'https://github.com/reimonlp/nas-fan-controller',
    'https://www.info.unlp.edu.ar/',
    'https://igalaplata.com.ar/',
    'https://www.instagram.com/aguasgrandes/',
    'https://github.com/reimonlp'
  ]);
});

test('language defaults to Spanish; unknown values fall back', () => {
  assert.deepEqual(LANGUAGES, ['es', 'en']);
  assert.equal(DEFAULT_LANGUAGE, 'es');
  assert.equal(resolveLanguage('en'), 'en');
  for (const value of [null, undefined, '', 'fr', 'EN']) assert.equal(resolveLanguage(value), 'es', String(value));
});

test('R2, R20 (S8, S21, S29): the language is the only stored choice; the site has one theme and no theme rule', () => {
  assert.deepEqual(STORAGE_KEYS, { language: 'cv-language' });
  for (const gone of ['THEMES', 'DEFAULT_THEME', 'resolveTheme', 'nextTheme']) assert.equal(rules[gone], undefined, gone);
});

test('excluded facts are detected exactly', () => {
  assert.deepEqual(FORBIDDEN_TEXT, ['indoor.reimon.dev', 'licenciado', 'github.com/reimonlp/reibot']);
  assert.equal(hasForbiddenText('Abrí indoor.reimon.dev'), true);
  assert.equal(hasForbiddenText('Es licenciado'), true);
  assert.equal(hasForbiddenText('github.com/reimonlp/reibot'), true);
  assert.equal(hasForbiddenText('contacto@reimon.dev'), false);
});

test('any phone number is rejected, whoever it belongs to', () => {
  // Fictitious 555-01xx numbers: the repository never spells a real one.
  for (const phone of ['221 555-0100', '11 5555-0101', '2215550-0102', '+54 9 221 555 0103', 'href="tel:5550104"', '221 555 0105']) {
    assert.equal(hasForbiddenText(`Llamá al ${phone}`), true, phone);
    assert.equal(hasPhoneNumber(phone), true, phone);
  }
  for (const clean of ['2022 – 2023', '2014-2016', 'ESP32-C3', 'cv.pdf A4, 2 hojas', '1920x1080']) {
    assert.equal(hasPhoneNumber(clean), false, clean);
  }
});

test('next language flips the pair, treating unknown values as the default', () => {
  assert.equal(nextLanguage('es'), 'en');
  assert.equal(nextLanguage('en'), 'es');
  assert.equal(nextLanguage('xx'), 'en');
});

test('build is static with a CNAME and no runtime dependencies', () => {
  assert.deepEqual(BUILD, {
    outputDir: 'dist', cname: 'reimon.dev', backend: false,
    runtimeFetch: false, thirdPartyScripts: false, analytics: false, externalFonts: false
  });
});

test('delivery ships the printable CV of each language, with the stylesheet both share, saved under the name of its owner (R9, R63)', () => {
  assert.deepEqual(DELIVERY, {
    cvPdf: { es: 'cv.pdf', en: 'cv-en.pdf' }, cvHtml: { es: 'cv.html', en: 'cv-en.html' }, cvStyle: 'cv.css', cvName: 'Ramon-Ligorria-CV.pdf'
  });
  assert.deepEqual(CV_FILES, ['cv.pdf', 'cv-en.pdf', 'cv.html', 'cv-en.html', 'cv.css']);
});

// Reads the pixel size from a WebP header (lossy VP8, lossless VP8L or extended VP8X).
function webpSize(file) {
  const bytes = readFileSync(file);
  const chunk = bytes.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

test('every listed image declares the width and height of its largest file on disk', () => {
  for (const [file, { width, height }] of Object.entries(IMAGES)) {
    assert.deepEqual({ width, height }, webpSize(`assets/site/${file}`), file);
  }
});

test('the full size of a screenshot comes from its path, whatever folder it is in', () => {
  assert.deepEqual(fullSize('assets/site/turnero-config.webp'), { width: 2560, height: 1440 });
  assert.deepEqual(fullSize('/assets/site/pyzza-ingredientes-lista.webp'), { width: 1118, height: 1214 });
  assert.deepEqual(fullSize('th-panel.webp'), { width: 1170, height: 2532 });
});

test('R58 (S47, S84): the images that left the site are no longer registered: the pizza polaroids and the show night prints', () => {
  for (const gone of ['pizza-paparella.webp', 'pizza-primera-venta.webp', 'friends-sound.webp', 'friends-show.webp']) {
    assert.equal(IMAGES[gone], undefined, gone);
    assert.equal(fullSize(`assets/site/${gone}`), null, gone);
  }
});

test('R55 (S22): the recipes, preparations and whole ingredients captures of Pyzza! are no longer registered; the crop of the ingredients is', () => {
  for (const gone of ['pyzza-recetas.webp', 'pyzza-preparaciones.webp', 'pyzza-ingredientes.webp']) assert.equal(fullSize(`assets/site/${gone}`), null, gone);
  assert.deepEqual(IMAGES['pyzza-ingredientes-lista.webp'].variants, [560]);
});

test('R55 (S22): the photos of the Pyzza! page are registered, as small as they are shown and with no narrower copy', () => {
  const photos = Object.entries(IMAGES).filter(([file]) => /^pyzza-(pizza|porcion|carta)/.test(file));
  assert.deepEqual(photos.map(([file]) => file), [
    'pyzza-pizza.webp', ...['paparella', 'tomate', 'prepizza', 'salsa', 'albahaca'].map((portion) => `pyzza-porcion-${portion}.webp`),
    ...['margarita', 'fugazza', 'ratatouille', 'espinaca', 'napolitana', 'choclo', 'funghi', 'tomate-ajo', 'morrones', 'escabeche', 'brocoli'].map((pizza) => `pyzza-carta-${pizza}.webp`)
  ]);
  for (const [file, { variants }] of photos) assert.deepEqual(variants, [], file);
});

test('an image not listed has no known full size', () => {
  assert.equal(fullSize('assets/site/curso-sello.webp'), null);
  assert.equal(fullSize('assets/site/turnero-config-640.webp'), null);
});

test('R17 (S6): the Margarita costing capture is the cropped one; the uncropped capture leaves the page', () => {
  assert.deepEqual(fullSize('assets/site/pyzza-margarita.webp'), { width: 2276, height: 1150 });
  assert.deepEqual(IMAGES['pyzza-margarita.webp'].variants, [1000, 1600]);
  assert.equal(fullSize('assets/site/pyzza-receta.webp'), null);
  assert.equal(existsSync('assets/site/pyzza-receta.webp'), false);
  assert.equal(existsSync('assets/site/pyzza-margarita-1000.webp'), true);
});

test('R51 (S3): the kiosk photo is one picture of 1560 by 1350 with a 1000px copy on disk; the former photo is no longer registered', () => {
  const { width, height, variants } = IMAGES['turnero-kiosk.webp'];
  assert.deepEqual({ width, height, variants }, { width: 1560, height: 1350, variants: [1000] });
  assert.equal(webpSize('assets/site/turnero-kiosk-1000.webp').width, 1000);
  assert.deepEqual(Object.keys(IMAGES).filter((file) => file.startsWith('turnero-ced')), []);
  assert.equal(fullSize('assets/site/turnero-ced.webp'), null);
});

test('R51, R58 (S25, S40): the page draws the monitor and the desk: their captures are neither registered nor on disk, copies included', () => {
  for (const gone of ['turnero-monitor', 'turnero-puesto']) {
    assert.equal(fullSize(`assets/site/${gone}.webp`), null, gone);
    for (const file of [`${gone}.webp`, `${gone}-640.webp`]) assert.equal(existsSync(`assets/site/${file}`), false, file);
  }
});

test('R51 (S4): screens under 720px wide ask for the 1000px copy of the kiosk photo, up to three pixels per point', () => {
  const { sizes, variants } = IMAGES['turnero-kiosk.webp'];
  const [phones, ...wider] = sizes.split(', ');
  const [, promised] = phones.match(/^\(max-width: 719px\) (\d+)px$/) ?? assert.fail(`a fixed width for phones, not "${phones}"`);
  assert.ok(promised * 3 <= variants[0], `${promised}px at three pixels per point is more than ${variants[0]}px`);
  assert.equal(promised, '333');
  assert.deepEqual(wider, ['(max-width: 959px) 108vw', '83vw']);
});

test('R29 (S15): the nine class frames are listed, each with its 640 copy on disk', () => {
  const frames = ['git-ramas', 'git-flujo', 'css-cajas', 'websocket', 'socketio', 'binario', 'compuertas', 'nand', 'memoria'];
  for (const frame of frames) {
    const entry = IMAGES[`clase-${frame}.webp`];
    assert.ok(entry, frame);
    assert.deepEqual(entry.variants, [640], frame);
    assert.equal(existsSync(`assets/site/clase-${frame}-640.webp`), true, frame);
  }
});

test('R60 (S21, S22): a page arrives in the stored language; with nothing stored, an unknown value or refused storage, in Spanish', () => {
  assert.equal(arrivalLanguage(() => 'en'), 'en');
  assert.equal(arrivalLanguage(() => 'es'), 'es');
  for (const value of [null, undefined, '', 'fr', 'EN']) assert.equal(arrivalLanguage(() => value), 'es', String(value));
  assert.equal(arrivalLanguage(() => { throw new Error('SecurityError: storage refused'); }), 'es');
});
