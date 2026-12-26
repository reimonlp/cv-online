import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { DELIVERY, LANGUAGES } from '../src/core/rules.mjs';

const temporary = 'tmp/cv.generated.pdf';

mkdirSync('tmp', { recursive: true });
for (const language of LANGUAGES) {
  const [source, output] = [DELIVERY.cvHtml[language], DELIVERY.cvPdf[language]];
  execFileSync('chromium', [
    '--headless',
    '--no-sandbox',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${temporary}`,
    `file://${process.cwd()}/${source}`
  ], { stdio: 'inherit' });

  renameSync(temporary, output);
  console.log(`${output} regenerado desde ${source}`);
}
