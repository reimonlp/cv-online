# curso-page

The Curso Inicial project page (R53) is redesigned from its content: it does what the app did. A visitor types a group and sees its month, and the rest of the page explains where that month comes from. It leaves the five numbered weeks, the figures, the steps and the cards.

The sample of the design gate is commit `1d7dc8c` of branch `feat/curso-page-flow` (worktree `../cv-worktrees/curso-page`), approved on 2026-12-31 and not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-curso-inicial.mjs`, the rules of the timetable in `src/core/timetable.mjs`, its behaviour in `src/ui/month.mjs`.

The task it belongs to: `odd/tasks/curso-page.md`.

## Hierarchy

The group typed on the crimson strip and its month, gold in the classroom and lilac on Webex; the classroom day by day, with the two divisions taking turns in it; the whole intake's weekly grid on paper, the group's classes highlighted; the four bits of its code; the app itself; the contact.

- Employers: the month of classes, which changes as soon as another group is typed.
- Hiring managers: the crowded grid of the whole intake against the few classes highlighted in it.
- Developers: the four bits that turn a group into its timetable, with nothing stored.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Curso Inicial was third in the order proposed, after Tareas Hogar and Pyzza!.
- L2 (2026-12-31): «si, hacé push, borrá la rama y seguí con curso inicial»
- L3 (2026-12-31): the sample was shown on desktop and phone, told what was not run and that unit tests of the old page are red on the branch; asked whether to approve the design and go on with the pipeline, and whether the full names of the three subjects are right, the user answered, verbatim: «si, aprobado, los nombres están bien, seguí con el pipeline».

## Decisions

- D1 (2026-12-31, usuario): L1, L2, the page's design follows its content.
- D2 (2026-12-31, usuario): L3, the approved sample is the design, its texts in both languages included.
- D3 (2026-12-31, usuario): L3, the names of the subjects: MAT0 Matemática 0, EPA Expresión de Problemas y Algoritmos, COC Conceptos de Organización de Computadoras.
- D4 (2026-12-31, orchestrator): the rule. R53 is rewritten in place and keeps its number, its address, its title and description and its back link. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its section names, its figures and the buttons of the hero: the page has no `sections`, `figures` or `actions` of its own.
- D5 (2026-12-31, orchestrator): the look. Dark (R20), from the intake's seal: the violet as ground, the crimson brush under the group typed and under the four bits, the gold. Gold is the classroom and lilac is Webex in the month and in the classroom's days; the grid is on paper, with a highlighter. No theme and no toggle.
- D6 (2026-12-31, orchestrator): the typeface is Saira, variable, one self-hosted file (`assets/fonts/saira.woff2`, SIL Open Font License), loaded on this page only. R8 and R13 say it.
- D7 (2026-12-31, orchestrator): the order. The hero, with the label, the title, the seal, the pitch, the field, the button and the month; the classroom (`#aula`); the grid (`#grilla`); the four bits (`#codigo`); the app (`#original`); the contact (`#contacto`). No section name lines.
- D8 (2026-12-31, orchestrator): the rules of the timetable are those of the app: `src/core/timetable.mjs` was checked against its source, 80 groups, 16 timetables and 3760 classes with no difference. The code is written anew; nothing of the app's is copied into the site, and its files stay out of git (`tmp/app` of the sample's worktree). The spec states the rules, and the roles test them from the spec.
- D9 (2026-12-31, orchestrator): the groups run from M1A to T20B: M or T, 1 to 20, A or B, in capitals or not, with spaces around allowed. The first one is M7A, of the panel's capture and of the old page's example.
- D10 (2026-12-31, orchestrator): the field. A group that exists shows its month at once, while typing; one that does not is said when the visitor is done typing (Enter or leaving the field) and the month stays as it was, where the app went back to its start; an empty field takes back the group in view. The button passes to the other division.
- D11 (2026-12-31, orchestrator): everything the page says of a group changes with it: the month and who shares it, the classroom's days, the classes highlighted in the grid, the four bits and the address.
- D12 (2026-12-31, orchestrator): the group is kept when the language changes and lost on a reload. Nothing is stored or sent, and the page's own address does not carry the group.
- D13 (2026-12-31, orchestrator): the new month and what is wrong with a group are announced politely; nothing is announced on arrival.
- D14 (2026-12-31, orchestrator): how a class is given is never told by colour alone: an icon to the eye and words to assistive technology.
- D15 (2026-12-31, orchestrator): with scripts off everything reads, with M7A's month, and the field and the button are disabled. The texts that only another group shows are the declared exception to the check that the HTML carries every text of its data; the analyst names them one by one.
- D16 (2026-12-31, orchestrator): the motion. The days that change arrive one after the other. None with reduced motion (R21).
- D17 (2026-12-31, orchestrator): R59. The panel's window becomes the month; the seal, the title and the label travel. The panel's ghost "16" has no pair on the page and crosses with the fade: its shared name goes from `src/ui/styles.css`. **ui** and **qa** look at the frames, both ways.
- D18 (2026-12-31, orchestrator): the panel does not change. The page does not link or name the app's repository and says no usage figures. The 80 groups and 16 timetables are facts of the course.
- D19 (2026-12-31, orchestrator): the share cards `assets/og/curso-inicial.jpg` and `assets/og/en/curso-inicial.jpg` are taken again with `npm run og` (R16), by **ui**, and no other card.
- D20 (2026-12-31, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it, and R53's print clause goes if it has one. If a check of R7 turns red, the smallest fix. That the app could be printed is a fact of its text and stays.
- D21 (2026-12-31, orchestrator): the sample turns 11 unit tests red, not all examined. **core** and **ui** go through them one by one and say in their commit what each was: a test of the old R53 (rewritten), a check over every page's sections (this page gets checks of its own) or a defect of the sample (mended).
- D22 (2026-12-31, orchestrator): the CV does not change, and neither does `docs/cloudflare.md`: the address is the same.
- D23 (2026-12-31, orchestrator): the sample stays on its branch until the scenarios are approved.

## Open questions

None (Q1, on the names of the subjects, is answered by D3).
