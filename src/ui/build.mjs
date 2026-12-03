import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { BUILD, DELIVERY } from '../core/rules.mjs';

rmSync(BUILD.outputDir, { recursive: true, force: true });
mkdirSync(`${BUILD.outputDir}/src`, { recursive: true });
cpSync('index.html', `${BUILD.outputDir}/index.html`);
cpSync('src', `${BUILD.outputDir}/src`, { recursive: true });
cpSync(DELIVERY.cvPdf, `${BUILD.outputDir}/${DELIVERY.cvPdf}`);
cpSync(DELIVERY.cvHtml, `${BUILD.outputDir}/${DELIVERY.cvHtml}`);
cpSync('assets', `${BUILD.outputDir}/assets`, { recursive: true });
writeFileSync(`${BUILD.outputDir}/CNAME`, `${BUILD.cname}\n`);
console.log(`${BUILD.outputDir}/ listo`);
