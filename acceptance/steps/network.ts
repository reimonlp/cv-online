import type { JSDOM } from 'jsdom';
import { IMAGES } from '../../src/core/rules.mjs';

// jsdom loads no image, so the world plays the network and the browser's image painting (R17).
// A file the page asks for arrives at once, unless a scenario holds it; a held file arrives, or fails,
// only when the scenario says so. Like a browser, an image keeps painting its previous file until a new one
// arrives, and a file that arrived once is available at once for the rest of the visit.

type Fate = 'loaded' | 'held' | 'failed';
interface Look { transform: string; width: string; height: string }
export interface Swap { before: Look; after: Look }

export interface Network {
  /** The file an image is asking for: the narrowest candidate of its srcset (what a small screen picks), else its src. */
  fileOf: (img: Element) => string | null;
  hold: (file: string) => void;
  arrive: (file: string) => void;
  fail: (file: string) => void;
  /** What a visitor sees on an image: the last file that finished loading into it, or nothing. */
  painted: (img: Element) => string | null;
  /** Fires `load` or `error` on every image that has been waiting for a file that is now decided. */
  deliver: () => void;
  /** Every file the viewer image painted since the dialog last opened (null: nothing). */
  shown: () => (string | null)[];
  swap: () => Swap | null;
  fate: (file: string) => Fate;
}

const declared = (img: HTMLElement): Look => ({
  transform: img.style.transform,
  width: img.getAttribute('width') ?? img.style.width,
  height: img.getAttribute('height') ?? img.style.height
});

export function createNetwork(dom: JSDOM, withTimers: <T>(run: () => T) => T): Network {
  const { window } = dom;
  const { document } = window;
  const fates = new Map<string, Fate>();
  const available = new Set<string>();
  const known = new Set<HTMLImageElement>();
  const records = new WeakMap<HTMLImageElement, { file: string | null; done: boolean }>();
  const paint = new WeakMap<HTMLImageElement, string | null>();
  let log: (string | null)[] = [];
  let logging = false;
  // How the viewer image looked when the last step ended: what a change of file is compared with.
  let steady: Look | null = null;
  let lastSwap: { before: Look; viewer: HTMLImageElement } | null = null;

  const absolute = (value: string | null) => (value ? new URL(value, document.baseURI).href : null);
  const candidates = (img: Element) => (img.getAttribute('srcset') ?? '').split(',').map((part) => part.trim().split(/\s+/))
    .filter((part) => part[0]).map(([file, width]) => ({ file: absolute(file)!, width: Number(width?.replace('w', '')) || 0 }));
  const fileOf = (img: Element) => {
    const found = candidates(img);
    return found.length ? found.sort((a, b) => a.width - b.width)[0].file : absolute(img.getAttribute('src'));
  };
  const fate = (file: string): Fate => fates.get(file) ?? 'loaded';
  const isViewer = (img: Element) => img.classList.contains('viewer-image');
  const paintOf = (img: HTMLImageElement) => paint.get(img) ?? null;
  const setPaint = (img: HTMLImageElement, file: string | null) => {
    if (paintOf(img) === file) return;
    // A viewer image that goes from one file to another: how it looked just before the change.
    if (isViewer(img) && file && paintOf(img)) lastSwap = { before: steady ?? declared(img), viewer: img };
    paint.set(img, file);
    if (logging && isViewer(img)) log.push(file);
  };

  const sourceChanged = (img: HTMLImageElement) => {
    known.add(img);
    const file = fileOf(img);
    if (!file) { setPaint(img, null); return; }
    if (records.get(img)?.file !== file) records.set(img, { file, done: false });
    // A file already available paints at once, as the browser's list of available images does.
    if (fate(file) === 'loaded' && available.has(file)) setPaint(img, file);
  };

  const proto = window.HTMLImageElement.prototype;
  for (const name of ['src', 'srcset'] as const) {
    const original = Object.getOwnPropertyDescriptor(proto, name)!;
    Object.defineProperty(proto, name, {
      ...original,
      set(this: HTMLImageElement, value: string) { original.set!.call(this, value); sourceChanged(this); }
    });
  }
  const element = window.Element.prototype;
  for (const name of ['setAttribute', 'removeAttribute'] as const) {
    const original = element[name] as (this: Element, ...args: string[]) => void;
    (element as unknown as Record<string, unknown>)[name] = function patched(this: Element, ...args: string[]) {
      original.apply(this, args);
      if (this.localName === 'img' && (args[0] === 'src' || args[0] === 'srcset')) sourceChanged(this as HTMLImageElement);
    };
  }
  Object.defineProperties(proto, {
    currentSrc: { get(this: HTMLImageElement) { return fileOf(this) ?? ''; } },
    complete: { get(this: HTMLImageElement) { const file = fileOf(this); return !file || fate(file) !== 'held'; } },
    naturalWidth: {
      get(this: HTMLImageElement) {
        const file = fileOf(this);
        if (!file || fate(file) !== 'loaded') return 0;
        return candidates(this).find((item) => item.file === file)?.width || IMAGES[file.split('/').pop()!]?.width || 1;
      }
    }
  });

  const dialog = window.HTMLDialogElement.prototype as unknown as { showModal: () => void; close: () => void };
  const opening = dialog.showModal;
  dialog.showModal = function showModal(this: HTMLDialogElement) {
    opening.call(this);
    const viewer = this.querySelector<HTMLImageElement>('.viewer-image');
    log = [viewer ? paintOf(viewer) : null];
    logging = true;
  };
  const closing = dialog.close;
  dialog.close = function close(this: HTMLDialogElement) {
    closing.call(this);
    logging = false;
  };

  const everyImage = () => {
    for (const img of document.querySelectorAll('img')) { if (!known.has(img)) sourceChanged(img); }
    return [...known];
  };

  const deliver = () => {
    for (const img of everyImage()) {
      const file = fileOf(img);
      if (!file) continue;
      if (records.get(img)?.file !== file) records.set(img, { file, done: false });
      const record = records.get(img)!;
      if (record.done || fate(file) === 'held') continue;
      record.done = true;
      if (fate(file) === 'failed') setPaint(img, null);
      else { available.add(file); setPaint(img, file); }
      withTimers(() => img.dispatchEvent(new window.Event(fate(file) === 'failed' ? 'error' : 'load')));
    }
  };

  const settle = () => {
    deliver();
    const viewer = document.querySelector<HTMLImageElement>('.viewer-image');
    steady = viewer ? declared(viewer) : null;
  };

  const decide = (file: string, next: Fate) => {
    fates.set(file, next);
    if (next !== 'held') return;
    available.delete(file);
    for (const img of everyImage()) {
      if (records.get(img)?.file === file) records.set(img, { file, done: false });
      if (paintOf(img) === file) setPaint(img, null);
    }
  };

  return {
    fileOf,
    hold: (file) => decide(file, 'held'),
    arrive: (file) => { decide(file, 'loaded'); deliver(); },
    fail: (file) => { decide(file, 'failed'); deliver(); },
    painted: (img) => paintOf(img as HTMLImageElement),
    deliver: settle,
    shown: () => [...log],
    swap: () => (lastSwap ? { before: lastSwap.before, after: declared(lastSwap.viewer) } : null),
    fate
  };
}
