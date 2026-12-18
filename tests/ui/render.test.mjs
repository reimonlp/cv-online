import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PANELS, PROFILE, UI, badgeParts } from '../../src/core/panels.mjs';
import { IMAGES, hasForbiddenText } from '../../src/core/rules.mjs';
import { openPanelFromAddress, renderPage, setActivePanel, updateProgress } from '../../src/ui/render.mjs';
import { createCasePlayer } from '../../src/ui/case.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';
import { PAGES } from '../../src/core/pages.mjs';

function setup(state = { language: 'es', theme: 'dark', panel: 0 }, url = 'https://reimon.dev/') {
  const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url });
  const { document } = dom.window;
  const changes = [];
  document.addEventListener('portfolio:change', (event) => changes.push(event.detail));
  renderPage(document, state);
  return { document, state, changes };
}

const ids = (document) => [...document.querySelectorAll('main > section')].map((section) => section.id);

test('renders every panel in order inside main, each labelled by its heading', () => {
  const { document } = setup();
  assert.deepEqual(ids(document), PANELS.map((panel) => panel.id));
  assert.equal(document.querySelectorAll('main').length, 1);
  for (const section of document.querySelectorAll('main > section')) {
    // A panel shared by two projects is labelled by both titles.
    for (const id of section.getAttribute('aria-labelledby').split(' ')) {
      const title = document.getElementById(id);
      assert.ok(title?.textContent.trim(), `untitled panel ${section.id}`);
      assert.ok(section.contains(title));
    }
  }
  assert.equal(document.querySelectorAll('h1').length, 1);
});

const CASE_ROWS = ['analyst', 'spec-writer', 'gherkin-writer', 'approval', 'core', 'acceptance', 'ui', 'cleaner', 'architect', 'hardener', 'qa', 'done'];
const caseStates = (document) => Object.fromEntries([...document.querySelectorAll('#bdd-pipeline [data-row]')].map((row) => [row.dataset.row, row.dataset.state]));

test('the bdd-pipeline panel draws the typical case at rest: every role green, each with its pictogram and gate', () => {
  for (const [language, approval, done] of [
    ['es', 'Apruebo los escenarios', 'Revisión final y merge'],
    ['en', 'I approve the scenarios', 'Final review and merge']
  ]) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const loop = document.querySelector('#bdd-pipeline .loop');
    assert.equal(loop.getAttribute('aria-hidden'), 'true');
    assert.deepEqual([...loop.querySelectorAll(':scope > .phase')].map((phase) => phase.querySelectorAll('.roles > li').length), [3, 7]);
    assert.deepEqual([...loop.querySelectorAll('[data-row]')].map((row) => row.dataset.row), CASE_ROWS);
    for (const row of loop.querySelectorAll('[data-row]')) {
      assert.equal(row.dataset.state, 'pass', row.dataset.row);
      assert.ok(row.querySelector('svg') && row.querySelector('.gate'), row.dataset.row);
    }
    for (const description of loop.querySelectorAll('.roles code + span')) assert.ok(description.textContent.trim());
    assert.equal(loop.querySelector('[data-row="approval"]').textContent, approval);
    assert.equal(loop.querySelector('[data-row="done"]').textContent, done);
    assert.equal(document.querySelector('#bdd-pipeline .narration').textContent, language === 'es' ? 'Todo en verde: revisión final y merge.' : 'All green: final review and merge.');
  }
});

test('screen readers get what each role of the case does, outside the hidden drawing, in the page language', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const roles = document.querySelector('#bdd-pipeline dl.sr-only');
    assert.equal(roles.closest('[aria-hidden="true"]'), null);
    const drawn = [...document.querySelectorAll('#bdd-pipeline .roles [data-row]')]
      .map((row) => [row.dataset.row, row.querySelector('span').textContent]);
    const read = [...roles.querySelectorAll('dt')].map((term) => [term.textContent, term.nextElementSibling.textContent]);
    assert.equal(read.length, 10);
    assert.deepEqual(read, drawn);
  }
});

test('screen readers get the same case as text, one line per gate result, in the page language', () => {
  for (const [language, label, retry, escalate] of [
    ['es', 'Cómo trabajan los agentes, de punta a punta', /^core: Gate en rojo: fallan 2 tests\. Reintenta con el error\.$/, /^hardener: 2\.º reintento/],
    ['en', 'How the agents work, end to end', /^core: Red gate: 2 tests fail\. It retries with the error\.$/, /^hardener: 2nd retry/]
  ]) {
    const story = setup({ language, theme: 'dark', panel: 0 }).document.querySelector('#bdd-pipeline ol.sr-only');
    assert.equal(story.getAttribute('aria-label'), label);
    const lines = [...story.children].map((item) => item.textContent);
    assert.equal(lines.length, 26);
    assert.ok(lines.some((line) => retry.test(line)) && lines.some((line) => escalate.test(line)));
    assert.equal(lines.at(-1), language === 'es' ? 'Todo en verde: revisión final y merge.' : 'All green: final review and merge.');
  }
});

test('the case player steps through the frames and never lights a role before the one above it passed', () => {
  const { document } = setup({ language: 'es', theme: 'dark', panel: 0 });
  const player = createCasePlayer(document);
  player.step();
  assert.deepEqual(caseStates(document), { ...Object.fromEntries(CASE_ROWS.map((row) => [row, 'pending'])), analyst: 'working' });
  assert.equal(document.querySelector('#bdd-pipeline .narration').textContent, 'analyst Busca las decisiones pendientes.');
  let seen = 0;
  for (; seen < 200 && caseStates(document).core !== 'fail'; seen += 1) {
    player.step();
    const states = Object.values(caseStates(document));
    const open = states.findIndex((state) => state !== 'pass');
    assert.ok(states.slice(open + 1).every((state) => state === 'pending'), `frame ${seen}`);
  }
  assert.equal(caseStates(document).core, 'fail');
  assert.equal(caseStates(document).acceptance, 'pending');
  assert.match(document.querySelector('#bdd-pipeline .narration').textContent, /^core Gate en rojo/);
  player.reset();
  assert.ok(Object.values(caseStates(document)).every((state) => state === 'pass'));
  assert.equal(document.querySelector('#bdd-pipeline .narration').textContent, 'Todo en verde: revisión final y merge.');
});

test('the case player plays on a timer, holds the last frame, starts over and pauses where it is', () => {
  const { document } = setup({ language: 'en', theme: 'dark', panel: 0 });
  const timers = [];
  const player = createCasePlayer(document, { schedule: (run, delay) => timers.push({ run, delay }) && timers.length, cancel: () => timers.splice(0) });
  player.play();
  assert.equal(caseStates(document).analyst, 'working');
  assert.equal(timers.at(-1).delay, 1000);
  timers.at(-1).run();
  assert.equal(caseStates(document).analyst, 'ask');
  assert.equal(timers.at(-1).delay, 1600);
  while (!Object.values(caseStates(document)).every((state) => state === 'pass')) timers.at(-1).run();
  assert.equal(timers.at(-1).delay, 5000);
  timers.at(-1).run();
  assert.equal(caseStates(document).analyst, 'working');
  player.pause();
  assert.equal(timers.length, 0);
  assert.equal(caseStates(document).analyst, 'working');
});

test('the Germinator panel leaves out the pots and the plastic wrap in both languages', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const germinator = document.getElementById('proyectos');
    assert.ok(germinator.querySelector('h2'), 'the panel still renders');
    assert.doesNotMatch(germinator.textContent, /maceta|film|pots|plastic wrap/i);
  }
});

test('the reiBOT chat replays the bot\'s real group flow, in Spanish in both languages', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const head = document.querySelector('#reibot .wa > .wa-head');
    assert.equal(head.getAttribute('aria-hidden'), 'true');
    assert.match(head.textContent, /^reiBOT(en línea|online)$/);
    const chat = document.querySelector('#reibot .wa > .chat');
    assert.ok(chat.getAttribute('aria-label'));
    const [search, reply, invite] = chat.querySelectorAll('li');
    assert.deepEqual([...chat.querySelectorAll('li')].map((li) => [li.className, li.lang]), [['student', 'es'], ['bot', 'es'], ['student', 'es']]);
    assert.match(search.querySelector('.text').textContent, /^!g b /);
    assert.match(reply.querySelector('blockquote').textContent, /!g b /);
    assert.deepEqual([...reply.querySelectorAll('.text code')].map((code) => code.textContent).slice(0, 1), ['!g i <código>']);
    assert.ok(reply.querySelector('.text b'), 'the subject is bold, as the bot wrote it');
    assert.match(invite.querySelector('.text').textContent, /^!g i [a-z0-9]{6}$/);
    assert.equal(invite.querySelector('.reaction').textContent, '💜');
  }
});

