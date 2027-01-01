// Checks that every panel fits one screen (R14) and that no project page scrolls sideways (R48),
// without running the whole browser QA.
// usage: npm run fit -- [url] [--size 390x844]... [--lang es|en] [--panels]
//   With no url it serves dist/ (run npm run build first). Without --size it checks every FIT_SIZES
//   entry; without --lang, both languages. --panels prints how far down each panel's content reaches.
import { parseArgs } from 'node:util';
import { PAGES } from '../src/core/pages.mjs';
import { pagePath } from '../src/core/addresses.mjs';
import { BUILD, FIT_SIZES, LANGUAGES } from '../src/core/rules.mjs';
import { FIT_MEASURE, fitProblems, launch, serve } from './browser.mjs';
import { assertFreshDist } from './fresh-dist.mjs';

// What a project page shows past the sides of the screen. The page clips the bleed of its background,
// so the scroll width alone would hide content cut at the edge: each element is measured, except what sits
// in a strip that scrolls sideways, which the visitor reaches; the strip itself is measured. Two more of Pyzza! (R55):
// the hero's pizza runs off the right edge on purpose, and a portion's photo is cut by its wedge, so its box is wider than
// what shows; the crust over it is measured. And Turnero's (R51): the kiosk photo is cut at the sides of the screen, its rows
// of queues with it; the English names written on them are measured.
const PAGE_OVERFLOW = `(() => {
  const inStrip = (element) => {
    for (let up = element.parentElement; up && up !== document.body; up = up.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(up).overflowX)) return true;
    }
    return false;
  };
  const past = [...document.body.querySelectorAll('*')].filter((element) => {
    if (element.closest('.sr-only, .pz-served') || element.matches('.pz-portion, .pz-portion image, .tn-photo img, .tn-queues, .tn-queues button')) return false;
    const box = element.getBoundingClientRect();
    return box.width && (box.right > innerWidth + 1 || box.left < -1) && !inStrip(element);
  });
  const wide = document.documentElement.scrollWidth > innerWidth ? ['horizontal scroll'] : [];
  return wide.concat(past.slice(0, 3).map((element) => element.tagName.toLowerCase() + '.' + (element.getAttribute('class') ?? '') + ' is past the screen'));
})()`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { size: { type: 'string', multiple: true }, lang: { type: 'string' }, panels: { type: 'boolean' } }
});
const sizes = values.size ?? FIT_SIZES;
const languages = values.lang ? [values.lang] : LANGUAGES;

if (!positionals[0]) assertFreshDist();
const server = positionals[0] ? null : await serve(BUILD.outputDir);
const url = positionals[0] ?? `${server.origin}/`;
const tab = await launch();
let failed = 0;
try {
  for (const language of languages) {
    for (const size of sizes) {
      await tab.viewport(size);
      await tab.open(new URL(pagePath(language), url).href);
      const fit = await tab.evaluate(FIT_MEASURE);
      const problems = fitProblems(fit);
      failed += problems.length;
      console.log(`${size} ${language} ${problems.length ? `FAIL ${problems.join('; ')}` : 'OK'}`);
      if (values.panels) {
        for (const panel of fit.panels) console.log(`  ${panel.id.padEnd(14)} ${panel.used}/${panel.height}px of ${fit.screen}`);
      }
      for (const { id } of PAGES) {
        await tab.open(new URL(pagePath(language, id), url).href);
        const past = await tab.evaluate(PAGE_OVERFLOW);
        failed += past.length;
        console.log(`${size} ${language} ${id}/ ${past.length ? `FAIL ${past.join('; ')}` : 'OK'}`);
      }
    }
  }
} finally {
  await tab.close();
  server?.close();
}
process.exitCode = failed ? 1 : 0;
