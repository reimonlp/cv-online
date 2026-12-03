import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, SECTIONS, SECTION_ORDER } from '../../src/core/content.mjs';
import { LANGUAGES, STRINGS, keysOf, t } from '../../src/core/i18n.mjs';
import { FORBIDDEN_TEXT, LAYOUT, hasForbiddenText, isAllowedExternalLink, sectionOrder, startsCollapsed } from '../../src/core/rules.mjs';

test('property: every language has the same keys and every key resolves in both', () => {
  assert.deepEqual(keysOf('es'), keysOf('en'));
  for (const key of keysOf('es')) {
    for (const language of LANGUAGES) {
      assert.equal(t(language, key), STRINGS[language][key]);
    }
  }
});

test('property: section order is stable and sectionOrder returns a fresh copy', () => {
  for (let i = 0; i < 25; i++) {
    const order = sectionOrder();
    assert.deepEqual(order, SECTION_ORDER);
    order.push('extra');
    assert.deepEqual(SECTION_ORDER, SECTION_ORDER.slice(0, 10));
  }
});

test('property: startsCollapsed is the exact complement of alwaysVisible', () => {
  for (const section of SECTIONS) {
    assert.equal(startsCollapsed(section.id), !LAYOUT.alwaysVisible.includes(section.id));
  }
  for (let i = 0; i < 20; i++) {
    const id = `section-${i}`;
    assert.equal(startsCollapsed(id), true);
  }
});

test('property: only the public org/repos and the profile GitHub are allowed links', () => {
  const allowed = new Set(['https://github.com/neurohogar', 'https://github.com/neurohogar/tareas-hogar', 'https://github.com/reimonlp/mate-tinta-disparate', PROFILE.github]);
  for (let i = 0; i < 20; i++) {
    const url = i % 2 === 0 ? [...allowed][i % allowed.size] : `https://example.com/${i}`;
    assert.equal(isAllowedExternalLink(url), allowed.has(url));
  }
});

test('property: any text containing a forbidden term is rejected, clean text is not', () => {
  for (const term of FORBIDDEN_TEXT) {
    for (const prefix of ['', 'texto ', 'a:']) {
      assert.equal(hasForbiddenText(`${prefix}${term}`), true);
      assert.equal(hasForbiddenText(`${prefix}${term} final`), true);
    }
  }
  assert.equal(hasForbiddenText('Python, Node.js y React'), false);
});
