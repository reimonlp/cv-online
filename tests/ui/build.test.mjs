import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

// The CDN keeps stylesheets for hours while the page itself is fetched fresh, so every
// code URL carries the build's content version: a deploy can never pair new markup with old CSS.
const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]));

test('the build versions the stylesheet, the entry script and every module import', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const html = readFileSync('dist/es/index.html', 'utf8');
  const [, version] = html.match(/href="\.\.\/src\/ui\/styles\.css\?v=([0-9a-f]{10})"/) ?? [];
  assert.ok(version, 'styles.css carries a 10-hex content version');
  // The module tag is now an inline loader that imports the versioned entry (R59).
  assert.match(html, new RegExp(`import\\("\\.\\./src/main\\.mjs\\?v=${version}"\\)`));
  assert.equal(html.match(/<script[^>]*\bsrc=/), null, 'no module tag left');

  const modules = files('dist/src').filter((file) => file.endsWith('.mjs'));
  const imports = modules.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/from '(\.{1,2}\/[^']+)'/g)].map(([, url]) => url));
  assert.ok(imports.length > 0);
  for (const url of imports) assert.match(url, new RegExp(`\\.mjs\\?v=${version}$`), url);
});

// Browsers may keep a PDF for hours: an updated CV has to be a new address, the same before and after the module renders the page again.
test('the links to the CV carry the version of the PDF in the language of the page, in the page and in its modules', async () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const { DELIVERY } = await import(`${pathToFileURL('dist/src/core/rules.mjs')}?built=${Date.now()}`);
  for (const [language, file] of [['es', 'cv.pdf'], ['en', 'cv-en.pdf']]) {
    const address = `${file}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)}`;
    const links = [...readFileSync(`dist/${language}/index.html`, 'utf8').matchAll(/href="\.\.\/(cv[^"]*)"/g)].map(([, href]) => href);
    assert.deepEqual(links, [address, address], `${language}: the hero and the contact link the CV`);
    assert.equal(DELIVERY.cvPdf[language], address);
  }
});

test('the build ships the CV of both languages and their stylesheet as they are (R9, R63)', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const file of ['cv.pdf', 'cv.html', 'cv-en.pdf', 'cv-en.html', 'cv.css']) assert.ok(readFileSync(`dist/${file}`).equals(readFileSync(file)), file);
});

test('the version follows the source content and leaves the source files untouched', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const first = readFileSync('dist/es/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1];
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  assert.equal(readFileSync('dist/es/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1], first, 'same sources, same version');
  assert.doesNotMatch(readFileSync('index.html', 'utf8'), /\?v=/);
  assert.doesNotMatch(readFileSync('src/main.mjs', 'utf8'), /\?v=/);
});

test('the build ships each project page with the version of the portfolio on its stylesheets and the module its loader imports', () => {
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const version = readFileSync('dist/es/index.html', 'utf8').match(/\?v=([0-9a-f]{10})/)[1];
  for (const id of ['bdd-pipeline', 'germinator']) {
    for (const folder of [`dist/es/${id}`, `dist/en/${id}`]) {
      const urls = [...readFileSync(`${folder}/index.html`, 'utf8').matchAll(/(?:href=|src=|import\()"((?:\.\.\/)+src\/[^"]+)"/g)].map(([, url]) => url);
      assert.deepEqual(urls, ['../../src/ui/styles.css', '../../src/ui/project.css', `../../src/pages/${id}.mjs`].map((url) => `${url}?v=${version}`));
      assert.deepEqual(readdirSync(folder), ['index.html']);
    }
    assert.doesNotMatch(readFileSync(`${id}/index.html`, 'utf8'), /\?v=/);
  }
});

// R60: a script waits for the stylesheets before it runs, so a page that waited only for the script to arrive could paint without it.
test('a built page waits to paint for a mark that comes after its inline script', async () => {
  const { JSDOM } = await import('jsdom');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const file of ['dist/es/index.html', 'dist/en/reibot/index.html']) {
    const { document, Node } = new JSDOM(readFileSync(file, 'utf8')).window;
    const [wait, ...others] = document.querySelectorAll('head link[rel="expect"][blocking="render"]');
    assert.equal(others.length, 0);
    const mark = document.querySelector(wait.getAttribute('href'));
    assert.ok(document.getElementById('arrival').compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING, `${file}: the mark follows the script`);
  }
});

// R60: each language is a file of its own, whole with no script run, and its toggle is a link to the other.
test('each page is built in each language, with a link to the same page in the other', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const id of ['', ...PAGES.map((page) => `${page.id}/`)]) for (const [language, other] of [['es', 'en'], ['en', 'es']]) {
    const address = `https://reimon.dev/${language}/${id}`;
    const { document } = new JSDOM(readFileSync(`dist/${language}/${id}index.html`, 'utf8'), { url: address }).window;
    assert.equal(document.documentElement.lang, language);
    assert.equal(document.querySelector(':is(#page, #app) [data-role="language-toggle"]').href, `https://reimon.dev/${other}/${id}`);
    assert.equal(document.querySelectorAll('template:not(#arrived)').length, 0, 'the other language is not in the file');
  }
});

