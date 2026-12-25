import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { ROOT, pagePath } from '../core/addresses.mjs';
import { BUILD, DEFAULT_LANGUAGE, DELIVERY, LANGUAGES } from '../core/rules.mjs';
import { JSDOM } from 'jsdom';
import { PAGES, projectPage } from '../core/pages.mjs';
import { entrancePage } from './entrance.mjs';
import { PANEL_OF, loaderScript } from './flow.mjs';
import { renderProjectPage } from './project.mjs';
import { renderPage } from './render.mjs';
import { addShareCard } from './share.mjs';

const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]))
  .sort();

// The site is written aside and moved into place at the end.
const staging = `tmp/build-${process.pid}`;
rmSync(staging, { recursive: true, force: true });
mkdirSync(`${staging}/src`, { recursive: true });
// The project pages (R48): one folder per page, and none for any other project.
const pages = PAGES.map((page) => `${page.id}/index.html`);
cpSync('src', `${staging}/src`, { recursive: true });
cpSync(DELIVERY.cvPdf, `${staging}/${DELIVERY.cvPdf}`);
cpSync(DELIVERY.cvHtml, `${staging}/${DELIVERY.cvHtml}`);
// Served by GitHub Pages at every address that does not exist.
cpSync('404.html', `${staging}/404.html`);
cpSync('assets', `${staging}/assets`, { recursive: true });
writeFileSync(`${staging}/CNAME`, `${BUILD.cname}\n`);

// The CDN keeps CSS for hours but fetches the page fresh, so a deploy could pair new markup
// with an old stylesheet. Every code URL carries a version taken from the source content. scripts/fresh-dist.mjs
// (sourceVersion) computes the same version to tell whether dist/ is built from the current sources.
const hash = createHash('sha256');
for (const file of ['index.html', ...pages, ...files('src')]) hash.update(file).update(readFileSync(file));
const version = hash.digest('hex').slice(0, 10);

const rewrite = (file, pattern) => writeFileSync(file, readFileSync(file, 'utf8').replace(pattern, `$1?v=${version}$2`));
for (const file of files(`${staging}/src`).filter((name) => name.endsWith('.mjs'))) {
  rewrite(file, /(from '\.{1,2}\/[^'?]+\.mjs)(')/g);
}

// The CDN also lets browsers keep cv.pdf for hours: its link carries a version of its own, so an updated CV is a new address.
const cvVersion = createHash('sha256').update(readFileSync(DELIVERY.cvPdf)).digest('hex').slice(0, 10);
const cvAddress = `${DELIVERY.cvPdf}?v=${cvVersion}`;
const versionCv = (source, before, after) => {
  if (!source.includes(before)) throw new Error(`no ${before} to version`);
  return source.replaceAll(before, after);
};
const rules = `${staging}/src/core/rules.mjs`;
writeFileSync(rules, versionCv(readFileSync(rules, 'utf8'), `cvPdf: '${DELIVERY.cvPdf}'`, `cvPdf: '${cvAddress}'`));

// Every module the entry reaches through its imports, as addresses from `base`, each with its version.
const modulesFrom = (base, entry) => {
  const found = new Set();
  const visit = (address) => {
    if (found.has(address)) return;
    found.add(address);
    const source = readFileSync(join(base, address.split('?')[0]), 'utf8');
    for (const [, next] of source.matchAll(/^import .* from '([^']+)';$/gm)) visit(relative(base, join(base, dirname(address), next)));
  };
  visit(entry);
  found.delete(entry);
  return [...found];
};

// The sources sit one level above the folder of their language: the addresses of their own tags go one level up.
const deeper = (source) => source
  .replace(/((?:href|src)=")(?:\.\/|(?=\.\.\/))/g, '$1../')
  .replace(/(imagesrcset=")([^"]+)/g, (_, name, set) => name + set.replaceAll('./', '../'))
  .replace(/((?:href|src)="(?:\.\.\/)+src\/[^"?]+\.(?:css|mjs))"/g, `$1?v=${version}"`);

// Every page arrives rendered, in a file for each language (R60), so a search engine reads each one at its address and
// a view transition has the whole page to show. Its module loads afterwards (ui/flow) and brings it to life.
const prerender = (language, page) => {
  const id = page?.id ?? '';
  const folder = join(staging, pagePath(language, id));
  const dom = new JSDOM(deeper(readFileSync(join(id, 'index.html'), 'utf8')));
  const { document } = dom.window;
  if (page) renderProjectPage(document, { language }, projectPage(id));
  else renderPage(document, { language, panel: 0 });
  const script = document.querySelector('script[type="module"][src]');
  const loader = document.createElement('script');
  loader.id = 'arrival';
  const entry = script.getAttribute('src');
  loader.textContent = loaderScript(entry, page ? undefined : PANEL_OF, modulesFrom(folder, entry));
  script.replaceWith(loader);
  // Rendering waits for the mark after this script: it runs only once the stylesheets are there, and a frame painted
  // before it missed the `pagereveal` that loads the module, which left the page dead.
  const arrived = document.createElement('template');
  arrived.id = 'arrived';
  loader.after(arrived);
  const expect = document.createElement('link');
  Object.assign(expect, { rel: 'expect', href: '#arrived' });
  expect.setAttribute('blocking', 'render');
  document.head.append(expect);
  addShareCard(document, language, page);
  mkdirSync(folder, { recursive: true });
  const html = dom.serialize();
  writeFileSync(join(folder, 'index.html'), page ? html : versionCv(html, `href="${ROOT.portfolio}${DELIVERY.cvPdf}"`, `href="${ROOT.portfolio}${cvAddress}"`));
};
// The address without a language sends to one of them (ui/entrance).
const entrance = (page) => {
  const dom = new JSDOM(entrancePage(page?.id));
  addShareCard(dom.window.document, DEFAULT_LANGUAGE, page);
  mkdirSync(join(staging, page?.id ?? ''), { recursive: true });
  writeFileSync(join(staging, page?.id ?? '', 'index.html'), dom.serialize());
};
for (const page of [undefined, ...PAGES]) {
  for (const language of LANGUAGES) prerender(language, page);
  entrance(page);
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
