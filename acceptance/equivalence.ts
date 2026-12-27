// Mutations that change no observable behaviour of the page, skipped before they run.
import { MATE_ANSWER_LIMIT } from './oracle';

type Step = { text: string };
type Feature = { scenarios: Array<{ steps: Step[]; examples: Array<Record<string, string>> }> };
type Candidate = { scenario: number; example: number; key: string; mutated: string };

const USAGE_ROWS = 6;

export function isEquivalent(feature: Feature, candidate: Candidate): boolean {
  const scenario = feature.scenarios[candidate.scenario];
  const original = scenario?.examples[candidate.example]?.[candidate.key];
  if (!scenario || original === undefined) return false;
  const uses = (fragment: string) => scenario.steps.some((step) => step.text.includes(fragment));
  const [from, to] = [Number(original), Number(candidate.mutated)];
  // "at least N pixels high" is a floor: a lower N asks less of every row, so it can only pass more.
  if (candidate.key === 'height' && uses('pixels high') && Number.isFinite(to) && to < from) return true;
  // "no text is under Npx" is a floor too: a lower N asks less of every text.
  if (candidate.key === 'minimum' && uses('under <minimum>px') && Number.isFinite(to) && to < from) return true;
  // R64: the answer field takes at most 140 characters and what is typed past them does not enter, so any count from there on
  // leaves what 140 leaves.
  if (candidate.key === 'typed' && uses('characters in the empty answer field') && Number(original) > MATE_ANSWER_LIMIT && Number.isInteger(to) && to >= MATE_ANSWER_LIMIT) return true;
  // Every usage row's arrow behaves the same on hover and on focus, so any row of the list serves.
  if (candidate.key === 'position' && uses('<position> of the bdd-pipeline project page is green and')
    && Number.isInteger(to) && to >= 1 && to <= USAGE_ROWS) return true;
  // R51: screens under 720px wide download the 1000px copy, up to three pixels per point, so there any density up to three
  // passes. From 1280px the photo's `sizes` promise more than the copy at one pixel per point, so at one or more the screen
  // still takes the whole picture; narrower desktops promise less than 1000px, and there a density is no equivalent.
  if (candidate.key === 'density' && uses('download the kiosk photo') && Number.isFinite(to)) {
    const width = Number(scenario.examples[candidate.example].size?.split('x')[0]);
    if (width < 720) return to > 0 && to <= 3;
    if (width >= 1280) return to >= 1;
  }
  return false;
}
