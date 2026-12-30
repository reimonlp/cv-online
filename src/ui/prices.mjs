// The menu of Pyzza!'s page: the visitor moves the price of an ingredient, and the preparations, the Margarita and the
// eleven prices are worked out again (core/costing). Nothing is stored, and nothing leaves the browser.
import { INGREDIENTS, PRICES, costing, preparationCost } from '../core/costing.mjs';
import { pesos } from '../core/panels.mjs';
import { onPageShow } from './project.mjs';

const costOf = (id, prices) => (id === 'margarita' ? costing(id, prices).cost : preparationCost(id, prices));

export function enablePrices(document, { supplies, says, menu, costs }, language) {
  const board = document.querySelector('[data-role="prices"]');
  if (!board) return;
  const find = (role) => board.querySelector(`[data-role="${role}"]`);
  const slider = find('price');
  let prices = { ...PRICES };
  const picked = () => supplies.find(({ id }) => id === board.querySelector('[name="supply"]:checked').value);
  const amount = (value, decimals) => pesos(value, decimals)[language];

  const summary = () => {
    if (supplies.every(({ id }) => prices[id] === PRICES[id])) return says.start[language];
    const moved = menu.filter(({ id, price }) => costing(id, prices).price !== price).length;
    return (moved === 0 ? says.same : moved === 1 ? says.one : moved === menu.length ? says.all : says.many)[language].replace('{n}', moved);
  };
  const show = () => {
    const supply = picked();
    find('price-now').textContent = amount(prices[supply.id], 0);
    find('price-pack').textContent = `${supply.name[language]}, ${supply.pack[language]}`;
    slider.setAttribute('aria-label', supply.name[language]);
    slider.setAttribute('aria-valuetext', `${amount(prices[supply.id], 0)} ${supply.pack[language]}`);
    slider.style.setProperty('--at', `${(slider.value - slider.min) / (slider.max - slider.min) * 100}%`);
    for (const { id } of supplies) {
      const shown = board.querySelector(`[data-supply="${id}"]`);
      shown.textContent = amount(prices[id], 0);
      shown.classList.toggle('moved', prices[id] !== PRICES[id]);
    }
    for (const { id } of costs) {
      const shown = board.querySelector(`[data-cost="${id}"]`);
      shown.textContent = amount(costOf(id, prices));
      shown.classList.toggle('moved', costOf(id, prices) !== costOf(id, PRICES));
    }
    for (const { id, price } of menu) {
      const now = costing(id, prices).price;
      const dish = board.querySelector(`[data-dish="${id}"]`);
      dish.classList.toggle('moved', now !== price);
      dish.querySelector('b').textContent = amount(now, 0);
    }
    find('summary').textContent = summary();
    find('reset').hidden = supplies.every(({ id }) => prices[id] === PRICES[id]);
  };
  // The slider goes from half the 2021 price to three times it.
  const pick = () => {
    const { id } = picked();
    slider.min = Math.round(INGREDIENTS[id].price / 2);
    slider.max = INGREDIENTS[id].price * 3;
    slider.value = prices[id];
    show();
  };
  const say = () => { find('announced').textContent = summary(); };
  const reset = () => { prices = { ...PRICES }; pick(); };

  slider.addEventListener('input', () => { prices[picked().id] = Number(slider.value); show(); });
  slider.addEventListener('change', say);
  for (const option of board.querySelectorAll('[name="supply"]')) option.addEventListener('change', pick);
  find('reset').addEventListener('click', () => { reset(); say(); slider.focus({ preventScroll: true }); });
  for (const control of board.querySelectorAll('[disabled]')) control.disabled = false;
  pick();
  onPageShow(document, ({ persisted }) => { if (persisted) reset(); });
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
