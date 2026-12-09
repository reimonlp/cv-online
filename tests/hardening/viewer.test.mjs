import { JSDOM } from 'jsdom';
import { describe, expect, test } from 'vitest';
import { enableViewer } from '../../src/ui/viewer.mjs';

// jsdom loads no image: each file's state is set by hand (complete, naturalWidth) and its events fired.
function page() {
  const dom = new JSDOM(`<!doctype html><html lang="en"><body><figure>
    <button data-role="zoom"><img src="assets/site/turnero-monitor.webp" alt="Panel"></button><figcaption>Panel</figcaption>
  </figure></body></html>`);
  const { window } = dom;
  const { document } = window;
  const proto = window.HTMLImageElement.prototype;
  Object.defineProperty(proto, 'complete', { get() { return this.fake?.complete ?? false; } });
  Object.defineProperty(proto, 'naturalWidth', { get() { return this.fake?.width ?? 0; } });
  window.HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute('open', ''); };
  window.HTMLDialogElement.prototype.close = function close() { this.removeAttribute('open'); };
  const source = document.querySelector('[data-role="zoom"] img');
  Object.defineProperty(source, 'currentSrc', { value: 'assets/site/turnero-monitor-640.webp', configurable: true });
  const sharpFiles = [];
  const RealImage = window.Image;
  window.Image = function Image() { const img = new RealImage(); sharpFiles.push(img); return img; };
  enableViewer(document);
  return { document, source, sharpFiles, open: () => document.querySelector('[data-role="zoom"]').click(), picture: () => document.querySelector('.viewer-image') };
}

describe('viewer image', () => {
  test('it is not draggable and declares the largest file box and ratio', () => {
    const p = page();
    p.open();
    expect(p.picture().draggable).toBe(false);
    expect(p.picture().getAttribute('width')).toBe('2880');
    expect(p.picture().getAttribute('height')).toBe('1620');
    expect(p.picture().style.getPropertyValue('--full-width')).toBe('2880px');
    expect(Number(p.picture().style.getPropertyValue('--full-ratio'))).toBeCloseTo(2880 / 1620, 5);
  });

  test('a thumbnail that is complete but broken, or loaded without being complete, is not shown', () => {
    const broken = page();
    broken.source.fake = { complete: true, width: 0 };
    broken.open();
    expect(broken.picture().getAttribute('src')).toBeNull();
    const partial = page();
    partial.source.fake = { complete: false, width: 640 };
    partial.open();
    expect(partial.picture().getAttribute('src')).toBeNull();
    const ok = page();
    ok.source.fake = { complete: true, width: 640 };
    ok.open();
    expect(ok.picture().getAttribute('src')).toBe('assets/site/turnero-monitor-640.webp');
  });

  test('a thumbnail that loads once the viewer is open is shown, and a later load of a changed thumbnail is ignored', () => {
    const p = page();
    p.open();
    expect(p.picture().getAttribute('src')).toBeNull();
    p.source.fake = { complete: true, width: 640 };
    p.source.dispatchEvent(new p.document.defaultView.Event('load'));
    expect(p.picture().getAttribute('src')).toBe('assets/site/turnero-monitor-640.webp');
    Object.defineProperty(p.source, 'currentSrc', { value: 'assets/site/other.webp', configurable: true });
    p.source.dispatchEvent(new p.document.defaultView.Event('load'));
    expect(p.picture().getAttribute('src')).toBe('assets/site/turnero-monitor-640.webp');
  });
});
