import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { enableFlow } from '../../src/ui/flow.mjs';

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
