// The timetable of Curso Inicial's page brought to life by the page's own entry point: what the field takes and when it is
// judged, what is announced, where the focus and the page go, and what every way back leaves (R53). The rules of the timetable
// are core/timetable's.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { projectPage } from '../../src/core/pages.mjs';

const { ask } = projectPage('curso-inicial');
const REGIONS = '[aria-live], [role="status"]';

const open = async ({ width = 1440 } = {}) => {
  const { window } = new JSDOM(readFileSync('curso-inicial/index.html', 'utf8'), { url: 'https://reimon.dev/es/curso-inicial/', pretendToBeVisual: true });
  const { document } = window;

  // The listeners of `pageshow` that are set and not let go.
  const listening = new Set();
  const [add, remove] = [window.addEventListener.bind(window), window.removeEventListener.bind(window)];
  window.addEventListener = (type, listener, options) => { if (type === 'pageshow') listening.add(listener); add(type, listener, options); };
  window.removeEventListener = (type, listener, options) => { if (type === 'pageshow') listening.delete(listener); remove(type, listener, options); };

  // Where the page takes the visitor: the title of the month stands 482px down, under a top bar 60px tall.
  const scrolled = [];
  window.scrollBy = (to) => scrolled.push(to);
  window.Element.prototype.getBoundingClientRect = function place() { return this.matches('.topbar') ? { top: 0, bottom: 60 } : this.id === 'mes-title' ? { top: 482, bottom: 522 } : { top: 0, bottom: 0 }; };

  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('matchMedia', (query) => ({ matches: width >= Number(/^\(min-width: (\d+)px\)$/.exec(query)[1]) }));
  // The module keeps the group in view: each visit starts with a fresh one.
  vi.resetModules();
  const observer = new window.MutationObserver(() => {});
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  await import('../../src/pages/curso-inicial.mjs');
  const said = () => observer.takeRecords().map(({ target }) => (target.nodeType === 1 ? target : target.parentElement).closest(REGIONS)?.textContent).filter((text) => text !== undefined);

  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const field = () => document.querySelector('#comision');
  const fire = (type, node = field()) => node.dispatchEvent(new window.Event(type, { bubbles: true, cancelable: true }));
  // Puts a text where the caret or the selection is, as the browser does.
  const put = (text) => {
    const [start, end] = [field().selectionStart, field().selectionEnd];
    field().value = field().value.slice(0, start) + text + field().value.slice(end);
    field().setSelectionRange(start + text.length, start + text.length);
    fire('input');
  };
  const enterField = () => { if (document.activeElement !== field()) field().focus(); };
  const type = (text) => { enterField(); field().select(); for (const letter of text) put(letter); };
  const paste = (text) => { enterField(); field().select(); put(text); };
  const clear = () => { enterField(); field().value = ''; fire('input'); };
  const enter = () => fire('submit', find('ask'));
  const leave = () => field().blur();
  const show = (persisted) => window.dispatchEvent(new window.PageTransitionEvent('pageshow', { persisted }));
  const text = (selector) => document.querySelector(selector).textContent;
  const read = () => ({
    field: field().value,
    invalid: field().getAttribute('aria-invalid') === 'true',
    line: find('hint').textContent,
    button: find('swap').textContent,
    title: text('#mes-title'),
    room: [...document.querySelectorAll('.ci-month .room')].length,
    classroom: text('.ci-caption'),
    lead: text('.ci-paper .ci-lead'),
    address: text('.ci-code code'),
    announced: find('announced').textContent
  });
  return { document, window, find, field, type, put, paste, clear, enter, leave, show, read, said, scrolled, listening, press: (role) => find(role).click(), focused: () => document.activeElement === field(), moved: () => document.querySelectorAll('.moved').length };
};

const ADDRESS = { M7A: '/c/0001', M7B: '/c/0101', M8A: '/c/0001', M12A: '/c/0010', M20B: '/c/0111', T18B: '/c/1111' };
// The classes in the classroom: MAT0 and EPA on their five weeks, four if they fall on the missing Monday, and COC on two.
const ROOM = { M7A: 10, M7B: 12, M8A: 10, M12A: 12, M20B: 12, T18B: 12 };
const inView = (group, { language = 'es', field = group, wrong, announced = '' } = {}) => {
  const other = group.at(-1) === 'A' ? 'B' : 'A';
  return {
    field,
    invalid: Boolean(wrong),
    line: wrong ?? ask.hint[language],
    button: { es: `Ver la división ${other}`, en: `See division ${other}` }[language],
    title: { es: `El mes de ${group}`, en: `${group}'s month` }[language],
    room: ROOM[group],
    classroom: { es: `Las prácticas de ${group}: quién iba al aula cada día`, en: `${group}'s practice classes: who went to the classroom each day` }[language],
    lead: expect.stringContaining({ es: `lo que le toca a ${group};`, en: `What belongs to ${group} is` }[language]),
    address: ADDRESS[group],
    announced
  };
};
const missing = (group) => `${group} no existe. Probá con M o T, un número del 1 al 20 y A o B.`;

