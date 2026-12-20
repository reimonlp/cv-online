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

## Specs

- **S1** (§2 Project page (definition), D1, D2): «Five of them share R48's template; the Germinator, reiBOT, Curso Inicial, Pyzza! and Centro de Estudiantes pages have a layout of their own (R49, R52, R53, R55, R56) and travel to and from their panels with a view transition (R59)»
- **S2** (R48 Content as data, D1, D2): «the Curso Inicial page (R53), the Pyzza! page (R55) and the Centro de Estudiantes page (R56): their»
- **S3** (R53 (intro), D2): «except that its layout is its own and not the template's: the page is the panel's month, with no numbered sections, and it continues the look of its panel (R37).»
- **S4** (R53 (intro), D2): «It travels to and from its panel with a view transition (R59).»
- **S5** (R53 page header, D2, D4): «with "2022" in the accent on a line of its own»
- **S6** (R53 page header, D2, D4): «the window is at the right of the copy from 960px wide and on top of it below»
- **S7** (R53 page header, D4): «with the panel's round seal "Ingreso 2022" / "2022 intake" over the window's corner, both over the panel's ghost "16" in gold, decorative and hidden from assistive technology»
- **S8** (R53 figures, D2): «laid out as the calendar's header row on the panel's crimson band (#8d1230): a band tilted as the panel's and painted edge to edge under the hero, with the four figures in it, two by two below 720px wide and four in a row from 720px»
- **S9** (R53 sections, D2): «each with a name line, without its number, and a heading»
- **S10** (R53 sections, D2, D3): «The story runs as the course's five weeks: each section is a week row of a month's grid, with its week and its date in the gutter at the left, in monospace»
- **S11** (R53 sections, D3): «The week labels are data of `src/core` in both languages, not text of the layout, and are decoration, hidden from assistive technology.»
- **S12** (R53 usage, D2, D4): «They are the calendar's events, each a block in the app's blue (#3a87d8) with white text, one under the other below 720px, two by two from 720px and four in a row from 960px. The section no longer shows the seal: it is in the hero.»
- **S13** (R53 rules, D2): «as the cells of one week: two by two below 960px and four in a row from 960px»
- **S14** (R53 pass, D2): «four numbered items in one pass, each a title and a line, with an arrow between one and the next from 960px, where they are four in a row, and one under the other below»
- **S15** (R59 (intro), D2): «The Germinator, reiBOT, Curso Inicial, Pyzza! and Centro de Estudiantes pages»
- **S16** (R59 Shared elements, D2): «Curso Inicial's window, seal, title, label and ghost "16", Pyzza!'s costing window»
- **S17** (R59 Shared elements, D2): «as do Curso Inicial's figures band and its weeks»
- **S18** (R59 The other pages, D2): «the other five project pages»
- **S19** (§6 Project pages, D2): «Five use R48's template, with numbered sections; the Germinator page (R49), the reiBOT page (R52), the Curso Inicial page (R53), the Pyzza! page (R55)»
