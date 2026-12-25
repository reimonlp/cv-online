# Repository guide

- Personal facts and the web copy (both languages) live in `src/core/panels.mjs`; `cv.html` is hand-written, so a content change edits both, then `npm run build:cv`. Read `CODING_STANDARDS.md` before changing contact data or `cv.pdf`, then run `npm run check:cv`.
- Visual features start at `docs/pipeline/design-gate.md`; finish its approval step before implementation.
- Look at the built site with `npm run shot` (several screenshots in one browser session: batch them in one call), `npm run compare` (a git ref against the working tree) `npm run fit` (every panel fits one screen, in seconds instead of the full `npm run qa`) and `node scripts/vt.mjs` (how often a view transition runs, or its frozen frames); usage sits at the top of each `scripts/*.mjs`.
- Browser QA under CI's Chrome before master: `gh workflow run pages.yml --ref <branch>` runs every check on a pushed branch and deploys only from master.
- Every address starts with its language (`/es/menu/`, `/en/menu/`); Cloudflare redirects the ones that name none. Read `docs/cloudflare.md` before adding or renaming a page: its rules list the pages by hand.
