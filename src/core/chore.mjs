// The chore the visitor does on Tareas Hogar's page: one row of the app, with the app's own rules (its spec, §4.1, §5.4
// and §6.1): one step in view at a time, a minimum version that counts as done, and an undo that returns to the step it
// was on. A state is { step, done }, `done` being undefined, 'whole' or 'minimum'.

export const FRESH = Object.freeze({ step: 0, done: undefined });

export function nextChore(state, action, steps) {
  if (action === 'undo') return { ...state, done: undefined };
  if (state.done) return state;
  if (action === 'minimum') return { ...state, done: 'minimum' };
  if (action === 'previous') return { ...state, step: Math.max(0, state.step - 1) };
  // "Done" on the last step completes the chore, as the checkbox does.
  if (action === 'complete' || state.step >= steps - 1) return { ...state, done: 'whole' };
  return { ...state, step: state.step + 1 };
}

// The day a weekly chore comes back, as the app writes it: the month only when it changes, the year only when it does.
const EVERY = 7;
export function returnDate(now, language) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + EVERY);
  const month = day.getMonth() !== now.getMonth() && { month: 'long' };
  const year = day.getFullYear() !== now.getFullYear() && { year: 'numeric' };
  const text = new Intl.DateTimeFormat(language === 'es' ? 'es-AR' : 'en-GB', { weekday: 'long', day: 'numeric', ...month, ...year }).format(day);
  return text.replaceAll(',', '');
}

// The hour of a completion, in 24 hours, as the history shows it.
export const hourOf = (now) => `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
