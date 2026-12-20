// Checks the built site without a browser: no page shows a JavaScript value turned into text
// ("[object HTMLParagraphElement]", "undefined", "NaN"), and every relative link of the HTML and CSS
// reaches a file of dist/.
// usage: npm run check:dist   (builds first; `node scripts/check-dist.mjs [dir]` checks a built folder)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BUILD } from '../src/core/rules.mjs';

const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]));

const STRINGIFIED = /\[object \w+\]|\bundefined\b|\bNaN\b/g;
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

// The text a visitor reads: tags, scripts, styles and comments removed.
const pageText = (html) => html
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]*>/g, ' ');

const htmlLinks = (html) => [
  ...[...html.matchAll(/\s(?:src|href)="([^"]*)"/g)].map(([, link]) => link),
  ...[...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap(([, set]) => set.split(',').map((entry) => entry.trim().split(/\s+/)[0])),
  ...cssLinks(html)
];
const cssLinks = (css) => [...css.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/g)].map(([, , link]) => link);

const reaches = (site, from, link) => {
  const path = decodeURI(link.replace(/[?#].*$/, ''));
  const target = path.startsWith('/') ? join(site, path) : resolve(dirname(from), path);
  return existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
};

export function distProblems(site = BUILD.outputDir) {
  const problems = [];
  for (const file of files(site)) {
    const name = relative(site, file);
    const html = file.endsWith('.html');
    if (!html && !file.endsWith('.css')) continue;
    const text = readFileSync(file, 'utf8');
    if (html) for (const [shown] of pageText(text).matchAll(STRINGIFIED)) problems.push(`${name}: shows "${shown}"`);
    for (const link of new Set(html ? htmlLinks(text) : cssLinks(text))) {
      if (link && !EXTERNAL.test(link) && !reaches(site, file, link)) problems.push(`${name}: ${link} does not exist`);
    }
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = distProblems(process.argv[2] ?? BUILD.outputDir);
  for (const problem of problems) console.error(problem);
  console.log(problems.length ? `check:dist FAIL (${problems.length})` : 'check:dist OK');
  process.exitCode = problems.length ? 1 : 0;
}
