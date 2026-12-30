// The chore of Tareas Hogar's page: the row, the reason beside it and the history follow what the visitor does. The row
// is written whole by the page; this shows the part each moment needs. Nothing is stored, and nothing leaves the browser.
import { FRESH, hourOf, nextChore, returnDate } from '../core/chore.mjs';

// A live region is written only when what it says changes, so nothing is announced on arrival.
const write = (node, text) => { if (node.textContent !== text) node.textContent = text; };

export function enableChore(document, chore, language) {
  const row = document.querySelector('[data-role="chore"]');
  if (!row) return;
  const find = (role) => document.querySelector(`[data-role="${role}"]`);
  const say = (text) => text[language];
  const check = find('chore-check');
  let state = FRESH;

  const show = () => {
    const { step, done } = state;
    const now = new Date();
    row.classList.toggle('is-done', Boolean(done));
    check.checked = Boolean(done);
    write(find('chore-step'), done ? '' : `${say(step ? chore.laterLead : chore.stepLead)} ${say(chore.steps[step])}`);
    write(find('chore-back'), done ? `${say(chore.back.lead)} ${returnDate(now, language)} · ${say(chore.back.distance)}` : '');
    write(find('chore-reason'), say(done ? chore.reasons[done] : chore.reasons.steps[step]));
    find('chore-previous').hidden = !step;
    for (const role of ['chore-undo', 'chore-wait', 'history-entry']) find(role).hidden = !done;
    find('history-empty').hidden = Boolean(done);
    find('history-hour').textContent = done ? hourOf(now) + (done === 'minimum' ? ` ${say(chore.history.minimum)}` : '') : '';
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

  // Nothing of the row outlives the visit (R50): Back brings the whole page as it was left.
  const view = document.defaultView;
  const onShow = ({ persisted }) => { if (persisted) { state = FRESH; show(); } };
  view.addEventListener('pageshow', onShow);
  // A redraw in the other language brings a row of its own: this one is let go.
  document.addEventListener('project:change', () => view.removeEventListener('pageshow', onShow), { once: true });
}
