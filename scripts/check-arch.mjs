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

console.log(`arquitectura OK: ${coreFiles.length} módulos core sin IO, UI depende de core`);
