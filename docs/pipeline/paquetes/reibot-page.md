# Package: reibot-page

reiBOT gets the fifth project page, at `/reibot/`, built from the same template as the other four. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-reibot/` (built site), its diff `tmp/muestra-reibot.diff` and shell `tmp/muestra-reibot.shell.html`; screenshots `tmp/rb-1440.png`, `tmp/rb-1440-b.png` to `tmp/rb-1440-d.png`, `tmp/rb-390.png`, `tmp/rb-panel.png` and `tmp/rb-p360.png`. The header shows the panel's sample chat in the site's Android phone, as WhatsApp; the commands section shows the bot's avatar in a round frame. In the panel, the detail button makes room by narrowing the tablet phone and, on short phones, by hiding the feature list visually and letting the phone run past the bottom edge with the chat's newest messages in view.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de reibot»
- L2 (2026-12-18): design gate change, verbatim: «el celular de la ultima captura se ve raro, preferia cuando no mostrabas la parte inferior»
- L3 (2026-12-18): design gate approval, verbatim: «si»

## Specs

- **S1** (§4 R52): «The reiBOT project page is the fifth one, at `reimon.dev/reibot/`»
- **S2** (§4 R52): «It is dark in the palette of the reiBOT panel: a near-black #0c0203 ground with a deep red #5a0d08 glow and the red accent #ff5a45»
- **S3** (§4 R52): «Its repository is private: the page neither links nor names it (R6).»
- **S4** (§4 R52): «**Title and description**: "reiBOT — reimon.dev"»
- **S5** (§4 R52): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#reibot`»
- **S6** (§4 R52): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "reiBOT" (a name, not translated), with the "i" in the accent, with no logo»
- **S7** (§4 R52): «the panel's sample chat in the site's Android phone, as WhatsApp (R46, R45), with its header and input bar, beside the title from 960px wide and under the buttons below»
- **S8** (§4 R52): «**reiBOT figures**, four, laid out as R48's»
- **S9** (§4 R52): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R52): «**reiBOT problem**»
- **S11** (§4 R52): «**reiBOT commands**: four numbered steps, each with its lead in bold and its commands in monospace»
- **S12** (§4 R52): «the panel's avatar of the bot in a round frame, with no phone or window»
- **S13** (§4 R52): «**reiBOT moderation**»
- **S14** (§4 R52): «**reiBOT API**»
- **S15** (§4 R52): «**reiBOT stack**»
- **S16** (§4 R52): «**reiBOT contact**»
- **S17** (§4 R52): «**reiBOT links**: five anchors, all in the same tab»
- **S18** (§4 R52): «**reiBOT print**»
- **S19** (§4 R52): «**reiBOT panel**: under its lead, feature list and chips, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `reibot/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED and reiBOT panels to their detail pages (R48, R49, R50, R51, R52) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of reiBOT `/reibot/` (R52)»
- **S22** (§4 R24): «reiBOT's feature list and chips (hidden visually, still read by assistive technology, R46)»
- **S23** (§4 R46): «The phone is 262px wide on desktops and 196px on tablets.»
- **S24** (§4 R46): «the phone runs past the bottom edge with its input bar out of view, its conversation scrolled to the newest message, as WhatsApp keeps it»
- **S25** (§4 R48): «"2.550" / "2,550" with "escenarios Gherkin verificados en 5 proyectos"»
- **S26** (§4 R48): «"Este sitio" / "This site", 420»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the bot's code in its private repository, read with `gh`; nothing of it is copied into the site, and its `.env`, contact lists and preferences are not read.
- D2 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the bot (22 frequent answers, a 6-character code per group, one group per class section, 4 blacklist commands), never members, groups or messages counted.
- D3 (2026-12-18, user): «Privado, no linkear»: the repository is private; the page neither links nor names it (R6 already forbids github.com/reimonlp/reibot).
- D4 (2026-12-18, user): L2: on short phones the panel's phone runs past the bottom edge, its input bar out of view, as on the other phone sizes.
- D5 (2026-12-18, orchestrator): the page leaves out the bot's minor commands (weather, media, raffle, grades) and names no group, number or person.
- D6 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's red #ff5a45, as the other panels' buttons take their panel's accent. To fit it, the tablet phone goes from 210px to 196px and, on short phones, the feature list hides visually and stays for assistive technology, like the chips (R24, R25).

## Artifacts

- Gherkin: `features/reibot-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21), new, 28 scenarios; the panel's detail link lives there, as the reiBOT panel feature is about the phone. `features/reibot-panel.feature` (S23, S24): the tablet phone 196px wide, and the new reiBOT panel 6 for the short phone. `features/screen-sizes.feature` (S22): the short phone hides reiBOT's feature list, still read by screen readers. `features/project-page.feature` (S21, S25, S26): the five project pages, 2.550 and "This site" 420. `features/delivery.feature` (S19, S20, S22): the reiBOT detail link and feature list print.
- QA: `qa/online-cv.md` new Flow 39; Flows 6 and 9 name the reiBOT detail link; Flow 7 the feature list; Flow 34 the 196px tablet phone and the short phone; Flow 35 the counts and the five pages.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 1, reiBOT page 2, reiBOT page 3, reiBOT page 5, reiBOT page 24, reiBOT page 25; QA Flow 39
- S2: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 4, reiBOT page 25; QA Flow 39
- S3: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 23, reiBOT page 24; QA Flow 39
- S4: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 6; QA Flow 39
- S5: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 7, reiBOT page 8; QA Flow 39
- S6: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 9, reiBOT page 11; QA Flow 39
- S7: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 10; QA Flow 39
- S8: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 12; QA Flow 39
- S9: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 13, reiBOT page 14; QA Flow 39
- S10: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 15; QA Flow 39
- S11: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 16; QA Flow 39
- S12: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 17; QA Flow 39
- S13: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 15, reiBOT page 18, reiBOT page 19; QA Flow 39
- S14: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 15, reiBOT page 20; QA Flow 39
- S15: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 15, reiBOT page 21; QA Flow 39
- S16: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 22; QA Flow 39
- S17: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 11, reiBOT page 23; QA Flow 39
- S18: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 26; QA Flow 39
- S19: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 27, reiBOT page 28; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 39
- S20: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 27; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 10
- S21: `acceptance/generated/reibot-page.acceptance.test.ts` — reiBOT page 1; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flow 39
- S22: `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1, Screen sizes 6; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 7
- S23: `acceptance/generated/reibot-panel.acceptance.test.ts` — reiBOT panel 2; QA Flow 34
- S24: `acceptance/generated/reibot-panel.acceptance.test.ts` — reiBOT panel 3, reiBOT panel 6; QA Flow 34
- S25: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17; QA Flow 35
- S26: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41; QA Flow 35

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `reibot/index.html`
**Rules**: S1–S26, the data.
- The page is data in `src/core/pages.mjs`, as `tmp/muestra-reibot.diff` shows; its header phone renders the panel's sample chat (frame `chat`) and its avatar reuses the panel's shot (frame `avatar`).
- The panel gains `page` to `reibot/`; it had no outside link, so R5's count stays 8.
- "Este sitio" counts 420 and the first figure 2.550.
- The core gate runs the ui suite: the shell `reibot/index.html` comes with the data, and the template's frames (`still()` in `src/ui/project.mjs`, the `whatsapp()` builder extracted in `src/ui/render.mjs`) come in the same commit, as the sample.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps of `project.ts` gain the reiBOT subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the negative lookaheads of `index.ts`); the new steps cover the header phone with the chat, the round avatar, the monospace commands, the cards, the API items, the panel's short-phone phone and its feature list.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `reibot/`
**Rules**: S1–S26; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 6, 7, 9, 10, 11, 34, 35, 36, 37, 38 and 39.
- The palette, the phone, the avatar and the cards as in the sample (`tmp/muestra-reibot.diff`); the panel's button in its red; the tablet phone 196px; on short phones the feature list hidden visually (not `display: none`, R25) and the phone past the bottom edge.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.mjs`, `src/ui/render.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every project page's images are its panel's captures or photos; every panel with a page links to it; a page with a private repository links nothing outside the site but the mail.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/reibot-page.feature`, `features/reibot-panel.feature`, `features/project-page.feature`, `features/delivery.feature`, `features/screen-sizes.feature`.

