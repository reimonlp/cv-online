# curso-page

The Curso Inicial project page (R53) is redesigned from its content: it does what the app did. A visitor types a group and sees its month, and the rest of the page explains where that month comes from. It leaves the five numbered weeks, the figures, the steps and the cards.

The sample of the design gate is commit `1d7dc8c` of branch `feat/curso-page-flow` (worktree `../cv-worktrees/curso-page`), not on master: read it there. It waits for the user's approval. Its texts are in `src/core/page-curso-inicial.mjs`, the rules of the timetable in `src/core/timetable.mjs`, its behaviour in `src/ui/month.mjs`.

The task it belongs to: `odd/tasks/curso-page.md`.

## Hierarchy

The group typed on the crimson strip and its month, gold in the classroom and lilac on Webex; the classroom day by day, with the two divisions taking turns in it; the whole intake's weekly grid on paper, the group's classes highlighted; the four bits of its code; the app itself; the contact.

- Employers: the month of classes, which changes as soon as another group is typed.
- Hiring managers: the crowded grid of the whole intake against the few classes highlighted in it.
- Developers: the four bits that turn a group into its timetable, with nothing stored.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Curso Inicial was third in the order proposed, after Tareas Hogar and Pyzza!.
- L2 (2026-12-31): «si, hacé push, borrá la rama y seguí con curso inicial»

## Decisions

- D1 (2026-12-31, usuario): L1, L2, the page's design follows its content.

What follows is what the sample does. It becomes a decision with the approval.

- The rules were checked against the app's own source: the 80 groups give the same 16 timetables, 3760 classes with no difference. The code is written anew; nothing of the app's is copied.
- The first group is M7A, the one of the panel's capture (M6A to M10A) and of the old page's example.
- A group that exists shows its month at once; one that does not is said when the visitor is done typing, and the month stays. The app went back to its start.
- The button passes to the other division, where gold and lilac change places.
- The group typed is kept when the language changes, and lost on a reload. Nothing is stored or sent.
- The page does not link or name the app's repository and says no usage figures.
- The typeface is Saira, variable, one self-hosted file (`assets/fonts/saira.woff2`, 94 kB, SIL Open Font License), loaded on this page only.
- The ghost "16" of the panel has no pair on the page: its shared name goes. The panel's window becomes the month (R59).

## Open questions

- Q1: the full names of the subjects (MAT0 Matemática 0, EPA Expresión de Problemas y Algoritmos, COC Conceptos de Organización de Computadoras) are not in the app nor on the old page. The user confirms them.
