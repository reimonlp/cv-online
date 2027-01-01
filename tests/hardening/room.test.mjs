// The copy centre of Turnero's page brought to life by the page's own entry point: what its module leaves as it found it, the
// minutes that go by, where the focus and the page go, what is announced, and what every way back leaves (R51). The rules of
// the queue are core/queue's.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';
import { renderProjectPage } from '../../src/ui/project.mjs';

const page = projectPage('turnero');
const MINUTE = 60000;
const ARRIVAL = new Date(2026, 11, 31, 20, 45);

// The page as the build leaves it, and its module over it. The ticket's number ends `number` px down and what is said of it
// `words`, in a window 600px tall.
const open = async ({ language = 'es', reduced = false, number = 100, words = 120, before = () => {} } = {}) => {
  vi.useFakeTimers({ now: ARRIVAL, toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const { window } = new JSDOM(readFileSync('turnero/index.html', 'utf8'), { url: `https://reimon.dev/${language}/turnero/`, pretendToBeVisual: true });
  const { document } = window;
  renderProjectPage(document, { language }, page);
  window.innerHeight = 600;
  const scrolled = [];
  window.scrollBy = (to) => scrolled.push(to);
  window.Element.prototype.getBoundingClientRect = function place() { return { top: 0, bottom: this.matches('.tn-number') ? number : this.matches('.tn-turn') ? words : 0 }; };

  // The listeners that are set and not let go.
  const listening = { pageshow: new Set(), visibilitychange: new Set() };
  for (const target of [window, document]) {
    const [add, remove] = [target.addEventListener.bind(target), target.removeEventListener.bind(target)];
    target.addEventListener = (type, listener, options) => { listening[type]?.add(listener); add(type, listener, options); };
    target.removeEventListener = (type, listener, options) => { listening[type]?.delete(listener); remove(type, listener, options); };
  }
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  before({ document, window, find });
  const nodes = [...document.querySelectorAll('main, main *')];
  const observer = new window.MutationObserver(() => {});
  observer.observe(find('announced'), { childList: true, characterData: true, subtree: true });
  // The module keeps the room: each visit starts with a fresh one.
  vi.resetModules();
  await import('../../src/pages/turnero.mjs');

  // What a live region tells: the texts put in it that were not there.
  const said = () => observer.takeRecords().flatMap(({ addedNodes, removedNodes }) => {
    const [now, was] = [addedNodes, removedNodes].map((list) => [...list].map((node) => node.textContent).join(''));
    return now && now !== was ? [now.trim()] : [];
  });
  const all = (selector) => [...document.querySelectorAll(selector)];
  const text = (selector) => document.querySelector(selector).textContent;
  const press = (selector) => { const button = document.querySelector(selector); button.focus(); button.click(); };
  return {
    document, window, find, all, text, said, scrolled, nodes, listening,
    take: (...letters) => letters.forEach((letter) => press(`[data-queue="${letter}"]`)),
    attend: (...letters) => letters.forEach((letter) => press(`[data-attend="${letter}"]`)),
    call: (times = 1) => { for (let count = 0; count < times; count += 1) press('[data-role="call"]'); },
    again: () => press('[data-role="again"]'),
    translate: () => { press('[data-role="language-toggle"]'); observer.observe(find('announced'), { childList: true, characterData: true, subtree: true }); },
    show: (persisted) => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted })),
    tab: () => document.dispatchEvent(new window.Event('visibilitychange')),
    minutes: () => all('.tn-waiting tbody tr').map((row) => parseInt(row.lastElementChild.textContent, 10)),
    read: () => ({
      paper: text('.tn-number'), date: find('printed-at').textContent.replaceAll('\u00a0', ' '), monitor: text('.tn-now .is-ticket'), next: text('.tn-next'),
      taken: all('[data-queue].is-taken').map((button) => button.dataset.queue).join(''), attends: all('[data-attend][aria-pressed="true"]').map((button) => button.dataset.attend).join(''),
      announced: find('announced').textContent.trim(), moving: all('.is-new').length
    })
  };
};
const AS_FOUND = {
  paper: 'L38', date: '31 dic 2026 20:43:00', monitor: 'F11', next: 'Sigue F12, esperando hace 9 min', taken: '', attends: 'PF', announced: '', moving: 0
};
const FOUND_MINUTES = [9, 8, 6, 5, 3, 2];
const after = (minutes) => FOUND_MINUTES.map((found) => found + minutes);

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('the room of Turnero as its module loads', () => {
  test('nothing is drawn again: the date is written in its place, the buttons go on and the focus stays (R51)', async () => {
    const visit = await open({ before: ({ document }) => {
      expect(document.querySelectorAll('main button:disabled')).toHaveLength(14);
      document.querySelector('a[href="#totem"]').focus();
    } });
    expect(visit.nodes.filter((node) => !node.isConnected)).toEqual([]);
    expect(visit.all('main, main *')).toHaveLength(visit.nodes.length);
    expect(visit.document.activeElement.getAttribute('href')).toBe('#totem');
    expect(visit.all('main :disabled')).toEqual([]);
    expect([visit.read(), visit.minutes(), visit.said(), visit.scrolled]).toEqual([AS_FOUND, FOUND_MINUTES, [], []]);
  });
});

