// The chore the visitor does on Tareas Hogar's page: one row of the app, with the app's own rules (its spec, §4.1, §5.4
// and §6.1): one step in view at a time, a minimum version that counts as done, and an undo that returns to the step it
// was on. A state is { step, done }, `done` being undefined, 'whole' or 'minimum'. Nothing here reads the clock: the moment
// of a completion is given.

// R50 (S8, S14): the row as it arrives, open at its first step.
export const FRESH = Object.freeze({ step: 0, done: undefined });

// R50 (S9): the row after an action, 'done', 'previous', 'complete' (the checkbox), 'minimum' or 'undo', on a chore of that
// many steps. Completed, it answers only to undo.
export function nextChore(state, action, steps) {
  if (action === 'undo') return { ...state, done: undefined };
  if (state.done) return state;
  if (action === 'minimum') return { ...state, done: 'minimum' };
  if (action === 'previous') return { ...state, step: Math.max(0, state.step - 1) };
  // "Done" on the last step completes the chore, as the checkbox does.
  if (action === 'complete' || state.step >= steps - 1) return { ...state, done: 'whole' };
  return { ...state, step: state.step + 1 };
}

const EVERY = 7;

// R50 (S11): the day a chore completed at `now` comes back, seven days later on the visitor's calendar and not 168 hours, as
// the app writes it: the month and the year only when they are not those of `now`, and no commas.
export function returnDate(now, language) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + EVERY);
  const month = day.getMonth() !== now.getMonth() && { month: 'long' };
  const year = day.getFullYear() !== now.getFullYear() && { year: 'numeric' };
  const text = new Intl.DateTimeFormat(language === 'es' ? 'es-AR' : 'en-GB', { weekday: 'long', day: 'numeric', ...month, ...year }).format(day);
  return text.replaceAll(',', '');
}

// R50 (S8, S11): the hour of a completion, "HH:MM" in 24 hours, as the history shows it.
export const hourOf = (now) => `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
