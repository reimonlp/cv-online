# Package: tareas-hogar-page

Tareas Hogar gets the third project page, at `/tareas-hogar/`, built from the same template as bdd-pipeline's and Germinator's. Its panel trades the repository link for a "Ver el proyecto en detalle →" button; only the page links the repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-tareas-hogar/` (built site), its diff `tmp/muestra-tareas-hogar.diff` and shell `tmp/muestra-tareas-hogar.shell.html`; screenshots `tmp/th-1440.png`, `tmp/th-1440-b.png`, `tmp/th-1440-c.png`, `tmp/th-1440-d.png`, `tmp/th-390.png`, `tmp/th-390-b.png`. The approval added section "04 · La app" with the three captures.

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamos la pagina de tareas hogar»
- L2 (2026-12-17): design gate approval, verbatim: «aprobado, el link a github queda solo en la página, quiero captura del historial tmb»

## Specs

- **S1** (§4 R50): «The Tareas Hogar project page is the third one, at `reimon.dev/tareas-hogar/`»
- **S2** (§4 R50): «It is dark in the palette of the Tareas Hogar panel: a deep green #0b221a ground with a #26543e glow (a shade under the panel's #2b5c45, so the sage accent reaches 4.5 to 1 on it), the sage accent #9ed0b4»
- **S3** (§4 R50): «**Title and description**: "Tareas Hogar — reimon.dev"»
- **S4** (§4 R50): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#neurohogar`»
- **S5** (§4 R50): «**Page header**: the panel's label (R31) with "Software" in the chapter colour (R4); the title `h1` "Tareas Hogar", with no logo»
- **S6** (§4 R50): «**Tareas Hogar figures**, four, laid out as R48's»
- **S7** (§4 R50): «**Seven sections**, each with a number and name line and a heading»
- **S8** (§4 R50): «**Research rules**»
- **S9** (§4 R50): «**How it works**: four numbered steps, each with its lead in bold»
- **S10** (§4 R50): «**Tareas Hogar screens**: the panel's three captures in the Android phone, each with a title and a line»
- **S11** (§4 R50): «**Evolution**: six rows, each a date in code and a line»
- **S12** (§4 R50): «**Tareas Hogar scenarios by area**»
- **S13** (§4 R50): «**Tareas Hogar stack**»
- **S14** (§4 R50): «**Tareas Hogar contact**»
- **S15** (§4 R50): «**Tareas Hogar links**: six anchors»
- **S16** (§4 R50): «**Tareas Hogar print**»
- **S17** (§4 R41): «Under the tags, the panel's one link leads to the project page (R50)»
- **S18** (§4 R41): «The panel no longer links or shows its repository address: the project page links it (R50).»
- **S19** (§1 R5): «The page therefore has 8 links that lead outside the site.»
- **S20** (§4 R48): «"verified Gherkin scenarios across 5 projects"»

## Decisions

- D1 (2026-12-17, user): «el link a github queda solo en la página»: the panel shows the detail button and no repository link; the page's header links the repository.
- D2 (2026-12-17, user): «quiero captura del historial tmb»: section "04 · La app" shows the three captures (pending, task panel, history), as Germinator's app section.
- D3 (2026-12-17, orchestrator): the detail button is filled with the panel's sage #9ed0b4, as Germinator's is filled with its panel's green.

## Artifacts

