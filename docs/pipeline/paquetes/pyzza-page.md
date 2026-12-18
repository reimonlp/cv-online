# Package: pyzza-page

Pyzza! gets the eighth project page, at `/pyzza/`, built from the same template as the other seven. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-pyzza.diff` (its shell `pyzza/index.html` at `tmp/muestra-pyzza-shell.html`, the cropped table at `tmp/pyzza-ingredientes-lista.webp` and `tmp/pyzza-ingredientes-lista-560.webp`); screenshots `tmp/py-1440.png`, `tmp/py-960.png`, `tmp/py-adv.png`, `tmp/py-adv-390.png`, `tmp/py-adv-1024.png`, `tmp/py-safety.png`, `tmp/pp-1440.png`, `tmp/pp-1280.png`, `tmp/pp-1024.png` and `tmp/pp-390.png`. The header shows the panel's Margarita costing capture in the site's window frame headed "Costeo", beside the title from 960px; the usage section shows the ingredients table cropped from the panel's ingredients capture, in the window frame headed "Ingredientes", 420px wide beside the steps.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de pyzza»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

- **S1** (§4 R55): «The Pyzza! project page is the eighth one, at `reimon.dev/pyzza/`»
- **S2** (§4 R55): «It is dark in the palette of the Pyzza! panel (R27): a #141719 ground with a soft red #dc3545 glow and a Python blue #3776ab glow, and the light blue accent #8bbce8»
- **S3** (§4 R55): «It does not link or name the app's repository, which is private (R5), nor any address outside the site.»
- **S4** (§4 R55): «**Pyzza! title and description**: "Pyzza! — reimon.dev"»
- **S5** (§4 R55): «**Pyzza! back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#pizzas`»
- **S6** (§4 R55): «**Pyzza! page header**: the panel's label (R31) with "Gastronomía" / "Food" in the chapter colour (R4); the title `h1` "Pyzza!", with "Py" in the accent, with no logo or slice»
- **S7** (§4 R55): «beside the title from 960px wide and starting level with it, up to 440px wide below 1200px and 600px from 1200px, and under the buttons below 960px»
- **S8** (§4 R55): «**Pyzza! figures**, four, laid out as R48's»
- **S9** (§4 R55): «**Pyzza! sections**, five, each with a number and name line and a heading»
- **S10** (§4 R55): «**Pyzza! problem**»
- **S11** (§4 R55): «**Pyzza! usage**: four numbered steps, each with its lead in bold and no monospace text»
- **S12** (§4 R55): «**Pyzza! ingredients window**: beside the steps from 960px, up to 420px wide, and under them below, the ingredients table cropped from the panel's ingredients capture (R17)»
- **S13** (§4 R55): «**Pyzza! rules**»
- **S14** (§4 R55): «**Pyzza! recalculation**»
- **S15** (§4 R55): «**Pyzza! stack**»
- **S16** (§4 R55): «**Pyzza! contact**»
- **S17** (§4 R55): «**Pyzza! links**: five anchors, all in the same tab»
- **S18** (§4 R55): «**Pyzza! print**»
- **S19** (§4 R55): «**Pyzza! panel**: after its bullets, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `pyzza/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT, Curso Inicial, Cinema CEFI and Pyzza! panels to their detail pages (R48, R49, R50, R51, R52, R53, R54, R55) lead inside the site and do not count among them.»
- **S21** (§1 R24): «the Pyzza! detail link (R55)»
- **S22** (§1 R18): «the one of Pyzza! `/pyzza/` (R55)»
- **S23** (§2): «two pizza polaroids and the button that leads to its detail page, R55»
- **S24** (§4 R48): «"2.642" / "2,642" with "escenarios Gherkin verificados en 5 proyectos"»
- **S25** (§4 R48): «"Este sitio" / "This site", 512»
- **S26** (§1 R24): «and the Pyzza! stack chips, which its project page lists (R55)»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code and its database dump in its private repository, read with `gh`; nothing of it is copied into the site, and its hardcoded credentials are neither copied nor quoted.
- D2 (2026-12-18, user): «Solo de la app»: the figures are counted in the app's data (11 pizzas on the menu, 12 preparations, 53 ingredients) and its rounding rule ($50); no sales or customer figures.
- D3 (2026-12-18, orchestrator): the repository is private, so, as for reiBOT, Curso Inicial and Cinema CEFI, neither the panel nor the page links or names it (R5).
- D4 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's light blue #8bbce8 with dark text #0f1a24, as the other panels' buttons take their panel's accent. To keep the panel on one screen (`npm run fit` failed at 390x844, 768x1024, 1024x768 and 1280x720 with the button under the chips), the chips share the button's row, they drop on phones as the Curso Inicial and bdd-pipeline chips do (the page lists the stack), and on desktops 820px tall or less the strip of thumbnails is narrower, the wordmark 80px and the bullets tighter. Nothing drops on tablets or desktops (R24).
- D5 (2026-12-18, orchestrator): section 02 shows the ingredients table cropped from the panel's full-page ingredients capture (`pyzza-ingredientes-lista.webp`, 1118x1214, with a 560px copy), since the whole page shrunk to the column was unreadable (olive backdrop, tiny rows); its column is 420px instead of R48's 250px.
- D6 (2026-12-18, orchestrator): the header capture is the panel's Margarita costing capture (its `app` capture) in a window headed by its caption "Costeo", as the panel draws it; from 960px to 1199px its column narrows to 440px and starts level with the title, as on the Cinema CEFI page, so "Pyzza!" fits.
- D7 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and JavaScript, used by the app's templates, to the panel's Python, Flask and MySQL; the image host the app uploads photos to is not named.

## Artifacts

- Gherkin: `features/pyzza-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S26), new, 32 scenarios; the panel's detail link, its only link, and its chips row live there. `features/project-page.feature` (S22, S24, S25): the eight project pages, 2.642 and "This site" 512. `features/delivery.feature` (S19, S20): the vegan pizza venture links only its project page, and its detail link and stack chips print.
- QA: `qa/online-cv.md` new Flow 42; Flows 6 and 9 name the Pyzza! detail link; Flow 10 its one link; Flow 35 the counts.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 1, Pyzza! page 2, Pyzza! page 3, Pyzza! page 5, Pyzza! page 27, Pyzza! page 28; QA Flow 42
- S2: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 4, Pyzza! page 28; QA Flow 42
- S3: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 26, Pyzza! page 27; QA Flow 42
- S4: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 6; QA Flow 42
- S5: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 7, Pyzza! page 8; QA Flow 42
- S6: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 9, Pyzza! page 12; QA Flow 42
- S7: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 10, Pyzza! page 11; QA Flow 42
- S8: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 13; QA Flow 42
- S9: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 14, Pyzza! page 15; QA Flow 42
- S10: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 16; QA Flow 42
- S11: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 17, Pyzza! page 18; QA Flow 42
- S12: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 19, Pyzza! page 20; QA Flow 42
- S13: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 16, Pyzza! page 21, Pyzza! page 22; QA Flow 42
- S14: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 16, Pyzza! page 23; QA Flow 42
- S15: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 16, Pyzza! page 24; QA Flow 42
- S16: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 25; QA Flow 42
- S17: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 12, Pyzza! page 26; QA Flow 42
- S18: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 29; QA Flow 42
- S19: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 30, Pyzza! page 31, Pyzza! page 32; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 42
- S20: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 30; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 10
- S21: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 30; QA Flows 6 and 42
- S22: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 42
- S23: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 30; QA Flow 42
- S24: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17; QA Flow 35
- S25: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41; QA Flow 35
- S26: `acceptance/generated/pyzza-page.acceptance.test.ts` — Pyzza! page 31; QA Flow 42

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `pyzza/index.html`, `assets/site/pyzza-ingredientes-lista.webp`, `assets/site/pyzza-ingredientes-lista-560.webp`
**Rules**: S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26; the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-pyzza.diff` shows: the header capture is the panel's `app` (the Margarita costing, frame `window`, captioned "Costeo"), and section 02 the ingredients table cropped from the panel's ingredients shot, registered in `IMAGES` of `src/core/rules.mjs`.
- The panel gains `page` to `pyzza/`; it had no outside link, so R5's count stays 8.
- "Este sitio" counts 512 and the first figure 2.642.
- The core gate runs the ui suite: the shell `pyzza/index.html` and the cropped images come with the data, in the same commit. Only the two new images are added; `npm run images` must not re-encode the others (restore them if it does).

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the Pyzza! subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the negative lookaheads of `index.ts`); the new steps cover the header window (its header, its width caps, beside or under the title and starting no higher than it), the cropped ingredients window and its width, the panel's button above the strip, and the chips on its row or dropped.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `pyzza/`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 7, 9, 10, 11, 17, 35, 36, 37, 38, 39, 40, 41 and 42.
- The palette, the header window, the wide ingredients window and the cards as in the sample (`tmp/muestra-pyzza.diff`); the panel's button in its light blue, the chips on its row, dropped on phones, and the short-desktop tightening.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures (its `app` capture included), a declared crop of one of them, photos or seal; every panel with a page links to it; a page that links no repository links nothing outside the site but the mail.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/pyzza-page.feature`, `features/project-page.feature`, `features/delivery.feature`.

