import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PAGES, projectPage, sectionName } from '../../src/core/pages.mjs';
import { panel } from '../../src/core/panels.mjs';
import { createCasePlayer, watchCase } from '../../src/ui/case.mjs';
import { CASE_FRAME, renderProjectPage } from '../../src/ui/project.mjs';
import { renderPage } from '../../src/ui/render.mjs';
import { hasSections } from '../core/sections.mjs';

const setup = (language = 'es', page = projectPage('bdd-pipeline')) => {
  const { document } = new JSDOM(readFileSync(`${page.id}/index.html`, 'utf8'), { url: `https://reimon.dev/es/${page.id}/` }).window;
  const state = { language };
  renderProjectPage(document, state, page);
  return { document, state };
};
const states = (document) => [...document.querySelectorAll('main .loop [data-row]')].map((row) => row.dataset.state);

test('every project page has a shell that names its project and starts with its Spanish title and description', () => {
  for (const { id, documentTitle, description } of PAGES) {
    const { document } = new JSDOM(readFileSync(`${id}/index.html`, 'utf8')).window;
    assert.equal(document.documentElement.dataset.project, id);
    assert.equal(document.title, documentTitle.es);
    assert.equal(document.querySelector('meta[name="description"]').content, description.es);
  }
});

test('every page renders its data in either language, with a layout of its own and unnumbered name lines, the marks of its moments (R64) or none (R50, R51, R53, R55); any other language falls back to Spanish', () => {
  // The name line of each part: on Tareas Hogar (R50), on Pyzza! (R55), on Curso Inicial (R53) and on Turnero (R51) none has one.
  const namesOf = (page) => (hasSections(page) ? page.sections.map(sectionName) : Object.values(page.moments ?? {}).map(({ mark }) => mark));
  // The parts with no name line: the header and the contact, the colophon and the contact (R64), or all of them, eight on Tareas Hogar, five on Pyzza! and on Turnero and six on Curso Inicial.
  const unnamed = (page) => ({ 'tareas-hogar': 8, pyzza: 5, 'curso-inicial': 6, turnero: 5 })[page.id] ?? 2;
  for (const page of PAGES) for (const [asked, language] of [['es', 'es'], ['en', 'en'], [null, 'es'], ['fr', 'es']]) {
    const { document, state } = setup(asked, page);
    assert.deepEqual([document.documentElement.lang, state.language], [language, language]);
    assert.equal(document.querySelector('.pitch').textContent, page.pitch[language]);
    assert.ok(document.querySelector('main').classList.length > 0, `${page.id}: a layout of its own names its main`);
    assert.equal(document.querySelectorAll('main .num').length, 0, page.id);
    assert.deepEqual([...document.querySelectorAll('.tag')].map((node) => node.textContent), namesOf(page).map((name) => name[language]));
    assert.equal(document.querySelectorAll('[data-role="zoom"], .enlarge').length, 0, `${page.id}: its captures do not enlarge and do not say so (R17, R58)`);
    assert.equal(document.querySelectorAll('main section:not(section section)').length, namesOf(page).length + unnamed(page), page.id);
  }
});

test('R50, R41 (S1, S6, S31): the Tareas Hogar page is its parts in order, each named by its heading, and shows no callout or figures even when its data brings them', () => {
  const page = projectPage('tareas-hogar');
  const extra = { callout: { es: 'Otro texto', en: 'Another text' }, figures: [{ value: { es: '8', en: '8' }, label: { es: 'Otra cifra', en: 'Another figure' } }] };
  for (const language of ['es', 'en']) {
    const { document } = setup(language, { ...page, ...extra });
    const [hero, ...parts] = document.querySelectorAll('main section:not(section section)');
    assert.equal(document.getElementById(hero.getAttribute('aria-labelledby')).textContent, page.title[language]);
    assert.deepEqual(parts.map((part) => [part.id, document.getElementById(part.getAttribute('aria-labelledby')).textContent]),
      [page.chore, page.late, page.rules, page.screens, page.removed, page.made, page.contact].map(({ id, title }) => [id, title[language]]));
    assert.equal(document.querySelectorAll('.th-callout, .callout, .tag').length, 0);
    for (const text of [extra.callout, extra.figures[0].label]) assert.ok(!document.body.textContent.includes(text[language]), text[language]);
  }
});