afterEach(() => vi.unstubAllGlobals());

describe('the field of Curso Inicial as it arrives and as a name is typed', () => {
  test('its module answers the controls and changes nothing the page was drawn with (R53)', async () => {
    const markup = new JSDOM(readFileSync('curso-inicial/index.html', 'utf8'));
    expect(markup.window.document.querySelector('#comision'), 'the source page holds no field: the build draws it').toBeNull();
    const visit = await open();
    expect(visit.read()).toEqual(inView('M7A'));
    expect(visit.document.querySelectorAll('main :disabled')).toHaveLength(0);
    expect([visit.said(), visit.moved()]).toEqual([[], 0]);
  });

  test('a name shows its month with its last letter, and the field writes it in full once the visitor is done (R53)', async () => {
    const visit = await open();
    visit.type('m07');
    expect(visit.read()).toEqual(inView('M7A', { field: 'm07' }));
    visit.put('b');
    expect(visit.read()).toEqual(inView('M7B', { field: 'm07b', announced: 'El mes de M7B' }));
    visit.leave();
    expect(visit.read()).toEqual(inView('M7B', { announced: 'El mes de M7B' }));
  });

  test('the spaces around a name do not count, and nothing past its four characters stays (R53)', async () => {
    const visit = await open();
    visit.paste('   M20B  ');
    expect(visit.read()).toMatchObject({ field: '   M20B  ', title: 'El mes de M20B' });
    visit.paste(' M12AB ');
    expect(visit.read()).toMatchObject({ field: 'M12A', title: 'El mes de M12A' });
    visit.type('M7ABC');
    expect(visit.read()).toMatchObject({ field: 'M7AB', title: 'El mes de M7A' });
    visit.type('M12AB');
    expect(visit.read()).toMatchObject({ field: 'M12A', title: 'El mes de M12A' });
    // Written in the middle of a full name, what is over is what was just written, and the caret stays there.
    visit.field().setSelectionRange(1, 1);
    visit.put('9');
    expect([visit.field().value, visit.field().selectionStart]).toEqual(['M12A', 1]);
    // A text the browser puts before the caret, as when it is dropped, is cut too.
    visit.field().value = 'M12A y T18B';
    visit.field().setSelectionRange(0, 0);
    visit.put('');
    expect(visit.field().value).toBe('M12A');
  });

  test('what does not exist is said once the visitor is done, also when the field cut it (R53)', async () => {
    const visit = await open();
    visit.type('m9xzq');
    expect(visit.read()).toEqual(inView('M7A', { field: 'm9xz' }));
    visit.leave();
    expect(visit.read()).toEqual(inView('M7A', { field: 'm9xz', wrong: missing('M9XZ'), announced: missing('M9XZ') }));
  });

  test('a message stays while something else is typed, as text, until a name that exists, an empty field or the button (R53)', async () => {
    const visit = await open();
    const wrong = missing('<B>');
    for (const [mend, group] of [[() => visit.type('T18B'), 'T18B'], [() => { visit.clear(); visit.enter(); }, 'T18B'], [() => visit.press('swap'), 'T18A']]) {
      visit.paste('<b>');
      visit.enter();
      expect([visit.read().line, visit.document.querySelectorAll('.ci-ask b')]).toEqual([wrong, expect.objectContaining({ length: 0 })]);
      visit.type('M9');
      expect(visit.read()).toMatchObject({ line: wrong, invalid: true });
      mend();
      expect(visit.read()).toMatchObject({ line: ask.hint.es, invalid: false, title: `El mes de ${group}`, field: group });
    }
  });

  test('the field selects what it holds when it takes the focus (R53)', async () => {
    const visit = await open();
    visit.field().focus();
    expect([visit.field().selectionStart, visit.field().selectionEnd]).toEqual([0, 3]);
  });
});

