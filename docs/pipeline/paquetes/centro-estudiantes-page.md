# Package: centro-estudiantes-page

The Student Union (Centro de Estudiantes) gets the ninth project page, at `/centro-estudiantes/`, built from the same template as the other eight. It tells the 2023 election with its figures, the three systems built for the union and the two open courses. Its panel gains a "Ver el proyecto en detalle →" button. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-centro.diff` (with its shell `centro-estudiantes/index.html`); screenshots in `tmp/muestra-centro/`: `d-top.png`, `d960.png`, `d-election.png`, `d-lessons.png`, `m-top.png`, `m-election.png`, `m-built.png`, `m-lessons.png`, `panel.png`, `panel-phone.png` and `panel-360.png`. The header shows the panel's team photo beside the title from 960px; section 01 draws the two lists' votes as bars; section 02 is three cards that lead to the reiBOT, Cinema CEFI and Curso Inicial pages; section 03 shows the two courses with their playlist links and their nine class frames, still.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina del centro de estudiantes, incluite algunos datos de las elecciones de ese año https://www.instagram.com/fminformaticaunlp/reel/CzM4ds2P4W2/»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

- **S1** (§4 R56): «The Centro de Estudiantes project page is the ninth one, at `reimon.dev/centro-estudiantes/`»
- **S2** (§4 R56): «It is dark in the palette of the Student Union panel (R29): a night violet #100d18 ground with a violet #7c3aed glow and a gold #f5c518 glow, and the lilac accent #c59bff»
- **S3** (§4 R56): «The election figures are those of the list's own reel of 2023-11-03: it gives no blank or void votes and does not link, embed or fetch the reel (R8). They live on this page only; `cv.html` and `cv.pdf` do not change.»
- **S4** (§4 R56): «**Centro de Estudiantes title and description**: "Centro de Estudiantes — reimon.dev" / "Student Union — reimon.dev"»
- **S5** (§4 R56): «**Centro de Estudiantes back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#leadership`»
- **S6** (§4 R56): «**Centro de Estudiantes page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Centro de Estudiantes" / "Student Union", with "Centro" / "Student" in the accent, with no logo»
- **S7** (§4 R56): «with rounded corners and no window frame, beside the title from 960px wide and starting no higher than it, up to 460px wide, and under the buttons below 960px. The photo is not enlarged.»
- **S8** (§4 R56): «**Centro de Estudiantes figures**, four, laid out as R48's»
- **S9** (§4 R56): «**Centro de Estudiantes sections**, three, each with a number and name line and a heading»
- **S10** (§4 R56): «**Centro de Estudiantes election**»
- **S11** (§4 R56): «The bar is decoration: the votes and the share, as text, are what a screen reader reads (R25).»
- **S12** (§4 R56): «**Centro de Estudiantes systems**»
- **S13** (§4 R56): «The cards are three in a row from 960px and one under the other below.»
- **S14** (§4 R56): «**Centro de Estudiantes classes**»
- **S15** (§4 R56): «five in a row from 960px and two in a row below. On this page the frames are still images, not buttons: the portfolio's viewer enlarges them (R17).»
- **S16** (§4 R56): «**Centro de Estudiantes contact**»
- **S17** (§4 R56): «**Centro de Estudiantes links**: ten anchors»
- **S18** (§4 R56): «**Centro de Estudiantes print**»
- **S19** (§4 R56): «**Centro de Estudiantes panel**: after its chips, the panel's detail link, "Ver el proyecto en detalle →" / "See the project in detail →", to `centro-estudiantes/` in the same tab, drawn as a button filled with the panel's lilac #c59bff with dark text that reaches 4.5 to 1 (R11), above the two courses»
- **S20** (§4 R56): «To keep the panel on one screen, on the short phone (360x640) its lead is set at 13px and the button sits closer to it; the chips already drop on phones (R29) and nothing else drops (R24).»
- **S21** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes panels to their detail pages (R48, R49, R50, R51, R52, R53, R54, R55, R56) lead inside the site and do not count among them.»
- **S22** (§1 R24): «the Student Union detail link (R56)»
- **S23** (§1 R18): «the one of the Centro de Estudiantes `/centro-estudiantes/` (R56)»
- **S24** (§3): «the button that leads to its detail page, R56»

## Decisions

- D1 (2026-12-18, user): «Votos, % y ventaja»: the page shows each list's votes and share and the margin, "más del doble que la segunda lista" and +888 votes.
- D2 (2026-12-18, user): «Las dos»: both lists are named, Franja Morada and La Fuente.
- D3 (2026-12-18, user): «Lo que ya está»: besides the election, the page holds what the site already states: the presidency in 2024, the open classes and the systems built for the union (reiBOT, Cinema CEFI, Curso Inicial), each leading to its own page.
- D4 (2026-12-18, user): «Solo en la página»: the election figures stay on the project page; `cv.html` and `cv.pdf` do not change. The rule that every panel fact is in the printable CV (§3) is about the portfolio's panels, so the page needs no exception.
- D5 (2026-12-18, orchestrator): the figures come from the frames of the list's reel of 2023-11-03 (Franja Morada 1670 votes, 61,92 %; La Fuente 782, 29 %). The blank votes are left out, since the reel gives 134 in one frame and 133 in another, and so are two unlabeled slices of its pie chart (3,26 % and 0,89 %). The margin, 888, is 1670 minus 782. The reel is not linked or embedded, and nothing is fetched from Instagram (R8).
- D6 (2026-12-18, orchestrator): the page is dark in the panel's palette, the night violet #100d18 with a violet #7c3aed glow and a gold #f5c518 glow, and the panel's lilac accent #c59bff. The panel's detail button is filled with that lilac with dark text #160d26.
- D7 (2026-12-18, orchestrator): the class frames are still on the page, as every capture of a project page (R48): only the portfolio's viewer enlarges them (R17). The course titles keep linking their public playlists (R5), in a new tab, so the page links two addresses outside the site.
- D8 (2026-12-18, orchestrator): to keep the panel on one screen with its new button, the short phone (360x640) sets the lead at 13px and the button closer to it; the chips already drop on phones (R29). Nothing else drops (R24).

## Artifacts

### Traceability (@s ↔ test)

## core

## acceptance

## ui

## cleaner

## architect

## hardener

## qa
