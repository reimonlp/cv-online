# Package: curso-page-flow

The Curso Inicial page (R53) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the third of the eight pages left by project-pages-flow (D3 there), after Germinator and Centro de Estudiantes, each a feature of its own.

The implementation is already on the integration branch (`5c1fb14` feat(pages)), built from the approved design gate sample (screenshots in the sample worktree's `tmp/curso-flow/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R53, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified while centro-page-flow is implemented (`bdd-pipeline next --especificacion`); its implementation starts after centro-page-flow's sync.

What changed (see `src/ui/project.mjs` `cursoLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Curso Inicial page (`main.month-page`): the page is the panel's month. The hero, as the panel: the copy (label, title `h1` "Curso Inicial" with "2022" in yellow on its own line, pitch, two buttons) and the window with the original timetable and the panel's round seal "Ingreso 2022" over its corner, over the panel's ghost "16"; the window at the right from 960px and on top below, as on the panel. Under it the panel's crimson band, tilted and edge to edge, holds the four figures as the calendar's header row (two by two below 720px, four in a row from 720px). The story runs as the course's five weeks: each section a week row with its week and date in the gutter ("SEM 1 · 1/2" to "SEM 5 · 28/2", "WK" in English) and the month's grid lines, its name without its number and its heading in the cell. How it is used: the four steps as the calendar's events, the app's blue with white text (one under the other below 720px, two by two from 720px, four in a row from 960px). The rules: the four cards as the cells of one week (two by two, four in a row from 960px). From the code to the calendar: one pass of four numbered steps, arrows between them from 960px. The stack. Then the contact.
- Transition: the shared names are the window, the seal, the title, the label and the ghost "16", and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «curso inicial» (after being asked which page to sample while Centro de Estudiantes is implemented).
- L2 (2026-12-20): after the sample was shown, verbatim: «se aprueba todo»

## Decisions

- D1 (2026-12-20, usuario): «curso inicial» (L1): the Curso Inicial page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «se aprueba todo» (L2): the approved sample is the design, the page as the panel's month, with its own transition (R59).
- D3 (2026-12-20, usuario, with the sample): the week labels of the gutter ("SEM 1 · 1/2" … "SEM 5 · 28/2", "WK 1 · 1/2" … in English) are page data of `src/core` in both languages, not text of `src/ui`; the sample writes them in `cursoLayout` and core moves them. They are decoration, hidden from screen readers. The sample said so when it was shown and was approved with it.
- D4 (2026-12-20, usuario, with the sample): the panel's round seal moves to the hero, over the window's corner as on the panel, and the "how it is used" section no longer shows it. The sample said so when it was shown and was approved with it.
- D5 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R53 has a print clause for the page, it is withdrawn, as R49's and R56's were. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»; centro-page-flow D5).
- D6 (2026-12-20, orchestrator): core may add `curso-inicial` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and centro-page-flow D6.