// R18: an address with no language sends to the one picked before, or to Spanish.
test('the root and the addresses of before send to the page in the language picked before, or in Spanish, with their hash', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  const sentTo = (html, cookie) => {
    const script = new JSDOM(html).window.document.querySelector('script').textContent;
    let sent;
    const document = { get cookie() { if (cookie instanceof Error) throw cookie; return cookie; } };
    new Function('document', 'location', script)(document, { search: '?x=1', hash: '#cinema', replace: (address) => { sent = address; } });
    return sent;
  };
  for (const id of ['', ...PAGES.map((page) => `${page.id}/`)]) {
    const html = readFileSync(`dist/${id}index.html`, 'utf8');
    const base = `https://reimon.dev/${id}`;
    for (const [cookie, language] of [['', 'es'], ['cv-language=en', 'en'], ['a=b; cv-language=en; c=d', 'en'], ['cv-language=es', 'es'], ['cv-language=fr', 'es'], ['x-cv-language=en', 'es'], [new Error('refused'), 'es']]) {
      assert.equal(new URL(sentTo(html, cookie), base).href, `https://reimon.dev/${language}/${id}?x=1#cinema`, `${id} ${cookie}`);
    }
    const { document } = new JSDOM(html, { url: base }).window;
    const [, refresh] = document.querySelector('noscript').textContent.match(/url=([^"]+)/) ?? document.querySelector('noscript').innerHTML.match(/url=([^"]+)/);
    assert.equal(new URL(refresh, base).href, `https://reimon.dev/es/${id}`, 'with scripts off');
    assert.equal(document.querySelector('link[rel="canonical"]').href, `https://reimon.dev/es/${id}`);
    assert.ok(document.querySelector('meta[property="og:image"]').content, 'a shared link still draws its card');
  }
});

// The rules live in the CDN's panel: a page missing from the list would only have the slow way.
test('the redirect rules written down name the root and every project page, and no address that has a language', async () => {
  const { PAGES } = await import('../../src/core/pages.mjs');
  const [list] = readFileSync('docs/cloudflare.md', 'utf8').match(/^\{.*\}$/m);
  assert.deepEqual(list.slice(1, -1).split(' ').sort(), ['"/"', ...PAGES.flatMap(({ id }) => [`"/${id}"`, `"/${id}/"`])].sort());
});

