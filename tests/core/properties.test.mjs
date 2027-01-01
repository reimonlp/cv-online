import test from 'node:test';
import assert from 'node:assert/strict';
import { IMAGES, imageEntry, fullSize, FORBIDDEN_TEXT, LANGUAGES, PUBLIC_LINKS, hasForbiddenText, hasPhoneNumber, nextLanguage, resolveLanguage, arrivalLanguage } from '../../src/core/rules.mjs';
import { FITTED, ZOOM, clampView, panBy, toggleZoom, zoomAt } from '../../src/core/zoom.mjs';
import { PANELS, UI, panel, badgeParts, externalLinks, logoPlacement, panelStrings, pesos, splitLastWord } from '../../src/core/panels.mjs';
import { MENU, PRICES, asIn2021, costToMake, costing, cutByCost, menuNews, preparationCost, priceRange, repriced, salePrice } from '../../src/core/costing.mjs';
import { caseFrames, caseRows } from '../../src/core/pipeline.mjs';
import { PAGES, codeParts, groupedNumber, pageStrings, sectionName, projectPage, shoppingNeed } from '../../src/core/pages.mjs';
import { ANSWER_LIMIT, publishAnswer } from '../../src/core/answer.mjs';
import { FRESH, choreTexts, hourOf, nextChore, returnDate } from '../../src/core/chore.mjs';
import { LONGEST_NAME, fitName, groupName, monthOf, otherDivision, parseGroup, sheetOf, typedName } from '../../src/core/timetable.mjs';
import { webpSize } from '../../acceptance/steps/photo-files.ts';
import { DESK, OPENING, QUEUES, attend, callAgain, callNext, passTo, roomOf, take, ticketName } from '../../src/core/queue.mjs';
import { deskQueueName, queueShortName } from '../../src/core/page-parts.mjs';
import { hasSections, sectionsOf } from './sections.mjs';

// Small deterministic generator, so a failing run can be replayed.
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
// R64: the window Mate's panel hides as decoration, which its page describes.
const isHiddenWindow = (page, home, src) => page.id === 'disparate' && src === home.captures.desktop;
// R55: the photos of the portions of Pyzza!'s cut pizza and of its menu decorate what the bill and the menu say beside them.
const isDecoration = (page, item) => page.id === 'pyzza' && [...page.bill.portions, ...page.prices.menu].includes(item);
const between = (next, low, high) => low + next() * (high - low);

test('property: resolving a language is idempotent and always yields a supported value', () => {
  const next = random(1);
  const values = ['es', 'en', 'dark', 'light', '', 'xx', null, undefined, 42, {}, [], ...Array.from({ length: 100 }, () => next().toString(36))];
  for (const value of values) {
    assert.equal(resolveLanguage(resolveLanguage(value)), resolveLanguage(value));
    assert.ok(LANGUAGES.includes(resolveLanguage(value)));
    assert.notEqual(nextLanguage(value), resolveLanguage(value));
    assert.equal(nextLanguage(nextLanguage(value)), resolveLanguage(value));
  }
});

test('property: public links are unique https urls', () => {
  assert.equal(new Set(PUBLIC_LINKS).size, PUBLIC_LINKS.length);
  for (const url of PUBLIC_LINKS) {
    assert.match(url, /^https:\/\//);
    assert.equal(hasForbiddenText(url), false, url);
  }
});

test('property: any text containing a forbidden term is rejected, clean text is not', () => {
  for (const term of FORBIDDEN_TEXT) {
    for (const prefix of ['', 'texto ', 'a:', '\n']) {
      assert.equal(hasForbiddenText(`${prefix}${term}`), true);
      assert.equal(hasForbiddenText(`${prefix}${term} final`), true);
    }
  }
  for (const clean of ['', 'Python, Node.js y React', 'versión 2.5', 'año 2024']) assert.equal(hasForbiddenText(clean), false, clean);
});

test('property: a phone number is detected wherever it sits in the text', () => {
  for (const number of ['+54 9 221 555 1234', '221 555 1234', '221-555-1234', 'tel:123']) {
    for (const wrap of [(t) => t, (t) => `llamame al ${t}`, (t) => `${t}.`]) assert.equal(hasPhoneNumber(wrap(number)), true, number);
  }
});

const SCREENS = [{ width: 360, height: 640 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }];

test('property: every view operation yields a clamped view, inside the zoom range and the pan room', () => {
  const next = random(7);
  for (let i = 0; i < 500; i++) {
    const screen = SCREENS[i % SCREENS.length];
    const fitted = { width: between(next, 50, screen.width), height: between(next, 50, screen.height) };
    const view = { scale: between(next, 0.2, 8), x: between(next, -3000, 3000), y: between(next, -3000, 3000) };
    const at = { x: between(next, -screen.width / 2, screen.width / 2), y: between(next, -screen.height / 2, screen.height / 2) };
    const results = [
      clampView(view, fitted, screen),
      zoomAt(clampView(view, fitted, screen), between(next, 0.2, 5), at, fitted, screen),
      panBy(clampView(view, fitted, screen), between(next, -2000, 2000), between(next, -2000, 2000), fitted, screen),
      toggleZoom(clampView(view, fitted, screen), at, fitted, screen)
    ];
    for (const result of results) {
      assert.ok(result.scale >= ZOOM.min && result.scale <= ZOOM.max);
      assert.ok(Math.abs(result.x) <= Math.max(0, (fitted.width * result.scale - screen.width) / 2) + 1e-9);
      assert.ok(Math.abs(result.y) <= Math.max(0, (fitted.height * result.scale - screen.height) / 2) + 1e-9);
      assert.ok(!Object.is(result.x, -0) && !Object.is(result.y, -0));
    }
    const once = clampView(view, fitted, screen);
    assert.deepEqual(clampView(once, fitted, screen), once);
  }
});

test('property: toggling zoom twice from fitted returns to fitted', () => {
  const next = random(3);
  for (let i = 0; i < 100; i++) {
    const screen = SCREENS[i % SCREENS.length];
    const fitted = { width: screen.width * 0.6, height: screen.height * 0.9 };
    const at = { x: between(next, -screen.width / 2, screen.width / 2), y: between(next, -screen.height / 2, screen.height / 2) };
    const zoomed = toggleZoom(FITTED, at, fitted, screen);
    assert.ok(zoomed.scale > ZOOM.min);
    assert.deepEqual(toggleZoom(zoomed, at, fitted, screen), FITTED);
  }
});

const ROWS = ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: 'role', does: { es: id, en: id } }));

// A random valid script: each row works, then fails 0-2 times before passing or, after two, escalating.
function validScript(next) {
  const script = [];
  for (const { id } of ROWS) {
    const failures = Math.floor(next() * 3);
    for (let n = 0; n < failures; n++) script.push({ row: id, state: 'working' }, { row: id, state: 'fail' });
    script.push({ row: id, state: 'working' });
    if (failures === 2 && next() < 0.5) script.push({ row: id, state: 'escalate' });
    script.push({ row: id, state: 'pass' });
  }
  return script;
}

test('property: a valid script yields one frame per step, ends all green, and each row passes once', () => {
  const next = random(11);
  for (let i = 0; i < 200; i++) {
    const script = validScript(next);
    const frames = caseFrames(ROWS, script);
    assert.equal(frames.length, script.length);
    assert.ok(Object.values(frames.at(-1).states).every((state) => state === 'pass'));
    for (const { id } of ROWS) assert.equal(frames.filter((frame) => frame.row === id && frame.states[id] === 'pass').length, 1);
    frames.forEach((frame, index) => {
      const later = ROWS.slice(ROWS.findIndex((row) => row.id === frame.row) + 1);
      for (const row of later) assert.equal(frame.states[row.id], 'pending', `${index}`);
    });
  }
});

test('property: dropping a pass from a valid script, or playing past its end, is always rejected', () => {
  const next = random(5);
  for (let i = 0; i < 200; i++) {
    const script = validScript(next);
    const passes = script.flatMap((step, index) => (step.state === 'pass' ? [index] : []));
    const at = passes[Math.floor(next() * passes.length)];
    assert.throws(() => caseFrames(ROWS, script.filter((_, index) => index !== at)), undefined, `drop ${at}`);
    assert.throws(() => caseFrames(ROWS, [...script, script[0]]), undefined, 'repeat after the end');
  }
});

test('property: escalating needs exactly two earlier failures', () => {
  for (let failures = 0; failures <= 4; failures++) {
    const script = [];
    for (let n = 0; n < failures; n++) script.push({ row: 'a', state: 'working' }, { row: 'a', state: 'fail' });
    script.push({ row: 'a', state: 'working' }, { row: 'a', state: 'escalate' }, { row: 'a', state: 'pass' });
    const run = () => caseFrames(ROWS.slice(0, 1), script);
    if (failures === 2) assert.doesNotThrow(run);
    else assert.throws(run);
  }
});

test('property: the rows of a case are its roles in phase order, my approval between the phases and the close last', () => {
  const next = random(21);
  for (let i = 0; i < 200; i++) {
    let n = 0;
    const roles = () => Array.from({ length: Math.floor(next() * 6) }, () => ({ id: `r${n++}`, does: { es: `e${n}`, en: `n${n}` } }));
    const loop = {
      phases: [{ roles: roles() }, { roles: roles() }],
      approval: { es: 'apruebo', en: 'approve' },
      done: { es: 'fin', en: 'done' }
    };
    const rows = caseRows(loop);
    const [specify, build] = loop.phases;
    assert.deepEqual(rows.filter((row) => row.kind === 'role'), [...specify.roles, ...build.roles].map((role) => ({ ...role, kind: 'role' })));
    assert.deepEqual(rows.map((row) => row.kind === 'role' ? 'role' : row.id), [...specify.roles.map(() => 'role'), 'approval', ...build.roles.map(() => 'role'), 'done']);
    assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
  }
});