test('the pizza venture shows its pricing app beside its pizzas, and Friends keeps only the restobar', () => {
  const expected = {
    es: { kicker: /gastronomía · negocio propio · 2018–2022/i, captions: ['Brócoli y espinaca', 'Mi primera venta'], app: /Pyzza!/ },
    en: { kicker: /food · my own business · 2018–2022/i, captions: ['Broccoli and spinach', 'My first sale'], app: /Pyzza!/ }
  };
  for (const [language, want] of Object.entries(expected)) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const pizzas = document.getElementById('pizzas');
    assert.match(pizzas.querySelector('.kicker').textContent, want.kicker);
    assert.match(pizzas.querySelector('.lead').textContent, /Paparella/);
    assert.match(pizzas.querySelector('.lead').textContent, want.app);
    const polaroids = [...pizzas.querySelectorAll('.art-figure .polaroid')];
    assert.deepEqual(polaroids.map((polaroid) => polaroid.querySelector('figcaption').textContent), want.captions);
    assert.deepEqual(polaroids.map((polaroid) => polaroid.querySelector('img').getAttribute('src')),
      ['assets/site/pizza-paparella.webp', 'assets/site/pizza-primera-venta.webp']);
    assert.deepEqual(polaroids.map((polaroid) => polaroid.querySelector('img').alt), PANELS.find((p) => p.id === 'pizzas').polaroids.map((p) => p.alt[language]));
    // The costing capture: in the browser window at 960px or more, the strip's fourth thumbnail below (the stylesheet shows one).
    assert.ok(pizzas.querySelector('.art-figure .browser [data-role="zoom"] img[src="assets/site/pyzza-margarita.webp"]'), 'the recipe costing opens in the viewer');
    assert.deepEqual([...pizzas.querySelectorAll('.screens figure')].map((figure) => figure.querySelector('figcaption').textContent),
      language === 'es' ? ['Recetas', 'Preparaciones', 'Ingredientes', 'Costeo'] : ['Recipes', 'Preparations', 'Ingredients', 'Costing']);
    assert.ok(pizzas.querySelector('.screens figure.costing img[src="assets/site/pyzza-margarita.webp"]'));
    // Both copies carry the caption the viewer shows as its title.
    assert.equal(pizzas.querySelector('figure.browser > figcaption').textContent, language === 'es' ? 'Costeo' : 'Costing');
    const friends = document.getElementById('friends');
    assert.equal(friends.querySelector('.venture, .polaroid'), null, 'the venture moved to its own panel');
    assert.equal(friends.querySelectorAll('.rb-frame > img').length, 1, 'only the restobar photo, framed beside the copy');
  }
});

test('there is no skip link: the language toggle is the first stop for Tab', () => {
  const { document } = setup();
  assert.equal(document.querySelector('.skip-link, a[href="#main"]'), null);
  assert.equal(document.querySelector('a[href], button, [tabindex]').dataset.role, 'language-toggle');
});

test('the page has a decorative progress bar instead of progress dots', () => {
  const { document } = setup();
  const bar = document.querySelector('[data-role="progress"]');
  assert.equal(bar.getAttribute('aria-hidden'), 'true');
  assert.equal(bar.textContent, '');
  assert.equal(document.querySelector('.rail, .dot'), null);
});

test('the progress bar fills with how far the page has been scrolled', () => {
  const { document } = setup();
  const window = document.defaultView;
  const bar = document.querySelector('[data-role="progress"]');
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 800 * 14, configurable: true });
  for (const [scrollY, expected] of [[0, '0.0000'], [800 * 13 / 2, '0.5000'], [800 * 13, '1.0000'], [800 * 20, '1.0000'], [-40, '0.0000']]) {
    Object.defineProperty(window, 'scrollY', { value: scrollY, configurable: true });
    updateProgress(document);
    assert.equal(bar.style.getPropertyValue('--progress'), expected, `scrollY ${scrollY}`);
  }
});

test('the progress bar takes the colour of the chapter of the panel in view, else the theme accent', () => {
  const { document, state } = setup();
  const bar = document.querySelector('[data-role="progress"]');
  document.querySelector('#bdd-pipeline .chapter').style.color = 'rgb(1, 2, 3)';
  document.querySelector('#turnero .chapter').style.color = 'rgb(4, 5, 6)';
  setActivePanel(document, state, PANELS.findIndex((item) => item.id === 'bdd-pipeline'));
  assert.equal(state.panel, 1);
  assert.equal(bar.style.getPropertyValue('--bar'), 'rgb(1, 2, 3)');
  setActivePanel(document, state, PANELS.findIndex((item) => item.id === 'turnero'));
  assert.equal(bar.style.getPropertyValue('--bar'), 'rgb(4, 5, 6)');
  for (const id of ['formacion', 'contacto', 'conocimientos']) {
    setActivePanel(document, state, PANELS.findIndex((item) => item.id === id));
    assert.equal(bar.style.getPropertyValue('--bar'), '', id);
  }
});

test('each project panel opens its label with its chapter, marked so the chapter has one colour across the page', () => {
  const chapters = {
    neurohogar: 'software', 'bdd-pipeline': 'software', disparate: 'software',
    proyectos: 'hardware', ventiladores: 'hardware',
    turnero: 'unlp', reibot: 'unlp', cinema: 'unlp', 'curso-inicial': 'unlp', leadership: 'unlp', fau: 'unlp',
    friends: 'food', pizzas: 'food'
  };
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    for (const [id, chapter] of Object.entries(chapters)) {
      const marks = [...document.querySelectorAll(`#${id} .chapter`)];
      assert.equal(marks.length, id === 'ventiladores' ? 2 : 1, `${id} ${language}`);
      for (const mark of marks) {
        assert.equal(mark.dataset.chapter, chapter, `${id} ${language}`);
        assert.ok(mark.parentElement.textContent.startsWith(`${mark.textContent} · `), `${id} ${language}`);
      }
    }
    for (const id of ['hero', 'conocimientos', 'formacion', 'contacto']) assert.equal(document.querySelector(`#${id} .chapter`), null, id);
  }
});

test('the address follows the panel in view without adding history entries', () => {
  const { document, state } = setup();
  const { location, history } = document.defaultView;
  const entries = history.length;
  setActivePanel(document, state, 6);
  assert.equal(location.hash, `#${PANELS[6].id}`);
  setActivePanel(document, state, PANELS.length - 1);
  assert.equal(location.hash, '#contacto');
  // The first panel is the bare address.
  setActivePanel(document, state, 0);
  assert.equal(location.href, 'https://reimon.dev/');
  assert.equal(history.length, entries);
});

test('an address with a panel hash opens on that panel', () => {
  const index = PANELS.findIndex((panel) => panel.id === 'formacion');
  const { document, state } = setup(undefined, 'https://reimon.dev/#formacion');
  openPanelFromAddress(document, state);
  assert.equal(state.panel, index);
  assert.equal(document.defaultView.location.hash, '#formacion');
});

test('an address with any other hash opens on the first panel and keeps its hash', () => {
  const { document, state } = setup(undefined, 'https://reimon.dev/#arriba');
  openPanelFromAddress(document, state);
  assert.equal(state.panel, 0);
  assert.equal(document.defaultView.location.hash, '#arriba');
});

test('the hero in view leaves an address the page did not follow, until the visitor moves', () => {
  const { document, state } = setup(undefined, 'https://reimon.dev/#arriba');
  openPanelFromAddress(document, state);
  setActivePanel(document, state, 0);
  assert.equal(document.defaultView.location.hash, '#arriba');
  setActivePanel(document, state, 1);
  setActivePanel(document, state, 0);
  assert.equal(document.defaultView.location.href, 'https://reimon.dev/');
});

test('Germinator shows its six phone captures in one still row, each a screenshot button inside an Android phone', () => {
  const { document } = setup();
  const phones = document.querySelectorAll('#proyectos .phones > .phone');
  assert.equal(phones.length, 6);
  for (const phone of phones) {
    assert.ok(phone.querySelector('.android > .screen-area > [data-role="zoom"]'));
    assert.ok(phone.querySelector(':scope > figcaption').textContent.trim());
  }
  // Only the phone's bars and the badge's logo are decoration.
  assert.deepEqual([...new Set([...document.querySelectorAll('#proyectos [aria-hidden="true"]')].map((node) => node.className))], ['badge-logo', 'status', 'gesture']);
});

