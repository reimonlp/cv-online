// The chore of Tareas Hogar's page: the row, the reason beside it and the history follow what the visitor does. The row
// is written whole by the page; this shows the part each moment needs. Nothing is stored, and nothing leaves the browser.
import { FRESH, hourOf, nextChore, returnDate } from '../core/chore.mjs';

export function enableChore(document, chore, language) {
  const row = document.querySelector('[data-role="chore"]');
  if (!row) return;
  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const say = (text) => text[language];
  const check = find('chore-check');
  let state = FRESH;

  const show = () => {
    const { step, done } = state;
    row.classList.toggle('is-done', Boolean(done));
    check.checked = Boolean(done);
    find('chore-step').replaceChildren(`${say(step ? chore.laterLead : chore.stepLead)} ${say(chore.steps[step])}`);
    find('chore-previous').hidden = !step;
    for (const line of row.querySelectorAll('[data-when]')) line.hidden = (line.dataset.when === 'done') !== Boolean(done);
    find('chore-reason').textContent = say(done ? chore.reasons[done] : chore.reasons.steps[step]);
    find('history-empty').hidden = Boolean(done);
    find('history-entry').hidden = !done;
    if (!done) return;
    const now = new Date();
    find('chore-back').textContent = `${say(chore.back.lead)} ${returnDate(now, language)} · ${say(chore.back.distance)}`;
    find('history-hour').textContent = hourOf(now) + (done === 'minimum' ? ` ${say(chore.history.minimum)}` : '');
  };
  const act = (action, focus) => () => {
    const before = state;
    state = nextChore(state, action, chore.steps.length);
    show();
    // The button just pressed is gone: the keyboard goes on from what took its place.
    if (Boolean(before.done) !== Boolean(state.done)) find(state.done ? 'chore-undo' : 'chore-done').focus({ preventScroll: true });
    else if (focus && find('chore-previous').hidden) find(focus).focus({ preventScroll: true });
  };

  find('chore-done').addEventListener('click', act('done'));
  find('chore-previous').addEventListener('click', act('previous', 'chore-done'));
  find('chore-minimum').addEventListener('click', act('minimum'));
  find('chore-undo').addEventListener('click', act('undo'));
  check.addEventListener('change', () => {
    state = nextChore(state, state.done ? 'undo' : 'complete', chore.steps.length);
    show();
  });
  for (const control of row.querySelectorAll('[disabled]')) control.disabled = false;
  show();
}
