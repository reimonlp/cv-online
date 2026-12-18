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

- Gherkin: `features/centro-estudiantes-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24), new, 32 scenarios. `features/project-page.feature` (S21, S23): the nine project pages, 2.674 and "This site" 544 (R48 follows: 1100 + 889 + 544 + 93 + 48). `features/delivery.feature` (S22): the Student Union detail link prints.
- QA: `qa/online-cv.md` new Flow 43; Flows 6 and 9 name the Student Union detail link; Flow 10 its links; Flow 35 the counts.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 1, Centro de Estudiantes page 2, Centro de Estudiantes page 3, Centro de Estudiantes page 5, Centro de Estudiantes page 26, Centro de Estudiantes page 28; QA Flow 43
- S2: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 4, Centro de Estudiantes page 28; QA Flow 43
- S3: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 3, Centro de Estudiantes page 25, Centro de Estudiantes page 26, Centro de Estudiantes page 27; QA Flow 43
- S4: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 6; QA Flow 43
- S5: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 7, Centro de Estudiantes page 8; QA Flow 43
- S6: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 9, Centro de Estudiantes page 12; QA Flow 43
- S7: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 10, Centro de Estudiantes page 11; QA Flow 43
- S8: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 13; QA Flow 43
- S9: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 14, Centro de Estudiantes page 15; QA Flow 43
- S10: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 16, Centro de Estudiantes page 17, Centro de Estudiantes page 18; QA Flow 43
- S11: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 18; QA Flow 43
- S12: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 16, Centro de Estudiantes page 19; QA Flow 43
- S13: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 20; QA Flow 43
- S14: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 16, Centro de Estudiantes page 21, Centro de Estudiantes page 22; QA Flow 43
- S15: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 23; QA Flow 43
- S16: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 24; QA Flow 43
- S17: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 12, Centro de Estudiantes page 25; QA Flow 43
- S18: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 29; QA Flow 43
- S19: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 30, Centro de Estudiantes page 32; QA Flow 43
- S20: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 31; QA Flows 7 and 43
- S21: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 30; `acceptance/generated/project-page.acceptance.test.ts` — Project page 2; QA Flow 10
- S22: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 30; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flows 6 and 9
- S23: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 11
- S24: `acceptance/generated/centro-estudiantes-page.acceptance.test.ts` — Centro de Estudiantes page 30; QA Flow 43

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `centro-estudiantes/index.html`
**Rules**: every S; the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-centro.diff` shows: the header capture is the panel's team photo (frame `photo`, described as R56 says), section 01 the two lists, section 02 the three systems with their pages, section 03 the panel's own `lessons`.
- The panel gains `page` to `centro-estudiantes/`; its playlists stay, so R5's count stays 8.
- "Este sitio" counts 544 and the first figure 2.674.
- The sample's `#leadership .chips` line in the phones' drop list is redundant (R29 already drops them): leave it out.
- The core gate runs the ui suite: the shell `centro-estudiantes/index.html` comes with the data, in the same commit.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the Centro de Estudiantes subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the name map of `index.ts`, the UNLP chapter); the new steps cover the header photo (no window frame, its width cap, beside or under the title), the election rows and bars, the cards with their links, the courses with their playlists and still frames, the ten anchors with their tabs, `cv.html` without the figures, and the panel's button above the courses with its playlists kept.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `centro-estudiantes/`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 7, 9, 10, 11, 17, 35, 41, 42 and 43.
- The palette, the header photo, the bars, the cards and the class frames as in the sample (`tmp/muestra-centro.diff`); the panel's button in lilac and the short-phone tightening.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures, photos or frames; every link of a page to another project page leads to a page the build ships; a page links outside the site only addresses its panel already links (R5).

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/centro-estudiantes-page.feature`, `features/project-page.feature`, `features/delivery.feature`.

## qa
New or changed flows: Flow 43 (new), Flows 6 and 9 (the Student Union detail link), Flow 10 (its links), Flow 35 (the counts 544 and 2.674, the nine pages).

### QA result (2026-12-18)
- `npm run qa`: 43 flows, all OK. Flow 43 walks the Centro de Estudiantes page: its palette (#100d18, the violet #7c3aed and gold #f5c518 glows, the lilac #c59bff), the panel's lilac detail button above the courses wherever they share its column, the two playlists kept, the lead at 13px on the 360x640 phone, the panel still on one screen, and the way back; every text in both languages; the team photo, rounded, unframed and still, beside the title from 960px, starting no higher than it and at most 460px wide, under the buttons below; the four figures; the two election rows with their bars over 1670; the three systems cards in one or three columns, each to its page in this tab; the two courses, each title to its playlist in a new tab without the opener, and the nine frames five or two in a row; ten anchors; no author, repository, endpoint or the reel's host; `cv.html` gives none of the election figures; the layout from 360x640 to 1920x1080; 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6, 9 and 10 measure, print and link the Student Union detail button; Flow 11 ships `centro-estudiantes/`; Flow 22 tabs through the detail button before the courses; Flow 35 counts 544 and 2.674.
- Found and fixed on the way: the third card took the Curso Inicial panel's English title, "Intro Course 2022", where R56 names it "Curso Inicial 2022" in both languages; the course titles were 23px tall, under the 44px target; the page printed its back link on the dark ground, missing from the print reset's page list; scenario 27 listed "Franja Morada" as a text cv.html must not contain, though cv.html names the group with the systems built for it, so it now checks the +888 margin.
- By eye at 960x900, 1440x900 and 390x844: the title never runs under the photo; the bars, the votes and the shares read; the cards line up.
