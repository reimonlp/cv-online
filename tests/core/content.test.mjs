import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, SECTIONS, SECTION_ORDER } from '../../src/core/content.mjs';
import { LANGUAGES, STRINGS } from '../../src/core/i18n.mjs';
import { FORBIDDEN_TEXT } from '../../src/core/rules.mjs';

test('sections are in the specified order', () => {
  assert.deepEqual(SECTION_ORDER, [
    'header', 'profile', 'experience', 'featuredProjects', 'leadership',
    'education', 'complementaryTraining', 'otherProjects', 'skills', 'languages'
  ]);
});

test('header and profile are the only non-collapsible sections', () => {
  assert.deepEqual(SECTIONS.filter((section) => !section.collapsible).map((section) => section.id), ['header', 'profile']);
  assert.equal(SECTIONS.filter((section) => section.collapsible).length, 8);
});

test('every content key is translated in both languages', () => {
  for (const section of SECTIONS) {
    for (const key of section.keys) {
      for (const language of LANGUAGES) {
        assert.equal(typeof STRINGS[language][key], 'string', `${language}.${key}`);
        assert.ok(STRINGS[language][key].trim().length > 0, `${language}.${key}`);
      }
    }
  }
});

test('no visible string contains an excluded fact', () => {
  for (const language of LANGUAGES) {
    for (const [key, value] of Object.entries(STRINGS[language])) {
      for (const term of FORBIDDEN_TEXT) {
        assert.ok(!value.includes(term), `${language}.${key} contains ${term}`);
      }
    }
  }
});

test('profile data has no phone and uses the public contact', () => {
  assert.equal(PROFILE.email, 'contact@reimon.dev');
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.equal('phone' in PROFILE, false);
});