test('R55 (S1, S6): the Pyzza! page is its parts in order, each named by its heading, and shows no callout, figures or receipt even when its data brings them', () => {
  const page = projectPage('pyzza');
  const extra = { callout: { es: 'Otro texto', en: 'Another text' }, figures: [{ value: { es: '8', en: '8' }, label: { es: 'Otra cifra', en: 'Another figure' } }] };
  for (const language of ['es', 'en']) {
    const { document } = setup(language, { ...page, ...extra });
    const [hero, ...parts] = document.querySelectorAll('main section:not(section section)');
    assert.equal(document.getElementById(hero.getAttribute('aria-labelledby')).textContent, 'Pyzza!');
    assert.deepEqual(parts.map((part) => [part.id, document.getElementById(part.getAttribute('aria-labelledby')).textContent]),
      [page.bill, page.prices, page.made, page.contact].map(({ id, title }) => [id, title[language]]));
    assert.equal(document.querySelectorAll('main :is(.callout, .tag, .ticket)').length, 0);
    for (const text of [extra.callout, extra.figures[0].label]) assert.ok(!document.body.textContent.includes(text[language]), text[language]);
  }
});

test('R53 (S1, S6): the Curso Inicial page is its parts in order, each named by its heading, and shows no callout or figures even when its data brings them', () => {
  const page = projectPage('curso-inicial');
  const extra = { callout: { es: 'Otro texto', en: 'Another text' }, figures: [{ value: { es: '8', en: '8' }, label: { es: 'Otra cifra', en: 'Another figure' } }] };
  for (const language of ['es', 'en']) {
    const { document } = setup(language, { ...page, ...extra });
    const [hero, ...parts] = document.querySelectorAll('main section:not(section section)');
    assert.equal(document.getElementById(hero.getAttribute('aria-labelledby')).textContent, page.title[language]);
    assert.deepEqual(parts.map((part) => [part.id, document.getElementById(part.getAttribute('aria-labelledby')).textContent]),
      [page.room, page.grid, page.code, page.original, page.contact].map(({ id, title }) => [id, title[language]]));
    assert.equal(document.querySelectorAll('main :is(.callout, .tag, .figures, .cards, .steps)').length, 0);
    for (const text of [extra.callout, extra.figures[0].label]) assert.ok(!document.body.textContent.includes(text[language]), text[language]);
  }
});

test('R55, R25 (S8, S30): the Margarita\'s bill reads as label and value pairs, with the pizza cut beside it hidden from assistive technology', () => {
  const { bill } = projectPage('pyzza');
  const words = (node) => node.textContent.replaceAll('\u00a0', ' ');
  for (const language of ['es', 'en']) {
    const { document } = setup(language, projectPage('pyzza'));
    const section = document.getElementById('cuenta');
    const rows = [...section.querySelectorAll('dl > div')];
    assert.deepEqual(rows.map((row) => [words(row.querySelector('dt')), ...[...row.querySelectorAll('dd')].map(words)]), [
      ...bill.portions.map(({ name, value, note }) => [name[language], value[language], ...(note ? [note[language]] : [])]),
      ...bill.totals.map(({ label, value, note }) => [[label, note].filter(Boolean).map((text) => text[language]).join(' '), value[language]])
    ]);
    assert.ok(rows.every((row) => !row.closest('[aria-hidden="true"]')), 'the bill is read');
    for (const drawn of section.querySelectorAll('svg, .pz-card')) assert.ok(drawn.closest('[aria-hidden="true"]'), 'the pizza and its cards are not');
    assert.equal(section.querySelectorAll('.pz-card').length, 6);
  }
});

test('property: every text and description of the Tareas Hogar page is one of its page data, in the page language (R50)', () => {
  // Each pair of the data swapped for a mark of its own: whatever the layout writes unmarked came from somewhere else.
  let count = 0;
  const marked = (value) => {
    if (Array.isArray(value)) return value.map(marked);
    if (!value || typeof value !== 'object') return value;
    if (typeof value.es === 'string' && typeof value.en === 'string') { count += 1; return { es: `«es${count}»`, en: `«en${count}»` }; }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, marked(item)]));
  };
  const page = marked(projectPage('tareas-hogar'));
  for (const language of ['es', 'en']) {
    const { document } = setup(language, page);
    document.querySelector('[data-role="language-toggle"]').remove();
    const written = [];
    const walker = document.createTreeWalker(document.body, 4);
    while (walker.nextNode()) written.push(walker.currentNode.textContent);
    written.push(...[...document.querySelectorAll('#app [alt], #app [aria-label]')].map((node) => node.getAttribute('alt') || node.getAttribute('aria-label') || ''));
    const own = new RegExp(`«${language}\\d+»`, 'g');
    // What is left with no word in it (spaces, the clock of the phone's drawn status bar) is no text of the page.
    const stray = written.map((text) => text.replace(own, '').trim()).filter((text) => /\p{L}{2,}/u.test(text));
    assert.deepEqual(stray, []);
  }
});

