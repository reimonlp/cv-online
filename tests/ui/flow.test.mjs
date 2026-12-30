import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { PANEL_OF, enableFlow, loaderScript } from '../../src/ui/flow.mjs';

// jsdom lays nothing out: each panel is given as tall as the window, `at` pixels below its top. The middle is at 384.
const place = (window, places) => {
  for (const [id, at] of Object.entries(places)) {
    window.document.getElementById(id).getBoundingClientRect = () => ({ top: at, bottom: at + window.innerHeight });
  }
};

// The portfolio with two panels, the one in view named, and a transition whose end the test decides.
const portfolio = (from, inView = 'pyzza') => {
  const { window } = new JSDOM('<section id="reibot"></section><section id="pyzza"></section>', { url: 'https://reimon.dev/#reibot' });
  place(window, inView === 'pyzza' ? { reibot: -768, pyzza: 0 } : { reibot: 0, pyzza: 768 });
  Object.defineProperty(window, 'navigation', { value: { activation: { from: from && { url: from } } } });
  enableFlow(window);
  let end;
  const transition = { ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished: new Promise((done) => { end = done; }) };
  const event = (type, fields) => Object.assign(new window.Event(type), fields);
  return { window, transition, end, event, flowing: () => [...window.document.querySelectorAll('.flowing')].map((node) => node.id) };
};

// R59: leaving for a page, its panel carries the shared names.
test('the panel of the page the portfolio leaves for carries the shared names', () => {
  const { window, transition, event, flowing } = portfolio();
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/pyzza/' } } }));
  assert.deepEqual(flowing(), ['pyzza']);
});

// R59 (D4, D7): back from the back/forward cache the portfolio names the panel it returns to, and only for the transition.
test('back from the back/forward cache, the panel of the page left behind carries the names until the transition ends', async () => {
  const { window, transition, end, event, flowing } = portfolio('https://reimon.dev/reibot/');
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/pyzza/' } } }));
  assert.deepEqual(flowing(), ['pyzza']);
  place(window, { reibot: 0, pyzza: 768 });
  window.dispatchEvent(event('pagereveal', { viewTransition: transition }));
  assert.deepEqual(flowing(), ['reibot'], 'the names it left with are dropped; the panel it returns to takes them');
  end();
  await new Promise((done) => setTimeout(done, 0));
  assert.deepEqual(flowing(), []);
});

// R59: out of view (left from the hero by its seal, or arrived at another panel) the panel's pieces would fly in from outside the screen.
test('a panel out of view carries no name, leaving or coming back', () => {
  const { window, transition, event, flowing } = portfolio('https://reimon.dev/pyzza/', 'reibot');
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/pyzza/' } } }));
  assert.deepEqual(flowing(), [], 'leaving');
  window.dispatchEvent(event('pagereveal', { viewTransition: transition }));
  assert.deepEqual(flowing(), [], 'coming back');
});

// §5: the panel in view is the one crossing the middle of the screen, however little of it does; exactly one panel does.
test('between two panels, the one that crosses the middle of the screen carries the names', () => {
  for (const [reibot, expected] of [[-383, []], [-384, ['pyzza']], [-385, ['pyzza']]]) {
    const { window, transition, event, flowing } = portfolio();
    place(window, { reibot, pyzza: reibot + 768 });
    window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/pyzza/' } } }));
    assert.deepEqual(flowing(), expected, `pyzza ${reibot + 768}px down`);
  }
});

// R59 (D8): with no transition, nothing carries a name.
test('a reveal with no transition leaves no panel named', () => {
  const { window, transition, event, flowing } = portfolio('https://reimon.dev/reibot/', 'reibot');
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/reibot/' } } }));
  assert.deepEqual(flowing(), ['reibot']);
  window.dispatchEvent(event('pagereveal', { viewTransition: null }));
  assert.deepEqual(flowing(), []);
});