test('property: fullSize gives the largest file of a listed image under any path, null otherwise, and never throws', () => {
  const next = random(23);
  const prefixes = ['', 'assets/site/', '/assets/site/', 'https://x.test/a/b/'];
  const suffixes = ['', '?v=1', '#top'];
  for (const [file, entry] of Object.entries(IMAGES)) {
    assert.ok(entry.width > 0 && entry.height > 0);
    for (const prefix of prefixes) for (const suffix of suffixes) {
      const size = fullSize(`${prefix}${file}${suffix}`);
      assert.deepEqual(size, { width: entry.width, height: entry.height });
      assert.ok(entry.variants.every((width) => width < size.width));
    }
  }
  for (let i = 0; i < 200; i += 1) {
    const junk = Array.from({ length: Math.floor(next() * 12) }, () => String.fromCharCode(32 + Math.floor(next() * 90))).join('');
    assert.equal(fullSize(`${prefixes[i % 4]}nope-${junk}.webp`), null);
  }
  for (const odd of ['', undefined, null, 42, {}, 'constructor', 'assets/__proto__', 'toString']) assert.equal(fullSize(odd), null);
});

test('property: a sale price is a multiple of $50 within $25 of three times the cost, and never falls as the cost rises (R55)', () => {
  const next = random(31);
  for (let i = 0; i < 500; i += 1) {
    const cost = Math.round(between(next, 0, 2000) * 100) / 100;
    const { withMargin, price } = salePrice(cost);
    assert.equal(price % 50, 0);
    assert.ok(Math.abs(price - withMargin) <= 25 + 1e-9);
    assert.ok(Math.abs(withMargin - 3 * cost) < 1e-9);
    const higher = salePrice(cost + between(next, 0, 500));
    assert.ok(higher.withMargin >= withMargin && higher.price >= price);
    assert.deepEqual(salePrice(cost), { withMargin, price });
  }
});

test('property: an amount in pesos differs between languages only in the decimal separator', () => {
  const next = random(37);
  for (let i = 0; i < 500; i += 1) {
    const amount = between(next, 0, 100000);
    const decimals = Math.floor(next() * 4);
    const { es, en } = pesos(amount, decimals);
    assert.match(en, decimals === 0 ? /^\$\d+$/ : new RegExp(`^\\$\\d+\\.\\d{${decimals}}$`));
    assert.equal(es, en.replace('.', ','));
    assert.equal(es.length, en.length);
  }
});

