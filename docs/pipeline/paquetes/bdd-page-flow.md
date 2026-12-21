# Package: bdd-page-flow

The bdd-pipeline page (R48) stops using the template it defines: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the fifth of the eight pages left by project-pages-flow (D3 there), after Germinator, Centro de Estudiantes, Curso Inicial and Cinema CEFI, each a feature of its own.

The implementation is already on the integration branch (`41c7ff0` feat(pages), on top of the Cinema CEFI sample), built from the approved design gate sample (screenshots in the sample worktree's `tmp/bdd/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48: its list of pages with a layout of their own and the bdd-pipeline page itself, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified after cinema-page-flow (`bdd-pipeline next --especificacion`); its implementation starts after cinema-page-flow's sync.

What changed (see `src/ui/project.mjs` `bddLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `bddPipelinePage` and `OWN_LAYOUTS`):
- bdd-pipeline page (`main.pipeline-page`): the page is the panel's pipeline run. Behind the hero, the panel's slate grid, edge to edge and fading out under it, and the panel's outlined ghost "Given / When / Then", decorative and hidden from assistive technology. The hero, as the panel: the copy (label, the logo, the title `h1` "bdd-pipeline" with "pipeline" in the accent, the pitch, two buttons) and the panel's role chain (the case, played as on the panel) with no window frame, captioned "un caso típico, cuadro por cuadro" / "a typical case, frame by frame"; the chain at the right from 960px and under the copy below. Under it the four figures as the run's summary, as a test runner prints it: one panel with a green rule at its left and one passed check per line, a green check mark, the number and its label, in monospace; no boxes of figures.
- The story runs down the pipeline's rail: a line at the left of the page with a node for every section, each section's name, without its number, as a pill like the panel's roles, then its heading. The problem. How it works: the four steps as numbered phases, two by two from 720px and one under the other below; the approval, the second, is the human gate, dashed in amber as on the panel. The gates: the six cards as checks that passed, each marked "PASS" (two by two from 720px, three in a row from 960px). Speed: the rows in a terminal (the site's window header, R43, titled "bdd-pipeline"), each tag as a command after "$", two columns from 960px. Where it is used: each project as a link with its name and note and a green light, and no count and no bar (two by two from 720px, three in a row from 960px). The stack. Then the contact.
- The first figure is "6" with "proyectos que lo usan, este sitio incluido" / "projects that use it, this site included": the number of projects in the uses list, not the sum of their scenarios.
- Transition: the shared names are the logo, the title, the label, the role chain and the ghost, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «mientras tanto arrancá la muestra de bdd-pipeline» (while Centro de Estudiantes is implemented).
- L2 (2026-12-20): while the sample was being built, verbatim: «en bdd pipeline no podas los escenarios de cada app pq sino vamos a estar actualizando a cada rato»
- L3 (2026-12-20): after the sample was shown, verbatim: «apruebo»
- L4 (2026-12-20): on the Turnero sample, verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras»; asked whether to redo the other pages without the boxes, «si».

## Decisions

- D1 (2026-12-20, usuario): «mientras tanto arrancá la muestra de bdd-pipeline» (L1): the bdd-pipeline page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «apruebo» (L3): the approved sample is the design, the page as the panel's pipeline run, with its own transition (R59).
- D3 (2026-12-20, usuario): no scenario count on this page (L2). The "where it is used" section shows each project's name and note as a link, with no count and no bar; the first figure is the number of projects that use it, not the total of scenarios. The uses list keeps its present order, fixed in the data, not sorted by a count. The counts leave the page data of `src/core/pages.mjs` (the `count` and `share` of each use and the `scenarios` total); core removes them, and R48's counts for this page and its "from the largest count to the smallest" order are withdrawn. Why: the counts change with every feature of those projects, and the page would need updating all the time.
- D4 (2026-12-20, orchestrator): the panels' own built-with badges (R40), with their scenario counts, stay as they are: D3 is about this page only, and the user did not answer whether the badges should change too. A later request may extend it.
- D5 (2026-12-20, orchestrator): the human gate is the second step of "how it works", the approval. The sample marks it by its place (`:nth-child(2)` in `src/ui/project.css`); core gives the step a mark in the page data (for instance `gate: 'human'`) and ui styles it from that, so the look does not depend on the order.
- D6 (2026-12-20, orchestrator): the role chain moves from the "how it works" section, where the template showed it in a window frame, to the hero, with no frame, and stays the one the case player drives (`main figure.case-frame`, `CASE_FRAME`); "how it works" holds only its steps. The caption is the section's `caption`.
- D7 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R48 has a print clause for this page, it is withdrawn, as R49's, R53's, R54's and R56's were. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»; centro-page-flow D5).
- D8 (2026-12-20, orchestrator): core may add `bdd-pipeline` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8, centro-page-flow D6, curso-page-flow D6 and cinema-page-flow D7.
- D9 (2026-12-20, orchestrator): the grid behind the hero is painted on the page's own background (`body.project:has(.pipeline-page)`), not as an element: an element as wide as the screen went past it at every size (`npm run fit`).
- D10 (2026-12-20, usuario): no boxes of figures (L4). The four figures stay, as the lines of the run's summary (a list, `ul.bd-checks`), each its number and its label as one line.
- D11 (2026-12-21, analyst): the "present order" of D3 is the one R48 lists and the sample renders today: Germinator, Tareas Hogar, This site, Mate, Tinta y Disparate, Menú, bdd-pipeline, written in that order in the page data with no sort. Why: D3 keeps the order but drops the count that produced it, so the data must hold it explicitly.
- D12 (2026-12-21, analyst): R48's template rules (the header with its four figures in a row, the numbered sections, the case in a window frame beside the steps, the usage bars) stay as the template of the pages that still use it, Tareas Hogar (R50), Turnero (R51) and Menú (R57); the bdd-pipeline page gets a layout clause of its own, as R49, R52 to R56 have, and "four use R48's template" becomes three. Why: same split as the five pages before it; this feature changes only bdd-pipeline's page.
- D13 (2026-12-21, analyst): the role chain in the hero keeps R48's playing rules: it plays while about a third of it is on screen and starts over each time it comes back, shows finished with reduced motion (R21), is hidden from assistive technology and carries the panel's text alternative (R25) in the page language. R48's window frame with the R43 header and its "stays in view beside the steps while they scroll" are withdrawn for this page. On arrival through the transition the chain travels into the page's chain as the page first paints it, then plays as above. Why: D6 moves the chain, not its behaviour; the sticky rule had nothing left to sit beside.
- D14 (2026-12-21, analyst): the marks of the run are decoration, hidden from assistive technology and the same in both languages: the summary's check marks, the gates' "PASS", the "$" before every speed tag (the first, "ya pasó, no se repite" / "already passed, never repeated", included, as in the approved sample), the uses' green lights, the rail and its nodes, the grid and the ghost. Why: D2 approved them as shown; the readable content (figures, tags, titles, links) is unchanged text.
- D15 (2026-12-21, analyst): the other three figures stay with their R48 sources: "10" roles (the panel's roles), "0" runtime dependencies and "163" commits in 6 weeks (bdd-pipeline's first six weeks, from 2026-11-05). Why: none of them moves with every feature of the projects that use it, which was the reason of L2; "6" projects is counted from the uses list, so it follows the list.
- D16 (2026-12-21, analyst): the sections show their names without the number (germinator-page-flow S8, curso-page-flow S9, cinema-page-flow S10); the four steps of "how it works" stay numbered, as phases; the summary's four figures run one under the other at every width (cinema-page-flow S9). Why: precedent of the pages with a layout of their own and the approved sample.
- D17 (2026-12-21, analyst): no product question is left open: D1 to D16 and the approved sample cover every rule this page needs against R48 and R59.

## Specs

- **S1** (§2 Project page (definition), D12): «Three of them share R48's template; the bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes pages have a layout of their own (R61, R49, R52, R53, R54, R55, R56)»
- **S2** (Project pages (summary), D12): «Three use R48's template (Tareas Hogar, Turnero del CED and Menú), with numbered sections; the bdd-pipeline page (R61)»
- **S3** (R48 Content as data, D12): «which are the bdd-pipeline page (R61), the Germinator page (R49)»
- **S4** (R48 Header, D2): «the bdd-pipeline page's is 84px, R61»
- **S5** (R48 Figures, D3, D15): «"6" with "proyectos que lo usan, este sitio incluido" / "projects that use it, this site included"»
- **S6** (R48 Figures, D3): «6 is the number of projects in the uses list of "Where it is used" below, counted from the list and not the sum of their scenarios (no count of scenarios is shown on this page, R61)»
- **S7** (R48 Sections, D16): «each with a number and name line (on the template; the bdd-pipeline page shows the name without its number, R61)»
- **S8** (R48 How it works, D6, D13): «On the bdd-pipeline page the diagram is not in this section: it is in the hero, with no frame, and the section holds only the four steps (R61)»
- **S9** (R48 Where it is used, D3, D11): «six projects, in this fixed order, written so in the data and not sorted by any number»
- **S10** (R48 Where it is used, D3): «The page shows no count of scenarios, no bar and no total: the counts change with every feature of those projects, and the page would need updating all the time; the data of `src/core` holds none.»
- **S11** (R48 Where it is used, D4): «The badges of the panels (R40) keep their counts.»
- **S12** (R48 Links (fix)): «the five usage links to the portfolio (`../#proyectos`, `../#neurohogar`, `../`, `../#disparate`, `../#menu`)»
- **S13** (R48 Print, D7): «The bdd-pipeline page has no print rule of its own (R61).»
- **S14** (R7, D7): «the bdd-pipeline page has no print rule (R61)»
- **S15** (R57 Menú in bdd-pipeline, D3): «a "Dónde se usa" link to `../#menu`, with no count, and the first figure over six projects (R48, R61)»
- **S16** (R61 (intro), D2, D12): «The bdd-pipeline page has a layout of its own and not the template's, as R49 and R52 to R56 do: the page is the panel's pipeline run, with the sections as the stages of a pipeline, and it continues the look of its panel.»
- **S17** (R61 (intro), D12): «R48's figures in a row, its numbered section names, its case in a window frame beside the steps (and the frame staying in view), its usage bars and counts and its print are the template's and do not apply to this page.»
- **S18** (R61 (intro), D2): «It travels to and from its panel with a view transition (R59).»
- **S19** (R61 Grid and ghost, D2, D9, D14): «painted on the page's own background and not as an element (an element as wide as the screen overflows it), and the panel's outlined ghost "Given / When / Then", three lines, decorative and hidden from assistive technology.»
- **S20** (R61 Hero, D2, D6): «And the panel's role chain, the case played as on the panel (R22), with no window frame, no border and no header, captioned "un caso típico, cuadro por cuadro" / "a typical case, frame by frame"»
- **S21** (R61 Hero, D2): «The chain is at the right of the copy from 960px wide and under the copy below.»
- **S22** (R61 Chain, D13): «It plays while about a third of it is on screen and starts over each time it comes back; with reduced motion nothing moves and it shows finished (R21); it is hidden from assistive technology and carries the panel's text alternative (R25) in the page language»
- **S23** (R61 Chain, D13): «On arrival through the transition it travels into the page's chain as the page first paints it, then plays as above (R59).»
- **S24** (R61 Summary of the run, D10, D16): «the four one under the other at every width»
- **S25** (R61 Summary of the run, D2, D10): «There are no boxes of figures.»
- **S26** (R61 Summary of the run, D14): «The check mark is decoration, hidden from assistive technology and the same in both languages; the figure and its label are the text.»
- **S27** (R61 Summary of the run, D3, D15): «The first figure is the number of projects of "Where it is used", not a sum of scenarios; the other three keep the sources of R48.»
- **S28** (R61 Rail, D14, D16): «Each section shows its name without its number»
- **S29** (R61 Rail, D14): «The rail and its nodes are decoration, hidden from assistive technology.»
- **S30** (R61 How it works, D5, D16): «The second, "Aprobar." / "Approve.", the approval, is the human gate: its card has a dashed amber border (#fbbf24 at 60%), an amber-tinted ground, its number ring and its lead in amber, as the panel marks the approval.»
- **S31** (R61 How it works, D5): «The data of the step carries the mark (`gate: 'human'`) and the layout styles it from the data, not from its position.»
- **S32** (R61 How it works, D6): «The section holds no case: the chain is in the hero.»
- **S33** (R61 The gates, D14): «a vertical "PASS" in green monospace at its left»
- **S34** (R61 The gates, D2): «two by two from 720px wide, three in a row from 960px and one under the other below.»
- **S35** (R61 Speed, D2, D14): «each tag as the command after a grey "$" in green monospace, with its line under it, in two columns from 960px wide and one below. The first tag, "ya pasó, no se repite" / "already passed, never repeated", carries the "$" like the others.»
- **S36** (R61 Where it is used, D3, D11, D14): «There is no count, no bar and no total anywhere in the section (R48).»
- **S37** (R61 Where it is used, D2, D14): «a green light at its left, decoration hidden from assistive technology»
- **S38** (R61 Where it is used, D2): «Two by two from 720px wide, three in a row from 960px and one under the other below, each at least 44 pixels high (R10).»
- **S39** (R61 Print, D7): «the page has no print rule of its own and no print check»
- **S40** (R61 Shared names, D2): «the logo, the title, the label, the role chain and the ghost, and no others»
- **S41** (R59 (intro), D2): «The bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes pages»
- **S42** (R59 Shared elements, D2): «They are bdd-pipeline's logo, title, label, role chain and ghost "Given / When / Then" (the same five elements on the panel and on the page, R61)»
- **S43** (R59 Shared elements, D2): «bdd-pipeline's summary of the run, its rail and its sections and Germinator's leaf of traces»
- **S44** (R59 The other pages, D12): «the other three project pages (Tareas Hogar, Turnero del CED and Menú)»
