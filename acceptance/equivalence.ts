// Mutations that change no observable behaviour of the page, skipped before they run.
import { MATE_ANSWER_LIMIT, cursoGroup, cursoName } from './oracle';

type Step = { text: string };
type Feature = { scenarios: Array<{ steps: Step[]; examples: Array<Record<string, string>> }> };
type Candidate = { scenario: number; example: number; key: string; mutated: string };

const USAGE_ROWS = 6;
// R53: the five weeks of the course.
const CURSO_WEEK = /^[1-5]$/;
// From this width the capture of Curso Inicial's app is drawn at the same size.
const CURSO_WIDEST = 1320;
// From this width the capture of the Turnero's settings is drawn at its widest, 735px (R51).
const TURN_WIDEST = 1920;

const nameOf = (text: string) => { const group = cursoGroup(text); return group && cursoName(group); };
// A text none of whose beginnings is a name: typed, it never shows another month, and it is said not to exist.
const neverNames = (text: string) => text.trim() !== '' && Array.from(text, (_, at) => text.slice(0, at + 1)).every((start) => !cursoGroup(start));
const TYPED = /"([^"]*)"/g;
// R53: two lists of the visitor's acts ask the same of the page when they differ only in the capitals of what is typed, or in
// which name that does not exist is typed where no step reads it back.
function sameActs(original: string, mutated: string, readBack: boolean) {
  if (original.replace(TYPED, '""') !== mutated.replace(TYPED, '""')) return false;
  const [from, to] = [original, mutated].map((list) => Array.from(list.matchAll(TYPED), ([, text]) => text));
  return from.every((text, at) => text.toUpperCase() === to[at].toUpperCase() || (!readBack && neverNames(text) && neverNames(to[at])));
}

export function isEquivalent(feature: Feature, candidate: Candidate): boolean {
  const scenario = feature.scenarios[candidate.scenario];
  const original = scenario?.examples[candidate.example]?.[candidate.key];
  if (!scenario || original === undefined) return false;
  const uses = (fragment: string) => scenario.steps.some((step) => step.text.includes(fragment));
  const [from, to] = [Number(original), Number(candidate.mutated)];
  if (uses('the Curso Inicial project page')) {
    // R53: a name is read in capitals or not and with a leading zero or not, so where the cell is only typed any way of writing
    // the same group asks the same of the page.
    const onlyTyped = scenario.steps.filter((step) => step.text.includes('<group>')).every((step) => step.text.startsWith('I type "<group>"'));
    if (candidate.key === 'group' && onlyTyped) return nameOf(original) !== undefined && nameOf(candidate.mutated) === nameOf(original);
    if (candidate.key === 'acts') return sameActs(original, candidate.mutated, ['<message>', '<line>', '<sentences>'].some(uses));
    // Every week of the course has the classes of week 2, COC's practice aside: any of the five asks what another does.
    if (candidate.key === 'week' && uses('has the classes of the same day of week 2')) return CURSO_WEEK.test(candidate.mutated);
    if (candidate.key === 'window' && uses('the sizes of the capture')) return from >= CURSO_WIDEST && to >= CURSO_WIDEST;
  }
  if (uses('the Turnero project page') && candidate.key === 'window' && uses('the sizes of the capture')) return from >= TURN_WIDEST && to >= TURN_WIDEST;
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
