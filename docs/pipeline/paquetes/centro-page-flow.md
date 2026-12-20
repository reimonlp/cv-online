# Package: centro-page-flow

The Centro de Estudiantes page (R56) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the second of the eight pages left by project-pages-flow (D3 there), after Germinator, each a feature of its own.

The implementation is already on the integration branch (`637ee8a` feat(pages)), built from the approved design gate sample (screenshots in `tmp/centro-flow/`, tracking `odd/tasks/project-pages-flow.md` T4, L6); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R56, R59), `features/`, the acceptance steps, the unit tests and QA in line with it.

What changed (see `src/ui/project.mjs` `centroLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Centro de Estudiantes page (`main.poster-page`): the page is the panel's poster. The team photo spans the top, as on the panel (16:9 below 960px, 21:9 from 960px). Under it one band holds the copy (label, title `h1` with "Centro" / "Student" in the accent, pitch, two buttons) and, beside it from 960px and under it below, the panel's card of two figures: 61,92 % of the votes and +3.500 views, the two the panel shows. The story is a printed spread: a lilac rule over each section, its name without its number and its heading in the margin (sticky from 960px), its body beside them. The election is the night's count: each list's name and note, its share as large as a headline, its bar and its votes under it; the lead of +888 votes stands as a margin note under the count. The software section keeps its three cards, in one row from 720px. The open classes span the spread under their heading, five frames to a row from 960px. Then the contact.
- Transition: the shared names are the photo, the title, the label and the card of figures, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «vamos con el centro primero» (after being asked which of the seven pages to do next).
- L2 (2026-12-20): after the sample was shown, verbatim: «si, aprobado, seguí con el pipeline»

## Decisions

- D1 (2026-12-20, usuario): «vamos con el centro primero» (L1): the Centro de Estudiantes page is the next of the seven pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «si, aprobado, seguí con el pipeline» (L2): the approved sample is the design, the page as the panel's poster, with its own transition (R59).
- D3 (2026-12-20, usuario, with the sample): the word after each list's votes ("votos" / "votes") is page data of `src/core` in both languages, not text of `src/ui`; the sample writes it in `centroLayout` and core moves it. The sample said so when it was shown and was approved with it.
- D4 (2026-12-20, usuario, with the sample): the figure "1.670 votes for our list in 2023" is no card of its own on this page: the number shows as the votes under Franja Morada's bar, so the election does not repeat it. The hero card holds the panel's two figures (61,92 %, +3.500) and the election's margin note the lead (+888). The sample said so when it was shown and was approved with it.
- D5 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»). On the user's word, «arregla lo de r56», R56's "Centro de Estudiantes print" clause is withdrawn from the spec too, as R49's was.
- D7 (2026-12-20, orchestrator): core removes the 1.670 figure from the page data (D4, S6: it is no card of its own and its label is shown nowhere, so First frame 1 fails while the data holds it) and may edit `centroLayout` in `src/ui/project.mjs` only to read the data it changes: the figures without that entry, and `votesWord` (D3) instead of the literal. Why: the build breaks if the data and its one reader change apart; same kind of widening as D6.
- D8 (2026-12-20, orchestrator): the header card's two figures read the panel's lines, "de los votos en 2023" / "of the vote in 2023" and "vistas en clases abiertas" / "views on open classes" (R29, `src/core/panels.mjs`), so Centro de Estudiantes page 13 holds; R56, S5 and scenario 13 follow, and core changes those two labels in the page data of `src/core/pages.mjs`. Why: acceptance found the page's lines and the panel's could not both hold; the user chose the panel's ("Textos del panel").
- D6 (2026-12-20, orchestrator): core may add `centro-estudiantes` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and project-pages-flow L7 («Ampliar a core»).

## Specs

- **S1** (§2 Project page (definition), D1, D2): «Six of them share R48's template; the Germinator, reiBOT, Pyzza! and Centro de Estudiantes pages have a layout of their own (R49, R52, R55, R56) and travel to and from their panels with a view transition (R59)»
- **S2** (R48 Content as data, D1, D2): «which are the Germinator page (R49), the reiBOT page (R52), the Pyzza! page (R55) and the Centro de Estudiantes page (R56): their»
- **S3** (R56 (intro), D2): «except that its layout is its own and not the template's: the page is the panel's poster, with no numbered sections, and it continues the look of its panel. It is dark in the palette of the Student Union panel»
- **S4** (R56 (intro), D2): «It travels to and from its panel with a view transition (R59). The election figures»
- **S5** (R56 page header, D2, D4): «the panel's team photo, described as "El equipo de Franja Morada frente a la Facultad de Informática" / "The Franja Morada team in front of the School of Computer Science", with rounded corners and no window frame, spanning the full width of the page's column above everything else, 16:9 below 960px wide and 21:9, at most 44% of the screen's height, from 960px; and, in one band under the photo, the copy (label, title, pitch and buttons) and the panel's card of two figures, "61,92 %" / "61.92%" with "de los votos en 2023" / "of the vote in 2023" and "+3.500" / "+3,500" with "vistas en clases abiertas" / "views on open classes" (the panel's, R29), the card beside the copy from 960px wide and under it below. The photo is not enlarged.»
- **S6** (R56 figures, D4): «The header's card holds the 61,92 % and the +3.500, the two of the panel. The +888 stands as a margin note under the election's count, with its label. The 1.670 is no card of its own: it shows only as the votes under Franja Morada's bar, so the election does not repeat it.»
- **S7** (R56 sections, D2): «The story is a printed spread: over each section a lilac rule, with its name line and its heading in the margin and its body beside them from 960px wide, the margin staying in view while the body scrolls (sticky), and the name and the heading above the body below 960px. The classes section is the exception from 960px: its heading stays over its body, and the body spans the whole spread.»
- **S8** (R56 election, D3, D4): «and two rows, in this order, as the night's count: each with the list's name and its note, its share as large as a headline, a bar under it whose length is its votes over the larger count (1670, the full bar), and under the bar its votes followed by the word "votos" / "votes", which is data of `src/core` in both languages and not text of the layout:»
- **S9** (R56 election, D4): «Under the count, the lead of +888 votes stands as a margin note (the figures above).»
- **S10** (R56 systems, D2): «The cards are three in a row from 720px wide and one under the other below.»
- **S11** (R56 classes, D2): «five in a row from 960px, all the same size and spanning the spread under the course's heading, and two in a row below.»
- **S12** (R59 intro, D2): «**R59** The Germinator, reiBOT, Pyzza! and Centro de Estudiantes pages and their panels»
- **S15** (R59 shared elements, D2): «and Centro de Estudiantes' team photo, title, label and card of figures, and no others; everything else of the four pages crosses with a fade. Germinator's leaf of traces, its figures and its sections are not shared: they cross with the fade, as do Centro de Estudiantes' sections and its election.»
- **S13** (R59 The other pages, D2): «the other six project pages and their panels have no shared elements»
- **S14** (§6 Project pages, D2): «Six use R48's template, with numbered sections; the Germinator page (R49), the reiBOT page (R52), the Pyzza! page (R55) and the Centro de Estudiantes page (R56) have a layout of their own, with unnumbered sections, and reach their panel and are reached from it with a view transition (R59).»

D5 withdraws R56's print clause and adds none; D6 is a change to `acceptance/oracle.ts`, not to the spec.

## Artifacts

- Gherkin: `features/centro-estudiantes-page.feature` (S2, S3, S5, S6, S7, S8, S9, S10, S11, S14), changed: 10 (the photo spanning the full width of the page's column above the rest of the header, 16:9 below 960px and 21:9 at most 44 % of the screen's height from 960px), 13 (the header's card of the panel's two figures, the same as the panel's), 14 (section names without numbers), 20 (the cards three in a row from 720px), 23 (the frames all the same size, sizes across 960px); new 33 (the band under the photo: the copy, and the card beside it from 960px and under it below), 34 (the +888 margin note under the count; the 1.670 only under Franja Morada's bar), 35 (each row of the count: name, note and share, the share as large as a headline, the bar under them, the votes with "votos" / "votes" under the bar), 36 (the printed spread: a lilac rule over each section, the margin beside the body from 960px and above it below, the classes' heading over its body), 37 (the sticky margin from 960px), 38 (the classes' body spanning the spread, the frames under each course's heading); retired 11 (the photo beside the title, at most 460px wide) and 29 (print, D5); `features/view-transition.feature` (S4, S12, S13, S15), Centro de Estudiantes rows added to 1 to 10 (panel `#leadership`; shared photo, title, label, card of figures), dropped from 11 (now the other six pages), and 13 generalised to a project column with Centro de Estudiantes' section, election row and margin note of the election not shared; `features/project-page.feature` (S1, S2, S3, S14), 51: the Centro de Estudiantes row moves to its own layout. Retired indices are not reused.
- QA: `qa/online-cv.md` Flow 43 rewritten to the poster layout (header line's sizes, steps 3 to 7 and 11; step 13, print, removed by D5); Flow 47 new step 3b (the Centro de Estudiantes transition both ways), step 5 (six plain pages) and step 6 (Centro's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name the Centro de Estudiantes page too; Flow 44's example name line no longer numbered for Centro.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 51»
- S3: project-page «Project page 51»; centro-estudiantes-page «Centro de Estudiantes page 14»
- S4: view-transition «View transition 2», «View transition 5»
- S5: centro-estudiantes-page «Centro de Estudiantes page 10», «Centro de Estudiantes page 13», «Centro de Estudiantes page 33»
- S6: centro-estudiantes-page «Centro de Estudiantes page 13», «Centro de Estudiantes page 34»
- S7: centro-estudiantes-page «Centro de Estudiantes page 36», «Centro de Estudiantes page 37», «Centro de Estudiantes page 38»
- S8: centro-estudiantes-page «Centro de Estudiantes page 35»
- S9: centro-estudiantes-page «Centro de Estudiantes page 34»
- S10: centro-estudiantes-page «Centro de Estudiantes page 20»
- S11: centro-estudiantes-page «Centro de Estudiantes page 23», «Centro de Estudiantes page 38»
- S12: view-transition «View transition 1», «View transition 2», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S13: view-transition «View transition 11»
- S14: project-page «Project page 51»; centro-estudiantes-page «Centro de Estudiantes page 14»
- S15: view-transition «View transition 2», «View transition 3», «View transition 13»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`), `src/ui/project.mjs` (only `centroLayout`'s reads of the page data, D7)
**Rules**: S1, S2, S3, S8, S14.
- `OWN_LAYOUTS` already holds `centro-estudiantes` (sample `637ee8a`), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` still expects `['germinator', 'reibot', 'pyzza']` (around line 639) and follows. Its comment (R48, R49, R52, R55) gains R56.
- D3: the word after each list's votes, "votos" / "votes", moves from `centroLayout` (`src/ui/project.mjs`, `language === 'es' ? 'votos' : 'votes'`) into the Centro de Estudiantes page data of `src/core/pages.mjs`, in both languages (for instance on the election section); Centro de Estudiantes page 2 (every text from the page data) is what catches it. ui then reads it from the data.
- D6: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `centro-estudiantes`, nothing else of that file.
- The ui tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts` `SHARED` gains `Centro de Estudiantes`: photo (`.poster-photo` / `.cs-photo`), title (`h2` / `h1`), label (`.eyebrow` / `.cs-hero .kicker`), card of figures (`.poster-stats` / `.cs-stats`), in that order (as `src/ui/styles.css` names them, `cs-photo`, `cs-title`, `cs-kicker`, `cs-stats`). `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `centro-estudiantes` (core does it first, D6).
- The Centro de Estudiantes steps of `acceptance/steps/project.ts` that read the template's pieces follow the poster: the accent of Centro de Estudiantes page 4 (it reads `.figures dt` and `.num`, which the poster no longer has) and the `mono` of its `SUBJECTS` entry (`main .num`), for Centro de Estudiantes page 3.
- Existing forms now called for Centro de Estudiantes (no new code beyond the maps above, unless specific to another page): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, every view-transition form with `Centro de Estudiantes` and `#leadership`; `no <piece> of the <project> project page carries a transition name` now takes `<project>` (Germinator: leaf of traces, figure, section; Centro de Estudiantes: section, election row, margin note of the election).
- New step forms:
  - `the photo of the Centro de Estudiantes project page's header spans the full width of the page's column, above the rest of the header`
  - `the photo of the Centro de Estudiantes project page's header is <shape>` (`16:9`, `21:9, at most 44 % of the screen's height`)
  - `under the photo of the Centro de Estudiantes project page's header the copy holds, in order, the label, the title, the pitch and the buttons`
  - `the card of figures of the Centro de Estudiantes project page sits <place> the copy` (`under`, `beside`)
  - `the card of figures of the Centro de Estudiantes project page holds 2 figures`
  - `figure <position> of the card of figures of the Centro de Estudiantes project page reads "<number>" with "<line>"`
  - `figure <position> of the card of figures of the Centro de Estudiantes project page holds the same number and line as figure <position> of the Centro de Estudiantes panel in <language>`
  - `under the count of section 01 of the Centro de Estudiantes project page a margin note reads "+888" with "<label>"`
  - `"<votes>" shows on the Centro de Estudiantes project page only as the votes under the bar of row 1 of section 01`
  - `row <position> of section 01 of the Centro de Estudiantes project page shows its name, its note and its share, its bar under them and its votes under the bar`
  - `the share of row <position> of section 01 of the Centro de Estudiantes project page is set no smaller than the heading of section 01`
  - `the votes under the bar of row <position> of section 01 of the Centro de Estudiantes project page read "<votes>"`
  - `a lilac rule stands over section <section> of the Centro de Estudiantes project page`
  - `the name line and the heading of section <section> of the Centro de Estudiantes project page stand <place> its body` (`above`, `in the margin, beside`)
  - `the margin of section <section> of the Centro de Estudiantes project page stays in view while its body scrolls`
  - `the body of section 03 of the Centro de Estudiantes project page spans the whole width of the spread`
  - `the class frames of course <course> of the Centro de Estudiantes project page stand under its heading`
  - `the class frames of the Centro de Estudiantes project page are all the same size`
- Retired step forms with nothing left to call them: `the photo of the Centro de Estudiantes project page's header sits <place> the title`, `… is at most <n> pixels wide`, `… starts no higher than the title`; `the photo, the bars and the class frames of the Centro de Estudiantes project page are printed` (D5). Check that the generic `figure <position> of the <page> project page reads …` and the print forms still have callers on other pages before touching them.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `centro-estudiantes/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 9, 11, 12, 16, 22, 43, 44, 46, 47 and 48.
- The layout and the transition are on master (`637ee8a`). `centroLayout` reads the votes' word from the page data once core moves it (D3), no `language === 'es'` literal left. Probe the transition with `node scripts/vt.mjs rate centro-estudiantes` and `node scripts/vt.mjs frames centro-estudiantes`.
- Check against the scenarios: the 21:9 photo capped at 44 % of the screen's height (`max-height: 44svh`) at 1440x900 and 1920x1080 (Centro de Estudiantes page 10); the share of each row no smaller than the section's heading at every size (35); the classes' frames all the same size below 960px too (23). D5: no print rule of its own is needed for this page.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!, Centro de Estudiantes) or rendered by the template, and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; no text of `centroLayout` is a literal in one language (D3: the votes' word is page data); the header's card holds the same figures as the panel's (the page's `figures` and the panel's must not disagree); the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/centro-estudiantes-page.feature`, `features/view-transition.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 43 (rewritten: the page reading as the panel's poster, the photo's 21:9 strip and its height cap across window heights, the band and the card switching across 960px, the printed spread with its sticky margin while scrolling, the count's look, the frames spanning the spread); Flow 47 step 3b (new: the four Centro de Estudiantes elements travelling and resizing into the poster and back, with the simulated clock and screenshots at the start, middle and end; the sections, the count and its margin note fading, not travelling); Flows 16 and 48 (the Centro de Estudiantes page added to the reduced-motion and first-frame checks); Flow 44 (the unnumbered name line under the top bar). No print step for this page (D5).