- Gherkin: `features/tareas-hogar-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16), new, 30 scenarios. `features/tareas-hogar-panel.feature` (S17, S18): Tareas Hogar panel 8 and 9 new. `features/delivery.feature` (S17, S19): Delivery 1 loses the Tareas Hogar row, Delivery 8 counts 8 links and lists Tareas Hogar, the printed pieces name the detail link. `features/screen-sizes.feature` (S17): Screen sizes 3 is the detail link. `features/language.feature`: Language 7 loses the repository address row. `features/project-page.feature` (S20): the three project pages, 2.493 and "This site" 363. `features/bdd-pipeline-panel.feature` (S19): bdd-pipeline panel 8 counts 8 links.
- QA: `qa/online-cv.md` new Flow 37; Flows 6, 9, 10 and 32 lose the repository link; Flow 35 the counts.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 1, Tareas Hogar page 2, Tareas Hogar page 3, Tareas Hogar page 5, Tareas Hogar page 28, Tareas Hogar page 29; QA Flow 37
- S2: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 4; QA Flow 37
- S3: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 6; QA Flow 37
- S4: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 7, Tareas Hogar page 8; QA Flow 37
- S5: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 9, Tareas Hogar page 10, Tareas Hogar page 11; QA Flow 37
- S6: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 12, Tareas Hogar page 23; QA Flow 37
- S7: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 13, Tareas Hogar page 14, Tareas Hogar page 15; QA Flow 37
- S8: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 15, Tareas Hogar page 16; QA Flow 37
- S9: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 17; QA Flow 37
- S10: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 18, Tareas Hogar page 19; QA Flow 37
- S11: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 20, Tareas Hogar page 21; QA Flow 37
- S12: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 15, Tareas Hogar page 22, Tareas Hogar page 23, Tareas Hogar page 24; QA Flow 37
- S13: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 15, Tareas Hogar page 25; QA Flow 37
- S14: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 26; QA Flow 37
- S15: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 11, Tareas Hogar page 27; QA Flow 37
- S16: `acceptance/generated/tareas-hogar-page.acceptance.test.ts` — Tareas Hogar page 30; QA Flow 37
- S17: `acceptance/generated/tareas-hogar-panel.acceptance.test.ts` — Tareas Hogar panel 8, Tareas Hogar panel 9; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 3; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 37
- S18: `acceptance/generated/tareas-hogar-panel.acceptance.test.ts` — Tareas Hogar panel 8; QA Flow 37
- S19: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 1, Delivery 8; `acceptance/generated/bdd-pipeline-panel.acceptance.test.ts` — bdd-pipeline panel 8; QA Flow 10
- S20: `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2, Project page 17, Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `tareas-hogar/index.html`, `cv.html`, `cv.pdf`
**Rules**: S1–S20, the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-tareas-hogar.diff` shows, plus section 04 (the three captures); the captures reuse the panel's `shots`; the first figure and section 06's heading read the panel's `scenarios`.
- The panel: `page` to `tareas-hogar/` replaces `link`; R5's public links drop the repository from the portfolio (`PUBLIC_LINKS` keeps what the page uses).
- "Este sitio" counts 363.
- The core gate runs the ui suite: the shell `tareas-hogar/index.html` comes with the data (the build copies one shell per page), and the template tests that pin the panel's repository link change in the same commit.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` (`<page>`) gain the Tareas Hogar subject; the Germinator-only steps that Tareas Hogar repeats (figures, app screens, area rows, the section link, the detail link) take the page's name.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `tareas-hogar/`
**Rules**: S1–S20; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 9, 10, 11, 32, 35, 36 and 37.
- The palette and the stones behind the header as in the sample (`tmp/muestra-tareas-hogar.diff`); three app screens in a row from 720px; the evolution dates in a 96px column from 720px.
- The panel's detail button is filled with its sage, as Germinator's.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures; every page's area rows add up to its panel's badge; every panel with a page links to it and to no repository the page links.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/core/rules.mjs`; `features/tareas-hogar-page.feature`, `features/tareas-hogar-panel.feature`, `features/delivery.feature`, `features/screen-sizes.feature`, `features/language.feature`, `features/project-page.feature`, `features/bdd-pipeline-panel.feature`.

## qa
New or changed flows: Flow 37 (new), Flows 6, 9, 10 and 32 (the repository link out of the portfolio), Flow 35 (the counts 363 and 2.493).

### QA result (2026-12-18)
- `npm run qa`: 37 flows, all OK. Flow 37 walks the Tareas Hogar page: its palette (#0b221a, the #26543e glow, the sage #9ed0b4) and stones, the panel's sage button and the way back, every text in both languages, the six anchors with only the repository in a new tab, the bars over 173 adding up to 889, the layout from 360x640 to 1920x1080, 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6, 7, 9, 10, 17 and 32 follow the detail button instead of the repository link; Flow 10 counts 8 links out; Flow 11 ships `tareas-hogar/`; Flow 35 counts 363 and 2.493.
- By eye at 1440x900 and 390x844: the page's header with the stones behind the phone, the three screens in a row, the panel's sage button where the repository address was.
