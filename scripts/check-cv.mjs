import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PROFILE } from '../src/core/content.mjs';
import { CONTACT, DELIVERY } from '../src/core/rules.mjs';

const run = (command, args) => execFileSync(command, args, { encoding: 'utf8' });
const trackedTextFiles = () => run('git', ['-c', 'core.quotepath=false', 'ls-files', '-z', '*.mjs', '*.ts', '*.md', '*.feature', '*.html'])
  .split('\0').filter(Boolean);

function checkCanonicalFacts() {
  if (CONTACT.email !== PROFILE.email) {
    throw new Error(`CONTACT.email (${CONTACT.email}) no coincide con PROFILE.email (${PROFILE.email})`);
  }
  if (CONTACT.github !== PROFILE.github) {
    throw new Error(`CONTACT.github (${CONTACT.github}) no coincide con PROFILE.github (${PROFILE.github})`);
  }

  const emailPattern = /[A-Za-z0-9._%+-]+@reimon\.dev/gi;
  for (const file of trackedTextFiles()) {
    const text = readFileSync(file, 'utf8');
    for (const match of text.match(emailPattern) ?? []) {
      if (match !== PROFILE.email) {
        throw new Error(`${file} tiene ${match}; la fuente canónica es ${PROFILE.email}`);
      }
    }
  }
}

function checkPrintSource() {
  const html = readFileSync('cv.html', 'utf8');
  for (const fact of [PROFILE.name, PROFILE.email, '221 303-9396', 'github.com/neurohogar']) {
    if (!html.includes(fact)) throw new Error(`cv.html no contiene ${fact}`);
  }
  if (html.includes('[completar')) throw new Error('cv.html tiene campos [completar]');
}

function checkDistribution() {
  if (!existsSync('dist/index.html')) return;
  for (const file of [DELIVERY.cvPdf, DELIVERY.cvHtml]) {
    if (!existsSync(`dist/${file}`)) throw new Error(`dist no contiene ${file}; corré npm run build`);
  }
  if (!readFileSync(`dist/${DELIVERY.cvPdf}`).equals(readFileSync(DELIVERY.cvPdf))) {
    throw new Error('dist/cv.pdf no es el cv.pdf construido');
  }
}

function checkPdf() {
  const info = run('pdfinfo', ['cv.pdf']);
  const pages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1] ?? 0);
  const size = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
  if (pages !== 2) throw new Error(`cv.pdf tiene ${pages} páginas; se esperan 2`);
  if (!size || Number(size[1]) < 590 || Number(size[1]) > 600 || Number(size[2]) < 836 || Number(size[2]) > 846) {
    throw new Error('cv.pdf no es A4 portrait');
  }

  const text = run('pdftotext', ['cv.pdf', '-']);
  for (const fact of [PROFILE.name, PROFILE.email, '221 303-9396', 'github.com/neurohogar']) {
    if (!text.includes(fact)) throw new Error(`cv.pdf no contiene ${fact}`);
  }
  for (const forbidden of ['[completar', 'indoor.reimon.dev', 'licenciado', 'github.com/reimonlp/reibot', 'estado civil']) {
    if (text.toLowerCase().includes(forbidden.toLowerCase())) throw new Error(`cv.pdf contiene ${forbidden}`);
  }

  const qr = run('zbarimg', ['--quiet', 'cv.pdf']);
  if (!qr.includes('QR-Code:https://reimon.dev')) throw new Error('el QR de cv.pdf no apunta a https://reimon.dev');
}

try {
  checkCanonicalFacts();
  checkPrintSource();
  checkPdf();
  checkDistribution();
  console.log('CV check OK: contacto canónico, cv.html sin pendientes, cv.pdf A4 de 2 hojas con QR válido y entregado en dist/');
} catch (error) {
  console.error(`CV check FAIL: ${error.message}`);
  process.exitCode = 1;
}