test('property: every course taught links once, from its project page, to a public playlist the portfolio does not link, and each of its frames is a registered image with text in both languages (R5, R29, R56)', () => {
  const courses = PAGES.flatMap((page) => sectionsOf(page).flatMap((section) => section.courses ?? []));
  assert.ok(courses.length > 0);
  assert.equal(PANELS.some((item) => item.lessons), false, 'no panel carries a course');
  const pageLinks = PAGES.flatMap((page) => JSON.stringify(page).match(/https:\/\/www\.youtube\.com\/[^"]+/g) ?? []);
  for (const course of courses) {
    assert.match(course.link, /^https:\/\/www\.youtube\.com\/playlist\?list=/);
    assert.equal(pageLinks.filter((link) => link === course.link).length, 1);
    assert.ok(!externalLinks().includes(course.link) && !PUBLIC_LINKS.includes(course.link), `${course.link} is not on the portfolio`);
    assert.ok(course.shots.length > 0);
    for (const shot of course.shots) {
      assert.notEqual(fullSize(shot.src), null, shot.src);
      for (const language of LANGUAGES) for (const text of [shot.alt[language], shot.caption[language], course.title[language], course.meta[language]]) {
        assert.ok(text.trim().length > 0);
        assert.equal(hasForbiddenText(text), false, text);
      }
    }
  }
});

test('property: the bdd-pipeline logo has one placement per panel, and only the built-with panels and the insignia panel get one', () => {
  const placements = PANELS.map((item) => [item.id, logoPlacement(item)]);
  for (const [id, placement] of placements) assert.ok([null, 'insignia', 'badge', 'footer'].includes(placement), id);
  assert.equal(placements.filter(([, placement]) => placement === 'insignia').length, 1);
  assert.equal(placements.filter(([, placement]) => placement === 'footer').length, 1);
  assert.deepEqual(placements.filter(([, placement]) => placement === 'footer').map(([id]) => id), ['hero']);
  for (const item of PANELS) assert.equal(logoPlacement(item) === null, !item.builtWith && item.id !== 'bdd-pipeline', item.id);
});

test('R40 (S49): the site\'s quality seal sits at the foot of the hero, the badge where the title mark was, and Contacto carries none', () => {
  const byId = Object.fromEntries(PANELS.map((item) => [item.id, logoPlacement(item)]));
  assert.equal(byId.hero, 'footer');
  assert.equal(byId.contacto, null);
  assert.equal(byId['bdd-pipeline'], 'insignia');
  for (const id of ['tareas-hogar', 'disparate', 'germinator']) assert.equal(byId[id], 'badge', id);
  assert.ok(!Object.values(byId).includes('title'), 'no panel carries the mark inline in its title');
});

test('property: a panel highlight is a fragment of its title in both languages', () => {
  for (const item of PANELS.filter((entry) => entry.highlight)) for (const language of LANGUAGES) assert.ok(item.title[language].includes(item.highlight[language]), item.id);
});

test('property: a panel has scenarios exactly when it has a badge, and the badge reads its count in both languages', () => {
  for (const item of PANELS) {
    assert.equal(item.scenarios !== undefined, logoPlacement(item) === 'badge', item.id);
    for (const language of LANGUAGES) {
      const parts = badgeParts(item, language);
      if (logoPlacement(item) !== 'badge') { assert.equal(parts, null, item.id); continue; }
      assert.ok(Number.isInteger(item.scenarios) && item.scenarios > 0, item.id);
      assert.equal(parts.count, String(item.scenarios));
      assert.ok(parts.scenarios.trim() && parts.verified.trim());
    }
  }
});

test('property: no panel text in either language names an endpoint, a URL path or a bare address', () => {
  for (const { es, en } of panelStrings()) {
    for (const text of [es, en]) {
      assert.doesNotMatch(text, /(^|\s)\/[a-z][\w-]*/i, text);
      assert.doesNotMatch(text, /https?:\/\//i, text);
    }
  }
});

test('property: the theme is not a choice, so no value of any kind selects another theme in the core', async () => {
  const rules = await import('../../src/core/rules.mjs');
  assert.deepEqual(Object.keys(rules.STORAGE_KEYS), ['language']);
  for (const name of ['THEMES', 'DEFAULT_THEME', 'resolveTheme', 'nextTheme']) assert.equal(name in rules, false, name);
  assert.equal('theme' in UI, false);
});

test('property: grouped numbers read back to the number in both languages', () => {
  const next = random(11);
  for (const number of [0, 1, 999, 1000, 1234567, ...Array.from({ length: 200 }, () => Math.floor(next() * 1e9))]) {
    const { es, en } = groupedNumber(number);
    assert.equal(Number(en.replaceAll(',', '')), number);
    assert.equal(Number(es.replaceAll('.', '')), number);
    assert.equal(es.replaceAll('.', ','), en);
  }
});

test('property: code parts rejoin to the text without backticks', () => {
  const next = random(13);
  const alphabet = ['a', 'b ', 'core', '`', '`', 'é', ' '];
  for (let round = 0; round < 300; round += 1) {
    const text = Array.from({ length: Math.floor(next() * 12) }, () => alphabet[Math.floor(next() * alphabet.length)]).join('');
    const parts = codeParts(text);
    assert.equal(parts.map((part) => part.text).join(''), text.replaceAll('`', ''));
    assert.ok(parts.every((part) => part.text !== ''));
  }
  assert.deepEqual(codeParts('un `rol` aquí'), [{ text: 'un ', code: false }, { text: 'rol', code: true }, { text: ' aquí', code: false }]);
});

test('property: every project page has both languages in every text and, when it lists uses, one figure (the second on Menú, the first elsewhere) counts them, but on Germinator, whose facts count no area (R48, R49, R50, R57, R61)', () => {
  assert.ok(PAGES.length > 0);
  for (const page of PAGES) {
    for (const pair of pageStrings(page)) {
      assert.equal(typeof pair.es, 'string');
      assert.equal(typeof pair.en, 'string');
      assert.ok(pair.es.trim() && pair.en.trim());
      assert.equal(hasForbiddenText(pair.es) || hasForbiddenText(pair.en), false);
    }
    assert.equal(projectPage(page.id), page);
    const used = sectionsOf(page).find((section) => section.uses);
    if (used && page.id !== 'germinator') {
      const figure = page.figures[page.id === 'menu' ? 1 : 0];
      assert.equal(figure.value.en, String(used.uses.length), page.id);
    }
    // R50: Tareas Hogar's header has its two buttons in the rows of its start. Two have no link there: Curso Inicial's, only the
    // button of the division (R53), and Turnero's, only the queues of the kiosk (R51).
    const buttons = page.id === 'tareas-hogar' ? [page.start.minimum.action, page.start.first.action] : page.actions ?? [];
    assert.equal(buttons.length > 0, !['curso-inicial', 'turnero'].includes(page.id), page.id);
    for (const action of [...buttons, ...page.contact.actions, page.back]) assert.ok(action.href && action.label.es && action.label.en);
  }
});

test('property: a bdd-pipeline usage row that points at a portfolio panel carries that panel\'s name and no count, and every badged panel has its row (R48, R57)', () => {
  const used = projectPage('bdd-pipeline').sections.find((section) => section.uses).uses;
  const linked = used.filter((use) => use.href?.startsWith('../#'));
  assert.ok(linked.length >= 4, 'the rows point at their panels');
  for (const use of linked) {
    const item = panel(use.href.slice('../#'.length));
    assert.equal(use.count, undefined, item.id);
    assert.deepEqual(use.name, item.title, item.id);
  }
  const badged = PANELS.filter((item) => logoPlacement(item) === 'badge').map((item) => `../#${item.id}`);
  assert.deepEqual(badged.filter((href) => !linked.some((use) => use.href === href)), [], 'every badged panel has its usage row');
});

test('property: every image of a project page is its panel\'s (described as there), or one that left the panels (registered and described in both languages, on no panel), a registered photo that decorates Pyzza!\'s, with no description (R55), a described photo or the seal of its panel, the window its panel hides as decoration, described here (R64), or a registered, described figure its sections declare, and every link stays relative to its folder (R48, R58)', () => {
  const walk = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => walk(item, found));
    else if (node && typeof node === 'object') {
      if (typeof node.src === 'string') found.push(node);
      if (typeof node.href === 'string') found.push(node);
      Object.values(node).forEach((item) => walk(item, found));
    }
    return found;
  };
  const panelCaptures = (item) => [...(item.shots ?? []), item.app].filter(Boolean);
  const onAnyPanel = (src) => PANELS.some((item) => panelCaptures(item).some((capture) => capture.src === src) || (item.photos ?? []).includes(src));
  for (const page of PAGES) {
    const panelOf = PANELS.find((item) => item.page?.href === `${page.id}/`);
    assert.ok(panelOf, `${page.id} has a panel that links to it`);
    const figures = sectionsOf(page).map((section) => section.figure).filter(Boolean);
    for (const item of walk(page)) {
      if (figures.includes(item)) {
        assert.ok(item.alt.es && item.alt.en && item.caption.es && item.caption.en, `${page.id}: ${item.src} is a described, captioned figure`);
        assert.ok(imageEntry(item.src)?.variants.length, `${page.id}: ${item.src} is registered with a narrower copy`);
      }
      else if (item.src && isDecoration(page, item)) {
        assert.ok(imageEntry(item.src) && !onAnyPanel(item.src) && !('alt' in item), `${page.id}: ${item.src} is a registered photo, on no panel and with no description`);
      }
      else if (item.src && item.src === panelOf.seal?.src) {
        assert.deepEqual(item.alt, panelOf.seal.alt, `${page.id}: ${item.src} is its panel's seal, described as there`);
      }
      else if (item.src && isHiddenWindow(page, panelOf, item.src)) {
        assert.ok(item.alt.es && item.alt.en, `${page.id}: ${item.src}, decorative on its panel, is described here`);
      }
      else if (item.src && (panelOf.photos ?? []).includes(item.src)) {
        assert.ok(item.alt.es && item.alt.en, `${page.id}: ${item.src} is a described photo of its panel`);
      }
      else if (item.src) {
        const own = panelCaptures(panelOf).find((candidate) => candidate.src === item.src);
        if (own) assert.deepEqual(item.alt, own.alt, `${page.id}: ${item.src} is described as on its panel`);
        else {
          assert.ok(!onAnyPanel(item.src), `${page.id}: ${item.src} is another panel's capture`);
          assert.ok(imageEntry(item.src), `${page.id}: ${item.src} is a registered image`);
          assert.ok(item.alt.es && item.alt.en, `${page.id}: ${item.src} is described in both languages`);
        }
      }
      if (item.href) assert.match(item.href, /^(\.\.\/|#|mailto:|https:\/\/)/, `${page.id}: ${item.href} is relative to its folder or leaves the site`);
    }
  }
});

test('property: a section that draws its parts over a figure has one marker per part, each inside the image and in a place of its own', () => {
  const drawn = PAGES.flatMap((page) => sectionsOf(page).filter((section) => section.figure && section.parts).map((section) => [page.id, section]));
  assert.ok(drawn.length >= 1, 'some section draws its parts');
  for (const [id, { parts }] of drawn) {
    const markers = parts.map((part) => part.marker);
    assert.ok(markers.every(Boolean), `${id}: every part has a marker`);
    for (const { x, y } of markers) assert.ok([x, y].every((value) => Number.isFinite(value) && value >= 0 && value <= 100), `${id}: ${x}%, ${y}% lies inside the image`);
    assert.equal(new Set(markers.map(({ x, y }) => `${x},${y}`)).size, markers.length, `${id}: no two markers share a place`);
    for (const { lead, text } of parts) assert.ok(lead.es && lead.en && text.es && text.en, `${id}: every part has its lead and line in both languages`);
  }
});

test('property: a project page built on a private repository, or linking none, links nothing outside the site but the mail (R49, R51, R52, R53, R54, R55)', () => {
  const hrefs = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => hrefs(item, found));
    else if (node && typeof node === 'object') {
      if (typeof node.href === 'string') found.push(node.href);
      Object.values(node).forEach((item) => hrefs(item, found));
    }
    return found;
  };
  for (const id of ['germinator', 'turnero', 'reibot', 'curso-inicial', 'cinema', 'pyzza']) {
    const outside = hrefs(projectPage(id)).filter((address) => !/^(\.\.\/|#)/.test(address));
    assert.ok(outside.length > 0 && outside.every((address) => address.startsWith('mailto:')), `${id}: ${outside}`);
  }
});

test("property: a capture that draws a panel's chat names a panel of the page that has one, a window has its title, a projection screen a described image, and a frame is one the UI knows (R52, R53, R54)", () => {
  const FRAMES = ['window', 'screen', 'photo', 'chat', undefined];
  const captures = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => captures(item, found));
    else if (node && typeof node === 'object') {
      if ('frame' in node || 'of' in node) found.push(node);
      Object.values(node).forEach((item) => captures(item, found));
    }
    return found;
  };
  for (const page of PAGES) {
    for (const capture of captures(page)) {
      assert.ok(FRAMES.includes(capture.frame), `${page.id}: the frame ${capture.frame}`);
      if (capture.frame === 'chat') {
        assert.equal(capture.of, page.id, `${page.id}: the chat is its own panel's`);
        assert.ok(panel(capture.of).chat?.messages.length, `${page.id}: its panel has a chat`);
      }
      // A window is titled by its caption, the same in both languages when it reproduces an app's own title (R43, R53).
      if (capture.frame === 'window') assert.ok(capture.caption?.es && capture.caption?.en, `${page.id}: the window of ${capture.src} has a title`);
      // A projection screen shows a bare, described capture: no window header and no chat (R54).
      if (capture.frame === 'screen') assert.ok(capture.src && capture.alt?.es && capture.alt?.en && !capture.caption && !capture.of, `${page.id}: the projected ${capture.src} is described and bare`);
    }
  }
});

test('property: a project page links only inside the site, to a page the build ships or a panel of the portfolio, and outside it only to the mail, its own panel\'s links or the public repository only it links (R5, R48, R50, R56, R57)', () => {
  const addresses = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => addresses(item, found));
    else if (node && typeof node === 'object') {
      for (const key of ['href', 'link']) if (typeof node[key] === 'string') found.push(node[key]);
      Object.values(node).forEach((item) => addresses(item, found));
    }
    return found;
  };
  const ids = PAGES.map((page) => page.id);
  const panelIds = PANELS.map((item) => item.id);
  // The public addresses that only a project page links (R5): repositories, the live Menú app and the class playlists.
  const ownRepository = {
    'bdd-pipeline': ['https://github.com/reimonlp/bdd-pipeline'],
    'tareas-hogar': ['https://github.com/neurohogar/tareas-hogar'],
    menu: ['https://github.com/neurohogar/meal-planner', 'https://menu.reimon.dev/'],
    'centro-estudiantes': ['https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym', 'https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_']
  };
  for (const id of ids) {
    const home = PANELS.find((item) => item.page?.href === `${id}/`);
    assert.ok(home, `${id}: a panel leads to it`);
    const own = [home.link, home.live?.href].filter(Boolean);
    for (const address of addresses(projectPage(id))) {
      const page = /^\.\.\/([a-z-]+)\/$/.exec(address)?.[1];
      const hash = /^\.\.\/#([a-z-]+)$/.exec(address)?.[1];
      if (page) assert.ok(ids.includes(page), `${id}: ${address} is no page the build ships`);
      else if (hash) assert.ok(panelIds.includes(hash), `${id}: ${address} names no panel`);
      else if (address === '../' || address.startsWith('#') || address.startsWith('mailto:')) continue;
      else assert.ok([...own, ...(ownRepository[id] ?? [])].includes(address) && PUBLIC_LINKS.concat(ownRepository[id] ?? []).some((link) => address.startsWith(link)),
        `${id}: ${address} is no link of its panel`);
    }
  }
});

test('property: every page button label is short, unique in each language and ends in an arrow, and each button leads to its own page (R58)', () => {
  const buttons = PANELS.filter((item) => item.page).map((item) => item.page);
  assert.ok(buttons.length >= PAGES.length);
  for (const language of LANGUAGES) {
    const labels = buttons.map((button) => button.label[language]);
    assert.equal(new Set(labels).size, labels.length, `${language}: labels are unique`);
    for (const label of labels) assert.ok(label.length <= 20 && label.endsWith('→'), `${language}: "${label}" is at most 20 characters and ends in an arrow`);
  }
  assert.equal(new Set(buttons.map((button) => button.href)).size, buttons.length, 'each button has its own page');
  for (const page of PAGES) assert.ok(buttons.some((button) => button.href === `${page.id}/`), `${page.id} has a button`);
});

