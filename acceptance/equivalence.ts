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
  // "from a file no wider than N pixels" is a ceiling: a higher N allows more, so it can only pass more.
  if (candidate.key === 'file' && uses('from a file no wider than <file> pixels') && Number.isFinite(to) && to > from) return true;
  // "no text is under Npx" is a floor too: a lower N asks less of every text.
  if (candidate.key === 'minimum' && uses('under <minimum>px') && Number.isFinite(to) && to < from) return true;
  // R64: the answer field takes at most 140 characters and what is typed past them does not enter, so any count from there on
  // leaves what 140 leaves.
  if (candidate.key === 'typed' && uses('characters in the empty answer field') && Number(original) >= MATE_ANSWER_LIMIT && Number.isInteger(to) && to >= MATE_ANSWER_LIMIT) return true;
  // R64: the same cell is what is typed and what is read back, so any other text that is published as it is typed (its spaces
  // already joined, within the limit) asks the same of the page.
  if (candidate.key === 'typed' && uses('show the characters "<typed>"')) {
    const next = candidate.mutated;
    return next !== '' && next === next.replace(/\s+/g, ' ').trim() && next.length <= MATE_ANSWER_LIMIT;
  }
  // R64: the repository's file opens and closes its front matter with the same line, "---": lines 1 and 4.
  if (candidate.key === 'line' && uses("of the repository's file") && scenario.examples[candidate.example].text === '---') return to === 1 || to === 4;
  // R17: an accent reads as a colour's name and its code, and the code is what the mark is held to; the name is prose.
  if (candidate.key === 'accent' && uses('panel takes <accent>')) {
    const code = /#[0-9a-f]{6}$/;
    return code.exec(candidate.mutated)?.[0] === code.exec(original)?.[0];
  }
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
