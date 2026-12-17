import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';
import { watchCase } from '../../src/ui/case.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

describe('project page template', () => {
  test('only the first action of a list is the filled button; the others are outlined', () => {
    const { document } = new JSDOM(readFileSync('bdd-pipeline/index.html', 'utf8'), { url: 'https://reimon.dev/bdd-pipeline/' }).window;
    renderProjectPage(document, { language: 'es' }, projectPage('bdd-pipeline'));
    for (const group of document.querySelectorAll('p.actions')) {
      expect([...group.querySelectorAll('a')].map((a) => a.className)).toEqual(['btn', ...Array(group.children.length - 1).fill('btn outline')]);
    }
  });
});

describe('watchCase', () => {
  const saved = { matchMedia: globalThis.matchMedia, IntersectionObserver: globalThis.IntersectionObserver, addEventListener: globalThis.addEventListener };
  afterEach(() => Object.assign(globalThis, saved));

  test('before the case has been seen, a change of the motion preference does not play it', () => {
    const on = {};
    Object.assign(globalThis, {
      matchMedia: () => ({ matches: false, addEventListener: (_, run) => { on.still = run; } }),
      addEventListener: () => {},
      IntersectionObserver: class { observe() {} disconnect() {} }
    });
    const calls = [];
    watchCase({ play: () => calls.push('play'), reset: () => calls.push('reset') });
    on.still();
    expect(calls).toEqual(['reset']);
  });
});
