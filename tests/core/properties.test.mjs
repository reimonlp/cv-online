import test from 'node:test';
import assert from 'node:assert/strict';
import { FORBIDDEN_TEXT, PUBLIC_LINKS, hasForbiddenText, isAllowedExternalLink, resolveLanguage, resolveTheme } from '../../src/core/rules.mjs';

test('property: resolving a language or a theme is idempotent and always yields a supported value', () => {
  for (const value of ['es', 'en', 'dark', 'light', '', 'xx', null, undefined, 42]) {
    assert.equal(resolveLanguage(resolveLanguage(value)), resolveLanguage(value));
    assert.equal(resolveTheme(resolveTheme(value)), resolveTheme(value));
    assert.ok(['es', 'en'].includes(resolveLanguage(value)));
    assert.ok(['dark', 'light'].includes(resolveTheme(value)));
  }
});

test('property: a link is allowed exactly when it is one of the public links', () => {
  for (let i = 0; i < 20; i++) {
    const url = i % 2 === 0 ? PUBLIC_LINKS[i % PUBLIC_LINKS.length] : `https://example.com/${i}`;
    assert.equal(isAllowedExternalLink(url), PUBLIC_LINKS.includes(url));
    assert.equal(isAllowedExternalLink(`${url}#x`), false);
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