describe('what the page of Curso Inicial announces', () => {
  test('a new month once, also with Enter after it, and nothing for the one in view (R53)', async () => {
    const visit = await open();
    visit.type('M7A');
    visit.enter();
    visit.leave();
    expect(visit.said()).toEqual([]);
    visit.type('T18B');
    visit.enter();
    visit.leave();
    expect(visit.said()).toEqual(['El mes de T18B']);
  });

  test('a name that does not exist once, and the month in view when the visitor goes back to it (R53)', async () => {
    const visit = await open();
    for (const back of [() => visit.type('M7A'), () => { visit.clear(); visit.enter(); }, () => { visit.paste('  '); visit.leave(); }]) {
      visit.type('M9X');
      visit.enter();
      visit.leave();
      expect(visit.said()).toEqual([missing('M9X')]);
      back();
      expect(visit.said()).toEqual(['El mes de M7A']);
    }
  });
});

describe('where Enter takes the visitor of Curso Inicial', () => {
  test('on a phone, out of the field and to the month, but not with a name that does not exist (R53)', async () => {
    for (const width of [390, 959]) {
      const visit = await open({ width });
      for (const write of [() => visit.type('T18B'), () => visit.clear(), () => visit.paste('   ')]) {
        write();
        expect([visit.focused(), visit.scrolled]).toEqual([true, []]);
        visit.enter();
        expect([visit.focused(), visit.scrolled.splice(0)]).toEqual([false, [{ top: 422 }]]);
      }
      visit.type('M9X');
      visit.enter();
      expect([visit.focused(), visit.scrolled]).toEqual([true, []]);
      visit.leave();
      visit.press('swap');
      expect(visit.scrolled).toEqual([]);
    }
  });

  test('with the month beside, nowhere (R53)', async () => {
    const visit = await open({ width: 960 });
    for (const text of ['T18B', 'M9X']) {
      visit.type(text);
      visit.enter();
      expect([visit.focused(), visit.scrolled]).toEqual([true, []]);
    }
  });
});

describe('every way back to the page of Curso Inicial', () => {
  test('Back brings it as on arrival, with nothing moving nor left to announce, and it answers (R53)', async () => {
    const visit = await open();
    for (const leave of [() => {}, () => { visit.type('M9X'); visit.enter(); }]) {
      visit.type('T18B');
      leave();
      visit.said();
      visit.show(true);
      expect(visit.read()).toEqual(inView('M7A'));
      expect([visit.said().filter(Boolean), visit.moved()]).toEqual([[], 0]);
      visit.type('M20B');
      expect(visit.said()).toEqual(['El mes de M20B']);
      visit.show(true);
    }
  });

  test('the page shown for the first time leaves what the visitor has typed (R53)', async () => {
    const visit = await open();
    visit.type('T18B');
    visit.show(false);
    expect(visit.read()).toEqual(inView('T18B', { announced: 'El mes de T18B' }));
  });

  test('a change of language keeps the group, forgets what was wrong, and leaves one listener of the page being shown (R53)', async () => {
    const visit = await open();
    expect(visit.listening.size).toBe(1);
    visit.type('T18B');
    for (const language of ['en', 'es', 'en']) {
      visit.type('M9X');
      visit.enter();
      visit.said();
      visit.press('language-toggle');
      expect([visit.document.documentElement.lang, visit.listening.size, visit.said().filter(Boolean), visit.moved()]).toEqual([language, 1, [], 0]);
      expect(visit.read()).toEqual(inView('T18B', { language }));
    }
    visit.show(true);
    expect(visit.read()).toEqual(inView('M7A', { language: 'en' }));
  });
});

describe('the days of the month of Curso Inicial that arrive', () => {
  test('only those that change, one after the other: none with a name of the same five (R53)', async () => {
    const visit = await open();
    const arriving = () => [...visit.document.querySelectorAll('.moved')].map((cell) => [cell.querySelector('.ci-date').textContent, Number(cell.style.getPropertyValue('--turn'))]);
    visit.type('M8A');
    expect(arriving()).toEqual([]);
    visit.press('swap');
    const days = arriving();
    expect(days.map(([day]) => day)).toEqual(['2', '3', '7', '9', '10', '14', '16', '17', '21', '23', '24', '28', '3 mar']);
    expect(days.every(([, turn], at) => !at || turn > days[at - 1][1])).toBe(true);
  });
});
