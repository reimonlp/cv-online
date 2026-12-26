// Properties of the kiosk photo of the Turnero (R15, R51), over many screens: where the stylesheets put it, on the panel and on
// the project page, and which file a screen downloads. The geometry is read with the acceptance steps' own readers, not a second one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { JSDOM } from 'jsdom';
import { projectPage } from '../../src/core/pages.mjs';
import { IMAGES } from '../../src/core/rules.mjs';
import { renderPage } from '../../src/ui/render.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

// Those readers are TypeScript that names its siblings without an extension, as vitest resolves them.
registerHooks({
  resolve: (specifier, context, next) => next(context.parentURL?.includes('/acceptance/') && /^\.{1,2}\/[^.]+$/.test(specifier) ? `${specifier}.ts` : specifier, context)
});
const { createStylesheet } = await import('../../acceptance/steps/css.ts');
const { promisedBy } = await import('../../acceptance/steps/layout.ts');
const { declaredShape, pageCard, pagePhoto, panelCard, panelPhoto, screenX, screenY } = await import('../../acceptance/steps/photo-layout.ts');
const { KIOSK_AREAS, KIOSK_PHOTO, kioskPart, widthDownloaded, withinAPixel } = await import('../../acceptance/oracle.ts');

const QUEUES = KIOSK_AREAS['icons and names of the six queues'];
const TITLE = KIOSK_AREAS["kiosk's title"];

// Small deterministic generator, so a failing run can be replayed.
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
const whole = (next, low, high) => low + Math.floor(next() * (high - low + 1));

function place(body, styles, render, photo, card) {
  const { document } = new JSDOM(`<!doctype html><html><body class="${body}"><div id="app"></div></body></html>`, { url: 'https://reimon.dev/es/' }).window;
  render(document);
  const cssSource = styles.map((file) => readFileSync(new URL(`../../src/ui/${file}`, import.meta.url), 'utf8')).join('\n');
  const sheet = createStylesheet(cssSource);
  const on = (width, height) => ({ document, cssSource, sheet, media: { type: 'screen', width, height, reducedMotion: false } });
  return { document, on, photo, card };
}
const panel = place('', ['styles.css'], (document) => renderPage(document, { language: 'es', panel: 0 }), panelPhoto, panelCard);
const page = place('project turnero', ['styles.css', 'project.css'], (document) => renderProjectPage(document, { language: 'es' }, projectPage('turnero')), pagePhoto, pageCard);
const places = Object.entries({ panel, page });

// Both sides of each breakpoint and both ends of the range, then any width between them.
const EDGES = [320, 719, 720, 959, 960, 1279, 1280, 2560];
const widths = (next, count, low = 320, high = 2560) => [...EDGES.filter((width) => width >= low && width <= high), ...Array.from({ length: count }, () => whole(next, low, high))];

test('property: at any width the panel and the page show the same part of the kiosk photo, the one of its stretch, which holds the queues and the title, and have that shape before the file loads', () => {
  const next = random(51);
  for (const width of widths(next, 24)) {
    const height = whole(next, 480, 1440);
    const part = kioskPart(width);
    const shown = places.map(([name, { on, photo }]) => {
      const world = on(width, height);
      const found = photo(world);
      const at = `${name} ${width}x${height}: x ${found.across.from.toFixed(1)} to ${found.across.to.toFixed(1)}`;
      assert.ok(withinAPixel(found.across.from, part.from) && withinAPixel(found.across.to, part.to), `${at}, not ${part.from} to ${part.to}`);
      for (const area of [QUEUES, TITLE]) assert.ok(found.across.from <= area.left && found.across.to >= area.right, at);
      assert.ok(withinAPixel(declaredShape(world, found.img) * KIOSK_PHOTO.height, part.to - part.from), `${at}, another shape before it loads`);
      return found.across;
    });
    assert.ok(withinAPixel(shown[0].from, shown[1].from) && withinAPixel(shown[0].to, shown[1].to), `${width}px: the panel and the page differ`);
  }
});

