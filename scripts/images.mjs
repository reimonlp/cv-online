// Writes the narrower copies IMAGES declares, next to each original in assets/site/.
// Needs ImageMagick (`magick`). Run after replacing or adding a large image.
import { execFileSync } from 'node:child_process';
import { IMAGES } from '../src/core/rules.mjs';

for (const [file, { width, variants }] of Object.entries(IMAGES)) {
  const source = `assets/site/${file}`;
  const actual = Number(execFileSync('magick', ['identify', '-format', '%w', source], { encoding: 'utf8' }));
  if (actual !== width) throw new Error(`${source} is ${actual}px wide; IMAGES says ${width}`);
  for (const variant of variants) {
    const target = source.replace(/\.webp$/, `-${variant}.webp`);
    execFileSync('magick', [source, '-resize', `${variant}x`, '-quality', '78', '-define', 'webp:method=6', target]);
    console.log(`${target} ${variant}px`);
  }
}
