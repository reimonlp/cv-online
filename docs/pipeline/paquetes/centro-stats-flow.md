# centro-stats-flow

The Centro de Estudiantes panel (R29, `#leadership`) and its project page header (R56) show their two figures, "61,92 %" with "de los votos en 2023" and "+3.500" with "vistas en clases abiertas", as two lines of text, each number in the violet accent before its words, with no card: no border, background or divider. The approved sample is commit 14c9b08 (`poster-stats` and `cs-stats` as `ul > li > b` plus text). The two still travel as one shared element (`cs-stats`, R59).

## Specs

## Decisions

- D1 (2026-12-20, usuario): «solo q odio esa estructura de 4 cajas con cifras» and «si» to redoing every page without figure boxes (L1); asked about the Centro de Estudiantes card, which the published panel shares, the user chose «Sí, panel y página» (L2): the card goes from the panel and the page, the two figures stay as text.
- D2 (2026-12-20, usuario): «apruebo centro» (L3): the sample (14c9b08) is the design: two lines, each number in the accent (#c59bff) before its words, larger than the words; beside the copy from 960px and under it below, as the card was; "61,92 %" never splits across lines.
- D3 (2026-12-20, orchestrator): no print rule or print scenario for this change (the user has no interest in printing the site; centro-page-flow D5). The panel keeps whatever R7 already says about printing; nothing new is added.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits (add `acceptance/oracle.ts` when a list it mirrors from `src/core/` changes):

## acceptance
Allowed edits:

## ui
Allowed edits:
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts):

## cleaner
Files to clean (the ones this feature changes):

## architect
Boundaries to check, and the invariants worth a property test:

## hardener
Core files and features to mutate:

## qa
New or changed flows, and what only QA covers:

## Log

- L1 (2026-12-20): verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras», then «si» to redoing every page without the boxes.
- L2 (2026-12-20): asked whether to take the Centro de Estudiantes card out of the published panel and the page: «Sí, panel y página».
- L3 (2026-12-20): after the sample was shown: «apruebo centro».
