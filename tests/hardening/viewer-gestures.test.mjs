import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { UI } from '../../src/core/panels.mjs';
import { FITTED, ZOOM, panBy, toggleZoom, zoomAt } from '../../src/core/zoom.mjs';
import { enableViewer } from '../../src/ui/viewer.mjs';

// jsdom has no layout: the stage and the fitted screenshot get fixed sizes, and the stage sits away from the
// page corner, so every gesture's arithmetic is observable in the transform the viewer writes.
const FITTED_SIZE = { width: 800, height: 450 };
const SCREEN = { width: 1000, height: 800 };
const BOX = { left: 100, top: 50, width: SCREEN.width, height: SCREEN.height };
const fromCentre = (x, y) => ({ x: x - BOX.left - BOX.width / 2, y: y - BOX.top - BOX.height / 2 });

function viewer({ caption = 'Panel caption' } = {}) {
  const figcaption = caption === null ? '' : `<figcaption>${caption}</figcaption>`;
  const dom = new JSDOM(`<!doctype html><html lang="en"><body><figure>
    <button data-role="zoom"><img src="assets/site/turnero-monitor.webp" alt="Panel alt"></button>${figcaption}
  </figure></body></html>`);
  const { window } = dom;
  const { document } = window;
  window.HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
  window.HTMLDialogElement.prototype.close = function close() {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new window.Event('close'));
  };
  const proto = window.HTMLImageElement.prototype;
  Object.defineProperty(proto, 'offsetWidth', { get: () => FITTED_SIZE.width });
  Object.defineProperty(proto, 'offsetHeight', { get: () => FITTED_SIZE.height });
  const dialog = enableViewer(document);
  const stage = dialog.querySelector('[data-role="viewer-stage"]');
  Object.defineProperty(stage, 'clientWidth', { get: () => SCREEN.width });
  Object.defineProperty(stage, 'clientHeight', { get: () => SCREEN.height });
  stage.getBoundingClientRect = () => ({ ...BOX });
  stage.setPointerCapture = () => {};
  let hit = stage;
  document.elementFromPoint = () => hit;
  const picture = () => dialog.querySelector('.viewer-image');
  const timed = (event, timeStamp) => (timeStamp === undefined ? event : Object.defineProperty(event, 'timeStamp', { value: timeStamp }));
  return {
    window,
    document,
    dialog,
    stage,
    picture,
    hitOn: (element) => { hit = element; },
    open: () => document.querySelector('[data-role="zoom"]').click(),
    click: (role) => dialog.querySelector(`[data-role="${role}"]`).click(),
    /** True when the viewer left the key alone (not prevented). */
    key: (key) => dialog.dispatchEvent(new window.KeyboardEvent('keydown', { key, cancelable: true, bubbles: true })),
    wheel: (init) => stage.dispatchEvent(new window.WheelEvent('wheel', { cancelable: true, ...init })),
    pointer: (type, pointerId, clientX, clientY, timeStamp, target = stage) =>
      target.dispatchEvent(timed(new window.PointerEvent(type, { pointerId, clientX, clientY, bubbles: true }), timeStamp)),
    // jsdom's CSSOM writes translate(x, 0px) as translate(x): a missing y is 0.
    view: () => {
      const m = /translate\((-?[\d.e+-]+)px(?:, (-?[\d.e+-]+)px)?\) scale\((-?[\d.e+-]+)\)/.exec(picture().style.transform);
      return m ? { x: Number(m[1]), y: Number(m[2] ?? 0), scale: Number(m[3]) } : undefined;
    },
    animated: () => stage.dataset.animate,
    zoomed: () => stage.dataset.zoomed
  };
}

// jsdom rounds the numbers it writes in a style to about 5 decimals.
function expectView(actual, expected) {
  expect(actual.scale).toBeCloseTo(expected.scale, 4);
  expect(actual.x).toBeCloseTo(expected.x, 3);
  expect(actual.y).toBeCloseTo(expected.y, 3);
}

