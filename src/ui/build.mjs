import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUILD, DELIVERY } from '../core/rules.mjs';
import { PAGES } from '../core/pages.mjs';

const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]))
  .sort();

rmSync(BUILD.outputDir, { recursive: true, force: true });
mkdirSync(`${BUILD.outputDir}/src`, { recursive: true });
cpSync('index.html', `${BUILD.outputDir}/index.html`);
// The project pages (R48): one folder per page, served at `<id>/`, and none for any other project.
const pages = PAGES.map((page) => `${page.id}/index.html`);
for (const page of pages) cpSync(page, `${BUILD.outputDir}/${page}`);
cpSync('src', `${BUILD.outputDir}/src`, { recursive: true });
cpSync(DELIVERY.cvPdf, `${BUILD.outputDir}/${DELIVERY.cvPdf}`);
cpSync(DELIVERY.cvHtml, `${BUILD.outputDir}/${DELIVERY.cvHtml}`);
cpSync('assets', `${BUILD.outputDir}/assets`, { recursive: true });
writeFileSync(`${BUILD.outputDir}/CNAME`, `${BUILD.cname}\n`);

// The CDN keeps CSS for hours but fetches the page fresh, so a deploy could pair new markup
// with an old stylesheet. Every code URL carries a version taken from the source content.
const hash = createHash('sha256');
for (const file of ['index.html', ...pages, ...files('src')]) hash.update(file).update(readFileSync(file));
const version = hash.digest('hex').slice(0, 10);

const rewrite = (file, pattern) => writeFileSync(file, readFileSync(file, 'utf8').replace(pattern, `$1?v=${version}$2`));
rewrite(`${BUILD.outputDir}/index.html`, /((?:href|src)="\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const page of pages) rewrite(`${BUILD.outputDir}/${page}`, /((?:href|src)="\.\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const file of files(`${BUILD.outputDir}/src`).filter((name) => name.endsWith('.mjs'))) {
  rewrite(file, /(from '\.{1,2}\/[^'?]+\.mjs)(')/g);
}

console.log(`${BUILD.outputDir}/ listo (v=${version})`);