// The queues are inside the screen across, and the photo's box cuts none of them.
function assertQueuesWhole(found, width, at) {
  assert.ok(screenX(found, QUEUES.left) >= 0 && screenX(found, QUEUES.right) <= width, `${at}: the queues leave the screen`);
  assert.ok(found.down.from <= QUEUES.top && found.down.to >= QUEUES.bottom, `${at}: the photo shows y ${found.down.from.toFixed(0)} to ${found.down.to.toFixed(0)}`);
}

test('property: from 960px wide and 480px tall the queues are whole, at the right of the card, on the panel and on the page', () => {
  const next = random(960);
  const screens = [...widths(next, 16, 960).map((width) => [width, whole(next, 480, 1440)]), [960, 480], [2560, 480], [960, 1440], [2560, 1440]];
  for (const [width, height] of screens) {
    for (const [name, { on, photo, card }] of places) {
      const world = on(width, height);
      const [found, over] = [photo(world), card(world)];
      const at = `${name} ${width}x${height}`;
      assertQueuesWhole(found, width, at);
      assert.ok(screenX(found, QUEUES.left) >= over.right, `${at}: the queues start at x ${screenX(found, QUEUES.left).toFixed(0)}, under the card, which ends at ${over.right.toFixed(0)}`);
    }
  }
});

test('property: on the page of an upright screen under 960px the queues are whole and above the card', () => {
  const next = random(568);
  // Upright phones and tablets from 320x568, and the square 768x768.
  const screens = Array.from({ length: 30 }, (_, i) => {
    const width = i % 2 ? whole(next, 320, 430) : whole(next, 320, 959);
    return [width, whole(next, Math.max(width, 568), 1400)];
  });
  for (const [width, height] of [...screens, [320, 568], [430, 932], [768, 768], [959, 960], [959, 1280]]) {
    const world = page.on(width, height);
    const found = pagePhoto(world);
    const at = `page ${width}x${height}`;
    assertQueuesWhole(found, width, at);
    const [foot, top] = [screenY(found, QUEUES.bottom), pageCard(world).top];
    assert.ok(foot <= top, `${at}: the queues end at y ${foot.toFixed(0)}, under the card, which starts at ${top.toFixed(0)}`);
  }
});

test("property: under 960px the panel's photo keeps its last queue clear of the card, whatever room the copy leaves it", () => {
  const next = random(28);
  // The card's height is its text's, so the room is given here; the card reaches 20px into its foot.
  const box = panel.document.querySelector('#turnero .work-photo');
  try {
    for (const width of widths(next, 40, 320, 959)) {
      const room = whole(next, 48, 1200);
      box.style.height = `${room}px`;
      const found = panelPhoto(panel.on(width, 900));
      const foot = screenY(found, QUEUES.bottom);
      assert.ok(foot <= room - 20, `${width}px wide with ${room}px of room: the queues end at y ${foot.toFixed(0)}`);
    }
  } finally {
    box.removeAttribute('style');
  }
});

test('property: under 720px wide any density up to three takes the 1000px copy of the kiosk photo, on the panel and on the page', () => {
  const next = random(333);
  const copy = IMAGES['turnero-kiosk.webp'].variants[0];
  for (const width of [320, 719, ...Array.from({ length: 40 }, () => whole(next, 320, 719))]) {
    for (const [name, { on, document }] of places) {
      const img = document.querySelector(name === 'panel' ? '#turnero .work-photo img' : '.tn-photo img');
      const offered = img.getAttribute('srcset').split(',').map((candidate) => Number.parseInt(candidate.trim().split(' ')[1], 10));
      const promised = promisedBy(on(width, 900), img.getAttribute('sizes'));
      for (const density of [1, 3, 3 * next()]) assert.equal(widthDownloaded(offered, promised * density), copy, `${name} at ${width}px and ${density.toFixed(2)} per point`);
    }
  }
});