// R45: one Android phone for every phone capture on the site, with an address pill only for a website.
test('R45 (S74-S79): every phone capture sits in the one Android phone: bezel, status bar, address pill for a website, screen and gesture bar', () => {
  const { document } = setup();
  const phones = [...document.querySelectorAll('.android')];
  assert.deepEqual(['disparate', 'neurohogar', 'menu', 'proyectos', 'reibot'].map((id) => document.querySelectorAll(`#${id} .android`).length), [1, 3, 2, 6, 1]);
  assert.equal(phones.length, 13);
  for (const phone of phones) {
    const parts = [...phone.children].map((child) => child.className);
    assert.deepEqual(parts, phone.closest('#disparate') ? ['status', 'omni', 'screen-area', 'gesture'] : ['status', 'screen-area', 'gesture']);
    assert.ok(phone.parentElement.matches('.droid'), 'the host sizes the phone');
    const status = phone.querySelector('.status');
    assert.equal(status.firstElementChild.textContent, '10:41');
    for (const icon of ['cam', 'sig', 'wifi', 'bat']) assert.ok(status.querySelector(`.${icon}`), icon);
    for (const bar of phone.querySelectorAll(':scope > :is(.status, .omni, .gesture)')) assert.equal(bar.getAttribute('aria-hidden'), 'true');
    assert.equal(phone.querySelector('.bar, .ctl'), null, 'a phone is not a window');
  }
  assert.equal(document.querySelector('#disparate .omni').textContent, 'disparate.com.ar');
  assert.equal(document.querySelectorAll('.device').length, 0, 'no other phone mockup');
  // Tareas Hogar's, Menú's and Germinator's captures stay screenshot buttons, inside the screen.
  for (const id of ['neurohogar', 'menu', 'proyectos']) {
    for (const button of document.querySelectorAll(`#${id} [data-role="zoom"]`)) assert.ok(button.parentElement.matches('.android > .screen-area'), id);
  }
  const css = STYLES();
  assert.match(rule(css, '.droid'), /container-type: inline-size;/);
  assert.match(rule(css, '.android'), /font-size: clamp\([^)]*\d+(\.\d+)?cqi[^)]*\);/);
  for (const selector of ['.android', '.android .status', '.android .cam', '.android .omni', '.android .omni span', '.android .gesture', '.android .gesture i']) {
    assert.doesNotMatch(rule(css, selector).replace(/clamp\([^)]*\)/g, '').replace(/box-shadow:[^;]*;/g, ''), /\d(\.\d+)?px/, `${selector} sizes in em`);
  }
  assert.match(rule(css, '.android .screen-area > img, .android .screen-area > .zoom > img'), /width: 100%;[^}]*aspect-ratio: 390 \/ 844;[^}]*object-fit: cover; object-position: top;/);
});

// R43: one window header, title on the left and minimise, maximise and close on the right, sized in em.
test('R43 (S63-S68): the three window frames share one header: title, then minimise, maximise and close', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, panel: 0 });
    const bars = [...document.querySelectorAll('.bar')];
    assert.equal(bars.length, 3);
    const titles = Object.fromEntries(bars.map((bar) => [bar.closest('section').id, bar.querySelector('.addr').textContent]));
    assert.deepEqual(titles, { disparate: 'disparate.com.ar', 'curso-inicial': 'Curso Inicial 2022 - UNLP Informática', pizzas: panelData('pizzas').app.caption[language] });
    for (const bar of bars) {
      assert.deepEqual([...bar.children].map((child) => child.className), ['addr', 'ctl']);
      assert.deepEqual([...bar.querySelectorAll('.ctl > i')].map((glyph) => glyph.className), ['min', 'max', 'cls']);
    }
    assert.equal(document.querySelector('#curso-inicial .bar').getAttribute('aria-hidden'), 'true');
    assert.ok(document.querySelector('#disparate .mtd-desk .bar').closest('[aria-hidden="true"]'));
    const pyzza = document.querySelector('#pizzas figure.browser > figcaption.bar');
    assert.ok(pyzza && !pyzza.closest('[aria-hidden="true"]'), 'the Pyzza! header is the read caption');
  }
  const css = STYLES();
  assert.match(rule(css, ':is(.mtd-desk, .browser)'), /--chrome: clamp\([^)]*cqi[^)]*\);/);
  assert.match(rule(css, '.bar'), /font-size: var\(--chrome\);/);
  for (const selector of ['.bar', '.bar .addr', '.bar .ctl', '.bar .ctl i']) assert.doesNotMatch(rule(css, selector), /\d(\.\d+)?px/, `${selector} sizes in em`);
  assert.doesNotMatch(css, /\.bar i \{[^}]*border-radius: 50%/, 'no macOS dots');
});

test('R50: the Tareas Hogar panel names no repository and has no note', () => {
  const { document } = setup();
  assert.equal(document.querySelector('#neurohogar .note'), null);
  assert.equal(document.querySelector('#neurohogar .repo'), null);
  assert.ok(!document.querySelector('#neurohogar').textContent.includes('github.com/neurohogar/tareas-hogar'));
});

test('the language button switches the whole page, keeps focus and announces the change', () => {
  const { document, state, changes } = setup();
  assert.equal(document.documentElement.lang, 'es');
  const button = document.querySelector('[data-role="language-toggle"]');
  assert.equal(button.getAttribute('aria-label'), UI.language.label.es);
  assert.equal(button.getAttribute('lang'), 'en');

  button.click();
  assert.equal(state.language, 'en');
  assert.equal(document.documentElement.lang, 'en');
  assert.equal(document.activeElement, document.querySelector('[data-role="language-toggle"]'));
  assert.deepEqual(changes, [{ language: 'en' }]);
  assert.deepEqual(ids(document), PANELS.map((panel) => panel.id));

  document.querySelector('[data-role="language-toggle"]').click();
  assert.equal(document.documentElement.lang, 'es');
});

test('R20 (S21): the corner controls are the language toggle only; a stored theme sets nothing', () => {
  const { document } = setup({ theme: 'light' });
  assert.deepEqual([...document.querySelectorAll('.corner-controls button')].map((button) => button.dataset.role), ['language-toggle']);
  assert.equal(document.documentElement.dataset.theme, undefined);
});

test('an unknown stored language falls back to Spanish', () => {
  const { document, state } = setup({ language: 'fr' });
  assert.equal(state.language, 'es');
  assert.equal(document.documentElement.lang, 'es');
});

test('the hero downloads the printable CV', () => {
  const { document } = setup();
  const download = document.querySelector('#hero [data-role="cv-download"]');
  assert.equal(download.getAttribute('href'), 'cv.pdf');
  assert.ok(download.hasAttribute('download'));
});

test('the hero states three facts and jumps to the projects and to email', () => {
  const hero = PANELS.find((panel) => panel.id === 'hero');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const facts = [...document.querySelectorAll('#hero .facts > div')]
      .map((fact) => [fact.querySelector('dt').textContent, fact.querySelector('dd').textContent]);
    assert.deepEqual(facts, hero.facts.map((fact) => [fact.value[language], fact.label[language]]));
    const projects = document.querySelector('#hero [data-role="jump-projects"]');
    assert.equal(projects.getAttribute('href'), `#${PANELS[1].id}`);
    assert.ok(projects.textContent.includes(hero.jumps.projects[language]));
    const email = document.querySelector('#hero [data-role="hero-email"]');
    assert.equal(email.getAttribute('href'), `mailto:${PROFILE.email}`);
    assert.equal(email.textContent, hero.jumps.contact[language]);
  }
});

test('contact shows the email, location, GitHub and the CV download, with no phone', () => {
  const contact = PANELS.find((panel) => panel.id === 'contacto');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const contacto = document.querySelector('#contacto');
    const mail = contacto.querySelector('[data-role="contact-email"]');
    assert.equal(mail.getAttribute('href'), `mailto:${PROFILE.email}`);
    assert.ok(contacto.querySelector('.location').textContent.trim());
    const github = contacto.querySelector('[data-role="contact-github"]');
    assert.equal(github.getAttribute('href'), PROFILE.github);
    assert.equal(github.getAttribute('target'), '_blank');
    assert.equal(github.getAttribute('rel'), 'noopener noreferrer');
    assert.ok(github.textContent.includes(contact.channels.github.label[language]));
    assert.ok(github.textContent.includes('github.com/reimonlp'));
    const cv = contacto.querySelector('[data-role="contact-cv"]');
    assert.equal(cv.getAttribute('href'), 'cv.pdf');
    assert.ok(cv.hasAttribute('download'));
    assert.ok(cv.textContent.includes(contact.channels.cv.label[language]));
    assert.equal(contacto.querySelectorAll('a[href*="github"]').length, 1);
    assert.equal(contacto.querySelectorAll('a[href^="tel:"]').length, 0);
  }
});

test('the hero shows the 3D figure of Ramón, described in the current language and fetched first', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    // The plates of the quality seal (R40, D37) are named by the seal, not part of the figure.
    const images = [...document.querySelectorAll('#hero img')].filter((img) => !img.closest('.bdd-mark'));
    assert.equal(images.length, 1);
    const [portrait] = images;
    assert.equal(portrait.getAttribute('src'), 'assets/site/avatar.webp');
    assert.match(portrait.getAttribute('srcset'), /avatar-450\.webp 450w/);
    assert.equal(portrait.getAttribute('alt'), language === 'es'
      ? 'Ramón Ligorria como muñeco 3D, con las manos en los bolsillos'
      : 'Ramón Ligorria as a 3D figure, hands in pockets');
    assert.equal(portrait.getAttribute('fetchpriority'), 'high');
    assert.ok(Number(portrait.getAttribute('width')) > 0 && Number(portrait.getAttribute('height')) > 0, 'reserves its box');
    assert.equal(portrait.closest('[aria-hidden="true"]'), null);
  }
});

