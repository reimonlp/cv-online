import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

// The CDN keeps stylesheets for hours while the page itself is fetched fresh, so every
// code URL carries the build's content version: a deploy can never pair new markup with old CSS.
const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]));

test('the build versions the stylesheet, the entry script and every module import', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const html = readFileSync('dist/index.html', 'utf8');
  const [, version] = html.match(/href="\.\/src\/ui\/styles\.css\?v=([0-9a-f]{10})"/) ?? [];
  assert.ok(version, 'styles.css carries a 10-hex content version');
  // The module tag is now an inline loader that imports the versioned entry (R59).
  assert.match(html, new RegExp(`import\\("\\./src/main\\.mjs\\?v=${version}"\\)`));
  assert.equal(html.match(/<script[^>]*\bsrc=/), null, 'no module tag left');

  const modules = files('dist/src').filter((file) => file.endsWith('.mjs'));
  const imports = modules.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.{1,2}\/[^']+)'/g)].map(([, url]) => url));
  assert.ok(imports.length > 0);
  for (const url of imports) assert.match(url, new RegExp(`\\.mjs\\?v=${version}$`), url);
});

// Browsers may keep cv.pdf for hours: an updated CV has to be a new address, the same before and after the module renders the page again.
test('the links to the CV carry the version of cv.pdf, in the page and in its modules', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const address = `cv.pdf?v=${createHash('sha256').update(readFileSync('cv.pdf')).digest('hex').slice(0, 10)}`;
  const links = [...readFileSync('dist/index.html', 'utf8').matchAll(/href="(cv\.pdf[^"]*)"/g)].map(([, href]) => href);
  assert.ok(links.length >= 2, 'the hero and the contact link the CV');
  assert.deepEqual([...new Set(links)], [address]);
  assert.ok(readFileSync('dist/src/core/rules.mjs', 'utf8').includes(`cvPdf: '${address}'`));
});

