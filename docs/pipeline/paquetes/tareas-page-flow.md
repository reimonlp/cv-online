# Package: tareas-page-flow

The Tareas Hogar page (R50) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the seventh of the eight pages left by project-pages-flow (D3 there), after Germinator, Centro de Estudiantes, Curso Inicial, Cinema CEFI, bdd-pipeline and Turnero del CED, each a feature of its own.

The implementation is the approved design gate sample, commit `4fb01c4` on branch `feat/tareas-flow` (worktree `../cv-worktrees/tareas-sample`), not on master: read it with `git show 4fb01c4`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6; tracking `odd/tasks/project-pages-flow.md` T4). This package brings `docs/spec.md` (R48's list of pages with a layout of their own, R50, R59), `features/`, the acceptance steps, the unit tests and QA in line with it.

What changed (see `src/ui/project.mjs` `tareasLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Tareas Hogar page (`main.list-page`): the page is the app's calm pending list. The hero, as the panel: the phone with the pending list, tilted, beside the copy (left of it from 960px, on top below), over the panel's stones, which span the screen edge to edge and fade into the page at their foot. The copy: the label, the title `h1` "Tareas Hogar", the pitch, the panel's callout ("Sin rachas, sin alertas rojas…") with its mint rule at its left, the four facts and two buttons. The four facts are quiet lines of text in monospace, each its number in the mint accent and its label after it, one per line; no boxes of figures.
- Every section is a row of the app's pending list: an empty checkbox in the gutter, decorative and hidden from assistive technology, then its name line (without its number) and its heading; rows ruled as the app's. The problem. The rules: the lead and the four rules as the panel's callouts, numbered "1 ·" … "4 ·" (two by two from 720px). How it works: the four steps beside the task panel phone, tilted (two columns from 960px, the phone under the steps below). The app: the three screens as phones, alternately tilted, each with its title and line (three in a row from 720px). How it evolves: the app's history, each change a done row with a check and its day. How it is tested: the lead, the eight areas by name only, with no counts or bars, and the link to bdd-pipeline. The stack. Then the contact.
- Transition: the shared names are the phone, the title, the label and the callout, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «mientras tanto arrancá la muestra de tareas hogar» (while centro-stats-flow is specified).
- L2 (2026-12-20): after the sample was shown, verbatim: «apruebo los dos» (the Tareas Hogar sample and centro-stats-flow's scenarios).
- L3 (2026-12-22): paused by the user, verbatim: «no sigas con tareas».
- L4 (2026-12-24): resumed by the user, asked whether to start Menú's sample or go back to Tareas Hogar, verbatim: «tareas».
- L5 (2026-12-24): asked whether the page keeps the "889" (P1), the user chose: «Sacarlo y poner las áreas (Recommended)».
- L6 (2026-12-24): after the scenarios were shown, verbatim: «si, aprobado, seguí con el pipeline».

## Decisions

- D1 (2026-12-20, usuario): «mientras tanto arrancá la muestra de tareas hogar» (L1): the Tareas Hogar page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «apruebo los dos» (L2): the approved sample is the design, the page as the app's calm pending list, with its own transition (R59).
- D3 (2026-12-20, usuario): no boxes of figures (project-pages-flow L10, «odio esa estructura de 4 cajas con cifras»). The page's four facts stay, in R50's order and words, as lines of the hero copy (`ul.th-facts`); R50's figures row becomes that list.
- D4 (2026-12-20, usuario): "How it is tested" names the eight areas with no counts or bars: per-area counts go stale with every release of the app (bdd-page-flow, «no podas los escenarios de cada app pq sino vamos a estar actualizando a cada rato»). The sample said so when it was shown and was approved with it. The section's title keeps the total, the panel's badge count (R50, R44).
- D5 (2026-12-20, orchestrator): the checkboxes of the rows and the history's checks are decoration, hidden from assistive technology; the callout in the hero is the panel's (R44's callout text), not new copy.
- D6 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R50 has a print clause for the page, it is withdrawn, as the other pages' were. Why: the user has no interest in printing the site (germinator-page-flow D6; centro-page-flow D5).
- D7 (2026-12-20, orchestrator): core may add `tareas-hogar` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and the pages after it.
- D8 (2026-12-20, orchestrator): Pyzza! page 11 compares the Pyzza! window with Tareas Hogar's header capture as a page of the template (since curso-page-flow); once Tareas Hogar leaves the template, those rows move to a page that still uses it (Menú), in this feature's scenarios.
- D9 (2026-12-24, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master. Why: master runs the unit tests on every commit, and the sample leaves the one that lists the pages with a layout of their own red until core.
- D10 (2026-12-24, analyst): R48's template stays the template of one page, Menú (R57). R50 becomes a layout clause of its own, as R49, R51 to R56 and R61 are, and every "two use R48's template" becomes one: §2 Project page (definition), the Project pages summary of §6, R48 Content as data ("Menú uses it today"), R59's list of pages (nine now) and its "The other pages" (Menú alone); R50's "and the template renders it" goes. R48's "a page without a layout of its own uses the template" and the print clauses of R7 and R48 ("a page that uses the template") hold as they are. Why: same split as the eight pages before it; this feature changes only the Tareas Hogar page.
- D11 (2026-12-24, analyst): R57 stops leaning on R50's layout and takes the words R50 loses: Menú's screens, "laid out as R50's screens", are in a row from 720px and one under the other, with the text beside the phone, below; Menú's progress, "laid out as R50's evolution", has the tag beside its line from 720px and above it below. Nothing changes on the Menú page. Why: R50 will no longer say either (D19, D20); the built Menú page does both, measured at 719x900 and 720x900.
- D12 (2026-12-24, analyst): the template scenarios read today on Tareas Hogar move to Menú, the only page that renders them. Project page 19: its 390x844 and 1440x900 rows become Menú's (the 719/720 edge is Menú's already). Project page 51: Tareas Hogar's row becomes "its own layout, with no row of figures and no section numbers", and its comment names one template page. View transition 11 keeps Menú only. Tareas Hogar page 21 (the date beside its line from 720px, above it below) and the text beside the phone below 720px have no Menú scenario today: `menu-page.feature` gains one for the tags of its progress rows and one for its two app screens (side by side from 720px; below, one under the other with the text beside the phone). The latter reads where the screens sit, not a number of columns: the template's grid has four tracks at 720px and Menú fills two. Already covered on Menú, so nothing moves: the header capture beside or under the title (10), the numbered sections (13), the areas with counts and bars (21) and printing (30). On Tareas Hogar: 10, 12, 13, 21 and 22 follow the new layout (D14 to D20), 23 loses the sum of the areas, and 30 (print) is retired with its "stones" piece (D6); R50's print clause is withdrawn. Why: the template's rules still need a page to be read on, and Tareas Hogar no longer renders them.
- D13 (2026-12-24, analyst): Pyzza! page 11 (D8) reads its three sizes on Menú, and the claim holds: the Pyzza! window measures 880px against Menú's 307px at 960x900, and 980px against 467px at 1440x900 and 1920x1080 (built pages). Why: D8 asked for the move; Menú was read only at 1440x900.
- D14 (2026-12-24, analyst): the hero, as in the approved sample: the pending list capture in the Android phone (R45), tilted about 4deg to the left, at the left of the copy from 960px and on top of it below (R50 had it beside the title, and under the buttons below); in the copy, in order, the label with "Software" in its chapter colour, the title `h1`, the pitch, the callout with the sage rule at its left, the four facts and the two buttons of R50. The panel's stones span the screen edge to edge at every width behind the hero and fade into the page at their foot, as decoration. The phone is a still image, not a button and not enlarged (R17, R58). The tilted phone and the stones cause no sideways scroll at any R14 size: the sample has none from 360x640 to 1920x1080 in both languages. Why: D2 approved the sample as shown.
- D15 (2026-12-24, analyst): the facts (D3) are one list, one under the other at every width, in monospace, each its number in bold sage and its label after it, with no mark, no rule and no box. Why: D2 approved them as shown.
- D16 (2026-12-24, analyst): R50's palette stays (the #0b221a ground, the #26543e glow, at the top right, and the sage accent #9ed0b4, which is what this package calls mint) and gains the sample's: the rows' rules #3a6651, the dark green #061610 ground of the callouts, and the filled button and the done checks in sage with dark #0b221a. Every text meets R11 and every control R10, over the stones included. Why: D2 approved the sample's colours; the spec must describe the page as built.
- D17 (2026-12-24, analyst): each of the seven sections, and not the contact, is a row of the pending list: an empty checkbox in the gutter at every width, then its name line without its number, its heading and its body, with a rule over the first row and under every row. The checkbox is not a control: it takes no focus, does nothing and stays empty (D5). The contact keeps R50's call to action with no checkbox. Why: as the sample; a page to read has no task to tick, and the pages with a layout of their own number no name line (turnero-page-flow D14).
- D18 (2026-12-24, analyst): "evidence-based design" keeps R50's lead and four rules, as an ordered list of callouts like the hero's, each with its number "1 ·" … "4 ·" in sage before its title, two by two from 720px and one under the other below; the numbers are decoration, the list carries the order. "How it works" keeps R50's four steps, each numbered in a rounded sage square, not a ring, with the task panel capture in the phone, tilted about 3deg to the right, at their right from 960px and under them, centred, below. Why: D2; the square is what the sample draws, and Turnero's spec says rings where the page has squares (project-pages-flow L17).
- D19 (2026-12-24, analyst): "the app" keeps R50's three captures, titles and lines: the phones tilted about 2.5deg, alternately to each side, each with its title and line centred under it at every width, three in a row from 720px and one under the other below. R50's "with the text beside the phone, below" is withdrawn. All are still images (R17, R58). Why: D2 approved the sample as shown.
- D20 (2026-12-24, analyst): "how it evolves" keeps R50's six rows, in their order and words, as the app's history: each a done row with a sage check, its day in monospace capitals and sage, and its line under the day at every width, with a rule under each. R50's "the date beside the line from 720px" is withdrawn. The checks are decoration (D5); the capitals are style, the data keeps "12 nov" / "12 Nov". Why: D2 approved the sample as shown.
- D21 (2026-12-24, analyst): "how it is tested" keeps R50's lead, the eight area names in R50's order as a list of outlined pills, and the link to bdd-pipeline. The areas' counts and shares leave the page data of `src/core` too, not only the page, and the order is written in the data, not sorted by a number; `usageRows` stays for Germinator and Menú. Why: D4 takes them out because they go stale, and a number kept in the data goes stale the same way (bdd-page-flow L5, D3 and D11).
- D22 (2026-12-24, analyst): the stack, the contact, the six links, the title and description and the back link stay as R50 says. Why: the sample renders them with R50's content.
- D23 (2026-12-24, analyst): the shared names of the transition are the phone, the title, the label and the callout, and no others: the panel's four and the hero's four, both ways, by R59's ways and timing, and only the panel being left or returned to carries them. The panel's lead and badge, and the page's pitch, facts, buttons, stones, checkboxes, sections and other phones are not shared: they cross with the fade (R59's list gains them). Why: the approved sample names only those four.
- D24 (2026-12-24, analyst): the callout is part of the page data of `src/core`, taken from the panel's callout and never a second copy, so "every text of the page is its page data" (Tareas Hogar page 2) holds; the sample's layout reads it from the panel. Two references of this package are corrected: the callout's text is R41's (D5 says R44) and the badge's count is R40's (D4 says R44). Why: one text in one place, and the spec-writer needs the right rules.
- D25 (2026-12-24, analyst): of the four facts only the first ages (P1 below). "4" is the reports written before the code and "0" is a rule of the design; "2" and the six dated rows tell what already happened, from 12 to 24 November 2026, and change only if someone chooses to tell more. They stay as D3 says. Why: the user does not want data that must be kept up to date (bdd-page-flow L5).
- D26 (2026-12-24, usuario): P1 answered with option a, «Sacarlo y poner las áreas»: the page shows no scenario count. The first fact becomes "8" with "áreas de la app con escenarios Gherkin, cada uno probado por mutación" / "areas of the app with Gherkin scenarios, each one tested by mutation", its number counted from the page's own list of areas, never typed; the heading of "how it is tested" becomes "Todo probado, de la fila al historial" / "Everything tested, from the row to the history". It replaces D3 for that fact's words and D4 for the heading's total. The panel's badge keeps its count (bdd-page-flow D24). The sample still shows the number: core changes both texts in the page data.

## Open questions

None: P1 is answered by D26.

## Specs

- **S1** (§2 Project page (definition), D10): «One of them uses R48's template (Menú); the bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza!, Centro de Estudiantes, Turnero del CED and Tareas Hogar pages have a layout of their own (R61, R49, R52, R53, R54, R55, R56, R51, R50)»
- **S2** (R48 Content as data, D10): «(Menú uses it today)»
- **S3** (R48 Content as data, D10): «the Turnero del CED page (R51) and the Tareas Hogar page (R50): their content»
- **S4** (§6 Project pages, D10): «One uses R48's template (Menú), with numbered sections»
- **S5** (§6 Project pages, D10): «the Turnero del CED page (R51) and the Tareas Hogar page (R50) have a layout of their own»
- **S6** (R50 intro, D1, D2, D10): «except that its layout is its own and not the template's: the page is the app's calm pending list, with no numbered sections and no row of figures, and it continues the look of its panel»
- **S7** (R50 intro, D16): «It is dark in the palette of the Tareas Hogar panel: a deep green #0b221a ground with a #26543e glow at its top right (a shade under the panel's #2b5c45, so the sage accent reaches 4.5 to 1 on it) and the sage accent #9ed0b4; the rules between the rows are #3a6651, the callouts have a dark green #061610 ground, and the filled button and the done checks are sage with dark #0b221a. Every text meets R11 and every control R10, those over the stones included.»
- **S8** (R50 intro, D2, D10): «Its content is data of `src/core` in both languages (R48). It travels to and from its panel with a view transition (R59).»
- **S9** (R50 Page header, D2, D14): «the hero, as the panel's, over the panel's stones photo: the pending list capture of the panel in the site's Android phone (R45), tilted about 4deg to the left, and the copy; from 960px the phone is at the left of the copy, and below it is on top of it. The phone is a still image, not a button and not enlarged (R17, R58).»
- **S10** (R50 Page header, D5, D24): «the panel's callout (R41), "Sin rachas, sin alertas rojas: cada tarea muestra su primer paso y acepta su versión mínima." / "No streaks, no red alerts: every task shows its first step and accepts its minimum version.", with a sage rule at its left, which is part of the page's data in `src/core`, taken from the panel's callout and never a second copy of it»
- **S11** (R50 Page header, D14): «The stones span the screen edge to edge at every width behind the hero and fade into the page at their foot, as decoration. Neither the tilted phone nor the stones cause sideways scroll at any R14 size, in either language.»
- **S12** (R50 Tareas Hogar facts, D3, D15): «four, as one list in the hero's copy, and not as R48's row of figures nor boxes of figures: one under the other at every width, in monospace, each its number in bold sage and its label after it, with no mark, no rule and no box»
- **S13** (R50 Tareas Hogar facts, D26): «"8" with "áreas de la app con escenarios Gherkin, cada uno probado por mutación" / "areas of the app with Gherkin scenarios, each one tested by mutation"»
- **S14** (R50 Tareas Hogar facts, D26): «The first number is counted from the page's own list of tested areas (below), never typed. The page shows no count of scenarios anywhere; the panel's badge keeps its own (R40).»
- **S15** (R50 Tareas Hogar facts, D25): «None of the four is a figure kept up to date with the app: "8" follows the page's own list, "4" is the reports written before the code, "0" is a rule of the design, and "2", like the six rows of "how it evolves", tells what had already happened between 12 and 24 November 2026.»
- **S16** (R50 Seven sections, D10, D17): «each with a name line, without its number, and a heading»
- **S17** (R50 Seven sections, D26): «"Cómo está probado" / "How it is tested", "Todo probado, de la fila al historial" / "Everything tested, from the row to the history"»
- **S18** (R50 Tareas Hogar rows, D5, D17): «each of the seven sections, and not the contact, is a row of the app's pending list, one under the other in one column: an empty checkbox in the gutter, at every width, then the section's name line, its heading and its body, with a rule over the first row and under every row. The checkbox is decoration, hidden from assistive technology, and not a control: it takes no focus, does nothing and stays empty. The contact has no checkbox.»
- **S19** (R50 Research rules, D18): «four rules as an ordered list of callouts like the hero's, each with its number "1 ·" … "4 ·" in sage before its title, then its line, two by two from 720px and one under the other below; the numbers are decoration, the list carries the order.»
- **S20** (R50 How it works, D18): «four steps, each numbered in a rounded sage square, not a ring, and with its lead in bold»
- **S21** (R50 How it works, D18): «At their right from 960px, and under them, centred, below, the task panel capture in the Android phone tilted about 3deg to the right, described "Panel de tarea con primer paso, otros pasos y versión mínima" / "Task panel with first step, further steps and minimum version"; it lives on this page, not on the panel (R58), and is a still image, not a button and not enlarged (R17).»
- **S22** (R50 Tareas Hogar screens, D19): «the phones tilted about 2.5deg, alternately to each side (the first to the left), each with its title and line centred under it at every width, three in a row from 720px and one under the other below»
- **S23** (R50 Tareas Hogar screens, D19): «All three are still images, not buttons and not enlarged (R17, R58).»
- **S24** (R50 Evolution, D20): «six rows, in this order, as the app's history: each a done row with a sage check, its day in monospace capitals and sage, and its line under the day at every width, with a rule under each row»
- **S25** (R50 Evolution, D5, D20): «The checks are decoration, hidden from assistive technology; the capitals are style, and the data keeps "12 nov" / "12 Nov".»
- **S26** (R50 Tareas Hogar tested areas, D4, D21): «the eight areas by name only, as a list of outlined pills, in this order»
- **S27** (R50 Tareas Hogar tested areas, D4, D21): «There is no count, no bar, no share and no total: the counts change with every release of the app, and the page would need updating all the time. The page's data in `src/core` holds no count per area and no share, and the order of the areas is written in the data, not sorted by any number.»
- **S28** (R50 Tareas Hogar shared names, D23): «the phone, the title, the label and the callout, and no others: the same four names on the portfolio's panel and on the page, both ways; everything else crosses with a fade, the panel's lead and badge and the page's pitch, facts, buttons, stones, checkboxes, sections and other phones included. The panel keeps its own layout (R58).»
- **S29** (R50 Tareas Hogar print, D6): «the page has no print rule of its own and no print check: nothing is designed or checked for printing it.»
- **S30** (R55 Pyzza! page header, D8, D13): «centred and wider than R48's captures (Menú's header window, R57)»
- **S31** (R57 Menú screens, D11): «in a row from 720px and one under the other, with the text beside the phone, below»
- **S32** (R57 Menú progress, D11): «the tag beside its line from 720px and above it below»
- **S33** (R61 intro, D10): «not the template's, as R49 to R56 do»
- **S34** (R59 intro, D2, D10): «Turnero del CED and Tareas Hogar pages and their panels travel to each other»
- **S35** (R59 Shared elements, D23): «and Tareas Hogar's phone, title, label and callout, and no others; everything else of the nine pages crosses with a fade.»
- **S36** (R59 Shared elements, D23): «Nor are Tareas Hogar's panel's lead and badge, or its page's pitch, facts, buttons, stones, checkboxes, sections and other phones: they cross with the fade.»
- **S37** (R59 The other pages, D10): «the other project page (Menú) and its panel have no shared elements; going to or from it is the plain crossfade of a same-site navigation, and it gets a layout and shared elements of its own in a later feature.»

Decisions with no spec text of their own: D7 (the acceptance list, core), D9 (the sample's branch), D12 (where the template scenarios are read; the two new Menú scenarios read S31 and S32) and D22 (the stack, the contact, the links, the title and description and the back link are R50's, unchanged).

## Artifacts

- Gherkin: `features/tareas-hogar-page.feature` (S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27), changed: 2 (only comment and tags: the callout is page data too), 4 (the palette as Examples, the glow at its top right, the filled button and the done checks), 10 (the hero's phone tilted 4deg, at the left of the copy from 960px and on top of it below), 12 (first fact "8" with the areas, D26), 13 (name lines without numbers), 14 (heading of 06 with no count, D26), 16 (each rule's number "1 ·" to "4 ·"), 17 and 29 (only comment and tags), 19 (the three phones tilted 2.5deg alternately, texts centred under them, the 719/720 edge), 20 (the day is no longer a code tag), 21 (the done rows: check, day above its line at every width, rule), 22 (the areas by name only), 23 (the first fact counted from the areas list; no count, bar, share or total on the page nor in its data); new 31 (the hero copy in order and the panel's callout), 32 (the stones edge to edge, no sideways scroll at the eight R14 sizes), 33 (the facts as one list, no marks, rules or boxes), 34 (the seven sections as rows with their empty checkbox, the contact with none), 35 (the rules as callouts, one column or two), 36 (the steps in rounded squares and the task panel's phone, tilted 3deg, across 960px), 37 (no capture is a button); retired 30 (print, D6). `features/menu-page.feature` (S31, S32), new: 31 (the tag beside or above its line across 720px) and 32 (the two app screens in a row or one under the other across 720px), D12. `features/project-page.feature` (S1, S2, S3, S4, S5, S6, S8, S29, S33), changed: 19 (its four sizes read on Menú, with no project column) and 51 (Tareas Hogar has a layout of its own; Menú alone uses the template). `features/pyzza-page.feature` (S30), changed: 11 (its three sizes read on Menú, D13). `features/view-transition.feature` (S28, S34, S35, S36, S37): Tareas Hogar rows added to 1 to 10 (panel `#neurohogar`; shared phone, title, label, callout) and to 13 (pitch, figure, header button, stones, checkbox, section, phone of a section); dropped from 11 (Menú alone). Retired indices are not reused. The scenarios this package touches carry only its `@s` tags; the others keep those of their own packages.
- QA: `qa/online-cv.md` Flow 37 rewritten to the pending list (no print step, D6; no count of scenarios on the page, D26); Flow 45 (Menú) gains the 719x900 and 720x900 windows, with the figures (step 5), the two screens and the progress tags (step 9), which only Tareas Hogar read before; Flow 47 new step 3g (the Tareas Hogar transition both ways), step 5 (Menú the only plain page) and step 6 (its direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name Tareas Hogar too; Flow 42 step 3 compares the Pyzza! window with `menu/` only.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 19», «Project page 51»
- S3: project-page «Project page 51»
- S4: project-page «Project page 19», «Project page 51»
- S5: project-page «Project page 51»
- S6: project-page «Project page 51»; tareas-hogar-page «Tareas Hogar page 13», «Tareas Hogar page 34»
- S7: tareas-hogar-page «Tareas Hogar page 4», «Tareas Hogar page 29», «Tareas Hogar page 31», «Tareas Hogar page 34», «Tareas Hogar page 35»
- S8: project-page «Project page 51»; tareas-hogar-page «Tareas Hogar page 2»
- S9: tareas-hogar-page «Tareas Hogar page 10», «Tareas Hogar page 32», «Tareas Hogar page 37»
- S10: tareas-hogar-page «Tareas Hogar page 2», «Tareas Hogar page 31»
- S11: tareas-hogar-page «Tareas Hogar page 32»
- S12: tareas-hogar-page «Tareas Hogar page 33»
- S13: tareas-hogar-page «Tareas Hogar page 12», «Tareas Hogar page 23»
- S14: tareas-hogar-page «Tareas Hogar page 23» (the badge: project-page «Project page 58», unchanged)
- S15: tareas-hogar-page «Tareas Hogar page 12», «Tareas Hogar page 23»
- S16: tareas-hogar-page «Tareas Hogar page 13», «Tareas Hogar page 14»
- S17: tareas-hogar-page «Tareas Hogar page 14»
- S18: tareas-hogar-page «Tareas Hogar page 34»
- S19: tareas-hogar-page «Tareas Hogar page 16», «Tareas Hogar page 35»
- S20: tareas-hogar-page «Tareas Hogar page 17», «Tareas Hogar page 36»
- S21: tareas-hogar-page «Tareas Hogar page 17», «Tareas Hogar page 36», «Tareas Hogar page 37»
- S22: tareas-hogar-page «Tareas Hogar page 19»
- S23: tareas-hogar-page «Tareas Hogar page 37»
- S24: tareas-hogar-page «Tareas Hogar page 20», «Tareas Hogar page 21»
- S25: tareas-hogar-page «Tareas Hogar page 20», «Tareas Hogar page 21»
- S26: tareas-hogar-page «Tareas Hogar page 22»
- S27: tareas-hogar-page «Tareas Hogar page 22», «Tareas Hogar page 23»
- S28: view-transition «View transition 2», «View transition 3», «View transition 13»
- S29: project-page «Project page 51» (no print scenario for this page, D6)
- S30: pyzza-page «Pyzza! page 11»
- S31: menu-page «Menú page 32»
- S32: menu-page «Menú page 31»
- S33: project-page «Project page 51»
- S34: view-transition «View transition 1», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S35: view-transition «View transition 2», «View transition 3»
- S36: view-transition «View transition 4», «View transition 13»
- S37: view-transition «View transition 11»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S2, S3, S4, S5, S6, S8, S10, S13, S14, S16, S17, S25, S26, S27.
- The sample is not on master (D9). It reaches the roles' branch by the merge of `docs/pipeline/design-gate.md` step 6, before this role starts: check it with `git merge-base --is-ancestor feat/tareas-flow HEAD`, and stop and say so if it fails. With it, `OWN_LAYOUTS` holds `tareas-hogar`; its comment, and the unit tests that list two template pages, follow D10 (Menú alone).
- D26, the two texts in `tareasHogarPage()`, which the sample still shows with the number: the first figure's label becomes "áreas de la app con escenarios Gherkin, cada uno probado por mutación" / "areas of the app with Gherkin scenarios, each one tested by mutation", its value the length of the page's own areas list, never typed; the title of section `tested` becomes "Todo probado, de la fila al historial" / "Everything tested, from the row to the history". Nothing of the page reads the panel's `scenarios` any more; the panel's badge keeps it.
- D21: the areas are names only (no `count`, no `share`, no `usageRows`), in the order R50 writes them. `usageRows` stays for Germinator and Menú. The unit tests that add the areas up to the badge and read the bars of this page go.
- D24: the page data gains the callout as the panel's own record (`callout: project.callout`), not a second copy of the text; Tareas Hogar page 31 reads it as `callout`.
- The section names keep their numbers in the data, as every page's do: `sectionName` drops them. The days stay "12 nov" / "12 Nov" (S25).
- D7: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `tareas-hogar`, nothing else of that file.
- The ui tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts`: `SHARED` gains `Tareas Hogar`, in this order: phone (`.hero-phone .droid` / `.th-phone .droid`), title (`h2` / `h1`), label (`.kicker` / `.th-copy .kicker`), callout (`.callout` / `.th-callout`), as the sample's `src/ui/styles.css` names them (`th-phone`, `th-title`, `th-kicker`, `th-callout`). The `no <piece> of the <project> project page carries a transition name` form gains Tareas Hogar's `pitch`, `figure` (`.th-facts li`), `header button`, `stones` (drawn by the hero's `::before`: neither the hero nor that pseudo-element carries a name; "nor anything inside" does not apply to it, as the hero holds the shared elements), `checkbox` (`.th-box`), `section` (`.th-task`) and `phone of a section` (`.th-side`, `.th-screens figure`).
- `acceptance/steps/project.ts`, the readings of the template's pieces follow the list: the `mono` of its `SUBJECTS` entry (`main .num` is gone), the header lookup (`.th-hero`), `FIGURE_LINES` (`.th-facts > li`), and `largest` of its `APPS` entry (no bars). The area list keeps section 06 for the link of page 24.
- Existing forms now called for other pages, or for this one, that may need its name in their pattern: `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, `the figures of the … project page are in <columns> columns`, `no figure of the … project page sits in a box of its own`, `the hero copy of the … project page holds, in order, …`, `no capture of the … project page is a button`, `figure <position> of the … project page is the number of <source>` (source "areas in its tested areas list"), `the page data of the … project page in src/core holds no count of scenarios` (here "… and no share"; `COUNT_KEYS` of the oracle lists the keys), `the figures of the Menú project page sit <layout>`, the header capture of `<template>` with Menú at 960x900 and 1920x1080, and every view-transition form with `Tareas Hogar` and `#neurohogar`.
- "About" a tilt is a tolerance under half a degree, so a mutated angle fails.
- New step forms:
  - `the Tareas Hogar project page's ground is the deep green <ground> with a <glow> glow at its top right`
  - `the accent of the Tareas Hogar project page is the sage <accent>` (the value now an Examples cell)
  - `the filled button and the done checks of the Tareas Hogar project page are the sage <accent> with dark <ground>`
  - `the header phone of the Tareas Hogar project page sits <place> the copy` (`on top of`, `at the left of`)
  - `the header phone of the Tareas Hogar project page is tilted about <tilt>deg to the left`
  - `research rule <position> of the Tareas Hogar project page shows the number "<number>" before its title`
  - `the phones of the app screens of the Tareas Hogar project page are tilted about <tilt>deg, alternately to each side, the first to the left`
  - `the title and line of every app screen of the Tareas Hogar project page are centred under its phone`
  - `evolution row <position> of the Tareas Hogar project page is dated "<date>" and reads "<line>"`
  - `every evolution row of the Tareas Hogar project page is a done row with a check in the sage <sage>`
  - `the checks of the evolution rows of the Tareas Hogar project page are hidden from assistive technology`
  - `the day of every evolution row of the Tareas Hogar project page is in monospace capitals in the sage <sage>, above its line`
  - `a rule runs under every evolution row of the Tareas Hogar project page`
  - `tested area <position> of the Tareas Hogar project page reads "<area>" and nothing else`
  - `the tested areas of the Tareas Hogar project page are a list of outlined pills, with no count, no bar, no share and no total`
  - `the Tareas Hogar project page shows no count of scenarios`
  - `the callout of the Tareas Hogar project page reads "<callout>"`
  - `the callout of the Tareas Hogar project page has a sage rule at its left and a dark green <ground> ground`
  - `the page data of the Tareas Hogar project page in src/core takes its callout from the Tareas Hogar panel, with no second copy of it`
  - `the panel's stones span the screen edge to edge behind the hero of the Tareas Hogar project page, fading into the page at their foot`
  - `the stones of the Tareas Hogar project page are hidden from assistive technology`
  - `neither the header phone nor the stones of the Tareas Hogar project page cause sideways scroll`
  - `the figures of the Tareas Hogar project page are one list in the hero's copy`
  - `every figure of the Tareas Hogar project page is in monospace: its number in bold in the sage <sage>, then its label`
  - `no figure of the Tareas Hogar project page has a mark or a rule`
  - `the sections of the Tareas Hogar project page are <rows> rows of the pending list, one under the other in one column`
  - `a rule in <rule> runs over the first row of the Tareas Hogar project page and under every row`
  - `every row of the Tareas Hogar project page opens on an empty checkbox in the gutter, before its name line and its heading`
  - `the checkboxes of the Tareas Hogar project page are hidden from assistive technology and are not controls`
  - `the contact call to action of the Tareas Hogar project page has no checkbox`
  - `the research rules of the Tareas Hogar project page are an ordered list of callouts, each with a sage rule at its left and a dark green <ground> ground`
  - `the numbers of the research rules of the Tareas Hogar project page are in sage and hidden from assistive technology`
  - `the research rules of the Tareas Hogar project page are in <columns> columns`
  - `every step of section 03 of the Tareas Hogar project page is numbered in a rounded sage square`
  - `the phone of section 03 of the Tareas Hogar project page sits <place> the steps` (`centred under`, `at the right of`)
  - `the phone of section 03 of the Tareas Hogar project page is tilted about <tilt>deg to the right`
  - `the tag of every evolution row of the Menú project page sits <place> its line` (`above`, `beside`)
  - `the app screens of the Menú project page sit <layout>` (`one under the other, each with its text beside the phone`, `side by side in a row`): read where the screens sit, not a number of columns, as the template's grid has four tracks at 720px and Menú fills two (D12)
- Retired step forms with nothing left to call them: `the Tareas Hogar project page's ground is the deep green #0b221a with a #26543e glow`, `the accent of the Tareas Hogar project page is the sage #9ed0b4` (as literals), `the date of every evolution row of the Tareas Hogar project page sits <place> its line` (its reading serves the Menú form). Tareas Hogar leaves these, which keep other callers: `the header phone of the … project page sits <place> the title`, `the first figure of the … project page is the sum of the counts of its area rows` and `… is the count of the … badge`, `area row …`, `the bar of area row …`, `evolution row … has the code tag …` and the print forms, whose `stones` piece goes.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `tareas-hogar/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 6, 8, 11, 12, 16, 37, 42, 45, 46, 47 and 48.
- The layout and the transition come with the sample merged before core (`tareasLayout`, the `.th-*` rules, the `th-*` transition names); they are not on master (D9).
- `tareasLayout` reads the callout from the page data (`page.callout`, D24), not from the panel.
- The sample writes each day of the history as `<time>` with no `datetime`: "12 nov" is not a valid date string, so that is not valid HTML. Give it a valid `datetime` or use another element; the text stays the data's (S25).
- `e2e/online-cv.mjs`: Flow 37 is rewritten (it reads `.num`, `.leaf`, `.figures`, `.views`, `.rows`, `.areas` and the counts, and prints), Flow 45 gains the 719x900 and 720x900 windows, and Flow 47's `SHARED` gains `tareas-hogar` (`th-callout`, `th-kicker`, `th-phone`, `th-title`), which leaves Menú alone in step 5.
- The template's rules written only for this page (`.tareas-hogar` with `.figures`, `.rows`, `.bars`, `.leaf`, `.views` or `.intro`) draw nothing once it leaves the template: remove them. Menú keeps the template as it is, with no visible change.
- Transition: probe it with `node scripts/vt.mjs rate tareas-hogar` and `node scripts/vt.mjs frames tareas-hogar`, and report the rate.
- Check against the scenarios: the phone at the left of the copy exactly from 960px (10); no sideways scroll at any R14 size with the tilted phones and the stones (32); the rules two by two and the screens three in a row exactly from 720px (35, 19); the task panel's phone at the right of the steps exactly from 960px (36); the text over the stones, the callouts, the pills and the days reaching 4.5 to 1 (29). D6: no print rule of its own. D3: no figure in a box.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now nine) or rendered by the template (Menú alone), and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; the callout of the page is the panel's own record, not an equal text; the first fact is the length of the areas list, whatever its length; the data of a page with a layout of its own that lists areas by name holds no count and no share; no text of `tareasLayout` is a literal in one language, and `ui` reads this page's texts from its page data, not from the panel; the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/tareas-hogar-page.feature`, `features/menu-page.feature`, `features/project-page.feature`, `features/pyzza-page.feature`, `features/view-transition.feature`.

## qa
New or changed flows, and what only QA covers: Flow 37 (rewritten: the page reading as the app's calm pending list; the stones edge to edge fading into the page, with the tilted phone and the copy over them; the facts as quiet lines with no boxes; the rows with their empty checkboxes, which do nothing and take no focus; the callouts, the squares, the tilted phones and the history as they look across 720px and 960px; no count of scenarios anywhere on the page; no sideways scroll; the decorations absent from the accessibility tree); Flow 47 step 3g (new: the four Tareas Hogar elements travelling and resizing into the hero and back, with the simulated clock and screenshots at the start, middle and end; everything else fading) and step 5 (Menú the only plain page); Flow 45 (Menú's figures, screens and progress tags across 720px); Flows 16 and 48 (Tareas Hogar added to the reduced-motion and first-frame checks); Flow 42 (the Pyzza! window against Menú's). No print step for this page (D6).