// The inline loader of a built page, in a browser that knows `pagereveal`: how often it has asked for the module, and the page's next frame.
const loader = () => {
  const { window } = new JSDOM('<div id="app"></div>', { runScripts: 'outside-only' });
  const frames = [];
  Object.assign(window, { onpagereveal: null, asked: 0, requestAnimationFrame: (callback) => frames.push(callback) });
  window.eval(loaderScript('./src/main.mjs').replace('import(', '(() => { window.asked++; })('));
  const reveal = (viewTransition) => window.dispatchEvent(Object.assign(new window.Event('pagereveal'), { viewTransition }));
  const travelling = (on) => { window.document.documentElement.matches = (selector) => on && selector === ':active-view-transition'; };
  return { reveal, travelling, frame: () => { for (const callback of frames.splice(0)) callback(); }, asked: () => window.asked };
};
const later = () => new Promise((done) => setTimeout(done, 0));

// R59: a page brought back from the back/forward cache reveals itself again, with a transition of its own that the browser may
// cut too (the window changes size, another navigation). A promise nobody catches would fail this test as unhandled.
test('a transition the browser cuts is no error, on the first reveal nor on the ones after the back/forward cache, and the module is asked for once', async () => {
  const cut = () => ({ ready: Promise.reject(new Error('cut')), updateCallbackDone: Promise.reject(new Error('cut')), finished: Promise.reject(new Error('cut')) });
  const { reveal, asked } = loader();
  for (const time of ['first', 'second', 'third']) {
    reveal(cut());
    await later();
    assert.equal(asked(), 1, `${time} reveal`);
  }
});

// The built portfolio before its module is there, revealed by a transition from the pyzza page that ends when `finished` does.
const builtPortfolio = (ids, hash, loaded) => {
  const html = ids.map((id) => `<section id="${id}"></section>`).join('');
  const { window } = new JSDOM(html, { url: `https://reimon.dev/es/${hash}`, runScripts: 'outside-only' });
  Object.assign(window, { onpagereveal: null, asked: 0, requestAnimationFrame: () => {} });
  Object.defineProperty(window, 'navigation', { value: { activation: { from: { url: 'https://reimon.dev/es/pyzza/' } } } });
  window.eval(loaderScript('./src/main.mjs', { pyzza: 'pyzza' }).replace('import(', loaded));
  const reveal = (finished) => {
    const viewTransition = { ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished };
    window.dispatchEvent(Object.assign(new window.Event('pagereveal'), { viewTransition }));
  };
  const flowing = () => [...window.document.querySelectorAll('.flowing')].map((node) => node.id);
  return { window, reveal, flowing };
};

// R59: the built portfolio follows the same rule as enableFlow.
test('the loader of the built portfolio names the panel it comes back to only when it is in view, until the transition ends', async () => {
  for (const [at, expected] of [[0, ['pyzza']], [384, ['pyzza']], [385, []], [-384, []], [-383, ['pyzza']], [768, []]]) {
    const { window, reveal, flowing } = builtPortfolio(['pyzza'], '#pyzza', '(() => { window.asked++; })(');
    place(window, { pyzza: at });
    let end;
    reveal(new Promise((done) => { end = done; }));
    assert.deepEqual(flowing(), expected, `${at}px down`);
    end();
    await later();
    assert.deepEqual([flowing(), window.asked], [[], 1], `${at}px down, once it is over`);
  }
});

// R59: the panel in view is decided where the visitor arrives, even if the browser has not taken them there yet.
test('a portfolio revealed before the browser scrolled to the panel of its address goes there first, and the panel carries the names', () => {
  for (const [hash, scrolled, expected] of [['#pyzza', ['pyzza'], ['pyzza']], ['#reibot', ['reibot'], []], ['', [], []], ['#no-panel', [], []], ['#%', [], []]]) {
    const { window, reveal, flowing } = builtPortfolio(['hero', 'reibot', 'pyzza'], hash, '(() => {})(');
    const panels = ['hero', 'reibot', 'pyzza'];
    const show = (id) => place(window, Object.fromEntries(panels.map((panel, at) => [panel, (at - panels.indexOf(id)) * 768])));
    show('hero');
    const went = [];
    window.Element.prototype.scrollIntoView = function scrollIntoView() { went.push(this.id); show(this.id); };
    reveal(new Promise(() => {}));
    assert.deepEqual([went, flowing()], [scrolled, expected], hash || 'no hash');
  }
});

