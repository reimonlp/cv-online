import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { enableFlow, loaderScript } from '../../src/ui/flow.mjs';

// The portfolio with two panels, and a transition whose end the test decides.
const portfolio = (from) => {
  const { window } = new JSDOM('<section id="reibot"></section><section id="pizzas"></section>', { url: 'https://reimon.dev/#reibot' });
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
  assert.deepEqual(flowing(), ['pizzas']);
});

// R59 (D4, D7): back from the back/forward cache the portfolio names the panel it returns to, and only for the transition.
test('back from the back/forward cache, the panel of the page left behind carries the names until the transition ends', async () => {
  const { window, transition, end, event, flowing } = portfolio('https://reimon.dev/reibot/');
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/pyzza/' } } }));
  window.dispatchEvent(event('pagereveal', { viewTransition: transition }));
  assert.deepEqual(flowing(), ['reibot'], 'the names it left with are dropped; the panel it returns to takes them');
  end();
  await new Promise((done) => setTimeout(done, 0));
  assert.deepEqual(flowing(), []);
});

// R59 (D8): with no transition, nothing carries a name.
test('a reveal with no transition leaves no panel named', () => {
  const { window, transition, event, flowing } = portfolio('https://reimon.dev/reibot/');
  window.dispatchEvent(event('pageswap', { viewTransition: transition, activation: { entry: { url: 'https://reimon.dev/reibot/' } } }));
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
