// Screenshot pages at exact viewports, all in one browser session.
// usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [<file|url> <out.png> [WIDTHxHEIGHT]]... [--theme dark|light] [--lang es|en]
//   A local file is served over HTTP from its folder, so its modules load: dist/index.html#formacion.
//   Several captures in one call share one Chromium: launching it per capture costs time and memory.
import { existsSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { launch, serve, SETTLE } from './browser.mjs';

const USAGE = 'usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [<file|url> <out.png> [WIDTHxHEIGHT]]... [--theme dark|light] [--lang es|en]';
const SIZE = /^\d+x\d+$/;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: 'string' }, lang: { type: 'string' } }
});

// <target> <output> and an optional size, repeated.
const shots = [];
for (let index = 0; index < positionals.length;) {
  const [target, output] = positionals.slice(index, index + 2);
  if (!target || !output || SIZE.test(target) || SIZE.test(output)) {
    console.error(USAGE);
    process.exit(1);
  }
  const size = SIZE.test(positionals[index + 2] ?? '') ? positionals[index + 2] : '1366x768';
  shots.push({ target, output, size });
  index += size === positionals[index + 2] ? 3 : 2;
}
if (!shots.length) {
  console.error(USAGE);
  process.exit(1);
}

const servers = new Map();
async function urlOf(target) {
  const [file, hash = ''] = target.split('#');
  if (!existsSync(file)) return target;
  const folder = resolve(dirname(file));
  if (!servers.has(folder)) servers.set(folder, await serve(folder));
  return `${servers.get(folder).origin}/${basename(file)}${hash ? `#${hash}` : ''}`;
}

// The same page at another panel or size needs no reload: resize, scroll to the panel and let the
// images the new size picks arrive. Reloading per capture is what made a batch slow.
const tab = await launch();
let loaded = '';
try {
  await tab.prefer({ theme: values.theme, language: values.lang });
  for (const { target, output, size } of shots) {
    await tab.viewport(size);
    const url = await urlOf(target);
    const [page, hash = ''] = url.split('#');
    if (page === loaded) {
      await tab.evaluate(`(() => { const panel = ${JSON.stringify(hash)} && document.getElementById(${JSON.stringify(hash)});
        history.replaceState(null, '', ${hash ? JSON.stringify(`#${hash}`) : 'location.pathname'});
        panel ? panel.scrollIntoView({ behavior: 'instant', block: 'start' }) : scrollTo({ top: 0, behavior: 'instant' }); })()`);
      await tab.evaluate(SETTLE);
    } else {
      await tab.open(url);
      loaded = page;
    }
    // The address hash scrolls after load; give it and any entrance transition a moment.
    await new Promise((done) => setTimeout(done, 400));
    writeFileSync(output, await tab.screenshot());
    console.log(`${output} ${size}`);
  }
} finally {
  await tab.close();
  for (const server of servers.values()) server.close();
}
