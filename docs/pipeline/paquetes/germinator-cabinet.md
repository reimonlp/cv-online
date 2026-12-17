# Package: germinator-cabinet

The Germinator project page gains a section "02 · El gabinete": a render of the 3D model of the cabinet with six numbered markers and the list of the parts they point at. The sections after it move one number up. The four new scenarios raise this site's count to 332, so the bdd-pipeline page's "Este sitio" row and its first figure follow (2.462).

Approved visual direction: the sample in `tmp/muestra-indoor/` (its `muestra.js` and `assets/site/gabinete.webp`), screenshots `tmp/muestra-1440.png` and `tmp/muestra-390.png`. The render comes from `~/Work/germinator-3d/indoor.py`, view `pagina`; the markers' positions come from the same run (`POINT` lines) and were placed by hand around them.

## Log

- L1 (2026-12-17): the original request, verbatim: «podrias hacer un modelo 3d de mi indoor con blender o te faltan datos?»
- L2 (2026-12-17): the use, verbatim: «es para la pagina, la lampara no esta instalada en este momento iria en el medio exacto apuntando hacia abajo»
- L3 (2026-12-17): the fans, verbatim: «los intakes tienen 5000rpm y el extractor 3000rpm»
- L4 (2026-12-17): design gate approval, verbatim: «1 el extractor lo maneja un relay, los intakes estan fijos por ahora 2 si 3 aprobado»

## Specs

- **S1** (§4 R49): «"02 · El gabinete" / "02 · The cabinet", "Un clima completo en un gabinete hecho a medida" / "A complete climate in a cabinet built to measure"»
- **S2** (§4 R49): «**Eight sections**»
- **S3** (§4 R49): «The list, six numbered items, each with its lead in bold»
- **S4** (§4 R49): «The image is `assets/site/germinator-gabinete.webp` (R17's sizes, a narrower copy for phones), with the alternative "Modelo 3D del gabinete de Germinator" / "3D model of Germinator's cabinet" and the caption "Con un lateral abierto para ver el interior." / "With one side cut open to show the inside."»
- **S5** (§4 R49): «six numbered markers on it, each over the part the list item with the same number names»
- **S6** (§4 R49): «the markers are decoration, the list is the text»
- **S7** (§4 R49): «From 960px the list and the image stand side by side, the image on the right; below, the image comes first, under the heading.»
- **S8** (§4 R49): «It prints with the page (R7).»
- **S9** (§4 R48): «"verified Gherkin scenarios across 5 projects"»

## Decisions

- D1 (2026-12-17, user): «el extractor lo maneja un relay, los intakes estan fijos por ahora»: item 3 says a relay drives the exhaust; item 6 says the intakes are always on.
- D2 (2026-12-17, user): «si»: the intakes are 80 mm fans.
- D3 (2026-12-17, user): the infrared lamp is drawn mounted in the middle of the roof, pointing down, although it is not mounted today («la lampara no esta instalada en este momento iria en el medio exacto apuntando hacia abajo»).
- D4 (2026-12-17, orchestrator): the plants of the render are generic and the box on the floor of the photos is left out; the page states no cabinet size, since whether 60 × 38 × 77 cm is inside or outside is unconfirmed.

## Artifacts

- Gherkin: `features/germinator-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8): Germinator page 14, 15, 16, 22, 27 and 28 renumbered; Germinator page 34 to 37 new. `features/project-page.feature` (S9): Project page 17 and the "This site" rows, 328 to 332.
- QA: `qa/online-cv.md` Flow 36, step 4 and the new step 4a; Flow 35 (the counts).
- Not covered by Gherkin, by QA only: that each marker sits over its part in the picture.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 14, Germinator page 15; QA Flow 36
- S2: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 14, Germinator page 15, Germinator page 16, Germinator page 22, Germinator page 27, Germinator page 28; QA Flow 36
- S3: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 34; QA Flow 36
- S4: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 35; QA Flow 36
- S5: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 36; QA Flow 36
- S6: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 36; QA Flow 36
- S7: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 37; QA Flow 36
- S8: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 33; QA Flow 36
- S9: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17, Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/project.mjs`
**Rules**: S1–S5, S9.
- The section, its six parts, the image's address, alternative and caption, and its markers' positions are data in `src/core/pages.mjs`.
- The core gate runs the ui suite, so the template keeps rendering: a section with no body of its own shows its number and heading only (`src/ui/project.mjs`).
- "Este sitio" counts 332; the first figure of the bdd-pipeline page follows from the rows.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The step "step <n> of section NN … with … in bold" already serves section 04; it serves 02 and 05 the same way.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `src/core/rules.mjs`, `tests/core/`, `assets/site/`
**Rules**: S3–S8; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 9, 11, 14, 35 and 36.
- The image is not one of R17's screenshots: it opens no viewer.
- The image is the approved render: `~/Work/germinator-3d/renders/pagina.png` resized to 1200px wide, WebP. It joins `IMAGES` in `src/core/rules.mjs` with a 600px copy (`npm run images`) in the same commit that draws it, since the ui suite checks every registered image is rendered.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every marker lies inside the image (0–100 %) and there is one per part; a project page's images are its registered captures plus the images its sections declare.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/rules.mjs`; `features/germinator-page.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 36 step 4a (each marker over its part), Flow 35 (the counts 332 and 2.462).

### QA result (2026-12-17)
- `npm run qa`: 36 flows, all OK. Flow 36 step 4a checks each marker at its data position over the render (within 0.6 %), the render beside the list from 960px and first under the heading below it, the 600px copy on a 390x844 phone with an empty cache, and the alternative in the accessibility tree without the markers. Flow 35: 332 and 2.462 / 2,462.
- By eye at 1440x900 and 390x844: the markers sit beside their parts, as in the approved sample; marker 6 sits at the top corner of the intake strip, next to the fans rather than on them, so it does not hide them.
- The core gate runs the ui suite, so the package moved the image's registration to ui and core added a heading-only fallback for a section with no body (see the core and ui sections).
