# Package: turnero-page-flow

The Turnero del CED page (R51) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the sixth of the eight pages left by project-pages-flow (D3 there), after Germinator, Centro de Estudiantes, Curso Inicial, Cinema CEFI and bdd-pipeline, each a feature of its own.

The implementation is already on the integration branch (`b137bc6`, `cd4ece0` and `19aeedc` feat(pages), on top of the bdd-pipeline sample), built from the approved design gate sample (screenshots in the sample worktree's `tmp/tn/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R51, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified after bdd-page-flow (`bdd-pipeline next --especificacion`); its implementation starts after bdd-page-flow's sync.

What changed (see `src/ui/project.mjs` `turneroLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `OWN_LAYOUTS`):
- Turnero del CED page (`main.room-page`): the page is the copy centre's waiting room. The hero, as the panel: the panel's kiosk photo ("Fotocopiadora del CED") spans the screen edge to edge, fading into the page at its foot, and the copy floats over its bottom left as the panel's card, with the pink rule at its left: the label, the title `h1` "Turnero del CED", the pitch, the four facts and two buttons. The four facts are one printed list of the card between two dashed rules, in monospace, each its number in bold and its label after it, one per line; no boxes of figures.
- Every section is called as a ticket on the room's monitor: before its name line (without its number) and its heading, a wine plate reads "Turno" / "Ticket" in gold with "T01" … "T05" on a white tile in red, decorative and hidden from assistive technology. The problem. How it works: the four steps beside the room's monitor in its television (two columns from 960px, the monitor under the steps below). The screens: the desk and the settings in their windows. The ticket: the lead, and the four steps of the printer's path as the ticket it prints, a paper receipt with a torn foot, each step numbered "01 ·" … "04 ·" in red, ending in the ticket's number "F13" in large type (beside the lead from 960px, under it below). The stack. Then the contact.
- The kiosk photo leaves "how it works", where the template showed it: it is the hero's now, and the monitor takes its place, so the photo is not shown twice.
- Transition: the shared names are the photo, the card, the title and the label, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «mientras tanto arrancá la muestra de turnero» (while Centro de Estudiantes is implemented).
- L2 (2026-12-20): asked what figures the sample shows (the page's own four: 3 apps, +5 desks, 6 queues, 5 s), verbatim: «no me interesa mostrar esos numeros»
- L3 (2026-12-20): verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras»
- L4 (2026-12-20): after the sample with the facts in the card was shown, and asked whether to redo the other pages without the boxes, verbatim: «si»

## Decisions

- D1 (2026-12-20, usuario): «mientras tanto arrancá la muestra de turnero» (L1): the Turnero del CED page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «si» (L4): the approved sample is the design, the page as the copy centre's waiting room, with its own transition (R59).
- D3 (2026-12-20, usuario): no boxes of figures (L2, L3). The page's four facts stay, in R51's order and words, as a list inside the hero card (`ul.tn-facts`), each its number and its label as one line; R51's figures row becomes that list.
- D4 (2026-12-20, orchestrator): the section calls ("Turno T01" … "Turno T05" / "Ticket T01" …) and the receipt's closing "F13" are decoration, hidden from assistive technology; the words of the calls ("Turno" / "Ticket") are page data of `src/core` in both languages, not text of `src/ui`, and the call's number is the section's place. "F13" is the next number of R51's own example ("F12, F13"), not a new fact. The sample writes "Turno" / "Ticket" and "F13" in the layout and its stylesheet; core moves the words to the data, and the "F13" stays decoration in the stylesheet.
- D5 (2026-12-20, orchestrator): the hero photo is the panel's (`turnero-ced.webp`), with the description R51 gives the kiosk photo; the "how it works" section shows the monitor (the page's capture, in its television) instead of the photo (L1 sample). R51's header capture and its "how it works" photo trade places.
- D6 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R51 has a print clause for the page, it is withdrawn, as R49's, R53's, R54's and R56's were. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»; centro-page-flow D5).
- D7 (2026-12-20, orchestrator): core may add `turnero` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8 and the pages after it.
