# Package: germinator-page-flow

The Germinator page (R49) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the first of the eight pages left by project-pages-flow (D3 there), each a feature of its own.

The implementation is already on the integration branch (`489d496` feat(pages)), built from the approved design gate sample (screenshots in `tmp/germinator-flow/`, tracking `odd/tasks/project-pages-flow.md` T4, L4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R49, R59), `features/`, the acceptance steps, the unit tests and QA in line with it.

What changed (see `src/ui/project.mjs` `germinatorLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Germinator page (`main.board-page`): the page is the panel's board. The hero has the label, the title `h1`, the pitch, the panel's three spec rows (CONTROL, CENTRAL, ACCESO, the panel's own data), the two buttons, and the panel's phone with the climate capture and its caption, over the panel's leaf of traces, which stays behind the hero only and fades out before the story. The four figures read as one readout strip. A copper trace runs down the page and every section hangs from it on a pad, with its name without its number and its heading: the problem; the cabinet with its list beside the render and its markers from 960px; the layers wired one under the other; the heater's five cuts in series on one line (horizontal from 960px, vertical below, ending at the 250 W heater); the advisor beside its phone; the app's five screens; the tested areas as bars; the stack; the contact.
- Transition: the shared names are Germinator's title, label, spec rows, phone and its caption, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «por germinator» (after being asked which of the eight pages to start with).
- L2 (2026-12-20): after the sample was shown, verbatim: «si, aprobado, seguí con el pipeline»

## Specs

- **S1** (§4 R49 intro; L1, L2): «its layout is its own and not the template's: the page is the panel's board, with no numbered sections, and it continues the look of its panel.»
- **S2** (§4 R49 intro; L2): «It travels to and from its panel with a view transition (R59).»
- **S3** (§4 R48 Content as data; §2 Project page): «which are the Germinator page (R49), the reiBOT page (R52) and the Pyzza! page (R55)»
- **S4** (§4 R49 Page header; L2): «between the pitch and the buttons, the panel's three spec rows (R41), the same data as the panel's:»
- **S5** (§4 R49 Page header; L2): «with its caption "Clima · en vivo" / "Climate · live" under it, as the panel's (R41). From 960px the copy, the rows and the buttons are at the left and the phone at the right, as in the panel; below, the phone goes under the buttons.»
- **S6** (§4 R49 Page header; L2): «The panel's leaf of traces stands behind the header only, faint, as decoration, and fades out before the first section; it does not run behind the story.»
- **S7** (§4 R49 figures; L2): «laid out as one readout strip, as the board's display, and not as R48's separate row: four cells in a row from 720px and two by two below»
- **S8** (§4 R49 sections; L2): «each with a name line, without its number, and a heading: "El problema" / "The problem"»
- **S9** (§4 R49 sections; L2): «Then the contact call to action, with no number. A copper trace runs down the page, beside the sections, and every section hangs from it on a pad, as a part on the board; the trace and the pads are decoration.»
- **S10** (§4 R49 Architecture; L2): «The three layers stand one under the other, as boards wired together, at every size.»
- **S11** (§4 R49 Heater cuts; L2): «The five cuts are drawn in series on one line, because the heat reaches the heater only through all five and one open is enough: from 960px the line is horizontal, the heat entering at the left and the line ending at the right at the heater, "→ 250 W"; below 960px it is vertical, the first cut at the top and the heater at the bottom.»
- **S13** (§4 R59 intro; L2): «The Germinator, reiBOT and Pyzza! pages and their panels travel»
- **S14** (§4 R59 Shared elements; L2): «They are Germinator's title, label, spec rows, phone and its caption, reiBOT's rings»
- **S15** (§4 R59 Shared elements; L2): «Germinator's leaf of traces, its figures and its sections are not shared: they cross with the fade.»
- **S16** (§4 R59 The other pages; L2): «the other seven project pages and their panels have no shared elements»
- **S17** (§2 Project page; §6 Project pages; L2): «Seven of them share R48's template; the Germinator, reiBOT and Pyzza! pages have a layout of their own (R49, R52, R55)»
- **S18** (§6 Project pages; L2): «Seven use R48's template, with numbered sections; the Germinator page (R49), the reiBOT page (R52) and the Pyzza! page (R55) have a layout of their own, with unnumbered sections,»

## Decisions

- D1 (2026-12-20, usuario): «por germinator» (L1): the Germinator page is the first of the eight pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «si, aprobado, seguí con el pipeline» (L2): the approved sample is the design, the page as the panel's board, with its own transition (R59).
- D3 (2026-12-20, spec-writer): the content stays data of `src/core` in both languages (R48); only the layout is the page's own. Why: as in project-pages-flow (D10 there).
- D4 (2026-12-20, spec-writer): the shared elements are the sample's and no others: title, label, spec rows, phone and its caption. Why: it is what the approved sample does (D2).
- D5 (2026-12-20, spec-writer): sections show their name without their number, as R52 and R55; Why: D2. (Its print clause is withdrawn by D6.)
- D6 (2026-12-20, user): «Solo sacar la impresión». The user has no interest in people printing the site; the Germinator page gets no print rule of its own (R49's print clause, S12 and Germinator page 33 and 44 are withdrawn, and Flow 36 step 14). A print-to-PDF redirect was offered as a separate feature and declined for now.
- D7 (2026-12-20, user): «Sí, en los dos». The line of the five heater cuts ends at the heater with "→ 250 W" at every size; the sample shows it only below 960px, so ui adds it from 960px (S11, Germinator page 43).
- D8 (2026-12-20, orchestrator): core may add `germinator` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance (First frame 1) that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case the user settled in project-pages-flow (L7 there, «Ampliar a core»).

## Artifacts

- Gherkin: `features/germinator-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S18), changed: 11 (the phone with the panel's caption under it, at the right of the copy, the rows and the buttons from 960px, under the buttons below), 14 (section names without numbers), new 38 (the panel's three spec rows between the pitch and the buttons), 39 (the figures as one readout strip), 40 (the copper trace and a pad per section), 41 (the leaf of traces behind the header only, fading before the first section), 42 (the layers one under the other at every size), 43 (the heater cuts in series on one line, horizontal from 960px, vertical below), and 45 (the decoration hidden from screen readers); `features/view-transition.feature` (S2, S13, S14, S15, S16), Germinator rows added to 1 to 10, Germinator dropped from 11 (the other seven pages), new 13 (the leaf of traces, the figures and the sections are not shared); `features/project-page.feature` (S1, S3, S17, S18), 51: the Germinator row moves to its own layout. Retired indices are not reused.
- QA: `qa/online-cv.md` Flow 36 rewritten to the board layout (steps 3, 3a, 3b, 4, 5, 6, 12, 14); Flow 47 new step 3a (the Germinator transition both ways) and steps 5 and 6 (seven plain pages; Germinator's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name the Germinator page too.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»; germinator-page «Germinator page 14», «Germinator page 38», «Germinator page 40»
- S2: view-transition «View transition 2», «View transition 5»
- S3: project-page «Project page 51»; germinator-page «Germinator page 2»
- S4: germinator-page «Germinator page 38»
- S5: germinator-page «Germinator page 11»
- S6: germinator-page «Germinator page 41», «Germinator page 45»
- S7: germinator-page «Germinator page 39»
- S8: germinator-page «Germinator page 14»
- S9: germinator-page «Germinator page 14», «Germinator page 40», «Germinator page 45»
- S10: germinator-page «Germinator page 42»
- S11: germinator-page «Germinator page 43», «Germinator page 45»
- S13: view-transition «View transition 1», «View transition 2», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S14: view-transition «View transition 2», «View transition 3»
- S15: view-transition «View transition 3», «View transition 13»
- S16: view-transition «View transition 11»
- S17: project-page «Project page 51»
- S18: project-page «Project page 51»; germinator-page «Germinator page 14»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S3, S8, S17, S18.
- `OWN_LAYOUTS` already holds `germinator` (sample `489d496`), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` still expects `['reibot', 'pyzza']` (around line 639) and follows. The content stays data of `src/core` in both languages (D3); the spec rows and the caption of the hero are the panel's data (`src/core/panels.mjs`, read only).
- The ui tests are listed only so core can bring in line those the approved sample breaks (for instance `tests/ui/project.test.mjs`'s "cuts with no drawing under them"), to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `germinator`; `acceptance/steps/flow.ts` `SHARED` gains Germinator: title (`h2` / `h1`), label (`.kicker`), spec rows (`.specs` / `.gm-specs`), phone (`.hero-phone .droid` / `.gm-phone .droid`), caption (`.hero-phone figcaption` / `.gm-phone figcaption`), in that order; the print piece `leaf` of the Germinator page becomes `leaf of traces` (`.gm-leaf`).
- Existing forms now called for Germinator (no new code beyond the maps above, unless they are reiBOT- or Pyzza!-specific): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, every view-transition form with `Germinator` and `#proyectos`.
- New step forms:
  - `the caption under the header phone of the Germinator project page reads "<caption>"`
  - `the header phone of the Germinator project page sits <place>` (`under the buttons`, `at the right of the copy, the spec rows and the buttons`)
  - `the header of the Germinator project page has 3 spec rows, between the pitch and the buttons`
  - `spec row <position> of the Germinator project page reads "<key>" with "<value>" in monospace`
  - `spec row <position> of the Germinator project page holds the same key and value as spec row <position> of the Germinator panel in <language>`
  - `the figures of the Germinator project page are one readout strip with its four cells in <rows> rows of <columns>`
  - `every figure of the Germinator project page has its number in monospace and its line under it`
  - `a copper trace runs down the Germinator project page beside its sections`
  - `each of the 8 sections of the Germinator project page hangs from the copper trace on a pad`
  - `the Germinator panel's leaf of traces stands faint behind the header of the Germinator project page`
  - `the leaf of traces of the Germinator project page fades out before the first section`
  - `the 3 layers of the Germinator project page stand one under the other, with their link between each two`
  - `the heater cuts of the Germinator project page are drawn in series on one <direction> line` (`vertical`, `horizontal`)
  - `the first heater cut of the Germinator project page stands at the <start> of the line` (`top`, `left`)
  - `the line of the heater cuts of the Germinator project page ends at the <end> at the heater, "→ 250 W"` (`bottom`, `right`)
  - `the <decoration> of the Germinator project page is hidden from screen readers` (leaf of traces, copper trace, pads of the sections, numbers / line of the heater cuts, heater at the end of the line)
  - `the <piece> of the Germinator project page is printed as on screen` (readout strip, heater cuts, header phone, phone of section 05, phones of section 06)
  - `no <piece> of the Germinator project page carries a transition name` (leaf of traces, figure, section)
- Retired step forms with nothing left to call them: `the header phone of the Germinator project page sits <place> the title`; the `leaf` print piece of the Germinator page.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `germinator/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 9, 11, 12, 14, 16, 32, 33, 36, 46, 47 and 48.
- The layout and the transition are on master (`489d496`). Check against S11: from 960px the sample's last cut drops the "→ 250 W" label (`.gm-series li:last-child::after` gets `content: ""`), while the spec has the horizontal line end at the heater, "→ 250 W"; and the pads hang from `.gm-bus > .part` only, so the eight sections must be `.part`s (the contact is not one of them).

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!) or rendered by the template, and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; the Germinator hero's spec rows and caption come from the panel's data, not a copy, so the two can never disagree; the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/germinator-page.feature`, `features/view-transition.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 36 (rewritten: the page reading as the panel's board, the leaf fading out as the page scrolls, the copper trace and pads, the cuts turning from vertical to horizontal across 960px, the readout strip's look); Flow 47 step 3a (new: the five Germinator elements travelling and resizing into the hero and back, with the simulated clock and screenshots at the start, middle and end; the leaf, the readout and the sections fading, not travelling); Flows 16 and 48 (the Germinator page added to the reduced-motion and first-frame checks).
- L3 (2026-12-20): after the scenarios were shown, on printing, verbatim: «no tengo ningun interes en q la gente imprima mi web, de hecho me gustaria q se los redirigiera al pdf al querer imprimir pero es muy complicado»; then «Solo sacar la impresión» (D6) and «Sí, en los dos (Recomendado)» (D7).
- L4 (2026-12-20): the user approved the scenarios and the QA procedure, verbatim: «si, aprobado»
- L5 (2026-12-20): core blocked on First frame 1, red because `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` lacks germinator; its edits widened to that line (D8), as in project-pages-flow.
