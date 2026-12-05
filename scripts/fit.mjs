// Checks that every panel fits one screen (R14) without running the whole browser QA.
// usage: npm run fit -- [url] [--size 390x844]... [--lang es|en] [--panels]
//   With no url it serves dist/ (run npm run build first). Without --size it checks every FIT_SIZES
//   entry; without --lang, both languages. --panels prints how far down each panel's content reaches.
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { BUILD, FIT_SIZES, LANGUAGES } from '../src/core/rules.mjs';
import { FIT_MEASURE, fitProblems, launch, serve } from './browser.mjs';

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
    }
  }
} finally {
  await tab.close();
  server?.close();
}
process.exitCode = failed ? 1 : 0;
