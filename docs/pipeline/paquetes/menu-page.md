# Package: menu-page

Menú, the open-source PWA where a household shares its recipes in real time (repository `github.com/neurohogar/meal-planner`, live at `menu.reimon.dev`), joins the portfolio as a new project panel after Tareas Hogar, and gets the tenth project page, at `/menu/`, built from the same template as the other nine. The printable CV gains a Menú entry, so the panel's facts and technologies stay in it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-menu.diff` (with its shell `menu/index.html` and the three captures `assets/site/menu-recetas.webp`, `menu-receta.webp` and `menu-escritorio.webp`, converted from the app's README screenshots); screenshots in `tmp/muestra-menu/`: `page-1440.png`, `page-full.png`, `page-cards.png`, `page-390.png`, `panel2-1440.png`, `panel2-390.png`, `panel2-1024.png` and `cv-p2-2.png`. The panel is laid out as Tareas Hogar's: lead, five "Head: detail" bullets (phones keep the heads), tags, a terracotta detail button and a strip of two phone captures, with the built-with badge. The page is dark in the app's own warm palette, its header shows the desktop capture in a window frame, and its seven sections are the problem, how it works, real-time editing as four cards, the app's two screens, a timeline of what works and what comes next, the scenarios by area and the stack.

## Log

- L1 (2026-12-18): the original request, verbatim: «agrega meal planner a mis proyectos»
- L2 (2026-12-18): answers, verbatim: «Panel + página de detalle», «Público, linkear», «Sí, te paso la URL» then «menu.reimon.dev», «Mencionar como en desarrollo (Recommended)»
- L3 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»
- L4 (2026-12-18): the CV rule (§3) asks every panel fact and technology to be in the printable CV; answer, verbatim: «Agregar Menú al CV (Recommended)»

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

## Artifacts

### Traceability (@s ↔ test)

## core

## acceptance

## ui

## cleaner

## architect

## hardener

## qa
