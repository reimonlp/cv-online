# Package: germinator-page-flow

The Germinator page (R49) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the first of the eight pages left by project-pages-flow (D3 there), each a feature of its own.

The implementation is already on the integration branch (`489d496` feat(pages)), built from the approved design gate sample (screenshots in `tmp/germinator-flow/`, tracking `odd/tasks/project-pages-flow.md` T4, L4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R49, R59), `features/`, the acceptance steps, the unit tests and QA in line with it.

What changed (see `src/ui/project.mjs` `germinatorLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Germinator page (`main.board-page`): the page is the panel's board. The hero has the label, the title `h1`, the pitch, the panel's three spec rows (CONTROL, CENTRAL, ACCESO, the panel's own data), the two buttons, and the panel's phone with the climate capture and its caption, over the panel's leaf of traces, which stays behind the hero only and fades out before the story. The four figures read as one readout strip. A copper trace runs down the page and every section hangs from it on a pad, with its name without its number and its heading: the problem; the cabinet with its list beside the render and its markers from 960px; the layers wired one under the other; the heater's five cuts in series on one line (horizontal from 960px, vertical below, ending at the 250 W heater); the advisor beside its phone; the app's five screens; the tested areas as bars; the stack; the contact.
- Transition: the shared names are Germinator's title, label, spec rows, phone and its caption, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «por germinator» (after being asked which of the eight pages to start with).
- L2 (2026-12-20): after the sample was shown, verbatim: «si, aprobado, seguí con el pipeline»
