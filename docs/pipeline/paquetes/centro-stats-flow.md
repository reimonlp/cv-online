# centro-stats-flow

The Centro de Estudiantes panel (R29, `#leadership`) and its project page header (R56) show their two figures, "61,92 %" with "de los votos en 2023" and "+3.500" with "vistas en clases abiertas", as two lines of text, each number in the violet accent before its words, with no card: no border, background or divider. The approved sample is commit 14c9b08 (`poster-stats` and `cs-stats` as `ul > li > b` plus text). The two still travel as one shared element (`cs-stats`, R59).

## Specs

- **S1** (R29, Poster): «The two figures are two lines of text and no card: no border, background or divider; each line puts its number in the violet accent #c59bff, larger than the words that follow it, and "61,92 %" / "61.92%" never splits across two lines.» (D1, D2)
- **S2** (R56, Centro de Estudiantes page header): «the two lines beside the copy from 960px wide and under it below.» (D1, D2)
- **S3** (R56, Centro de Estudiantes figures): «The header's two lines of text hold the 61,92 % and the +3.500, the two of the panel, as R29 says.» (D1)
- **S4** (R59, Shared elements): «Centro de Estudiantes' team photo, title, label and two figures (the two lines of text of R29, which travel as one element),» (D2)
- D3: no rule added; R7 unchanged.

## Decisions

