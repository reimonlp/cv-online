// Guards the scripts that look at the built site: a dist/ built from other sources shows the wrong
// page, and a screenshot or a check of it proves nothing.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { PAGES } from '../src/core/pages.mjs';
import { pagePath } from '../src/core/addresses.mjs';
import { BUILD, DELIVERY, LANGUAGES } from '../src/core/rules.mjs';

const files = (root, dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : [])
  .flatMap((entry) => (entry.isDirectory() ? files(root, join(dir, entry.name)) : [join(dir, entry.name)]));

// The sources of the pages, and the pages the build prerenders from them (§7), one for each language.
const IDS = ['', ...PAGES.map((page) => page.id)];
const SOURCES = IDS.map((id) => join(id, 'index.html'));
const PRERENDERED = LANGUAGES.flatMap((language) => IDS.map((id) => join(pagePath(language, id), 'index.html')));

// The content version of the sources, as src/ui/build.mjs computes it: the pages and every file under src/.
export function sourceVersion(source = '.') {
  const hash = createHash('sha256');
  for (const file of [...SOURCES, ...files(source, 'src').sort()]) hash.update(file).update(readFileSync(join(source, file)));
  return hash.digest('hex').slice(0, 10);
}

// Besides prerendering the pages, the build only adds a content version to the code URLs of the modules.
const content = (file) => {
  const bytes = readFileSync(file);
  return file.endsWith('.mjs') ? Buffer.from(bytes.toString('utf8').replace(/\?v=[0-9a-f]{10}(?=["'])/g, '')) : bytes;
};
// A prerendered page is fresh when every code URL it holds carries the version of the current sources; the CV's link has
// a version of its own, and cv.pdf is compared byte by byte below.
const versionsOf = (file) => [...readFileSync(file, 'utf8').matchAll(/(?<!cv\.pdf)\?v=([0-9a-f]{10})(?=["'])/g)].map(([, version]) => version);
const carries = (file, version) => {
  const versions = versionsOf(file);
  return versions.length > 0 && versions.every((found) => found === version);
};

// The files that differ between the sources and the built site: changed, missing or left over.
export function staleFiles(source = '.', site = BUILD.outputDir) {
  const version = sourceVersion(source);
  const single = [DELIVERY.cvPdf, DELIVERY.cvHtml, '404.html'];
  const all = new Set([...single, ...['src', 'assets'].flatMap((dir) => [...files(source, dir), ...files(site, dir)])]);
  const pages = PRERENDERED.filter((file) => !existsSync(join(site, file)) || !carries(join(site, file), version));
  return [...pages, ...SOURCES.filter((file) => !existsSync(join(site, file))), ...[...all].filter((file) => {
    const [from, to] = [join(source, file), join(site, file)];
    return !existsSync(from) || !existsSync(to) || !content(from).equals(content(to));
  })];
}

export function assertFreshDist() {
  if (!existsSync(join(BUILD.outputDir, 'index.html'))) throw new Error(`${BUILD.outputDir}/index.html missing; run npm run build first`);
  const stale = staleFiles();
  if (stale.length) throw new Error(`${BUILD.outputDir}/ is not built from the current sources (${stale.slice(0, 3).join(', ')}${stale.length > 3 ? ` and ${stale.length - 3} more` : ''}); run npm run build first`);
}

export const inDist = (file) => resolve(file).startsWith(resolve(BUILD.outputDir) + sep);
