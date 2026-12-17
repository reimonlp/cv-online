# Package: germinator-page

Germinator gets a detail page of its own at `reimon.dev/germinator/`, the second project page after bdd-pipeline's, and its panel gains the button that leads to it. Its stack says TypeScript where it said JavaScript, in the panel and the CV.

Approved visual direction: the sample built by `tmp/germinator-build.mjs` (page `tmp/germinator-sample/germinator/`, its `page.css`, and the panel in the sample's `src/`). Deviations decided while specifying, to keep R48's rules: the contact button shows the address, as on the bdd-pipeline page; the bdd-pipeline link of section 06 stands under the rows instead of inside the lead, so it has a 44px touch target (R10).

The repository of Germinator is not linked or named: the user was asked and did not confirm it is public (R5).

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamosle una pagina de detalles a germinator tmb»
- L2 (2026-12-17): design gate approval of the sample, verbatim: «aprobado, implementalo y cambiá JavaScript por TypeScript»

## Specs

- **S1** (§2 Glossary): «they are `/bdd-pipeline/` (R48) and `/germinator/` (R49).»
- **S2** (§4 R48): «Two pages are built, `bdd-pipeline/` and `germinator/` (R49), and nothing links or announces one for another project.»
- **S3** (§4 R18): «the one of Germinator `/germinator/` (R49).»
- **S4** (§4 R41): «**Germinator**, three bullets, a plain list with no bold head»
- **S5** (§4 R41): «Its stack chips read "C++", "ESP32-C3", "PlatformIO", "Arch Linux ARM", "Gemini", "Python" and "TypeScript"»
- **S6** (§4 R41): «the panel's one link leads to the project page (R49): "Ver el proyecto en detalle →" / "See the project in detail →", to `germinator/`, in the same tab, drawn as a button filled with the panel's green #00d97a»
- **S7** (§4 R41): «it never drops (R24), prints (R7) and has a touch target of at least 44 by 44 pixels (R10).»
- **S8** (§4 R42): «Its Python chip stays and its JavaScript chip becomes TypeScript.»
- **S9** (§4 R48): «"Este sitio" / "This site", 328,»
- **S10** (§4 R49): «It follows every rule of R48 that is not about bdd-pipeline's own content»
- **S11** (§4 R49): «a near-black green #070b08 ground with a #12301f glow, the accent #38e28d»
- **S12** (§4 R49): «**Title and description**»
- **S13** (§4 R49): «**Back link**»
- **S14** (§4 R49): «**Page header**»
- **S15** (§4 R49): «**Germinator figures**»
- **S16** (§4 R49): «**Seven sections**»
- **S17** (§4 R49): «**Architecture**: three layers, from the interface down to the control board»
- **S18** (§4 R49): «**Heater cuts**»
- **S19** (§4 R49): «**Heater cycle**: under the cuts, a strip drawn to scale with four runs of 180 seconds and their 30-second pauses»
- **S20** (§4 R49): «**Advisor**: four numbered steps»
- **S21** (§4 R49): «**App screens**: four captures of the panel in the Android phone»
- **S22** (§4 R49): «**Scenarios by area**»
- **S23** (§4 R49): «**Germinator stack**»
- **S24** (§4 R49): «**Germinator contact**»
- **S25** (§4 R49): «**Germinator links**: six anchors, all in the same tab»
- **S26** (§4 R49): «The page does not link or name Germinator's repository.»
- **S27** (§4 R49): «**Germinator print**»

## Artifacts

- Gherkin: `features/germinator-page.feature` (S1, S2, S3, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27); `features/germinator.feature` (S3, S4, S5, S6, S7, S8, S10); `features/project-page.feature` (S2, S9); `features/delivery.feature` (S7).
- The tables of `features/germinator-page.feature` were written from the approved texts of R49. Scenario count of this site: 328 `Scenario` lines (292 before was one short, the logo scenario of bdd-refresh).
- QA: `qa/online-cv.md` Flow 36 (new), Flow 32 (steps 4 and 6), Flow 35 (the counts, the other project page).
- Not covered by Gherkin, by QA only: horizontal scroll at every size, how the leaf and the phones look.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 1; QA Flow 36
- S2: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 1, Germinator page 2; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 36
- S3: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 1; `acceptance/generated/germinator.acceptance.test.ts` — Germinator 9, Germinator 10; QA Flow 36
- S4: `acceptance/generated/germinator.acceptance.test.ts` — Germinator 5; QA Flow 32
- S5: `acceptance/generated/germinator.acceptance.test.ts` — Germinator 6; QA Flow 32
- S6: `acceptance/generated/germinator.acceptance.test.ts` — Germinator 9, Germinator 10; QA Flow 32
- S7: `acceptance/generated/germinator.acceptance.test.ts` — Germinator 9; QA Flow 32
- S8: `acceptance/generated/germinator.acceptance.test.ts` — Germinator 7; QA Flow 32
- S9: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17, Project page 40, Project page 41; QA Flow 35
- S10: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 2, Germinator page 3, Germinator page 5, Germinator page 6, Germinator page 32; `acceptance/generated/germinator.acceptance.test.ts` — Germinator 10; QA Flow 36
- S11: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 4; QA Flow 36
- S12: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 7; QA Flow 36
- S13: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 8, Germinator page 9; QA Flow 36
- S14: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 10, Germinator page 11, Germinator page 12; QA Flow 36
- S15: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 13, Germinator page 26; QA Flow 36
- S16: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 14, Germinator page 15, Germinator page 16; QA Flow 36
- S17: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 17, Germinator page 18, Germinator page 19; QA Flow 36
- S18: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 20; QA Flow 36
- S19: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 16, Germinator page 21; QA Flow 36
- S20: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 22; QA Flow 36
- S21: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 23, Germinator page 24; QA Flow 36
- S22: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 16, Germinator page 25, Germinator page 26, Germinator page 27; QA Flow 36
- S23: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 16, Germinator page 28; QA Flow 36
- S24: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 29; QA Flow 36
- S25: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 30; QA Flow 36
- S26: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 31; QA Flow 36
- S27: `acceptance/generated/germinator-page.acceptance.test.ts` — Germinator page 33; QA Flow 36

## core
**Allowed edits**: `src/core/`, `tests/core/`, `cv.html`, `cv.pdf`, `germinator/index.html`
**Rules**: S1–S6, S8, S9, and the data of S10–S26.
- The page is data in `src/core/pages.mjs`; the captures reuse the panel's `shots`; the first figure and section 06's heading read the panel's `scenarios`.
- `cv.html`: only Germinator's chip changes; rebuild `cv.pdf` (two A4 pages).
- The shell `germinator/index.html` comes with the data: the build copies one shell per page, so it cannot run without it.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The steps of `project.ts` that read a project page serve both pages; the Germinator-only ones read the DOM, never the code that renders it.

## ui
**Allowed edits**: `germinator/`, `src/ui/`, `src/project.mjs`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: S3, S6, S7, S10–S27; `npm run fit` at every R14 size in both languages.
- The page needs no case player: section 02 of bdd-pipeline is the only case.
