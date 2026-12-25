import test from 'node:test';
import assert from 'node:assert/strict';
import { otherAddress, pagePath, rootFrom } from '../../src/core/addresses.mjs';
import { PAGES } from '../../src/core/pages.mjs';
import { LANGUAGES } from '../../src/core/rules.mjs';

test('R18: the address says the language, then the project, whose name is one in both', () => {
  assert.deepEqual([pagePath('es'), pagePath('en'), pagePath('es', 'menu'), pagePath('en', 'menu')], ['es/', 'en/', 'es/menu/', 'en/menu/']);
});

test('R18, R19: from any page the way to the root and to the other language lead where they say', () => {
  for (const id of ['', ...PAGES.map((page) => page.id)]) for (const language of LANGUAGES) {
    const here = `https://reimon.dev/${pagePath(language, id)}`;
    const other = language === 'es' ? 'en' : 'es';
    assert.equal(new URL(rootFrom(id), here).href, 'https://reimon.dev/');
    assert.equal(new URL(otherAddress(language, id), here).href, `https://reimon.dev/${other}/${id ? `${id}/` : ''}`);
  }
});
