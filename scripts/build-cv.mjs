import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';

const source = 'cv.html';
const output = 'cv.pdf';
const temporary = 'tmp/cv.generated.pdf';

mkdirSync('tmp', { recursive: true });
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