test('property: a project panel has at most one capture and every technology a panel names is in the CV of its language (R58, R63)', async () => {
  const { readFileSync } = await import('node:fs');
  const { PRINT_ALIASES, technologies } = await import('../../src/core/panels.mjs');
  const { DELIVERY } = await import('../../src/core/rules.mjs');
  for (const item of PANELS) {
    const captures = [...(item.shots ?? []), ...(item.app ? [item.app] : []), ...Object.values(item.captures ?? {})];
    assert.ok(captures.length <= 1, `${item.id}: ${captures.length} captures`);
  }
  for (const language of LANGUAGES) {
    const file = DELIVERY.cvHtml[language];
    const cv = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').toLowerCase().replaceAll('&amp;', '&');
    for (const name of technologies(language)) assert.ok(cv.includes((PRINT_ALIASES[language][name] ?? name).toLowerCase()), `${name} is in ${file}`);
  }
});

test('property: the arrival language is what resolving the stored value gives, and a storage that throws arrives in the default language (R60)', () => {
  const next = random(7);
  const values = ['es', 'en', '', 'EN', 'fr', null, undefined, 42, {}, ...Array.from({ length: 100 }, () => next().toString(36))];
  for (const value of values) {
    assert.equal(arrivalLanguage(() => value), resolveLanguage(value));
    assert.equal(arrivalLanguage(() => arrivalLanguage(() => value)), arrivalLanguage(() => value));
  }
  for (const error of [new Error('refused'), 'refused', null, undefined]) assert.equal(arrivalLanguage(() => { throw error; }), resolveLanguage(undefined));
});

test('property: a section name loses its number on every page, and never changes the text beyond it (R48, R49, R52, R56, R57)', () => {
  for (const page of PAGES) {
    for (const section of sectionsOf(page)) {
      const name = sectionName(section);
      assert.deepEqual(Object.keys(name), Object.keys(section.name));
      for (const language of LANGUAGES) {
        assert.doesNotMatch(name[language], /^\d+\s*·/);
        assert.ok(name[language] && section.name[language].endsWith(name[language]));
        assert.deepEqual(sectionName({ name }), name, 'idempotent');
      }
    }
  }
});

test('property: every image the Cinema CEFI page names is a registered one, and a billboard poster carries its alt, caption and date in both languages (D4, R54)', () => {
  const sources = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => sources(item, found));
    else if (node && typeof node === 'object') {
      if (typeof node.src === 'string') found.push(node.src);
      Object.values(node).forEach((item) => sources(item, found));
    }
    return found;
  };
  for (const src of sources(projectPage('cinema'))) assert.ok(fullSize(src), `${src} is not in IMAGES`);
  const { posters, call } = projectPage('cinema').sections.find((section) => section.id === 'billboard');
  assert.ok(posters.length > 0);
  for (const poster of posters) for (const language of LANGUAGES) assert.ok(poster.alt[language] && poster.caption[language] && poster.when[language], `${poster.src}: ${language}`);
  for (const language of LANGUAGES) assert.ok(call.alt[language] && call.caption[language]);
});

test('property: a step mark is human or loop, at most one of each, only on the bdd-pipeline how section, and its gates summary types no number (R48, R61)', () => {
  for (const page of PAGES) {
    const marks = sectionsOf(page).flatMap((section) => (section.steps ?? []).map((step) => step.gate).filter(Boolean));
    if (page.id !== 'bdd-pipeline') {
      assert.deepEqual(marks, [], page.id);
      continue;
    }
    assert.deepEqual([...marks].sort(), ['human', 'loop']);
    assert.ok(page.sections.find((section) => section.id === 'how').steps.some((step) => step.gate));
    for (const section of page.sections.filter((one) => one.summary)) {
      for (const language of LANGUAGES) assert.doesNotMatch(section.summary[language], /\d/, section.id);
    }
  }
});

test("property: every image a project page names is a registered one, save its panel's own photo, seal or, on Mate, Tinta y Disparate, window (R48, R51, R64)", () => {
  const sources = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => sources(item, found));
    else if (node && typeof node === 'object') {
      if (typeof node.src === 'string') found.push(node.src);
      Object.values(node).forEach((item) => sources(item, found));
    }
    return found;
  };
  for (const page of PAGES) {
    const home = PANELS.find((item) => item.page?.href === `${page.id}/`);
    for (const src of sources(page)) {
      if (home.photos?.includes(src) || src === home.seal?.src) continue;
      if (isHiddenWindow(page, home, src)) continue;
      assert.ok(fullSize(src), `${page.id}: ${src} is not in IMAGES`);
    }
  }
});

test('property: a capture shown as a bare photo is described in both languages and carries no caption (R48, R51, R56)', () => {
  const frames = (node, found = []) => {
    if (Array.isArray(node)) node.forEach((item) => frames(item, found));
    else if (node && typeof node === 'object') {
      if (node.frame === 'photo') found.push(node);
      Object.values(node).forEach((item) => frames(item, found));
    }
    return found;
  };
  const photos = PAGES.flatMap((page) => frames(page));
  assert.ok(photos.length > 0, 'some page shows a bare photo');
  for (const photo of photos) assert.ok(photo.src && photo.alt?.es && photo.alt?.en && !photo.caption, photo.src);
});

// Every node of a project page's data, the page itself included.
const nodes = (value) => (value && typeof value === 'object' ? [value, ...Object.values(value).flatMap(nodes)] : []);

test('property: every section is named in the data with its place number, the same in both languages (R48, R57)', () => {
  for (const page of PAGES) sectionsOf(page).forEach((section, index) => {
    for (const language of LANGUAGES) assert.ok(section.name[language].startsWith(`0${index + 1} · `), `${page.id}: ${section.name[language]}`);
  });
});

test("property: a callout is its panel's alone: no project page holds one, nor repeats the text of any (R41, R50)", () => {
  const callouts = PANELS.map((item) => item.callout).filter(Boolean);
  assert.ok(callouts.includes(panel('tareas-hogar').callout));
  for (const page of PAGES) {
    assert.ok(nodes(page).every((node) => !('callout' in node)), page.id);
    for (const language of LANGUAGES) for (const text of pageStrings(page)) {
      assert.ok(callouts.every((callout) => !text[language].includes(callout[language])), `${page.id}: ${text[language]}`);
    }
  }
});

test('property: a page that lists its areas or uses by name only shows no count of scenarios in either language, and its data holds no count and no share (R48, R49, R57)', () => {
  const byName = PAGES.filter((page) => sectionsOf(page).some((section) => section.uses?.every((use) => use.count === undefined)));
  for (const id of ['germinator', 'menu']) assert.ok(byName.some((page) => page.id === id), id);
  for (const page of byName) {
    for (const node of nodes(page)) for (const key of ['count', 'share', 'scenarios']) assert.equal(node[key], undefined, `${page.id}: ${key}`);
    const badge = PANELS.find((item) => item.page?.href === `${page.id}/`).scenarios;
    for (const language of LANGUAGES) for (const pair of pageStrings(page)) {
      assert.doesNotMatch(pair[language], /\d\s*(escenarios|scenarios)/i, page.id);
      if (badge) assert.ok(![String(badge), groupedNumber(badge)[language]].some((total) => pair[language].includes(total)), `${page.id}: ${pair[language]}`);
    }
  }
});

test('property: a shopping item totals its meals, whatever their amounts, in their unit, and keeps every meal in order (R57)', () => {
  const next = random(11);
  for (let i = 0; i < 200; i++) {
    const unit = ['', ' g', ' ml'][i % 3];
    const uses = Array.from({ length: 1 + Math.floor(between(next, 0, 8)) }, (_, at) => ({ recipe: `dish ${at}`, amount: Math.floor(between(next, 0, 5000)) }));
    const name = { es: `n${i}`, en: `m${i}` };
    const given = structuredClone(uses);
    const item = shoppingNeed(name, unit, uses);
    assert.equal(item.name, name);
    assert.equal(item.amount, `${uses.reduce((sum, use) => sum + use.amount, 0)}${unit}`);
    assert.deepEqual(item.uses, uses.map((use) => ({ recipe: use.recipe, amount: `${use.amount}${unit}` })));
    assert.equal(shoppingNeed(name, unit, [...uses].reverse()).amount, item.amount, 'the order of the meals does not change the total');
    assert.deepEqual(uses, given, 'the meals are not changed');
  }
});

test("property: the form of a merge marks exactly each side's own rows that did not lose, and never holds a row that lost (R57)", () => {
  const merges = PAGES.flatMap((page) => sectionsOf(page).filter((section) => section.merge).map((section) => section.merge));
  assert.ok(merges.length > 0);
  for (const { yours, theirs, result } of merges) {
    for (const [side, { rows }] of Object.entries({ yours, theirs })) {
      const marked = result.rows.filter((row) => row.by === side).map((row) => row.text);
      const kept = rows.filter((row) => !row.lost).map((row) => row.text);
      assert.equal(marked.length, kept.length, side);
      marked.forEach((text, at) => assert.equal(text, kept[at], `${side}: ${text.es}`));
      assert.ok(result.marks[side].es && result.marks[side].en, side);
    }
    for (const { text } of [...yours.rows, ...theirs.rows].filter((row) => row.lost)) {
      for (const language of LANGUAGES) assert.ok(result.rows.every((row) => row.text[language] !== text[language]), text[language]);
    }
  }
});

test('property: whatever number a section name carries, and whatever follows it, only the number goes (R48)', () => {
  const next = random(13);
  for (let i = 0; i < 200; i++) {
    const words = Array.from({ length: 1 + Math.floor(between(next, 0, 4)) }, () => `w${next().toString(36).slice(2, 8)}`).join([' ', ' · ', ' - '][i % 3]);
    const prefix = `${String(Math.floor(between(next, 0, 1000))).padStart(1 + (i % 3), '0')}${['·', ' · ', '  ·  '][i % 3]}`;
    const name = sectionName({ name: { es: `${prefix}${words}`, en: words } });
    assert.deepEqual(name, { es: words, en: words });
    assert.deepEqual(sectionName({ name }), name);
  }
});