test('each page carries its own address, the one in each language and its share card, and the site a page for a mistyped one', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES } = await import('../../src/core/pages.mjs');
  const { UI } = await import('../../src/core/panels.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const page of [null, ...PAGES]) for (const language of ['es', 'en']) {
    const path = page ? `${page.id}/` : '';
    const { document } = new JSDOM(readFileSync(`dist/${language}/${path}index.html`, 'utf8')).window;
    const og = (name) => {
      const found = document.querySelectorAll(`meta[property="og:${name}"]`);
      assert.equal(found.length, 1, name);
      return found[0].getAttribute('content');
    };
    const address = `https://reimon.dev/${language}/${path}`;
    assert.deepEqual([...document.querySelectorAll('link[rel="canonical"]')].map((link) => link.getAttribute('href')), [address]);
    assert.deepEqual([...document.querySelectorAll('link[rel="alternate"]')].map((link) => [link.hreflang, link.getAttribute('href')]),
      [['es', 'es'], ['en', 'en'], ['x-default', 'es']].map(([name, folder]) => [name, `https://reimon.dev/${folder}/${path}`]));
    const { title, description } = page ? { title: page.documentTitle, description: page.description } : UI;
    assert.deepEqual([og('url'), og('title'), og('description')], [address, title[language], description[language]]);
    assert.deepEqual([document.title, document.querySelector('meta[name="description"]').content], [title[language], description[language]]);
    assert.deepEqual([og('locale'), og('locale:alternate')], language === 'es' ? ['es_AR', 'en_US'] : ['en_US', 'es_AR']);
    const image = og('image').replace('https://reimon.dev/', '');
    assert.equal(image, language === 'en' ? `assets/og/en/${page?.id ?? 'portfolio'}.jpg` : page ? `assets/og/${page.id}.jpg` : 'assets/og-image.jpg');
    // The size of a JPEG is in its first frame header.
    const jpeg = readFileSync(`dist/${image}`);
    const frame = jpeg.findIndex((byte, at) => byte === 0xff && [0xc0, 0xc2].includes(jpeg[at + 1]));
    assert.deepEqual([jpeg.readUInt16BE(frame + 7), jpeg.readUInt16BE(frame + 5)], [1200, 630], image);
    assert.equal(document.querySelector('meta[name="twitter:card"]').getAttribute('content'), 'summary_large_image');
  }
  const { document } = new JSDOM(readFileSync('dist/404.html', 'utf8')).window;
  assert.equal(document.querySelector('a').getAttribute('href'), '/');
  for (const link of document.querySelectorAll('[href]')) assert.match(link.getAttribute('href'), /^\//, 'served at any depth');
});

// Every module a built page asks for, following the imports from the entry its loader names.
const loadedBy = (page) => {
  const base = join('dist', page);
  const html = readFileSync(join(base, 'index.html'), 'utf8');
  const [, entry] = html.match(/import\("([^"]+)"\)/);
  const found = new Set();
  const visit = (file) => {
    if (found.has(file)) return;
    found.add(file);
    for (const [, next] of readFileSync(file, 'utf8').matchAll(/from '(\.{1,2}\/[^'?]+)/g)) visit(join(dirname(file), next));
  };
  visit(join(base, entry.split('?')[0]));
  const preloaded = JSON.parse(html.match(/for \(const href of (\[[^\]]*\])\)/)[1]);
  return { modules: [...found].sort(), preloaded: [join(base, entry.split('?')[0]), ...preloaded.map((href) => join(base, href.split('?')[0]))].sort(), addresses: preloaded };
};

test('a page loads the data of no other page, the portfolio that of none, and asks for all its modules at once', async () => {
  const { PAGES } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  for (const id of ['', ...PAGES.map((page) => page.id)]) {
    const { modules, preloaded, addresses } = loadedBy(`es/${id}`);
    const data = modules.filter((file) => /core\/pages?(-|\.)/.test(file) && !file.endsWith('page-parts.mjs'));
    assert.deepEqual(data, id ? [`dist/src/core/page-${id}.mjs`] : [], id);
    assert.deepEqual(preloaded, modules, `${id}: one request for each module, none waiting for another`);
    for (const address of addresses) assert.match(address, /\?v=[0-9a-f]{10}$/, address);
  }
});

