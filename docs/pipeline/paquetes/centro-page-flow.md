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

## Specs

- **S1** (§2 Project page (definition), D1, D2): «Six of them share R48's template; the Germinator, reiBOT, Pyzza! and Centro de Estudiantes pages have a layout of their own (R49, R52, R55, R56) and travel to and from their panels with a view transition (R59)»
- **S2** (R48 Content as data, D1, D2): «which are the Germinator page (R49), the reiBOT page (R52), the Pyzza! page (R55) and the Centro de Estudiantes page (R56): their»
- **S3** (R56 (intro), D2): «except that its layout is its own and not the template's: the page is the panel's poster, with no numbered sections, and it continues the look of its panel. It is dark in the palette of the Student Union panel»
- **S4** (R56 (intro), D2): «It travels to and from its panel with a view transition (R59). The election figures»
- **S5** (R56 page header, D2, D4): «the panel's team photo, described as "El equipo de Franja Morada frente a la Facultad de Informática" / "The Franja Morada team in front of the School of Computer Science", with rounded corners and no window frame, spanning the full width of the page's column above everything else, 16:9 below 960px wide and 21:9, at most 44% of the screen's height, from 960px; and, in one band under the photo, the copy (label, title, pitch and buttons) and the panel's card of two figures, "61,92 %" / "61.92%" with "de los votos emitidos" / "of the votes cast" and "+3.500" / "+3,500" with "vistas de las clases abiertas grabadas" / "views of the recorded open classes" (the panel's, R29), the card beside the copy from 960px wide and under it below. The photo is not enlarged.»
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

D5 and D6 write no spec rule: D5 adds no print clause (R56's print line is unchanged) and D6 is a change to `acceptance/oracle.ts`, not to the spec.
