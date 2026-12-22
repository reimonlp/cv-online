# Design gate

Run this before an implementation role starts on a visual feature. The BDD gates check behavior; they do not judge whether the page is worth reading.

## Steps

1. **Frame the audience.** Write one sentence per reader (employers, hiring managers, developers) naming the visible element that should earn their attention in the first five seconds.
   Completion: every audience has a sentence tied to a concrete on-screen element.
2. **Compose the fold.** Describe the above-the-fold hierarchy and the scannable units (cards, chips, grouped skills). Every section renders expanded from the first paint; interaction stays limited to language, theme, print, quick jumps and the screenshot viewer (R17).
   Completion: every fact the user asked to show appears in the initial render.
3. **Render a sample.** Build the page and capture screenshots at desktop and mobile widths into `tmp/`.
   Commit the sample on its own branch, `feat/<feature>-flow`, never on `master`: its unit tests may be red, and `master` stays green. Only the package (`docs/pipeline/paquetes/`) goes to `master`.
   Completion: both screenshots exist and were inspected before continuing.
4. **Approve.** Show the screenshots and the one-sentence hierarchy to the user, then stop.
   Completion: the user explicitly approved the visual direction; implementation starts after that.
5. **Settle the open questions.** A package whose Log has L1 counts as analysed, so `bdd-pipeline next` starts at the spec-writer: write every product decision the sample raised into the package's `## Decisions` before calling it.
   Completion: `## Decisions` holds an answer for every question the sample left open.
6. **Hand the sample over.** When the specification is approved and before launching the core, merge the sample into the roles' branch: `git -C ../cv-worktrees/pipeline merge --no-edit feat/<feature>-flow`. `master` gets it with the finished feature.
   Completion: `git -C ../cv-worktrees/pipeline merge-base --is-ancestor feat/<feature>-flow HEAD` exits 0.

## Reference

- Product rules: `docs/spec.md` R13–R16 (theme, hero, cards, print).
- QA flows: `qa/online-cv.md`.
- Existing behavior rules stay in `features/design.feature`; this gate adds the human judgment that behavior tests cannot supply.
