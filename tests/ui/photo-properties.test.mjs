// Properties of the kiosk photo of the Turnero (R15, R51), over many screens: where the stylesheets put it on the panel, where
// they put the queues over it on the project page, and which file a screen downloads. The geometry is read with the acceptance steps' own readers, not a second one.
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
const { declaredOn, pixels, promisedBy } = await import('../../acceptance/steps/layout.ts');
const { declaredShape, panelCard, panelPhoto, screenX, screenY } = await import('../../acceptance/steps/photo-layout.ts');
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

function place(body, styles, render) {
  const { document } = new JSDOM(`<!doctype html><html><body class="${body}"><div id="app"></div></body></html>`, { url: 'https://reimon.dev/es/' }).window;
  render(document);
  const cssSource = styles.map((file) => readFileSync(new URL(`../../src/ui/${file}`, import.meta.url), 'utf8')).join('\n');
  const sheet = createStylesheet(cssSource);
  const on = (width, height) => ({ document, cssSource, sheet, media: { type: 'screen', width, height, reducedMotion: false } });
  return { document, on };
}
const panel = place('', ['styles.css'], (document) => renderPage(document, { language: 'es', panel: 0 }));
const page = place('project turnero', ['styles.css', 'project.css'], (document) => renderProjectPage(document, { language: 'es' }, projectPage('turnero')));

// Both sides of each breakpoint and both ends of the range, then any width between them.
const EDGES = [320, 719, 720, 959, 960, 1279, 1280, 2560];
const widths = (next, count, low = 320, high = 2560) => [...EDGES.filter((width) => width >= low && width <= high), ...Array.from({ length: count }, () => whole(next, low, high))];

test('property: at any width the panel shows the part of the kiosk photo of its stretch, which holds the queues and the title, and has that shape before the file loads', () => {
  const next = random(51);
  for (const width of widths(next, 24)) {
    const height = whole(next, 480, 1440);
    const part = kioskPart(width);
    const world = panel.on(width, height);
    const found = panelPhoto(world);
    const at = `panel ${width}x${height}: x ${found.across.from.toFixed(1)} to ${found.across.to.toFixed(1)}`;
    assert.ok(withinAPixel(found.across.from, part.from) && withinAPixel(found.across.to, part.to), `${at}, not ${part.from} to ${part.to}`);
    for (const area of [QUEUES, TITLE]) assert.ok(found.across.from <= area.left && found.across.to >= area.right, at);
    assert.ok(withinAPixel(declaredShape(world, found.img) * KIOSK_PHOTO.height, part.to - part.from), `${at}, another shape before it loads`);
  }
});

// The queues are inside the screen across, and the photo's box cuts none of them.
function assertQueuesWhole(found, width, at) {
  assert.ok(screenX(found, QUEUES.left) >= 0 && screenX(found, QUEUES.right) <= width, `${at}: the queues leave the screen`);
  assert.ok(found.down.from <= QUEUES.top && found.down.to >= QUEUES.bottom, `${at}: the photo shows y ${found.down.from.toFixed(0)} to ${found.down.to.toFixed(0)}`);
}

test('property: from 960px wide and 480px tall the queues are whole, at the right of the card, on the panel', () => {
  const next = random(960);
  const screens = [...widths(next, 16, 960).map((width) => [width, whole(next, 480, 1440)]), [960, 480], [2560, 480], [960, 1440], [2560, 1440]];
  for (const [width, height] of screens) {
    const world = panel.on(width, height);
    const [found, over] = [panelPhoto(world), panelCard(world)];
    const at = `panel ${width}x${height}`;
    assertQueuesWhole(found, width, at);
    assert.ok(screenX(found, QUEUES.left) >= over.right, `${at}: the queues start at x ${screenX(found, QUEUES.left).toFixed(0)}, under the card, which ends at ${over.right.toFixed(0)}`);
  }
});

// The page's photo and the group of its queues, both placed from the top right corner of the same box, as wide as the screen.
function kioskOfThePage(width, height) {
  const world = page.on(width, height);
  const placed = (selector) => {
    const node = page.document.querySelector(selector);
    const [top, right, wide, tall] = ['top', 'right', 'width', 'height'].map((property) => {
      const value = declaredOn(world, node, property);
      return value === 'auto' ? undefined : pixels(world, value, width);
    });
    return { node, top, left: width - right - wide, width: wide, height: tall };
  };
  const [photo, queues] = [placed('.tn-photo img'), placed('.tn-queues')];
  const scale = photo.width / KIOSK_PHOTO.width;
  const box = pixels(world, declaredOn(world, page.document.querySelector('.tn-photo'), 'height'), 0);
  return { world, photo, queues, box, scale, inPhoto: { x: (x) => (x - photo.left) / scale, y: (y) => (y - photo.top) / scale } };
}