test('index.html preloads the hero figure with the same candidates the image offers', () => {
  const html = readFileSync('index.html', 'utf8');
  const { document } = setup();
  const portrait = document.querySelector('#hero img');
  const withDot = (list) => list.split(', ').map((candidate) => `./${candidate}`).join(', ');
  const preload = html.match(/<link rel="preload" as="image"[^>]*>/)?.[0] ?? '';
  assert.match(preload, /href="\.\/assets\/site\/avatar\.webp"/);
  assert.ok(preload.includes(`imagesrcset="${withDot(portrait.getAttribute('srcset'))}"`), preload);
  assert.ok(preload.includes(`imagesizes="${portrait.getAttribute('sizes')}"`), preload);
  assert.match(preload, /fetchpriority="high"/);
});

// Reads the pixel width from a WebP header (lossy VP8, lossless VP8L or extended VP8X).
function webpWidth(file) {
  const bytes = readFileSync(file);
  const chunk = bytes.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return 1 + bytes.readUIntLE(24, 3);
  if (chunk === 'VP8L') return 1 + (bytes.readUInt16LE(21) & 0x3fff);
  return bytes.readUInt16LE(26) & 0x3fff;
}

test('every responsive image has its narrower copies on disk at the declared widths', () => {
  for (const [file, { width, variants }] of Object.entries(IMAGES)) {
    assert.equal(webpWidth(`assets/site/${file}`), width, file);
    for (const variant of variants) {
      assert.ok(variant < width, `${file} ${variant}`);
      assert.equal(webpWidth(`assets/site/${file.replace(/\.webp$/, `-${variant}.webp`)}`), variant, `${file} ${variant}`);
    }
  }
});

test('large images offer their narrower copies and say how wide they are shown', () => {
  const { document } = setup();
  // The project pages draw images of their own, from one folder below the portfolio.
  const pages = PAGES.map((page) => {
    const { document: own } = new JSDOM(readFileSync(`${page.id}/index.html`, 'utf8'), { url: `https://reimon.dev/${page.id}/` }).window;
    renderProjectPage(own, { language: 'es' }, page);
    return own;
  });
  const files = new Set();
  // A project page shows the panel's captures in its own phone, window, television, projection screen, bare photo or row of class frames, so it says its own width for them.
  const ownWidth = (img) => img.closest('.android, .browser, .tv, .screen, .photo, .class-frames') && img.ownerDocument !== document;
  for (const img of [document, ...pages].flatMap((each) => [...each.querySelectorAll('img')])) {
    const src = img.getAttribute('src');
    const entry = IMAGES[src.split('/').pop()];
    if (!entry) {
      assert.equal(img.getAttribute('srcset'), null, src);
      continue;
    }
    files.add(src.split('/').pop());
    const base = src.replace(/\.webp$/, '');
    assert.equal(img.getAttribute('srcset'),
      [...entry.variants.map((variant) => `${base}-${variant}.webp ${variant}w`), `${src} ${entry.width}w`].join(', '), src);
    if (ownWidth(img)) assert.ok(img.getAttribute('sizes'), src);
    else assert.equal(img.getAttribute('sizes'), entry.sizes, src);
  }
  assert.deepEqual([...files].sort(), Object.keys(IMAGES).sort(), 'every registered image is rendered');
});

test('the 3D figure of Ramón appears once on the page, in the hero, not in the skills panel', () => {
  const { document } = setup({ language: 'es', theme: 'dark' });
  const figures = [...document.querySelectorAll('img')].filter((img) => img.getAttribute('src') === 'assets/site/avatar.webp');
  assert.equal(figures.length, 1);
  assert.equal(figures[0].closest('section').id, 'hero');
  assert.equal(document.querySelectorAll('#conocimientos img:not(.langs img)').length, 0);
});

test('every image is named, captioned or hidden decoration, and only the hero loads eagerly', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    for (const img of document.querySelectorAll('main img')) {
      // An empty alt is right when the image is hidden decoration, its figure caption already names it,
      // or it is a plate of a logo that is named as a whole (R40).
      const named = img.closest('[aria-hidden="true"]') || img.closest('figure')?.querySelector('figcaption')?.textContent.trim()
        || img.closest('[role="img"]')?.getAttribute('aria-label');
      assert.ok(img.hasAttribute('alt'), `no alt attribute: ${img.getAttribute('src')}`);
      assert.ok(named || img.getAttribute('alt').trim(), `missing alt: ${img.getAttribute('src')}`);
      // The hero's figure is on screen at load; everything else, the logo plates included, loads lazily.
      assert.equal(img.getAttribute('loading'), img.closest('#hero') && !img.closest('.bdd-mark') ? null : 'lazy', img.getAttribute('src'));
    }
  }
});

test('external links open in a new tab without access to the opener', () => {
  const { document } = setup();
  const external = [...document.querySelectorAll('a[href^="http"]')];
  assert.ok(external.length >= 3);
  for (const link of external) {
    assert.equal(link.getAttribute('target'), '_blank');
    assert.match(link.getAttribute('rel'), /noopener/);
    assert.ok(link.textContent.trim() || link.getAttribute('aria-label'), link.href);
  }
});

test('the faculty logo swaps to the narrow version on small screens', () => {
  const { document } = setup();
  const source = document.querySelector('#formacion picture source');
  assert.equal(source.getAttribute('media'), '(max-width: 719px)');
  assert.match(source.getAttribute('srcset'), /^assets\/site\/.+\.webp$/);
});

test('the rendered page states no forbidden fact in either language', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const html = document.querySelector('#app').outerHTML;
    assert.equal(hasForbiddenText(html), false, language);
    assert.doesNotMatch(html, /\bPHP\b|Clojure/);
  }
});

test('the page title and description follow the language', () => {
  const dom = new JSDOM('<!doctype html><html><head><title>x</title><meta name="description" content="x"></head><body><div id="app"></div></body></html>');
  const { document } = dom.window;
  const state = { language: 'es', theme: 'dark' };
  renderPage(document, state);
  assert.equal(document.title, UI.title.es);
  assert.equal(document.querySelector('meta[name="description"]').content, UI.description.es);
  document.querySelector('[data-role="language-toggle"]').click();
  assert.equal(document.title, UI.title.en);
  assert.equal(document.querySelector('meta[name="description"]').content, UI.description.en);
});

test('index.html states the Spanish title, description and link preview the model defines', async () => {
  const { readFile } = await import('node:fs/promises');
  const { document } = new JSDOM(await readFile(new URL('../../index.html', import.meta.url), 'utf8')).window;
  const meta = (selector) => document.querySelector(selector)?.getAttribute('content');
  assert.equal(document.title, UI.title.es);
  assert.equal(meta('meta[name="description"]'), UI.description.es);
  assert.equal(meta('meta[property="og:title"]'), UI.title.es);
  assert.equal(meta('meta[property="og:description"]'), UI.description.es);
  assert.equal(meta('meta[property="og:image"]'), 'https://reimon.dev/assets/og-image.jpg');
  assert.equal(meta('meta[name="twitter:card"]'), 'summary_large_image');
  assert.equal(document.querySelector('link[rel="icon"]').getAttribute('href'), './assets/icon.svg');
  assert.equal(document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href'), './assets/apple-touch-icon.png');
});

test('app screenshots are buttons that name what they enlarge, and photos are not', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const buttons = [...document.querySelectorAll('[data-role="zoom"]')];
    const sources = buttons.map((button) => button.querySelector('img').getAttribute('src'));
    const expected = [...PANELS.find((p) => p.id === 'neurohogar').shots, ...PANELS.find((p) => p.id === 'menu').shots, ...PANELS.find((p) => p.id === 'proyectos').shots, ...PANELS.find((p) => p.id === 'turnero').shots,
      ...PANELS.find((p) => p.id === 'cinema').shots, PANELS.find((p) => p.id === 'cinema').app,
      PANELS.find((p) => p.id === 'curso-inicial').shots[0], ...PANELS.find((p) => p.id === 'leadership').lessons.flatMap((course) => course.shots),
      ...PANELS.find((p) => p.id === 'pizzas').shots,
      // The Pyzza! costing capture is drawn twice, the strip's thumbnail and the browser window; each size shows one.
      PANELS.find((p) => p.id === 'pizzas').app, PANELS.find((p) => p.id === 'pizzas').app].map((shot) => shot.src);
    assert.deepEqual(sources, expected, language);
    for (const button of buttons) {
      assert.equal(button.getAttribute('type'), 'button');
      assert.equal(button.getAttribute('aria-label'), `${UI.viewer.open[language]}: ${button.querySelector('img').alt}`);
    }
  }
});


test('a project with a public repository links to it from its panel, in a new tab without the opener', () => {
  const { document } = setup({ language: 'es', theme: 'dark', panel: 0 });
  for (const item of PANELS.filter((p) => p.link)) {
    const anchor = document.querySelector(`#${item.id} a[href="${item.link}"]`);
    assert.ok(anchor, item.id);
    assert.equal(anchor.textContent, item.link.replace('https://', ''));
    assert.equal(anchor.getAttribute('target'), '_blank');
    assert.equal(anchor.getAttribute('rel'), 'noopener noreferrer');
  }
  assert.ok(PANELS.find((p) => p.id === 'ventiladores').link, 'the fan controller repository is public');
  assert.equal(PANELS.find((p) => p.id === 'curso-inicial').link, undefined, 'the intro course links nowhere (R37)');
});

