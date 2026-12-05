// Screenshot a page at an exact viewport.
// usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [--theme dark|light] [--lang es|en]
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { launch } from './browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: 'string' }, lang: { type: 'string' } }
});
const [target, output, size = '1366x768'] = positionals;
if (!target || !output || !/^\d+x\d+$/.test(size)) {
  console.error('usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [--theme dark|light] [--lang es|en]');
  process.exit(1);
}
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;

const tab = await launch();
try {
  await tab.viewport(size);
  await tab.prefer({ theme: values.theme, language: values.lang });
  await tab.open(url);
  // The address hash scrolls after load; give it and any entrance transition a moment.
  await new Promise((done) => setTimeout(done, 400));
  writeFileSync(output, await tab.screenshot());
  console.log(`${output} ${size}`);
} finally {
  await tab.close();
}