test('property: a text parts before its last word, loses nothing, and parting the last word again leaves it whole (R62, R40)', () => {
  const next = random(41);
  const word = () => Array.from({ length: 1 + Math.floor(next() * 8) }, () => 'aZñ-.+↓4'[Math.floor(next() * 8)]).join('');
  for (let i = 0; i < 500; i += 1) {
    const words = Array.from({ length: 1 + Math.floor(next() * 6) }, word);
    const text = words.join(' ');
    const [head, last] = splitLastWord(text);
    assert.equal(head + last, text);
    assert.equal(last, words.at(-1), text);
    assert.equal(head, words.length > 1 ? `${words.slice(0, -1).join(' ')} ` : '', text);
    assert.deepEqual(splitLastWord(last), ['', last]);
  }
});

test("property: the hero's two-part texts have both parts in every language, and the seal ends in the name of the page it opens (R62, R40)", () => {
  for (const language of LANGUAGES) {
    for (const text of [panel('hero').download[language], UI.builtWith[language]]) {
      for (const part of splitLastWord(text)) assert.ok(part.trim().length > 0, text);
    }
    assert.equal(splitLastWord(UI.builtWith[language])[1], panel('bdd-pipeline').title[language]);
  }
});

test('property: the hero has three facts, each a fact and its label in both languages, none repeated (R62)', () => {
  const { facts } = panel('hero');
  assert.equal(facts.length, 3);
  for (const language of LANGUAGES) {
    for (const part of ['value', 'label']) {
      const texts = facts.map((fact) => fact[part][language]);
      for (const text of texts) {
        assert.ok(text.trim().length > 0);
        assert.equal(hasForbiddenText(text), false, text);
      }
      assert.equal(new Set(texts).size, texts.length, `${language} ${part}`);
    }
  }
});

test("property: an image's copies are listed narrowest first, each narrower than the original and on disk as the same picture at its width (R15)", () => {
  for (const [file, { width, height, variants }] of Object.entries(IMAGES)) {
    assert.deepEqual(variants, [...new Set(variants)].sort((a, b) => a - b), file);
    for (const copy of variants) {
      assert.ok(copy < width, `${file}: the ${copy}px copy`);
      const found = webpSize(`assets/site/${file.replace(/\.webp$/, `-${copy}.webp`)}`);
      assert.equal(found.width, copy, `${file}: the ${copy}px copy`);
      assert.ok(Math.abs(found.height - (copy * height) / width) <= 1, `${file}: the ${copy}px copy is ${found.width} by ${found.height}`);
    }
  }
});

// Every kind of space a field or a paste can hold, and what sits between them: letters, marks, markup and accents.
const SPACES = [' ', '  ', '\n', '\r\n', '\t', '\u00a0', '\u2003'];
const PARTS = [...'abñé.,¿?<>&\"\'-+', '<b>', '- ', 'con mate'];

test('property: whatever is written, the published answer is one trimmed line of at most its limit, publishing it again changes nothing, and it is marked exactly when it is not the former one (R64)', () => {
  const next = random(43);
  const pick = (list) => list[Math.floor(next() * list.length)];
  const former = projectPage('disparate').moments.production.answer;
  for (let i = 0; i < 2000; i += 1) {
    const before = former[LANGUAGES[i % 2]];
    const gap = 0.05 + next() * 0.9;
    const written = i % 17 === 0 ? `${pick(SPACES)}${before.replaceAll(' ', pick(SPACES))}${pick(SPACES)}`
      : Array.from({ length: Math.floor(next() ** 2 * 320) }, () => pick(next() < gap ? SPACES : PARTS)).join('');
    const result = publishAnswer(before, written);
    const { answer, changed, lines } = result;
    assert.ok(answer.length > 0 && answer.length <= ANSWER_LIMIT, written);
    assert.equal(answer, answer.trim(), 'no space at its ends, also where the limit cuts it');
    assert.doesNotMatch(answer, /\s\s|[^\S ]/, 'no line break, tab or run of spaces');
    assert.equal(changed, answer !== before);
    assert.deepEqual(lines, changed ? [{ mark: '-', text: before }, { mark: '+', text: answer }] : [{ mark: ' ', text: before }]);
    assert.deepEqual(publishAnswer(before, answer), result, 'idempotent');
    const words = written.split(/\s+/).filter(Boolean);
    if (words.length) assert.ok(words.join(' ').startsWith(answer), 'what was written, in its order, cut only at its end');
    else assert.equal(answer, before, 'nothing written');
    // How the words are spaced changes nothing.
    assert.deepEqual(publishAnswer(before, `${pick(SPACES)}${words.map((word) => `${word}${pick(SPACES)}`).join('')}`), result);
  }
});

test('property: a project page holds sections, the moments of Mate, Tinta y Disparate, the parts of Tareas Hogar, those of Pyzza!, those of Curso Inicial or those of Turnero del CED, one and no other (R48, R50, R51, R53, R55, R64)', () => {
  const KINDS = {
    sections: ['sections'], moments: ['moments'],
    chore: ['start', 'chore', 'late', 'rules', 'screens', 'removed', 'made'], pizza: ['served', 'bill', 'prices', 'made'],
    timetable: ['first', 'weekdays', 'months', 'modes', 'lecture', 'until', 'ask', 'month', 'subjects', 'room', 'grid', 'code', 'original'],
    queue: ['first', 'desk', 'kiosk', 'queues', 'ticket', 'room', 'print', 'made']
  };
  const kindOf = { disparate: 'moments', 'tareas-hogar': 'chore', pyzza: 'pizza', 'curso-inicial': 'timetable', turnero: 'queue' };
  const parts = [...new Set(Object.values(KINDS).flat())];
  for (const page of PAGES) {
    const kind = kindOf[page.id] ?? 'sections';
    assert.equal(hasSections(page), kind === 'sections', page.id);
    assert.deepEqual(parts.filter((key) => key in page).sort(), KINDS[kind].toSorted(), page.id);
    for (const key of KINDS[kind]) assert.ok(page[key] > 0 || Object.keys(page[key]).length > 0, `${page.id}: ${key}`);
  }
  for (const id of ['pyzza', 'curso-inicial', 'turnero']) assert.ok(!('figures' in projectPage(id)), `${id} has no figures`);
});

// ---------- R50: the row of Tareas Hogar ----------

const ACTIONS = ['done', 'previous', 'complete', 'minimum', 'undo'];
// A row left by up to thirty actions, on a chore of that many steps.
function anyRow(next, steps) {
  let state = FRESH;
  for (let left = Math.floor(next() * 30); left > 0; left -= 1) state = nextChore(state, ACTIONS[Math.floor(next() * ACTIONS.length)], steps);
  return state;
}

test('property: after any actions the row is on one of its steps, a completed one changes only by undo, which gives back that step, and the whole and the minimum never mix (R50)', () => {
  const next = random(47);
  for (let i = 0; i < 3000; i += 1) {
    const steps = 1 + (i % 5);
    const state = Object.freeze({ ...anyRow(next, steps) });
    assert.ok(Number.isInteger(state.step) && state.step >= 0 && state.step < steps, `step ${state.step} of ${steps}`);
    assert.ok([undefined, 'whole', 'minimum'].includes(state.done), String(state.done));
    for (const action of ACTIONS) {
      const after = nextChore(state, action, steps);
      assert.ok(after.step >= 0 && after.step < steps);
      if (action === 'undo') assert.deepEqual(after, { step: state.step, done: undefined });
      else if (state.done) assert.deepEqual(after, state, `${action} on a completed row`);
      else if (action === 'previous') assert.deepEqual(after, { step: Math.max(0, state.step - 1), done: undefined });
      else if (action === 'minimum') assert.deepEqual(after, { step: state.step, done: 'minimum' });
      else if (action === 'complete' || state.step === steps - 1) assert.deepEqual(after, { step: state.step, done: 'whole' });
      else assert.deepEqual(after, { step: state.step + 1, done: undefined });
    }
  }
});

test('property: from the fresh row, "done" completes the chore whole exactly when pressed once for each of its steps (R50)', () => {
  for (let steps = 1; steps <= 8; steps += 1) {
    let state = FRESH;
    for (let pressed = 1; pressed <= steps; pressed += 1) {
      state = nextChore(state, 'done', steps);
      assert.equal(state.done, pressed === steps ? 'whole' : undefined, `${pressed} of ${steps}`);
    }
  }
  assert.deepEqual(FRESH, { step: 0, done: undefined }, 'and the fresh row is still fresh');
});

// Runs `check` on the clock of each zone, and gives the process back its own.
function inZones(zones, check) {
  const before = process.env.TZ;
  try {
    for (const zone of zones) {
      process.env.TZ = zone;
      check(zone);
    }
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}
// Both sides of UTC, clocks that change at 2:00 and at midnight, by an hour and by half of one, and offsets that are not whole.
const CHANGING_ZONES = ['America/New_York', 'Europe/Madrid', 'America/Santiago', 'America/Havana', 'Australia/Lord_Howe'];
const ZONES = [...CHANGING_ZONES, 'America/Argentina/Buenos_Aires', 'Asia/Tokyo', 'Asia/Kathmandu', 'Pacific/Kiritimati', 'Pacific/Pago_Pago'];

// The days of the month on whose eve the clocks of the current zone change, that year.
const clockChanges = (year) => Array.from({ length: 366 }, (_, at) => at + 1)
  .filter((day) => new Date(year, 0, day, 12).getTimezoneOffset() !== new Date(year, 0, day + 1, 12).getTimezoneOffset());

const CALENDAR = {
  es: {
    days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    month: (name) => ` de ${name}`, year: (number) => ` de ${number}`
  },
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    month: (name) => ` ${name}`, year: (number) => ` ${number}`
  }
};

