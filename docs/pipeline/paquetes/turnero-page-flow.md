# Package: turnero-page-flow

The Turnero del CED page (R51) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the sixth of the eight pages left by project-pages-flow (D3 there), after Germinator, Centro de Estudiantes, Curso Inicial, Cinema CEFI and bdd-pipeline, each a feature of its own.

The implementation is already on master (`c328663`, `16926ec` and `638e68a` feat(pages), D8), built from the approved design gate sample (screenshots in the sample worktree's `tmp/tn/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R51, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified after bdd-page-flow (`bdd-pipeline next --especificacion`); its implementation starts after bdd-page-flow's sync.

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
- D8 (2026-12-21, analyst): the approved sample is on master (`c328663`, `16926ec` and `638e68a` feat(pages)), with `turnero` already in `OWN_LAYOUTS`, `turneroLayout` and its `.tn-*` rules in `src/ui/project.css` and its four transition names in `src/ui/styles.css`; the commits the first version of this package named are on no branch. Why: the roles after this one start from master.
- D9 (2026-12-21, analyst): R48's template stays the template of the two pages that still use it, Tareas Hogar (R50) and Menú (R57); R51 becomes a layout clause of its own, as R49, R52 to R56 and R61 are, and every "three use R48's template" becomes two: §2 Project page (definition), the Project pages summary of §6, R48 Content as data, R59's list of pages and its "The other pages" (Tareas Hogar and Menú). R58's table, where the monitor capture lives in "the page's header and screens (R51)", becomes "the page's how it works and screens (R51)" (D5). Why: same split as the six pages before it; this feature changes only Turnero's page.
- D10 (2026-12-21, analyst): the template scenarios exercised today on Turnero move to the pages that keep the template: Project page 19's "Turnero 719x900 two by two" row becomes "Menú 719x900 two by two", so the 719/720 edge is read on one page (Menú 720x900 four in a row is already there); View transition 11 keeps Tareas Hogar and Menú only; Project page 51's Turnero row moves to "its own layout, with no row of figures and no section numbers". Turnero page 26 (print) is retired (D6); the generic print forms keep their callers in Tareas Hogar's and Menú's print scenarios. Turnero page 10 (the television in the header), 12 (the figures), 13 (numbered sections) and 17 (the kiosk photo in "how it works") follow the room (D5, D11 to D15). Why: the template's rules still need a page to read them on, and Turnero no longer renders them.
- D11 (2026-12-21, analyst): the hero, as in the approved sample: the kiosk photo spans the screen edge to edge at every width, fading into the page at its foot, and the card overlaps the photo's foot at its bottom left at every width (on the panel the copy goes under the photo below 960px; on the page the card floats at every size), with the orchid rule at its left; in order it holds the label with "UNLP" in its chapter colour (R4, R31), the title `h1`, the pitch, the four facts and the two buttons of R51. The photo is described as D5 says and is a still image, not a button and not enlarged (R17). Neither the photo nor the card causes sideways scroll at any R14 size (R14). Why: D2 approved the sample as shown; the sideways scroll is the one bdd-page-flow D9 met with a full-bleed element.
- D12 (2026-12-21, analyst): the facts (D3) are one under the other at every width, in monospace, each its number in bold white and its label after it, led by an orchid "›" that is decoration, hidden from assistive technology and the same in both languages. None of R51's four facts ages: they describe the system as it was built (three apps, more than five desks, six queues, a refresh every 5 s), so the page needs no update over time and they stay as R51 words them. Why: D2 approved them as shown; the user does not want figures that must be kept up to date (bdd-page-flow L5), and these are not such figures.
- D13 (2026-12-21, analyst): the palette follows the approved sample and replaces R51's where they differ: a #120812 ground with a plum #3b1438 glow at its top right (for R51's #0b080d and #3a1838), the orchid accent #d986cf (the card's rule, the name lines, the step rings, the filled button); the calls' plate wine #6b1530 with its word in gold #f5c04a and the number in red #c8102e on a white tile; the receipt a light paper (#f6f1e7) with dark ink and its step numbers in red #c8102e. R51's "gold #e2b457 … for the numbers of the ticket steps" is withdrawn: those numbers are red on the receipt. Every text meets R11 and every control R10. Why: D2 approved the sample's colours; the spec must describe the page as built.
- D14 (2026-12-21, analyst): every one of the five sections, and not the contact, opens on its call (D4), then its name line without its number, then its heading; the contact keeps R51's call to action with no call. The call's "T01" … "T05" is decoration (D4), so "no name line carries a number" holds for this page as for the other pages with a layout of their own (germinator-page-flow S8, cinema-page-flow S10, bdd-page-flow D16), and the §6 summary's "unnumbered sections" means name lines without numbers. Why: the approved sample calls the five sections only; the number on the tile is the section's place, not a fact.
- D15 (2026-12-21, analyst): "how it works" keeps R51's four steps, numbered in orchid rings (numbered as steps, bdd-page-flow D16), and shows the monitor capture in R51's flat 16:9 television, as decoration around the capture, at the right of the steps from 960px and under them below; it is a still image, not a button (R17, R58), with R51's description of the monitor capture. Why: D5 moves the monitor here; the widths are the approved sample's.
- D16 (2026-12-21, analyst): "the ticket" keeps R51's lead and four steps, each its title and its line in their order, printed as the ticket the printer prints: a light paper receipt at most 360px wide with a torn foot, a dashed rule between steps, each title in monospace capitals after its number "01 ·" … "04 ·" in red, and under a solid rule the closing "F13" in large type; the receipt is at the right of the lead from 960px and under it below. The "01 ·" … "04 ·" numbers and the "F13" are decoration hidden from assistive technology (D4); the steps stay an ordered list, which carries their order. Why: D2 approved the receipt as shown.
- D17 (2026-12-21, analyst): "the screens" and "built with" keep R51's rules as they are (the desk and settings captures in the site's window frames, R43, two in a row from 720px and one under the other below; the chips and the text). R54's "laid out as R51's screens" keeps pointing at that clause. Why: the sample renders them with the template's pieces and R54 depends on the wording.
- D18 (2026-12-21, analyst): the shared names of the transition are the photo, the card, the title and the label, and no others (as the package says); the facts, the pitch and the buttons cross inside the card, not as elements of their own, and the calls, the sections, the monitor and the receipt are not shared: they cross with the fade (R59's list gains them, as it names bdd-pipeline's and Cinema CEFI's unshared pieces). Only the panel being left or returned to carries the shared names (R59). Why: the approved sample names only those four.
- D19 (2026-12-21, analyst): no product question is left open: D1 to D18, the approved sample and the precedents of germinator-, centro-, curso-, cinema- and bdd-page-flow cover every rule this page needs against R48, R51, R58 and R59.

## Specs

- **S1** (§2 Project page (definition), D9): «Two of them share R48's template (Tareas Hogar and Menú); the bdd-pipeline, Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza!, Centro de Estudiantes and Turnero del CED pages have a layout of their own (R61, R49, R52, R53, R54, R55, R56, R51)»
- **S2** (R48 Content as data, D9): «(Tareas Hogar and Menú use it today)»
- **S3** (R48 Content as data, D9): «the Centro de Estudiantes page (R56) and the Turnero del CED page (R51): their content»
- **S4** (§6 Project pages, D9): «Two use R48's template (Tareas Hogar and Menú), with numbered sections»
- **S5** (R58 table, D5, D9): «| Turnero del CED | the monitor, desk and settings captures | the page's how it works and screens (R51) |»
- **S6** (R51 intro, D2, D9, D13): «except that its layout is its own and not the template's: the page is the copy centre's waiting room, with no numbered sections and no row of figures, and it continues the look of its panel»
- **S7** (R51 intro, D13): «a #120812 ground with a plum #3b1438 glow at its top right and the orchid accent #d986cf (the card's rule, the name lines, the step rings and the filled button)»
- **S8** (R51 intro, D13): «the section calls have a wine #6b1530 plate with its word in gold #f5c04a and its number in red #c8102e on a white tile, and the receipt is light paper #f6f1e7 with dark ink and its step numbers in red #c8102e»
- **S9** (R51 intro, D2): «It travels to and from its panel with a view transition (R59).»
- **S10** (R51 Page header, D5, D11): «The panel's photo of the kiosk spans the screen edge to edge at every width, fading into the page at its foot»
- **S11** (R51 Page header, D11): «Over the photo's foot, at its bottom left at every width, floats the card, with the orchid rule at its left»
- **S12** (R51 Page header, D11): «Neither the photo nor the card causes sideways scroll at any R14 size.»
- **S13** (R51 Turnero facts, D3, D12): «as one printed list inside the hero's card, between two dashed rules, and not as R48's row of figures nor boxes of figures»
- **S14** (R51 Turnero facts, D12): «led by an orchid "›" that is decoration, hidden from assistive technology and the same in both languages»
- **S15** (R51 Turnero facts, D12): «None of them ages: they describe the system as it was built, so the page needs no update over time.»
- **S16** (R51 Five sections, D14): «each with a name line, with no number, and a heading»
- **S17** (R51 Turnero steps, D5, D15): «the monitor capture, which lives on this page and not on the panel (R58), in a flat 16:9 television, as decoration around the capture»
- **S18** (R51 Turnero steps, D15): «four steps, numbered in orchid rings, each with its lead in bold»
- **S19** (R51 Turnero calls, D4, D14): «before its name line and its heading, a wine plate reads "Turno" / "Ticket" in gold, with "T01" … "T05" on a white tile in red, the number being the section's place»
- **S20** (R51 Turnero calls, D4): «The call is decoration, hidden from assistive technology; its words are data of `src/core` in both languages»
- **S21** (R51 Turnero rooms, D15, D17): «How it works is the four steps beside the monitor in its television, two columns from 960px and the monitor under the steps below.»
- **S22** (R51 Turnero rooms, D17): «The screens are the desk and the settings in their windows, as R51's screens say.»
- **S23** (R51 Turnero receipt, D16): «as a light paper receipt (#f6f1e7, dark ink) at most 360px wide with a torn foot, a dashed rule between steps»
- **S24** (R51 Turnero receipt, D4, D16): «and under a solid rule the closing "F13" in large type; the numbers and the "F13" are decoration hidden from assistive technology»
- **S25** (R51 Turnero receipt, D16): «The receipt is at the right of the lead from 960px and under it below.»
- **S26** (R51 Turnero shared names, D18): «the photo, the card, the title and the label, and no others»
- **S27** (R51 Turnero print, D6): «the page has no print rule of its own and no print check: nothing is designed or checked for printing it.»
- **S28** (R59 Shared elements, D18): «and Turnero del CED's photo, card, title and label, and no others»
- **S29** (R59 Shared elements, D18): «and Turnero del CED's calls, its sections, its monitor and its receipt; its facts, its pitch and its buttons cross inside its card, not as elements of their own.»
- **S30** (R59 The other pages, D9): «the other two project pages (Tareas Hogar and Menú) and their panels have no shared elements»


## Artifacts

- Gherkin: `features/turnero-page.feature` (S5, S6, S7, S8, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25), changed: 4 (the #120812 ground with the #3b1438 glow at its top right and the orchid accent, as Examples), 10 (the hero: the kiosk photo edge to edge at every width fading at its foot, described, not a button; the card floating over its foot at the bottom left with the orchid rule, holding the label, title, pitch, facts and buttons in order; neither reaches past the screen's width; replaces the monitor television in the header), 12 (only its comment and tags: the four facts in R51's words, none ages), 13 (name lines without numbers, no name line carries a number), 17 (how it works: the monitor capture in a flat 16:9 television, decoration hidden from assistive technology, not a button, beside the steps from 960px and under them below, the steps in orchid rings, the kiosk photo only in the hero; replaces the kiosk photo beside the steps), 18 and 19 (only comment and tags); new 30 (the facts as one list inside the card between two dashed rules, one line each in monospace with an orchid "›" hidden from assistive technology, one column at every width, no box of its own), 31 (each section opens on its call "Turno" / "Ticket" with "T01" … "T05" before its name line and heading), 32 (the call's wine plate, gold word and red number on a white tile; hidden from assistive technology; its word is page data; the contact has no call), 33 (the receipt: an ordered list on #f6f1e7 paper with dark ink and a torn foot, at most 360px wide, dashed rules between steps, "F13" in large type under a solid rule, numbers and "F13" hidden from assistive technology, at the right of the lead from 960px and under it below), 34 (each receipt step's title in monospace capitals after its number "01 ·" … "04 ·" in red #c8102e); retired 26 (print, D6). Retired indices are not reused. `features/view-transition.feature` (S9, S26, S28, S29, S30): Turnero rows added to 1 to 10 (panel `#turnero`; shared photo, card, title, label) and to 13 (call, section, monitor, receipt, figure, pitch and header button not shared); dropped from 11 (now Tareas Hogar and Menú). `features/project-page.feature` (S1, S2, S3, S4, S6, S27): 19's Turnero 719x900 row becomes Menú 719x900 (D10); 51's Turnero row moves to its own layout, its comment names Turnero del CED among the pages with a layout of their own and the template's two pages. The scenarios this package touches carry only its `@s` tags. Every quoted text was checked by script against `turneroPage()` in `src/core/pages.mjs` and against R51: they match, except "Turno" / "Ticket", which are still literals of `turneroLayout` and become page data in core (D4).
- QA: `qa/online-cv.md` Flow 38 rewritten to the waiting room (the new palette; the hero photo edge to edge with the floating card; the facts as a printed list with no boxes; the calls before unnumbered name lines; the monitor beside the steps across 960px and the kiosk photo shown once; the receipt with its red numbers and "F13" across 960px; sideways scroll with the photo and card; the decorations absent from the accessibility tree; print step removed by D6); Flow 47 new step 3f (the Turnero transition both ways), step 5 (two plain pages: Tareas Hogar and Menú) and step 6 (Turnero's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name the Turnero page too; Flow 44's example name line "Las pantallas" loses its number.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 19», «Project page 51»
- S3: project-page «Project page 51»
- S4: project-page «Project page 19», «Project page 51»
- S5: turnero-page «Turnero page 17», «Turnero page 18»
- S6: project-page «Project page 51»; turnero-page «Turnero page 10», «Turnero page 13»
- S7: turnero-page «Turnero page 4»
- S8: turnero-page «Turnero page 32», «Turnero page 33», «Turnero page 34»
- S9: view-transition «View transition 1», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10»
- S10: turnero-page «Turnero page 10»
- S11: turnero-page «Turnero page 10»
- S12: turnero-page «Turnero page 10»
- S13: turnero-page «Turnero page 12», «Turnero page 30»
- S14: turnero-page «Turnero page 30»
- S15: turnero-page «Turnero page 12»
- S16: turnero-page «Turnero page 13»
- S17: turnero-page «Turnero page 17»
- S18: turnero-page «Turnero page 17»
- S19: turnero-page «Turnero page 31», «Turnero page 32»
- S20: turnero-page «Turnero page 32»
- S21: turnero-page «Turnero page 17»
- S22: turnero-page «Turnero page 18», «Turnero page 19»
- S23: turnero-page «Turnero page 33»
- S24: turnero-page «Turnero page 33», «Turnero page 34»
- S25: turnero-page «Turnero page 33»
- S26: view-transition «View transition 2», «View transition 3»
- S27: project-page «Project page 51» (no print scenario for this page, D6)
- S28: view-transition «View transition 2», «View transition 3»
- S29: view-transition «View transition 13»
- S30: view-transition «View transition 11»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S2, S3, S4, S6, S13, S15, S16, S19, S20.
- `OWN_LAYOUTS` already holds `turnero` (sample on master, D8), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` and `tests/core/properties.test.mjs` may still expect the earlier list of own layouts and three template pages: they follow D9 (two template pages, Tareas Hogar and Menú).
- D4: the calls' words "Turno" / "Ticket" become page data of `turneroPage()` in both languages (Turnero page 32 reads them from the data); the call's number stays the section's place and "F13" stays decoration in the stylesheet.
- The facts stay `figures` of the page data with R51's text (Turnero page 12); the kiosk photo's description (now on section `advisor`'s `capture`) is the hero's (D5), and the monitor (`capture`, frame `tv`) is how it works'.
- D7: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `turnero`, nothing else of that file.
- The ui tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts` `SHARED` gains `Turnero`: photo (`#turnero .work-photo img` / `.tn-photo img`), card (`.work-copy` / `.tn-card`), title (`h2` / `h1`), label (`.eyebrow` / `.tn-card .kicker`), in that order (as `src/ui/styles.css` names them: `tn-photo`, `tn-card`, `tn-title`, `tn-kicker`). The `no <piece> of the <project> project page carries a transition name` form gains Turnero's `call` (`.tn-call`), `section` (the `.tn-room` parts), `monitor` (`.tn-monitor`), `receipt` (`.tn-receipt`), `figure` (`.tn-facts li`), `pitch` (`.tn-card .pitch`) and `header button` (the card's buttons). `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `turnero` (core does it first, D7).
- The Turnero steps of `acceptance/steps/project.ts` that read the template's pieces follow the room: the `mono` of its `SUBJECTS` entry (`main .num`, which the page no longer has) for Turnero page 3; the accent of Turnero page 4 (it reads `.figures dt` and `.num`); the screens' lookup (`cardsOf(w, '03')`) and the ticket steps' on the `tn-*` parts; `controls` if the count changes.
- Existing forms now called for Turnero (no new code beyond the maps above, unless specific to this page): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, `the figures of the <page> project page are in <columns> columns` and `no figure of the <page> project page sits in a box of its own` (both gain Turnero), every view-transition form with `Turnero` and `#turnero`, `the <project> project page is laid out in <layout>` for Project page 51, `the figures of the <project> project page sit <layout>` with Menú 719x900 for Project page 19.
- New step forms:
  - `the Turnero project page's ground is <ground> with a <glow> glow at its top right`
  - `the accent of the Turnero project page is the orchid <accent>` (the value now an Examples cell)
  - `the hero of the Turnero project page shows the panel's kiosk photo described as "<photo>", edge to edge of the screen, fading into the page at its foot`
  - `the kiosk photo of the Turnero project page's hero is not a button`
  - `the card of the Turnero project page floats over the foot of the photo at its bottom left, with an orchid rule at its left`
  - `the card of the Turnero project page holds, in order, the label, the title, the pitch, the facts and the buttons`
  - `neither the photo nor the card of the Turnero project page reaches past the screen's width`
  - `section 02 of the Turnero project page shows the capture "<capture>" in a flat 16:9 television`
  - `the television of section 02 of the Turnero project page is decoration around the capture, hidden from assistive technology`
  - `the capture of section 02 of the Turnero project page is not a button`
  - `the television of section 02 of the Turnero project page sits <place> the steps` (`under`, `beside`)
  - `every step of section 02 of the Turnero project page is numbered in an orchid ring`
  - `the kiosk photo of the Turnero project page shows only in its hero`
  - `the figures of the Turnero project page are one list inside the hero's card, between two dashed rules`
  - `every figure of the Turnero project page is one line in monospace: an orchid "<mark>", its number in bold white and its label`
  - `the "<mark>" marks of the Turnero project page's figures are hidden from assistive technology`
  - `section <section> of the Turnero project page opens on a call reading "<word>" with "<number>", before its name line and its heading`
  - `every call of the Turnero project page is a wine <plate> plate with its word in gold <gold> and its number in red <red> on a white tile`
  - `the calls of the Turnero project page are hidden from assistive technology`
  - `the word of the calls of the Turnero project page is the <language> text of its page data in src/core`
  - `the contact call to action of the Turnero project page has no call`
  - `the steps of section 04 of the Turnero project page are an ordered list printed as a paper receipt of <paper> with dark ink and a torn foot`
  - `the receipt of the Turnero project page is at most <most> pixels wide`
  - `a dashed rule parts every two steps of the Turnero project page's receipt`
  - `the receipt of the Turnero project page closes on "<closing>" in large type, under a solid rule`
  - `the step numbers and the closing of the Turnero project page's receipt are hidden from assistive technology`
  - `the receipt of the Turnero project page sits <place> the lead of section 04` (`under`, `at the right of`)
  - `ticket step <position> of the Turnero project page's receipt has its title "<title>" in monospace capitals after its number "<number>" in red <red>`
- Retired step forms with nothing left to call them: `the Turnero project page's ground is the near-black #0b080d with a #3a1838 glow`, `the header of the Turnero project page shows the capture "(.+)" in a 16:9 television`, `the header television of the Turnero project page sits <place> the title`, `section 02 of the Turnero project page shows the photo "(.+)" with no frame`, `the kiosk photo of the Turnero project page sits <place> the steps`. `the number and name lines of the <page> project page …` keeps the template pages; the generic print forms (`I print the <page> project page`, A4, every section printed whole, `<piece> … is not printed`) keep their callers in `tareas-hogar-page.feature` and `menu-page.feature` (D10).

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `turnero/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 6, 8, 11, 12, 16, 38, 44, 46, 47 and 48.
- The layout and the transition are on master (`turneroLayout`, `src/ui/styles.css` `tn-*` transition names). `turneroLayout` reads the calls' words from the page data once core moves them there (D4), not as literals. `e2e/online-cv.mjs`: the flows of the Turnero page (38), 44 and 47 follow the room before the gate.
- Transition: probe it with `node scripts/vt.mjs rate turnero` and `node scripts/vt.mjs frames turnero`, and report the rate.
- Check against the scenarios: the photo edge to edge and the card at its bottom left at every R14 size with no sideways scroll (Turnero page 10, D11); the monitor beside the steps exactly from 960px (17); the receipt at the right of the lead exactly from 960px and at most 360px wide (33); the card's text over the photo, the calls (gold and red on wine and white) and the receipt's ink and red numbers reaching 4.5 to 1 (25). D6: no print rule of its own is needed for this page. D3: no figure in a box of its own.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!, Centro de Estudiantes, Curso Inicial, Cinema CEFI, bdd-pipeline, Turnero del CED) or rendered by the template (Tareas Hogar, Menú), and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; no text of `turneroLayout` is a literal in one language (the calls' words are page data, D4); the call's number is derived from the section's place, never typed; the facts come from `src/core` data, not from `src/ui`; the shared names exist on both sides only for the pages with a layout of their own.

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/turnero-page.feature`, `features/view-transition.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 38 (rewritten: the page reading as the copy centre's waiting room; the hero photo edge to edge fading into the page with the card floating at its bottom left at every size; the facts as one printed list with no boxes; the calls on the monitor's plate before unnumbered name lines; the monitor in its television beside the steps across 960px and the kiosk photo shown only once; the receipt as a paper ticket with its torn foot, red numbers and "F13", across 960px; no sideways scroll, the photo and card included; the decorations absent from the accessibility tree); Flow 47 step 3f (new: the four Turnero elements travelling and resizing into the room and back, with the simulated clock and screenshots at the start, middle and end; the facts, pitch and buttons moving inside the card; the calls, sections, monitor and receipt fading, not travelling) and step 5 (Tareas Hogar and Menú the only plain pages); Flows 16 and 48 (the Turnero page added to the reduced-motion and first-frame checks); Flow 44 (the unnumbered name line under the top bar). No print step for this page (D6).
