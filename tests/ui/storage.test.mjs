import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { STORAGE_KEYS } from '../../src/core/rules.mjs';
import { storeLanguage, storedLanguage } from '../../src/ui/storage.mjs';

const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const use = (storage) => Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
afterEach(() => (original ? Object.defineProperty(globalThis, 'localStorage', original) : delete globalThis.localStorage));

test('R2: the language is stored under its key and read back', () => {
  const kept = new Map();
  use({ getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) });
  assert.equal(storedLanguage(), null);
  storeLanguage('en');
  assert.deepEqual([...kept], [[STORAGE_KEYS.language, 'en']]);
  assert.equal(storedLanguage(), 'en');
});

test('R2: a browser that refuses storage reads as no choice and storing does not throw', () => {
  const refuse = () => { throw new Error('refused'); };
  use({ getItem: refuse, setItem: refuse });
  assert.equal(storedLanguage(), null);
  assert.doesNotThrow(() => storeLanguage('en'));
});