test('archnas and the fan controller that cools it share one panel, half each', () => {
  const expected = { es: /ventiladores de archnas/, en: /archnas's fans/ };
  for (const [language, cooled] of Object.entries(expected)) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const shared = document.getElementById('ventiladores');
    assert.equal(shared.getAttribute('aria-labelledby'), 'archnas-title ventiladores-title');
    const [nas, fan] = shared.querySelectorAll('.half');
    assert.equal(shared.querySelectorAll('.half').length, 2);
    assert.equal(nas.querySelector('h2').textContent, 'archnas');
    assert.match(nas.querySelector('.lead').textContent, /bcachefs/);
    assert.match(nas.querySelector('.lead').textContent, /Tailscale/);
    assert.equal(nas.querySelector('svg.tower').getAttribute('aria-hidden'), 'true', 'the white mid tower is decorative');
    const seam = shared.querySelector('.seam');
    assert.equal(seam.getAttribute('aria-hidden'), 'true');
    assert.equal(seam.previousElementSibling, nas, 'the seam sits between the halves');
    assert.equal(seam.querySelector('.plus').textContent, '+', 'archnas plus its controller');
    assert.equal(seam.querySelectorAll('svg.bolt').length, 2, 'the diagonal drawn for side by side and stacked');
    assert.equal(fan.querySelector('h2').id, 'ventiladores-title');
    assert.match(fan.querySelector('.lead').textContent, cooled, 'the board is the one that cools archnas');
    assert.ok(fan.querySelector('img.board'));
    assert.doesNotMatch(shared.textContent, /192\.168\./, 'no address of the home network');
  }
});

test('the fan controller is drawn plugged straight into the motherboard USB 2.0 header, never covering the repository link', () => {
  const described = { es: /header USB 2\.0 de la motherboard/, en: /motherboard's USB 2\.0 header/ };
  for (const [language, plugged] of Object.entries(described)) {
    const { document } = setup({ language });
    const board = document.querySelector('#ventiladores .half-fan img.board');
    assert.equal(board.getAttribute('src'), 'assets/site/fan-usb-header.webp');
    assert.match(board.getAttribute('alt'), plugged);
  }
  assert.match(STYLES(), /\.half-fan \.board \{[^}]*pointer-events: none;/, 'the enlarged render lets clicks through to the link above it');
});

test('Cinema CEFI follows reiBOT, projects the week\'s results and offers three more pages to enlarge', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const cinema = document.getElementById('cinema');
    assert.equal(document.getElementById('reibot').nextElementSibling, cinema, 'both were built for Franja Morada');
    assert.match(cinema.querySelector('.lead').textContent, /Google/);
    assert.match(cinema.querySelector('.lead').textContent, /Trello/);
    const projected = cinema.querySelector('.screen button.zoom img');
    assert.match(projected.getAttribute('src'), /cine-resultados\.webp$/);
    assert.equal(cinema.querySelectorAll('.screens button.zoom').length, 3);
    assert.equal(cinema.querySelector('.art-bg').getAttribute('aria-hidden'), 'true', 'curtains and beam are decorative');
  }
});

test('the Pyzza! panel: its wordmark, its five "Head: detail" bullets and the Margarita receipt as label and value pairs', () => {
  const pizzas = PANELS.find((p) => p.id === 'pizzas');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const panel = document.getElementById('pizzas');
    const title = panel.querySelector('h2');
    assert.equal(title.id, 'pizzas-title');
    assert.equal(title.firstElementChild.tagName.toLowerCase(), 'svg');
    assert.equal(title.firstElementChild.getAttribute('aria-hidden'), 'true');
    assert.equal(title.querySelector('.py').textContent, 'Py');
    assert.equal(title.querySelector('.zza').textContent, 'zza!');
    assert.equal(title.textContent, 'Pyzza!');
    assert.deepEqual([...panel.querySelectorAll('a')].map((link) => link.getAttribute('href')), ['pyzza/'], 'its one link is its detail page, none to the app (R5, R55)');

    const items = [...panel.querySelectorAll('.gains li')];
    assert.deepEqual(items.map((item) => item.textContent), pizzas.bullets.map((bullet) => bullet[language]));
    for (const item of items) {
      assert.ok(item.querySelector(':scope > strong').textContent);
      assert.match(item.querySelector(':scope > span').textContent, /^: /);
    }

    const ticket = panel.querySelector('figure.ticket');
    assert.equal(ticket.getAttribute('aria-hidden'), null);
    assert.equal(ticket.querySelector('figcaption').textContent, pizzas.receipt.title[language]);
    assert.deepEqual([...ticket.querySelectorAll('dl > div')].map((row) => [row.querySelector('dt').textContent, row.querySelector('dd').textContent, row.className]),
      pizzas.receipt.rows.map((row) => [row.label[language], row.value[language], row.kind ?? '']));
    assert.equal(ticket.querySelector(':scope > p').textContent, pizzas.receipt.note[language]);
  }
});

