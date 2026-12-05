# Coding standards

## Contact facts

`src/core/panels.mjs` owns every personal fact: name and email. Derived constants in `src/core/rules.mjs` reference it instead of restating it. Specs, Gherkin, acceptance steps, E2E checks and tests may repeat a fact only as a literal identical to the canonical value; `npm run check:cv` rejects drift.

## CV claims

A change to what the CV asserts (a job, date, task, project or technology) traces to the user's own words. Raise a doubtful claim as a question and leave it as is until answered.

Every technology the web names (`technologies()` in `src/core/panels.mjs`) also appears in `cv.html` and `cv.pdf`; `npm run check:cv` enforces it, with the few print wordings listed in `PRINT_ALIASES` of the same module.

## Printed CV

`cv.html` is the only source for `cv.pdf`. After a content or CSS change, regenerate with `npm run build:cv` and never edit the PDF directly. Expected state: two A4 pages, no `[completar]` placeholders, extractable text and a QR pointing to `https://reimon.dev`. `npm run check:cv` enforces all four.

`npm run build` copies `cv.pdf` and `cv.html` into `dist/` unchanged; the hero control downloads `cv.pdf`. The site distributes that file, never a browser print of its own content. `npm run check:cv` and QA Flow 7 verify the copies match the source.

## Visual work

Visual features follow `docs/pipeline/design-gate.md` before any implementation role starts.