// What a search engine or a browser without scripts reads: the module adds behaviour, never content.
// The four exceptions, by name (§7): the ten texts that only a later moment of Tareas Hogar's row shows (R50), the six
// that only a moved price or another ingredient shows on Pyzza!'s menu (R55), the one that only a name that does not exist
// shows on Curso Inicial (R53), and the twelve that only a later moment of Turnero's room shows (R51).
const packOf = (prices, supply) => prices.supplies.find(({ id }) => id === supply).pack;
const LATER_COUNT = { 'tareas-hogar': 10, pyzza: 6, 'curso-inicial': 1, turnero: 12 };
const LATER_MOMENTS = {
  'tareas-hogar': ({ chore }) => [
    chore.laterLead, chore.steps[1], chore.steps[2], chore.back.lead, chore.back.distance,
    chore.reasons.steps[1], chore.reasons.steps[2], chore.reasons.whole, chore.reasons.minimum, chore.history.minimum
  ],
  pyzza: ({ prices }) => [packOf(prices, 'yeast'), packOf(prices, 'olive'), prices.says.same, prices.says.one, prices.says.many, prices.says.all],
  'curso-inicial': ({ ask }) => [ask.wrong],
  turnero: ({ ticket, room: { counter, said } }) => [
    ticket.mine, ticket.ahead.none, ticket.ahead.one, ticket.ahead.many, ticket.called, ticket.toRoom.label,
    counter.justNow, counter.nobody, counter.you, counter.more, counter.empty, said
  ]
};
// The other texts with a gap to fill are carried with the values of the arrival (§7): those of M7A on Curso Inicial (R53), and
// on Turnero those of its room as found, with L38 on the paper (R51).
const both = (es, en = es) => ({ es, en });
const FILLED = {
  'curso-inicial': ({ ask, month, room, grid, code }) => new Map([
    [ask.swap, [both('Ver la división B', 'See division B')]],
    [month.title, [both('El mes de M7A', "M7A's month")]],
    [month.shared, [both('El mismo que de M6A a M10A, del 1 de febrero al 4 de marzo.', 'The same from M6A to M10A, 1 February to 4 March.')]],
    [room.caption, [both('Las prácticas de M7A: quién iba al aula cada día', "M7A's practice classes: who went to the classroom each day")]],
    [room.week, [1, 2, 3, 4, 5].map((week) => both(`Semana ${week}`, `Week ${week}`))],
    [room.home, [both('A por Webex', 'A on Webex'), both('B por Webex', 'B on Webex')]],
    [grid.lead, [both(
      'De esta semana salen los horarios de las 16 comisiones. Está resaltado lo que le toca a M7A; la aplicación hacía esa lectura por cada ingresante.',
      'This one week holds the timetables of all 16 groups. What belongs to M7A is highlighted; the app did that reading for every incoming student.')]],
    [code.parts.shift, [both('turno M', 'shift M')]],
    [code.parts.division, [both('división A', 'division A')]],
    [code.parts.numbers, [both('del 6 al 10', '6 to 10')]],
    [code.texts[1], [both(
      'El código era también la dirección de cada horario, /c/0001: un solo enlace le servía a todo el grupo.',
      'The code was also the address of each timetable, /c/0001: one link was enough for the whole group.')]]
  ]),
  turnero: ({ kiosk, room: { counter }, print }) => new Map([
    [kiosk.take, [
      both('Sacar turno: Librería', 'Take a ticket: Bookshop'), both('Sacar turno: Programas', 'Take a ticket: Programmes'), both('Sacar turno: Fotocopias', 'Take a ticket: Copies'),
      both('Sacar turno: Encargues de libros', 'Take a ticket: Book orders'), both('Sacar turno: Retiro de pedidos', 'Take a ticket: Order pick-up'),
      both('Sacar turno: Embarazadas, personas con discapacidad y profesores', 'Take a ticket: Pregnancy, disability and teaching staff')]],
    [counter.title, [both('Puesto 3', 'Desk 3')]],
    [counter.next, [both('Sigue F12, esperando hace 9 min', 'F12 is next, 9 min waiting')]],
    [counter.minutes, [9, 8, 6, 5, 3, 2].map((minutes) => both(`${minutes} min`))],
    [print.lead, [both(
      'La impresora térmica solo tenía driver para una versión antigua de Ubuntu. En lugar de atar todo el sistema a esa máquina, encerré el driver en un contenedor y le puse adelante un puente en Java. Este es el camino de L38:',
      'The thermal printer only had a driver for an old Ubuntu release. Instead of tying the whole system to that machine, I sealed the driver in a container and put a Java bridge in front of it. This is the way L38 went:')]]
  ])
};