test('role ids are code and only the links out of the site open a new tab', () => {
  const { document } = setup();
  assert.deepEqual([...document.querySelectorAll('.bd-phases code')].map((node) => node.textContent), ['analyst', 'spec-writer', 'gherkin-writer', 'core', 'qa']);
  for (const link of document.querySelectorAll('a')) {
    const out = link.getAttribute('href').startsWith('https://');
    assert.deepEqual([link.getAttribute('target'), link.getAttribute('rel')], out ? ['_blank', 'noopener noreferrer'] : [null, null], link.outerHTML);
  }
});

test('the toggle switches the page, keeps focus, announces the choice and leaves the entry script in place', () => {
  const { document, state } = setup();
  const announced = [];
  document.addEventListener('project:change', ({ detail }) => announced.push(detail.language));
  for (const language of ['en', 'es']) {
    document.querySelector('[data-role="language-toggle"]').click();
    assert.deepEqual([state.language, document.documentElement.lang], [language, language]);
    assert.equal(document.location.href, `https://reimon.dev/${language}/bdd-pipeline/`);
    assert.equal(document.activeElement, document.querySelector('[data-role="language-toggle"]'));
  }
  assert.deepEqual(announced, ['en', 'es']);
  assert.equal(document.querySelectorAll('script[src]').length, 1);
});

test('the frame holds the panel\'s own case and the player paints it there', () => {
  const { document } = setup();
  const portfolio = new JSDOM('<div id="app"></div>', { url: 'https://reimon.dev/' }).window.document;
  renderPage(portfolio, { language: 'es', panel: 0 });
  assert.equal(document.querySelector(`${CASE_FRAME} .loop`).outerHTML, portfolio.querySelector('#bdd-pipeline .loop').outerHTML);
  const player = createCasePlayer(document, { scope: CASE_FRAME, schedule: () => 1, cancel: () => {} });
  player.play();
  assert.deepEqual(states(document).slice(0, 2), ['working', 'pending']);
  player.reset();
  assert.ok(states(document).every((state) => state === 'pass'));
});

test('the case plays from about a third on screen, and stops for reduced motion and paper', () => {
  const calls = [];
  const on = {};
  const still = { matches: false, addEventListener: (_, run) => { on.still = run; } };
  const before = { matchMedia: globalThis.matchMedia, IntersectionObserver: globalThis.IntersectionObserver, addEventListener: globalThis.addEventListener };
  const observed = [];
  Object.assign(globalThis, {
    matchMedia: () => still,
    addEventListener: (name, run) => { on[name] = run; },
    IntersectionObserver: class { constructor(report) { on.share = (intersectionRatio) => report([{ intersectionRatio }]); } observe(target) { observed.push(target); } disconnect() { observed.length = 0; } }
  });
  try {
    const view = watchCase({ play: () => calls.push('play'), reset: () => calls.push('reset') });
    view.watch('first');
    view.watch('second');
    assert.deepEqual(observed, ['second'], 'one target at a time');
    view.watch(null);
    assert.deepEqual(observed, []);
    for (const step of [() => on.share(0.34), () => on.share(0.35), on.beforeprint, on.afterprint, () => { still.matches = true; on.still(); }, () => on.share(1)]) step();
    assert.deepEqual(calls, ['reset', 'play', 'reset', 'play', 'reset', 'reset']);
  } finally {
    Object.assign(globalThis, before);
  }
});

