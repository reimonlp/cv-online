// The menu of Pyzza!'s page: the visitor moves the price of an ingredient, and the preparations, the Margarita and the
// eleven prices are worked out again (core/costing). Nothing is stored, and nothing leaves the browser.
import { PRICES, costToMake, costing } from '../core/costing.mjs';
import { pesos } from '../core/panels.mjs';
import { onPageShow, priceShown, whole } from './project.mjs';

export function enablePrices(document, { supplies, says, menu, costs }, language) {
  const board = document.querySelector('[data-role="prices"]');
  if (!board) return;
  const find = (role) => board.querySelector(`[data-role="${role}"]`);
  const slider = find('price');
  let prices = { ...PRICES };
  const picked = () => supplies.find(({ id }) => id === board.querySelector('[name="supply"]:checked').value);
  const as2021 = () => supplies.every(({ id }) => prices[id] === PRICES[id]);
  // A figure that moved from 2021's stands out in the accent.
  const mark = (node, moved) => node.classList.toggle('moved', moved);

  const summary = () => {
    if (as2021()) return says.start[language];
    const moved = menu.filter(({ id, price }) => costing(id, prices).price !== price).length;
    return (moved === 0 ? says.same : moved === 1 ? says.one : moved === menu.length ? says.all : says.many)[language].replace('{n}', moved);
  };
  // The price of the ingredient picked, large, and its slider.
  const showDial = () => {
    const supply = picked();
    const { price, pack, read, at } = priceShown(supply, prices[supply.id], language);
    find('price-now').textContent = price;
    find('price-pack').textContent = pack;
    slider.setAttribute('aria-label', supply.name[language]);
    slider.setAttribute('aria-valuetext', read);
    slider.style.setProperty('--at', at);
  };
  const showSupplies = () => {
    for (const { id } of supplies) {
      const shown = board.querySelector(`[data-supply="${id}"]`);
      shown.textContent = whole(prices[id]);
      mark(shown, prices[id] !== PRICES[id]);
    }
  };
  const showCosts = () => {
    for (const { id } of costs) {
      const shown = board.querySelector(`[data-cost="${id}"]`);
      const cost = costToMake(id, prices);
      shown.textContent = pesos(cost)[language];
      mark(shown, cost !== costToMake(id));
    }
  };
  const showMenu = () => {
    for (const { id, price } of menu) {
      const now = costing(id, prices).price;
      const dish = board.querySelector(`[data-dish="${id}"]`);
      dish.querySelector('b').textContent = whole(now);
      mark(dish, now !== price);
    }
  };
  const show = () => {
    showDial();
    showSupplies();
    showCosts();
    showMenu();
    find('summary').textContent = summary();
    find('reset').hidden = as2021();
  };
  const pick = () => {
    const { id, lowest, highest } = picked();
    slider.min = lowest;
    slider.max = highest;
    slider.value = prices[id];
    show();
  };
  // A live region is written only when it says something new: with the keys each press ends a move.
  const announced = find('announced');
  const say = () => { if (announced.textContent !== summary()) announced.textContent = summary(); };
  const reset = () => { prices = { ...PRICES }; pick(); };

  slider.addEventListener('input', () => { prices[picked().id] = Number(slider.value); show(); });
  slider.addEventListener('change', say);
  for (const option of board.querySelectorAll('[name="supply"]')) option.addEventListener('change', pick);
  find('reset').addEventListener('click', () => { reset(); say(); slider.focus(); });
  for (const control of board.querySelectorAll('[disabled]')) control.disabled = false;
  pick();
  // Nothing of the menu outlives the visit (R55): Back brings the whole page as it was left.
  onPageShow(document, ({ persisted }) => {
    if (!persisted) return;
    board.querySelector('[name="supply"]').checked = true;
    announced.textContent = '';
    reset();
  });
}

// Pointing at a line of the bill pulls its portion out of the pizza, and the other way round.
export function enableBill(document) {
  const bill = document.querySelector('[data-role="bill"]');
  if (!bill) return;
  const point = (id) => {
    for (const node of bill.querySelectorAll('[data-portion]')) node.classList.toggle('pointed', node.dataset.portion === id);
  };
  bill.addEventListener('pointerover', (event) => point(event.target.closest?.('[data-portion]')?.dataset.portion));
  bill.addEventListener('pointerleave', () => point());
}
