import { execFileSync } from 'node:child_process';
import { hasPhoneNumber } from '../src/core/rules.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { EXPERIENCE_ITEMS, FEATURED_PROJECTS, PROFILE, SKILL_GROUPS } from '../src/core/content.mjs';
import { t } from '../src/core/i18n.mjs';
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

// The print CV words a few things differently from the portfolio on purpose.
const PRINT_CHIP_ALIASES = { 'AI-Assisted Design': 'Diseño asistido por IA' };
const TURNERO_WORKPLACE = 'Fotocopiadora del CED, Facultad de Derecho, UNLP';
const FORBIDDEN = ['[completar', 'indoor.reimon.dev', 'licenciado', 'github.com/reimonlp/reibot', 'estado civil', 'sistema IoT de germinación (27 celdas)'];

const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const es = (key) => t('es', key);

function requiredFacts() {
  const germinator = FEATURED_PROJECTS.find((project) => project.id === 'germinator');
  const cook = EXPERIENCE_ITEMS.find((item) => item.id === 'cook');
  return [
    PROFILE.name,
    PROFILE.email,
    'github.com/neurohogar',
    TURNERO_WORKPLACE,
    ...EXPERIENCE_ITEMS.flatMap((item) => [es(item.titleKey), es(item.dateKey)]),
    ...cook.bullets.map(es),
    es(germinator.bullets[0]).split('. ')[0]
  ];
}

function checkText(label, text) {
  if (hasPhoneNumber(text)) throw new Error(`${label} contiene un número de teléfono`);
  for (const fact of requiredFacts()) {
    if (!text.includes(fact)) throw new Error(`${label} no contiene ${fact}`);
  }
  for (const forbidden of FORBIDDEN) {
    if (text.toLowerCase().includes(forbidden.toLowerCase())) throw new Error(`${label} contiene ${forbidden}`);
  }
}

// Every chip list in cv.html must match one list in content.mjs, and the reverse.
function checkChips(document) {
  const expected = [...EXPERIENCE_ITEMS, ...FEATURED_PROJECTS].map((entry) => entry.stack)
    .concat(SKILL_GROUPS.map((group) => group.items))
    .filter((list) => list.length > 0)
    .map((list) => list.map((item) => PRINT_CHIP_ALIASES[item] ?? item).join(' | '));
  const printed = [...document.querySelectorAll('.chips')]
    .map((list) => [...list.querySelectorAll('.chip')].map((chip) => normalize(chip.textContent)).join(' | '));
  const missing = expected.filter((list) => !printed.includes(list));
  const extra = printed.filter((list) => !expected.includes(list));
  if (missing.length || extra.length) {
    throw new Error(`cv.html y content.mjs difieren en tecnologías\n  content.mjs: ${missing.join(' / ')}\n  cv.html: ${extra.join(' / ')}`);
  }
}

function checkPrintSource() {
  const { document } = new JSDOM(readFileSync('cv.html', 'utf8')).window;
  checkText('cv.html', normalize(document.body.textContent));
  checkChips(document);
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

  checkText('cv.pdf', normalize(run('pdftotext', ['cv.pdf', '-'])));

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