// §5, R59: the property that holds on both sides. Panels of any height stacked down the page, in a window of any height,
// with any point of the page at the middle of the screen (their edges included): leaving, coming back from the
// back/forward cache and arriving at the built page, the panel to be named carries the names exactly when it holds that point.
test('property: enableFlow and the inline loader name a panel exactly when it is the one crossing the middle of the screen', () => {
  let seed = 17;
  const below = (limit) => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor((seed / 4294967296) * limit); };
  const ids = ['reibot', 'cinema', 'pyzza'];
  const open = () => {
    const { window } = new JSDOM(ids.map((id) => `<section id="${id}"></section>`).join(''), { url: 'https://reimon.dev/es/', runScripts: 'outside-only' });
    const from = { url: '' };
    Object.defineProperty(window, 'navigation', { value: { activation: { from } } });
    const flowing = () => [...window.document.querySelectorAll('.flowing')].map((node) => node.id);
    const send = (type, fields) => window.dispatchEvent(Object.assign(new window.Event(type), fields));
    return { window, from, flowing, send };
  };
  const live = open();
  enableFlow(live.window);
  const built = open();
  Object.assign(built.window, { onpagereveal: null, requestAnimationFrame: () => {} });
  const script = loaderScript('./src/main.mjs', PANEL_OF).replace('import(', '(() => {})(');
  const viewTransition = { ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished: new Promise(() => {}) };

  for (let round = 0; round < 300; round += 1) {
    const screen = 200 + below(1900);
    const heights = ids.map(() => 1 + below(1500));
    const tops = heights.map((_, at) => heights.slice(0, at).reduce((sum, height) => sum + height, 0));
    const total = tops.at(-1) + heights.at(-1);
    const middle = round % 3 === 0 ? tops[below(ids.length)] : below(total);
    const holds = ids[tops.findLastIndex((top) => top <= middle)];
    const target = ids[below(ids.length)];
    const expected = target === holds ? [target] : [];
    const url = `https://reimon.dev/es/${target}/`;
    for (const { window, from } of [live, built]) {
      from.url = url;
      Object.defineProperty(window, 'innerHeight', { value: screen, configurable: true });
      for (const [at, id] of ids.entries()) {
        const top = tops[at] - middle + screen / 2;
        const node = window.document.getElementById(id);
        node.classList.remove('flowing');
        node.getBoundingClientRect = () => ({ top, bottom: top + heights[at] });
      }
    }
    const at = `round ${round}: ${target} of ${heights}, ${middle} at the middle of ${screen}`;
    live.send('pageswap', { viewTransition, activation: { entry: { url } } });
    assert.deepEqual(live.flowing(), expected, `leaving, ${at}`);
    live.send('pagereveal', { viewTransition });
    assert.deepEqual(live.flowing(), expected, `back from the cache, ${at}`);
    built.window.eval(script);
    built.send('pagereveal', { viewTransition });
    assert.deepEqual(built.flowing(), expected, `the built page, ${at}`);
  }
});

// R59: the reveal comes before the callbacks of the frame it opens, and the module is asked for once.
test('the module loads at the reveal, or once its transition is over, and only once', async () => {
  const plain = loader();
  assert.equal(plain.asked(), 0);
  plain.reveal(null);
  plain.frame();
  assert.equal(plain.asked(), 1);

  const travelling = loader();
  let end;
  travelling.reveal({ ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished: new Promise((done) => { end = done; }) });
  travelling.frame();
  await later();
  assert.equal(travelling.asked(), 0, 'not while it travels');
  end();
  await later();
  assert.equal(travelling.asked(), 1);
});

// A browser that does not wait for the loader can reveal the page before the loader is there to listen.
test('a page revealed before its loader ran still loads its module', () => {
  const missed = loader();
  missed.frame();
  assert.equal(missed.asked(), 1);
  missed.reveal(null);
  assert.equal(missed.asked(), 1, 'nor again when the browser brings the page back');
});

test('a missed reveal with a transition running still waits for its end', () => {
  const missed = loader();
  missed.travelling(true);
  missed.frame();
  missed.frame();
  assert.equal(missed.asked(), 0, 'not while it travels');
  missed.travelling(false);
  missed.frame();
  missed.frame();
  assert.equal(missed.asked(), 1);
});
