# Package: curso-inicial-page

Curso Inicial 2022 gets the sixth project page, at `/curso-inicial/`, built from the same template as the other five. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-curso-inicial.diff` (its shell `curso-inicial/index.html` included, also at `tmp/muestra-curso-inicial-shell.html`); screenshots `tmp/ci-1440.png`, `tmp/ci-1366.png`, `tmp/ci-1440-b.png` to `tmp/ci-1440-d.png`, `tmp/ci-390.png`, `tmp/ci-390-b.png`, `tmp/ci-panel.png` and `tmp/ci-panel-360.png`. The header shows the panel's capture of the original app in the site's window frame, wide beside the title from 960px; the usage section shows the panel's "Ingreso 2022" seal in a round frame.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de curso inicial»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, dejalo en 16 comisiones»

## Specs

- **S1** (§4 R53): «The Curso Inicial project page is the sixth one, at `reimon.dev/curso-inicial/`»
- **S2** (§4 R53): «It is dark in the palette of the Curso Inicial panel: a deep violet #16021f ground with a #6a1a86 glow and the gold accent #ffc50f»
- **S3** (§4 R53): «It does not link the app's repository, github.com/reimonlp/ingreso_info_unlp, nor any address outside the site.»
- **S4** (§4 R53): «**Title and description**: "Curso Inicial 2022 — reimon.dev" / "Intro Course 2022 — reimon.dev"»
- **S5** (§4 R53): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#curso-inicial`»
- **S6** (§4 R53): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Curso Inicial 2022" / "Intro Course 2022", with "2022" in the accent, with no logo»
- **S7** (§4 R53): «the panel's capture of the original app (R37) in the site's window frame with the header "Curso Inicial 2022 - UNLP Informática" (R43), described as in the panel, beside the title from 960px wide, up to 600px wide, and under the buttons below»
- **S8** (§4 R53): «**Curso Inicial figures**, four, laid out as R48's»
- **S9** (§4 R53): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R53): «**Curso Inicial problem**»
- **S11** (§4 R53): «**Curso Inicial usage**: four numbered steps, each with its lead in bold, the group code in monospace»
- **S12** (§4 R53): «the panel's seal in a round frame, with no window, described as in the panel: "Ingreso 2022" / "2022 intake"»
- **S13** (§4 R53): «**Curso Inicial rules**»
- **S14** (§4 R53): «**Curso Inicial pass**»
- **S15** (§4 R53): «**Curso Inicial stack**»
- **S16** (§4 R53): «**Curso Inicial contact**»
- **S17** (§4 R53): «**Curso Inicial links**: five anchors, all in the same tab»
- **S18** (§4 R53): «**Curso Inicial print**»
- **S19** (§4 R53): «**Curso Inicial panel**: under its lead, bullets and chips, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `curso-inicial/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT and Curso Inicial panels to their detail pages (R48, R49, R50, R51, R52, R53) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of the Curso Inicial `/curso-inicial/` (R53)»
- **S22** (§4 R37): «the panel's one link leads to its detail page (R53)»
- **S23** (§4 R48): «"2.580" / "2,580" with "escenarios Gherkin verificados en 5 proyectos"»
- **S24** (§4 R48): «"Este sitio" / "This site", 450»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code in its public repository github.com/reimonlp/ingreso_info_unlp, read with `gh`; nothing of it is copied into the site.
- D2 (2026-12-18, user): «Sin link»: neither the panel nor the page links the repository (R37 already removed the panel's link).
- D3 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the course and the app (16 groups, 5 weeks, 3 subjects, 2 modes), never students or visits counted.
- D4 (2026-12-18, user): L2: the page says "16 comisiones" / "16 groups", as the panel (R37), although the app's search accepts 80 group codes that share 16 timetables in blocks of five.
- D5 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's gold #ffc50f with dark text, as the other panels' buttons take their panel's accent; it fits at every R14 size with nothing else dropping (`tmp/ci-panel-360.png`).
- D6 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and jQuery, named in the app's README and templates, to the panel's Python, Flask, FullCalendar and JavaScript.

## Artifacts

- Gherkin: `features/curso-inicial-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22), new, 30 scenarios; the panel's detail link lives there. `features/intro-course-panel.feature` (S22): the panel's only link is its detail link. `features/project-page.feature` (S21, S23, S24): the six project pages, 2.580 and "This site" 450. `features/delivery.feature` (S19, S20): Curso Inicial links only its project page, and its detail link prints.
- QA: `qa/online-cv.md` new Flow 40; Flows 6 and 9 name the Curso Inicial detail link; Flow 10 and Flow 26 its one link; Flow 35 the counts and the six pages.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 1, Curso Inicial page 2, Curso Inicial page 3, Curso Inicial page 5, Curso Inicial page 26, Curso Inicial page 27; QA Flow 40
- S2: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 4, Curso Inicial page 27; QA Flow 40
- S3: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 25, Curso Inicial page 26; QA Flow 40
- S4: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 6; QA Flow 40
- S5: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 7, Curso Inicial page 8; QA Flow 40
- S6: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 9, Curso Inicial page 12; QA Flow 40
- S7: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 10, Curso Inicial page 11; QA Flow 40
- S8: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 13; QA Flow 40
- S9: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 14, Curso Inicial page 15; QA Flow 40
- S10: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 16; QA Flow 40
- S11: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 17, Curso Inicial page 18; QA Flow 40
- S12: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 19; QA Flow 40
- S13: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 16, Curso Inicial page 20, Curso Inicial page 21; QA Flow 40
- S14: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 16, Curso Inicial page 22; QA Flow 40
- S15: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 16, Curso Inicial page 23; QA Flow 40
- S16: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 24; QA Flow 40
- S17: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 12, Curso Inicial page 25; QA Flow 40
- S18: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 28; QA Flow 40
- S19: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 29, Curso Inicial page 30; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 40
- S20: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 29; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 10
- S21: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 40
- S22: `acceptance/generated/curso-inicial-page.acceptance.test.ts` — Curso Inicial page 29; `acceptance/generated/intro-course-panel.acceptance.test.ts` — Intro course panel 1; QA Flow 26
- S23: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17; QA Flow 35
- S24: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `curso-inicial/index.html`
**Rules**: S1–S24, the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-curso-inicial.diff` shows: the header capture is the panel's shot with the window caption "Curso Inicial 2022 - UNLP Informática" (frame `window`), and section 02 reuses the panel's seal (frame `avatar`).
- The panel gains `page` to `curso-inicial/`; it had no outside link, so R5's count stays 8.
- "Este sitio" counts 450 and the first figure 2.580.
- The core gate runs the ui suite: the shell `curso-inicial/index.html` comes with the data, in the same commit.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the Curso Inicial subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the negative lookaheads of `index.ts`); the new steps cover the header window with its untranslated header and no zoom button, its 600px cap, the round seal, the one monospace code, the cards, the pass items, the panel's only link and the printed window and seal.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `curso-inicial/`
**Rules**: S1–S24; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 9, 10, 11, 26, 35, 36, 37, 38, 39 and 40.
- The palette, the wide header window, the seal and the cards as in the sample (`tmp/muestra-curso-inicial.diff`); the panel's button in its gold.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures, photos or seal; every panel with a page links to it; a page that links no repository links nothing outside the site but the mail.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/curso-inicial-page.feature`, `features/intro-course-panel.feature`, `features/project-page.feature`, `features/delivery.feature`.

## qa
New or changed flows: Flow 40 (new), Flows 6 and 9 (the Curso Inicial detail link), Flows 10 and 26 (its one link), Flow 35 (the counts 450 and 2.580, the six pages).

### QA result (2026-12-18)
- `npm run qa`: 40 flows, all OK. Flow 40 walks the Curso Inicial page: its palette (#16021f, the #6a1a86 glow, the gold #ffc50f), the panel's gold detail button as its only link at every size with the panel still on one screen, and the way back; every text in both languages; the calendar capture in its Linux-style window with its caption; the round seal beside or under the steps; the cards in one or two columns; no repository linked or named; the layout from 360x640 to 1920x1080; 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6, 9 and 10 print and link the Curso Inicial detail button; Flow 11 ships `curso-inicial/`; Flow 26 finds the panel's one link and reaches it by Tab; Flow 35 counts 450 and 2.580.
- By eye at 1440x900, 768x1024 and 390x844: the calendar beside the title on the desktop and under the buttons on tablet and phone; on the panel at 390px the capture narrows to 300px so the gold button fits on one screen.
