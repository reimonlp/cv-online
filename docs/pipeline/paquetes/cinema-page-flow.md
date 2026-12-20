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
