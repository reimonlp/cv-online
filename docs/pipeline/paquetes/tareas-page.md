# tareas-page

The Tareas Hogar project page (R50) is redesigned from its content: it behaves like the app it presents and leaves the shared skeleton of sections, figures and callout.

The implementation is the approved design gate sample, commit `739ecc9` of branch `feat/tareas-page-flow` (worktree `../cv-worktrees/tareas-page`), not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-tareas-hogar.mjs`, the rules of the row in `src/core/chore.mjs`, its behaviour in `src/ui/chore.mjs`, its layout in `tareasLayout` of `src/ui/project.mjs` and its styles in the `th-` block of `src/ui/project.css`.

The task it belongs to: `odd/tasks/tareas-page.md`.

## Specs

## Decisions

- D1 (2026-12-30, usuario): L1, L2, the page's design follows its content.
- D2 (2026-12-30, usuario): L3, the approved sample is the design, its texts in both languages included.
- D3 (2026-12-30, orchestrator): the rule. R50 is rewritten in place and keeps its number, its address, its title and description and its back link. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its palette, its section names and its figures: the page's data has no `sections`, `figures` or `callout`, but `start`, `chore`, `late`, `rules`, `screens`, `removed`, `made` and `contact`.
- D4 (2026-12-30, orchestrator): the page is light, in the app's own light theme: paper #f7f5f0, text #1f2421, muted text #5d655f and green #3f6f5a. The late band is green, and the contact is on the app's dark theme, #161917 with #7fb79c. It is the second light page after `disparate/`; it is no theme and has no toggle. R13 and R20 name both as exceptions. R11 holds on it.
- D5 (2026-12-30, orchestrator): the typeface is Atkinson Hyperlegible, the app's own, in 400, 600 and 700: three self-hosted files in `assets/fonts/` (SIL Open Font License), loaded on this page only. R8 and R13 say it. The language toggle stays in JetBrains Mono.
- D6 (2026-12-30, orchestrator): the order. Hero with the label, the title, the pitch, the two rows of the start and the phone; the chore (`#tarea`); the late date (`#atraso`); the four rules (`#evidencia`); the screens (`#pantallas`); what was removed (`#fuera`); how it is made (`#hecha`); the contact (`#contacto`). No section name lines.
- D7 (2026-12-30, orchestrator): the start is the app's idiom applied to the page: the minimum leads to the contact ("Hablemos") and the first step to the chore ("Empezar ↓").
- D8 (2026-12-30, orchestrator): the row. It has three steps and shows one at a time. "Hecho" moves to the next step, and on the last one completes the chore; "Paso anterior" shows from the second step and goes back one; the checkbox completes it at any step; "Hice la mínima" completes it as a minimum. Completed, the row strikes its name and shows the day it comes back, seven days later, and "Deshacer", which returns to the step it was on; unchecking the box does the same. The reason beside the row changes with each moment, and the history gains the completion with its hour in 24 hours, marked "Mínima" when it was one, and loses it on undo.
- D9 (2026-12-30, orchestrator): the return date is written as the app does: weekday and day; the month only when it differs from today's, the year only when it differs from this one's; no commas. It is reckoned in the visitor's own time zone.
- D10 (2026-12-30, orchestrator): nothing of the row is stored or sent. A reload, a change of language and leaving the page bring the fresh row back.
- D11 (2026-12-30, orchestrator): the keyboard. Every control is reached with Tab and answers Enter or Space. When the pressed button disappears, the focus moves to what took its place ("Deshacer" on completing, "Hecho" on undoing or on returning to the first step), without scrolling. The step and the reason are announced politely.
- D12 (2026-12-30, orchestrator): with scripts off the row reads whole, at its first step, with its controls disabled, and everything else is as it is. The texts that only a later moment shows (steps 2 and 3, their reasons, the completed row) are the declared exception to the check that the HTML of each page carries every text of its data; the exception names those texts and nothing else.
- D13 (2026-12-30, orchestrator): completing the row moves nothing under it from 390px up: the reason and the history keep their room.
- D14 (2026-12-30, orchestrator): the four rules carry the strength of their evidence in words, as the app's research reports give it. "128" is the count of experiments of a published meta-analysis, "más de cien fuentes" the sources of the four reports: neither ages. The three removed features are the app's history of November 2026.
- D15 (2026-12-30, orchestrator): the phones are still images, not buttons (R17, R58), and their captures are in Spanish in both languages; their descriptions are in both. The hero's phone is the panel's capture; the other two live on this page.
- D16 (2026-12-30, orchestrator): the panel does not change: dark, with its callout, its button and its badge. The callout is now the panel's alone, so R41 and the callout clauses about this page go. R59: panel and page share the phone, the title and the label; the callout crosses with the fade, and `.th-callout` leaves `src/ui/styles.css`. The frames were not looked at, so **ui** and **qa** look at them, both ways, on desktop and on a phone: the crossing now goes from a dark panel to a light page.
- D17 (2026-12-30, orchestrator): the links are the repository (new tab, R5), the bdd-pipeline page, the contact and the way back.
- D18 (2026-12-30, orchestrator): the share cards `assets/og/tareas-hogar.jpg` and `assets/og/en/tareas-hogar.jpg` are taken again with `npm run og` (R16), by **ui**, and no other card.
- D19 (2026-12-30, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it. If a check of R7 turns red, the smallest fix.
- D20 (2026-12-30, orchestrator): the unit tests the sample turns red, 25 in all, were listed and not examined. **core** and **ui** go through them one by one and say in their commit what each was: a test of the old R50 (rewritten), a check over every page's sections (it covers the pages that have them, and this page gets checks of its own) or a defect of the sample (mended).
- D21 (2026-12-30, orchestrator): the CV does not change, and neither does `docs/cloudflare.md`: the address is the same.
- D22 (2026-12-30, orchestrator): the sample stays on its branch until the scenarios are approved.
- D23 (2026-12-30, analyst): corrects D10. The browser's Back brings the fresh row too, as R64's live answer does. The sample does not: Chromium restores the page as it was left, with the row completed.
- D24 (2026-12-30, analyst): corrects D13. From 360px up, 360x640 being one of R14's sizes, no moment of the row (a step, completing, undoing) moves what is under it. In the sample the page moves up to 25px from 360 to 380px and 23px at the last step from 430 to 490px, so **ui** gives the row more room.
- D25 (2026-12-30, analyst): completes D11. The buttons answer Enter and Space, and the checkbox Space, as native ones do; the checkbox keeps the focus when it is the one pressed. On completing, the day the chore comes back is announced with the reason: in the sample only the reason is. On arrival nothing is announced.
- D26 (2026-12-30, analyst): completes D12. The exception is ten texts of `chore`, and §7 of the spec says it: `laterLead`, the second and third of `steps`, both texts of `back`, the second and third of `reasons.steps`, `reasons.whole`, `reasons.minimum` and `history.minimum`. A search for the last one finds "Mínima:" and passes, so it is named by hand.
- D27 (2026-12-30, analyst): a disabled control meets R11 as well, whose only exception is the Pyzza! wordmark. The sample paints the row's disabled buttons at 3.56 to 1, with scripts off and until the module loads. With scripts running nothing changes in the approved design.
- D28 (2026-12-30, analyst): completes D4. The hero's label is in one colour, the muted #5d655f, as it is written and not in capitals: "Software" does not take the chapter colour of R4, as in R64. The page declares itself light to the browser, with #f7f5f0 as its theme colour.
- D29 (2026-12-30, analyst): completes D5. The files are the app's own, of Atkinson Hyperlegible Next, and the page's text calls it "Atkinson Hyperlegible", as the app's README does. Everything but the language toggle is set in it, the technologies included, which are one line of names split by "·" and not chips. The files have no arrows and no "✓", which the system's font draws: no other file is loaded for them.
- D30 (2026-12-30, analyst): completes D17. Besides the language toggle the page has seven anchors: two to `../#tareas-hogar`, the jumps `#tarea` and `#contacto`, the `mailto:`, `../bdd-pipeline/` and the repository, the only one that opens a new tab. The page still shows no count of scenarios.
- D31 (2026-12-30, analyst): completes D9. The return day, "Hoy" and the hour are those of the moment of completing, and stay so while the row is completed, past midnight included. The late date ("Tocaba el lunes 13 20:00 · hace 2 días") is a fixed example, not reckoned. The row changes at once, with no animation in any mode (R21).
- D32 (2026-12-30, analyst): completes D3 and D16. These also speak of the old page and change with R50: R48 (its opening sentence and "Content as data", which name `disparate/` as the only page that is light and has no `sections`), R58 (the "Where the rest went" row: both captures are now in the page's screens), R59 (the shared elements and the list of what crosses with the fade), §6 ("Project pages") and §7 (D26). The comment of scenario 10 of `features/disparate-page.feature` calls that page the one light page of the site.
- D33 (2026-12-30, usuario): L4, "Hecho" stays still. The step's buttons go on a line of their own, under the step's text and to the right, in the app's order ("Paso anterior", then "Hecho"), so three presses on the same spot complete the chore, at every size of R48 and in both languages. This changes the sample's row and nothing else of it.
- D34 (2026-12-30, usuario): L4, the closing line of the rules claims no more than its source: "Lo que no encontré estudiado: las tareas del hogar en adultos con altas capacidades. Ahí la app es una hipótesis, y la pone a prueba el uso." / "What I found no study of: household chores in gifted adults. There the app is a hypothesis, and daily use puts it to the test." It replaces the sample's text.

## Open questions

- **Q1** (analyst, for the user). "Hecho" moves when it is pressed: "Paso anterior" appears before it, as in the app (its spec, §6.1). Pressing again in the same place lands on "Paso anterior" and goes back to the first step, over and over. Measured on the sample in 11 of 14 cases (seven sizes from 360x640 to 1920x1080, two languages).
  - **a** (recommended): "Hecho" keeps its place. The step's buttons go on a line of their own under it, at the right, in the app's order. Tried on a copy of the sample: three presses in one place complete the chore in the 14 cases. The row looks different from the approved sample.
  - **b**: it stays as approved and as in the app. Whoever presses twice without moving goes back a step.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits (add `acceptance/oracle.ts` when a list it mirrors from `src/core/` changes):

## acceptance
Allowed edits:

## ui
Allowed edits:
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts):

## cleaner
Files to clean (the ones this feature changes):

## architect
Boundaries to check, and the invariants worth a property test:

## hardener
Core files and features to mutate:

## qa
New or changed flows, and what only QA covers:

## Log

- L1 (2026-12-30): the user, verbatim: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves. podemos pensar en q paginas mejorarian su diseño si implementaramos lo mismo?». Tareas Hogar was proposed first, then Pyzza! and Curso Inicial.
- L2 (2026-12-30): offered the sample of Tareas Hogar, told that it would be the second light page and use Atkinson Hyperlegible, the user answered, verbatim: «si, armá la muestra de Tareas Hogar».
- L3 (2026-12-30): the sample was shown on desktop and phone, told that it is the second light page of the site, that the row works and stores nothing, which content is new, that the seven sections, the four facts, the chips and the list of tested areas go, and that 25 unit tests were red; asked «¿La aprobás y sigo con el pipeline, o querés cambiar algo?», the user answered, verbatim: «si, aprobado, seguí con el pipeline».
- L4 (2026-12-30): asked about the analyst's two findings, the user chose: "Que quede quieto" ("Hecho" keeps its place when pressed) and "Ajustarla" (the line about what nobody studied says only what the report supports).
