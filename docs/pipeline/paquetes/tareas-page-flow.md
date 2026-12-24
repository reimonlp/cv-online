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
