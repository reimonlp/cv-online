import test from 'node:test';
import assert from 'node:assert/strict';
import { FITTED, ZOOM, clampView, panBy, toggleZoom, zoomAt } from '../../src/core/zoom.mjs';

// A portrait screenshot fitted to 400x800 on a 1000x900 screen.
const fitted = { width: 400, height: 800 };
const screen = { width: 1000, height: 900 };

test('fitted, the screenshot stays centred and cannot be moved', () => {
  assert.deepEqual(clampView({ scale: 1, x: 120, y: -80 }, fitted, screen), FITTED);
  assert.deepEqual(panBy(FITTED, 50, 50, fitted, screen), FITTED);
});

test('the scale stays between 1x and 4x', () => {
  assert.equal(zoomAt(FITTED, 10, { x: 0, y: 0 }, fitted, screen).scale, ZOOM.max);
  assert.equal(zoomAt({ scale: 2, x: 0, y: 0 }, 0.1, { x: 0, y: 0 }, fitted, screen).scale, ZOOM.min);
  assert.deepEqual([ZOOM.min, ZOOM.max], [1, 4]);
});

test('zooming keeps the point under the cursor in place', () => {
  const at = { x: 0, y: -300 };
  const view = zoomAt(FITTED, 2, at, fitted, screen);
  // The screenshot point under `at` was 300px above the centre at 1x; at 2x it is 600px above the
  // screenshot centre, so the centre moves 300px down to keep it under the cursor.
  assert.deepEqual(view, { scale: 2, x: 0, y: 300 });
});

test('zoomed in, panning stops where the screenshot edge meets the screen edge', () => {
  const view = { scale: 2, x: 0, y: 0 };
  // At 2x the screenshot is 800x1600: no sideways room on a 1000px screen, 350px up and down.
  assert.deepEqual(panBy(view, 500, 1000, fitted, screen), { scale: 2, x: 0, y: 350 });
  assert.deepEqual(panBy(view, -500, -1000, fitted, screen), { scale: 2, x: 0, y: -350 });
  const wide = { scale: 4, x: 0, y: 0 };
  // At 4x it is 1600 wide: 300px of room on each side.
  assert.deepEqual(panBy(wide, 999, 0, fitted, screen), { scale: 4, x: 300, y: 0 });
});

test('a double tap zooms in to 2.5x around the tap, and a second one goes back to fitted', () => {
  const zoomed = toggleZoom(FITTED, { x: 0, y: 0 }, fitted, screen);
  assert.deepEqual(zoomed, { scale: ZOOM.double, x: 0, y: 0 });
  assert.deepEqual(toggleZoom(zoomed, { x: 100, y: 100 }, fitted, screen), FITTED);
});