const zoomed = (factor, at = { x: 0, y: 0 }, from = FITTED) => zoomAt(from, factor, at, FITTED_SIZE, SCREEN);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('viewer setup', () => {
  test('enableViewer returns the dialog, and the open viewer is labelled in the page language', () => {
    const v = viewer();
    expect(v.dialog.dataset.role).toBe('viewer');
    v.open();
    for (const [role, text] of [['viewer-zoom-out', UI.viewer.zoomOut.en], ['viewer-zoom-in', UI.viewer.zoomIn.en], ['viewer-close', UI.viewer.close.en]]) {
      const button = v.dialog.querySelector(`[data-role="${role}"]`);
      expect(button.getAttribute('aria-label')).toBe(text);
      expect(button.title).toBe(text);
    }
    expect(v.dialog.querySelector('.viewer-title').textContent).toBe('Panel caption');
  });

  test('without a caption, the title is the screenshot description', () => {
    const v = viewer({ caption: null });
    v.open();
    expect(v.dialog.querySelector('.viewer-title').textContent).toBe('Panel alt');
  });
});

describe('zoom buttons and keys', () => {
  test('the + button zooms in around the centre with motion, and the − button divides by the same step', () => {
    const v = viewer();
    v.open();
    v.click('viewer-zoom-in');
    expectView(v.view(), zoomed(ZOOM.step));
    expect(v.animated()).toBe('true');
    expect(v.zoomed()).toBe('true');
    v.stage.dataset.animate = 'false';
    v.click('viewer-zoom-out');
    expectView(v.view(), FITTED);
    expect(v.animated()).toBe('true');
    expect(v.zoomed()).toBe('false');
  });

  test('+ and = zoom in, - and _ zoom out, 0 fits back; each with motion, and the viewer takes the key', () => {
    const v = viewer();
    v.open();
    for (const [key, factor] of [['+', ZOOM.step], ['=', ZOOM.step], ['-', 1 / ZOOM.step], ['_', 1 / ZOOM.step]]) {
      const before = v.view() ?? FITTED;
      v.stage.dataset.animate = 'false';
      expect(v.key(key)).toBe(false);
      expectView(v.view(), zoomed(factor, { x: 0, y: 0 }, before));
      expect(v.animated()).toBe('true');
    }
    v.key('+');
    v.key('+');
    v.stage.dataset.animate = 'false';
    expect(v.key('0')).toBe(false);
    expectView(v.view(), FITTED);
    expect(v.animated()).toBe('true');
  });

  test('zoomed in, each arrow pans its own way with motion', () => {
    const v = viewer();
    v.open();
    for (const [key, dx, dy] of [['ArrowLeft', 80, 0], ['ArrowRight', -80, 0], ['ArrowUp', 0, 80], ['ArrowDown', 0, -80]]) {
      v.key('0');
      v.key('+');
      v.key('+');
      v.key('+');
      v.key('+');
      const before = v.view();
      v.stage.dataset.animate = 'false';
      expect(v.key(key)).toBe(false);
      expectView(v.view(), panBy(before, dx, dy, FITTED_SIZE, SCREEN));
      expect(v.animated()).toBe('true');
    }
  });

  test('fitted, an arrow is left to the page; zoomed, a key the viewer does not use is left alone too', () => {
    const v = viewer();
    v.open();
    expect(v.key('ArrowLeft')).toBe(true);
    v.key('+');
    expect(() => v.key('a')).not.toThrow();
    expect(v.key('a')).toBe(true);
  });
});