test('the stylesheet shows the Pyzza! costing capture once per size and trims phones off the picture, its chips included (R55), not out of reach', () => {
  const css = readFileSync(new URL('../../src/ui/styles.css', import.meta.url), 'utf8');
  // A rule inside a given @media block (no other @media between them).
  const inBlock = (condition, rule) => assert.match(css, new RegExp(`@media ${condition.replace(/[()]/g, '\\$&')} \\{[^@]*${rule}`), `${condition}: ${rule}`);
  assert.match(css, /#pizzas \.browser \{ display: none;/);
  inBlock('(min-width: 960px)', '#pizzas \\.screens \\.costing \\{ display: none; \\}');
  inBlock('(min-width: 960px)', '#pizzas \\.browser \\{ display: block; \\}');
  inBlock('screen and (max-width: 719px)', '#pizzas \\.polaroids, #pizzas \\.gains li > span, #pizzas \\.chips \\{\\s*position: absolute;[^}]*clip-path: inset\\(50%\\)');
  inBlock('screen and (max-width: 719px) and (max-height: 700px)', '#pizzas \\.ticket,[^{]*\\{\\s*position: absolute;[^}]*clip-path: inset\\(50%\\)');
  assert.doesNotMatch(css, /#pizzas \.(ticket|polaroids|gains li > span|chips)[^{]*\{[^}]*display: none/);
});

test('the receipt\'s leader dots are drawn but not announced: every generated content on a receipt label carries empty alternative text', () => {
  const css = readFileSync(new URL('../../src/ui/styles.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/\.ticket[^{}]*dt::after \{([^}]*)\}/g)].map((match) => match[1]);
  assert.ok(rules.length > 0, 'the receipt has a leader-dot rule');
  for (const body of rules) {
    const contents = [...body.matchAll(/content:\s*([^;]+);/g)].map((match) => match[1].trim());
    const last = contents.at(-1);
    assert.ok(last === 'none' || /\/\s*""$/.test(last), `the last content declaration hides its text from assistive technology: ${last}`);
  }
});

test('the Student Union panel shows its two courses as cards: a linked title, its meta and a row of class frames', () => {
  const leadership = PANELS.find((p) => p.id === 'leadership');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark', panel: 0 });
    const courses = [...document.querySelectorAll('#leadership .lessons .taught')];
    assert.equal(courses.length, leadership.lessons.length, language);
    courses.forEach((card, index) => {
      const course = leadership.lessons[index];
      const head = card.querySelector('h3');
      assert.equal(head.textContent, `${course.title[language]} · ${course.meta[language]}`);
      const links = head.querySelectorAll('a');
      assert.equal(links.length, 1);
      assert.equal(links[0].textContent, course.title[language]);
      assert.equal(links[0].getAttribute('href'), course.link);
      assert.equal(links[0].getAttribute('target'), '_blank');
      assert.equal(links[0].getAttribute('rel'), 'noopener noreferrer');
      assert.equal(head.querySelector('.sr-only').textContent, ' · ', 'the separator is read, not shown');
      const figures = [...card.querySelectorAll('ul.frames > li > figure')];
      assert.equal(figures.length, course.shots.length);
      figures.forEach((figure, at) => {
        const shot = course.shots[at];
        const button = figure.querySelector('button[data-role="zoom"]');
        assert.equal(button.getAttribute('aria-label'), `${UI.viewer.open[language]}: ${shot.alt[language]}`);
        assert.equal(button.querySelector('img').getAttribute('src'), shot.src);
        assert.equal(figure.querySelector('figcaption').textContent, shot.caption[language]);
      });
    });
    assert.equal(document.querySelectorAll('#leadership iframe, #leadership video, #leadership embed, #leadership object').length, 0, 'no embedded player');
    assert.equal(document.querySelectorAll('#leadership .work-photo [data-role="zoom"]').length, 0, 'the team photo stays a photo');
  }
});

test('the stylesheet trims the Student Union pieces off phones without hiding them from screen readers, and keeps 44-pixel frames', () => {
  const css = readFileSync(new URL('../../src/ui/styles.css', import.meta.url), 'utf8');
  const inBlock = (condition, rule) => assert.match(css, new RegExp(`@media ${condition.replace(/[()]/g, '\\$&')} \\{[^@]*${rule}`), `${condition}: ${rule}`);
  inBlock('screen and (max-width: 719px)', '#leadership \\.chips, #leadership \\.frames figcaption \\{\\s*position: absolute;[^}]*clip-path: inset\\(50%\\)');
  inBlock('screen and (max-width: 719px)', '#leadership \\.frames \\.zoom \\{[^}]*min-width: 44px; min-height: 44px;');
  assert.doesNotMatch(css, /#leadership [^{]*(\.chips|figcaption)[^{]*\{[^}]*display: none/);
  assert.match(css, /#leadership \.taught h3 a::after \{ content: ' ↗' \/ '';/, 'the arrow has an empty alternative');
});

// ---------- Panel format, FAU, Mate, Curso Inicial, Restobar, skills and the bdd-pipeline logo (R31-R40) ----------

const STYLES = () => readFileSync(new URL('../../src/ui/styles.css', import.meta.url), 'utf8');
const textOf = (node) => node.textContent.replace(/\s+/g, ' ').trim();
const panelData = (id) => PANELS.find((p) => p.id === id);

test('no project panel draws a place or note line, and education and contact carry no label', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    assert.equal(document.querySelectorAll('.place, .note, .note-text').length, 0);
    for (const id of ['hero', 'conocimientos', 'formacion', 'contacto']) assert.equal(document.querySelectorAll(`#${id} .kicker, #${id} .eyebrow`).length, 0, id);
    assert.equal(document.querySelector('#turnero .chapter').dataset.chapter, 'unlp');
  }
});

test('the FAU panel is a work order beside the photo that proves it, with four icon tiles', () => {
  const fau = panelData('fau');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const panel = document.getElementById('fau');
    assert.equal(textOf(panel.querySelector('.eyebrow')), fau.eyebrow[language]);
    assert.equal(textOf(panel.querySelector('.lead')), fau.lead[language]);
    assert.equal(textOf(panel.querySelector('.order figcaption')), fau.checklist.title[language]);
    assert.deepEqual([...panel.querySelectorAll('.order li')].map(textOf), fau.checklist.rows.map((row) => row[language]));
    assert.deepEqual([...panel.querySelectorAll('.chips li')].map(textOf), fau.tags.map((tag) => tag[language]));
    const tiles = [...panel.querySelectorAll('.scope li')];
    assert.deepEqual(tiles.map(textOf), fau.tiles.map((tile) => tile.name[language]));
    assert.ok(tiles.every((tile) => tile.querySelector('svg[aria-hidden="true"]')), 'every tile has a decorative SVG icon');
    const photo = panel.querySelector('figure.bench-photo');
    assert.equal(photo.querySelector('img').getAttribute('alt'), fau.photo.alt[language]);
    assert.equal(photo.querySelector('figcaption'), null, 'the photo has no callout');
    assert.equal(panel.querySelector('a, button, [data-role="zoom"]'), null, 'no link and nothing to enlarge');
  }
});

test('the Mate, Tinta y Disparate panel: bullets split in head and detail, the flow, chips, one live link and two decorative captures', () => {
  const mtd = panelData('disparate');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const panel = document.getElementById('disparate');
    assert.equal(textOf(panel.querySelector('h2')), mtd.title[language]);
    assert.deepEqual([...panel.querySelectorAll('.gains li')].map(textOf), mtd.bullets.map((bullet) => bullet[language]));
    assert.deepEqual([...panel.querySelectorAll('.gains li > strong')].map(textOf), mtd.bullets.map((bullet) => bullet[language].split(': ')[0]));
    assert.deepEqual([...panel.querySelectorAll('.mtd-flow li')].map(textOf), mtd.flow.map((step) => step[language]));
    assert.deepEqual([...panel.querySelectorAll('.chips li')].map(textOf), mtd.stack.map((item) => item[language]));
    const links = [...panel.querySelectorAll('a')];
    assert.equal(links.length, 1);
    assert.equal(textOf(links[0]), mtd.live.label[language]);
    assert.deepEqual([links[0].getAttribute('href'), links[0].target, links[0].rel], [mtd.live.href, '_blank', 'noopener noreferrer']);
    assert.equal(links[0].querySelector('.dot'), null, 'the live indicator is not a progress dot');
    const captures = [...panel.querySelectorAll('img')].filter((img) => !img.closest('.bdd-mark, .built-badge'));
    assert.deepEqual(captures.map((img) => [img.getAttribute('src'), img.getAttribute('alt')]), [[mtd.captures.desktop, ''], [mtd.captures.mobile, '']]);
    assert.equal(panel.querySelector('button, [data-role="zoom"]'), null);
  }
});

test('the Curso Inicial window frame holds only the capture of the original app, a button with its real size', () => {
  const curso = panelData('curso-inicial');
  const [capture] = curso.shots;
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const frame = document.querySelector('#curso-inicial .browser');
    assert.deepEqual([...frame.children].map((child) => child.className), ['bar', 'zoom']);
    const button = frame.querySelector('button[data-role="zoom"]');
    assert.equal(button.getAttribute('aria-label'), `${UI.viewer.open[language]}: ${capture.alt[language]}`);
    const img = button.querySelector('img');
    assert.equal(img.getAttribute('alt'), capture.alt[language]);
    const size = IMAGES['curso-original.webp'];
    assert.deepEqual([Number(img.getAttribute('width')), Number(img.getAttribute('height'))], [size.width, size.height]);
    const seal = document.querySelector('#curso-inicial .seal');
    assert.equal(seal.getAttribute('alt'), curso.seal.alt[language]);
    assert.equal(seal.closest('button, a'), null);
    assert.deepEqual([...document.querySelectorAll('#curso-inicial a')].map((link) => link.getAttribute('href')), ['curso-inicial/'], 'its one link is its detail page (R53)');
  }
  // Shown whole: scaled to the frame's width, never cropped to a height.
  assert.match(STYLES(), /#curso-inicial \.browser img \{ display: block; width: 100%; height: auto; \}/);
  assert.doesNotMatch(STYLES(), /#curso-inicial[^{]*(img|\.zoom|\.browser)[^{]*\{[^}]*(object-fit: cover|max-height)/);
});

test('Restobar Friends shows its photo framed as an image, decorative, beside the copy', () => {
  const { document } = setup();
  const frame = document.querySelector('#friends figure.rb-frame');
  const images = frame.querySelectorAll('img');
  assert.equal(images.length, 1);
  assert.equal(images[0].getAttribute('alt'), '');
  assert.equal(images[0].getAttribute('src'), panelData('friends').photos[0]);
  assert.equal(document.querySelector('#friends button, #friends a'), null);
  assert.doesNotMatch(STYLES(), /#friends[^{]*\{[^}]*url\(/);
});

test('R38: Restobar Friends lays two described, captioned prints of a show night under its photo, never enlarged', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language });
    const prints = [...document.querySelectorAll('#friends .rb-prints > figure.rb-print')];
    assert.deepEqual(prints.map((print) => print.querySelector('img').getAttribute('src')), panelData('friends').prints.map((print) => print.src));
    assert.deepEqual(prints.map((print) => print.querySelector('img').getAttribute('alt')), panelData('friends').prints.map((print) => print.alt[language]));
    assert.deepEqual(prints.map((print) => print.querySelector('figcaption').textContent), panelData('friends').prints.map((print) => print.caption[language]));
    assert.equal(document.querySelector('#friends .rb-prints [data-role="zoom"]'), null, 'the prints are not enlarged');
  }
  // Below 960px the prints follow the copy: their wrapper gives way so they join the panel's grid after the chips.
  assert.match(STYLES(), /\.rb-media \{ display: contents; \}/);
  assert.match(STYLES(), /\.rb-prints \{ order: 1;/);
});

test('the skills panel lists one row per field with its tools, all in the accent colour, three per row without wrapping', () => {
  const skills = panelData('conocimientos');
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const rows = [...document.querySelectorAll('#conocimientos .sk-rows > div')];
    assert.deepEqual(rows.map((row) => textOf(row.querySelector('dt'))), skills.groups.map((group) => group.title[language]));
    rows.forEach((row, index) => assert.deepEqual([...row.querySelectorAll('dd > span')].map(textOf), skills.groups[index].items.map((item) => item[language])));
    assert.equal(document.querySelectorAll('#conocimientos h2').length, 1);
    assert.equal(document.querySelectorAll('#conocimientos .on, #conocimientos .band').length, 0, 'no tool is highlighted over the others');
  }
  const css = STYLES();
  assert.match(css, /\.sk-rows dd \{ display: grid; grid-template-columns: repeat\(3, [^}]*color: var\(--accent\); \}/);
  assert.match(css, /\.sk-rows dd span \{ white-space: nowrap; \}/);
  for (const match of css.matchAll(/\.sk-rows dd \{[^}]*grid-template-columns: ([^;]+);/g)) assert.match(match[1], /^repeat\(3, /);
});

