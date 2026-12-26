import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { PRINT_ALIASES, PROFILE, technologies } from '../src/core/panels.mjs';
import { CONTACT, CV_FILES, DELIVERY, FORBIDDEN_TEXT, LANGUAGES, hasPhoneNumber } from '../src/core/rules.mjs';

const run = (command, args) => execFileSync(command, args, { encoding: 'utf8' });
const trackedTextFiles = () => run('git', ['-c', 'core.quotepath=false', 'ls-files', '-z', '*.mjs', '*.ts', '*.md', '*.feature', '*.html'])
  .split('\0').filter(Boolean);

function checkCanonicalFacts() {
  if (CONTACT.email !== PROFILE.email) {
    throw new Error(`CONTACT.email (${CONTACT.email}) no coincide con PROFILE.email (${PROFILE.email})`);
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

// What the CV of each language states besides the canonical facts, and the page of the site its QR opens (R63).
const PRINTED = {
  es: { workplace: 'Fotocopiadora del Centro de Estudiantes de Derecho (CED), UNLP', site: 'https://reimon.dev' },
  en: { workplace: 'Copy centre of the Law Student Union (CED), UNLP', site: 'https://reimon.dev/en/' }
};
const FORBIDDEN = [...FORBIDDEN_TEXT, '[completar', 'estado civil', 'marital status', 'bachelor', 'PHP', 'Clojure', '27 celdas', '27 cells', 'macetas húmedas', 'film plástico', 'Contenericé', 'en servidor'];

const normalize = (text) => text.replace(/\s+/g, ' ').trim();

// The printed CV must state the canonical facts and name every technology the web shows in its language.
function checkText(label, language, text) {
  if (hasPhoneNumber(text)) throw new Error(`${label} contiene un número de teléfono`);
  for (const fact of [PROFILE.name, PROFILE.email, PROFILE.github.replace('https://', ''), 'github.com/neurohogar', PRINTED[language].workplace]) {
    if (!text.includes(fact)) throw new Error(`${label} no contiene ${fact}`);
  }
  const lower = text.toLowerCase();
  const missing = technologies(language).filter((name) => !lower.includes((PRINT_ALIASES[language][name] ?? name).toLowerCase()));
  if (missing.length) throw new Error(`${label} no nombra estas tecnologías de la web: ${missing.join(', ')}`);
  for (const forbidden of FORBIDDEN) {
    const found = /^[A-Za-z]+$/.test(forbidden)
      ? new RegExp(`\\b${forbidden}\\b`).test(text)
      : lower.includes(forbidden.toLowerCase());
    if (found) throw new Error(`${label} contiene ${forbidden}`);
  }
}

function checkPrintSource(language) {
  const file = DELIVERY.cvHtml[language];
  const { document } = new JSDOM(readFileSync(file, 'utf8')).window;
  checkText(file, language, normalize(document.body.textContent));
}

function checkDistribution() {
  if (!existsSync('dist/index.html')) return;
  for (const file of CV_FILES) {
    if (!existsSync(`dist/${file}`)) throw new Error(`dist no contiene ${file}; corré npm run build`);
    if (!readFileSync(`dist/${file}`).equals(readFileSync(file))) throw new Error(`dist/${file} no es el ${file} del repositorio; corré npm run build`);
  }
}

// The codes on a PDF's pages. Given the PDF itself, zbarimg draws it in a size that takes it 20 seconds.
function qrCodes(pdf) {
  const dir = mkdtempSync(join(tmpdir(), 'cv-qr-'));
  try {
    run('pdftoppm', ['-r', '150', '-gray', pdf, join(dir, 'page')]);
    // Not run(): zbarimg exits with an error when any of the pages has no code, and only the first one has it.
    const { stdout, error } = spawnSync('zbarimg', ['--quiet', ...readdirSync(dir).map((name) => join(dir, name))], { encoding: 'utf8' });
    if (error) throw error;
    return stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function checkPdf(language) {
  const file = DELIVERY.cvPdf[language];
  const info = run('pdfinfo', [file]);
  const pages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1] ?? 0);
  const size = info.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
  if (pages !== 2) throw new Error(`${file} tiene ${pages} páginas; se esperan 2`);
  if (!size || Number(size[1]) < 590 || Number(size[1]) > 600 || Number(size[2]) < 836 || Number(size[2]) > 846) {
    throw new Error(`${file} no es A4 portrait`);
  }

  checkText(file, language, normalize(run('pdftotext', [file, '-'])));

  const { site } = PRINTED[language];
  if (qrCodes(file).trim() !== `QR-Code:${site}`) throw new Error(`el QR de ${file} no apunta a ${site}`);
}

try {
  checkCanonicalFacts();
  for (const language of LANGUAGES) {
    checkPrintSource(language);
    checkPdf(language);
  }
  checkDistribution();
  const [pages, pdfs] = [DELIVERY.cvHtml, DELIVERY.cvPdf].map((files) => Object.values(files).join(' y '));
  console.log(`CV check OK: contacto canónico, ${pages} sin pendientes, ${pdfs} A4 de 2 hojas con QR válido y entregados en dist/`);
} catch (error) {
  console.error(`CV check FAIL: ${error.message}`);
  process.exitCode = 1;
}