## qa
New or changed flows: Flow 39 (new), Flows 6 and 9 (the reiBOT detail link), Flow 7 (the feature list), Flow 34 (the tablet phone and the short phone), Flow 35 (the counts 420 and 2.550, the five pages).

### QA result (2026-12-18)
- `npm run qa`: 39 flows, all OK. Flow 39 walks the reiBOT page: its palette (#0c0203, the #5a0d08 glow, the red #ff5a45), the panel's red button under its copy at every size with the panel still on one screen, and the way back; every text in both languages; the title's red "i"; the panel's chat in the header phone, in Spanish, with its header and input bar; the round avatar beside or under the steps; the commands in monospace; the four cards in one or two columns; the four API items; the five anchors, all in this tab, with no repository or endpoint named; the layout from 360x640 to 1920x1080; 44px targets, contrast, keyboard, the accessibility tree and print (the chat in its phone without the app's header and input bar).
- Flow 34 measures the 196px tablet phone and, at 360x640, the input bar past the bottom edge with the newest message in view; Flow 17 hides the feature list at 360x640; Flows 9 and 10 print and link the reiBOT detail button; Flow 11 ships `reibot/`; Flow 35 counts 420 and 2.550.
- By eye at 1440x900, 390x844 and 360x640: the phone beside the title on the desktop and under the buttons on the phone; the panel's red button under its copy.
