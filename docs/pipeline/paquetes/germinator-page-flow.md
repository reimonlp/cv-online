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
- **S12** (§4 R49 print; L2): «the toggle, the buttons and the leaf of traces hidden and every section whole; the readout strip, the heater's cuts and the phones as on screen (R7, R45).»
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
- D5 (2026-12-20, spec-writer): sections show their name without their number, as R52 and R55; the page prints as R48's with the leaf hidden. Why: D2, and R7's print rule is unchanged.
