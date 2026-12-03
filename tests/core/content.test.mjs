import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_PROJECTS, OTHER_PROJECTS, PROFILE, PROFILE_HIGHLIGHTS, SECTIONS, SECTION_ORDER, SKILL_GROUPS } from '../../src/core/content.mjs';
import { LANGUAGES, STRINGS } from '../../src/core/i18n.mjs';
import { FORBIDDEN_TEXT } from '../../src/core/rules.mjs';

test('sections are in the engineering-first order', () => {
  assert.deepEqual(SECTION_ORDER, [
    'header', 'profile', 'featuredProjects', 'experience', 'skills',
    'otherProjects', 'leadership', 'education', 'complementaryTraining', 'languages'
  ]);
});

test('all sections start visible and non-collapsible', () => {
  assert.equal(SECTIONS.every((section) => section.collapsible === false), true);
  assert.equal(SECTIONS.length, 10);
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
  assert.equal(PROFILE.email, 'contacto@reimon.dev');
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.equal('phone' in PROFILE, false);
});

test('featured projects, other projects, and skill groups are structured cleanly', () => {
  assert.equal(FEATURED_PROJECTS.length, 3);
  assert.equal(OTHER_PROJECTS.length, 5);
  assert.equal(SKILL_GROUPS.length, 6);
  const urls = [...PROFILE_HIGHLIGHTS, ...FEATURED_PROJECTS, ...OTHER_PROJECTS].map((p) => p.url).filter(Boolean);
  assert.deepEqual(urls, [
    'https://github.com/neurohogar',
    'https://github.com/neurohogar/tareas-hogar',
    'https://github.com/reimonlp/mate-tinta-disparate'
  ]);
});
