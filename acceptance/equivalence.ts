// Mutations that change no observable behaviour of the page, skipped before they run.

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
  // Every usage row's arrow behaves the same on hover and on focus, so any row of the list serves.
  if (candidate.key === 'position' && uses('<position> of the bdd-pipeline project page is green and')
    && Number.isInteger(to) && to >= 1 && to <= USAGE_ROWS) return true;
  // R51: screens under 720px wide download the 1000px copy, up to three pixels per point, so there any density up to three
  // passes; a desktop draws the photo wider than that copy at one pixel per point, so at any more it still takes the whole picture.
  if (candidate.key === 'density' && uses('download the kiosk photo') && Number.isFinite(to)) {
    const width = Number(scenario.examples[candidate.example].size?.split('x')[0]);
    if (width < 720) return to > 0 && to <= 3;
    if (width >= 960) return to >= 1;
  }
  return false;
}
