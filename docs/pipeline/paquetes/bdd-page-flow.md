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
- L5 (2026-12-21): with the scenarios written and before approving them, verbatim: «fijate si podes mejorar aun mas el diseño de bdd-pipeline, intenta no dejar datos q luego tenga q estar actualizando». A second sample follows on feat/bdd-flow: the phases as joined pipeline stages with the way back drawn, the gates as one panel of passed checks, and no figure that ages (the commit count, the Node version, the scenario counts left in the data).
- L6 (2026-12-21): after the second sample was shown, verbatim: «las insignias son independientes de lo q estamos tocando ahora, se aprueba la muestra»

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
- D18 (2026-12-21, usuario): «se aprueba la muestra» (L6): the second sample (`746dbe9`, on master) is the design; it replaces the first where they differ (D19 to D24). Why: L5 asked for a better page with no data that has to be kept up to date.
- D19 (2026-12-21, usuario): no figure that ages (L5). The run's summary is "6" projects that use it, this site included (counted from the uses list), "10" roles, each with its own gate (counted from the panel's roles), "1" human approval, mine, before any code is written ("1 aprobación humana, la mía, antes de escribir código" / "1 human approval, mine, before any code is written"), and "0" runtime dependencies, in that order. "163 commits en 6 semanas" leaves the page; D15 is superseded for it. The page names no version of Node ("Node.js" in the chips and the stack text) and no count of build roles in the text ("Los roles de implementación, de `core` a `qa`" / "The build roles, from `core` to `qa`"); the uses keep no count in the data (D3). Why: each of these would need an edit as the project moves on.
- D20 (2026-12-21, usuario): the four phases of "how it works" are the stages of a pipeline (L5): one under the other below 960px, each joined to the next by a downward arrow; four in a row from 960px, joined by arrows pointing right, with a dashed bracket under the third and fourth stages, the way back from the fix to the build. Each stage opens on its number and its lead, its text under them. The data marks the approval as the human gate (`gate: 'human'`, dashed and amber, D5) and the fix as the way back (`gate: 'loop'`). The arrows and the bracket are decoration, hidden from assistive technology.
- D21 (2026-12-21, usuario): the gates are one panel of passed checks, as a pull request shows them (L5), not a grid of cards: a head with a check mark, "Todos los gates en verde" / "All gates green" (page data) and how many passed out of how many ("6/6"), counted from the cards; then one row per gate with a check mark, its name, its text and a "PASS" mark, a rule between rows; from 720px the name and the text side by side. The check marks and "PASS" are decoration (D14).
- D22 (2026-12-21, usuario): the speed terminal keeps two columns from 960px and ends on a prompt, "$" and a cursor that blinks, across both columns; with reduced motion the cursor stays still. Decoration, hidden from assistive technology.
- D23 (2026-12-21, usuario): every card of "where it is used" carries an arrow at its right that moves on hover, as a link; decoration.
- D24 (2026-12-21, usuario): the panels' built-with badges and their scenario counts stay out of this feature (L6, D4 holds): «las insignias son independientes de lo q estamos tocando ahora».
- D25 (2026-12-21, orchestrator): the rail follows the approved sample (L6) where the spec's first wording did not: the section names are set as they are written, not in capitals, and the contact has no node, though the line runs past it. Why: the user approved what the sample shows.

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
- **S11** (R48 Where it is used, D4, D24): «The badges of the panels (R40) keep their counts.»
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
- **S27** (R61 Summary of the run, D3, D19): «The first figure is the number of projects of "Where it is used", not a sum of scenarios, counted from the list; the second is the number of the panel's roles, counted from them; the third and the fourth are fixed by design (R48).»
- **S28** (R61 Rail, D14, D16): «Each section shows its name without its number»
- **S29** (R61 Rail, D14): «The rail and its nodes are decoration, hidden from assistive technology.»
- **S30** (R61 How it works, D5, D16): «The second, "Aprobar." / "Approve.", the approval, is the human gate: its card has a dashed amber border (#fbbf24 at 60%), an amber-tinted ground, its number ring and its lead in amber, as the panel marks the approval.»
- **S31** (R61 How it works, D5, D20): «The data of the steps carries both marks (`gate: 'human'` and `gate: 'loop'`) and the layout styles them from the data, not from their position.»
- **S32** (R61 How it works, D6): «The section holds no case: the chain is in the hero.»
- **S33** (R61 The gates, D14, D21): «a "PASS" mark at the right»
- **S34** (R61 The gates, D21): «from 720px wide the title and the line are side by side»
- **S35** (R61 Speed, D2, D14): «each tag as the command after a grey "$" in green monospace, with its line under it, in two columns from 960px wide and one below. The first tag, "ya pasó, no se repite" / "already passed, never repeated", carries the "$" like the others.»
- **S36** (R61 Where it is used, D3, D11, D14): «There is no count, no bar and no total anywhere in the section (R48).»
- **S37** (R61 Where it is used, D2, D14, D23): «a green light at its left and an arrow "→" at its right, as a link, both decoration hidden from assistive technology»
- **S38** (R61 Where it is used, D2): «Two by two from 720px wide, three in a row from 960px and one under the other below, each at least 44 pixels high (R10).»
- **S39** (R61 Print, D7): «the page has no print rule of its own and no print check»
- **S40** (R61 Shared names, D2): «the logo, the title, the label, the role chain and the ghost, and no others»
- **S41** (R59 (intro), D2): «The bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes pages»
- **S42** (R59 Shared elements, D2): «They are bdd-pipeline's logo, title, label, role chain and ghost "Given / When / Then" (the same five elements on the panel and on the page, R61)»
- **S43** (R59 Shared elements, D2): «bdd-pipeline's summary of the run, its rail and its sections and Germinator's leaf of traces»
- **S44** (R59 The other pages, D12): «the other three project pages (Tareas Hogar, Turnero del CED and Menú)»
- **S45** (R61 Summary of the run, D19): «"1 aprobación humana, la mía, antes de escribir código" / "1 human approval, mine, before any code is written", "0 dependencias en tiempo de ejecución" / "0 runtime dependencies", in that order»
- **S46** (R61 Summary of the run, D19): «No figure ages with the project: the page shows no count of commits, no span of the project's life (such as "in 6 weeks") and no version of a tool; a measurement of a past run, such as "from 42 s to 2 s", is no such figure.»
- **S47** (R48 Figures, D19): «None of them is a figure that ages with the project, so the page needs no update as it moves on.»
- **S48** (R48 Built with, D19): «chips "TypeScript", "Node.js", "Claude Code"»
- **S49** (R48 How it works, D19): «"Implementar. Los roles de implementación, de `core` a `qa`, trabajan por turnos»
- **S50** (R61 How it works, D20): «Below 960px wide the four are one under the other, each joined to the next by an arrow pointing down; from 960px they are four in a row, joined by arrows pointing right, with a dashed green bracket under the third and fourth stages, the way back from the fix to the build.»
- **S51** (R61 How it works, D20): «each stage a card with a thin slate border that opens on its number (a ring with a counter, in green) and its lead in bold white, its text under them»
- **S52** (R61 How it works, D20): «The arrows and the bracket are decoration, hidden from assistive technology.»
- **S53** (R61 The gates, D21): «The panel has a head with a green check mark, "Todos los gates en verde" / "All gates green" (a text of the page's data) and, at its right, how many passed out of how many, "6/6", written by the layout and counted from the gates (never a typed figure).»
- **S54** (R61 The gates, D21): «Under the head, one row per gate, in R48's order, with a rule between rows: a green check mark, the title in white monospace, the line in slate and a "PASS" mark at the right»
- **S55** (R61 The gates, D14, D21): «The check marks and "PASS" are decoration, hidden from assistive technology and the same in both languages»
- **S56** (R61 Speed, D22): «After the last row the terminal ends on a prompt: a grey "$" and a green block cursor that blinks, across both columns from 960px wide; with reduced motion (R21) the cursor stays still.»
- **S57** (R61 Speed, D22): «The "$" and the cursor are decoration, hidden from assistive technology»
- **S58** (R61 Where it is used, D23): «the arrow is slate and turns green and moves 3px to the right on hover and with the keyboard's focus»

## Artifacts

- Gherkin: `features/project-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S19, S20, S21, S22, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39, S45, S46, S47, S48, S49, S50, S51, S52, S53, S54, S55, S56, S57, S58), changed: 3 (comment: rendered by the page's own layout), 15 (the logo 84px at every width, sizes across 960px), 17 (the first figure "6" "proyectos que lo usan, este sitio incluido" / "projects that use it, this site included"), 18 (the first figure is the number of projects in the uses list, not a sum of counts), 19 (now the template's rule on the three pages that keep it: Tareas Hogar, Turnero and Menú, two by two below 720px and four in a row from 720px; it no longer reads the bdd-pipeline page), 20 (name lines without numbers), 25 (the role chain in the hero with no frame, border or header, captioned under it; section 02 holds no case), 27, 28 (the hero's chain keeps the panel's styling and R22's rules), 29 to 32 (the hero's chain: plays from about a third on screen, starts over, reduced motion, text alternative; only their comments and tags change), 33 (the hero's copy in order and the chain at the right of it from 960px and under it below, replacing the window frame beside the steps), 36 (each gate card marked "PASS", hidden from assistive technology; one, two and three columns across 720px and 960px), 38 (speed as a terminal under the "bdd-pipeline" window header, every tag after a "$" hidden from assistive technology, one column below 960px and two from 960px, replacing the tag beside its line), 40 (six projects in the fixed order, each a link with no count), 41 (no count, no bar and no total in "Where it is used" and none in the page data, replacing the usage bars), 51 (the bdd-pipeline row moves to its own layout; comment names the template's print as not applying to the pages with a layout of their own); new 52 (the panel's grid painted on the page's background behind the hero and the ghost "Given / When / Then", hidden from assistive technology), 53 (the run's summary: one list on one panel with a green rule, one line per figure with a check mark hidden from assistive technology, one column at every width, no box of figures), 54 (the rail with a node per section and the contact, the names as pills, the rail hidden from assistive technology), 55 (the steps as numbered phases with a green ring, one column below 720px and two from 720px), 56 (the approval, step 2, as the human gate in amber, from the step's data mark and on no other step), 57 (the uses as cards that are one link with a green light hidden from assistive technology, one, two and three columns across 720px and 960px, at least 44 pixels high), 58 (the panels' built-with badges keep their counts); retired 47 and 48 (print, D7). Second sample (D18 to D24): changed 17 (figures 3 and 4 now "1" "aprobación humana, la mía, antes de escribir código" / "human approval, mine, before any code is written" and "0" runtime dependencies; "163 commits" gone), 18 (an Outline: figure 1 counted from the uses list, figure 2 from the panel's roles), 23 (step 3 "Los roles de implementación, de core a qa, …" / "The build roles, from core to qa, …"), 36 (the gates as one panel of passed checks: head with "Todos los gates en verde" / "All gates green" and "6/6" counted from the gates, one row per gate with check mark, title, line and "PASS", line under the title below 720px and beside it from 720px; no longer cards in one, two or three columns), 38 (the terminal ends on a prompt with a blinking cursor across its columns; the "$" marks and the cursor hidden from assistive technology), 42 ("Node.js" in the chips and the text, no version), 55 (the steps as pipeline stages: one under the other with arrows pointing down below 960px, four in a row with arrows pointing right and the dashed bracket under the third and fourth from 960px; arrows and bracket hidden from assistive technology; no longer two by two from 720px), 57 (an arrow "→" at the right of each usage card, hidden from assistive technology); new 59 (no count of commits, no span of the project's life, no version of a tool), 60 (the fix is the way back, from its data mark, the bracket under it and the build, from 960px), 61 (the terminal's cursor blinks, still with reduced motion), 62 (the usage card's arrow slate, green and 3px to the right on hover and with the keyboard's focus). Retired indices are not reused. `features/view-transition.feature` (S18, S23, S40, S41, S42, S43, S44): bdd-pipeline rows added to 2 (logo, title, label, role chain, ghost "Given / When / Then"), 3, 4, 5 (panel `#bdd-pipeline`: back link, contact's way back, browser's back), 6, 7, 8, 9, 10 and 13 (summary of the run, rail and section not shared); dropped from 11 (now the other three pages); 1 only retagged; new 14 (on arrival the role chain stays as the page first paints it while the transition runs and plays once it is over). The scenarios this package touches carry only its `@s` tags.
- QA: `qa/online-cv.md` Flow 35 rewritten to the pipeline run (steps 4 and 6 to 13, 18 and 19; step 20, print, removed by D7), then to the second sample (step 6: the four figures with "1 aprobación humana…" and nothing that ages; step 8: the stages with their arrows and bracket across 960px, the build step with no count of roles; step 11: the gates panel with its head, "6/6" and the rows across 720px; step 12: the prompt and its blinking cursor, still with reduced motion; step 13: the usage cards' arrow on hover and focus; step 14: "Node.js"; step 19: the new decorations absent from the accessibility tree and the gates head read); Flow 47 new step 3e (the bdd-pipeline transition both ways; the stages, the gates panel and the terminal fade, not travel), step 5 (three plain pages) and step 6 (bdd-pipeline's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name the bdd-pipeline page too.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 19», «Project page 51»
- S3: project-page «Project page 3», «Project page 51»
- S4: project-page «Project page 15»
- S5: project-page «Project page 17»
- S6: project-page «Project page 18»
- S7: project-page «Project page 20»
- S8: project-page «Project page 25»
- S9: project-page «Project page 39», «Project page 40»
- S10: project-page «Project page 41»
- S11: project-page «Project page 58»
- S12: project-page «Project page 40»
- S13: project-page «Project page 51» (no print scenario for this page, D7)
- S14: project-page «Project page 51» (no print scenario for this page, D7)
- S15: project-page «Project page 40»
- S16: project-page «Project page 3», «Project page 51», «Project page 55»
- S17: project-page «Project page 19», «Project page 51»
- S18: view-transition «View transition 1», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S19: project-page «Project page 52»
- S20: project-page «Project page 25», «Project page 27», «Project page 28», «Project page 33»
- S21: project-page «Project page 33»
- S22: project-page «Project page 29», «Project page 30», «Project page 31», «Project page 32»
- S23: view-transition «View transition 14»
- S24: project-page «Project page 53»
- S25: project-page «Project page 53»
- S26: project-page «Project page 53»
- S27: project-page «Project page 17», «Project page 18»
- S28: project-page «Project page 20», «Project page 54»
- S29: project-page «Project page 54»
- S30: project-page «Project page 55», «Project page 56»
- S31: project-page «Project page 56», «Project page 60»
- S32: project-page «Project page 25»
- S33: project-page «Project page 36»
- S34: project-page «Project page 36»
- S35: project-page «Project page 38»
- S36: project-page «Project page 41»
- S37: project-page «Project page 57»
- S38: project-page «Project page 57»
- S39: project-page «Project page 51» (no print scenario for this page, D7)
- S40: view-transition «View transition 2», «View transition 3»
- S41: view-transition «View transition 1», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S42: view-transition «View transition 2», «View transition 3»
- S43: view-transition «View transition 13»
- S44: view-transition «View transition 11»
- S45: project-page «Project page 17»
- S46: project-page «Project page 59»
- S47: project-page «Project page 17», «Project page 59»
- S48: project-page «Project page 42»
- S49: project-page «Project page 23»
- S50: project-page «Project page 55», «Project page 60»
- S51: project-page «Project page 55»
- S52: project-page «Project page 55»
- S53: project-page «Project page 36»
- S54: project-page «Project page 36»
- S55: project-page «Project page 36»
- S56: project-page «Project page 38», «Project page 61»
- S57: project-page «Project page 38»
- S58: project-page «Project page 62»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `tests/hardening/project-pages.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S2, S3, S5, S6, S9, S10, S12, S15, S16, S27, S31, S45, S46, S47, S48, S49, S53.
- `OWN_LAYOUTS` already holds `bdd-pipeline` (sample on master), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` still expects the earlier list of own layouts and three template pages more than now: it follows S1 to S3 (three template pages: Tareas Hogar, Turnero, Menú).
- D3, D11: `bddPipelinePage` writes the uses in the fixed order Germinator, Tareas Hogar, Este sitio / This site, Mate, Tinta y Disparate, Menú, bdd-pipeline, with no `sort`, no `count`, no `share` and no `usageRows` (Project page 40, 41); the "Este sitio" 590 and bdd-pipeline 48 literals go. `usageRows` stays: Tareas Hogar and Menú use it for their areas. The first figure stays `uses.length` (Project page 17, 18).
- D5: the second step of `how` carries `gate: 'human'` and no other step does (Project page 56).
- D19 to D21 (second sample, already in `bddPipelinePage` on master): the figures are `uses.length`, `roles.length`, 1 and 0 with their labels, no commit count (Project page 17, 18, 59); the fourth step of `how` carries `gate: 'loop'` and no other step does (Project page 60); the gates section carries its head text `summary` (Project page 36); the build step's text names no count of roles (Project page 23) and the stack says "Node.js" (Project page 42). The core and ui tests that still expect the first sample's figures, "Node 24" or "Siete roles" follow the data.
- D8: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `bdd-pipeline`, nothing else of that file.
- The ui and hardening tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts` `SHARED` gains `bdd-pipeline`: logo (`.bdd-mark.insignia` / `.bd-copy .bdd-mark`), title (`h2` / `h1`), label (`.kicker` / `.bd-copy .kicker`), role chain (`.loop` / `.bd-case .loop`), ghost "Given / When / Then" (`.ghost` / `.bd-ghost`), in that order (as `src/ui/styles.css` names them: `bd-logo`, `bd-title`, `bd-kicker`, `bd-loop`, `bd-ghost`). The `no <piece> of the <project> project page carries a transition name` form gains bdd-pipeline's `summary of the run` (`.bd-checks`), `rail` (`.bd-rail`) and `section` (`.bd-rail > .part`). `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `bdd-pipeline` (core does it first, D8).
- The bdd-pipeline steps of `acceptance/steps/project.ts` that read the template's pieces follow the pipeline run: `figureOf` reads `main .bd-checks > li` (number in `b`, then its words); `accentNodes` and the `SUBJECTS` entry of bdd-pipeline stop reading `.figures dt` and `.num`; `stepsOf` and the case steps find the chain in the hero (`main figure.case-frame` is now `.bd-case`, with no window bar); `section(w, …)` on the `bd-*` parts. `PAGE_FRAME` in `acceptance/steps/index.ts` and the `is hidden` exclusion for `bar of usage row` go if nothing else needs them.
- Existing forms now called for bdd-pipeline (no new code beyond the maps above, unless specific to this page): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, every view-transition form with `bdd-pipeline` and `#bdd-pipeline`, `the <project> project page is laid out in <layout>` for Project page 51; `the figures of the <page> project page sit <layout>` for Tareas Hogar, Turnero and Menú (Project page 19, now an Outline over `<project>`); `the figures of the <page> project page are in <columns> columns` (today Cinema CEFI's only); `no figure of the <page> project page sits in a box of its own` (today Curso Inicial's and Cinema CEFI's; on the summary, no line has a border, radius, shadow or ground of its own apart from the shared panel); `the built-with badge of the <panel> panel shows the count "<count>", the line "<first_line>" and its logo` (bdd-logo, Project page 58).
- New step forms:
  - `figure <position> of the bdd-pipeline project page is the number of <source>` (`projects in its uses list`, `roles of the bdd-pipeline panel's chain`)
  - `the hero of the bdd-pipeline project page shows the role chain of the bdd-pipeline panel, with no window frame, no border and no header`
  - `the role chain of the bdd-pipeline project page is captioned "<caption>" under it, in small monospace capitals in slate`
  - `section 02 of the bdd-pipeline project page holds no case`
  - `the hero copy of the bdd-pipeline project page holds, in order, the label, the logo, the title, the pitch and the buttons`
  - `the role chain of the bdd-pipeline project page sits <place> the copy` (`under`, `at the right of`)
  - `the gates of the bdd-pipeline project page are one panel of passed checks and no grid of cards`
  - `the head of the bdd-pipeline project page's gates panel shows a green check mark, "<head>" and, at its right, "<count>"`
  - `the count in the head of the bdd-pipeline project page's gates panel is counted from its gates`
  - `every gate of the bdd-pipeline project page is a row of the panel with a green check mark, its title in white monospace, its line in slate and a "<mark>" mark at its right, with a rule between rows`
  - `the check marks and the "<mark>" marks of the bdd-pipeline project page's gates panel are hidden from assistive technology`
  - `the line of every gate row of the bdd-pipeline project page sits <place> its title` (`under`, `beside`)
  - `the speed rows of the bdd-pipeline project page are in a terminal under the shared dark window header titled "<window>"`
  - `every speed tag of the bdd-pipeline project page, the first included, is a command in green monospace after a grey "<prompt>", with its line under it`
  - `the terminal of the bdd-pipeline project page ends, after the last row, on a prompt: a grey "<prompt>" and a green block cursor that blinks, across all its columns`
  - `the "<prompt>" marks and the cursor of the bdd-pipeline project page's terminal are hidden from assistive technology`
  - `the cursor of the bdd-pipeline project page's terminal <cursor>` (`blinks`, `stays still`; with the existing `reduced motion is <on|off>`)
  - `the speed rows of the bdd-pipeline project page are in <columns> columns`
  - `the bdd-pipeline project page lists <total> projects where it is used`
  - `usage row <position> of the bdd-pipeline project page links "<name>" and "<note>" to <address>`
  - `section 05 of the bdd-pipeline project page shows no count, no bar and no total`
  - `the page data of the bdd-pipeline project page in src/core holds no count of scenarios`
  - `the background of the bdd-pipeline project page paints the panel's slate grid of <square>px squares behind the hero, edge to edge of the screen, fading out under the hero`
  - `no element of the bdd-pipeline project page draws the grid`
  - `the bdd-pipeline project page shows the panel's outlined ghost "<ghost>" behind the hero, in <lines> lines`
  - `the ghost of the bdd-pipeline project page is hidden from assistive technology`
  - `the figures of the bdd-pipeline project page are a list under the hero, on one panel with a green rule at its left`
  - `the summary of the bdd-pipeline project page is no wider than its text and the screen`
  - `every figure of the bdd-pipeline project page is one line in monospace: a green check mark, its number in bold and its label`
  - `the check marks of the bdd-pipeline project page's figures are hidden from assistive technology`
  - `the sections of the bdd-pipeline project page and its contact call to action run down a rail at the left of the page, with a node for each section and none for the contact`
  - `every name line of the bdd-pipeline project page is a pill in monospace, as it is written, with a thin light border, above its heading`
  - `the rail and its nodes of the bdd-pipeline project page are hidden from assistive technology`
  - `every step of section 02 of the bdd-pipeline project page is a stage card with a thin slate border that opens on its number in a green ring and its lead in bold white, its text under them`
  - `the stages of section 02 of the bdd-pipeline project page are <layout>` (`one under the other, each joined to the next by an arrow pointing down`, `four in a row, each joined to the next by an arrow pointing right`)
  - `the dashed green bracket under the third and fourth stages of section 02 of the bdd-pipeline project page is <bracket>` (`drawn`, `not drawn`)
  - `the arrows and the bracket of section 02 of the bdd-pipeline project page are hidden from assistive technology`
  - `step <position> of section 02 of the bdd-pipeline project page, led by "<lead>", is the way back, with the dashed green bracket running from under it to under the stage before it`
  - `step <position> of section 02 of the bdd-pipeline project page, led by "<lead>", is the human gate, with a dashed amber border, an amber-tinted ground and its number ring and its lead in amber`
  - `no other step of section 02 of the bdd-pipeline project page is marked as the <mark>` (`human gate`, `way back`: one form)
  - `the <mark> of section 02 of the bdd-pipeline project page is the step its page data marks as the <mark>` (`human gate` from `gate: 'human'`, `way back` from `gate: 'loop'`: one form)
  - `every usage row of the bdd-pipeline project page is one link with a green light at its left and an arrow "<arrow>" at its right`
  - `the green lights and the arrows of the bdd-pipeline project page's usage rows are hidden from assistive technology`
  - `the arrow of usage row <position> of the bdd-pipeline project page is slate`
  - `I <action> usage row <position> of the bdd-pipeline project page` (`hover over`, `focus with the keyboard`)
  - `the arrow of usage row <position> of the bdd-pipeline project page is green and <shift>px to the right of where it was`
  - `the bdd-pipeline project page shows no count of commits, no span of the project's life and no version of a tool`
  - `the usage rows of the bdd-pipeline project page are in <columns> columns`
  - `every usage row of the bdd-pipeline project page is at least <height> pixels high`
  - `the role chain of the <project> project page stays as the page first paints it while the transition runs` (view-transition 14)
  - `once the transition is over the <project> project page's case plays while about a third of it is on screen` (view-transition 14)
- Retired step forms with nothing left to call them: `the gate cards of the bdd-pipeline project page are in <columns> columns` (the gates are one panel now, Project page 36), `the first figure of the bdd-pipeline project page is the sum of the counts of its usage rows`, `section 02 of the bdd-pipeline project page shows the case diagram of the bdd-pipeline panel in a window frame`, `the window frame of the bdd-pipeline project page has the shared dark window header with "…" on the left and …`, `the window frame of the bdd-pipeline project page sits <place>`, `the tag of every speed row of the bdd-pipeline project page sits <place> its line`, `usage row … links "…" and "…" to … and shows the count …`, `the bar of usage row … is …/… of the full bar`, `the bar of usage row … is hidden from screen readers`, `the number and name lines of the bdd-pipeline project page's sections …` (the generic form keeps the template pages), and the bdd-pipeline print steps (`the window frame of the bdd-pipeline project page is printed with its header`, `the logo of the bdd-pipeline project page is printed with the dark plate`, D7). Check that the generic print forms (`I print the <page> project page`, A4, every section printed whole, `<piece> … is not printed`, `the <name> is printed with the dark plate`) still have callers on other pages before touching them.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 11, 12, 15, 16, 29, 30, 35, 46, 47 and 48.
- The layout and the transition are on master (`bddLayout`, `src/ui/styles.css` `bd-*` transition names). D5: the human gate is styled from the step's `gate: 'human'` mark, not from `:nth-child(2)`. `e2e/online-cv.mjs`: the flows of the bdd-pipeline page (35), 16, 47 and 48 follow the pipeline run before the gate; its print step for this page goes (D7).
- Transition: probe it with `node scripts/vt.mjs rate bdd-pipeline` and `node scripts/vt.mjs frames bdd-pipeline`, and report the rate.
- Check against the scenarios: the logo 84px at every width (Project page 15); the chain at the right of the copy exactly from 960px (33); the stages one under the other with downward arrows below 960px and four in a row with arrows pointing right and the bracket under the third and fourth exactly from 960px (55, 60); the gates panel's rows with the line under the title below 720px and beside it exactly from 720px, and "6/6" written from the gates' count (36); the uses one, two and three columns across 720px and 960px, with the arrow (57); the arrow green and 3px to the right with the keyboard's focus as well as on hover (62: `src/ui/project.css` styles only `:hover` today); the way back styled from the step's `gate: 'loop'` mark, not from the bracket's fixed position (60); the speed rows two columns exactly from 960px and the prompt across both, its cursor still with reduced motion (38, 61); the summary one column at every width and no wider than the screen (53); the grid, the ghost and the rail never causing horizontal scroll (52, Flow 35 step 18); the amber gate and the green marks reaching 4.5 to 1 where they are text (46). D7: no print rule of its own is needed for this page. D10: no figure in a box of its own.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/steps/index.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!, Centro de Estudiantes, Curso Inicial, Cinema CEFI, bdd-pipeline) or rendered by the template, and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; the bdd-pipeline page data holds no `count`, `share` or scenario total (D3), and its first figure equals the length of its uses list; exactly one step of `how` carries `gate: 'human'` (D5) and exactly one `gate: 'loop'` (D20), and `ui` never picks either by position; the gates' "6/6" is computed from the cards, never typed (D21); no figure of the page is a commit count, a period or a version (D19); no text of `bddLayout` is a literal in one language apart from the names R1 keeps ("bdd-pipeline", "PASS", "$", "Given / When / Then"); the page's figures come from `src/core` data, not from `src/ui`; the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/project-page.feature`, `features/view-transition.feature`.

## qa
New or changed flows, and what only QA covers: Flow 35 (rewritten: the page reading as the panel's pipeline run, the grid fading under the hero and the ghost, the chain with no frame switching across 960px, the summary as a runner's output with no boxes, the rail with its pills, the stages with their arrows across 960px and the bracket of the way back, the amber human gate, the gates panel with its head, "6/6" and its rows across 720px, the terminal across 960px with its blinking prompt, the uses as lit links with their arrow on hover and focus across 720px and 960px with no count, nothing that ages (no commit count, no period, no version), no sideways scroll); Flow 47 step 3e (new: the five bdd-pipeline elements travelling and resizing into the hero and back, the chain arriving as first painted and playing after, with the simulated clock and screenshots at the start, middle and end; the summary, the rail and the sections fading, not travelling); Flows 16 and 48 (the bdd-pipeline page added to the reduced-motion and first-frame checks). No print step for this page (D7).
