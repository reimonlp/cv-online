import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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
    assert.deepEqual(urls, ['../src/ui/styles.css', '../src/ui/project.css', '../src/project.mjs'].map((url) => `${url}?v=${version}`));
    assert.deepEqual(readdirSync(`dist/${id}`), ['index.html']);
    assert.doesNotMatch(readFileSync(`${id}/index.html`, 'utf8'), /\?v=/);
  }
});