test('R58 (S83): the panels of the projects with a page link to it, drawn as a button, and to nothing else but the live site of Mate, Tinta y Disparate (R35); no panel links a playlist', () => {
  const { document } = new JSDOM('<div id="app"></div>', { url: 'https://reimon.dev/' }).window;
  for (const language of ['es', 'en']) {
    renderPage(document, { language, panel: 0 });
    assert.deepEqual([...document.querySelectorAll('.to-page a')].map((link) => link.closest('section').id), ['bdd-pipeline', 'tareas-hogar', 'menu', 'disparate', 'germinator', 'turnero', 'reibot', 'cinema', 'curso-inicial', 'centro-estudiantes', 'pyzza']);
    for (const [id, href] of [['bdd-pipeline', 'bdd-pipeline/'], ['tareas-hogar', 'tareas-hogar/'], ['menu', 'menu/'], ['disparate', 'disparate/'], ['germinator', 'germinator/'], ['turnero', 'turnero/'], ['reibot', 'reibot/'], ['cinema', 'cinema/'], ['curso-inicial', 'curso-inicial/'], ['centro-estudiantes', 'centro-estudiantes/'], ['pyzza', 'pyzza/']]) {
      const links = [...document.querySelectorAll(`#${id} a`)].filter((link) => id !== 'disparate' || link.getAttribute('href') !== panel(id).live.href);
      assert.deepEqual(links.map((link) => link.outerHTML), [`<a class="btn" href="${href}">${panel(id).page.label[language]}</a>`]);
    }
  }
});

test('R49, R58 (S60): the Germinator page shows seven still captures whose files, narrower copies included, lead out of its folder', () => {
  const { document } = setup('en', projectPage('germinator'));
  const images = [...document.querySelectorAll('.android img')];
  assert.equal(images.length, 7);
  for (const image of images) {
    const files = [image.getAttribute('src'), ...image.getAttribute('srcset').split(', ').map((part) => part.split(' ')[0])];
    for (const file of files) assert.ok(file.startsWith('../../assets/') && existsSync(file.slice(6)), file);
    assert.equal(image.closest('button, a'), null);
  }
  assert.deepEqual(images.map((image) => image.getAttribute('loading')), ['eager', ...Array(6).fill('lazy')]);
  assert.deepEqual([document.querySelectorAll('.bdd-mark').length, document.querySelectorAll(CASE_FRAME).length], [0, 0]);
});

test('the Germinator cabinet: its list, its render with a narrower copy, numbered markers hidden from screen readers and a caption', () => {
  const { document } = setup('en', projectPage('germinator'));
  const section = document.querySelector('section.gm-cabinet');
  assert.deepEqual([...section.children].map((node) => node.tagName.toLowerCase()), ['p', 'h2', 'ol', 'figure']);
  assert.deepEqual([...section.querySelectorAll('ol.stages > li > b')].map((bold) => bold.textContent.replaceAll('\u00a0', ' ')), ['250 W infrared heater.', 'Eight LED grow bulbs.', '120 mm exhaust fan at 3,000 rpm.', 'ESP32-C3 and relays.', 'The server phone.', 'Two 80 mm intake fans at 5,000 rpm.']);
  const image = section.querySelector('figure .shot > img');
  assert.equal(image.getAttribute('src'), '../../assets/site/germinator-gabinete.webp');
  assert.equal(image.getAttribute('alt'), "3D model of Germinator's cabinet");
  assert.equal(image.getAttribute('srcset'), '../../assets/site/germinator-gabinete-600.webp 600w, ../../assets/site/germinator-gabinete.webp 1200w');
  for (const file of image.getAttribute('srcset').split(', ').map((part) => part.split(' ')[0])) assert.ok(existsSync(file.slice(6)), file);
  assert.equal(image.closest('button, a'), null);
  const pins = [...section.querySelectorAll('.shot > .pin')];
  assert.deepEqual(pins.map((pin) => [pin.textContent, pin.getAttribute('aria-hidden'), pin.getAttribute('style')]),
    projectPage('germinator').sections[1].parts.map(({ marker }, index) => [String(index + 1), 'true', `left:${marker.x}%;top:${marker.y}%`]));
  assert.equal(section.querySelector('figure > figcaption').textContent, 'With one side cut open to show the inside.');
});

test('the Germinator page draws its layers with a link between them, its five cuts in series on one line and its tested areas by name only', () => {
  const { document } = setup('es', projectPage('germinator'));
  assert.deepEqual([...document.querySelectorAll('.tiers > li')].map((item) => item.className), ['tier', 'wire', 'tier', 'wire', 'tier core']);
  const safety = document.querySelector('section.gm-safety');
  assert.deepEqual([...safety.children].map((node) => node.className || node.tagName.toLowerCase()), ['tag', 'h2', 'p', 'gm-series']);
  assert.equal(safety.querySelectorAll('.gm-series > li').length, 5);
  const { uses } = projectPage('germinator').sections.find((section) => section.id === 'tested');
  assert.deepEqual([...document.querySelectorAll('.gm-pins > li')].map((item) => item.textContent), uses.map((area) => area.name.es));
});

