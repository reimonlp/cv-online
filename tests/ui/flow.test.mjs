import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { enableFlow, loaderScript } from '../../src/ui/flow.mjs';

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

// R59: the built portfolio, before its module is there, follows the same rule as enableFlow.
test('the loader of the built portfolio names the panel it comes back to only when it is in view, until the transition ends', async () => {
  for (const [at, expected] of [[0, ['pyzza']], [384, ['pyzza']], [385, []], [-384, []], [-383, ['pyzza']], [768, []]]) {
    const { window } = new JSDOM('<section id="pyzza"></section>', { url: 'https://reimon.dev/es/#pyzza', runScripts: 'outside-only' });
    Object.assign(window, { onpagereveal: null, asked: 0, requestAnimationFrame: () => {} });
    Object.defineProperty(window, 'navigation', { value: { activation: { from: { url: 'https://reimon.dev/es/pyzza/' } } } });
    place(window, { pyzza: at });
    window.eval(loaderScript('./src/main.mjs', { pyzza: 'pyzza' }).replace('import(', '(() => { window.asked++; })('));
    let end;
    const viewTransition = { ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished: new Promise((done) => { end = done; }) };
    window.dispatchEvent(Object.assign(new window.Event('pagereveal'), { viewTransition }));
    const flowing = () => [...window.document.querySelectorAll('.flowing')].map((node) => node.id);
    assert.deepEqual(flowing(), expected, `${at}px down`);
    end();
    await later();
    assert.deepEqual([flowing(), window.asked], [[], 1], `${at}px down, once it is over`);
  }
});

// R59: the panel in view is decided where the visitor arrives, even if the browser has not taken them there yet.
test('a portfolio revealed before the browser scrolled to the panel of its address goes there first, and the panel carries the names', () => {
  for (const [hash, scrolled, expected] of [['#pyzza', ['pyzza'], ['pyzza']], ['#reibot', ['reibot'], []], ['', [], []], ['#no-panel', [], []], ['#%', [], []]]) {
    const { window } = new JSDOM('<section id="hero"></section><section id="reibot"></section><section id="pyzza"></section>', { url: `https://reimon.dev/es/${hash}`, runScripts: 'outside-only' });
    Object.assign(window, { onpagereveal: null, requestAnimationFrame: () => {} });
    Object.defineProperty(window, 'navigation', { value: { activation: { from: { url: 'https://reimon.dev/es/pyzza/' } } } });
    const panels = ['hero', 'reibot', 'pyzza'];
    const show = (id) => place(window, Object.fromEntries(panels.map((panel, at) => [panel, (at - panels.indexOf(id)) * 768])));
    show('hero');
    const went = [];
    window.Element.prototype.scrollIntoView = function scrollIntoView() { went.push(this.id); show(this.id); };
    window.eval(loaderScript('./src/main.mjs', { pyzza: 'pyzza' }).replace('import(', '(() => {})('));
    const viewTransition = { ready: Promise.resolve(), updateCallbackDone: Promise.resolve(), finished: new Promise(() => {}) };
    window.dispatchEvent(Object.assign(new window.Event('pagereveal'), { viewTransition }));
    assert.deepEqual([went, [...window.document.querySelectorAll('.flowing')].map((node) => node.id)], [scrolled, expected], hash || 'no hash');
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