test('the bdd-pipeline logo: the insignia opens its title row, the hero carries the seal and the panels built with it a badge', () => {
  const built = PANELS.filter((p) => p.builtWith).map((p) => p.id);
  assert.deepEqual(built, ['hero', 'neurohogar', 'menu', 'disparate', 'proyectos']);
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const insignia = document.querySelector('#bdd-pipeline .bdd-mark.insignia');
    assert.equal(insignia.nextElementSibling, document.getElementById('bdd-pipeline-title'));
    assert.ok(insignia.parentElement.matches('.insignia-row'));
    assert.deepEqual([insignia.getAttribute('role'), insignia.getAttribute('aria-label'), insignia.getAttribute('title')], ['img', 'bdd-pipeline', null]);
    const marks = [...document.querySelectorAll('.bdd-mark:not(.insignia)')];
    assert.deepEqual(marks.map((mark) => mark.closest('section').id), ['hero']);
    const [seal] = marks;
    assert.deepEqual([seal.getAttribute('role'), seal.getAttribute('aria-label'), seal.getAttribute('title')], ['img', UI.builtWith[language], UI.builtWith[language]]);
    assert.ok(seal.parentElement.matches('.built-with') && !seal.closest('h1, h2'));
    assert.deepEqual([...document.querySelectorAll('.built-badge')].map((badge) => badge.closest('section').id), built.slice(1));
    for (const id of built.slice(1)) assert.equal(document.querySelector(`#${id}-title`).querySelector('img, .bdd-mark'), null, `${id}: no mark in the title`);
    for (const mark of [insignia, seal]) {
      assert.deepEqual([...mark.querySelectorAll('img')].map((img) => [img.className, img.getAttribute('src'), img.getAttribute('alt'), img.getAttribute('loading')]),
        [['on-light', 'assets/site/bdd-logo.svg', '', 'lazy'], ['on-dark', 'assets/site/bdd-logo-light.svg', '', 'lazy']]);
      assert.equal(mark.closest('a, button, [data-role="zoom"]'), null);
      assert.ok(!mark.classList.contains('seal'));
    }
  }
});

