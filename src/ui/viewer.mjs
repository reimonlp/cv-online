// Screenshot viewer: a full-screen dialog that zooms with the wheel, a pinch, a double click or
// tap and the +/- keys, and pans by dragging or with the arrow keys. The numbers live in core/zoom.
import { UI } from '../core/panels.mjs';
import { fullSize, resolveLanguage } from '../core/rules.mjs';
import { FITTED, ZOOM, clampView, panBy, toggleZoom, zoomAt } from '../core/zoom.mjs';

const TAP = { distance: 6, double: 320 };
const ARROW_STEP = 80;

function build(document) {
  const make = (tag, attributes = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children);
    return node;
  };
  const button = (role, text) => make('button', { type: 'button', class: 'viewer-btn', 'data-role': role }, text);
  const dialog = make('dialog', { class: 'viewer', 'data-role': 'viewer' },
    make('div', { class: 'viewer-stage', 'data-role': 'viewer-stage' }),
    make('div', { class: 'viewer-tools' }, button('viewer-zoom-out', '−'), button('viewer-zoom-in', '+'), button('viewer-close', '×')),
    make('p', { class: 'viewer-caption' }, make('span', { class: 'viewer-title' }), make('span', { class: 'viewer-hint' })));
  document.body.append(dialog);
  return dialog;
}

// A fresh image for each opening: an image never painted another screenshot cannot show one while its
// file downloads (R17). It declares the largest file's size from the start, so the thumbnail fills the
// same box the sharp file will, and zoom has a size to work with before any file arrives.
function blankPicture(document, full, alt) {
  const picture = document.createElement('img');
  picture.className = 'viewer-image';
  picture.alt = alt;
  picture.draggable = false;
  const size = fullSize(full);
  if (size) {
    picture.width = size.width;
    picture.height = size.height;
    picture.style.setProperty('--full-width', `${size.width}px`);
    picture.style.setProperty('--full-ratio', String(size.width / size.height));
  }
  return picture;
}

// Already decoded in this visit, broken excluded: what a browser can paint at once.
const ready = (img) => img.complete && img.naturalWidth > 0;

// Each file goes in only once it has arrived, and only while this opening is current: the sharp one
// replaces the thumbnail in place, a thumbnail arriving after it changes nothing, and a failed sharp
// one leaves the thumbnail with no notice.
function feed(picture, source, full, isCurrent) {
  const window = source.ownerDocument.defaultView;
  let sharp = false;
  const useSharp = () => { sharp = true; picture.src = full; };
  const showThumbnail = () => {
    if (isCurrent() && !sharp && ready(source)) picture.src = source.currentSrc;
  };
  const sharpFile = new window.Image();
  sharpFile.addEventListener('load', () => { if (isCurrent()) useSharp(); }, { once: true });
  sharpFile.src = full;
  if (ready(sharpFile)) useSharp();
  else if (ready(source)) showThumbnail();
  else source.addEventListener('load', showThumbnail, { once: true });
}