test('property: on the page, at any size, each of the six queues lies on its row of the photo, over its icon and its name, and is at least 44px tall (S8, S9)', () => {
  const next = random(8);
  const ROW = (QUEUES.bottom - QUEUES.top) / 6;
  const screens = [...widths(next, 40).map((width) => [width, whole(next, 480, 1440)]), [320, 568], [360, 640], [1099, 500], [1100, 500], [2560, 1440]];
  for (const [width, height] of screens) {
    const at = `page ${width}x${height}`;
    const { world, photo, queues, box, inPhoto } = kioskOfThePage(width, height);
    assert.equal(queues.node.children.length, 6);
    assert.equal(declaredOn(world, queues.node, 'grid-template-rows'), 'repeat(6, minmax(0, 1fr))', `${at}: six even rows`);
    assert.equal(photo.height, undefined, `${at}: the photo keeps its proportions`);
    const tall = queues.height / 6;
    assert.ok(tall >= 44, `${at}: a queue is ${tall.toFixed(1)}px tall`);
    for (let row = 0; row < 6; row += 1) {
      const [top, foot] = [queues.top + row * tall, queues.top + (row + 1) * tall].map(inPhoto.y);
      // The rows of the photo are measured to the pixel or so.
      assert.ok(Math.abs(top - (QUEUES.top + row * ROW)) < 2 && Math.abs(foot - (QUEUES.top + (row + 1) * ROW)) < 2, `${at}: queue ${row + 1} lies from y ${top.toFixed(1)} to ${foot.toFixed(1)} of the photo`);
    }
    assert.ok(inPhoto.x(queues.left) <= QUEUES.left && inPhoto.x(queues.left + queues.width) >= QUEUES.right, `${at}: a queue leaves part of its name out`);
    assert.ok(queues.top >= 0 && queues.top + queues.height <= box, `${at}: the box of the photo cuts the queues`);
  }
});

test('property: on the page, from 372px wide, the icons and the names of the six queues are inside the screen across (S9)', () => {
  const next = random(372);
  for (const width of [372, ...widths(next, 40, 372)]) {
    const { photo, scale } = kioskOfThePage(width, whole(next, 480, 1440));
    const [left, right] = [QUEUES.left, QUEUES.right].map((x) => photo.left + x * scale);
    assert.ok(left >= -0.5 && right <= width + 0.5, `page ${width}px: the names go from x ${left.toFixed(1)} to ${right.toFixed(1)}`);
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

// The file of the kiosk photo a screen downloads on a place, by its width.
function downloaded({ on, document }, selector, width, density) {
  const img = document.querySelector(selector);
  const offered = img.getAttribute('srcset').split(',').map((candidate) => Number.parseInt(candidate.trim().split(' ')[1], 10));
  return widthDownloaded(offered, promisedBy(on(width, 900), img.getAttribute('sizes')) * density);
}
const onThePanel = (width, density) => downloaded(panel, '#turnero .work-photo img', width, density);
const onThePage = (width, density) => downloaded(page, '.tn-photo img', width, density);

test('property: under 720px wide any density up to three takes the 1000px copy of the kiosk photo, on the panel and on the page', () => {
  const next = random(333);
  const copy = IMAGES['turnero-kiosk.webp'].variants[0];
  for (const width of [320, 719, ...Array.from({ length: 40 }, () => whole(next, 320, 719))]) {
    for (const density of [1, 3, 3 * next()]) {
      assert.deepEqual([onThePanel(width, density), onThePage(width, density)], [copy, copy], `${width}px and ${density.toFixed(2)} per point`);
    }
  }
});

test('property: on any screen the panel and the page download the same file of the kiosk photo, so it arrives at the page already loaded (S2)', () => {
  const next = random(15);
  for (const width of widths(next, 60)) {
    for (const density of [1, 2, 3, 1 + 2 * next()]) assert.equal(onThePage(width, density), onThePanel(width, density), `${width}px and ${density.toFixed(2)} per point`);
  }
});
