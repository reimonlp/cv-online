// Retakes the Germinator screenshots (*-mobile.webp) from the live cockpit on the home network,
// read-only: it opens each view by its address and never clicks. 390x844 at 3 device pixels per
// CSS pixel, so the viewer can show them in detail; then rebuilds the page copies.
// usage: node scripts/captures/germinator.mjs [base url, default http://indoor.local]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch } from '../browser.mjs';

const BASE = process.argv[2] ?? 'http://indoor.local';
const VIEWS = {
  clima: '/clima',
  plantas: '/plantas',
  energia: '/energia',
  asesor: '/asesor',
  'clima-historial': '/clima/historial',
  'plantas-historial': '/plantas/historial'
};
// Live data arrives over a socket after load; this lets the first readings land.
const LIVE_DATA_MS = 3500;

const work = mkdtempSync(join(tmpdir(), 'cv-germinator-'));
const tab = await launch();
try {
  await tab.viewport('390x844', 3);
  for (const [name, path] of Object.entries(VIEWS)) {
    await tab.open(`${BASE}${path}`);
    await new Promise((done) => setTimeout(done, LIVE_DATA_MS));
    const png = join(work, `${name}.png`);
    writeFileSync(png, await tab.screenshot());
    execFileSync('magick', [png, '-quality', '82', '-define', 'webp:method=6', `assets/site/${name}-mobile.webp`]);
    console.log(`assets/site/${name}-mobile.webp from ${BASE}${path}`);
  }
} finally {
  await tab.close();
  rmSync(work, { recursive: true, force: true });
}
execFileSync('npm', ['run', '-s', 'images'], { stdio: 'inherit' });
