import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILD, CONTACT, DEFAULT_LANGUAGE, DEFAULT_THEME, DELIVERY, FORBIDDEN_TEXT, LANGUAGES, PRINT, PUBLIC_LINKS, THEMES,
  hasForbiddenText, hasPhoneNumber, isAllowedExternalLink, resolveLanguage, resolveTheme
} from '../../src/core/rules.mjs';

test('contact is an email only, with no phone number', () => {
  assert.deepEqual(CONTACT, { email: 'contacto@reimon.dev', phone: null });
});

test('only the GitHub profile, the public repositories, the faculty and the course posts are allowed as links', () => {
  assert.deepEqual(PUBLIC_LINKS, [
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/nas-fan-controller',
    'https://github.com/reimonlp/ingreso_info_unlp',
    'https://www.info.unlp.edu.ar/',
    'https://igalaplata.com.ar/',
    'https://www.instagram.com/aguasgrandes/',
    'https://github.com/reimonlp'
  ]);
  for (const url of PUBLIC_LINKS) assert.equal(isAllowedExternalLink(url), true, url);
  for (const url of ['https://github.com/reimonlp/reibot', 'http://indoor.reimon.dev']) {
    assert.equal(isAllowedExternalLink(url), false, url);
  }
});

test('language defaults to Spanish and theme to dark; unknown values fall back', () => {
  assert.deepEqual(LANGUAGES, ['es', 'en']);
  assert.deepEqual(THEMES, ['dark', 'light']);
  assert.equal(DEFAULT_LANGUAGE, 'es');
  assert.equal(DEFAULT_THEME, 'dark');
  assert.equal(resolveLanguage('en'), 'en');
  assert.equal(resolveTheme('light'), 'light');
  for (const value of [null, undefined, '', 'fr', 'EN']) assert.equal(resolveLanguage(value), 'es', String(value));
  for (const value of [null, undefined, '', 'sepia', 'Light']) assert.equal(resolveTheme(value), 'dark', String(value));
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

test('print shows every panel on light A4 portrait pages without controls', () => {
  assert.deepEqual(PRINT, { size: 'A4', orientation: 'portrait', allPanels: true, hideControls: true, background: 'light' });
});

test('build is static with a CNAME and no runtime dependencies', () => {
  assert.deepEqual(BUILD, {
    outputDir: 'dist', cname: 'reimon.dev', backend: false,
    runtimeFetch: false, thirdPartyScripts: false, analytics: false, externalFonts: false
  });
});

test('delivery ships the printable CV files', () => {
  assert.deepEqual(DELIVERY, { cvPdf: 'cv.pdf', cvHtml: 'cv.html' });
});
