import { readFileSync, readdirSync } from 'node:fs';

const coreDir = 'src/core';
const uiDir = 'src/ui';
const files = (dir) => readdirSync(dir).map((name) => `${dir}/${name}`);
const coreFiles = files(coreDir).filter((file) => file.endsWith('.mjs'));
const uiFiles = files(uiDir).filter((file) => file.endsWith('.mjs'));
const forbidden = ['jsdom', 'document.', 'window.', 'fetch(', 'localStorage'];

for (const file of coreFiles) {
  const source = readFileSync(file, 'utf8');
  for (const token of forbidden) {
    if (source.includes(token)) throw new Error(`${file} contains ${token}: core must stay free of IO`);
  }
  if (source.includes('../ui/') || source.includes('../../acceptance/')) {
    throw new Error(`${file} imports from outside core`);
  }
  // Core modules import only their siblings: no entry point, no package, no Node built-in.
  for (const [, specifier] of source.matchAll(/^import .* from '([^']+)'/gm)) {
    if (!/^\.\/[\w-]+\.mjs$/.test(specifier)) throw new Error(`${file} imports ${specifier}: core imports only sibling core modules`);
  }
}

let uiImportsCore = false;
for (const file of uiFiles) {
  const source = readFileSync(file, 'utf8');
  if (source.includes('../core/')) uiImportsCore = true;
}
// The entry points (src/*.mjs) sit above the UI: nothing in the UI or the core imports them.
const entryPoints = readdirSync('src').filter((name) => name.endsWith('.mjs'));
for (const file of [...uiFiles, ...coreFiles]) {
  const source = readFileSync(file, 'utf8');
  for (const entry of entryPoints) {
    if (new RegExp(`from '(\\.\\./)+${entry.replace('.', '\\.')}'`).test(source)) throw new Error(`${file} imports the entry point ${entry}`);
  }
}
if (!uiImportsCore) throw new Error('UI does not consume core');

// The core names the pictures (IMAGES, and the data of panels and pages); the UI draws the ones it is handed. A module
// or a stylesheet of the UI that names one would keep drawing it after the core had moved to another file.
const { IMAGES } = await import('../src/core/rules.mjs');
for (const file of files(uiDir)) {
  const source = readFileSync(file, 'utf8');
  for (const picture of Object.keys(IMAGES)) {
    if (new RegExp(`(?<![\\w-])${picture.replace(/\.webp$/, '')}(-\\d+)?\\.webp`).test(source)) throw new Error(`${file} names ${picture}: the core names the pictures`);
  }
}

// Every project page the core declares has a layout in the UI, and the UI draws no other: a page without one
// could not be rendered, and a layout without a page would be dead code.
const { PAGES } = await import('../src/core/pages.mjs');
const registry = /const LAYOUTS = \{\n([\s\S]*?)\n\};/.exec(readFileSync(`${uiDir}/project.mjs`, 'utf8'))?.[1] ?? '';
const drawn = [...registry.matchAll(/^ {2}'?([\w-]+)'?:/gm)].map(([, id]) => id).sort();
const declared = PAGES.map((page) => page.id).sort();
if (drawn.join() !== declared.join()) throw new Error(`${uiDir}/project.mjs draws layouts for [${drawn}] but core declares [${declared}]`);

// A panel and its page share transition names (R59) only when there is a page to receive them:
// the panels styles.css names while `.flowing` are exactly those the core's pages return to.
const shared = [...readFileSync(`${uiDir}/styles.css`, 'utf8').matchAll(/#([\w-]+)\.flowing [^{}]*\{ view-transition-name:/g)].map(([, id]) => id);
const named = [...new Set(shared)].sort();
const travelling = PAGES.map((page) => page.back.href.split('#')[1]).sort();
if (named.join() !== travelling.join()) throw new Error(`${uiDir}/styles.css shares names for the panels [${named}] but core has pages for [${travelling}]`);

console.log(`arquitectura OK: ${coreFiles.length} módulos core sin IO, UI depende de core`);
