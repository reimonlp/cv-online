# pyzza-page-flow

The Pyzza! page redesigned from its content. Package: `docs/pipeline/paquetes/pyzza-page-flow.md` (log and decisions, with the user's words). Branch of the sample: `feat/pyzza-page-flow`.

## Specs

- **S1** "el diseño se adaptara al contenido y no al reves"
- **S2** "sigamos con la muestra de pyzza!"

## Tasks

- [x] **T1** (S1, S2) the sample, by `docs/pipeline/design-gate.md`: both languages, captures at desktop and phone; stop for the approval.
- [x] **T2** (S1) the BDD pipeline, from spec-writer to qa.

## Log

- **L1** (2026-12-30) The request, verbatim in the package (L1, L2).
- **L2** (2026-12-30) The sample built in `b61e2c7`. Checked: the costing against the app's algorithm (4400 costings, no different price), 320 to 1920px without horizontal scroll, contrast 4.89:1 or more but the wordmark (3.19, R11's exception), targets of 44px or more, slider by keyboard, reset, language toggle, reduced motion, no scripts, `check:arch`, `check:dist`. Not run: acceptance, browser QA, the Back button, the view transition, screen reader, real devices. The unit tests written for the old page (six sections, receipt, cards) are red on the branch, as the design gate allows.
- **L3** (2026-12-30) The sample approved, and the recipe's amounts published (package, L3): on to T2.
- **L4** (2026-12-30) Analyst, rules (R55) and 73 scenarios of the page done, QA Flow 42 rewritten (`efed7e7`). They wait for the user's approval, with the two menu lines of D40, before core.
- **L5** (2026-12-30) The scenarios and D40 approved (package, L4): on to core.
- **L6** (2026-12-31) Core (`36d0afa`), acceptance (`1246ed4`), ui (`18274ad`), cleaner (`076230f`) and architect (`a3fb00f`) done on `wt/pipeline`, every gate green. The session closed at 23:21 on 2026-12-30 in the middle of the hardener's mutation: it left nothing changed, and starts again.
- **L7** (2026-12-31) Hardener (`5997afd`) and QA (`6bd2c40`) green, synced to the local `master` (`156eb94`); not pushed. QA mended two defects: the hero's pizza was narrower than the screen from 720 to 959px, against R55 (`88vw` in the sample, `104vw` now), and the slider's focus ring ran over the sentence under it. Not checked: a real screen reader, Firefox, Safari, real phones, the CI's Chrome with Flow 42 rewritten.
- **L8** (2026-12-31) Open, older than this feature: now and then a run of the whole browser QA ends red on one `InvalidStateError: Transition was aborted because of invalid state` that no flow repeats alone (one of QA's two runs). It can show up in the CI.
