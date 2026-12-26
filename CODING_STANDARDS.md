# Coding standards

## Contact facts

`src/core/panels.mjs` owns every personal fact: name and email. Derived constants in `src/core/rules.mjs` reference it instead of restating it. Specs, Gherkin, acceptance steps, E2E checks and tests may repeat a fact only as a literal identical to the canonical value; `npm run check:cv` rejects drift.

## CV claims

A change to what the CV asserts (a job, date, task, project or technology) traces to the user's own words. Raise a doubtful claim as a question and leave it as is until answered.

Every technology the web names in a language (`technologies()` in `src/core/panels.mjs`) also appears in the CV of that language; `npm run check:cv` enforces it, with the few print wordings listed in `PRINT_ALIASES` of the same module.

## Printed CV

The CV is hand-written once per language, `cv.html` and `cv-en.html`, and both say the same (R63 of `docs/spec.md`): a change of content goes into both, and `tests/core/cv.test.mjs` fails while their entries, figures or addresses differ. Their style is `cv.css`.

Each page is the only source for its PDF (`cv.pdf`, `cv-en.pdf`). After a content or CSS change, regenerate them with `npm run build:cv` and never edit a PDF directly. Expected state of each: two A4 pages, no `[completar]` placeholders, extractable text and a QR pointing to the site in its language (`https://reimon.dev`, `https://reimon.dev/en/`). `npm run check:cv` enforces all four.

`npm run build` copies them into `dist/` unchanged; the site downloads the PDF in the language of the page, never a browser print of its own content. `npm run check:cv` and QA Flow 11 verify the copies match the source.

## Visual work

Visual features follow `docs/pipeline/design-gate.md` before any implementation role starts.
