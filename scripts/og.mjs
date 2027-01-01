// Captures the 1200x630 image that a shared link shows: the hero for the portfolio, the first screen for each project page, in each language.
// usage: npm run og [-- assets/og/en/]   (a piece of the path picks some images; run npm run build first, and again after, as the images are part of the site)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { PAGES } from '../src/core/pages.mjs';
import { pagePath } from '../src/core/addresses.mjs';
import { BUILD, LANGUAGES } from '../src/core/rules.mjs';
import { cardOf } from '../src/ui/share.mjs';
import { launch, serve } from './browser.mjs';
import { assertFreshDist } from './fresh-dist.mjs';

assertFreshDist();
const folder = mkdtempSync(join(tmpdir(), 'cv-og-'));
const server = await serve(BUILD.outputDir);
const tab = await launch();
try {
  await tab.viewport('1200x630');
  const cards = LANGUAGES.flatMap((language) => ['', ...PAGES.map((page) => page.id)].map((id) => [pagePath(language, id), cardOf(id, language)]));
  for (const [path, output] of cards.filter(([, file]) => !process.argv[2] || file.includes(process.argv[2]))) {
    mkdirSync(dirname(output), { recursive: true });
    await tab.open(`${server.origin}/${path}`);
    // Controls say nothing in a picture, and the foot of the card would cut the Turnero's line under its ticket in half.
    await tab.evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>.corner-controls, .topbar > *, .progress, .tn-yours ~ * { visibility: hidden !important; }</style>')`);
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
