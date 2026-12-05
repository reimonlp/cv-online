// Screenshots a git ref and the working tree side by side, without touching the working tree.
// usage: npm run compare -- <ref> <out.png> [WIDTHxHEIGHT] [--panel id] [--theme dark|light] [--lang es|en]
//   The ref is exported into a temporary folder and built there; the working tree is rebuilt into dist/.
//   Wide screens stack before above after; narrow ones put them side by side. Needs ImageMagick.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { BUILD } from '../src/core/rules.mjs';
import { launch, serve } from './browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { panel: { type: 'string' }, theme: { type: 'string' }, lang: { type: 'string' } }
});
const [ref, output, size = '1440x900'] = positionals;
if (!ref || !output || !/^\d+x\d+$/.test(size)) {
  console.error('usage: npm run compare -- <ref> <out.png> [WIDTHxHEIGHT] [--panel id] [--theme dark|light] [--lang es|en]');
  process.exit(1);
}

const build = (cwd) => execFileSync(process.execPath, ['src/ui/build.mjs'], { cwd, stdio: 'ignore' });
const work = mkdtempSync(join(tmpdir(), 'cv-compare-'));
const before = join(work, 'before');
const servers = [];
const tab = await launch();
try {
  execFileSync('sh', ['-c', `mkdir -p "${before}" && git archive "$1" | tar -x -C "${before}"`, 'sh', ref], { stdio: ['ignore', 'ignore', 'inherit'] });
  build(before);
  build(process.cwd());

  await tab.viewport(size);
  await tab.prefer({ theme: values.theme, language: values.lang });
  const shots = [];
  for (const [name, folder] of [['before', join(before, BUILD.outputDir)], ['after', BUILD.outputDir]]) {
    const server = await serve(folder);
    servers.push(server);
    await tab.open(`${server.origin}/${values.panel ? `#${values.panel}` : ''}`);
    await new Promise((done) => setTimeout(done, 400));
    const file = join(work, `${name}.png`);
    writeFileSync(file, await tab.screenshot());
    shots.push(file);
  }
  const [width, height] = size.split('x').map(Number);
  const joined = spawnSync('magick', [...shots, width > height ? '-append' : '+append', output], { stdio: 'inherit' });
  if (joined.status !== 0) throw new Error('ImageMagick (magick) could not join the screenshots');
  console.log(`${output}: ${ref} ${width > height ? 'above' : 'left'}, working tree ${width > height ? 'below' : 'right'}, ${size}`);
} finally {
  await tab.close();
  servers.forEach((server) => server.close());
  rmSync(work, { recursive: true, force: true });
}