// Wires every screenshot button on the page, now and after each re-render, to one shared dialog.
export function enableViewer(document) {
  const window = document.defaultView;
  const dialog = build(document);
  const stage = dialog.querySelector('[data-role="viewer-stage"]');
  // The image joins the page on the first opening, so the page never holds an image without a file.
  let picture = document.createElement('img');
  let opening = 0;
  let view = FITTED;
  let trigger = null;
  const pointers = new Map();
  let gesture = null;
  let lastTap = 0;

  const sizes = () => ({
    fitted: { width: picture.offsetWidth, height: picture.offsetHeight },
    screen: { width: stage.clientWidth, height: stage.clientHeight }
  });
  // Screen pixels from the centre of the stage.
  const fromCentre = (x, y) => {
    const box = stage.getBoundingClientRect();
    return { x: x - box.left - box.width / 2, y: y - box.top - box.height / 2 };
  };
  const show = (next, animate = false) => {
    const { fitted, screen } = sizes();
    view = clampView(next, fitted, screen);
    stage.dataset.animate = String(animate);
    stage.dataset.zoomed = String(view.scale > ZOOM.min);
    picture.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  };
  const zoom = (factor, at = { x: 0, y: 0 }, animate = false) => {
    const { fitted, screen } = sizes();
    show(zoomAt(view, factor, at, fitted, screen), animate);
  };

  const label = (role, text) => {
    dialog.querySelector(`[data-role="${role}"]`).setAttribute('aria-label', text);
    dialog.querySelector(`[data-role="${role}"]`).title = text;
  };

  function open(button) {
    const language = resolveLanguage(document.documentElement.lang);
    const source = button.querySelector('img');
    const caption = button.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    const full = source.getAttribute('src');
    const current = ++opening;
    trigger = button;
    picture.remove();
    picture = blankPicture(document, full, source.alt);
    stage.append(picture);
    feed(picture, source, full, () => current === opening);
    dialog.setAttribute('aria-label', source.alt);
    dialog.querySelector('.viewer-title').textContent = caption || source.alt;
    dialog.querySelector('.viewer-hint').textContent = UI.viewer.hint[language];
    label('viewer-zoom-out', UI.viewer.zoomOut[language]);
    label('viewer-zoom-in', UI.viewer.zoomIn[language]);
    label('viewer-close', UI.viewer.close[language]);
    view = FITTED;
    stage.dataset.animate = 'false';
    stage.dataset.zoomed = 'false';
    dialog.showModal();
    dialog.querySelector('[data-role="viewer-close"]').focus();
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-role="zoom"]');
    if (button) open(button);
  });
  dialog.addEventListener('close', () => { trigger?.focus(); trigger = null; pointers.clear(); gesture = null; });
  dialog.querySelector('[data-role="viewer-close"]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-role="viewer-zoom-in"]').addEventListener('click', () => zoom(ZOOM.step, undefined, true));
  dialog.querySelector('[data-role="viewer-zoom-out"]').addEventListener('click', () => zoom(1 / ZOOM.step, undefined, true));
  window.addEventListener('resize', () => { if (dialog.open) show(view); });

  dialog.addEventListener('keydown', (event) => {
    const { fitted, screen } = sizes();
    const pan = { ArrowLeft: [ARROW_STEP, 0], ArrowRight: [-ARROW_STEP, 0], ArrowUp: [0, ARROW_STEP], ArrowDown: [0, -ARROW_STEP] }[event.key];
    if (event.key === '+' || event.key === '=') zoom(ZOOM.step, undefined, true);
    else if (event.key === '-' || event.key === '_') zoom(1 / ZOOM.step, undefined, true);
    else if (event.key === '0') show(FITTED, true);
    else if (pan && view.scale > ZOOM.min) show(panBy(view, pan[0], pan[1], fitted, screen), true);
    else return;
    event.preventDefault();
  });

  // Wheel and trackpad pinch (which arrives as a wheel with ctrlKey) zoom around the cursor.
  stage.addEventListener('wheel', (event) => {
    event.preventDefault();
    const speed = event.ctrlKey ? 0.01 : 0.0015;
    zoom(Math.exp(-event.deltaY * speed), fromCentre(event.clientX, event.clientY));
  }, { passive: false });

  stage.addEventListener('pointerdown', (event) => {
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    gesture = { start: { x: event.clientX, y: event.clientY }, moved: pointers.size > 1, at: event.timeStamp };
  });
  stage.addEventListener('pointermove', (event) => {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const { fitted, screen } = sizes();
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const other = a === before ? b : a;
      const spread = (p) => Math.hypot(p.x - other.x, p.y - other.y);
      const middle = (p) => fromCentre((p.x + other.x) / 2, (p.y + other.y) / 2);
      const next = zoomAt(view, spread(now) / Math.max(spread(before), 1), middle(now), fitted, screen);
      const shift = { x: middle(now).x - middle(before).x, y: middle(now).y - middle(before).y };
      show(panBy(next, shift.x, shift.y, fitted, screen));
    } else {
      show(panBy(view, now.x - before.x, now.y - before.y, fitted, screen));
    }
    pointers.set(event.pointerId, now);
    if (gesture && Math.hypot(now.x - gesture.start.x, now.y - gesture.start.y) > TAP.distance) gesture.moved = true;
  });
  const release = (event) => {
    if (!pointers.delete(event.pointerId) || pointers.size || !gesture) return;
    const tapped = !gesture.moved;
    gesture = null;
    if (!tapped || event.type === 'pointercancel') return;
    if (event.timeStamp - lastTap < TAP.double) {
      lastTap = 0;
      const { fitted, screen } = sizes();
      show(toggleZoom(view, fromCentre(event.clientX, event.clientY), fitted, screen), true);
    } else {
      lastTap = event.timeStamp;
      // A single tap beside the screenshot, while it is not zoomed, closes the viewer.
      const onImage = event.target === picture || document.elementFromPoint(event.clientX, event.clientY) === picture;
      if (!onImage && view.scale === ZOOM.min) setTimeout(() => { if (lastTap === event.timeStamp && dialog.open) dialog.close(); }, TAP.double);
    }
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  return dialog;
}