- D1 (2026-12-20, usuario): «solo q odio esa estructura de 4 cajas con cifras» and «si» to redoing every page without figure boxes (L1); asked about the Centro de Estudiantes card, which the published panel shares, the user chose «Sí, panel y página» (L2): the card goes from the panel and the page, the two figures stay as text.
- D2 (2026-12-20, usuario): «apruebo centro» (L3): the sample (14c9b08) is the design: two lines, each number in the accent (#c59bff) before its words, larger than the words; beside the copy from 960px and under it below, as the card was; "61,92 %" never splits across lines.
- D3 (2026-12-20, orchestrator): no print rule or print scenario for this change (the user has no interest in printing the site; centro-page-flow D5). The panel keeps whatever R7 already says about printing; nothing new is added.

## Artifacts

- Gherkin: `features/centro-estudiantes-page.feature` (S1, S2, S3): "card of figures" becomes "figure lines" (no card) in 13 (the two figures and the panel's same, now `@s3`) and 33 (beside the copy from 960px and under it below, now `@s2`); new 39 (no figure in a box: no border, background or divider; each number in the violet accent #c59bff before its words and larger than them; the number on one line, at 360x640, 959x900, 960x900 and 1440x900); `features/leadership-lessons.feature` (S1): new 16 (the same for the panel, at 360x640, 390x844, 768x1024 and 1440x900); `features/view-transition.feature` (S4): the Centro de Estudiantes element "card of figures" becomes "figure lines" in 2 and 3 (now `@s4`). Numbers and words do not change. No print scenario (D3). The scenarios this package touches carry its `@s` tags.
- QA: `qa/online-cv.md` Flow 22 step 3 (two lines of text, number in the accent and larger, no card, "61,92 %" on one line), Flow 43 step 3 (the two figure lines on the band, same rules, beside the copy from 960px and under it below; no card of figures in the header), Flow 47 step 3b (the figure lines travel).

### Traceability (@s ↔ test)

- S1: leadership-lessons «Leadership lessons 16»; centro-estudiantes-page «Centro de Estudiantes page 39»
- S2: centro-estudiantes-page «Centro de Estudiantes page 33», «Centro de Estudiantes page 39»
- S3: centro-estudiantes-page «Centro de Estudiantes page 13»
- S4: view-transition «View transition 2», «View transition 3»

## core
**Allowed edits**: `tests/ui/render.test.mjs` (only the Centro de Estudiantes figures test, around line 723)
**Rules**: S1, S3.
- The figures' data in `src/core/panels.mjs` (`stats`) and the page data do not change. The approved sample (14c9b08) is already on master: `ul.poster-stats` / `ul.cs-stats > li > b` plus the words. `tests/ui/render.test.mjs` still reads `.poster-stats > div` with `dt`/`dd`; bring it to the sample's `li > b` plus text, nothing else.

## acceptance
**Allowed edits**: `acceptance/steps/project.ts`, `acceptance/steps/index.ts`, `acceptance/steps/flow.ts`, `acceptance/steps/pieces.ts`, `docs/pipeline/pendientes.txt`
**Rules**: S1, S2, S3, S4.
- Renamed forms (the code exists under "card of figures", `acceptance/steps/project.ts` ~2481-2501): `the figure lines of the Centro de Estudiantes project page hold 2 figures`; `figure <position> of the figure lines of the Centro de Estudiantes project page reads "<number>" with "<line>"`; `figure <position> of the figure lines of the Centro de Estudiantes project page holds the same number and line as figure <position> of the Centro de Estudiantes panel in <language>`; `the figure lines of the Centro de Estudiantes project page sit <place> the copy`. `acceptance/steps/flow.ts` `SHARED`: the key `'card of figures'` becomes `'figure lines'` (`.poster-stats` / `.cs-stats`).
- The sample is `ul > li > b` + text: every reader of `.poster-stats > div` / `.cs-stats > div` with `dt`/`dd` follows it (`project.ts` `csFigures`, `csPanelFigures`, the accent nodes at ~114 for Centro de Estudiantes page 4, the margin-note check at ~2512; `index.ts` ~1200-1212 for Leadership lessons 13 and 8). The number is the `b`, the words are the rest of the `li`.
- New step forms (each for the panel, `the Centro de Estudiantes panel`, and the page, `the Centro de Estudiantes project page`):
  - `no figure of the figure lines of the Centro de Estudiantes panel sits in a box: no border, background or divider` (the list and every item: no border, no background colour or image, no divider between items)
  - `figure <position> of the figure lines of the Centro de Estudiantes panel puts "<number>" in the violet accent #c59bff before "<words>", larger than its words` (the number first, its colour #c59bff, its font size larger than the words')
  - `"<number>" in the figure lines of the Centro de Estudiantes panel stands on one line` (the number's box is one line tall at the scenario's size)

## ui
**Allowed edits**: `src/ui/render.mjs`, `src/ui/project.mjs`, `src/ui/styles.css`, `src/ui/project.css`, `e2e/online-cv.mjs` (Flows 22, 43, 46 and 47 read the old card)
- The approved sample (14c9b08) is already on master; change ui only if a scenario of this package fails, and keep the sample's look.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): Flow 22, Flow 43, Flow 47 (step 3b), Flow 46 (step 3). No print (D3).

## cleaner
Files to clean (the ones this feature changes): `tests/ui/render.test.mjs`, `acceptance/steps/project.ts`, `acceptance/steps/index.ts`, `acceptance/steps/flow.ts`, and the `src/ui/` files of the sample if ui touches them.

## architect
Boundaries to check, and the invariants worth a property test: The figures' numbers and words come from `src/core` data only (panel `stats`, page data); ui adds no text. The panel and the page show the same two figures (S3), and the one shared name `cs-stats` stays on both lists (S4).

## hardener
Core files and features to mutate: No core file changes. Features: `features/centro-estudiantes-page.feature` (13, 33, 39), `features/leadership-lessons.feature` (13, 16), `features/view-transition.feature` (2, 3).

## qa
New or changed flows, and what only QA covers: Flow 22 step 3, Flow 43 step 3, Flow 47 step 3b. Only QA sees that the two lines read as text and not as a card at a glance, and the figure lines travelling between panel and page.

## Log

- L1 (2026-12-20): verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras», then «si» to redoing every page without the boxes.
- L2 (2026-12-20): asked whether to take the Centro de Estudiantes card out of the published panel and the page: «Sí, panel y página».
- L3 (2026-12-20): after the sample was shown: «apruebo centro».
