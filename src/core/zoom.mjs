// Zoom and pan of the screenshot viewer, as plain numbers so it can be tested without a browser.
// A view is { scale, x, y }: scale 1 is the screenshot fitted to the screen, and x/y move its
// centre away from the centre of the screen, in screen pixels.

export const ZOOM = { min: 1, max: 4, step: 1.25, double: 2.5 };

export const FITTED = Object.freeze({ scale: 1, x: 0, y: 0 });

// `+ 0` turns -0 into 0, so a centred view reads the same whichever way it was reached.
const clampTo = (value, limit) => Math.min(Math.max(value, -limit), limit) + 0;

// Keeps the screenshot covering the screen once it is larger than it, and centred while smaller.
// `fitted` is the size of the screenshot at scale 1; `screen` is the size of the area showing it.
export function clampView(view, fitted, screen) {
  const scale = Math.min(Math.max(view.scale, ZOOM.min), ZOOM.max);
  const room = (side) => Math.max(0, (fitted[side] * scale - screen[side]) / 2);
  return { scale, x: clampTo(view.x, room('width')), y: clampTo(view.y, room('height')) };
}

// Multiplies the scale while keeping the screenshot point under `at` (screen pixels from the
// centre of the screen) in place, the way a map zooms around the cursor or the pinch.
export function zoomAt(view, factor, at, fitted, screen) {
  const scale = Math.min(Math.max(view.scale * factor, ZOOM.min), ZOOM.max);
  const ratio = scale / view.scale;
  return clampView({ scale, x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio }, fitted, screen);
}

export const panBy = (view, dx, dy, fitted, screen) => clampView({ ...view, x: view.x + dx, y: view.y + dy }, fitted, screen);

// Double click or double tap: in to the closer look around the point, or back out to fitted.
export const toggleZoom = (view, at, fitted, screen) =>
  (view.scale > ZOOM.min ? FITTED : zoomAt(view, ZOOM.double / view.scale, at, fitted, screen));
