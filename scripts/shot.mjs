// Screenshot pages at exact viewports, all in one browser session.
// usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [<file|url> <out.png> [WIDTHxHEIGHT]]... [--lang es|en]
//   A local file is served over HTTP from its folder, so its modules load: dist/index.html#formacion.
//   A project page is served from the site it belongs to: dist/bdd-pipeline/index.html#how-title.
//   The site's pages live under their language: dist/index.html and dist/menu/index.html mean the one of --lang (es).
//   Several captures in one call share one Chromium: launching it per capture costs time and memory.
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { BUILD, DEFAULT_LANGUAGE, LANGUAGES } from '../src/core/rules.mjs';
import { launch, serve, SETTLE } from './browser.mjs';
import { assertFreshDist, inDist } from './fresh-dist.mjs';

const USAGE = 'usage: npm run shot -- <file|url> <out.png> [WIDTHxHEIGHT] [<file|url> <out.png> [WIDTHxHEIGHT]]... [--lang es|en]';
const SIZE = /^\d+x\d+$/;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { lang: { type: 'string' } }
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

if (shots.some(({ target }) => inDist(target.split('#')[0]))) assertFreshDist();

const servers = new Map();
async function urlOf(target) {
  const [named, hash = ''] = target.split('#');
  if (!existsSync(named)) return target;
  const inside = relative(BUILD.outputDir, named);
  const page = inDist(named) && inside.endsWith('index.html') && !LANGUAGES.includes(inside.split(sep)[0]);
  const file = page ? join(BUILD.outputDir, values.lang ?? DEFAULT_LANGUAGE, inside) : named;
  // A page's folder holds no src/ of its own: the modules are at the root of the site it belongs to.
  const own = resolve(dirname(file));
  const folder = [own, dirname(own), dirname(dirname(own))].find((dir) => existsSync(join(dir, 'src'))) ?? own;
  if (!servers.has(folder)) servers.set(folder, await serve(folder));
  return `${servers.get(folder).origin}/${relative(folder, resolve(file))}${hash ? `#${hash}` : ''}`;
}

// The same page at another panel or size needs no reload: resize, scroll to the panel and let the
// images the new size picks arrive. Reloading per capture is what made a batch slow.
const tab = await launch();
let loaded = '';
try {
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
