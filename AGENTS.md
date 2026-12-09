# Repository guide

- Personal facts and the web copy (both languages) live in `src/core/panels.mjs`; `cv.html` is hand-written, so a content change edits both, then `npm run build:cv`. Read `CODING_STANDARDS.md` before changing contact data or `cv.pdf`, then run `npm run check:cv`.
- Visual features start at `docs/pipeline/design-gate.md`; finish its approval step before implementation.
- Look at the built site with `npm run shot` (several screenshots in one browser session: batch them in one call, `--theme light`), `npm run compare` (a git ref against the working tree) and `npm run fit` (every panel fits one screen, in seconds instead of the full `npm run qa`); usage sits at the top of each `scripts/*.mjs`.
