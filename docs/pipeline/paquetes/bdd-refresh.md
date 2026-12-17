# Package: bdd-refresh

This package brings the site up to date with bdd-pipeline and Germinator as of 2026-12-17: the new logo, the project page's figures and a speed row for the faster Gherkin mutation, and Germinator's scenario count on its badge, the project page and the CV.

- **Logo:** `assets/site/bdd-logo.svg` and `assets/site/bdd-logo-light.svg` are replaced by the repository's redesigned `docs/assets/logo.svg` and `docs/assets/logo-light.svg` (plate gradient, rim, glowing light). The platinum plate stays.
- **Project page:** figures 2.422 (1100 + 889 + 292 + 93 + 48) and 163 commits; a seventh speed row, `acceptance-mutate`; usage rows from the largest count to the smallest, Germinator first.
- **Germinator:** its badge and its CV entry say 1100 / «1.100 escenarios BDD» instead of 217.

Approved visual direction: the isolated sample `tmp/pipeline-refresh-sample/` (logos copied, `src/core/pages.mjs` with the figures and the new row); its captures were shown to the user on 2026-12-17.

## Log

- L1 (2026-12-17): the original user request, verbatim:
  1. «hice un par de cambios en pipeline, actualiza la info en toda la web»
  2. Approval of the sample (new logo, 163 commits, this site 292, the `acceptance-mutate` row with 42 s → 2 s) and of the Germinator count offered with it: «dale, actualiza los escenarios de germinator».
- L2 (2026-12-17): sources. bdd-pipeline `main` at 6c8fe4c: 163 commits since 2026-11-05, 48 `Scenario` lines, logo SVGs redesigned in 6c8fe4c; new since the last update: in-process Gherkin mutation worker per project copy (17297b7), `--survivors` (3748bbc). Germinator at 87e1024: 1100 `Scenario` lines in `features/` (298 of them in features its pipeline lists as pending; counted, as Tareas Hogar's 889 counts its pending ones). This repository: 292 `Scenario` lines. The 42 s / 2.2 s figures: `bdd-pipeline-panel.feature` at `--level full`, measured here on 2026-12-17 (commit 3c8c388).

## Specs

- **S1** (§4 R40): «They are the repository's current design: a plate with a diagonal gradient and a soft rim, the BDD letters with a slight vertical gradient, and a glowing emerald light.»
- **S2** (§4 R40): «`bdd-logo.svg` is the dark plate (a gradient through #0f172a, near-white BDD, a #10b981 light) and is for light backgrounds; `bdd-logo-light.svg` is the light plate (a gradient through #f1f5f9, #0f172a BDD, a #059669 light) and is for dark backgrounds.»
- **S3** (§4 R41): «the counts of 1100 and 889 shown by the badges»
- **S4** (§4 R42): «becomes the 1.100 BDD scenarios across firmware, gateway and web.»
- **S5** (§4 R48): «"2.422" / "2,422" with»
- **S6** (§4 R48): «"163" with "commits en 6 semanas"»
- **S7** (§4 R48): «seven rows, each a tag in code and a line,»
- **S8** (§4 R48): «"La mutación del Gherkin corre en el mismo proceso, cada worker en su propia copia del proyecto, y puede repetir solo los mutantes que sobrevivieron: en una feature de este sitio bajó de 42 s a 2 s." / "Gherkin mutation runs in-process, each worker in its own copy of the project, and can rerun only the mutants that survived: on a feature of this site it went from 42 s to 2 s."»
- **S9** (§4 R48): «five rows, one bar per project, from the largest count to the smallest,»
- **S10** (§4 R48): «a bar whose length is its count over the largest (1100, the full bar), and the count.»
- **S11** (§4 R48): «"Este sitio" / "This site", 292,»

## Artifacts

## core
**Allowed edits**: `src/core/panels.mjs`, `src/core/pages.mjs`, `tests/core/`, `cv.html`, `cv.pdf`
**Rules**: S3–S11 (data and CV).
- Germinator's `scenarios` is 1100. `cv.html` says «1.100 escenarios BDD» where it said «217 escenarios BDD»; rebuild `cv.pdf` with `npm run build:cv`, two A4 pages (`npm run check:cv`).
- Page data: this site 292, 163 commits, the `acceptance-mutate` row third, after `mutate`; the usage rows ordered from the largest count down (Germinator, Tareas Hogar, this site, Mate, bdd-pipeline).

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: S1–S11.

## ui
**Allowed edits**: `assets/site/bdd-logo.svg`, `assets/site/bdd-logo-light.svg`, `tests/ui/`, `e2e/online-cv.mjs`, `src/ui/`
**Rules**: S1, S2 (the files), and whatever the new counts change on screen; `npm run fit` at every R14 size in both languages.
- Copy the two files verbatim from bdd-pipeline `docs/assets/` at 6c8fe4c (`logo.svg` → `bdd-logo.svg`, `logo-light.svg` → `bdd-logo-light.svg`).