test('property: on any day, at any hour and in any zone, changes of clocks included, the chore comes back the days its text says later, on the same weekday, naming the month and the year only when they change and with no comma (R50)', () => {
  const later = Number(projectPage('tareas-hogar').chore.back.distance.es.match(/\d+/)[0]);
  const next = random(53);
  inZones(ZONES, (zone) => {
    // Completions around every change of clocks of a year, at the end of a year, and on any day of seventy.
    const changes = clockChanges(2027);
    assert.equal(changes.length > 0, CHANGING_ZONES.includes(zone), `${zone}: the zone is in force`);
    const days = [
      ...changes.flatMap((day) => Array.from({ length: later + 2 }, (_, back) => [2027, 0, day + 1 - back])),
      ...Array.from({ length: 8 }, (_, back) => [2026, 11, 31 - back]),
      ...Array.from({ length: 40 }, () => [2026 + Math.floor(next() * 70), Math.floor(next() * 12), 1 + Math.floor(next() * 31)])
    ];
    for (const [year, month, day] of days) {
      // The calendar alone, with no zone: what day it is, and what day it is that many later.
      const completed = new Date(Date.UTC(year, month, day));
      const back = new Date(Date.UTC(year, month, day + later));
      assert.equal(back.getUTCDay(), completed.getUTCDay(), 'the weekday of the completion');
      for (const [language, names] of Object.entries(CALENDAR)) {
        let expected = `${names.days[completed.getUTCDay()]} ${back.getUTCDate()}`;
        if (back.getUTCMonth() !== completed.getUTCMonth()) expected += names.month(names.months[back.getUTCMonth()]);
        if (back.getUTCFullYear() !== completed.getUTCFullYear()) expected += names.year(back.getUTCFullYear());
        for (const [hour, minute] of [[0, 0], [0, 30], [23, 59], [Math.floor(next() * 24), Math.floor(next() * 60)]]) {
          const at = new Date(completed.getUTCFullYear(), completed.getUTCMonth(), completed.getUTCDate(), hour, minute);
          assert.equal(returnDate(at, language), expected, `${zone}: ${at.toString()}`);
        }
      }
    }
  });
});

test('property: the hour of a completion is "HH:MM", from "00:00" to "23:59", one for each minute of the day and in their order, on the clock of the place (R50)', () => {
  inZones(['America/Argentina/Buenos_Aires', 'Asia/Kathmandu', 'Australia/Lord_Howe'], (zone) => {
    const hours = Array.from({ length: 24 * 60 }, (_, minute) => hourOf(new Date(2027, 5, 15, 0, minute, 59, 999)));
    for (const [minute, hour] of hours.entries()) {
      assert.match(hour, /^([01]\d|2[0-3]):[0-5]\d$/);
      assert.equal(Number(hour.slice(0, 2)) * 60 + Number(hour.slice(3)), minute, `${zone}: ${hour}`);
    }
    assert.deepEqual([hours[0], hours.at(-1), new Set(hours).size], ['00:00', '23:59', 24 * 60]);
  });
});

test('property: in any state of the row exactly one of the open step and the day it comes back speaks, a reason always does, and the history has an entry, marked when it is the minimum, only for a completed chore (R50)', () => {
  const { chore } = projectPage('tareas-hogar');
  const next = random(59);
  for (let i = 0; i < 1000; i += 1) {
    const language = LANGUAGES[i % 2];
    const state = anyRow(next, chore.steps.length);
    const at = new Date(Math.floor(between(next, Date.UTC(2026, 0, 1), Date.UTC(2096, 0, 1))));
    const texts = choreTexts(chore, state, language, at);
    assert.equal(Boolean(texts.step), !state.done, 'the step');
    assert.equal(Boolean(texts.back), Boolean(state.done), 'the day');
    assert.ok(texts.reason);
    assert.doesNotMatch(Object.values(texts).join('\n'), /undefined|NaN|Invalid/);
    if (state.done) {
      assert.ok(texts.back.includes(returnDate(at, language)));
      assert.equal(texts.reason, chore.reasons[state.done][language]);
      assert.equal(texts.entry, [hourOf(at), ...(state.done === 'minimum' ? [chore.history.minimum[language]] : [])].join(' '));
    } else {
      const [lead, other] = state.step ? [chore.laterLead, chore.stepLead] : [chore.stepLead, chore.laterLead];
      assert.ok(texts.step.startsWith(lead[language]) && !texts.step.startsWith(other[language]), texts.step);
      assert.ok(texts.step.endsWith(chore.steps[state.step][language]), texts.step);
      assert.equal(texts.reason, chore.reasons.steps[state.step][language]);
      assert.equal(texts.entry, '');
      assert.deepEqual(choreTexts(chore, state, language), texts, 'an open row reads no moment');
    }
  }
});

// R55: what each preparation and each pizza takes of the six ingredients, from the spec's tables.
const PREPARED = {
  base: ['flour'], sauce: [], paparella: ['potato', 'olive', 'yeast', 'lemon'], peppers: ['olive'], ratatouille: ['tomato', 'olive'],
  escabeche: [], onion: [], garlic: ['olive'], bechamel: ['flour'], cherry: []
};
const CHEESED = ['flour', ...PREPARED.paparella];
const EVERY = [...CHEESED, 'tomato'];
const TAKEN = {
  margarita: EVERY, fugazza: CHEESED, ratatouille: EVERY, espinaca: CHEESED, napolitana: EVERY, choclo: ['flour'],
  funghi: CHEESED, 'tomate-ajo': EVERY, morrones: CHEESED, escabeche: CHEESED, brocoli: CHEESED
};

// A whole price within an ingredient's range, and a mix of the six.
const priceOf = (next, id) => {
  const { lowest, highest } = priceRange(id);
  return lowest + Math.floor(next() * (highest - lowest + 1));
};
const mix = (next) => Object.freeze(Object.fromEntries(Object.keys(PRICES).map((id) => [id, priceOf(next, id)])));
const ENDS = ['lowest', 'highest'].map((end) => Object.freeze(Object.fromEntries(Object.keys(PRICES).map((id) => [id, priceRange(id)[end]]))));

test('property: every price of the menu is a multiple of $50 within $25 of three times what the pizza costs, a cost in whole cents, at any whole prices within the ranges (R55)', () => {
  const next = random(41);
  for (const prices of [PRICES, ...ENDS, ...Array.from({ length: 500 }, () => mix(next))]) {
    for (const id of MENU) {
      const { cost, price } = costing(id, prices);
      assert.equal(price % 50, 0, `${id}: $${price}`);
      // The cost is told to the cent and the price comes from the sum before that: half a cent, three times over.
      assert.ok(Math.abs(price - 3 * cost) <= 25 + 0.015 + 1e-9, `${id}: $${price} for $${cost} at ${JSON.stringify(prices)}`);
      assert.equal(cost, Number(cost.toFixed(2)), id);
      assert.deepEqual(costing(id, prices), { cost, price }, 'the same prices give the same figures');
    }
  }
});

test('property: raising the price of an ingredient lowers no cost and no price of the menu (R55)', () => {
  const next = random(43);
  for (let i = 0; i < 600; i += 1) {
    const prices = mix(next);
    const id = Object.keys(PRICES)[i % 6];
    const { highest } = priceRange(id);
    // By a few pesos, and by anything up to the end of the range.
    const step = 1 + Math.floor(next() * (i % 12 < 6 ? 3 : highest));
    const dearer = { ...prices, [id]: Math.min(highest, prices[id] + step) };
    for (const pizza of MENU) {
      const [was, now] = [costing(pizza, prices), costing(pizza, dearer)];
      assert.ok(now.cost >= was.cost && now.price >= was.price, `${pizza}: ${id} from $${prices[id]} to $${dearer[id]}`);
    }
    for (const preparation of Object.keys(PREPARED)) for (const shares of [1, 2]) {
      assert.ok(preparationCost(preparation, dearer, shares) >= preparationCost(preparation, prices, shares), `${preparation}: ${id}`);
    }
    assert.ok(costToMake('margarita', dearer) >= costToMake('margarita', prices));
  }
});

test('property: a pizza and a preparation move with the ingredients they take, and with no other (R55)', () => {
  const next = random(47);
  const things = [
    ...Object.entries(TAKEN).map(([id, takes]) => [id, takes, (prices) => costing(id, prices)]),
    ...Object.entries(PREPARED).map(([id, takes]) => [id, takes, (prices) => ({ cost: preparationCost(id, prices) })])
  ];
  assert.deepEqual(Object.keys(TAKEN), MENU);
  for (let i = 0; i < 200; i += 1) {
    const prices = mix(next);
    for (const [id, takes, work] of things) {
      const others = Object.fromEntries(Object.keys(PRICES).filter((ingredient) => !takes.includes(ingredient)).map((ingredient) => [ingredient, priceOf(next, ingredient)]));
      assert.deepEqual(work({ ...prices, ...others }), work(prices), `${id} takes none of ${Object.keys(others)}`);
      for (const ingredient of takes) {
        const { lowest, highest } = priceRange(ingredient);
        assert.ok(work({ ...prices, [ingredient]: highest }).cost > work({ ...prices, [ingredient]: lowest }).cost, `${id} takes ${ingredient}`);
      }
    }
  }
});

test('property: the portions of a cut pizza follow one another round the whole turn, each as wide as its share of the cost, the bill of the page among them (R55)', () => {
  const next = random(53);
  const lists = Array.from({ length: 300 }, () => Array.from({ length: 1 + Math.floor(next() * 20) }, (_, id) => ({ id, amount: between(next, 0.01, 500) })));
  for (const list of [...lists, projectPage('pyzza').bill.portions]) {
    const total = list.reduce((sum, { amount }) => sum + amount, 0);
    const cut = cutByCost(list);
    assert.deepEqual(cut.map(({ id, amount }) => [id, amount]), list.map(({ id, amount }) => [id, amount]), 'in the order given, nothing lost');
    assert.equal(cut[0].start, 0);
    assert.ok(Math.abs(cut.at(-1).end - 1) < 1e-9, `${cut.at(-1).end} turns`);
    cut.forEach(({ start, end, amount }, at) => {
      assert.equal(start, at ? cut[at - 1].end : 0, 'no gap and no overlap');
      assert.ok(Math.abs(end - start - amount / total) < 1e-9, `${amount} of ${total} is ${end - start} of a turn`);
    });
    assert.deepEqual(cutByCost(cut), cut);
  }
});

