# Package: tareas-page

The Tareas Hogar project page (R50) is redesigned from its content: it behaves like the app it presents and leaves the shared skeleton of sections, figures and callout.

The implementation is the design gate sample on branch `feat/tareas-page-flow` (worktree `../cv-worktrees/tareas-page`), not on master. It waits for the user's approval.

The task it belongs to: `odd/tasks/tareas-page.md`.

## Log

- L1 (2026-12-30): the user, verbatim: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves. podemos pensar en q paginas mejorarian su diseño si implementaramos lo mismo?». Tareas Hogar was proposed first, then Pyzza! and Curso Inicial.
- L2 (2026-12-30): offered the sample of Tareas Hogar, told that it would be the second light page and use Atkinson Hyperlegible, the user answered, verbatim: «si, armá la muestra de Tareas Hogar».

## Decisions

- D1 (2026-12-30, usuario): L1, L2, the page's design follows its content.

## Sample

What it proposes, to become decisions once approved:

- The app's light theme (#f7f5f0, #1f2421, #3f6f5a) and its typeface, Atkinson Hyperlegible, in three weights copied from the app (OFL); the contact is on the app's dark theme. Changes R8, R13 and R20.
- Above the fold, the page offers the visitor what the app offers: a minimum ("Hablemos") and a first step ("Empezar ↓").
- A working row of the app, "Lavar la ropa": three steps one at a time, the minimum, undo and the history. Nothing is stored. Without scripts its controls are disabled and the row still reads.
- The late date as a fact, four rules each with the strength of its evidence, what nobody studied, two more screens, and the three features removed in November.
- Out: R50's seven sections, the four facts, the chips, the list of tested areas and the callout shared with the panel (R41, R48, R50, R59).

For the implementation:

- 25 unit tests are red on the sample: those of the old R50 and those that walk every page's sections, callout or uses. They were listed, not examined one by one.
- "The HTML of each page carries every text of its data" is among them: the texts of steps 2 and 3 and their reasons are only written by script.
- `src/ui/styles.css` still names `.th-callout` as a shared view-transition element; the page no longer has it.
