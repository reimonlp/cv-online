# Package: menu-page

Menú, the open-source PWA where a household shares its recipes in real time (repository `github.com/neurohogar/meal-planner`, live at `menu.reimon.dev`), joins the portfolio as a new project panel after Tareas Hogar, and gets the tenth project page, at `/menu/`, built from the same template as the other nine. The printable CV gains a Menú entry, so the panel's facts and technologies stay in it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-menu.diff` (with its shell `menu/index.html` and the three captures `assets/site/menu-recetas.webp`, `menu-receta.webp` and `menu-escritorio.webp`, converted from the app's README screenshots); screenshots in `tmp/muestra-menu/`: `page-1440.png`, `page-full.png`, `page-cards.png`, `page-390.png`, `panel2-1440.png`, `panel2-390.png`, `panel2-1024.png` and `cv-p2-2.png`. The panel is laid out as Tareas Hogar's: lead, five "Head: detail" bullets (phones keep the heads), tags, a terracotta detail button and a strip of two phone captures, with the built-with badge. The page is dark in the app's own warm palette, its header shows the desktop capture in a window frame, and its seven sections are the problem, how it works, real-time editing as four cards, the app's two screens, a timeline of what works and what comes next, the scenarios by area and the stack.

## Log

- L1 (2026-12-18): the original request, verbatim: «agrega meal planner a mis proyectos»
- L2 (2026-12-18): answers, verbatim: «Panel + página de detalle», «Público, linkear», «Sí, te paso la URL» then «menu.reimon.dev», «Mencionar como en desarrollo (Recommended)»
- L3 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»
- L4 (2026-12-18): the CV rule (§3) asks every panel fact and technology to be in the printable CV; answer, verbatim: «Agregar Menú al CV (Recommended)»
- L5 (2026-12-18): after the scenarios were shown, with the note that the bdd-pipeline page and the CV entry do not list Menú, verbatim: «quiero q actualices bdd-pipeline tmb»

## Specs

- **S1** (§4 R57): «It gets a portfolio panel, after Tareas Hogar, and the tenth project page, at `reimon.dev/menu/`»
- **S2** (§4 R57): «what is built is sold as working, and the month's calendar and the shopping list, specified but not built, are named only as in progress»
- **S3** (§4 R57): «**Menú panel**, `#menu` (R18), laid out as the Tareas Hogar panel (R41) in its own palette: a warm gradient from #161311 to #4a2a1a with the app's terracotta accent #f58e5b»
- **S4** (§4 R57): «the built-with badge with 92 (R40)»
- **S5** (§4 R57): «five bullets, each "Head: detail" with the head in bold»
- **S6** (§4 R57): «eight tags»
- **S7** (§4 R57): «the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `menu/` in the same tab, drawn as a button filled with the terracotta #f58e5b with dark text #1c120c that reaches 4.5 to 1 (R11)»
- **S8** (§4 R57): «a strip of two captures in the site's Android phone (R45), enlargeable (R17)»
- **S9** (§4 R57): «The panel links neither the repository nor the live app: its project page does.»
- **S10** (§4 R57): «**Menú panel screen sizes**, as Tareas Hogar's (R41): phones (360x640, 390x844) show only the bullet heads»
- **S11** (§4 R57): «It is dark in the app's own palette: the #161311 ground with a terracotta #f58e5b glow, and the terracotta accent #f58e5b.»
- **S12** (§4 R57): «**Menú title and description**: "Menú — reimon.dev"»
- **S13** (§4 R57): «**Menú back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#menu`»
- **S14** (§4 R57): «**Menú page header**: the panel's label (R31) with "Software" in the chapter colour (R4); the title `h1` "Menú", with no logo»
- **S15** (§4 R57): «three buttons»
- **S16** (§4 R57): «the desktop capture»
- **S17** (§4 R57): «**Menú figures**, four, laid out as R48's»
- **S18** (§4 R57): «**Menú sections**, seven, each with a number and name line and a heading»
- **S19** (§4 R57): «**Menú problem**»
- **S20** (§4 R57): «**Menú how it works**: four numbered steps, each with its lead in bold»
- **S21** (§4 R57): «**Menú real time**»
- **S22** (§4 R57): «**Menú screens**»
- **S23** (§4 R57): «**Menú progress**: five rows»
- **S24** (§4 R57): «**Menú scenarios by area**»
- **S25** (§4 R57): «**Menú stack**»
- **S26** (§4 R57): «**Menú contact**»
- **S27** (§4 R57): «**Menú links**: seven anchors»
- **S28** (§4 R57): «**Menú print**»
- **S29** (§4 R57): «**Menú in the CV**: `cv.html` gains a full-width entry in "Otros proyectos técnicos", after Mate, Tinta y Disparate»
- **S30** (§4 R57): «`cv.pdf` is regenerated with `npm run build:cv`, stays two A4 pages and `npm run check:cv` passes (R42)»
- **S31** (§1 R4): «The page is one scroll of eighteen full-screen panels»
- **S32** (§1 R5): «and the Menú repository, github.com/neurohogar/meal-planner, are public too, and only their project pages link them»
- **S33** (§1 R18): «`#menu` (Menú)»
- **S34** (§1 R17): «Menú: its recipe list and an open recipe (R57)»
- **S35** (§1 R24): «the Menú detail link and its two captures (R57)»
- **S36** (§2 R40): «the panels of Tareas Hogar, Menú, Mate, Tinta y Disparate and Germinator»
- **S37** (§4 R57): «the bdd-pipeline page counts Menú among the projects it drives: a "Dónde se usa" row with its badge's 92, linked to `../#menu`, and the first figure over six projects (R48)»
- **S38** (§2 R48): «"2.812" / "2,812" with "escenarios Gherkin verificados en 6 proyectos" / "verified Gherkin scenarios across 6 projects"»
- **S39** (§2 R36): «it today drives the development of Tareas Hogar, Menú, Germinator, Mate, Tinta y Disparate and this site (R57)»