test('property: what the menu says of some prices counts the pizzas whose price is not that of 2021 (R55)', () => {
  const next = random(61);
  // Mixes of the six, and one ingredient close to its 2021 price, where the rounding absorbs the change or a few pizzas take it.
  const near = () => {
    const id = Object.keys(PRICES)[Math.floor(next() * 6)];
    return { ...PRICES, [id]: PRICES[id] + Math.floor(between(next, -12, 13)) };
  };
  const said = new Set();
  for (const prices of [{ ...PRICES }, ...ENDS, ...Array.from({ length: 300 }, () => mix(next)), ...Array.from({ length: 300 }, near)]) {
    const moved = MENU.filter((id) => costing(id, prices).price !== costing(id).price);
    const { says, count } = menuNews(prices);
    said.add(says);
    assert.deepEqual(repriced(prices), moved);
    assert.equal(count, moved.length);
    const untouched = Object.entries(PRICES).every(([id, price]) => prices[id] === price);
    assert.equal(asIn2021(prices), untouched);
    const expected = untouched ? 'start' : count === 0 ? 'same' : count === 1 ? 'one' : count === MENU.length ? 'all' : 'many';
    assert.equal(says, expected, JSON.stringify(prices));
  }
  assert.deepEqual([...said].sort(), Object.keys(projectPage('pyzza').prices.says).sort(), 'every sentence of the page is reached');
});

// ---------- R53: the timetable of Curso Inicial ----------

// What holds for any name, beside the tables of R53 that tests/core/timetable.test.mjs reads one by one.
const GROUPS = ['M', 'T'].flatMap((shift) => Array.from({ length: 20 }, (_, index) => ['A', 'B'].map((division) => ({ shift, number: index + 1, division }))).flat());
const written = (next, alphabet, longest) => Array.from({ length: Math.floor(next() * (longest + 1)) }, () => alphabet[Math.floor(next() * alphabet.length)]).join('');
// The classes of a month, each with its day.
const classesOf = (group) => monthOf(group).flat().filter(Boolean).flatMap(({ lessons, ...day }) => lessons.map((lesson) => ({ ...day, ...lesson })));

test('property: whatever is typed, it names no group or one of them, the one its full name names too, written as typed but for capitals, spaces around and a leading zero (R53)', () => {
  const next = random(53);
  let named = 0;
  for (let i = 0; i < 20000; i += 1) {
    const [shift, digits, division] = [written(next, ['M', 'm', 'T', 't', 'X', ''], 1), written(next, [...'0123456789', ' '], 3), written(next, [...'AaBbC'], 1)];
    const typed = `${written(next, [' ', '\t', '\n'], 2)}${shift}${digits}${division}${written(next, [' ', '\u00a0', 'M'], 1)}`;
    const group = parseGroup(typed);
    if (!group) continue;
    named += 1;
    assert.ok(GROUPS.some((other) => groupName(other) === groupName(group)), typed);
    assert.deepEqual(parseGroup(groupName(group)), group, typed);
    assert.equal(typedName(typed).replace(/^([MT])0/, '$1'), groupName(group), JSON.stringify(typed));
    assert.equal(typedName(typedName(typed)), typedName(typed));
  }
  assert.ok(named > 500, `only ${named} of the texts named a group`);
});

test('property: what the field keeps of any text fits a name, cuts only what stands before the caret while the rest fits, and fitting it again changes nothing (R53)', () => {
  assert.equal(Math.max(...GROUPS.map((group) => groupName(group).length)), LONGEST_NAME);
  const next = random(4);
  for (let i = 0; i < 5000; i += 1) {
    const text = written(next, [' ', ' ', 'M', 'm', '2', '0', 'B', 'x'], 10);
    const caret = Math.floor(next() * (text.length + 1));
    const fit = fitName(text, caret);
    const where = `${JSON.stringify(text)} at ${caret}`;
    assert.ok(fit.text.trim().length <= LONGEST_NAME, where);
    assert.ok(fit.caret >= 0 && fit.caret <= fit.text.length, where);
    assert.deepEqual(fitName(fit.text, fit.caret), fit, where);
    if (text.trim().length <= LONGEST_NAME) assert.deepEqual(fit, { text, caret }, where);
    else {
      const [before, after] = [text.slice(0, caret).trimStart(), text.slice(caret).trimEnd()];
      assert.ok(before.startsWith(fit.text.slice(0, fit.caret)), where);
      assert.equal(fit.text.slice(fit.caret), after.slice(0, LONGEST_NAME), where);
    }
  }
});

test('property: the two divisions of a name have the same classes at the same hours and are never in the classroom together: in each practice one of them is, in a lecture neither (R53)', () => {
  const timed = ({ inRoom, ...lesson }) => lesson;
  for (const group of GROUPS) {
    const [mine, theirs] = [classesOf(group), classesOf(otherDivision(group))];
    assert.deepEqual(theirs.map(timed), mine.map(timed), groupName(group));
    mine.forEach((lesson, index) => assert.equal(Number(lesson.inRoom) + Number(theirs[index].inRoom), lesson.lecture ? 0 : 1, `${groupName(group)}: ${lesson.day}/${lesson.month} ${lesson.subject}`));
  }
});

test('property: the classroom, the grid and the month of a sheet say the same of any name: its days of practice, and every class of the month a highlighted line under its weekday and time, with its division\'s place (R53)', () => {
  for (const group of GROUPS) {
    const { name, month, turns, grid } = sheetOf(group);
    const days = month.map((week) => week.filter((day) => day && day.lessons.some(({ lecture }) => !lecture)));
    assert.deepEqual(turns.map((week) => week.map(({ day, inRoom, onWebex, subjects }) => [day, [inRoom, onWebex].sort().join(''), inRoom === group.division, subjects])),
      days.map((week) => week.map(({ day, lessons }) => {
        const practice = lessons.filter(({ lecture }) => !lecture);
        return [day, 'AB', practice[0].inRoom, practice.map(({ subject }) => subject)];
      })), name);

    // A line of the grid as a class of the month would be: under its weekday and at the hours of its band.
    const mine = grid.flatMap((band) => band.days.flatMap((lines, weekday) => lines.filter((line) => line.mine).map((line) => ({ band, weekday, line }))));
    const met = new Set();
    for (const { weekday, subject, lecture, from, to, inRoom } of classesOf(group)) {
      const found = mine.filter((at) => at.weekday === weekday && at.line.subject === subject && at.line.lecture === lecture
        && at.band[lecture ? 'lecture' : 'practice'].join() === `${from},${to}`);
      const where = `${name}: ${subject} on weekday ${weekday} at ${from}`;
      assert.equal(found.length, 1, where);
      const [{ line }] = found;
      met.add(line);
      if (lecture) assert.equal('seats' in line, false, where);
      else assert.ok(line.seats[group.division] === 'weekly' || line.seats[group.division] === (inRoom ? 'room' : 'webex'), where);
    }
    assert.equal(met.size, mine.length, `${name}: a highlighted line that the month never gives`);
    for (const { seats } of grid.flatMap((band) => band.days.flat()).filter((line) => !line.lecture)) {
      assert.ok(['room,webex', 'webex,room', 'weekly,weekly'].includes(`${seats.A},${seats.B}`), name);
    }
  }
});

test('property: a sheet is worked out anew each time: writing over one changes no other (R53)', () => {
  for (const group of GROUPS) {
    const before = JSON.stringify(sheetOf(group));
    const spoilt = sheetOf({ ...group });
    for (const day of [...spoilt.month.flat(), ...spoilt.turns.flat()].filter(Boolean)) Object.assign(day, { day: 0, month: 0 });
    for (const band of spoilt.grid) for (const list of [band.practice, band.lecture, ...band.days]) list.length = 0;
    spoilt.code.bits.length = 0;
    assert.equal(JSON.stringify(sheetOf(group)), before, groupName(group));
  }
});

test('property: the page names, in both languages, every subject, shift, month and place its sheets can hold (R53)', () => {
  const page = projectPage('curso-inicial');
  for (const group of GROUPS) {
    const { month, grid } = sheetOf(group);
    for (const day of month.flat().filter(Boolean)) assert.ok(page.months[day.month], `month ${day.month}`);
    for (const { subject } of classesOf(group)) assert.ok(page.subjects.some(({ id }) => id === subject), subject);
    for (const band of grid) {
      assert.ok(page.grid.shifts[band.shift], band.shift);
      for (const line of band.days.flat()) for (const seat of Object.values(line.seats ?? {})) assert.ok(page.grid.key[seat], seat);
    }
  }
});

// ---------- R51: the queue of Turnero del CED ----------

const MINUTE_MS = 60000;
// A visit to the room, as a list of what the visitor does and of time going by, some of it backwards. Each visit leans to one
// queue, and to taking or to calling: some pass F99 with a long list, others empty the room. Moments are whole milliseconds.
function visit(next) {
  const favourite = QUEUES[Math.floor(next() * QUEUES.length)];
  const letter = () => (next() < 0.6 ? favourite : QUEUES[Math.floor(next() * QUEUES.length)]);
  const takes = between(next, 0.1, 0.7);
  let clock = 0;
  return Array.from({ length: 20 + Math.floor(next() * 300) }, () => {
    const roll = next();
    const act = roll < takes ? 'take' : ['call', 'call', 'again', 'attend', 'pass'][Math.floor(next() * 5)];
    const leap = next();
    if (leap < 0.25) clock += Math.floor(between(next, 0, 3 * MINUTE_MS));
    else if (leap < 0.3) clock -= Math.floor(between(next, 0, 10 * MINUTE_MS));
    // Some acts land on a whole minute, or a millisecond short of it.
    else if (leap < 0.4) clock = (Math.floor(clock / MINUTE_MS) + 1) * MINUTE_MS - Math.floor(next() * 2);
    return { act, queue: letter(), ms: clock };
  });
}