test('R51 (S1, S6): the Turnero page is its parts in order, each named by its heading, and shows no callout or figures even when its data brings them', () => {
  const page = projectPage('turnero');
  const extra = { callout: { es: 'Otro texto', en: 'Another text' }, figures: [{ value: { es: '8', en: '8' }, label: { es: 'Otra cifra', en: 'Another figure' } }] };
  for (const language of ['es', 'en']) {
    const { document } = setup(language, { ...page, ...extra });
    const [hero, ...parts] = document.querySelectorAll('main section:not(section section)');
    assert.equal(document.getElementById(hero.getAttribute('aria-labelledby')).textContent, page.title[language]);
    assert.ok(hero.contains(document.getElementById('totem')), 'the kiosk is in the hero');
    assert.deepEqual(parts.map((part) => [part.id, document.getElementById(part.getAttribute('aria-labelledby')).textContent]),
      [page.room, page.print, page.made, page.contact].map(({ id, title }) => [id, title[language]]));
    assert.equal(document.querySelectorAll('main :is(.callout, .tag, .figures, .cards, .steps, .tv)').length, 0);
    for (const text of [extra.callout, extra.figures[0].label]) assert.ok(!document.body.textContent.includes(text[language]), text[language]);
  }
});

test('R51 (S8, S11, S15, S19, S25): the Turnero page shows the kiosk photo once, with no frame and its six queues over it, L38 on the paper, F11 on the monitor and the settings as its only capture, in a window', () => {
  const { document } = setup('en', projectPage('turnero'));
  const images = [...document.querySelectorAll('main img')];
  assert.deepEqual(images.map((image) => [image.getAttribute('src').split('/').pop(), image.getAttribute('alt')]), [
    ['turnero-kiosk.webp', 'The CED copy centre kiosk, with its six queues'], ['turnero-config.webp', 'Settings for the queues the kiosk offers']
  ]);
  const [photo, settings] = images;
  assert.equal(photo.closest('.android, .browser, .tv, button, a'), null);
  assert.equal(settings.closest('.browser').querySelector('.bar').textContent.trim(), 'Settings');
  assert.deepEqual([...document.querySelectorAll('#totem button')].map((queue) => queue.getAttribute('aria-label')),
    ['Bookshop', 'Programmes', 'Copies', 'Book orders', 'Pregnancy, disability and teaching staff', 'Order pick-up'].map((queue) => `Take a ticket: ${queue}`));
  assert.equal(document.querySelector('#totem .tn-number').textContent, 'L38');
  assert.deepEqual([...document.querySelectorAll('#sala .tn-monitor dd')].map((node) => node.textContent), ['2', 'F11']);
  assert.equal(document.querySelectorAll('a[target="_blank"]').length, 0);
});

test("R52 (S5, S8): the reiBOT page shows the panel's sample chat in its phone, in an aside, as its only capture; the eye is decorative", () => {
  const { document } = setup('en', projectPage('reibot'));
  const phone = document.querySelector('main > aside .rb-phone .android');
  assert.ok(phone.querySelector('.wa-head') && phone.querySelector('.wa-input'));
  assert.deepEqual([...phone.querySelectorAll('.chat > li')].map((message) => message.getAttribute('lang')), panel('reibot').chat.messages.map(() => 'es'));
  assert.deepEqual([...document.querySelectorAll('main img')].filter((img) => !img.closest('.android')).map((img) => img.getAttribute('alt')), [''], 'only the decorative eye');
  assert.equal(document.querySelector('.rb-hero .rb-eye img').getAttribute('alt'), '');
  assert.deepEqual([...document.querySelectorAll('.part-advisor .rb-sent code')].map((code) => code.textContent), ['!g b <subject>', '!g i <code>', '!becas', '!faq <name>']);
  assert.equal(document.querySelectorAll('a[target="_blank"]').length, 0);
});

