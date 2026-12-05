# Repository guide

- Personal facts live in `src/core/content.mjs` and `src/core/i18n.mjs`; `cv.html` is hand-written, so a content change edits both, then `npm run build:cv`. Read `CODING_STANDARDS.md` before changing contact data or `cv.pdf`, then run `npm run check:cv`.
- Visual features start at `docs/pipeline/design-gate.md`; finish its approval step before implementation.
- Screenshot a page at a true viewport with `npm run shot -- <file|url> <out.png> [390x844]`.