describe('the minutes of Turnero', () => {
  test('they go up by themselves, each where it stands, with the focus and everything else as they were (R51)', async () => {
    const visit = await open();
    const rows = visit.all('.tn-waiting, .tn-waiting *');
    visit.find('call').focus();
    vi.advanceTimersByTime(MINUTE - 1);
    expect(visit.minutes()).toEqual(FOUND_MINUTES);
    vi.advanceTimersByTime(1);
    expect(visit.minutes()).toEqual(after(1));
    vi.advanceTimersByTime(24 * MINUTE);
    expect(visit.minutes()).toEqual(after(25));
    expect([visit.read(), visit.said()]).toEqual([{ ...AS_FOUND, next: 'Sigue F12, esperando hace 34 min' }, []]);
    expect(visit.all('.tn-waiting, .tn-waiting *')).toEqual(rows);
    expect(visit.document.activeElement).toBe(visit.find('call'));
  });

  test('a minute that ends a hair early is counted at once, not a minute late (R51)', async () => {
    const visit = await open();
    vi.setSystemTime(ARRIVAL.getTime() - 1);
    vi.advanceTimersByTime(MINUTE);
    expect(visit.minutes()).toEqual(FOUND_MINUTES);
    vi.advanceTimersByTime(1);
    expect(visit.minutes()).toEqual(after(1));
  });

  test('they are right as soon as the tab is shown again, and go on from there (R51)', async () => {
    const visit = await open();
    vi.setSystemTime(ARRIVAL.getTime() + 10.5 * MINUTE);
    expect(visit.minutes()).toEqual(FOUND_MINUTES);
    visit.tab();
    expect(visit.minutes()).toEqual(after(10));
    vi.advanceTimersByTime(MINUTE / 2);
    expect(visit.minutes()).toEqual(after(11));
    expect(vi.getTimerCount()).toBe(1);
  });

  test('a clock set back takes none off (R51)', async () => {
    const visit = await open();
    vi.advanceTimersByTime(5 * MINUTE);
    vi.setSystemTime(ARRIVAL.getTime() - 60 * MINUTE);
    visit.tab();
    expect(visit.minutes()).toEqual(after(5));
    visit.take('E');
    expect(visit.minutes()).toEqual([...after(5), 0]);
  });

  test('"just arrived" becomes a minute (R51)', async () => {
    const visit = await open({ language: 'en' });
    visit.take('E');
    visit.attend('P', 'F', 'E');
    expect(visit.read().next).toBe('E03 is next, just arrived');
    vi.advanceTimersByTime(MINUTE);
    expect(visit.read().next).toBe('E03 is next, 1 min waiting');
  });
});

