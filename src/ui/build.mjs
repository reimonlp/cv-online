import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUILD, DELIVERY } from '../core/rules.mjs';
import { PAGES } from '../core/pages.mjs';

const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]))
  .sort();

// The site is written aside and moved into place at the end.
const staging = `tmp/build-${process.pid}`;
rmSync(staging, { recursive: true, force: true });
mkdirSync(`${staging}/src`, { recursive: true });
cpSync('index.html', `${staging}/index.html`);
// The project pages (R48): one folder per page, served at `<id>/`, and none for any other project.
const pages = PAGES.map((page) => `${page.id}/index.html`);
for (const page of pages) cpSync(page, `${staging}/${page}`);
cpSync('src', `${staging}/src`, { recursive: true });
cpSync(DELIVERY.cvPdf, `${staging}/${DELIVERY.cvPdf}`);
cpSync(DELIVERY.cvHtml, `${staging}/${DELIVERY.cvHtml}`);
cpSync('assets', `${staging}/assets`, { recursive: true });
writeFileSync(`${staging}/CNAME`, `${BUILD.cname}\n`);

// The CDN keeps CSS for hours but fetches the page fresh, so a deploy could pair new markup
// with an old stylesheet. Every code URL carries a version taken from the source content.
const hash = createHash('sha256');
for (const file of ['index.html', ...pages, ...files('src')]) hash.update(file).update(readFileSync(file));
const version = hash.digest('hex').slice(0, 10);

const rewrite = (file, pattern) => writeFileSync(file, readFileSync(file, 'utf8').replace(pattern, `$1?v=${version}$2`));
rewrite(`${staging}/index.html`, /((?:href|src)="\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const page of pages) rewrite(`${staging}/${page}`, /((?:href|src)="\.\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const file of files(`${staging}/src`).filter((name) => name.endsWith('.mjs'))) {
  rewrite(file, /(from '\.{1,2}\/[^'?]+\.mjs)(')/g);
}

// The finished site takes the place of the last one in a single move, so a build running at the same
// time never finds it half written.
const retired = `${staging}-old`;
for (let placed = false; !placed;) {
  try { renameSync(BUILD.outputDir, retired); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  try { renameSync(staging, BUILD.outputDir); placed = true; } catch (error) { if (!['ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error; }
  rmSync(retired, { recursive: true, force: true });
}

console.log(`${BUILD.outputDir}/ listo (v=${version})`);
