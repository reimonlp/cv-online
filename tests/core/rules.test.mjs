import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTION_ORDER } from '../../src/core/content.mjs';
import {
  BUILD, CONTACT, DEFAULT_THEME, DELIVERY, FORBIDDEN_TEXT, hasPhoneNumber, LAYOUT, PRINT, PUBLIC_LINKS, THEME, THEMES,
  hasForbiddenText, isAllowedExternalLink, sectionOrder, startsCollapsed
} from '../../src/core/rules.mjs';

test('contact has no phone number', () => {
  assert.equal(CONTACT.phone, null);
  assert.equal(CONTACT.email, 'contacto@reimon.dev');
  assert.equal(CONTACT.github, 'https://github.com/reimonlp');
});

test('only public repositories and org are allowed as links', () => {
  assert.deepEqual(PUBLIC_LINKS, [
    'https://github.com/neurohogar',
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/mate-tinta-disparate'
  ]);
  assert.equal(isAllowedExternalLink(CONTACT.github), true);
  assert.equal(isAllowedExternalLink(PUBLIC_LINKS[0]), true);
  assert.equal(isAllowedExternalLink(PUBLIC_LINKS[1]), true);
  assert.equal(isAllowedExternalLink(PUBLIC_LINKS[2]), true);
  assert.equal(isAllowedExternalLink('https://github.com/reimonlp/reibot'), false);
  assert.equal(isAllowedExternalLink('http://indoor.reimon.dev'), false);
});

test('every known section starts expanded and visible', () => {
  for (const id of SECTION_ORDER) {
    assert.equal(startsCollapsed(id), false);
  }
  assert.equal(startsCollapsed('unknown'), true);
});

test('excluded facts are detected exactly', () => {
  assert.equal(FORBIDDEN_TEXT.length, 3);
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

test('print layout is A4 portrait with expanded sections and a light theme', () => {
  assert.deepEqual(PRINT, {
    size: 'A4', orientation: 'portrait', expandSections: true,
    hideControls: true, background: 'light', color: 'black'
  });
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

test('theme and layout match the scannable visual direction', () => {
  assert.deepEqual(THEMES, ['dark', 'light']);
  assert.equal(DEFAULT_THEME, 'dark');
  assert.deepEqual(THEME, { background: 'dark', accent: ['green', 'cyan'], monospaceForTechnicalData: true });
  assert.deepEqual(LAYOUT, { fixedHeader: false, columns: 1, accordion: false, alwaysVisible: SECTION_ORDER });
});

test('sectionOrder returns a copy of the order', () => {
  const order = sectionOrder();
  assert.deepEqual(order, SECTION_ORDER);
  order.reverse();
  assert.deepEqual(SECTION_ORDER[0], 'header');
});
