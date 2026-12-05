// Screenshots of Cinema CEFI, the weekly film vote, at twice the CSS pixels so the viewer can show
// them up close. Run through cine.sh, which starts the app with sample votes.
// usage: node scripts/captures/cine.mjs <app url> <out dir>
import { writeFileSync } from 'node:fs';
import { launch } from '../browser.mjs';

const [app, out] = process.argv.slice(2);
if (!app || !out) {
  console.error('usage: node scripts/captures/cine.mjs <app url> <out dir>');
  process.exit(1);
}

// One screen each, as a visitor saw it: the cinema photo behind the page is as wide as the window
// and ends below a page taller than that, so whole-page captures would show a black band.
const SIZE = '1440x900';
const SCALE = 2;
const settle = (ms = 3000) => new Promise((done) => setTimeout(done, ms));

const tab = await launch();
try {
  // The film page is reached from the poster grid, whose links carry each film's id and slug.
  await tab.viewport(SIZE, SCALE);
  await tab.open(`${app}/peliculas`);
  await settle();
  const film = await tab.evaluate(`[...document.querySelectorAll('.movie a')].map((a) => a.pathname).find((path) => /Matrix/.test(path))`);

  // The film page embeds its YouTube trailer, which takes longer to show its cover.
  for (const [name, path, wait] of [
    ['peliculas', '/peliculas'],
    ['pelicula', film, 8000],
    ['resultados', '/resultados'],
    ['estadisticas', '/estadisticas'],
    ['metodologia', '/']
  ]) {
    await tab.open(`${app}${path}`);
    await settle(wait);
    writeFileSync(`${out}/${name}.png`, await tab.screenshot());
    console.log(name, await tab.evaluate('location.pathname'));
  }
} finally {
  await tab.close();
}
