// R64 (S10): the answer the visitor of the workshop's page writes, as a rule of its own: the UI asks it on every
// keystroke without going through a page's data.

// The longest answer the visitor can hang.
export const ANSWER_LIMIT = 140;

// What the visitor's answer turns into: the lines of the repository's file, the changed ones marked, and the text the
// site shows, its spaces joined and its ends trimmed, also where the limit cuts it. An empty answer is the one there
// was, as the CMS does not save an empty reply.
export function publishAnswer(before, written) {
  const answer = String(written ?? '').replace(/\s+/g, ' ').trim().slice(0, ANSWER_LIMIT).trimEnd() || before;
  const changed = answer !== before;
  return { answer, changed, lines: changed ? [{ mark: '-', text: before }, { mark: '+', text: answer }] : [{ mark: ' ', text: before }] };
}