test('R56 (S10, S11, S13, S14, S15): the Centro de Estudiantes page draws the votes with decorative bars, the systems as linked cards and the courses with still frames', () => {
  const lessons = projectPage('centro-estudiantes').sections.find((section) => section.id === 'lessons').courses;
  for (const language of ['es', 'en']) {
    const { document } = setup(language, projectPage('centro-estudiantes'));
    const intro = document.querySelector('.cs-hero .cs-photo img');
    assert.ok(intro && !intro.closest('button, .browser'), 'the team photo, bare and still');
    const rows = [...document.querySelectorAll('.cs-election .cs-count > li')];
    assert.deepEqual(rows.map((row) => [row.querySelector('.cs-share').textContent.replaceAll('\u00a0', ' '), row.querySelector('.cs-votes').textContent]), language === 'es'
      ? [['61,92 %', '1.670 votos'], ['29 %', '782 votos']]
      : [['61.92%', '1,670 votes'], ['29%', '782 votes']]);
    assert.ok(rows.every((row) => row.querySelector('.track').getAttribute('aria-hidden') === 'true'));
    assert.deepEqual([...document.querySelectorAll('.cs-built .cards li a')].map((link) => [link.getAttribute('href'), link.target]), [['../reibot/', ''], ['../cinema/', ''], ['../curso-inicial/', '']]);
    const courses = [...document.querySelectorAll('.cs-lessons .course-taught')];
    assert.deepEqual(courses.map((course) => [course.querySelector('h3 a').getAttribute('href'), course.querySelector('h3 a').target, course.querySelector('h3 a').rel]),
      lessons.map((course) => [course.link, '_blank', 'noopener noreferrer']));
    assert.equal(document.querySelectorAll('.cs-lessons figure img').length, 9);
    assert.equal(document.querySelectorAll('.cs-lessons button, .cs-lessons [data-role="zoom"]').length, 0, 'the frames are still');
    assert.deepEqual([...document.querySelectorAll('.cs-lessons figcaption')].map((caption) => caption.textContent), lessons.flatMap((course) => course.shots.map((shot) => shot.caption[language])));
  }
});

test('R57 (S32, S33, S35, S37): the Menú page states the width of its month alone, and draws its list, boxes and merge as text', () => {
  const page = projectPage('menu');
  const [shopping, gates] = ['shopping', 'gates'].map((id) => page.sections.find((section) => section.id === id));
  const sizesOf = (document, selector) => document.querySelector(selector).getAttribute('sizes');
  for (const language of ['es', 'en']) {
    const { document } = setup(language, page);
    // The month is wider than the other pages' windows, which keep their own width.
    assert.match(sizesOf(document, '.mn-window img'), /918px$/);
    assert.match(sizesOf(setup(language, projectPage('pyzza')).document, '.pz-made .browser img'), /640px, 100vw$/);
    assert.equal(document.querySelectorAll('main button, main input, main dl').length, 0, 'still captures, no control and no row of figures');
    const items = [...document.querySelectorAll('.mn-list > li')];
    assert.deepEqual(items.map((item) => [item.querySelector('p').textContent, [...item.querySelectorAll('ul > li')].map((meal) => meal.textContent)]),
      shopping.needs.map((need) => [`${need.name[language]} ${need.amount}`, need.uses.map((use) => `${use.recipe[language]} ${use.amount}`)]));
    for (const { firstElementChild: box } of items) assert.deepEqual([box.className, box.getAttribute('aria-hidden'), box.childNodes.length], ['mn-box', 'true', 0]);
    const { theirs, result } = gates.merge;
    assert.deepEqual([...document.querySelectorAll('.mn-merge s')].map((row) => row.textContent), theirs.rows.filter((row) => row.lost).map((row) => row.text[language]));
    assert.deepEqual([...document.querySelectorAll('.mn-form li')].map((row) => row.querySelector('small')?.textContent), result.rows.map((row) => result.marks[row.by]?.[language]));
  }
});

test('R19, R48: switching the language keeps the focus on its button without scrolling the page to it', () => {
  const { document } = setup();
  const asked = [];
  const focus = document.defaultView.HTMLElement.prototype.focus;
  document.defaultView.HTMLElement.prototype.focus = function (options) { asked.push(options); focus.call(this, options); };
  document.querySelector('[data-role="language-toggle"]').click();
  assert.equal(document.activeElement, document.querySelector('[data-role="language-toggle"]'));
  assert.deepEqual(asked, [{ preventScroll: true }]);
});

test('every raster image of a project page reserves the box of its file, so the text does not move while it arrives', () => {
  for (const page of PAGES) for (const image of setup('es', page).document.querySelectorAll('main img[srcset]')) {
    assert.ok(Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0, `${page.id}: ${image.getAttribute('src')}`);
  }
});
