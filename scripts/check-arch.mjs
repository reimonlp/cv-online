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
}

let uiImportsCore = false;
for (const file of uiFiles) {
  const source = readFileSync(file, 'utf8');
  if (source.includes('../core/')) uiImportsCore = true;
}
if (!uiImportsCore) throw new Error('UI does not consume core');

console.log(`arquitectura OK: ${coreFiles.length} módulos core sin IO, UI depende de core`);
