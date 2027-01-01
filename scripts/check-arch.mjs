import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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
  // A rule that depends on the moment is given it (R50): the caller reads the clock.
  if (/\bnew Date\(\s*\)|\bDate\.now\b|\bperformance\.now\b/.test(source)) throw new Error(`${file} reads the clock: core takes the moment it is given`);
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

// No module reaches itself through its imports: each layer can be read, and loaded, without what sits above it.
const importsOf = (file) => [...readFileSync(file, 'utf8').matchAll(/^(?:import|export)\b[^;']*?from '(\.[^']+)'/gm)].map(([, specifier]) => join(file, '..', specifier));
const acyclic = new Set();
function follow(file, path = []) {
  if (path.includes(file)) throw new Error(`import cycle: ${[...path.slice(path.indexOf(file)), file].join(' -> ')}`);
  if (acyclic.has(file)) return;
  for (const next of importsOf(file)) follow(next, [...path, file]);
  acyclic.add(file);
}
for (const file of [...coreFiles, ...uiFiles, ...entryPoints.map((name) => `src/${name}`), ...files('src/pages')]) follow(file);

// A page's data enters the browser only through its own entry point (R48): src/pages/<id>.mjs imports page-<id>.mjs, and no
// module of the UI, no other entry point and no script of the portfolio imports a page's data or the list of them all.
// ui/build.mjs runs on Node, where it prerenders every page.
const browserFiles = [...uiFiles.filter((file) => file !== `${uiDir}/build.mjs`), ...entryPoints.map((name) => `src/${name}`), ...files('src/pages')];
for (const file of browserFiles) {
  const own = /^src\/pages\/([\w-]+)\.mjs$/.exec(file)?.[1];
  for (const [, data] of readFileSync(file, 'utf8').matchAll(/from '[^']*\/core\/(pages|page-(?!parts\b)[\w-]+)\.mjs'/g)) {
    if (data !== `page-${own}`) throw new Error(`${file} imports ${data}.mjs: a page's data is loaded by its own entry point only`);
  }
}

// What the visitor types in Mate, Tinta y Disparate's live answer (R64) or in Curso Inicial's field (R53), does in Tareas
// Hogar's chore (R50) or in Turnero's room (R51), or moves in Pyzza!'s menu (R55) belongs to that page alone, and is neither
// stored nor sent.
for (const [name, page] of [['draft', 'disparate'], ['chore', 'tareas-hogar'], ['prices', 'pyzza'], ['month', 'curso-inicial'], ['room', 'turnero']]) {
  const own = `${uiDir}/${name}.mjs`;
  for (const file of browserFiles) {
    if (file !== `src/pages/${page}.mjs` && new RegExp(`from '[^']*(?<!/core)/${name}\\.mjs'`).test(readFileSync(file, 'utf8'))) throw new Error(`${file} imports ${own}: only its page loads it`);
  }
  // The row's own history is a list on the page, its pieces named `history-…`; the browser's is never touched.
  const code = readFileSync(own, 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const keeps = /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|cookie|location|history(?!-)|storage\.mjs)\b/.exec(code);
  if (keeps) throw new Error(`${own} uses ${keeps[1]}: what the visitor does there is neither stored nor sent`);
}

// The rules of the row, the costing, the timetable and the queue reach the browser with what uses them: the layouts, which every
// project page loads, do not import them. All but the row's also work out the data of their pages.
for (const [rules, own] of [['chore', 'chore'], ['costing', 'prices'], ['timetable', 'month'], ['queue', 'room']]) {
  for (const file of browserFiles.filter((name) => name !== `${uiDir}/${own}.mjs`)) {
    if (new RegExp(`from '[^']*/core/${rules}\\.mjs'`).test(readFileSync(file, 'utf8'))) throw new Error(`${file} imports core/${rules}.mjs: it loads with ui/${own}.mjs alone`);
  }
}
for (const [rules, page] of [['costing', 'pyzza'], ['timetable', 'curso-inicial'], ['queue', 'turnero']]) {
  const importers = coreFiles.filter((file) => readFileSync(file, 'utf8').includes(`from './${rules}.mjs'`));
  if (importers.join() !== `${coreDir}/page-${page}.mjs`) throw new Error(`core/${rules}.mjs is imported by [${importers}]: its page's data only`);
}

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