test('the stylesheet sizes the logos in fixed pixels and shows the plate for the real background, on paper the dark one', () => {
  const css = STYLES();
  const inBlock = (condition, rule) => assert.match(css, new RegExp(`@media ${condition.replace(/[()]/g, '\\$&')} \\{[^@]*${rule}`), `${condition}: ${rule}`);
  assert.match(css, /\.bdd-mark \.on-light \{ display: none; \}/);
  assert.match(css, /\.bdd-mark\.insignia \{ width: 120px; height: 120px;/);
  inBlock('(max-width: 719px)', '\\.bdd-mark\\.insignia \\{ width: 72px; height: 72px;');
  inBlock('screen and (max-width: 719px) and (max-height: 700px)', '\\.insignia-row \\.bdd-mark\\.insignia \\{ width: 44px; height: 44px;');
  assert.doesNotMatch(css, /\.bdd-mark[^{]*\{[^}]*(width|height): clamp/);
  // One dark screen (R20): no rule depends on a theme; the hero seal keeps its light plate.
  assert.doesNotMatch(css, /data-theme/);
  assert.doesNotMatch(css, /#contacto[^{]*\.bdd-mark|#contacto[^{]*\.built-with|#contacto[^{]*\.built-badge/, 'Contacto carries no mark');
  inBlock('print', '\\.bdd-mark \\.on-light, \\.built-badge \\.on-light \\{ display: block; \\}\\s*\\.bdd-mark \\.on-dark, \\.built-badge \\.on-dark \\{ display: none; \\}');
  assert.match(css, /\.built-with \{ position: absolute; right: [^;]+; bottom: [^;]+;/);
});

// D37-D39: the hero's quality seal is 72px, 56px at 600px wide and below, with a soft shadow that print drops.
test('the hero seal is 72px, 56px on phones, and casts a soft shadow on screen only', () => {
  const css = STYLES();
  assert.match(css, /#hero \.built-with \.bdd-mark\.mini \{[^}]*width: 72px; height: 72px;[^}]*filter: drop-shadow\(0 \d+px [1-9]\d*px [^)]+\);/);
  assert.match(css, /@media \(max-width: 600px\) \{\s*#hero \.built-with \.bdd-mark\.mini \{ width: 56px; height: 56px; \}/);
  assert.match(css, /@media print \{[^@]*\.bdd-mark\.insignia, #hero \.built-with \.bdd-mark\.mini \{ filter: none; \}/);
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'light' });
    const seal = document.querySelector('#hero > .built-with > .bdd-mark.mini');
    assert.ok(seal, 'the seal is held at the end of the hero');
    assert.equal(document.querySelector('#hero').lastElementChild, seal.parentElement);
    assert.equal(document.querySelectorAll('#contacto .bdd-mark').length, 0);
  }
});

// D36: the seal is artwork over the capture's corner; a click on it lands on the seal and opens nothing.
test('the Curso Inicial seal takes the click: it does not let it through to the capture', () => {
  const css = STYLES();
  const seals = [...css.matchAll(/(?:^|\})\s*([^{}]*\.seal\b[^{}]*)\{([^}]*)\}/g)];
  assert.ok(seals.length > 0);
  for (const [, selector, body] of seals) assert.doesNotMatch(body, /pointer-events: none/, `${selector.trim()}: the seal lets no click through`);
  assert.match(css, /\.seal \{[^}]*pointer-events: auto;/);
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, theme: 'dark' });
    const seal = document.querySelector('#curso-inicial img.seal');
    assert.equal(seal.closest('button, a, [data-role="zoom"]'), null);
    seal.click();
    assert.equal(document.querySelector('[data-role="viewer"]')?.hasAttribute('open') ?? false, false, 'clicking the seal opens nothing');
  }
});

// ---------- The bdd-pipeline panel in the logo's identity (D40, D41) ----------

const rule = (css, selector) => {
  const at = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((chunk) => chunk.split('{')).find(([head]) => head?.trim() === selector);
  assert.ok(at, `a rule for ${selector}`);
  return at[1];
};
const hex = (value) => {
  const [r, g, b, a = 'ff'] = value.replace('#', '').match(/../g);
  return [r, g, b, a].map((part) => parseInt(part, 16) / 255);
};
const over = (top, under) => top.slice(0, 3).map((channel, index) => channel * top[3] + under[index] * (1 - top[3])).concat(1);
const luminance = (rgb) => rgb.slice(0, 3).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('the bdd-pipeline panel takes the logo palette: slate ground, emerald accent, outlined ghost, numbers on the dark plate', () => {
  const css = STYLES();
  const panel = rule(css, '#bdd-pipeline');
  assert.match(panel, /--c: #34d399;/);
  assert.match(panel, /--plate: #0f172a;/);
  assert.match(panel, /--plate-light: #f1f5f9;/);
  assert.match(panel, /background: radial-gradient\([^)]*#1e293b[^)]*\), #020617;/);
  assert.doesNotMatch(css, /#8b9dff|#232a66|#0a0c1c|#3b4170|#2b3160|#dfe4ff/i, 'no indigo left');
  assert.match(rule(css, '#bdd-pipeline .ghost'), /color: transparent; -webkit-text-stroke: 2px #[0-9a-f]+;/);
  assert.match(rule(css, '.loop .step'), /background: var\(--plate\);[^]*color: #fff;/);
  assert.doesNotMatch(css, /\.term\b/, 'no terminal');
  assert.match(rule(css, '.narration'), /border-left: 2px solid var\(--c\);/);
  assert.match(rule(css, '.art .chips li'), /color: var\(--c\);/);
  assert.doesNotMatch(css, /#bdd-pipeline \.chips li \{/, 'the chips keep the emerald itself');
  // The case is still the same markup: no gate shape or colour lives in the DOM.
  const { document } = setup({ language: 'es', theme: 'light' });
  assert.equal(document.querySelectorAll('#bdd-pipeline .roles .gate').length, 10);
});

test('each gate is the logo plate in small, lit by its state, with the line in the same colour', () => {
  const css = STYLES();
  const gate = rule(css, '.loop .gate');
  assert.match(gate, /width: 16px;\s*height: 16px;\s*border-radius: 4\.5px;/);
  assert.match(gate, /background: radial-gradient\(circle at 50% 50%, var\(--s\) 0 3\.2px, transparent 3\.8px\), #1e293b;/, 'before it runs: a dark plate with a dim light');
  assert.doesNotMatch(gate, /rotate/, 'a square, not a diamond');
  assert.match(rule(css, '.loop [data-state="pass"] .gate, .loop [data-state="fail"] .gate, .loop [data-state="ask"] .gate'), /var\(--plate-light\)/);
  const working = rule(css, '.loop [data-state="working"] .gate, .loop [data-state="escalate"] .gate');
  assert.match(working, /, var\(--plate\);/);
  assert.match(working, /animation: gate-pulse /);
  assert.match(rule(css, '.loop [data-state="pass"] .gate'), /--s: #059669;/);
  const states = { '[data-state]': '#334155', '[data-state="working"]': '#e2e8f0', '[data-state="fail"]': '#f87171', '[data-state="ask"], [data-state="escalate"]': '#fbbf24', '[data-state="pass"]': '#10b981' };
  for (const [selector, colour] of Object.entries(states)) assert.match(rule(css, selector), new RegExp(`--s: ${colour};`));
  assert.match(rule(css, '.loop [data-row]::before'), /background: var\(--s\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.loop \[data-row\] \.gate \{ animation: none; \}/);
  assert.match(css, /@media print \{\s*@page [^@]*#bdd-pipeline \.loop \.gate \{[^}]*var\(--plate-light\) !important;[^}]*animation: none;[^}]*print-color-adjust: exact;/);
});

test('every text of the bdd-pipeline panel reaches 4.5 to 1 on its slate ground and plates', () => {
  const grounds = ['#020617', '#1e293b', '#0f172a'].map(hex);
  const chip = over(hex('#0f172acc'), hex('#1e293b'));
  const texts = {
    title: '#ffffff', accent: '#34d399', lead: '#ffffffc2', 'role names': '#e2e8f0', 'role descriptions': '#ffffffc4',
    narration: '#ffffffd9', 'approval': '#ffe3a1', working: '#e2e8f0', fail: '#f87171', ask: '#fbbf24', pass: '#10b981'
  };
  for (const [name, colour] of Object.entries(texts)) {
    for (const ground of [...grounds, chip]) {
      const got = ratio(over(hex(colour), ground), ground);
      assert.ok(got >= 4.5, `${name} ${colour} reaches ${got.toFixed(2)} to 1`);
    }
  }
  const css = STYLES();
  for (const [selector, colour] of [['.roles code', '#e2e8f0'], ['.roles span', '#ffffffc4'], ['.loop .step', '#fff']]) {
    assert.match(rule(css, selector), new RegExp(`(^|[; ])color: ${colour};`), selector);
  }
});

test('the stylesheet takes the FAU, Mate and Curso Inicial phone pieces off the picture without hiding them from screen readers', () => {
  const css = STYLES();
  assert.match(css, /@media screen and \(max-width: 719px\) \{\s*#fau \.scope, #fau \.chips, #disparate \.mtd-flow, #disparate \.chips, #disparate \.gains li > span,\s*#curso-inicial \.chips, #curso-inicial \.gains li > span,[^{]*\{\s*position: absolute;[^}]*clip-path: inset\(50%\)/);
  assert.doesNotMatch(css, /(#fau|\.bench|#disparate|\.mtd|#curso-inicial)[^{]*(\.scope|\.chips|\.mtd-flow|\.gains li span|\.gains li > span)[^{]*\{[^}]*display: none/);
});

// R40 (S42-S48): the built-with badge reads as its count and two lines; its logo is decoration.
test('R40 (S42-S48): each panel built with the pipeline ends its title row with a badge: count, two lines, divider and logo', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, panel: 0 });
    for (const id of ['neurohogar', 'disparate', 'proyectos']) {
      const badge = document.querySelector(`#${id} .built-badge`);
      const row = badge.parentElement;
      assert.ok(row.matches('.title-row') && row.firstElementChild === document.getElementById(`${id}-title`) && row.lastElementChild === badge, id);
      assert.equal(badge.getAttribute('title'), UI.builtWith[language]);
      // Read as text, in this order: the count, then its two lines (the accessible name core gives the badge).
      const read = [badge.querySelector('.count > b'), ...badge.querySelectorAll('.count-text > *')].map(textOf);
      const parts = badgeParts(panelData(id), language);
      assert.deepEqual(read, [parts.count, parts.scenarios, parts.verified]);
      assert.deepEqual(read, [String(panelData(id).scenarios), UI.badge.scenarios[language], UI.badge.verified[language]]);
      const logo = badge.querySelector('.badge-logo');
      assert.equal(logo.getAttribute('aria-hidden'), 'true');
      assert.deepEqual([...logo.querySelectorAll('img')].map((img) => [img.className, img.getAttribute('src'), img.getAttribute('alt')]),
        [['on-dark', 'assets/site/bdd-logo-platinum.svg', ''], ['on-light', 'assets/site/bdd-logo.svg', '']]);
      assert.equal(badge.closest('a, button'), null);
    }
  }
  const css = STYLES();
  assert.match(rule(css, '.built-badge'), /background: #0b0d10;/, 'an opaque box, so the count reaches 4.5 to 1');
  assert.match(rule(css, '.built-badge img'), /width: 46px; height: 46px;/);
  assert.match(rule(css, '.built-badge .badge-logo'), /border-left: 1px solid/);
  assert.match(css, /@media screen and \(min-width: 601px\) \{\s*\.title-row \{ display: contents; \}\s*\.title-row > \.built-badge \{ position: absolute; right: [^;]+; bottom: [^;]+;/);
  assert.match(css, /@media screen and \(max-width: 600px\) \{[^@]*\.title-row \{ display: flex; flex-wrap: nowrap;[^@]*\.count-text > small \{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset\(50%\);[^@]*\.title-row > \.built-badge img \{ width: 30px; height: 30px;/);
});

// R41 (S54, S55): Tareas Hogar's bullets are "Head: detail"; phones keep the heads, readers get the details.
test('R41 (S54, S55): Tareas Hogar bullets have a bold head and a detail that phones take off the picture only', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, panel: 0 });
    const items = [...document.querySelectorAll('#neurohogar .why li')];
    assert.deepEqual(items.map(textOf), panelData('neurohogar').bullets.map((bullet) => bullet[language]));
    assert.deepEqual(items.map((item) => item.querySelector(':scope > strong').textContent), panelData('neurohogar').bullets.map((bullet) => bullet[language].split(': ')[0]));
    assert.equal(document.querySelector('#proyectos .why strong'), null, 'Germinator keeps a plain list');
  }
  assert.match(STYLES(), /@media screen and \(max-width: 719px\) \{\s*[^{]*#neurohogar \.why li > span,[^{]*\{\s*position: absolute;[^}]*clip-path: inset\(50%\)/);
});

// R46 (S80-S83): the sample chat in WhatsApp on the Android phone, its header and input bar as decoration.
test('R46 (S80-S83): reiBOT shows its chat in WhatsApp on the Android phone, in front of the eye', () => {
  for (const language of ['es', 'en']) {
    const { document } = setup({ language, panel: 0 });
    const screen = document.querySelector('#reibot .rb-phone .android > .screen-area');
    const wa = screen.querySelector(':scope > .wa');
    assert.deepEqual([...wa.children].map((child) => child.className), ['wa-head', 'chat', 'wa-input']);
    const head = wa.querySelector('.wa-head');
    assert.equal(head.getAttribute('aria-hidden'), 'true');
    assert.deepEqual([...head.children].map((child) => child.className || child.tagName), ['back', 'IMG', 'P', 'acts']);
    assert.deepEqual([head.querySelector('b').textContent, head.querySelector('small').textContent], ['reiBOT', 'en línea']);
    assert.equal(head.querySelectorAll('.acts > i').length, 3);
    const input = wa.querySelector('.wa-input');
    assert.equal(input.getAttribute('aria-hidden'), 'true');
    assert.equal(input.querySelector('span').textContent, 'Mensaje');
    assert.equal(wa.querySelector('.chat').getAttribute('aria-label'), panelData('reibot').chat.label[language]);
    assert.ok(document.querySelector('#reibot .eye').compareDocumentPosition(document.querySelector('#reibot .rb-phone')) & 4, 'the phone is painted over the eye');
  }
  const css = STYLES();
  assert.match(rule(css, '.rb-phone'), /z-index: 1;[^}]*width: 262px;/);
  assert.match(rule(css, '.rb-phone .android'), /aspect-ratio: 9 \/ 19\.5;/);
  assert.match(css, /@media print \{\s*@page [^@]*#reibot \.eye, \.wa-head, \.wa-input \{ display: none; \}/);
});

// R7, R43, R45: on paper a window and a phone keep their screen look; the rest turns into ink on white.
test('R7 (S13): print keeps the window frames and the Android phones as on screen', () => {
  const css = STYLES();
  assert.match(css, /@media print \{\s*@page [^@]*\.panel, \.panel :not\(\.mtd-desk, \.browser, \.bar, \.bar \*, \.android, \.android \*\) \{ background: transparent !important;/);
  assert.match(css, /@media print \{\s*@page [^@]*\.mtd-desk, \.browser, \.android \{ -webkit-print-color-adjust: exact; print-color-adjust: exact; \}/);
});