test('the version follows the source content and leaves the source files untouched', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const first = readFileSync('dist/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1];
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  assert.equal(readFileSync('dist/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1], first, 'same sources, same version');
  assert.doesNotMatch(readFileSync('index.html', 'utf8'), /\?v=/);
  assert.doesNotMatch(readFileSync('src/main.mjs', 'utf8'), /\?v=/);
});

test('the build ships each project page with the version of the portfolio on its stylesheets and the module its loader imports', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const version = readFileSync('dist/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1];
  for (const id of ['bdd-pipeline', 'germinator']) {
    const urls = [...readFileSync(`dist/${id}/index.html`, 'utf8').matchAll(/(?:href=|src=|import\()"(\.\.\/src\/[^"]+)"/g)].map(([, url]) => url);
    assert.deepEqual(urls, ['../src/ui/styles.css', '../src/ui/project.css', `../src/pages/${id}.mjs`].map((url) => `${url}?v=${version}`));
    assert.deepEqual(readdirSync(`dist/${id}`), ['index.html']);
    assert.doesNotMatch(readFileSync(`${id}/index.html`, 'utf8'), /\?v=/);
  }
});

// R60: a script waits for the stylesheets before it runs, so a page that waited only for the script to arrive could paint without it.
test('a built page waits to paint for a mark that comes after its inline script', async () => {
  const { JSDOM } = await import('jsdom');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const file of ['dist/index.html', 'dist/reibot/index.html']) {
    const { document, Node } = new JSDOM(readFileSync(file, 'utf8')).window;
    const [wait, ...others] = document.querySelectorAll('head link[rel="expect"][blocking="render"]');
    assert.equal(others.length, 0);
    const mark = document.querySelector(wait.getAttribute('href'));
    assert.ok(document.getElementById('arrival').compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING, `${file}: the mark follows the script`);
  }
});

// R60: a built page arrives in the stored language before its first frame, and in Spanish without a script.
test('a built page arrives in the stored language, and in Spanish with no script or storage', async () => {
  const { JSDOM } = await import('jsdom');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const open = (file, stored, { scripts = true, refused = false } = {}) => new JSDOM(readFileSync(file, 'utf8').replace(/\bimport\(/g, '(() => {})('), {
    url: 'https://reimon.dev/',
    runScripts: scripts ? 'dangerously' : undefined,
    beforeParse(window) {
      Object.defineProperty(window, 'localStorage', { value: { getItem: () => { if (refused) throw new Error('refused'); return stored; } } });
    }
  }).window.document;
  for (const file of ['dist/index.html', 'dist/reibot/index.html', 'dist/menu/index.html']) {
    const english = open(file, 'en');
    assert.equal(english.documentElement.lang, 'en', file);
    assert.equal(english.querySelectorAll('template[data-arrival]').length, 0, file);
    assert.equal(english.querySelector('[data-role="language-toggle"]').hidden, false, file);
    for (const [stored, options] of [[null, {}], ['en', { refused: true }], ['fr', {}]]) {
      assert.equal(open(file, stored, options).documentElement.lang, 'es', `${file} ${stored}`);
    }
    const still = open(file, 'en', { scripts: false });
    assert.equal(still.documentElement.lang, 'es', file);
    assert.equal(still.querySelector('#app [data-role="language-toggle"]').hidden, true, `${file}: no toggle without scripts`);
    const description = (document) => document.querySelector('meta[name="description"]').getAttribute('content');
    assert.notEqual(description(english), description(still), file);
  }
});

test('each project page carries its own share card and address, and the site a page for a mistyped one', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const page of PAGES) {
    const { document } = new JSDOM(readFileSync(`dist/${page.id}/index.html`, 'utf8')).window;
    const og = (name) => document.querySelector(`meta[property="og:${name}"]`).getAttribute('content');
    const address = `https://reimon.dev/${page.id}/`;
    assert.equal(document.querySelector('link[rel="canonical"]').getAttribute('href'), address);
    assert.deepEqual([og('url'), og('title'), og('description')], [address, page.documentTitle.es, page.description.es]);
    assert.equal(og('image'), `https://reimon.dev/assets/og/${page.id}.jpg`);
    // The size of a JPEG is in its first frame header.
    const jpeg = readFileSync(`dist/assets/og/${page.id}.jpg`);
    const frame = jpeg.findIndex((byte, at) => byte === 0xff && [0xc0, 0xc2].includes(jpeg[at + 1]));
    assert.deepEqual([jpeg.readUInt16BE(frame + 7), jpeg.readUInt16BE(frame + 5)], [1200, 630], page.id);
    assert.equal(document.querySelector('meta[name="twitter:card"]').getAttribute('content'), 'summary_large_image');
  }
  const { document } = new JSDOM(readFileSync('dist/404.html', 'utf8')).window;
  assert.equal(document.querySelector('a').getAttribute('href'), '/');
  for (const link of document.querySelectorAll('[href]')) assert.match(link.getAttribute('href'), /^\//, 'served at any depth');
});

// Every module a built page asks for, following the imports from the entry its loader names.
const loadedBy = (page) => {
  const base = join('dist', page);
  const html = readFileSync(join(base, 'index.html'), 'utf8');
  const [, entry] = html.match(/import\("([^"]+)"\)/);
  const found = new Set();
  const visit = (file) => {
    if (found.has(file)) return;
    found.add(file);
    for (const [, next] of readFileSync(file, 'utf8').matchAll(/from '(\.{1,2}\/[^'?]+)/g)) visit(join(dirname(file), next));
  };
  visit(join(base, entry.split('?')[0]));
  const preloaded = JSON.parse(html.match(/for \(const href of (\[[^\]]*\])\)/)[1]);
  return { modules: [...found].sort(), preloaded: [join(base, entry.split('?')[0]), ...preloaded.map((href) => join(base, href.split('?')[0]))].sort(), addresses: preloaded };
};

test('a page loads the data of no other page, the portfolio that of none, and asks for all its modules at once', async () => {
  const { PAGES } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const id of ['', ...PAGES.map((page) => page.id)]) {
    const { modules, preloaded, addresses } = loadedBy(id);
    const data = modules.filter((file) => /core\/pages?(-|\.)/.test(file) && !file.endsWith('page-parts.mjs'));
    assert.deepEqual(data, id ? [`dist/src/core/page-${id}.mjs`] : [], id);
    assert.deepEqual(preloaded, modules, `${id}: one request for each module, none waiting for another`);
    for (const address of addresses) assert.match(address, /\?v=[0-9a-f]{10}$/, address);
  }
});

// What a search engine or a browser without scripts reads: the module adds behaviour, never content.
test('the HTML of each page carries every text of its data in both languages, with no script run', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES, pageStrings } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const flat = (text) => text.replace(/[`\s\u00a0]+/g, '').toLowerCase();
  for (const page of PAGES) {
    const { document } = new JSDOM(readFileSync(`dist/${page.id}/index.html`, 'utf8')).window;
    const english = document.querySelector('template[data-arrival="en"]');
    const head = { es: [document.title, document.querySelector('meta[name="description"]').content], en: [english.dataset.title, english.dataset.description] };
    for (const [language, root] of [['es', document.querySelector('#app')], ['en', english.content]]) {
      const attributes = [...root.querySelectorAll('*')].flatMap((node) => [...node.attributes].map(({ value }) => value));
      const read = flat([root.textContent, ...attributes, ...head[language]].join('\n'));
      const missing = pageStrings(page).map((text) => text[language]).filter((text) => !read.includes(flat(text.replace(/^\d+\s*·\s*/, ''))));
      assert.deepEqual(missing, [], `${page.id} ${language}`);
    }
  }
});
