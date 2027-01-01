# turnero-app

The Turnero del CED page redesigned from its content. Package: `docs/pipeline/paquetes/turnero-app.md` (log and decisions, with the user's words). Branch of the sample: `feat/turnero-page-flow`.

## Specs

- **S1** "el diseño se adaptara al contenido y no al reves"
- **S2** "seguí con turnero"

## Tasks

- [x] **T1** (S1, S2) the sample, by `docs/pipeline/design-gate.md`: both languages, captures at desktop and phone; stop for the approval.
- [x] **T2** (S1) the BDD pipeline, from spec-writer to qa.

## Log

- **L1** (2026-12-31) The request, verbatim in the package (L1, L2).
- **L2** (2026-12-31) The sample built in `0cb8600`. Checked: 320 to 1920px in both languages without horizontal scroll, contrast, targets of 44px or more, each queue's button on its row of the photo, the whole round (ticket, calls, repeat, queues of the desk), by keyboard, the change of language, reduced motion, scripts off, the way in from the panel, `check:arch` and `check:dist`. 13 of 485 unit tests are red: they describe the old page or list its images and parts. Not checked: the browser QA, a real phone, a screen reader, Safari and Firefox; the way back to the panel; the contrast of the English subtitles over the photo as painted. It waits for the approval and for Q1.
- **L3** (2026-12-31) The sample approved and the two captures deleted (package, L3, D5; `ca6389c`): on to T2.
- **L4** (2026-12-31) Analyst (`bd540eb`) done, with its one question answered by the user (package, D47): on to the rules.
- **L5** (2026-12-31) Rules (`2af92bb`) and the 90 scenarios of the page (`6607121`) done, with QA Flow 38 rewritten. They wait for the approval before core.
- **L6** (2026-12-31) Scenarios approved by the user («si»): on to core, in `wt/pipeline`.
- **L7** (2027-01-01) Implementation done and synced (`4355987`): core `c94adfa`, acceptance `6cf6de4`, ui `be3aaea`, cleaner `7de440f`, architect `7c0d33a`, hardener `abc7bf9`, qa `4355987`. The share cards no longer cut a line at their foot. Waiting for the owner's go to push and to delete `feat/turnero-page-flow`.
