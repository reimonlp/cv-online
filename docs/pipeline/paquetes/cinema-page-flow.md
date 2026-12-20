# Package: cinema-page-flow

The Cinema CEFI page (R54) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the fourth of the eight pages left by project-pages-flow (D3 there), after Germinator, Centro de Estudiantes and Curso Inicial, each a feature of its own.

The implementation is already on the integration branch (`452626c` and `aa0f38a` feat(pages)), built from the approved design gate sample (screenshots in the sample worktree's `tmp/cinema-flow/` and `tmp/cn/`, tracking `odd/tasks/project-pages-flow.md` T4); this package brings `docs/spec.md` (R48's list of pages with a layout of their own, R54, R59), `features/`, the acceptance steps, the unit tests and QA in line with it. It is specified while the pages before it are implemented (`bdd-pipeline next --especificacion`); its implementation starts after curso-page-flow's sync.

What changed (see `src/ui/project.mjs` `cinemaLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `cinemaPage` and `OWN_LAYOUTS`, `src/core/rules.mjs` `IMAGES`):
- Cinema CEFI page (`main.theatre-page`): the page is the panel's theatre. The stage: two curtains at its sides and the projector's beam, decorative and hidden from assistive technology. The hero, as the panel: the big screen with the panel's capture of the week's results (bare, no window frame), and under it the title bar with the label, the title `h1` "Cinema CEFI", the pitch and two buttons. Under the hero the four facts are the marquee's letter board: one board framed in bulbs, each fact a line of dark capitals on the backlit panel, its number in red, one under the other at every width; no boxes of figures. The story reads as the night's programme, each section opening on its ticket (its name, without its number): the problem; how the vote works (R54's four steps beside the line-up capture in its window, two columns from 960px); the rules as four tickets (two by two from 720px); from Trello to the screen as a film strip of four frames (one under the other below 960px, four in a row from 960px); the app's two screens; the 2022 billboard; the stack. Then the contact.
- New section, the billboard ("En cartelera" / "Now showing", sixth, before the stack): the title "La cartelera de 2022" / "The 2022 line-up", a lead, three screening flyers as lit posters (Dragon Ball Super: Broly, 14 Sep 2022, the opening night; The Animatrix, 28 Sep 2022; Moonfall, 5 Oct 2022), each captioned with its film and date, and beside them the Cinema CEFI card "Elegí la película: cinecefi.franjainfounlp.ar", captioned "La placa que llevaba a la votación" / "The card that sent students to the vote". The posters are three in a row at every width; the card sits beside them from 960px and under them below.
- Transition: the shared names are the screen, the title, the label and the two curtains, and no others; everything else crosses with a fade.

## Log

- L1 (2026-12-20): the user's request for this page, verbatim: «mientras tanto arrancá la muestra de cinema» (while Centro de Estudiantes is implemented and Curso Inicial is specified).
- L2 (2026-12-20): verbatim: «quiero q te fijes las fotos de la epoca del cinema en https://www.instagram.com/fminformaticaunlp/ creo q hay capturas de algunas pelis q proyecte»
- L3 (2026-12-20): asked whether to download the four Cinema CEFI posts found (the "Elegí la película" card and one frame of each screening reel), the user picked «Los 4».
- L4 (2026-12-20): after the sample with the billboard was shown, verbatim: «apruebo cinema»
- L5 (2026-12-20): on the Turnero sample, verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras»; asked whether to redo the other pages without the boxes, «si».

## Decisions

- D1 (2026-12-20, usuario): «mientras tanto arrancá la muestra de cinema» (L1): the Cinema CEFI page is the next of the pages left to get a layout of its own.
- D2 (2026-12-20, usuario): «apruebo cinema» (L4): the approved sample is the design, the page as the panel's theatre, with its own transition (R59).
- D3 (2026-12-20, usuario): the page gains a seventh section, the 2022 billboard, sixth in the order, before the stack (L2, L3). R54's "six numbered sections in order, the screens fifth" becomes seven, the screens still fifth, the billboard sixth, the stack seventh; `tests/core/pages.test.mjs` (R54 (S67)) follows.
- D4 (2026-12-20, orchestrator): the billboard's images are the Student Union's own 2022 posts on its Instagram account: the three flyers are frames of the screening reels (the covers carry a play button) and the card is the post of 21 Oct 2022. They are still images, not buttons, and are not enlarged (R17), as the Centro de Estudiantes class frames. Their files are listed in `IMAGES` (`cine-flyer-broly`, `cine-flyer-moonfall` at 720×1280 and `cine-flyer-animatrix` at 480×854, its reel's size, each with a 360px copy; `cine-placa` at 1080×1080 with a 540px copy). Why: the user asked for those posts and chose all four (L3).
- D5 (2026-12-20, orchestrator): the billboard's copy claims only what the posts show: every screening was announced on the Student Union's accounts, and from October on the film came out of the vote. It does not say the three films were voted: the card that sends students to the vote is later than all three. Films and dates, the alternative texts and the captions are page data of `src/core` in both languages.
- D6 (2026-12-20, orchestrator): no print rule of its own for this page and no print scenario or QA step for it; if R54 has a print clause for the page, it is withdrawn, as R49's, R53's and R56's were. Why: the user has no interest in printing the site (germinator-page-flow D6, «Solo sacar la impresión»; centro-page-flow D5).
- D7 (2026-12-20, orchestrator): core may add `cinema` to `OWN_LAYOUT_PAGES` in `acceptance/oracle.ts`: its gate runs the existing acceptance that reads that list, and core's change to `OWN_LAYOUTS` makes it red otherwise. Why: same case as germinator-page-flow D8, centro-page-flow D6 and curso-page-flow D6.
- D8 (2026-12-20, orchestrator): the curtains and the beam are decoration, hidden from assistive technology; the marquee's facts are R54's four figures, in its order. The sample keeps them so, and nothing else on the page is new data apart from D3.
- D9 (2026-12-20, usuario): no boxes of figures (L5). The four figures stay, as the lines of the marquee's letter board (a list, `ul.cn-marquee`), each its number and its label as one line; R54's figures row becomes the letter board.

## Specs

- **S1** (§2 Project page (definition), D2, D3): «Four of them share R48's template; the Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes pages have a layout of their own (R49, R52, R53, R54, R55, R56) and travel to and from their panels with a view transition (R59).»
- **S2** (R48 Content as data, D2): «the Curso Inicial page (R53), the Cinema CEFI page (R54), the Pyzza! page (R55) and the Centro de Estudiantes page (R56): their content»
- **S3** (Project pages (summary), D2): «Four use R48's template, with numbered sections; the Germinator page (R49), the reiBOT page (R52), the Curso Inicial page (R53), the Cinema CEFI page (R54), the Pyzza! page (R55) and the Centro de Estudiantes page (R56) have a layout of their own»
- **S4** (R54 (intro), D2): «except that its layout is its own and not the template's: the page is the panel's theatre, with no numbered sections, and it continues the look of its panel.»
- **S5** (R54 (intro), D2): «It travels to and from its panel with a view transition (R59).»
- **S6** (R54 Page header, D2, D8): «The page opens on a stage: two curtains at its sides and the projector's beam, decoration hidden from assistive technology.»
- **S7** (R54 Page header, D2): «The hero is the panel's: the big screen on top, with the capture on a black bezel with the projector's glow, bare, with no window, phone or television around it, up to 900px wide and described as on the panel; and under it the title bar, with the label, the title, the pitch and the two buttons, the copy at the left and the buttons at the right from 960px wide and one under the other below.»
- **S8** (R54 Cinema CEFI figures, D8, D9): «laid out as the marquee's letter board and not as R48's row, with no boxes of figures:»
- **S9** (R54 Cinema CEFI figures, D9): «They are a list under the hero: one board framed in bulbs, each figure a line of dark capitals on the backlit panel, its number in red followed by its label, the four one under the other at every width.»
- **S10** (R54 Seven sections, D3): «**Seven sections**, each with a name line, shown without its number, as the ticket it opens on, and a heading, in the order of the night's programme:»
- **S11** (R54 Seven sections, D3): «"06 · En cartelera" / "06 · Now showing", "La cartelera de 2022" / "The 2022 line-up"; "07 · Con qué está hecho" / "07 · What it is built with"»
- **S12** (R54 Cinema CEFI billboard, D3, D4): «three screening flyers as lit posters, in this order, each a still image captioned with its film in bold and its date:»
- **S13** (R54 Cinema CEFI billboard, D4): «Beside the posters from 960px wide, and under them below, the Cinema CEFI card, a square image described»
- **S14** (R54 Cinema CEFI billboard, D4): «The posters are three in a row at every width.»
- **S15** (R54 Cinema CEFI billboard, D4): «They are still images, not buttons, and are not enlarged (R17).»
- **S16** (R54 Cinema CEFI billboard, D5): «The copy claims only what the posts show: every screening was announced on the Student Union's accounts, and from October on the film came out of the vote; it does not say the three films were voted, because the card that sends students to the vote is later than all three.»
- **S17** (R54 Cinema CEFI voting): «four numbered steps, beside the films window from 960px wide and above it below,»
- **S18** (R54 Cinema CEFI rules): «and four cards, drawn as tickets, each a title and a line, two by two from 720px wide and one under the other below:»
- **S19** (R54 Cinema CEFI pass): «and four items as the frames of a film strip, one under the other below 960px wide and four in a row from 960px,»
- **S20** (R59 (title), D2): «**R59** The Germinator, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes pages and their panels travel to each other»
- **S21** (R59 Shared elements, D2): «Cinema CEFI's screen, title, label and two curtains (the stage's, one at each side), and Centro de Estudiantes'»
- **S22** (R59 Shared elements, D2): «and Cinema CEFI's letter board, its tickets, its film strip, its billboard and the projector's beam.»

- D6 (print withdrawn): no sentence to quote; the bullet "Cinema CEFI print" of R54 no longer exists.

## Artifacts

- Gherkin: `features/cinema-page.feature` (S3, S4, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19), changed: 10 (the big screen on top of the title bar, bare on a black bezel with the projector's glow; the title bar holds the label, the title, the pitch and the buttons, the buttons at the right of the copy from 960px and under it below), 11 (the screen at most 900px wide, no longer "beside the title"), 14 (seven sections, names without numbers, each opening on its ticket), 15 (the billboard's heading sixth, the stack's seventh), 16 (the billboard's lead in section 06, the stack's body in 07), 19 (959/960 rows), 21 (the cards drawn as tickets, two by two from 720px), 23 (the chips in section 07); new 33 (the stage: a curtain at each side and the beam, hidden from assistive technology), 34 (the marquee's letter board: a list on one board framed in bulbs, dark capitals on the backlit panel, the number in red, one column at every width, no figure in a box of its own, D9), 35 (the pass as a film strip, one column below 960px and four from 960px), 36 (the three posters: description, film in bold and date, not a button), 37 (the Cinema CEFI card: square, described, captioned, not a button), 38 (the posters three in a row at every width, the card under them below 960px and beside them from 960px); retired 28 (print, D6). Retired indices are not reused. `features/view-transition.feature` (S5, S20, S21, S22): Cinema CEFI rows added to 1 to 10 (panel `#cinema`; shared screen, title, label, left curtain, right curtain), dropped from 11 (now the other four pages), added to 13 (letter board, ticket, film strip, billboard, projector's beam not shared). `features/project-page.feature` (S1, S2, S3) 51: the Cinema CEFI row moves to its own layout. The scenarios this package touches carry only its `@s` tags.
- QA: `qa/online-cv.md` Flow 41 rewritten to the theatre (sizes gain 719x900 and 720x900; the stage, the hero with the title bar, the letter board, the tickets, the film strip, the billboard; print step removed by D6); Flow 47 new step 3d (the Cinema CEFI transition both ways), step 5 (four plain pages) and step 6 (Cinema CEFI's direct visit and new tab); Flow 16 step 3 and Flow 48 step 2 name Cinema CEFI too; Flow 44's example name line gains "Cómo se vota"; Flow 46 step 8 reads "Las pantallas" without its number.

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»
- S2: project-page «Project page 51»
- S3: project-page «Project page 51»; cinema-page «Cinema CEFI page 14»
- S4: cinema-page «Cinema CEFI page 14», «Cinema CEFI page 33»
- S5: view-transition «View transition 2», «View transition 5»
- S6: cinema-page «Cinema CEFI page 33»
- S7: cinema-page «Cinema CEFI page 10», «Cinema CEFI page 11»
- S8: cinema-page «Cinema CEFI page 34»
- S9: cinema-page «Cinema CEFI page 34»
- S10: cinema-page «Cinema CEFI page 14», «Cinema CEFI page 15»
- S11: cinema-page «Cinema CEFI page 14», «Cinema CEFI page 15», «Cinema CEFI page 16», «Cinema CEFI page 23»
- S12: cinema-page «Cinema CEFI page 36»
- S13: cinema-page «Cinema CEFI page 37», «Cinema CEFI page 38»
- S14: cinema-page «Cinema CEFI page 38»
- S15: cinema-page «Cinema CEFI page 36», «Cinema CEFI page 37»
- S16: cinema-page «Cinema CEFI page 16»
- S17: cinema-page «Cinema CEFI page 19»
- S18: cinema-page «Cinema CEFI page 21»
- S19: cinema-page «Cinema CEFI page 35»
- S20: view-transition «View transition 1», «View transition 4», «View transition 5», «View transition 6», «View transition 7», «View transition 8», «View transition 9», «View transition 10», «View transition 11»
- S21: view-transition «View transition 2», «View transition 3»
- S22: view-transition «View transition 13»

## core
**Allowed edits**: `src/core/pages.mjs`, `tests/core/pages.test.mjs`, `tests/core/properties.test.mjs`, `tests/ui/project.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `acceptance/oracle.ts` (only `OWN_LAYOUT_PAGES`)
**Rules**: S1, S2, S3, S10, S11, S12, S13, S16.
- `OWN_LAYOUTS` already holds `cinema` (sample on master), so `sectionName` drops the numbers on this page; `tests/core/pages.test.mjs` still expects the earlier list of own layouts and the number of template pages, and its R54 (S67) test six sections with the screens fifth: it follows D3 (seven, screens fifth, billboard sixth, stack seventh).
- The billboard is page data already (`cinemaPage`, section `billboard`: lead, three posters with description, film and date, the card with description and caption). One difference with the spec: the English lead in `src/core/pages.mjs` reads "the Student Union's social accounts", R54 reads "the Student Union social accounts"; Cinema CEFI page 16 follows R54, so the data follows it.
- `src/core/rules.mjs` `IMAGES` already lists the four billboard images (D4); nothing to add unless a test asks for it.
- D7: `acceptance/oracle.ts`'s `OWN_LAYOUT_PAGES` gains `cinema`, nothing else of that file.
- The ui tests are listed only so core can bring in line those the approved sample breaks, to the sample as it is; the layout itself stays with ui.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- `acceptance/steps/flow.ts` `SHARED` gains `Cinema CEFI`: screen (`#cinema .cinema-screen .screen` / `.cn-screen .screen`), title (`h2` / `h1`), label (`.kicker` / `.cn-bar .kicker`), left curtain (`.curtain:first-child` / `.cn-curtain:first-child`), right curtain (`.curtain + .curtain` / `.cn-curtain + .cn-curtain`), in that order (as `src/ui/styles.css` names them: `cn-screen`, `cn-title`, `cn-kicker`, `cn-curtain-left`, `cn-curtain-right`). The `no <piece> of the <project> project page carries a transition name` form gains Cinema CEFI's `letter board` (`.cn-marquee`), `ticket` (the name-line tickets and `.cn-tickets li`), `film strip` (`.cn-strip`), `billboard` (`.cn-billboard`) and `projector's beam` (`.cn-beam`). `acceptance/oracle.ts` `OWN_LAYOUT_PAGES` gains `cinema` (core does it first, D7).
- The Cinema CEFI steps of `acceptance/steps/project.ts` that read the template's pieces follow the theatre: the accent of Cinema CEFI page 4 (it reads `.figures dt` and `.num`, which the page no longer has) and the `mono` of its `SUBJECTS` entry (`main .num`), for Cinema CEFI page 3; `the projection screen of the Cinema CEFI project page is at most <n> pixels wide` no longer requires the screen beside the title (`cappedBeside`); the section lookups of steps 17 to 23 and 31/32 on the `cn-*` parts (`.cn-programme > .part`), with the stack now section 07 and the billboard 06.
- Existing forms now called for Cinema CEFI (no new code beyond the maps above, unless specific to this page): `the name lines of the <page> project page's sections read, in order, "…"`, `no name line of the <page> project page carries a number`, every view-transition form with `Cinema CEFI` and `#cinema`, `the <project> project page is laid out in <layout>` for Project page 51; `the items of section 04 of the <page> project page are in <columns> columns`; `the figures of the <page> project page are in <columns> columns`; `no figure of the <page> project page sits in a box of its own` (today Curso Inicial's only; on the letter board, no line has a border, radius, shadow or gap of its own apart from the shared backlit panel and the divider between two lines, D9).
- New step forms:
  - `the projection screen of the Cinema CEFI project page is a black bezel with the projector's glow`
  - `the projection screen of the Cinema CEFI project page stands above the title bar`
  - `the title bar of the Cinema CEFI project page holds, in order, the label, the title, the pitch and the buttons`
  - `the buttons of the Cinema CEFI project page's title bar sit <place> the copy` (`under`, `at the right of`)
  - `every section of the Cinema CEFI project page opens on its name line, drawn as a ticket`
  - `every card of section 03 of the Cinema CEFI project page is drawn as a ticket`
  - `the Cinema CEFI project page opens on a stage with a curtain at each side and the projector's beam falling on the screen`
  - `the curtains and the beam of the Cinema CEFI project page are hidden from assistive technology`
  - `the figures of the Cinema CEFI project page are a list under the hero, on one letter board framed in bulbs`
  - `every figure of the Cinema CEFI project page is a line of dark capitals on the backlit panel, its number in red before its label`
  - `the items of section 04 of the Cinema CEFI project page are the frames of a film strip`
  - `poster <position> of section 06 of the Cinema CEFI project page is a lit poster described as "<description>"`
  - `poster <position> of section 06 of the Cinema CEFI project page is captioned "<film>" in bold with "<date>"`
  - `poster <position> of section 06 of the Cinema CEFI project page is not a button`
  - `section 06 of the Cinema CEFI project page shows the Cinema CEFI card, a square image described as "<description>"`
  - `the Cinema CEFI card of the Cinema CEFI project page is captioned "<caption>"`
  - `the Cinema CEFI card of the Cinema CEFI project page is not a button`
  - `the posters of section 06 of the Cinema CEFI project page are in <columns> columns`
  - `the Cinema CEFI card of the Cinema CEFI project page sits <place> the posters` (`under`, `beside`)
- Retired step forms with nothing left to call them: `the projection screen of the Cinema CEFI project page sits <place> the title`, `the capture of the Cinema CEFI project page is printed on its projection screen`, `the capture of section 02 of the Cinema CEFI project page is printed inside its window frame, with its header` (D6); `every screen of section 05 of the <page> project page is printed inside its window frame, with its header` keeps Pyzza! (pyzza-page.feature) as its caller, and `the number and name lines of the <page> project page …` keeps the template pages. Check that the generic print forms (`I print the <page> project page`, A4, every section printed whole, `<piece> … is not printed`) still have callers on other pages before touching them.

## ui
**Allowed edits**: `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `cinema/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 5, 11, 12, 13, 16, 41, 44, 46, 47 and 48.
- The layout and the transition are on master (`cinemaLayout`, `src/ui/styles.css` `cn-*` transition names). `e2e/online-cv.mjs`: the flows of the Cinema CEFI page (41), 44 and 47 follow the theatre before the gate.
- Transition: probe it with `node scripts/vt.mjs rate cinema` and `node scripts/vt.mjs frames cinema`, and report the rate.
- Check against the scenarios: the buttons at the right of the copy exactly from 960px (Cinema CEFI page 10); the screen at most 900px wide (11); the tickets two by two exactly from 720px (21); the film strip four in a row exactly from 960px (35); the posters three in a row at 360px with no horizontal scroll and the card beside them from 960px (38); the curtains and the beam never causing horizontal scroll (Flow 41 step 13); the letter board's red numbers and dark capitals reaching 4.5 to 1 (27). D6: no print rule of its own is needed for this page. D9: no figure in a box of its own.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs`, `acceptance/steps/flow.ts`, `acceptance/steps/project.ts`, `acceptance/oracle.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every page in `PAGES` is either in `OWN_LAYOUTS` (now Germinator, reiBOT, Pyzza!, Centro de Estudiantes, Curso Inicial, Cinema CEFI) or rendered by the template, and `ui`'s `LAYOUTS` has exactly the ids of `OWN_LAYOUTS`; on a page with a layout of its own no name line carries a number, on the template every one does; no text of `cinemaLayout` is a literal in one language (the billboard's films, dates, descriptions and captions are page data, D5); the page's figures come from `src/core` data, not from `src/ui`; the shared names exist on both sides only for the pages with a layout of their own; every billboard image is listed in `IMAGES` (D4).

## hardener
Core files and features to mutate: `src/core/pages.mjs`; `features/cinema-page.feature`, `features/view-transition.feature`, `features/project-page.feature`.

## qa
New or changed flows, and what only QA covers: Flow 41 (rewritten: the page reading as the panel's theatre, the curtains and the beam on the stage, the big screen over the title bar with its buttons switching across 960px, the marquee's letter board with no boxes, the section tickets, the rules as tickets across 720px, the film strip across 960px, the billboard's posters lit and in a row at every size with the card switching across 960px, no sideways scroll); Flow 47 step 3d (new: the five Cinema CEFI elements travelling and resizing into the theatre and back, with the simulated clock and screenshots at the start, middle and end; the beam, the letter board, the tickets, the strip and the billboard fading, not travelling); Flows 16 and 48 (the Cinema CEFI page added to the reduced-motion and first-frame checks); Flow 44 (the unnumbered name line under the top bar); Flow 46 step 8. No print step for this page (D6).