describe('a ticket of Turnero', () => {
  test('its paper bears the second it was taken at, by the visitor\'s clock (R51)', async () => {
    const visit = await open();
    for (const second of [1, 41, 59]) {
      vi.setSystemTime(ARRIVAL.getTime() + second * 1000);
      visit.take('F');
      expect(visit.read().date).toBe(`31 dic 2026 20:45:${String(second).padStart(2, '0')}`);
    }
  });

  test('below the screen, it brings the page down just enough to read it and what is said beside it (R51, R21)', async () => {
    for (const [place, to] of [[{ number: 600, words: 600 }, undefined], [{ number: 600.4, words: 600 }, 1], [{ number: 640.4, words: 590 }, 41], [{ number: 560, words: 612 }, 12]]) {
      const visit = await open(place);
      visit.take('F');
      expect(visit.scrolled).toEqual(to ? [{ top: to, behavior: 'smooth' }] : []);
      expect(visit.document.activeElement.dataset.queue).toBe('F');
      visit.call(4);
      visit.again();
      visit.attend('L');
      expect(visit.scrolled, 'the desk never scrolls').toHaveLength(to ? 1 : 0);
    }
    const still = await open({ number: 700, reduced: true });
    still.take('F');
    expect(still.scrolled).toEqual([{ top: 100, behavior: 'instant' }]);
  });
});

describe('the desk of Turnero', () => {
  test('the call button keeps the focus as it goes off, does nothing and says why (R51, R10)', async () => {
    const visit = await open();
    const button = visit.find('call');
    visit.call(3);
    expect([button.getAttribute('aria-disabled'), button.disabled, visit.document.activeElement === button]).toEqual(['true', false, true]);
    expect(visit.document.getElementById(button.getAttribute('aria-describedby')).textContent).toBe('Nadie espera en estas colas. Sumá otra.');
    visit.said();
    const before = visit.document.querySelector('main').innerHTML;
    button.click();
    expect([visit.document.querySelector('main').innerHTML === before, visit.said()]).toEqual([true, []]);
    visit.attend('L');
    expect([button.getAttribute('aria-disabled'), visit.read().next]).toEqual(['false', 'Sigue L37, esperando hace 8 min']);
  });

  test('each act is announced once, the same words twice too, and choosing queues is not (R51)', async () => {
    const visit = await open();
    visit.again();
    visit.again();
    visit.again();
    expect(visit.said()).toEqual(Array(3).fill('Turno P12, puesto 3.'));
    visit.attend('L');
    vi.advanceTimersByTime(3 * MINUTE);
    expect(visit.said()).toEqual([]);
    visit.take('E');
    expect(visit.said()).toEqual(['Tu turno es E03. Sos el próximo en Encargues.']);
  });
});

describe('the ways back to Turnero', () => {
  test('a change of language keeps the room, its time and the queue touched last, and announces and moves nothing (R51)', async () => {
    const visit = await open();
    visit.take('L', 'F');
    visit.attend('L');
    visit.call();
    vi.advanceTimersByTime(3.5 * MINUTE);
    visit.said();
    visit.translate();
    expect(visit.read()).toEqual({ paper: 'F14', date: '31 Dec 2026 20:45:00', monitor: 'F12', next: 'L37 is next, 11 min waiting', taken: 'F', attends: 'LPF', announced: '', moving: 0 });
    expect(visit.said()).toEqual([]);
    expect(visit.document.activeElement.dataset.role).toBe('language-toggle');
    expect(visit.all('main :disabled')).toEqual([]);
    vi.advanceTimersByTime(MINUTE / 2);
    expect(visit.read().next).toBe('L37 is next, 12 min waiting');
  });

  test('however many changes of language, one timer and one listener of each kind (R51)', async () => {
    const visit = await open();
    for (let count = 0; count < 5; count += 1) visit.translate();
    expect([vi.getTimerCount(), visit.listening.pageshow.size, visit.listening.visibilitychange.size]).toEqual([1, 1, 1]);
    // Nor does a drawing that was left answer the next change.
    const removed = vi.spyOn(visit.document, 'removeEventListener');
    visit.translate();
    expect(removed.mock.calls.filter(([type]) => type === 'visibilitychange')).toHaveLength(1);
  });

  test('back to the page as the browser kept it, everything is as found and the time counts again (R51)', async () => {
    const visit = await open();
    visit.show(false);
    visit.take('F', 'L');
    visit.attend('L', 'P');
    visit.call(2);
    vi.advanceTimersByTime(25.25 * MINUTE);
    visit.said();
    visit.show(true);
    expect([visit.read(), visit.minutes(), visit.said()]).toEqual([{ ...AS_FOUND, date: '31 dic 2026 21:08:15' }, FOUND_MINUTES, []]);
    vi.advanceTimersByTime(MINUTE);
    expect([visit.minutes(), vi.getTimerCount()]).toEqual([after(1), 1]);
    visit.take('F');
    expect(visit.read().paper).toBe('F14');
  });
});