## Decisions

- D1 (2026-12-18, user): «Panel + página de detalle»: Menú gets a project panel in the portfolio and a detail page at `/menu/`, like Tareas Hogar.
- D2 (2026-12-18, user): «Público, linkear»: the repository `github.com/neurohogar/meal-planner` is public; the project page links it, as Tareas Hogar's page links its own (R50), and the panel does not.
- D3 (2026-12-18, user): «menu.reimon.dev»: the app is live at `https://menu.reimon.dev/`; the project page links it ("Abrir Menú ↗" / "Open Menú ↗") in a new tab without the opener. The panel's one link is its detail button, as the other panels with a page (R41, R50).
- D4 (2026-12-18, user): «Mencionar como en desarrollo (Recommended)»: only what is implemented is sold as working (sign-in, groups, invitations, recipes, search, suggestions, simultaneous editing); the month's calendar and the shopping list are named as in progress, in the panel's last bullet, the page's timeline and the CV entry.
- D5 (2026-12-18, user): «Agregar Menú al CV (Recommended)»: `cv.html` gains a full-width Menú entry in "Otros proyectos técnicos", after Mate, Tinta y Disparate, and `cv.pdf` is regenerated. To keep two A4 pages with no fact dropped, the reiBOT entry's title loses "gestión de" and "(UNLP)" (its text keeps both), the fan controller entry is reworded with every fact kept, and page 2 tightens its spacing: section headings 2.4mm above and 1.4mm below, grid gaps 1.6mm, cards 1.6mm vertical padding and card text line height 1.25.
- D6 (2026-12-18, orchestrator): the figures come from the repository on 2026-12-18. The badge's 92 scenarios are the `Scenario` lines of the implemented features in `features/` (the 45 of the calendar's six features, specified but not built, are left out): sign-in, groups and invitations 32 (entrar 4, grupo 6, invitacion 10, sacar 7, salir 5), adding, editing and deleting recipes 28 (receta-nueva 13, editar-receta 8, borrar-receta 2, nombre-unico 5), list, search and suggestions 18 (lista-de-recetas 5, sugerencias 6, recetas-del-grupo 7), and two people editing the same recipe 14 (formulario-abierto). The 145 database tests are the `plan()` counts of the four pgTAP files (22 + 45 + 22 + 56). The 6 simultaneous-editing cases are the six rows of the open-form table of the app's spec. The timeline's dates are those of the design commit (16 Dec), the groups feature (17 Dec) and the recipes feature (18 Dec).
- D7 (2026-12-18, orchestrator): the captures are the app's own README screenshots (`docs/screenshots/recetas.png`, `receta.png`, `escritorio.png`, converted to WebP; the desktop one cropped to its top 2240x1000). The group screen's capture is left out: it shows a local test invitation link. They show sample recipes and the sample group "Casa", no personal data.
- D8 (2026-12-18, orchestrator): the panel is laid out as Tareas Hogar's (R41): five bullets "Head: detail", phones (narrower than 720px) keep only the heads, the short phone (360x640) also drops the bullets from the third on and the tags; tablets and desktops drop nothing. The detail button is filled with the app's terracotta #f58e5b with dark text #1c120c. Its ground is a warm gradient from #161311 to #4a2a1a.
- D9 (2026-12-18, orchestrator): the page is dark in the app's own palette: the #161311 ground with a terracotta #f58e5b glow, and the terracotta accent #f58e5b. Its header capture is the desktop capture in the site's window frame (R43) captioned "menu.reimon.dev"; the phone captures are in the site's Android phone (R45). Every capture is enlargeable on the portfolio (R17) and still on the page, as every project page's (R48).
- D10 (2026-12-18, orchestrator): the facts of the page and the panel come from the app's spec, design notes and README. The design notes' private details (the people of the author's group, the service key and the import script) are left out. The earlier planner is told only as "archivos de texto y un script de Python".
- D11 (2026-12-18, user): «quiero q actualices bdd-pipeline tmb»: the bdd-pipeline page gains the row "Menú", 92, "PWA de recetas compartidas en tiempo real" / "a PWA for recipes shared in real time", to `../#menu`, between Mate, Tinta y Disparate (93) and bdd-pipeline (48); its first figure becomes 2.812 over 6 projects (1100 + 889 + 590 + 93 + 92 + 48); the CV's bdd-pipeline entry reads "Gobierna Tareas Hogar, Menú, Germinator, Mate, Tinta y Disparate y este sitio." and `cv.pdf` stays two A4 pages.

## Artifacts

- Gherkin: `features/menu-panel.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S29, S30, S31, S32, S33, S34, S35, S36), new, 16 scenarios; `features/menu-page.feature` (S1, S2, S4, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26, S27, S28, S32), new, 30 scenarios. Shared features follow the eighteenth panel and the tenth page: `features/navigation.feature` (S31, S33) eighteen panels, `#menu`, the order; `features/design.feature` (S3, S8, S34) dark, two screenshot buttons, 32 in all; `features/panel-format.feature` (S3) the label, its chapter, no place or note line; `features/android-phone.feature` (S8) 13 phones, two in Menú; `features/bdd-logo.feature` (S4, S36) four badges, Menú's 92; `features/delivery.feature` (S7, S9, S10) no outside link in the panel, its detail link, bullets, chips and captures print; `features/screen-sizes.feature` (S10, S35) the phone drops, still read by screen readers; `features/project-page.feature` (S1, S37, S38) the ten project pages, 2.812 over 6 projects, "This site" 590 and the Menú usage row with its bar and anchor (R48 follows: 1100 + 889 + 590 + 93 + 92 + 48); `features/mate-panel.feature` (S39) the CV's bdd-pipeline entry names Menú.
- QA: `qa/online-cv.md` new Flow 45; Flows 1, 4, 6, 9, 13, 17, 29 and 33 name the Menú panel, its detail link, captures and badge; Flow 35 the counts 590 and 2.812, the Menú usage row and 11 anchors; Flow 19 the CV's bdd-pipeline entry names Menú.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 1; `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 1, Menú page 2, Menú page 3, Menú page 5, Menú page 27, Menú page 29; `acceptance/generated/project-page.acceptance.test.ts` — Project page 1, Project page 2; QA Flows 1, 11 and 45
- S2: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 3; `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 20; QA Flow 45
- S3: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 1, Menú panel 2, Menú panel 9, Menú panel 14; `acceptance/generated/design.acceptance.test.ts` — Design 6; `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1, Panel format 4, Panel format 10; QA Flow 45
- S4: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 5; `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 22; `acceptance/generated/bdd-logo.acceptance.test.ts` — bdd-pipeline logo 3, bdd-pipeline logo 23, bdd-pipeline logo 24, bdd-pipeline logo 26; QA Flows 29 and 45
- S5: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 3; QA Flow 45
- S6: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 4; QA Flow 45
- S7: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 6, Menú panel 7; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flows 6, 9 and 45
- S8: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 8; `acceptance/generated/android-phone.acceptance.test.ts` — Android phone 1; `acceptance/generated/design.acceptance.test.ts` — Design 8; QA Flows 13, 33 and 45
- S9: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 6; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; QA Flow 45
- S10: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 10, Menú panel 11, Menú panel 13; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1, Screen sizes 6; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flows 17 and 45
- S11: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 4; QA Flow 45
- S12: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 6; QA Flow 45
- S13: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 7, Menú page 8; QA Flow 45
- S14: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 9; QA Flow 45
- S15: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 11; QA Flow 45
- S16: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 10, Menú page 28; QA Flow 45
- S17: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 12, Menú page 22; QA Flow 45
- S18: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 13, Menú page 14; QA Flow 45
- S19: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 15; QA Flow 45
- S20: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 16; QA Flow 45
- S21: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 15, Menú page 17, Menú page 18; QA Flow 45
- S22: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 19, Menú page 28; QA Flow 45
- S23: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 20; QA Flow 45
- S24: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 15, Menú page 21, Menú page 22, Menú page 23; QA Flow 45
- S25: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 15, Menú page 24; QA Flow 45
- S26: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 25; QA Flow 45
- S27: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 11, Menú page 26; QA Flow 45
- S28: `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 30; QA Flow 45
- S29: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 15; QA Flows 19 and 45
- S30: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 16; QA Flows 19 and 45
- S31: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 1; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 1, Navigation 12; QA Flows 1, 9 and 45
- S32: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 6; `acceptance/generated/menu-page.acceptance.test.ts` — Menú page 11, Menú page 26; QA Flows 10 and 45
- S33: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 1; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 7; QA Flows 4 and 45
- S34: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 8; `acceptance/generated/design.acceptance.test.ts` — Design 8; QA Flows 13 and 45
- S35: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 12; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1; QA Flows 17 and 45
- S36: `acceptance/generated/menu-panel.acceptance.test.ts` — Menú panel 5; `acceptance/generated/bdd-logo.acceptance.test.ts` — bdd-pipeline logo 3, bdd-pipeline logo 5, bdd-pipeline logo 6, bdd-pipeline logo 7, bdd-pipeline logo 25, bdd-pipeline logo 27, bdd-pipeline logo 28; QA Flow 29
- S37: `acceptance/generated/project-page.acceptance.test.ts` — Project page 40, Project page 41, Project page 44; QA Flow 35
- S38: `acceptance/generated/project-page.acceptance.test.ts` — Project page 17, Project page 18; QA Flow 35
- S39: `acceptance/generated/mate-panel.acceptance.test.ts` — Mate panel 9; QA Flow 19

## core
**Allowed edits**: `src/core/`, `tests/core/`, `src/ui/`, `tests/ui/`, `menu/index.html`, `assets/site/`, `cv.html`, `cv.pdf`, `docs/spec.md`
**Rules**: every S; the data.
- Apply the approved sample (`tmp/muestra-menu.diff`, `git apply --binary`): the `menu` panel after `neurohogar` in `src/core/panels.mjs` (92, five bullets, eight chips, `page: {href: 'menu/'}`, two captures); `menuPage()` in `src/core/pages.mjs` with `MENU_REPOSITORY` and `MENU_APP`, added to `PAGES`; the `menu` entry of `RENDERERS` in `src/ui/render.mjs`; the palette in `src/ui/project.css` and `src/ui/styles.css`; the shell `menu/index.html`; the three WebP captures in `assets/site/`; the `cv.html` entry and the page-2 tightening, then `npm run build:cv` and `npm run check:cv`.
- "Este sitio" counts 590, and the usage rows gain `portfolioUse('menu', …)` with the note of R48, so the first figure reads 2.812 over 6 projects; the CV's bdd-pipeline entry reads "Gobierna Tareas Hogar, Menú, Germinator, Mate, Tinta y Disparate y este sitio." and `cv.pdf` stays two A4 pages.
- The core gate runs the ui suite: the shell `menu/index.html` comes with the data, in the same commit.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The shared steps gain the Menú subject (`SUBJECTS`, `PROJECT_PAGES` in `world.ts`, the name map of `index.ts`, the Software chapter, the pieces map for its bullet details, bullets from the third on and chips) and the CV entry `Menú` in `CV_ENTRIES`, and the `../#menu` usage row and anchor of the bdd-pipeline page; the new steps cover the panel's eight chips, the terracotta button and its contrast, the gradient, the two captures in phones with their labels, the page's three header buttons, the window capture captioned `menu.reimon.dev`, the four real-time cards, the progress rows, the four area rows over 32, the seven anchors with their tabs, and the absence of the endpoint and private details.

## ui
**Allowed edits**: `src/ui/`, `scripts/`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`, `menu/`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate: 1, 4, 6, 7, 9, 10, 11, 13, 17, 29, 33, 35, 37 and 45.
- The palette, the panel's terracotta button, the window capture, the cards and the bars as in the sample (`tmp/muestra-menu.diff`); the phone drops as Tareas Hogar's.

## cleaner
Files to clean: `src/core/pages.mjs`, `src/core/panels.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `acceptance/steps/project.ts`.

## architect
Boundaries to check, and the invariants worth a property test: every built-with badge's count is its panel's data and the bdd-pipeline usage rows add up to the first figure; a page links outside the site only addresses its own repository or live app, which the portfolio never links (R5).

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/panels.mjs`; `features/menu-panel.feature`, `features/menu-page.feature`, `features/project-page.feature`, `features/navigation.feature`, `features/bdd-logo.feature`, `features/mate-panel.feature`.

## qa
New or changed flows: Flow 45 (new), Flows 1, 4, 6, 9, 13, 17, 29 and 33 (the Menú panel, its detail link, captures and badge), Flow 35 (the counts 590 and 2.812, the Menú usage row, 11 anchors), Flow 19 (the CV's bdd-pipeline entry).

### QA result (2026-12-18)
- `npm run qa`: 45 flows, all OK. Flow 45 walks the Menú panel after Tareas Hogar (label, five bold-headed bullets, chips, the 92 badge, the terracotta detail button as its only link, two 1:2 captures in phones) and its page (the warm #161311 ground, the terracotta #f58e5b accent and glow, the desktop capture in its window, the cards in one, two or three columns, nine printed sections with three phones).
- Flows 1, 9, 10, 11, 13, 17, 25, 29 and 33 count Menú: eighteen panels, four badges, its detail link and `menu/` build, 32 screenshots, its short-phone drops, 13 phones (its screens 1:2); Flow 35 counts 590 and 2.812 over six usage rows and links `../#menu`; Flow 19 reads Menú in the CV's bdd-pipeline entry.
- `npm test` (265 core and ui, 2333 acceptance), `npm run fit` (menu/ at every size) and `npm run check:cv` (2 A4 pages) OK.
- By eye at 1440x900 and 390x844: the panel's phones show each capture whole; the page's window capture sits beside the title on wide screens and under the buttons on phones.