describe('wheel and trackpad', () => {
  // Zoomed in first: near the fitted size every point clamps to the centre and the cursor would not show.
  test('the wheel zooms around the cursor without motion and keeps the page from scrolling', () => {
    const v = viewer();
    v.open();
    expect(v.wheel({ deltaY: -100, clientX: 900, clientY: 300 })).toBe(false);
    expectView(v.view(), zoomed(Math.exp(100 * 0.0015), fromCentre(900, 300)));
    const before = v.view();
    v.key('+');
    v.key('+');
    v.key('+');
    const deeper = v.view();
    v.wheel({ deltaY: 60, clientX: 950, clientY: 150 });
    expectView(v.view(), zoomAt(deeper, Math.exp(-60 * 0.0015), fromCentre(950, 150), FITTED_SIZE, SCREEN));
    expect(before.scale).toBeLessThan(deeper.scale);
    expect(v.animated()).toBe('false');
    expect(v.zoomed()).toBe('true');
  });

  test('a trackpad pinch (a wheel with ctrlKey) zooms faster', () => {
    const v = viewer();
    v.open();
    v.key('+');
    v.key('+');
    v.key('+');
    v.key('+');
    const before = v.view();
    v.wheel({ deltaY: 20, clientX: 300, clientY: 700, ctrlKey: true });
    expectView(v.view(), zoomAt(before, Math.exp(-20 * 0.01), fromCentre(300, 700), FITTED_SIZE, SCREEN));
  });

  test('a resize while open fits the same view to the new stage without motion', () => {
    const v = viewer();
    v.open();
    v.wheel({ deltaY: -400, clientX: 1000, clientY: 600 });
    v.stage.dataset.animate = 'true';
    v.window.dispatchEvent(new v.window.Event('resize'));
    expect(v.animated()).toBe('false');
  });
});

describe('pointer gestures', () => {
  const ZOOMED_IN = (v) => { v.key('+'); v.key('+'); v.key('+'); v.key('+'); return v.view(); };

  test('dragging one finger pans by the finger movement, without motion', () => {
    const v = viewer();
    v.open();
    const before = ZOOMED_IN(v);
    v.stage.dataset.animate = 'true';
    v.pointer('pointerdown', 1, 500, 400, 1000);
    v.pointer('pointermove', 1, 470, 420, 1010);
    expectView(v.view(), panBy(before, -30, 20, FITTED_SIZE, SCREEN));
    expect(v.animated()).toBe('false');
    v.pointer('pointerup', 1, 470, 420, 1020);
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
  });

  test('two fingers zoom by their spread around their middle, and pan by how the middle moves', () => {
    const v = viewer();
    v.open();
    const start = ZOOMED_IN(v);
    v.pointer('pointerdown', 1, 400, 300, 1000);
    v.pointer('pointerdown', 2, 600, 500, 1001);
    v.pointer('pointermove', 2, 640, 520, 1010);
    const spread = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const one = { x: 400, y: 300 };
    const before = { x: 600, y: 500 };
    const now = { x: 640, y: 520 };
    const middle = (p) => fromCentre((p.x + one.x) / 2, (p.y + one.y) / 2);
    const next = zoomAt(start, spread(now, one) / spread(before, one), middle(now), FITTED_SIZE, SCREEN);
    expectView(v.view(), panBy(next, middle(now).x - middle(before).x, middle(now).y - middle(before).y, FITTED_SIZE, SCREEN));
  });

  test('the first finger of two moving also zooms by the spread against the other one', () => {
    const v = viewer();
    v.open();
    const start = ZOOMED_IN(v);
    v.pointer('pointerdown', 1, 400, 300, 1000);
    v.pointer('pointerdown', 2, 600, 500, 1001);
    v.pointer('pointermove', 1, 420, 330, 1010);
    const other = { x: 600, y: 500 };
    const before = { x: 400, y: 300 };
    const now = { x: 420, y: 330 };
    const spread = (p) => Math.hypot(p.x - other.x, p.y - other.y);
    const middle = (p) => fromCentre((p.x + other.x) / 2, (p.y + other.y) / 2);
    const next = zoomAt(start, spread(now) / spread(before), middle(now), FITTED_SIZE, SCREEN);
    expectView(v.view(), panBy(next, middle(now).x - middle(before).x, middle(now).y - middle(before).y, FITTED_SIZE, SCREEN));
  });

  test('a two-finger tap, lifting one finger then the other, does not close the viewer', () => {
    const v = viewer();
    v.open();
    v.pointer('pointerdown', 1, 400, 300, 1000);
    v.pointer('pointerdown', 2, 600, 500, 1001);
    v.pointer('pointerup', 1, 400, 300, 1050);
    v.pointer('pointerup', 2, 600, 500, 1060);
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
  });

  test('a pointer the viewer never saw go down changes nothing', () => {
    const v = viewer();
    v.open();
    v.pointer('pointermove', 9, 500, 400, 1000);
    expect(v.view()).toBeUndefined();
    v.pointer('pointerdown', 1, 300, 300, 1000);
    v.pointer('pointerup', 9, 300, 300, 1010);
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
  });
});

