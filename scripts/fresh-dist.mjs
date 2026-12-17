// Guards the scripts that look at the built site: a dist/ built from other sources shows the wrong
// page, and a screenshot or a check of it proves nothing.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { PAGES } from '../src/core/pages.mjs';
import { BUILD, DELIVERY } from '../src/core/rules.mjs';

const files = (root, dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }) : [])
  .flatMap((entry) => (entry.isDirectory() ? files(root, join(dir, entry.name)) : [join(dir, entry.name)]));

// The build only adds a content version to the code URLs of the pages and modules.
const content = (file) => {
  const bytes = readFileSync(file);
  return /\.(?:html|mjs)$/.test(file) ? Buffer.from(bytes.toString('utf8').replace(/\?v=[0-9a-f]{10}(?=["'])/g, '')) : bytes;
};

// The files that differ between the sources and the built site: changed, missing or left over.
export function staleFiles(source = '.', site = BUILD.outputDir) {
  const single = ['index.html', ...PAGES.map((page) => `${page.id}/index.html`), DELIVERY.cvPdf, DELIVERY.cvHtml];
  const all = new Set([...single, ...['src', 'assets'].flatMap((dir) => [...files(source, dir), ...files(site, dir)])]);
  return [...all].filter((file) => {
    const [from, to] = [join(source, file), join(site, file)];
    return !existsSync(from) || !existsSync(to) || !content(from).equals(content(to));
  });
}

export function assertFreshDist() {
  if (!existsSync(join(BUILD.outputDir, 'index.html'))) throw new Error(`${BUILD.outputDir}/index.html missing; run npm run build first`);
  const stale = staleFiles();
  if (stale.length) throw new Error(`${BUILD.outputDir}/ is not built from the current sources (${stale.slice(0, 3).join(', ')}${stale.length > 3 ? ` and ${stale.length - 3} more` : ''}); run npm run build first`);
}

export const inDist = (file) => resolve(file).startsWith(resolve(BUILD.outputDir) + sep);
