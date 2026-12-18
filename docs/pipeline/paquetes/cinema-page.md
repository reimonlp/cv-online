# Package: cinema-page

Cinema CEFI gets the seventh project page, at `/cinema/`, built from the same template as the other six. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-cinema.diff` (its shell `cinema/index.html` at `tmp/muestra-cinema-shell.html`); screenshots `tmp/cin-1440.png`, `tmp/cin-390.png`, `tmp/cin-adv.png`, `tmp/cin-adv-390.png`, `tmp/cin-safety.png`, `tmp/cin-panel-390.png` and `tmp/cin-panel-1440.png`. The header shows the panel's capture of the week's results on a projection screen (a black bezel with the projector's glow, no window), wide beside the title from 960px; the usage section shows the panel's capture of the films up for the vote in the site's window frame headed "Cinema CEFI".

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina del siguiente proyecto, cinema cefi»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

- **S1** (§4 R54): «The Cinema CEFI project page is the seventh one, at `reimon.dev/cinema/`»
- **S2** (§4 R54): «It is dark in the palette of the Cinema CEFI panel: a midnight blue #050915 ground with a #14244f glow and the amber accent #ffc65c»
- **S3** (§4 R54): «It does not link or name the app's repository, which is private (R5), nor any address outside the site.»
- **S4** (§4 R54): «**Title and description**: "Cinema CEFI — reimon.dev"»
- **S5** (§4 R54): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#cinema`»
- **S6** (§4 R54): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Cinema CEFI", with "CEFI" in the accent, with no logo»
- **S7** (§4 R54): «the panel's capture of the week's results (R17) on a projection screen, a black bezel with the projector's glow and no window, phone or television around it, described as in the panel, beside the title from 960px wide, up to 600px wide, and under the buttons below»
- **S8** (§4 R54): «**Cinema CEFI figures**, four, laid out as R48's»
- **S9** (§4 R54): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R54): «**Cinema CEFI problem**»
- **S11** (§4 R54): «**Cinema CEFI voting**: four numbered steps, each with its lead in bold and no monospace text»
- **S12** (§4 R54): «**Cinema CEFI films window**»
- **S13** (§4 R54): «**Cinema CEFI rules**»
- **S14** (§4 R54): «**Cinema CEFI pass**»
- **S15** (§4 R54): «**Cinema CEFI stack**»
- **S16** (§4 R54): «**Cinema CEFI contact**»
- **S17** (§4 R54): «**Cinema CEFI links**: five anchors, all in the same tab»
- **S18** (§4 R54): «**Cinema CEFI print**»
- **S19** (§4 R54): «**Cinema CEFI panel**: under its lead, chips and three thumbnails, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `cinema/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT, Curso Inicial and Cinema CEFI panels to their detail pages (R48, R49, R50, R51, R52, R53, R54) lead inside the site and do not count among them.»
- **S21** (§1 R24): «the Cinema CEFI detail link (R54)»
- **S22** (§1 R18): «the one of Cinema CEFI `/cinema/` (R54)»
- **S23** (§2): «three more pages to enlarge and the button that leads to its detail page, R54»
- **S24** (§4 R48): «"2.610" / "2,610" with "escenarios Gherkin verificados en 5 proyectos"»
- **S25** (§4 R48): «"Este sitio" / "This site", 480»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code in its private repository, read with `gh`; nothing of it is copied into the site, and its credentials were not opened.
- D2 (2026-12-18, user): «Sin link»: neither the panel nor the page links or names the repository; it is private (R5).
- D3 (2026-12-18, user): «Sin cifras de uso»: the figures are rules of the vote (3 votes a week, 1 per film, a 3-place podium, 1 screening a week), never votes or voters counted.
- D4 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's amber #ffc65c with dark text, as the other panels' buttons take their panel's accent; `npm run fit` passes at every R14 size with the button in (`tmp/cin-panel-390.png`).
- D5 (2026-12-18, orchestrator): the header capture is the panel's projected results (its `app` capture), on a projection screen like the panel's; section 02 shows the films capture, which reads at 250px where the single film page does not (`tmp/cin-adv.png`).
- D6 (2026-12-18, orchestrator): the stack chips add Jinja, Trello and Bootstrap, used by the app's code and templates, to the panel's Python, Flask, SQLite and Google OAuth.
- D7 (2026-12-18, orchestrator): the rules section states the rules the app's own rules page and code enforce (the Thursday-to-Wednesday week, three votes one per film, 2nd and 3rd carrying over, weeks with no screening); the tie-break rule is left out, as the code orders ties by insertion rather than voiding the last vote.

## Artifacts

- Gherkin: `features/cinema-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23), new, 30 scenarios; the panel's detail link, its only link, lives there. `features/project-page.feature` (S22, S24, S25): the seven project pages, 2.610 and "This site" 480. `features/delivery.feature` (S19, S20): Cinema CEFI links only its project page, and its detail link prints.
- QA: `qa/online-cv.md` new Flow 41; Flows 6 and 9 name the Cinema CEFI detail link; Flow 10 its one link; Flow 35 the counts and the seven pages.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 1, Cinema CEFI page 2, Cinema CEFI page 3, Cinema CEFI page 5, Cinema CEFI page 26, Cinema CEFI page 27; QA Flow 41
- S2: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 4, Cinema CEFI page 27; QA Flow 41
- S3: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 25, Cinema CEFI page 26; QA Flow 41
- S4: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 6; QA Flow 41
- S5: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 7, Cinema CEFI page 8; QA Flow 41
- S6: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 9, Cinema CEFI page 12; QA Flow 41
- S7: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 10, Cinema CEFI page 11; QA Flow 41
- S8: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 13; QA Flow 41
- S9: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 14, Cinema CEFI page 15; QA Flow 41
- S10: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 16; QA Flow 41
- S11: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 17, Cinema CEFI page 18; QA Flow 41
- S12: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 19; QA Flow 41
- S13: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 16, Cinema CEFI page 20, Cinema CEFI page 21; QA Flow 41
- S14: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 16, Cinema CEFI page 22; QA Flow 41
- S15: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 16, Cinema CEFI page 23; QA Flow 41
- S16: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 24; QA Flow 41
- S17: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 12, Cinema CEFI page 25; QA Flow 41
- S18: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 28; QA Flow 41
- S19: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 29, Cinema CEFI page 30; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 41
- S20: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 29; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 10
- S21: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 29; QA Flows 6 and 41
- S22: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 41
- S23: `acceptance/generated/cinema-page.acceptance.test.ts` — Cinema CEFI page 29; QA Flow 41
- S24: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17; QA Flow 35
- S25: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `cinema/index.html`
**Rules**: S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25; the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-cinema.diff` shows: the header capture is the panel's `app` (the projected results, frame `screen`), and section 02 the panel's films shot in the window frame captioned "Cinema CEFI".
- The panel gains `page` to `cinema/`; it had no outside link, so R5's count stays 8.
- "Este sitio" counts 480 and the first figure 2.610.
- The core gate runs the ui suite: the shell `cinema/index.html` comes with the data, in the same commit.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the Cinema CEFI subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the negative lookaheads of `index.ts`); the new steps cover the projection screen (no window header, no zoom button, the 600px cap, beside or under the title), the films window beside or under the steps, steps with no monospace, the cards, the pass items, the panel's only link and the printed screen and window.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `cinema/`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 7, 9, 10, 11, 17, 35, 36, 37, 38, 39, 40 and 41.
- The palette, the wide projection screen, the films window and the cards as in the sample (`tmp/muestra-cinema.diff`); the panel's button in its amber.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures (its `app` capture included), photos or seal; every panel with a page links to it; a page that links no repository links nothing outside the site but the mail.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/cinema-page.feature`, `features/project-page.feature`, `features/delivery.feature`.

## qa
New or changed flows: Flow 41 (new), Flows 6 and 9 (the Cinema CEFI detail link), Flow 10 (its one link), Flow 35 (the counts 480 and 2.610, the seven pages).

### QA result (2026-12-18)
- `npm run qa`: 41 flows, all OK. Flow 41 walks the Cinema CEFI page: its palette (#050915, the #14244f glow, the amber #ffc65c), the panel's amber detail button as its only link at every size with the panel still on one screen, and the way back; every text in both languages; the projected results on their screen with no window, beside the title from 960px and at most 600px wide; the films capture in its Linux-style window headed "Cinema CEFI" beside or under the steps; no monospace in the steps; the cards in one or two columns; no repository linked or named; the layout from 360x640 to 1920x1080; 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6, 9 and 10 measure, print and link the Cinema CEFI detail button; Flow 11 ships `cinema/`; Flow 35 counts 480 and 2.610.
- By eye at 960x900, 1280x720, 1440x900, 768x1024, 390x844 and the panel at 360x640: from 960px to 1199px the screen's column narrows to 440px and the screen starts level with the title, so "Cinema" never runs under it; below 960px the screen and the films window sit under their text.