describe('taps', () => {
  const tap = (v, x, y, t, target) => {
    v.pointer('pointerdown', 1, x, y, t, target);
    v.pointer('pointerup', 1, x, y, t + 40, target);
  };

  test('a single tap beside the fitted screenshot closes the viewer once a double tap can no longer come', () => {
    const v = viewer();
    v.open();
    tap(v, 150, 100, 1000);
    vi.advanceTimersByTime(300);
    expect(v.dialog.open).toBe(true);
    vi.advanceTimersByTime(30);
    expect(v.dialog.open).toBe(false);
  });

  test('a tap that wobbles up to 6 px is still a tap; one that moves further is a drag', () => {
    const wobble = viewer();
    wobble.open();
    wobble.pointer('pointerdown', 1, 150, 100, 1000);
    wobble.pointer('pointermove', 1, 150, 106, 1010);
    wobble.pointer('pointerup', 1, 150, 106, 1020);
    vi.advanceTimersByTime(1000);
    expect(wobble.dialog.open).toBe(false);
    const drag = viewer();
    drag.open();
    drag.pointer('pointerdown', 1, 150, 100, 1000);
    drag.pointer('pointermove', 1, 157, 100, 1010);
    drag.pointer('pointerup', 1, 157, 100, 1020);
    vi.advanceTimersByTime(1000);
    expect(drag.dialog.open).toBe(true);
  });

  test('a tap on the screenshot keeps the viewer open, whether the event or the hit test finds it', () => {
    const onTarget = viewer();
    onTarget.open();
    tap(onTarget, 600, 450, 1000, onTarget.picture());
    vi.advanceTimersByTime(1000);
    expect(onTarget.dialog.open).toBe(true);
    const onHit = viewer();
    onHit.open();
    onHit.hitOn(onHit.picture());
    tap(onHit, 600, 450, 1000);
    vi.advanceTimersByTime(1000);
    expect(onHit.dialog.open).toBe(true);
  });

  test('zoomed in, a tap beside the screenshot does not close the viewer', () => {
    const v = viewer();
    v.open();
    v.key('+');
    tap(v, 150, 100, 1000);
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
  });

  test('a cancelled touch is not a tap', () => {
    const v = viewer();
    v.open();
    v.pointer('pointerdown', 1, 150, 100, 1000);
    v.pointer('pointercancel', 1, 150, 100, 1040);
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
  });

  test('a double tap zooms in around the point with motion and does not close; another one fits back', () => {
    const v = viewer();
    v.open();
    tap(v, 900, 300, 1000);
    v.stage.dataset.animate = 'false';
    tap(v, 900, 300, 1200);
    expectView(v.view(), toggleZoom(FITTED, fromCentre(900, 300), FITTED_SIZE, SCREEN));
    expect(v.animated()).toBe('true');
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(true);
    tap(v, 900, 300, 3000);
    tap(v, 900, 300, 3200);
    expectView(v.view(), FITTED);
  });

  test('two taps 320 ms or more apart are two single taps, not a double tap', () => {
    const v = viewer();
    v.open();
    tap(v, 150, 100, 1000);
    tap(v, 150, 100, 1320);
    expect(v.view()).toBeUndefined();
    vi.advanceTimersByTime(1000);
    expect(v.dialog.open).toBe(false);
  });

  test('a tap timer that fires after the viewer was closed by hand does not close it twice', () => {
    const v = viewer();
    v.open();
    let closes = 0;
    v.dialog.addEventListener('close', () => { closes += 1; });
    tap(v, 150, 100, 1000);
    v.click('viewer-close');
    vi.advanceTimersByTime(1000);
    expect(closes).toBe(1);
  });

  test('reopening starts fitted and not zoomed', () => {
    const v = viewer();
    v.open();
    v.key('+');
    v.click('viewer-close');
    v.open();
    expect(v.zoomed()).toBe('false');
    expect(v.animated()).toBe('false');
  });
});
