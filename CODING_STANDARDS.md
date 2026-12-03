# Coding standards

## Contact facts

`src/core/content.mjs` owns every personal fact: name, email and GitHub URL. Derived constants in `src/core/rules.mjs` reference it instead of restating it. Specs, Gherkin, acceptance steps, E2E checks and tests may repeat a fact only as a literal identical to the canonical value; `npm run check:cv` rejects drift.

## Printed CV

`cv.html` is the only source for `cv.pdf`. After a content or CSS change, regenerate with `npm run build:cv` and never edit the PDF directly. Expected state: two A4 pages, no `[completar]` placeholders, extractable text and a QR pointing to `https://reimon.dev`. `npm run check:cv` enforces all four.

## Visual work

Visual features follow `docs/pipeline/design-gate.md` before any implementation role starts.
