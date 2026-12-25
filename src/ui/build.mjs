import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { BUILD, DEFAULT_LANGUAGE, DELIVERY, LANGUAGES } from '../core/rules.mjs';
import { JSDOM } from 'jsdom';
import { PAGES, projectPage } from '../core/pages.mjs';
import { addArrivals, prerendered } from './arrival.mjs';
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
cpSync('index.html', `${staging}/index.html`);
// The project pages (R48): one folder per page, served at `<id>/`, and none for any other project.
const pages = PAGES.map((page) => `${page.id}/index.html`);
for (const page of pages) cpSync(page, `${staging}/${page}`);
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
rewrite(`${staging}/index.html`, /((?:href|src)="\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const page of pages) rewrite(`${staging}/${page}`, /((?:href|src)="\.\.\/src\/[^"?]+\.(?:css|mjs))(")/g);
for (const file of files(`${staging}/src`).filter((name) => name.endsWith('.mjs'))) {
  rewrite(file, /(from '\.{1,2}\/[^'?]+\.mjs)(')/g);
}

// The CDN also lets browsers keep cv.pdf for hours: its link carries a version of its own, so an updated CV is a new address.
const cvVersion = createHash('sha256').update(readFileSync(DELIVERY.cvPdf)).digest('hex').slice(0, 10);
const cvAddress = `${DELIVERY.cvPdf}?v=${cvVersion}`;
const versionCv = (file, before, after) => {
  const source = readFileSync(file, 'utf8');
  if (!source.includes(before)) throw new Error(`${file}: no ${before} to version`);
  writeFileSync(file, source.replaceAll(before, after));
};
versionCv(`${staging}/src/core/rules.mjs`, `cvPdf: '${DELIVERY.cvPdf}'`, `cvPdf: '${cvAddress}'`);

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

// Every page arrives rendered, so a view transition has the whole page to show: in the default language in
// place and in the others as templates, which an inline script swaps in for the stored language before the first
// frame (ui/arrival, R60). Its module loads afterwards (ui/flow) and brings it to life.
const prerender = (file, render, { panels, page } = {}) => {
  const source = readFileSync(file, 'utf8');
  const renderIn = (language) => {
    const dom = new JSDOM(source);
    render(dom.window.document, language);
    return dom;
  };
  const dom = renderIn(DEFAULT_LANGUAGE);
  const { document } = dom.window;
  prerendered(document, DEFAULT_LANGUAGE);
  const others = LANGUAGES.filter((language) => language !== DEFAULT_LANGUAGE)
    .map((language) => prerendered(renderIn(language).window.document, language));
  const arrival = addArrivals(document, others);
  const script = document.querySelector('script[type="module"][src]');
  const loader = document.createElement('script');
  loader.id = 'arrival';
  const entry = script.getAttribute('src');
  loader.textContent = `${arrival}\n${loaderScript(entry, panels, modulesFrom(dirname(file), entry))}`;
  script.replaceWith(loader);
  // Rendering waits for the mark after this script, so the page is never painted in a language it then leaves. Waiting
  // for the script itself is not enough: it runs only once the stylesheets are there, and a frame painted in between
  // also missed the `pagereveal` that loads the module, which left the page dead.
  const arrived = document.createElement('template');
  arrived.id = 'arrived';
  loader.after(arrived);
  const expect = document.createElement('link');
  Object.assign(expect, { rel: 'expect', href: '#arrived' });
  expect.setAttribute('blocking', 'render');
  document.head.append(expect);
  if (page) addShareCard(document, page);
  writeFileSync(file, dom.serialize());
};
prerender(`${staging}/index.html`, (document, language) => renderPage(document, { language, panel: 0 }), { panels: PANEL_OF });
versionCv(`${staging}/index.html`, `href="${DELIVERY.cvPdf}"`, `href="${cvAddress}"`);
for (const page of PAGES) {
  prerender(`${staging}/${page.id}/index.html`, (document, language) => renderProjectPage(document, { language }, projectPage(page.id)), { page });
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