## qa
New or changed flows: Flow 42 (new), Flows 6 and 9 (the Pyzza! detail link), Flow 10 (its one link), Flow 35 (the counts 512 and 2.642, the eight pages).

### QA result (2026-12-18)
- `npm run qa`: 42 flows, all OK. Flow 42 walks the Pyzza! page: its palette (#141719, the soft red #dc3545 and Python blue #3776ab glows, the light blue #8bbce8), the panel's light blue detail button as its only link, after the bullets and above the strip at every size, its chips on the button's row from 1280px and off the picture on phones (still read), the panel still on one screen, and the way back; every text in both languages; the Margarita costing capture in its window headed "Costeo" / "Costing", beside the title from 960px, starting level with it, at most 440px wide below 1200px and 600px from 1200px; the ingredients table cropped from the panel's capture in its window headed "Ingredientes" / "Ingredients", between 250 and 420px wide beside the steps; no monospace in the steps; the cards in one or two columns; no repository, image host or author named; the layout from 360x640 to 1920x1080; 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6, 9 and 10 measure, print and link the Pyzza! detail button; Flow 11 ships `pyzza/`; Flow 21 finds the panel's one link, its detail page; Flow 35 counts 512 and 2.642.
- Found and fixed on the way: the 1200px rule that widens the header capture's column to 600px came before the 960px rule that narrows it to 440px, so Cinema CEFI's projection screen never went past 440px; it now comes after and serves both pages. The acceptance CSS oracle counted every class inside `:is()`; it now weighs as its most specific argument, as the browser does.
- By eye at 960x900, 1280x720 and 1440x900: "Pyzza!" and "Cinema" never run under their captures; the ingredients rows read, the onion at 80 % included.