test('the HTML of each page carries every text of its data in both languages, with no script run, but the ten of the later moments of Tareas Hogar\'s row, the six of a moved price or another ingredient of Pyzza!, the one for a name that does not exist of Curso Inicial and the twelve of the later moments of Turnero\'s room, which it does not', async () => {
  const { JSDOM } = await import('jsdom');
  const { PAGES, pageStrings } = await import('../../src/core/pages.mjs');
  execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
  // A text with a gap to fill in is carried with whatever stands in it: any number in "Cambian {n} de las 11 pizzas.", any name in "{group} no existe."
  const gap = (part) => (part === '{n}' ? '(?:\\d+|\\{n\\})' : '[^|]{0,12}?');
  const written = (text) => new RegExp(text.split(/(\{\w+\})/).map((part, index) => (index % 2 ? gap(part) : part.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'))).join(''), 'g');
  const flat = (text) => text.replace(/[`\s\u00a0]+/g, '').toLowerCase();
  for (const page of PAGES) {
    const later = LATER_MOMENTS[page.id]?.(page) ?? [];
    assert.ok(later.every((text) => pageStrings(page).includes(text)), `${page.id}: each exception is a text of its data`);
    assert.equal(new Set(later).size, LATER_COUNT[page.id] ?? 0, page.id);
    const filled = FILLED[page.id]?.(page);
    for (const language of ['es', 'en']) {
      const { document } = new JSDOM(readFileSync(`dist/${language}/${page.id}/index.html`, 'utf8')).window;
      const root = document.querySelector('#page, #app');
      const head = [document.title, document.querySelector('meta[name="description"]').content];
      const attributes = [...root.querySelectorAll('*')].flatMap((node) => [...node.attributes].map(({ value }) => value));
      const read = flat([root.textContent, ...attributes, ...head].join('\n'));
      const missing = pageStrings(page).filter((text) => !later.includes(text)).flatMap((text) => filled?.get(text) ?? [text]).map((text) => text[language]).filter((text) => !read.includes(flat(text.replace(/^\d+\s*·\s*/, ''))));
      assert.deepEqual(missing, [], `${page.id} ${language}`);
      // What a person is given to read or to hear: a role named "chore-minimum" is no text.
      const said = [...root.querySelectorAll('[alt], [aria-label], [aria-valuetext], [title]')].flatMap((node) => ['alt', 'aria-label', 'aria-valuetext', 'title'].map((name) => node.getAttribute(name) ?? ''));
      // Each text is taken out of it, the longest first: "Mínima:" or "Primer paso:" is not one of the ten, "14:05 Mínima" holds one.
      let left = flat([root.textContent, ...said, ...head].join('\n'));
      const carried = pageStrings(page).toSorted((a, b) => flat(b[language]).length - flat(a[language]).length).filter((text) => {
        const before = left;
        left = left.replaceAll(written(flat(text[language])), '|');
        return left !== before && later.includes(text);
      });
      assert.deepEqual(carried.map((text) => text[language]), [], `${page.id} ${language}: only later is it shown`);
      // A text as short as "vos" goes out with its neighbours above: no element says one of them and nothing else.
      const alone = [...root.querySelectorAll('*')].map((node) => node.textContent.trim()).filter((said) => later.some((text) => text[language] === said));
      assert.deepEqual(alone, [], `${page.id} ${language}: only later is it shown`);
    }
  }
});
