// Plays the bdd-pipeline case (src/core/pipeline.mjs) on its panel, or on the project page's frame. Each frame sets every row's
// data-state, which the stylesheet turns into line, gate and pictogram colours, and rewrites the
// narration. The page renders the last frame, so print, reduced motion and no script see it whole.
import { panel } from '../core/panels.mjs';
import { caseFrames, caseRows } from '../core/pipeline.mjs';
import { resolveLanguage } from '../core/rules.mjs';

const loop = panel('bdd-pipeline').loop;
export const CASE_ROWS = caseRows(loop);
export const CASE_FRAMES = caseFrames(CASE_ROWS, loop.case);
// Milliseconds a frame stays: a role at work, a gate result, and the finished case before it starts over.
const DELAY = { working: 1000, result: 1600, hold: 5000 };

const kindOf = (id) => CASE_ROWS.find((row) => row.id === id).kind;

// What a frame says: a role's id first, then its line; my approval and the close speak alone.
export function narrationNodes(document, frame, language) {
  const text = frame.say[language];
  if (kindOf(frame.row) !== 'role') return [text];
  const who = document.createElement('code');
  who.textContent = frame.row;
  return [who, ` ${text}`];
}

function paintFrame(document, scope, frame) {
  const section = document.querySelector(scope);
  if (!section) return;
  for (const [id, state] of Object.entries(frame.states)) {
    const row = section.querySelector(`[data-row="${id}"]`);
    if (row) row.dataset.state = state;
  }
  section.querySelector('.narration')?.replaceChildren(...narrationNodes(document, frame, resolveLanguage(document.documentElement.lang)));
}

// Steps through the frames on a timer while playing. It looks the case up on every frame, so it
// keeps working after a language switch renders the page again. `scope` holds the case: the panel by
// default, the window frame on the project page.
export function createCasePlayer(document, { schedule = setTimeout, cancel = clearTimeout, scope = '#bdd-pipeline' } = {}) {
  let index = -1;
  let timer = null;
  const step = () => {
    index = (index + 1) % CASE_FRAMES.length;
    paintFrame(document, scope, CASE_FRAMES[index]);
    return index;
  };
  const delay = () => {
    if (index === CASE_FRAMES.length - 1) return DELAY.hold;
    const frame = CASE_FRAMES[index];
    return frame.states[frame.row] === 'working' ? DELAY.working : DELAY.result;
  };
  const tick = () => {
    step();
    timer = schedule(tick, delay());
  };
  const pause = () => {
    if (timer !== null) cancel(timer);
    timer = null;
  };
  return {
    step,
    pause,
    play: () => { if (timer === null) tick(); },
    reset: () => {
      pause();
      index = -1;
      paintFrame(document, scope, CASE_FRAMES.at(-1));
    }
  };
}

// About a third of the case on screen (R22): the share itself, since any overlap counts as intersecting.
const CASE_SHARE = 0.35;

// Plays the case while about a third of what holds it is on screen and restarts it each time it comes
// back; with reduced motion, off screen and on paper it shows finished (R21, R22, §5). `watch` points it
// at the element that holds the case, again after every render.
export function watchCase(player) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  const update = () => (inView && !still.matches ? player.play() : player.reset());
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= CASE_SHARE;
    update();
  }, { threshold: CASE_SHARE });
  still.addEventListener('change', update);
  addEventListener('beforeprint', () => player.reset());
  addEventListener('afterprint', update);
  return {
    watch: (target) => {
      observer.disconnect();
      if (target) observer.observe(target);
    }
  };
}
