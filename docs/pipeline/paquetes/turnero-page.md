# Package: turnero-page

The Turnero del CED gets the fourth project page, at `/turnero/`, built from the same template as the other three. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-turnero/` (built site), its diff `tmp/muestra-turnero.diff` and shell `tmp/muestra-turnero.shell.html`; screenshots `tmp/tu-1.png` to `tmp/tu-7.png`. The waiting-room monitor shows in a flat 16:9 television; the desk and settings captures in the site's window frame (R43); the kiosk photo with no frame.

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamos la pagina del turnero del ced»
- L2 (2026-12-17): design gate change, verbatim: «para la pantalla q muestra el numero q se esta llamando quiero q la decoracion sea un televisor plano de 16:9 y q en la decoracion del totem no le pongas ventanas de decoracion»
- L3 (2026-12-17): design gate approval, verbatim: «aprobado, implementalo»
- L4 (2026-12-17): design gate change, verbatim: «las pantallas de los puestos si pueden tener decoracion de ventana»

## Specs

- **S1** (§4 R51): «The Turnero del CED project page is the fourth one, at `reimon.dev/turnero/`»
- **S2** (§4 R51): «It is dark in the palette of the Turnero panel: a near-black #0b080d ground with a plum #3a1838 glow, the orchid accent #d986cf»
- **S3** (§4 R51): «Its repository is private: the page neither links nor names it.»
- **S4** (§4 R51): «**Title and description**: "Turnero del CED — reimon.dev"»
- **S5** (§4 R51): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#turnero`»
- **S6** (§4 R51): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Turnero del CED" / "CED queue system", with no logo»
- **S7** (§4 R51): «the panel's monitor capture in a flat 16:9 television»
- **S8** (§4 R51): «**Turnero figures**, four, laid out as R48's»
- **S9** (§4 R51): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R51): «**Turnero problem**»
- **S11** (§4 R51): «**Turnero steps**: four numbered steps, each with its lead in bold»
- **S12** (§4 R51): «the panel's photo of the kiosk, with no frame»
- **S13** (§4 R51): «**Turnero screens**: the panel's desk and settings captures, each in the site's window frame (R43)»
- **S14** (§4 R51): «**Ticket steps**»
- **S15** (§4 R51): «**Turnero stack**»
- **S16** (§4 R51): «**Turnero contact**»
- **S17** (§4 R51): «**Turnero links**: five anchors, all in the same tab»
- **S18** (§4 R51): «**Turnero print**»
- **S19** (§4 R51): «**Turnero panel**: under its three captures, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `turnero/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar and Turnero del CED panels to their detail pages (R48, R49, R50, R51) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of the Turnero del CED `/turnero/` (R51)»
- **S22** (§4 R48): «"2.521" / "2,521" with "escenarios Gherkin verificados en 5 proyectos"»
- **S23** (§4 R48): «"Este sitio" / "This site", 391»

## Decisions

- D1 (2026-12-17, user): before the system there was «Fila física y desorden»: one line at the counter, people cutting in, nobody knowing who was next.
- D2 (2026-12-17, user): «Sin cifras de uso»: the figures are facts of the project (apps, desks, queues, the monitor's refresh), never tickets per day.
- D3 (2026-12-17, user): «No lo sé / no decirlo»: the page does not say whether the system is still in use.
- D4 (2026-12-17, user): «Privado, no linkear»: the repository is private; the page neither links nor names it.
- D5 (2026-12-17, user): L2 and L4: the monitor in a flat 16:9 television; the desk and settings screens in the window frame; the kiosk photo with no frame.
- D6 (2026-12-17, orchestrator): the facts come from the system's code (kiosk, desk, monitor, settings, the stored procedure that numbers each queue, the Java bridge to the thermal printer) and the panel's captures; the page names no machine, address or count of PCs (no-infra rule).
- D7 (2026-12-17, orchestrator): the panel's detail button is filled with the panel's orchid #d986cf, as the other panels' buttons take their panel's accent.

## Artifacts

- Gherkin: `features/turnero-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21), new, 28 scenarios; the panel's detail link lives there, as the Turnero panel has no feature of its own. `features/project-page.feature` (S21, S22, S23): the four project pages, 2.521 and "This site" 391. `features/delivery.feature` (S19): the Turnero del CED detail link prints.
- QA: `qa/online-cv.md` new Flow 38; Flows 6 and 9 name the Turnero detail link; Flow 35 the counts and the four pages.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 1, Turnero page 2, Turnero page 3, Turnero page 5, Turnero page 24, Turnero page 25; QA Flow 38
- S2: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 4, Turnero page 25; QA Flow 38
- S3: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 23, Turnero page 24; QA Flow 38
- S4: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 6; QA Flow 38
- S5: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 7, Turnero page 8; QA Flow 38
- S6: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 9, Turnero page 11; QA Flow 38
- S7: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 10; QA Flow 38
- S8: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 12; QA Flow 38
- S9: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 13, Turnero page 14; QA Flow 38
- S10: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 15; QA Flow 38
- S11: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 16; QA Flow 38
- S12: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 17; QA Flow 38
- S13: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 18, Turnero page 19; QA Flow 38
- S14: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 15, Turnero page 20; QA Flow 38
- S15: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 15, Turnero page 21; QA Flow 38
- S16: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 22; QA Flow 38
- S17: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 11, Turnero page 23; QA Flow 38
- S18: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 26; QA Flow 38
- S19: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 27, Turnero page 28; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 38
- S20: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 27; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 10
- S21: `acceptance/generated/turnero-page.acceptance.test.ts` — Turnero page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 38
- S22: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17; QA Flow 35
- S23: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `turnero/index.html`
**Rules**: S1–S23, the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-turnero.diff` shows; its captures reuse the panel's `shots` and its kiosk photo the panel's `photos`, each with its frame (`tv`, `window`, `photo`).
- The panel gains `page` to `turnero/`; it had no outside link, so R5's count stays 8.
- "Este sitio" counts 391 and the first figure 2.521.
- The core gate runs the ui suite: the shell `turnero/index.html` comes with the data, and the template's frames (`still()` in `src/ui/project.mjs`) and the panel's `pageLink` in `work()` come in the same commit, as the sample.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the Turnero subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the negative lookaheads of `index.ts`); the new steps cover the television, the unframed photo, the windowed screens, the ticket steps and the page with no outside anchor.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `turnero/`
**Rules**: S1–S23; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 9, 10, 11, 35, 36, 37 and 38.
- The palette, the television, the windows and the photo as in the sample (`tmp/muestra-turnero.diff`); the two screens in a row from 720px.
- The panel's detail button is filled with its orchid, as the other panels' with their accent.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/render.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures or photos; every panel with a page links to it; a page with a private repository links nothing outside the site but the mail.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/turnero-page.feature`, `features/project-page.feature`, `features/delivery.feature`.

## qa
New or changed flows: Flow 38 (new), Flows 6 and 9 (the Turnero detail link), Flow 35 (the counts 391 and 2.521, the four pages).

### QA result (2026-12-18)
- `npm run qa`: 38 flows, all OK. Flow 38 walks the Turnero page: its palette (#0b080d, the #3a1838 glow, the orchid #d986cf), the panel's orchid button under its captures at every size and the way back, every text in both languages, the monitor in a 16:9 television, the desk and settings in windows titled by their captions, the kiosk photo with no frame, the five anchors all in this tab and no repository named, the layout from 360x640 to 1920x1080, 44px targets, contrast, keyboard, the accessibility tree and print.
- Flows 6 and 9 reach and print the Turnero detail link; Flow 11 ships `turnero/`; Flow 35 counts 391 and 2.521.
- By eye at 1440x900 and 390x844: the television beside the title on the desktop and under the buttons on the phone; the panel's orchid button under its three captures.
