import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LANGUAGE, LANGUAGES, STRINGS, keysOf, t } from '../../src/core/i18n.mjs';

test('both languages exist and Spanish is the default', () => {
  assert.deepEqual(LANGUAGES, ['es', 'en']);
  assert.equal(DEFAULT_LANGUAGE, 'es');
});

test('both languages have exactly the same keys', () => {
  assert.deepEqual(keysOf('es'), keysOf('en'));
  assert.ok(keysOf('es').length > 40);
});

test('every string is a non-empty string in both languages', () => {
  for (const language of LANGUAGES) {
    for (const [key, value] of Object.entries(STRINGS[language])) {
      assert.equal(typeof value, 'string', `${language}.${key}`);
      assert.ok(value.trim().length > 0, `${language}.${key}`);
    }
  }
});

test('t returns the translated string', () => {
  assert.equal(t('es', 'role'), 'Asesor Informático');
  assert.equal(t('en', 'role'), 'IT Consultant');
  assert.equal(t('es', 'toggle'), 'English');
  assert.equal(t('en', 'toggle'), 'Español');
});

test('t rejects an unknown language or key', () => {
  assert.throws(() => t('fr', 'role'), /Missing string/);
  assert.throws(() => t('es', 'no-such-key'), /Missing string/);
});
