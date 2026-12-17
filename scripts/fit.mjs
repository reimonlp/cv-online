// Checks that every panel fits one screen (R14) and that no project page scrolls sideways (R48),
// without running the whole browser QA.
// usage: npm run fit -- [url] [--size 390x844]... [--lang es|en] [--panels]
//   With no url it serves dist/ (run npm run build first). Without --size it checks every FIT_SIZES
//   entry; without --lang, both languages. --panels prints how far down each panel's content reaches.
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { PAGES } from '../src/core/pages.mjs';
import { BUILD, FIT_SIZES, LANGUAGES } from '../src/core/rules.mjs';
import { FIT_MEASURE, fitProblems, launch, serve } from './browser.mjs';

// What a project page shows past the sides of the screen. The page clips the bleed of its background,
// so the scroll width alone would hide content cut at the edge: each element is measured.
const PAGE_OVERFLOW = `(() => {
  const past = [...document.body.querySelectorAll('*')].filter((element) => {
    if (element.matches('.grid-bg, .leaf') || element.closest('.sr-only')) return false;
    const box = element.getBoundingClientRect();
    return box.width && (box.right > innerWidth + 1 || box.left < -1);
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

if (!positionals[0] && !existsSync(`${BUILD.outputDir}/index.html`)) throw new Error(`${BUILD.outputDir}/index.html missing; run npm run build first`);
const server = positionals[0] ? null : await serve(BUILD.outputDir);
const url = positionals[0] ?? `${server.origin}/`;
const tab = await launch();
let failed = 0;
try {
  for (const language of languages) {
    await tab.prefer({ language });
    for (const size of sizes) {
      await tab.viewport(size);
      await tab.open(url);
      const fit = await tab.evaluate(FIT_MEASURE);
      const problems = fitProblems(fit);
      failed += problems.length;
      console.log(`${size} ${language} ${problems.length ? `FAIL ${problems.join('; ')}` : 'OK'}`);
      if (values.panels) {
        for (const panel of fit.panels) console.log(`  ${panel.id.padEnd(14)} ${panel.used}/${panel.height}px of ${fit.screen}`);
      }
      for (const { id } of PAGES) {
        await tab.open(new URL(`${id}/`, url).href);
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
