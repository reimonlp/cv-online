# Package: curso-page-flow

The Curso Inicial page (R53) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the third of the eight pages left by project-pages-flow (D3 there), after Germinator and Centro de Estudiantes, each a feature of its own.

The implementation is already on the integration branch (`5c1fb14` feat(pages)), built from the approved design gate sample (screenshots in the sample worktree's `tmp/curso-flow/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R53, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified while centro-page-flow is implemented (`bdd-pipeline next --especificacion`); its implementation starts after centro-page-flow's sync.

What changed (see `src/ui/project.mjs` `cursoLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Curso Inicial page (`main.month-page`): the page is the panel's month. The hero, as the panel: the copy (label, title `h1` "Curso Inicial" with "2022" in yellow on its own line, pitch, two buttons) and the window with the original timetable and the panel's round seal "Ingreso 2022" over its corner, over the panel's ghost "16"; the window at the right from 960px and on top below, as on the panel. Under it the panel's crimson band, tilted and edge to edge, holds the four figures as running text, each number in gold before its words, with no box around any figure (D7). The story runs as the course's five weeks: each section a week row with its week and date in the gutter ("SEM 1 · 1/2" to "SEM 5 · 28/2", "WK" in English) and the month's grid lines, its name without its number and its heading in the cell. How it is used: the four steps as the calendar's events, the app's blue with white text (one under the other below 720px, two by two from 720px, four in a row from 960px). The rules: the four cards as the cells of one week (two by two, four in a row from 960px). From the code to the calendar: one pass of four numbered steps, arrows between them from 960px. The stack. Then the contact.
- Transition: the shared names are the window, the seal, the title, the label and the ghost "16", and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «curso inicial» (after being asked which page to sample while Centro de Estudiantes is implemented).
- L2 (2026-12-20): after the sample was shown, verbatim: «se aprueba todo»
- L3 (2026-12-20): while the Turnero sample was shown, verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras», and, asked whether to redo every page without the boxes: «si»
- L4 (2026-12-20): acceptance found white on #3a87d8 at 3.73 to 1, under R11's 4.5; asked how to solve it, the user chose «Azul un poco más oscuro».

## Decisions

- D1 (2026-12-20, usuario): «curso inicial» (L1): the Curso Inicial page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «se aprueba todo» (L2): the approved sample is the design, the page as the panel's month, with its own transition (R59).
- D3 (2026-12-20, usuario, with the sample): the week labels of the gutter ("SEM 1 · 1/2" … "SEM 5 · 28/2", "WK 1 · 1/2" … in English) are page data of `src/core` in both languages, not text of `src/ui`; the sample writes them in `cursoLayout` and core moves them. They are decoration, hidden from screen readers. The sample said so when it was shown and was approved with it.
- D4 (2026-12-20, usuario, with the sample): the panel's round seal moves to the hero, over the window's corner as on the panel, and the "how it is used" section no longer shows it. The sample said so when it was shown and was approved with it.
- D5 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R53 has a print clause for the page, it is withdrawn, as R49's and R56's were. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»; centro-page-flow D5).
- D6 (2026-12-20, orchestrator): core may add `curso-inicial` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and centro-page-flow D6.
- D7 (2026-12-20, usuario): L3: the four figures keep their facts and their tilted crimson band, but run as text, each number in gold before its words, wrapping as text does; no figure sits in a box, card or grid cell, so the band has no two-by-two or four-in-a-row layout. The sample shows it (commit 7fb513b). Changes S8, Curso Inicial page 32 and Flow 40 step 4.
- D8 (2026-12-20, usuario): L4: the usage events take #2f76c2 (white text 4.68 to 1) instead of the app's #3a87d8, so R11 holds with no exception. Changes S12, Curso Inicial page 35, Flow 40 step 6 and, for ui, `.ci-events li`'s background.

## Specs

- **S1** (§2 Project page (definition), D1, D2): «Five of them share R48's template; the Germinator, reiBOT, Curso Inicial, Pyzza! and Centro de Estudiantes pages have a layout of their own (R49, R52, R53, R55, R56) and travel to and from their panels with a view transition (R59)»
- **S2** (R48 Content as data, D1, D2): «the Curso Inicial page (R53), the Pyzza! page (R55) and the Centro de Estudiantes page (R56): their»
- **S3** (R53 (intro), D2): «except that its layout is its own and not the template's: the page is the panel's month, with no numbered sections, and it continues the look of its panel (R37).»
- **S4** (R53 (intro), D2): «It travels to and from its panel with a view transition (R59).»
- **S5** (R53 page header, D2, D4): «with "2022" in the accent on a line of its own»
- **S6** (R53 page header, D2, D4): «the window is at the right of the copy from 960px wide and on top of it below»
- **S7** (R53 page header, D4): «with the panel's round seal "Ingreso 2022" / "2022 intake" over the window's corner, both over the panel's ghost "16" in gold, decorative and hidden from assistive technology»
- **S8** (R53 figures, D2, D7): «on the panel's crimson band (#8d1230): a band tilted as the panel's and painted edge to edge under the hero, with the four figures in it as running text, each number in the gold accent before its words and wrapping as text does, with no box, card or grid cell around any figure»
- **S9** (R53 sections, D2): «each with a name line, without its number, and a heading»
- **S10** (R53 sections, D2, D3): «The story runs as the course's five weeks: each section is a week row of a month's grid, with its week and its date in the gutter at the left, in monospace»
- **S11** (R53 sections, D3): «The week labels are data of `src/core` in both languages, not text of the layout, and are decoration, hidden from assistive technology.»
- **S12** (R53 usage, D2, D4): «They are the calendar's events, each a block in the app's blue, darkened to #2f76c2 (D8), with white text, one under the other below 720px, two by two from 720px and four in a row from 960px. The section no longer shows the seal: it is in the hero.»
- **S13** (R53 rules, D2): «as the cells of one week: two by two below 960px and four in a row from 960px»
- **S14** (R53 pass, D2): «four numbered items in one pass, each a title and a line, with an arrow between one and the next from 960px, where they are four in a row, and one under the other below»
- **S15** (R59 (intro), D2): «The Germinator, reiBOT, Curso Inicial, Pyzza! and Centro de Estudiantes pages»
- **S16** (R59 Shared elements, D2): «Curso Inicial's window, seal, title, label and ghost "16", Pyzza!'s costing window»
- **S17** (R59 Shared elements, D2): «as do Curso Inicial's figures band and its weeks»
- **S18** (R59 The other pages, D2): «the other five project pages»
- **S19** (§6 Project pages, D2): «Five use R48's template, with numbered sections; the Germinator page (R49), the reiBOT page (R52), the Curso Inicial page (R53), the Pyzza! page (R55)»

D5 withdraws R53's print clause and adds none; D6 is a change to `acceptance/oracle.ts`, not to the spec.

## Artifacts

- Gherkin: `features/curso-inicial-page.feature` (S3, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S19), changed: 9 ("2022" in the title on a line of its own), 10 (the window at the right of the copy from 960px and on top of it below; sizes across 960px), 14 (section names without numbers), 21 (the cards two by two below 960px and four in a row from 960px); new 31 (the panel's seal over the window's corner, the window and the seal over the gold ghost "16", the ghost hidden from assistive technology, section 02 with no seal), 32 (the figures on the tilted crimson band edge to edge under the hero, as running text with no box around any figure, D7), 33 (each section a week row, its week label in monospace in the gutter, from the page data, hidden from assistive technology; one row per section and language), 34 (the month's grid lines between the rows; the gutter 64px below 720px and 110px from 720px), 35 (the steps as blue events with white text: one, two and four columns across 720px and 960px), 36 (the pass four in a row with three arrows from 960px, one column with no arrows below); retired 11 (the window at most 600px wide, no longer in R53), 19 (the seal in section 02, D4) and 28 (print, D5); `features/view-transition.feature` (S4, S15, S16, S17, S18), Curso Inicial rows added to 1 to 10 (panel `#curso-inicial`; shared window, seal, title, label, ghost "16"), dropped from 11 (now the other five pages), and added to 13 (figures band, week row not shared); `features/project-page.feature` (S1, S2, S3, S19), 51: the Curso Inicial row moves to its own layout. Retired indices are not reused. The scenarios this package touches carry its `@s` tags.
- QA: `qa/online-cv.md` Flow 40 rewritten to the month layout (sizes line gains 719x900 and 720x900; steps 3 to 8, 11 and 12; step 13, print, removed by D5); Flow 47 new step 3c (the Curso Inicial transition both ways), step 5 (five plain pages) and step 6 (Curso Inicial's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name the Curso Inicial page too; Flow 44's example name line gains "Cómo se usa".

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 51»
- S3: project-page «Project page 51»; curso-inicial-page «Curso Inicial page 14»
- S4: view-transition «View transition 2», «View transition 5»
- S5: curso-inicial-page «Curso Inicial page 9»
- S6: curso-inicial-page «Curso Inicial page 10»
- S7: curso-inicial-page «Curso Inicial page 31»
- S8: curso-inicial-page «Curso Inicial page 13», «Curso Inicial page 32»
- S9: curso-inicial-page «Curso Inicial page 14», «Curso Inicial page 15»
- S10: curso-inicial-page «Curso Inicial page 33», «Curso Inicial page 34»
- S11: curso-inicial-page «Curso Inicial page 2», «Curso Inicial page 33»
- S12: curso-inicial-page «Curso Inicial page 31», «Curso Inicial page 35»
- S13: curso-inicial-page «Curso Inicial page 21»
- S14: curso-inicial-page «Curso Inicial page 22», «Curso Inicial page 36»
- S15: view-transition «View transition 1», «View transition 2», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S16: view-transition «View transition 2», «View transition 3»
- S17: view-transition «View transition 13»
- S18: view-transition «View transition 11»
- S19: project-page «Project page 51»; curso-inicial-page «Curso Inicial page 14»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S2, S3, S11, S19.
- `OWN_LAYOUTS` already holds `curso-inicial` (sample `5c1fb14`), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` (around line 639) still expects `['germinator', 'reibot', 'pyzza']` and 7 template pages, and follows (in the main checkout; centro-page-flow adds `centro-estudiantes` in its worktree, so expect both after its sync). Its comment gains R53.
- D3: the week labels of the gutter ("SEM 1" … "SEM 5" with "1/2", "7/2", "14/2", "21/2", "28/2"; "WK 1" … in English) move from `cursoLayout` (`src/ui/project.mjs`: the `WEEKS` list and `language === 'es' ? 'SEM' : 'WK'`) into the Curso Inicial page data of `src/core/pages.mjs` (`cursoInicialPage`), in both languages, for instance one label per section. Curso Inicial page 33 (the label is the page data's) and 2 catch it. ui then reads it from the data.
- D6: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `curso-inicial`, nothing else of that file.
- The ui tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts` `SHARED` gains `Curso Inicial`: window (`#curso-inicial .browser` / `.ci-window .browser`), seal (`.seal` / `.ci-seal`), title (`h2` / `h1`), label (`.eyebrow` / `.ci-hero .kicker`), ghost "16" (`.ghost` / `.ci-ghost`), in that order (as `src/ui/styles.css` names them, `ci-window`, `ci-seal`, `ci-title`, `ci-kicker`, `ci-ghost`). `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `curso-inicial` (core does it first, D6).
- The Curso Inicial steps of `acceptance/steps/project.ts` that read the template's pieces follow the month: the accent of Curso Inicial page 4 (it reads `.figures dt` and `.num`, which the month no longer has) and the `mono` of its `SUBJECTS` entry (`main .num`), for Curso Inicial page 3; the section lookups of the steps of sections 02 to 05 (steps, cards, items, chips, bodies) on the `ci-week` parts.
- Existing forms now called for Curso Inicial (no new code beyond the maps above, unless specific to another page): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, every view-transition form with `Curso Inicial` and `#curso-inicial`; `no <piece> of the <project> project page carries a transition name` gains Curso Inicial's `figures band` and `week row`; `the <project> project page is laid out in <layout>` for Project page 51.
- New step forms:
  - `"2022" in the title of the Curso Inicial project page stands on a line of its own`
  - `the header window of the Curso Inicial project page sits <place> the copy` (`on top of`, `at the right of`)
  - `the header window of the Curso Inicial project page carries the panel's seal "<seal>" over its corner`
  - `the header window and the seal of the Curso Inicial project page stand over the ghost "16" in the gold #ffc50f`
  - `the ghost "16" of the Curso Inicial project page is hidden from assistive technology`
  - `section 02 of the Curso Inicial project page shows no seal`
  - `the figures of the Curso Inicial project page stand on a tilted band in the crimson #8d1230, painted edge to edge under the hero`
  - `the figures of the Curso Inicial project page run as text, each number in the gold #ffc50f before its words` (each figure an inline run in `.ci-header`, its number a gold `b`; D7)
  - `no figure of the Curso Inicial project page sits in a box of its own` (no figure has a border, background or box of its own; D7)
  - `section <section> of the Curso Inicial project page is a week row, with its name line and its heading in its cell`
  - `the week label of section <section> of the Curso Inicial project page reads "<week>" in monospace, in the gutter at the left of its cell`
  - `the week label of section <section> of the Curso Inicial project page is the <language> week label of its page data in src/core`
  - `the week label of section <section> of the Curso Inicial project page is hidden from assistive technology`
  - `a grid line of the month runs between each week row of the Curso Inicial project page and the next`
  - `the gutter of the Curso Inicial project page is <gutter> pixels wide`
  - `every step of section 02 of the Curso Inicial project page is a block in the blue #2f76c2 with white text`
  - `the steps of section 02 of the Curso Inicial project page are in <columns> columns`
  - `the items of section 04 of the Curso Inicial project page are in <columns> columns`
  - `<arrows> arrows show between the items of section 04 of the Curso Inicial project page`
- Retired step forms with nothing left to call them: `the header window of the Curso Inicial project page sits <place> the title`, `… is at most <n> pixels wide`, `the seal of the Curso Inicial project page sits <place> the steps`, `the capture of the Curso Inicial project page is printed inside its window frame, with its header` and `the seal of the Curso Inicial project page is printed` (D5). `section 02 of the <page> project page shows the image "…" in a round frame…` keeps reiBOT (and the other `ROUND_PAGES`) as callers. Check that the generic print forms (`I print the <page> project page`, A4, every section printed whole, `<piece> … is not printed`) still have callers on other pages before touching them.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `curso-inicial/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 9, 11, 12, 16, 26, 40, 44, 46, 47 and 48.
- The layout and the transition are on master (`5c1fb14`). `cursoLayout` reads the week labels from the page data once core moves them (D3): no `WEEKS` list and no `language === 'es'` literal left.
- Transition: probe it with `node scripts/vt.mjs rate curso-inicial` and `node scripts/vt.mjs frames curso-inicial`. In the sample the forward transition ran only 2 of 5 headless runs at 20 ms (back 5/5), more skips than the other pages: measure it with `node scripts/vt.mjs rate curso-inicial --runs 20 --latency 20` and look for a cause (the large timetable image of the window, the seal) before accepting it as the usual headless race; report the rate either way.
- Check against the scenarios: the window at the right of the copy exactly from 960px (Curso Inicial page 10); the band painted edge to edge with no horizontal scroll at any size (32 and Flow 40 step 11); the gutter 64px / 110px across 720px (34); the events one, two and four columns across 720px and 960px (35); the cards two by two below 960px (21); the pass's arrows only from 960px (36); the white text on the blue events reaching 4.5 to 1 (27). D4: section 02 shows no seal. D5: no print rule of its own is needed for this page.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!, Centro de Estudiantes after its sync, Curso Inicial) or rendered by the template, and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; no text of `cursoLayout` is a literal in one language (D3: the week labels are page data, one per section, in both languages); the page's figures and the panel's seal come from `src/core` data, not from `src/ui`; the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/curso-inicial-page.feature`, `features/view-transition.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 40 (rewritten: the page reading as the panel's month, the window with its seal over the ghost switching across 960px, the tilted crimson band painted edge to edge with no sideways scroll, the week rows with their gutter labels and grid lines, the blue events across 720px and 960px, the rules as one week's cells, the pass's arrows from 960px); Flow 47 step 3c (new: the five Curso Inicial elements travelling and resizing into the hero and back, with the simulated clock and screenshots at the start, middle and end; the band and the weeks fading, not travelling); Flows 16 and 48 (the Curso Inicial page added to the reduced-motion and first-frame checks); Flow 44 (the unnumbered name line under the top bar). No print step for this page (D5).
