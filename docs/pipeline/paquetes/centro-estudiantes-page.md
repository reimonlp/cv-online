# Package: centro-estudiantes-page

The Student Union (Centro de Estudiantes) gets the ninth project page, at `/centro-estudiantes/`, built from the same template as the other eight. It tells the 2023 election with its figures, the three systems built for the union and the two open courses. Its panel gains a "Ver el proyecto en detalle →" button. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-centro.diff` (with its shell `centro-estudiantes/index.html`); screenshots in `tmp/muestra-centro/`: `d-top.png`, `d960.png`, `d-election.png`, `d-lessons.png`, `m-top.png`, `m-election.png`, `m-built.png`, `m-lessons.png`, `panel.png`, `panel-phone.png` and `panel-360.png`. The header shows the panel's team photo beside the title from 960px; section 01 draws the two lists' votes as bars; section 02 is three cards that lead to the reiBOT, Cinema CEFI and Curso Inicial pages; section 03 shows the two courses with their playlist links and their nine class frames, still.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina del centro de estudiantes, incluite algunos datos de las elecciones de ese año https://www.instagram.com/fminformaticaunlp/reel/CzM4ds2P4W2/»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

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
