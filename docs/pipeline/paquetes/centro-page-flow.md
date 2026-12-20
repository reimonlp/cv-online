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
- D5 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»).
- D6 (2026-12-20, orchestrator): core may add `centro-estudiantes` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and project-pages-flow L7 («Ampliar a core»).
