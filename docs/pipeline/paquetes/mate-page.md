# mate-page

Mate, Tinta y Disparate (`#disparate`) gets a project page, the eleventh, at `disparate/`. Its design comes from its content and does not follow the structure of the others: the page is one of the workshop's meetings, with its five moments, and everything made hangs from a clothesline.

The implementation is the approved design gate sample, the last two commits of branch `feat/mate-page-flow` (`6e17e35` and the one after it; worktree `../cv-worktrees/mate-page`), not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-disparate.mjs`, its behaviour in `src/ui/draft.mjs`, its layout in `disparateLayout` of `src/ui/project.mjs` and its styles in the block "Mate, Tinta y Disparate" of `src/ui/project.css`.

The task it belongs to: `odd/tasks/mate-page.md`.

## Specs

## Decisions

- D1 (2026-12-26, usuario): L1, a page of its own for this project, with a design that follows its content.
- D2 (2026-12-26, usuario): L2, the page shows the whole identity as the author's work.
- D3 (2026-12-26, usuario): L3, the workshop's published photos are used.
- D4 (2026-12-26, usuario): L4, both typefaces, self-hosted.
- D5 (2026-12-26, usuario): L5, the approved sample is the design, its texts in both languages included.
- D6 (2026-12-26, orchestrator): the rule. A new one, R64, holds the page: address `disparate/`, content, layout, live answer, links and sizes. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its palette and its section names: this page has no numbered sections, no figures and no `sections` in its data, but five `moments` and a `colophon`.
- D7 (2026-12-26, orchestrator): the page is light, the one light page of the site, because its matter is paper: cream #F0EBD8 (and its darker shade #E8E0C8), mate green #2D4A2D and mustard #C9922A, the closed palette of the workshop's style guide, which the page shows. It is no theme and has no toggle. R13 and R20 name it as their exception. R11 holds on it as anywhere.
- D8 (2026-12-26, orchestrator): the typefaces, Playfair Display (upright and italic) and DM Sans, are three files in `assets/fonts/` (OFL), loaded on this page only. The panel keeps its own subset of Playfair Display. R8 and R13 say it. The file of the repository, the hexadecimal codes and the path stay in JetBrains Mono.
- D9 (2026-12-26, orchestrator): the order. Moment 1, opening: the flyer, the window of the live site and a card hang from one rope across the screen, over the label, the title, the pitch and three buttons ("Hablemos", the live site, and the jump to moment 4). Moment 2, reading aloud: the sentence the workshop never writes, struck, and the one it does, the largest text of the page; the logo, the three colours and the two typefaces. Moment 3, taking it apart: the architecture as a corrected sentence, each struck part (`del`) followed by what replaced it (`ins`), the tally of that commit and a postscript on the Worker. Moment 4, production: the live answer (D10). Moment 5, clothesline: the visitor's text and the workshop's pieces on a line. Then the colophon, with the technologies and the link to the bdd-pipeline page, and the contact.
- D10 (2026-12-26, orchestrator): the live answer. Three sheets hang from one rope: the panel's form, with the answer in a text field the visitor can change; the file in the repository, with the commit message; the answer on the site. As the visitor types, the file shows the former answer struck and the new one marked, and the site's sheet and the visitor's piece of the clothesline show the new one. Rules: at most 140 characters; line breaks and runs of spaces become one space, and the ends are trimmed; an empty answer is the former one, with nothing struck; the text is always shown as text, never read as HTML; it is neither stored nor sent anywhere, so a reload, a change of language and leaving the page bring the former answer back. Screen readers are not interrupted while the visitor types: no live region.
- D11 (2026-12-26, orchestrator): with scripts off the page shows the former answer on the three sheets and on the line, and everything else as it is.
- D12 (2026-12-26, orchestrator): the clothesline is a strip that slides sideways inside the page, from one side of the screen to the other, where its pieces do not fit. It is a named region reached with Tab and moved with the arrow keys; the page itself never scrolls sideways. `npm run fit` measures the strip and not what slides inside it (the sample already changed `scripts/fit.mjs`), and the browser QA of R48 does the same.
- D13 (2026-12-26, orchestrator): sizes. Below 720px the first screen hangs two pieces, the window and the flyer, and the card drops; below 960px the three sheets hang one under the other, each from its own stretch of rope. Nothing else drops. The ropes, the pegs and the rings of the ground are decoration, hidden from assistive technology.
- D14 (2026-12-26, orchestrator): motion. A piece sways once under the pointer; with reduced motion nothing moves (R21).
- D15 (2026-12-26, orchestrator): the panel gains the page's button, "Ver el tendal →" / "To the clothesline →" (at most 20 characters, R58), in mustard, the first of its two; the live link stays beside it (under it on phones), now with an outline. R35 no longer says the live link is the panel's only link. The badge keeps its 93.
- D16 (2026-12-26, orchestrator): R59. The panel and the page share three elements: the window of the live site, the title and the label. Everything else crosses with the fade. The sample carries the names; its frames were not looked at, so **ui** and **qa** look at them, both ways, on desktop and on a phone.
- D17 (2026-12-26, orchestrator): the ten project pages become eleven wherever the spec, the features, the QA procedure and the checks count or list them: R5 (the panels' links inside the site), R16, R18, R48, R58 (the table of buttons), R59, R60 and §6. The row "Mate, Tinta y Disparate" of the bdd-pipeline page still leads to the panel, `../#disparate`.
- D18 (2026-12-26, orchestrator): no name of a person is on the page (R48), nor an endpoint (R47). The path `src/content/dudas/duracion.md` is a file, not an address. The repository of the workshop is not linked. The one figure of the page, the lines of one past commit, does not age.
- D19 (2026-12-26, orchestrator): the pieces are the workshop's as they were published: the flyer keeps the days and places it was printed with. Every piece has a description in both languages that gives its words, since the pieces are in Spanish.
- D20 (2026-12-26, orchestrator): the share cards of the page, `assets/og/disparate.jpg` and `assets/og/en/disparate.jpg`, are taken with `npm run og` (R16), by **ui**, and no other card. `docs/cloudflare.md` gains the two addresses of the page, by **ui**; the user changes Cloudflare by hand.
- D21 (2026-12-26, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it. If a check of R7 turns red, the smallest fix.
- D22 (2026-12-26, orchestrator): the unit tests the sample turns red, 25 in all, are of three kinds: those that list or count the pages and the panels with one (they gain this page); those that read `sections` on every page (they cover the pages that have them, and this page gets checks of its own); and those that ask for what D20 adds. None says the sample is wrong but one, already mended: a text of the data the page did not show. **core** and **ui** go through the 25 one by one and say in their commit what each was.
- D23 (2026-12-26, orchestrator): the CV does not change.
- D24 (2026-12-26, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master.

## Open questions

None.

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

- L1 (2026-12-26): the user's request, verbatim: «hagamos una pagina de detalles para mate tinta disparate, no necesita cumplir la misma estructura q de diseño q las otras paginas, yo prefierro q el diseño se adpate al contenido y no al reves».
- L2 (2026-12-26): asked which pieces they made and the page can show as their work, the user chose: "Panfleto y fanzine", "Placas de Instagram", "Logo y guía de estilo" (besides the site).
- L3 (2026-12-26): asked about the workshop's photos already published at disparate.com.ar (drawings, texts and hands, no face), the user chose: "Sí, usalas". The drawing that carries a child's name stays out.
- L4 (2026-12-26): asked about hosting Playfair Display and DM Sans, downloaded from Google Fonts (OFL), the user chose: "Sí, las dos".
- L5 (2026-12-26): the sample was shown on desktop and phone, told that the page is light, that the flyer may carry old days and places and that the visitor's text never leaves the browser; asked «¿La aprobás y sigo con el pipeline, o querés cambiar algo?», the user answered, verbatim: «si, aprobado, seguí con el pipeline».