describe('the room of Turnero as it is drawn', () => {
  test('only a ticket of three digits is set smaller (R51)', async () => {
    const visit = await open();
    const paper = () => [visit.read().paper, visit.document.querySelector('.tn-number').classList.contains('is-long')];
    for (let count = 0; count < 86; count += 1) visit.take('F');
    expect(paper()).toEqual(['F99', false]);
    visit.take('F');
    expect(paper()).toEqual(['F100', true]);
  });

  test('the jump to the room comes with the ticket, beside its paper (R51)', async () => {
    const visit = await open();
    const jumps = () => visit.all('.tn-turn a').map((link) => link.getAttribute('href'));
    expect(jumps()).toEqual([]);
    visit.take('F');
    expect(jumps()).toEqual(['#sala']);
  });

  test('the list marks the visitor\'s row and no other, and says how many it does not show only when there are some (R51)', async () => {
    const visit = await open();
    const marks = () => [visit.all('.tn-waiting tr.is-mine th').map((cell) => cell.textContent), visit.all('.tn-waiting mark').map((mark) => mark.textContent)];
    const more = () => visit.all('.tn-more').map((line) => line.textContent);
    expect([marks(), more()]).toEqual([[[], []], []]);
    visit.take('F');
    expect([marks(), more()]).toEqual([[['F14'], ['vos']], []]);
    visit.take('L');
    expect([marks(), more()]).toEqual([[['L39'], ['vos']], ['y 1 más']]);
    // Only the visitor's row says more than the name of its queue.
    expect(visit.all('.tn-waiting tbody td:first-of-type').map((cell) => cell.textContent)).toEqual(['Fotocopias', 'Librería', 'Programas', 'Fotocopias', 'Retiros', 'Librería', 'Librería vos']);
  });

  test('the list stands while one waits, and goes with the last (R51)', async () => {
    const visit = await open();
    visit.attend('L', 'R');
    const list = () => [visit.all('.tn-waiting table').length, visit.all('.tn-waiting tbody tr').length];
    visit.call(5);
    expect(list()).toEqual([1, 1]);
    visit.call();
    expect([list(), visit.all('.tn-waiting p').map((line) => line.textContent)]).toEqual([[0, 0], ['No queda nadie esperando.']]);
  });

  test('the way of the number adds one to the one before it (R51)', async () => {
    const visit = await open();
    const sum = () => visit.text('.tn-path .is-base span');
    expect(sum()).toBe('37 + 1');
    visit.take('F');
    expect(sum()).toBe('13 + 1');
  });

  test('a queue of the kiosk has its name written over the photo in English, and not in Spanish (R51)', async () => {
    for (const [language, subtitles] of [['es', []], ['en', ['Bookshop', 'Programmes', 'Copies', 'Book orders', 'Pregnancy, disability and teaching staff', 'Order pick-up']]]) {
      const visit = await open({ language });
      expect(visit.all('[data-queue] span').map((name) => name.textContent)).toEqual(subtitles);
    }
  });
});
