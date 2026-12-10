// The typical case the bdd-pipeline panel plays: one change through every role, where each role's
// gate decides the colour of its line. The rules below are the pipeline's own: nothing moves on
// without a green gate, a gate only passes work it has just checked, and a stronger model takes
// over only after the second failure.

// The rows in playing order: the specify roles, my approval, the build roles and the close.
export function caseRows(loop) {
  const [specify, build] = loop.phases;
  const role = ({ id, does }) => ({ id, kind: 'role', does });
  return [
    ...specify.roles.map(role),
    { id: 'approval', kind: 'approval', does: loop.approval },
    ...build.roles.map(role),
    { id: 'done', kind: 'done', does: loop.done }
  ];
}

const CHECKED = ['working', 'escalate'];

// One frame per script step, each with the state of every row and what the narration says.
function checkStep({ row, state }, order, states, failures) {
  const before = order.slice(0, order.indexOf(row)).find((id) => states[id] !== 'pass');
  if (before) throw new Error(`${row} starts before ${before} passed`);
  if (states[row] === 'pass') throw new Error(`${row} already passed`);
  if (state === 'pass' && !CHECKED.includes(states[row])) throw new Error(`${row} passes without work`);
  if (state === 'escalate' && failures[row] !== 2) throw new Error(`${row} escalates after ${failures[row]} failure`);
}

export function caseFrames(rows, script) {
  const states = Object.fromEntries(rows.map((row) => [row.id, 'pending']));
  const failures = Object.fromEntries(rows.map((row) => [row.id, 0]));
  const order = rows.map((row) => row.id);
  const frames = script.map((step) => {
    const { row, state, say } = step;
    checkStep(step, order, states, failures);
    if (state === 'fail') failures[row] += 1;
    states[row] = state;
    return { row, states: { ...states }, say: say ?? rows.find((item) => item.id === row).does };
  });
  const open = order.find((id) => states[id] !== 'pass');
  if (open) throw new Error(`the case ends with ${open} ${states[open]}`);
  return frames;
}
