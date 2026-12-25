// Captures the 1200x630 image that a shared link shows: the hero for the portfolio, the first screen for each project page.
// usage: npm run og   (run npm run build first, and again after, as the images are part of the site)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PAGES } from '../src/core/pages.mjs';
import { BUILD } from '../src/core/rules.mjs';
import { cardOf } from '../src/ui/share.mjs';
import { launch, serve } from './browser.mjs';
import { assertFreshDist } from './fresh-dist.mjs';

assertFreshDist();
mkdirSync('assets/og', { recursive: true });
const folder = mkdtempSync(join(tmpdir(), 'cv-og-'));
const server = await serve(BUILD.outputDir);
const tab = await launch();
try {
  await tab.viewport('1200x630');
  for (const [path, output] of [['', 'assets/og-image.jpg'], ...PAGES.map((page) => [`${page.id}/`, cardOf(page.id)])]) {
    await tab.open(`${server.origin}/${path}`);
    // Controls say nothing in a picture.
    await tab.evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>.corner-controls, .topbar > *, .progress { visibility: hidden !important; }</style>')`);
    await new Promise((done) => setTimeout(done, 800));
    const png = join(folder, 'card.png');
    writeFileSync(png, await tab.screenshot());
    execFileSync('magick', [png, '-quality', '86', output]);
    console.log(output);
  }
} finally {
  await tab.close();
  server.close();
  rmSync(folder, { recursive: true, force: true });
}