const ACTS = {
  take: (room, { queue }, now) => take(room, queue, now),
  call: (room, step, now) => callNext(room, now),
  again: (room, step, now) => callAgain(room, now),
  attend: (room, { queue }) => attend(room, queue),
  pass: (room, step, now) => passTo(room, now)
};

const frozen = (value) => {
  if (value && typeof value === 'object') Object.values(value).forEach(frozen);
  return Object.freeze(value);
};

// Every step of many visits, with what the spec says must be remembered, kept apart from the room: the tickets issued and when,
// the latest moment seen, the desk's last call and the visitor's latest ticket.
function everyStep(seed, check) {
  const next = random(seed);
  for (let round = 0; round < 120; round += 1) {
    const ledger = {
      issued: new Map([...OPENING.waiting, ...OPENING.called].map((ticket) => [ticketName(ticket), { queue: ticket.queue, number: ticket.number, ms: ticket.at * MINUTE_MS }])),
      last: { ...OPENING.last }, latest: 0, deskLast: 'P12', mine: undefined
    };
    let room = frozen(structuredClone(OPENING));
    visit(next).forEach((step, index) => {
      const before = room;
      room = frozen(ACTS[step.act](before, step, step.ms / MINUTE_MS));
      const nobody = step.act === 'call' && room === before;
      if (step.act !== 'attend' && !nobody) ledger.latest = Math.max(ledger.latest, step.ms);
      if (step.act === 'take') {
        ledger.last[step.queue] += 1;
        ledger.mine = ticketName({ queue: step.queue, number: ledger.last[step.queue] });
        assert.ok(!ledger.issued.has(ledger.mine), `${ledger.mine} is issued once`);
        ledger.issued.set(ledger.mine, { queue: step.queue, number: ledger.last[step.queue], ms: ledger.latest });
      }
      check({ before, room, sheet: roomOf(room), step, ledger, at: `visit ${round}, step ${index}: ${step.act} ${step.queue}` });
      if (step.act === 'call' && !nobody) ledger.deskLast = ticketName(room.called[0]);
    });
  }
}

const namesOf = (tickets) => tickets.map(ticketName);

test('property: in any visit, who waits and who was called are all the tickets issued, each once, each queue numbering on by one, and the paper is the visitor\'s latest or L38 (R51)', () => {
  let longest = 0;
  everyStep(511, ({ room, sheet, ledger, at }) => {
    assert.deepEqual(namesOf([...room.waiting, ...room.called]).sort(), [...ledger.issued.keys()].sort(), at);
    assert.deepEqual([sheet.printed.name, sheet.mine?.name], [ledger.mine ?? 'L38', ledger.mine], at);
    longest = Math.max(longest, ledger.last.F);
  });
  assert.ok(longest > 100, 'the visits go past F99');
});

test('property: a call takes, of the desk\'s queues, whoever arrived first, and with nobody there changes nothing; a repeat moves the desk\'s last call to the first place, once; the latest call is the first of the five on the monitor (R51)', () => {
  const ways = new Set();
  everyStep(512, ({ before, room, sheet, step, ledger, at }) => {
    if (step.act === 'call') {
      const theirs = before.waiting.filter(({ queue }) => before.attends.includes(queue));
      ways.add(theirs.length > 0);
      if (!theirs.length) assert.equal(room, before, at);
      else {
        const first = ticketName(theirs.reduce((earliest, ticket) => (ticket.at < earliest.at ? ticket : earliest)));
        assert.deepEqual([ticketName(room.called[0]), room.called[0].desk, room.called[0].calledAt], [first, DESK, ledger.latest / MINUTE_MS], at);
        assert.deepEqual(namesOf(room.called.slice(1)), namesOf(before.called), at);
        assert.deepEqual(namesOf(room.waiting), namesOf(before.waiting).filter((name) => name !== first), at);
      }
    }
    if (step.act === 'again') {
      assert.deepEqual(namesOf(room.called), [ledger.deskLast, ...namesOf(before.called).filter((name) => name !== ledger.deskLast)], at);
      assert.deepEqual([room.called[0].desk, room.called[0].calledAt, room.waiting], [DESK, ledger.latest / MINUTE_MS, before.waiting], at);
    }
    const { current, previous, average } = sheet.monitor;
    assert.deepEqual(previous.map(({ name }) => name), namesOf(room.called.slice(0, 5)), at);
    assert.equal(current.name, previous[0].name, at);
    assert.ok(previous.every((call, place) => place === 0 || call.calledAt <= previous[place - 1].calledAt), `${at}: the latest first`);
    assert.equal(average, Math.round(previous.reduce((sum, call) => sum + call.calledAt - call.at, 0) / 5), at);
    assert.ok(average >= 0, at);
  });
  assert.equal(ways.size, 2, 'calls with somebody to call and with nobody');
});

test('property: the list never has more than seven, by arrival, the visitor\'s ticket among them while it waits; those shown and those counted are all who wait; each row and the line of who is next say what is so (R51)', () => {
  const lines = new Set();
  let hidden = 0;
  everyStep(513, ({ room, sheet, ledger, at }) => {
    const all = namesOf(room.waiting);
    const shown = sheet.waiting.map(({ name }) => name);
    assert.ok(shown.length <= 7, at);
    assert.equal(shown.length + sheet.more, all.length, at);
    assert.equal(shown.length, Math.min(7, all.length), at);
    assert.deepEqual(shown, all.filter((name) => shown.includes(name)), `${at}: by arrival`);
    const theirs = all.includes(ledger.mine);
    assert.deepEqual(sheet.waiting.filter(({ mine }) => mine).map(({ name }) => name), theirs ? [ledger.mine] : [], at);
    const first = theirs && all.indexOf(ledger.mine) >= 7 ? [...all.slice(0, 6), ledger.mine] : all.slice(0, 7);
    assert.deepEqual(shown, first, at);
    for (const row of sheet.waiting) assert.equal(row.served, room.attends.includes(row.queue), at);
    if (theirs) {
      const { queue, number } = ledger.issued.get(ledger.mine);
      assert.equal(sheet.mine.ahead, room.waiting.filter((ticket) => ticket.queue === queue && ticket.number < number).length, at);
    }
    assert.equal(sheet.mine?.called, ledger.mine && !theirs, at);
    const next = all.find((name) => room.attends.includes(ledger.issued.get(name).queue));
    const line = next ? (sheet.next.minutes ? 'next' : 'justNow') : all.length ? 'nobody' : 'empty';
    assert.deepEqual([sheet.next?.name, sheet.line], [next, line], at);
    lines.add(sheet.line);
    if (next && !shown.includes(next)) hidden += 1;
  });
  assert.deepEqual([...lines].sort(), ['empty', 'justNow', 'next', 'nobody']);
  assert.ok(hidden > 0, 'who is next is sometimes outside the list');
});

test('property: a wait is the whole minutes from the ticket\'s arrival to the latest moment seen: none is negative, and a clock set back takes none off (R51)', () => {
  const waits = new Map();
  everyStep(514, ({ room, sheet, step, ledger, at }) => {
    assert.equal(room.now, ledger.latest / MINUTE_MS, at);
    for (const ticket of [...sheet.waiting, ...(sheet.next ? [sheet.next] : [])]) {
      assert.equal(ticket.minutes, Math.floor((ledger.latest - ledger.issued.get(ticket.name).ms) / MINUTE_MS), `${at}: ${ticket.name}`);
      assert.ok(ticket.minutes >= 0, at);
    }
    const later = passTo(room, step.ms / MINUTE_MS);
    assert.deepEqual([passTo(later, step.ms / MINUTE_MS), passTo(later, -1e6)], [later, later], at);
    // The same visit's waits, one step after the other.
    if (at.includes('step 0:')) waits.clear();
    for (const { name, minutes } of sheet.waiting) {
      assert.ok(minutes >= (waits.get(name) ?? 0), `${at}: ${name} went down`);
      waits.set(name, minutes);
    }
  });
});

test('property: the desk\'s queues are always in the kiosk\'s order, choosing one twice leaves them as they were, and a sheet holds nothing of its room (R51, S29)', () => {
  everyStep(515, ({ room, sheet, step, at }) => {
    assert.deepEqual(room.attends, QUEUES.filter((queue) => room.attends.includes(queue)), at);
    assert.deepEqual(attend(attend(room, step.queue), step.queue), room, at);
    assert.notEqual(attend(room, step.queue).attends.includes(step.queue), room.attends.includes(step.queue), at);
    // Whoever writes on a sheet writes on no room, the one the page opens with included.
    sheet.attends.push('X');
    assert.ok(!room.attends.includes('X'), at);
  });
});

test('property: the name of a desk button is the letter and the short name, as shown, and then the full one where it differs (R51)', () => {
  const next = random(516);
  const word = () => Math.floor(next() * 1e9).toString(36);
  const queues = Object.values(projectPage('turnero').queues);
  for (let round = 0; round < 100; round += 1) queues.push({ name: { es: word(), en: word() }, ...(next() < 0.5 ? { short: { es: word(), en: word() } } : {}) });
  for (const queue of queues) {
    const said = deskQueueName({ Q: queue }, 'Q');
    for (const language of LANGUAGES) {
      const shown = `Q ${queueShortName(queue)[language]}`;
      assert.equal(queueShortName(queue)[language], (queue.short ?? queue.name)[language]);
      assert.equal(said[language], queue.short ? `${shown}, ${queue.name[language]}` : shown);
    }
  }
});
