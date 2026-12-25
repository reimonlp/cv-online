import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { storeLanguage } from '../../src/ui/storage.mjs';

afterEach(() => delete globalThis.document);

test('R2: the language is kept in one cookie of the whole site, whatever the page it is picked on', () => {
  const { window } = new JSDOM('', { url: 'https://reimon.dev/en/menu/' });
  globalThis.document = window.document;
  storeLanguage('en');
  storeLanguage('es');
  storeLanguage('en');
  assert.equal(window.document.cookie, `${STORAGE_KEYS.language}=en`);
  window.history.replaceState(null, '', '/');
  assert.equal(window.document.cookie, `${STORAGE_KEYS.language}=en`, 'read at the root, where the redirect needs it');
});

test('R2: a browser that refuses cookies does not break the switch', () => {
  globalThis.document = { set cookie(_) { throw new Error('refused'); } };
  assert.doesNotThrow(() => storeLanguage('en'));
});
