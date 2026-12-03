import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTION_ORDER } from '../../src/core/content.mjs';
import {
  BUILD, CONTACT, FORBIDDEN_TEXT, LAYOUT, PRINT, PUBLIC_LINKS, THEME,
  hasForbiddenText, isAllowedExternalLink, sectionOrder, startsCollapsed
} from '../../src/core/rules.mjs';

test('contact has no phone number', () => {
  assert.equal(CONTACT.phone, null);
  assert.equal(CONTACT.email, 'contact@reimon.dev');
  assert.equal(CONTACT.github, 'https://github.com/reimonlp');
});

test('only public repositories are allowed as links', () => {
  assert.deepEqual(PUBLIC_LINKS, [
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/mate-tinta-disparate'
  ]);
  assert.equal(isAllowedExternalLink(CONTACT.github), true);
  assert.equal(isAllowedExternalLink(PUBLIC_LINKS[0]), true);
  assert.equal(isAllowedExternalLink(PUBLIC_LINKS[1]), true);
  assert.equal(isAllowedExternalLink('https://github.com/reimonlp/reibot'), false);
  assert.equal(isAllowedExternalLink('http://indoor.reimon.dev'), false);
});

test('header and profile start expanded, every other section starts collapsed', () => {
  assert.equal(startsCollapsed('header'), false);
  assert.equal(startsCollapsed('profile'), false);
  assert.equal(startsCollapsed('experience'), true);
  assert.equal(startsCollapsed('skills'), true);
  assert.equal(startsCollapsed('unknown'), true);
});

test('excluded facts are detected exactly', () => {
  assert.equal(FORBIDDEN_TEXT.length, 4);
  assert.equal(hasForbiddenText('Llamá al 221 303-9396'), true);
  assert.equal(hasForbiddenText('Abrí indoor.reimon.dev'), true);
  assert.equal(hasForbiddenText('Es licenciado'), true);
  assert.equal(hasForbiddenText('github.com/reimonlp/reibot'), true);
  assert.equal(hasForbiddenText('contact@reimon.dev'), false);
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

test('theme and layout match the approved visual direction', () => {
  assert.deepEqual(THEME, { background: 'dark', accent: ['green', 'cyan'], monospaceForTechnicalData: true });
  assert.deepEqual(LAYOUT, { fixedHeader: true, columns: 1, accordion: true, alwaysVisible: ['header', 'profile'] });
});

test('sectionOrder returns a copy of the order', () => {
  const order = sectionOrder();
  assert.deepEqual(order, SECTION_ORDER);
  order.reverse();
  assert.deepEqual(SECTION_ORDER[0], 'header');
});
