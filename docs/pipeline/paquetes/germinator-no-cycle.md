# Package: germinator-no-cycle

The Germinator project page drops the heater cycle: the strip of four 3-minute runs under the heater cuts of section 04, and its caption, which only described the strip. The cuts already state the 3-minute limit and the 30-second pause. Its scenario goes with it, so this site's count drops to 331 and the bdd-pipeline page's "Este sitio" row and first figure follow (2.461).

## Log

- L1 (2026-12-17): the original request, verbatim: «el grafico de las tandas de 3 minutos es feo, sacalo»

## Specs

- **S1** (§4 R49): «**Heater cuts**»
- **S2** (§4 R48): «"verified Gherkin scenarios across 5 projects"»

## Decisions

- D1 (2026-12-17, orchestrator): the caption goes with the strip: it describes the drawing, and the cuts "Pausa obligatoria" and "Tope continuo" already say the same in text.

## Artifacts

- Gherkin: `features/germinator-page.feature` (S1): Germinator page 21 removed. `features/project-page.feature` (S2): Project page 17 and the "This site" rows, 332 to 331.
- QA: `qa/online-cv.md` Flow 36, steps 6 and 12; Flow 35 (the counts).

### Traceability (@s ↔ test)

- S1: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 20; QA Flow 36
- S2: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17, Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/project.mjs`, `tests/ui/`
**Rules**: S1, S2.
- The `cycle` of the safety section goes from `src/core/pages.mjs`; the template stops drawing it in the same commit (the core gate runs the ui suite).
- "Este sitio" counts 331.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: S1, S2.
- The heater cycle steps go; the section's text check no longer treats the cycle's figure as text.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: S1, S2.
QA flows to run before the gate: 9, 35 and 36.
- The cycle's styles go, print rules included; Flow 36 stops measuring the strip.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check; no new invariant.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/germinator-page.feature`, `features/project-page.feature`.

## qa
Changed flows: Flow 36 steps 6 and 12, Flow 35 (the counts 331 and 2.461).

### QA result (2026-12-17)
- `npm run qa`: 36 flows, all OK. Flow 36 checks the safety section has no figure under its cuts; Flow 35 the counts 331 and 2.461 / 2,461.
- By eye at 1440x900: section 04 ends on the five cuts.
