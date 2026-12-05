// Screenshot a page at an exact viewport.
// usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [--theme dark|light] [--lang es|en]
//   A local file is served over HTTP from its folder, so its modules load: dist/index.html#formacion.
import { existsSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { launch, serve } from './browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: 'string' }, lang: { type: 'string' } }
});
const [target, output, size = '1366x768'] = positionals;
if (!target || !output || !/^\d+x\d+$/.test(size)) {
  console.error('usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [--theme dark|light] [--lang es|en]');
  process.exit(1);
}
const [file, hash = ''] = target.split('#');
const server = existsSync(file) ? await serve(dirname(file)) : null;
const url = server ? `${server.origin}/${basename(file)}${hash ? `#${hash}` : ''}` : target;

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
  server?.close();
}
