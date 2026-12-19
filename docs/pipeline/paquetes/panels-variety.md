# Package: panels-variety

The portfolio's project panels carry less content and stop sharing one layout: each panel keeps one capture, the one that best describes the project and draws the eye, as its protagonist, and every other capture, the Pyzza! receipt and the Student Union's classes move to the project pages. The buttons to the project pages get short labels that differ from panel to panel.

The implementation is already on the integration branch (`a65b67e`, `47e4bfd`), built from the approved design gate sample `tmp/panels-redesign-sample/` with the answers L2 and the change L3; this package brings `docs/spec.md`, `features/`, the acceptance steps, the unit tests and QA in line with it. Today 62 unit tests, 536 acceptance examples in 28 features and 2 hardening tests still describe the old panels. Tracking: `odd/tasks/panels-variety.md`.

What changed, panel by panel (see `src/core/panels.mjs`, `src/ui/render.mjs`, `src/ui/styles.css`, `src/core/pages.mjs`):
- Every project panel lost its bullets and most of its tags and stacks; leads are one or two sentences.
- Tareas Hogar: one phone capture (`th-pending`) beside the copy and a callout; Menú: the same layout flipped, one phone capture (`menu-receta`), the badge at the bottom left from 960px. The phone fills the panel's height, tilted, with a glow.
- Germinator: a blueprint, three spec rows and one phone capture (`clima-mobile`). Turnero: full-bleed photo with the copy card at the bottom left. reiBOT and Pyzza!: the figure on the left at 960px or more. Cinema: the projected screen on top, a marquee bar under it. Centro de Estudiantes: a poster, the group photo on top, two figures (61,92 %, +3.500) under it. Mate, Tinta y Disparate: only the desktop capture. Friends: only its photo. FAU: four work order rows.
- Pyzza!: only the costing window, which takes most of the panel and crops to the pizza on phones; the Margarita receipt moves to the /pyzza/ page's rules section; the polaroids leave the site.
- The captures that left the panels live on the project pages: Germinator, Tareas Hogar, Turnero, Menú (recipes and the desktop window), Cinema (vote and stats as a new "05 · Las pantallas" section), Pyzza! (recipes and preparations as a new "05 · Las pantallas" section); the Student Union's courses are defined on its page.
- Page buttons: «Ver los gates →», «Ver más detalles →», «Explorar la app →», «Ver arquitectura →», «Ver las pantallas →», «Ver comandos →», «Seguir leyendo →», «Ver cómo funcionó →», «Ver la historia →», «Continuar leyendo →» (and their English pairs).

## Log

- L1 (2026-12-18): the original request, verbatim: «quiero reducir la cantidad de contenido por panel y romper la estructura de q sean todos iguales. las capturas de pantalla van a quedar en detalles salvo por una q sepa describir el proyecto y llame la atencion. cambiemos el texto de los botones para ver mas detalles, no necesitan decir todos lo mismo»
- L2 (2026-12-18): answers to the design gate questions (1 Pyzza! receipt, 2 Menú capture, 3 button labels), verbatim: «1 q quede para los detalles 2 mobile 3 q no sea un texto muy largo, algo como "Continuar leyendo" o "Ver más detalles"»
- L3 (2026-12-18): verbatim: «la imagen de cada panel tiene q tener protagonismo, no puede ser una captura q ocupe media ventana y el resto quede vacio. necesito despertar el interes de quien este mirando para q haga clic en mas detalles»
- L4 (2026-12-18): on the polaroids and the route, verbatim: «pipeline y no las agregues»; after the protagonist captures were shown, verbatim: «aprobado, arrancá el pipeline»

## Specs

- **S1** (§3): «Each project panel carries at most one capture, the one that best describes the project, and every other capture lives on the project pages (R58).»
- **S2** (§4 R1): «and text a capture's window header reproduces from the real app or site (R43)»
- **S3** (§4 R5): «The portfolio page therefore has 6 links that lead outside the site.»
- **S4** (§4 R5): «are public too, and only the Centro de Estudiantes project page links them (R56), not the portfolio (R29).»
- **S5** (§4 R7): «The Pyzza! panel prints its lead and its costing capture whole, uncropped and without the tilt, in its window with its header (R27, R43); the Margarita receipt is on the Pyzza! project page, which prints it (R55).»
- **S6** (§4 R7): «The Student Union panel prints its photo, lead and two figures.»
- **S7** (§4 R17): «Every screenshot of an app that a panel shows (six, one per panel:»
- **S8** (§4 R17): «and neither are the captures that left the panels for the project pages (R58), which are still images there.»
- **S9** (§4 R23): «The Germinator panel shows one phone capture, the live climate, still at every size, with no carousel»
- **S10** (§4 R23): «The other five captures of its app (plants, energy, advisor, climate history and harvests) are on the project page (R49), where they are still images.»
- **S11** (§4 R24): «| Phones (360x640 and 390x844) | The hero's email button; the Given/When/Then ghost; the bdd-pipeline stack chips and the line saying what each role does (the narration says it while the role works); the FAU tiles (the photo goes on top, R32); the Mate, Tinta y Disparate publish flow (R35) |»
- **S12** (§4 R24): «| Short phone (360x640), in addition | The caption under the Germinator capture (R41); reiBOT's chips (hidden visually, still read by assistive technology, R46); the fan controller's board render |»
- **S13** (§4 R24): «On tablets (768x1024, narrower than 960px) nothing drops: the Pyzza! window shows cropped as on phones, only larger (R27), and the Student Union photo gets shorter to make room (R29).»
- **S14** (§4 R25): «The Pyzza! costing capture is announced once, and so is its window header, the caption "Costeo · Margarita" / "Costing · Margarita" (R43)»
- **S15** (§4 R25): «The caption of the Tareas Hogar and Menú captures (at every size) and of the Germinator capture (on the short phone) is neither shown nor read»
- **S16** (§4 R27): «It shows one capture of the app, the costing, in a browser window that takes most of the panel (R58)»
- **S17** (§4 R27): «the panel has no bullets, no chips, no receipt, no thumbnails and no polaroids.»
- **S18** (§4 R27): «Pizzas veganas con quesos vegetales propios en La Plata. Para fijar precios reales creé Pyzza!, mi app de costeo con mermas, sub-recetas y gas de horno.»
- **S19** (§4 R27): «whose caption is "Costeo · Margarita" / "Costing · Margarita", with nothing over it.»
- **S20** (§4 R27): «Below 960px the window goes on top, full width and not rotated, and shows the capture cropped to a square from its top left corner»
- **S21** (§4 R27): «"Continuar leyendo →" / "Continue reading →", to `pyzza/` in the same tab»
- **S22** (§4 R27): «**Receipt, on the project page**»
- **S23** (§4 R29): «is an editorial poster, and the open classes the author taught, recorded and published on YouTube, live on its project page (R56).»
- **S24** (§4 R29): «Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé las herramientas del equipo.»
- **S25** (§4 R29): «"61,92 %" with "de los votos en 2023"»
- **S26** (§4 R29): «The panel has no chips, no course headings, no class frames and no playlist links.»
- **S27** (§4 R29): «"Ver la historia →" / "Read the story →"»
- **S28** (§4 R29): «**Courses**: two, defined here and shown by the project page (R56), not by the panel»
- **S29** (§4 R29): «**Frames**: nine, shown by the project page as still images that are not enlarged (R56)»
- **S30** (§4 R29): «the panel drops nothing at any size (R24).»
- **S31** (§4 R31): «The exact text of every lead is fixed by R34; each lead is short enough that its panel still fits one screen at every R14 size in both languages, and the project pages carry the facts a lead leaves out.»
- **S32** (§4 R32): «A cargo de la infraestructura de la fotocopiadora de Arquitectura (CEFAU): renovación de equipos, mantenimiento preventivo y red lista para atención al público.»
- **S33** (§4 R32): «four rows: "Migración de los discos a SATA" / "Drives migrated to SATA"»
- **S34** (§4 R32): «**No chips**: the panel has no chips (R58)»
- **S35** (§4 R32): «"Librería" / "Bookshop"»
- **S36** (§4 R34): «Each project lead is one or two sentences that say what the project is and its scale or outcome»
- **S37** (§4 R34): «Each lead is shorter than the one it replaces, so the capture of its panel can take the room (R58)»
- **S38** (§4 R34): «| bdd-pipeline | "Una CLI en TypeScript donde los agentes de IA no dicen «listo»»
- **S39** (§4 R34): «| Menú | "PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real»
- **S40** (§4 R35): «Sitio en producción del taller de lectura y escritura de La Plata y Berisso.»
- **S41** (§4 R35): «The panel has no bullets and no chips (R58)»
- **S42** (§4 R35): «"Visitar disparate.com.ar ↗" / "Visit disparate.com.ar ↗"»
- **S43** (§4 R35): «the desktop capture of the live site, alone, in a browser window with the header `disparate.com.ar` (R43). Its phone version, which overlapped the window, left the site (R58).»
- **S44** (§4 R37): «**No bullets, no chips**»
- **S45** (§4 R37): «a seal "Ingreso 2022" / "2022 intake" over the corner of the window»
- **S46** (§4 R38): «the five areas of work as chips»
- **S47** (§4 R38): «the two smaller prints of a 2015 show night ("Sonido en vivo" and "Noche de show") that overlapped its foot left the site (R58).»
- **S48** (§4 R40): «(Menú's, whose phone stands at the right, at the bottom left from 960px, R57)»
- **S49** (§4 R41): «The Germinator and Tareas Hogar panels carry one capture each and little text (R58)»
- **S50** (§4 R41): «three spec rows, each a key and a value in monospace»
- **S51** (§4 R41): «"Ver arquitectura →" / "See architecture →"»
- **S52** (§4 R41): «a callout, "Sin rachas, sin alertas rojas: cada tarea muestra su primer paso y acepta su versión mínima."»
- **S53** (§4 R41): «"Ver más detalles →" / "See more details →"»
- **S54** (§4 R43): «"Costeo · Margarita" / "Costing · Margarita" on Pyzza!'s»
- **S55** (§4 R43): «Print shows a frame with its header as on screen for Curso Inicial, Mate and Pyzza! (R7).»
- **S56** (§4 R44): «reading "Ver los gates →" / "See the gates →"»
- **S57** (§4 R45): «**Where**: the Tareas Hogar capture (R41), the Menú capture (R57), the Germinator capture (R23) and reiBOT's conversation (R46)»
- **S58** (§4 R46): «and no feature list (R58). The phone is 274px wide on desktops and 196px on tablets.»
- **S59** (§4 R46): «"Ver comandos →" / "See commands →"»
- **S60** (§4 R49): «five captures in the Android phone, four of them only on this page and not on the panel (R58)»
- **S61** (§4 R49): «"Cosechas" / "Harvests"»
- **S62** (§4 R50): «three captures in the Android phone, the pending list of the panel and two that live only on this page (R58)»
- **S63** (§4 R51): «the monitor capture, which lives on this page and not on the panel (R58)»
- **S64** (§4 R51): «**Turnero panel**: a full-bleed photo of the kiosk behind the copy»
- **S65** (§4 R52): «**reiBOT panel**: under its lead and four chips»
- **S66** (§4 R53): «"Ver cómo funcionó →" / "See how it worked →"»
- **S67** (§4 R54): «**Six sections**»
- **S68** (§4 R54): «**Cinema CEFI screens**»
- **S69** (§4 R54): «"Seguir leyendo →" / "Keep reading →"»
- **S70** (§4 R55): «**Pyzza! sections**, six»
- **S71** (§4 R55): «**Pyzza! screens**»
- **S72** (§4 R55): «Under the cards, the Margarita's till receipt of R27, a worked example of these rules»
- **S73** (§4 R55): «the header "Costeo · Margarita" / "Costing · Margarita"»
- **S74** (§4 R56): «These courses and frames live only on this page (R58)»
- **S75** (§4 R56): «The panel has no playlist links, chips or class frames (R29, R58)»
- **S76** (§4 R57): «laid out as the Tareas Hogar panel (R41) with the sides swapped»
- **S77** (§4 R57): «"Explorar la app →" / "Explore the app →"»
- **S78** (§4 R57): «The panel has no bullets, no tags and no second capture»
- **S79** (§4 R57): «two captures in the Android phone, the recipe list, which lives only on this page (R58)»
- **S80** (§4 R58): «**Less content**»
- **S81** (§4 R58): «**One capture per panel, and layouts**»
- **S82** (§4 R58): «**The capture leads the eye**»
- **S83** (§4 R58): «**Page buttons**»
- **S84** (§4 R58): «**Where the rest went**»

## Artifacts

- Gherkin: `features/android-phone.feature` (S7, S43, S57, S81, S82), `features/bdd-logo.feature` (S36, S38, S48), `features/bdd-pipeline-panel.feature` (S3, S56, S83), `features/centro-estudiantes-page.feature` (S4, S8, S27, S28, S29, S30, S74, S75, S83), `features/cinema-page.feature` (S8, S67, S68, S69, S83, S84), `features/curso-inicial-page.feature` (S11, S66, S83), `features/delivery.feature` (S3, S4, S5, S6, S26, S55, S83), `features/design.feature` (S7, S81), `features/fau-panel.feature` (S32, S33, S34, S35, S36, S37, S84), `features/germinator.feature` (S9, S10, S49, S50, S51, S80, S83), `features/germinator-page.feature` (S8, S10, S60, S61, S84), `features/intro-course-panel.feature` (S44, S45), `features/language.feature` (S2), `features/leadership-lessons.feature` (S6, S13, S23, S24, S25, S26, S30, S36, S37, S75, S80), `features/mate-panel.feature` (S36, S37, S40, S41, S42, S43, S80), `features/menu-page.feature` (S8, S79, S84), `features/menu-panel.feature` (S15, S36, S37, S39, S76, S77, S78, S79, S80, S83), `features/panel-format.feature` (S31, S36, S37, S38, S80), `features/panels-variety.feature` (S1, S5, S7, S8, S10, S16, S21, S22, S27, S46, S48, S51, S53, S56, S59, S64, S66, S69, S76, S77, S80, S81, S82, S83, S84), `features/pyzza-page.feature` (S8, S21, S22, S70, S71, S72, S73, S83, S84), `features/pyzza-panel.feature` (S5, S7, S13, S14, S16, S17, S18, S19, S20, S22, S36, S37, S54, S55, S72, S80), `features/reibot-page.feature` (S59, S65, S83), `features/reibot-panel.feature` (S58, S65), `features/restobar-panel.feature` (S46, S47, S84), `features/screen-sizes.feature` (S7, S11, S12, S15), `features/tareas-hogar-page.feature` (S8, S62, S84), `features/tareas-hogar-panel.feature` (S15, S49, S52, S53, S80, S83), `features/turnero-page.feature` (S8, S63, S64, S81, S83, S84), `features/window-frames.feature` (S7, S14, S19, S30, S35, S37, S43, S45, S54, S55, S63, S64, S65, S67)
- `qa/online-cv.md`: Flows 6, 7, 9, 10, 13, 14, 17, 20 to 27, 29 to 34 and 36 to 45 updated; new Flow 46 — Panels variety.

Retired scenarios (their rules left the spec): android-phone 4; intro-course-panel 5; leadership-lessons 2 to 7; menu-panel 4, 10, 11, 13; pyzza-panel 4, 5, 6, 11; pyzza-page 31; tareas-hogar-panel 3, 5. Their indices are not reused.

Acceptance result: every scenario of the 29 features runs against the code. Twelve examples in six features still fail only because the UI does not meet the spec yet (the features stay in `docs/pipeline/pendientes.txt` until the ui role closes them):
- bdd-logo 26 (examples 1, 3, 4) and 27 (Menú at 1440x900): the printed built-with badge of Tareas Hogar, Germinator and Menú is not at the end of its panel, and Menú's badge at 1440x900 is not at the end of a title row that keeps it beside the title.
- menu-panel 9: the gradient is `#14100e` / `#261912` / `#3d2316`; the spec says `#161311` to `#4a2a1a`.
- germinator-page 24: the CSS lays the five app screens in four columns (`.views`); the spec says five from 720px.
- cinema-page 32 and pyzza-page 34: `.views` lays four columns on those pages; the spec says two from 720px, laid out as the Turnero screens (`body.cinema .views` and `body.pyzza .views` like `body.turnero`).
- pyzza-panel 8 (844x390): the landscape phone rule `@media (min-width: 720px) and (max-height: 600px) { .art { grid-template-columns: 1fr 1fr } }` puts the Pyzza! window beside the copy; the spec says the window goes on top below 960px.

New rules of the oracle (`acceptance/oracle.ts`, from the spec): `lengthOf` reads a parenthesised group inside `calc()`; `PHONE_PROPORTIONS` (R45), `sentencesOf` (R34), `PANEL_GLOWS` and `facing` (R58). The panel steps measure the protagonist's share of the panel's height from the declared geometry: a phone is its width times the phone's proportions (19.5:9), an image is its column's width over its proportions held at its `max-height`, against the panel's `min-height`.

### Traceability (@s ↔ test)

- S1: panels-variety «Panels variety 1», «Panels variety 5»
- S2: language «Language 7»
- S3: bdd-pipeline-panel «bdd-pipeline panel 8»; delivery «Delivery 1», «Delivery 8»
- S4: centro-estudiantes-page «Centro de Estudiantes page 21»; delivery «Delivery 1», «Delivery 8»
- S5: delivery «Delivery 11»; panels-variety «Panels variety 15»; pyzza-panel «Pyzza panel 15»
- S6: delivery «Delivery 11»; leadership-lessons «Leadership lessons 8», «Leadership lessons 13»
- S7: android-phone «Android phone 7», «Android phone 8»; design «Design 8»; panels-variety «Panels variety 5»; pyzza-panel «Pyzza panel 9»; screen-sizes «Screen sizes 2»; window-frames «Window frames 1»
- S8: centro-estudiantes-page «Centro de Estudiantes page 23»; cinema-page «Cinema CEFI page 19», «Cinema CEFI page 31»; germinator-page «Germinator page 22», «Germinator page 23»; menu-page «Menú page 10», «Menú page 19»; panels-variety «Panels variety 14»; pyzza-page «Pyzza! page 19», «Pyzza! page 33»; tareas-hogar-page «Tareas Hogar page 17», «Tareas Hogar page 18»; turnero-page «Turnero page 18»
- S9: germinator «Germinator 1», «Germinator 2», «Germinator 3», «Germinator 4»
- S10: germinator «Germinator 1»; germinator-page «Germinator page 22», «Germinator page 23»; panels-variety «Panels variety 14»
- S11: curso-inicial-page «Curso Inicial page 17»; screen-sizes «Screen sizes 1»
- S12: screen-sizes «Screen sizes 1», «Screen sizes 6», «Screen sizes 10», «Screen sizes 11»
- S13: leadership-lessons «Leadership lessons 14»; pyzza-panel «Pyzza panel 8»
- S14: pyzza-panel «Pyzza panel 10»; window-frames «Window frames 10»
- S15: menu-panel «Menú panel 8»; screen-sizes «Screen sizes 6», «Screen sizes 10»; tareas-hogar-panel «Tareas Hogar panel 2»
- S16: panels-variety «Panels variety 9»; pyzza-panel «Pyzza panel 3», «Pyzza panel 7»
- S17: pyzza-panel «Pyzza panel 3»
- S18: pyzza-panel «Pyzza panel 2»
- S19: pyzza-panel «Pyzza panel 7»; window-frames «Window frames 8»
- S20: pyzza-panel «Pyzza panel 8», «Pyzza panel 9»
- S21: panels-variety «Panels variety 12»; pyzza-page «Pyzza! page 30»
- S22: panels-variety «Panels variety 15»; pyzza-page «Pyzza! page 35», «Pyzza! page 36»; pyzza-panel «Pyzza panel 13»
- S23: leadership-lessons «Leadership lessons 9», «Leadership lessons 12», «Leadership lessons 14»
- S24: leadership-lessons «Leadership lessons 1»
- S25: leadership-lessons «Leadership lessons 13»
- S26: delivery «Delivery 8»; leadership-lessons «Leadership lessons 12»
- S27: centro-estudiantes-page «Centro de Estudiantes page 30»; panels-variety «Panels variety 12»
- S28: centro-estudiantes-page «Centro de Estudiantes page 21»
- S29: centro-estudiantes-page «Centro de Estudiantes page 22», «Centro de Estudiantes page 23»
- S30: centro-estudiantes-page «Centro de Estudiantes page 31»; leadership-lessons «Leadership lessons 8», «Leadership lessons 15»; window-frames «Window frames 1»
- S31: panel-format «Panel format 11», «Panel format 15»
- S32: fau-panel «FAU panel 1»
- S33: fau-panel «FAU panel 2», «FAU panel 3»
- S34: fau-panel «FAU panel 4», «FAU panel 8», «FAU panel 9», «FAU panel 10»
- S35: fau-panel «FAU panel 4»; window-frames «Window frames 1»
- S36: bdd-logo «bdd-pipeline logo 10»; fau-panel «FAU panel 1»; leadership-lessons «Leadership lessons 1»; mate-panel «Mate panel 1»; menu-panel «Menú panel 2»; panel-format «Panel format 11», «Panel format 12», «Panel format 15»; pyzza-panel «Pyzza panel 2»
- S37: fau-panel «FAU panel 1»; leadership-lessons «Leadership lessons 1»; mate-panel «Mate panel 1»; menu-panel «Menú panel 2»; panel-format «Panel format 11», «Panel format 12»; pyzza-panel «Pyzza panel 2»; window-frames «Window frames 1»
- S38: bdd-logo «bdd-pipeline logo 10»; panel-format «Panel format 11»
- S39: menu-panel «Menú panel 2»
- S40: mate-panel «Mate panel 1»
- S41: mate-panel «Mate panel 2», «Mate panel 3», «Mate panel 6», «Mate panel 7»
- S42: mate-panel «Mate panel 4»
- S43: android-phone «Android phone 1», «Android phone 2»; mate-panel «Mate panel 5»; window-frames «Window frames 7», «Window frames 9»
- S44: intro-course-panel «Intro course panel 6», «Intro course panel 7», «Intro course panel 9»
- S45: intro-course-panel «Intro course panel 6»; window-frames «Window frames 8»
- S46: panels-variety «Panels variety 2»; restobar-panel «Restobar panel 1»
- S47: restobar-panel «Restobar panel 2»
- S48: bdd-logo «bdd-pipeline logo 2»; panels-variety «Panels variety 6»
- S49: germinator «Germinator 5», «Germinator 6»; tareas-hogar-panel «Tareas Hogar panel 1», «Tareas Hogar panel 2», «Tareas Hogar panel 4»
- S50: germinator «Germinator 5»
- S51: germinator «Germinator 9»; panels-variety «Panels variety 12»
- S52: tareas-hogar-panel «Tareas Hogar panel 1»
- S53: panels-variety «Panels variety 12»; tareas-hogar-panel «Tareas Hogar panel 8»
- S54: pyzza-panel «Pyzza panel 7», «Pyzza panel 9»; window-frames «Window frames 10»
- S55: delivery «Delivery 10», «Delivery 11»; pyzza-panel «Pyzza panel 15»; window-frames «Window frames 11»
- S56: bdd-pipeline-panel «bdd-pipeline panel 7»; panels-variety «Panels variety 12»
- S57: android-phone «Android phone 1», «Android phone 2», «Android phone 3», «Android phone 5», «Android phone 6», «Android phone 7», «Android phone 8», «Android phone 9»
- S58: reibot-panel «reiBOT panel 2», «reiBOT panel 7»
- S59: panels-variety «Panels variety 12»; reibot-page «reiBOT page 27»
- S60: germinator-page «Germinator page 23», «Germinator page 24»
- S61: germinator-page «Germinator page 23»
- S62: tareas-hogar-page «Tareas Hogar page 18»
- S63: turnero-page «Turnero page 10»; window-frames «Window frames 1»
- S64: panels-variety «Panels variety 6», «Panels variety 9»; turnero-page «Turnero page 27», «Turnero page 29»; window-frames «Window frames 1»
- S65: reibot-page «reiBOT page 27»; reibot-panel «reiBOT panel 2», «reiBOT panel 7»; window-frames «Window frames 1»
- S66: curso-inicial-page «Curso Inicial page 29»; panels-variety «Panels variety 12»
- S67: cinema-page «Cinema CEFI page 14», «Cinema CEFI page 15», «Cinema CEFI page 16», «Cinema CEFI page 23»; window-frames «Window frames 6»
- S68: cinema-page «Cinema CEFI page 28», «Cinema CEFI page 31», «Cinema CEFI page 32»
- S69: cinema-page «Cinema CEFI page 29»; panels-variety «Panels variety 12»
- S70: pyzza-page «Pyzza! page 14», «Pyzza! page 15», «Pyzza! page 16», «Pyzza! page 24»
- S71: pyzza-page «Pyzza! page 29», «Pyzza! page 33», «Pyzza! page 34»
- S72: pyzza-page «Pyzza! page 29», «Pyzza! page 35», «Pyzza! page 36», «Pyzza! page 37»; pyzza-panel «Pyzza panel 13»
- S73: pyzza-page «Pyzza! page 10»
- S74: centro-estudiantes-page «Centro de Estudiantes page 21», «Centro de Estudiantes page 22», «Centro de Estudiantes page 23»
- S75: centro-estudiantes-page «Centro de Estudiantes page 30»; leadership-lessons «Leadership lessons 12»
- S76: menu-panel «Menú panel 12»; panels-variety «Panels variety 6»
- S77: menu-panel «Menú panel 6»; panels-variety «Panels variety 12»
- S78: menu-panel «Menú panel 3», «Menú panel 8»
- S79: menu-page «Menú page 19»; menu-panel «Menú panel 8»
- S80: germinator «Germinator 6»; leadership-lessons «Leadership lessons 12»; mate-panel «Mate panel 2»; menu-panel «Menú panel 3»; panel-format «Panel format 15»; panels-variety «Panels variety 1», «Panels variety 2», «Panels variety 3», «Panels variety 4»; pyzza-panel «Pyzza panel 3»; tareas-hogar-panel «Tareas Hogar panel 1»
- S81: android-phone «Android phone 1»; design «Design 8»; panels-variety «Panels variety 5», «Panels variety 6», «Panels variety 7»; turnero-page «Turnero page 29»
- S82: android-phone «Android phone 6»; panels-variety «Panels variety 8», «Panels variety 9», «Panels variety 10», «Panels variety 11»
- S83: bdd-pipeline-panel «bdd-pipeline panel 7»; centro-estudiantes-page «Centro de Estudiantes page 30»; cinema-page «Cinema CEFI page 29»; curso-inicial-page «Curso Inicial page 29»; delivery «Delivery 11»; germinator «Germinator 9»; menu-panel «Menú panel 6»; panels-variety «Panels variety 12», «Panels variety 13»; pyzza-page «Pyzza! page 30»; reibot-page «reiBOT page 27»; tareas-hogar-panel «Tareas Hogar panel 8»; turnero-page «Turnero page 27»
- S84: cinema-page «Cinema CEFI page 14», «Cinema CEFI page 19», «Cinema CEFI page 31»; fau-panel «FAU panel 2»; germinator-page «Germinator page 22», «Germinator page 23»; menu-page «Menú page 10», «Menú page 19»; panels-variety «Panels variety 14», «Panels variety 15»; pyzza-page «Pyzza! page 14», «Pyzza! page 19», «Pyzza! page 33», «Pyzza! page 35»; restobar-panel «Restobar panel 1», «Restobar panel 2»; tareas-hogar-page «Tareas Hogar page 17», «Tareas Hogar page 18»; turnero-page «Turnero page 10», «Turnero page 18»

## core
- **Allowed edits**: `src/core/panels.mjs`, `src/core/pages.mjs`, `src/core/rules.mjs`, `tests/core/panels.test.mjs`, `tests/core/pages.test.mjs`, `tests/core/panel-format.test.mjs`, `tests/core/properties.test.mjs`, `tests/core/rules.test.mjs`, `tests/core/cv.test.mjs`, `tests/ui/render.test.mjs`, `tests/ui/project.test.mjs` (only the tests whose data left the panels, so the gate's unit run passes)

The panels' data already changed in `a65b67e` and `47e4bfd`; core brings its unit tests in line (the 62 failing tests describe bullets, chips, the receipt on the panel, the polaroids, the class frames on the panel and the old button label) and fixes any datum the scenarios contradict. The Margarita receipt, the Student Union courses and frames and the screens of "05 · Las pantallas" (Cinema CEFI, Pyzza!) are data of `src/core/pages.mjs`.

## acceptance
- **Allowed edits**: `acceptance/steps/index.ts`, `acceptance/steps/pieces.ts`, `acceptance/steps/project.ts`, `acceptance/steps/world.ts`, `acceptance/steps/css.ts`

Many old steps still read the panels' bullets, chips, courses, thumbnails and the old capture counts; rewrite them to the current DOM. New pieces for `pieces.ts`: "Pyzza! browser window", "Pyzza! window header", "Centro de Estudiantes photo", "Centro de Estudiantes lead", "Centro de Estudiantes figures", "Centro de Estudiantes detail link", "Curso Inicial seal", "Mate, Tinta y Disparate desktop window", "caption of the Tareas Hogar capture", "caption of the Menú capture", "Restobar Friends photo", "Restobar Friends chips", "Restobar Friends lead", "FAU tiles", "FAU lead", "FAU checklist", "FAU photo". New step forms (placeholders are `Examples` columns):
- `Germinator capture 1 in Tab order is the screenshot "<screenshot>"`
- `I open the <page> in <language>`
- `I open the <page> project page in <language>`
- `cv.html still names "<technology>"`
- `every <panel> capture is shown whole`
- `every screen of section 05 of the Cinema CEFI project page is printed inside its window frame, with its header`
- `every screen of section 05 of the Pyzza! project page is printed inside its window frame, with its header`
- `figure <position> of the Centro de Estudiantes panel reads "<value>" with "<label>"`
- `no page button reads "<old>"`
- `no two neighbouring project panels put the same kind of figure on the same side of the copy`
- `row <position> of the receipt of the Pyzza! project page reads "<label>" and "<amount>"`
- `screen <position> of the Cinema CEFI project page reads "<title>" with "<line>"`
- `screen <position> of the Cinema CEFI project page shows the capture "<capture>" in a window titled "Cinema CEFI"`
- `screen <position> of the Pyzza! project page reads "<title>" with "<line>"`
- `screen <position> of the Pyzza! project page shows the capture "<capture>" in a window titled "<window>"`
- `screen readers get the FAU lead, checklist and four tiles`
- `screen readers get the lead of the Centro de Estudiantes panel and both figures with their lines`
- `screen readers get the receipt of the Pyzza! project page as label and value pairs`
- `section 03 of the Pyzza! project page shows the receipt under its cards`
- `spec row <position> of the Germinator panel reads "<key>" with "<value>" in monospace`
- `the <page> <shows> the <piece>`
- `the <page> project page shows the capture "<capture>" as a still image that is not enlarged`
- `the <panel> panel fits one screen`
- `the <panel> panel has no <content>`
- `the <panel> panel has no chips`
- `the <panel> panel lays out <layout>`
- `the <panel> panel shows at most 1 capture`
- `the <panel> panel's chips read, in order, "<chips>"`
- `the <panel> panel's detail link has at most 20 characters`
- `the <panel> panel's detail link reads "<label>" and leads to <page> in the same tab`
- `the <panel> panel's lead has <sentences> sentences`
- `the Centro de Estudiantes detail link sits under the lead of the Centro de Estudiantes panel`
- `the Centro de Estudiantes panel has 2 figures`
- `the Centro de Estudiantes panel has no <content>`
- `the Centro de Estudiantes photo is <ratio> and at most <share> % of the screen's height`
- `the Centro de Estudiantes photo is decorative and not a button that enlarges it`
- `the FAU checklist has 4 rows`
- `the FAU technical support panel has no chips`
- `the FAU tiles read, in order, "<items>"`
- `the Germinator capture is printed`
- `the Germinator panel has 3 spec rows`
- `the Germinator panel has no <content>`
- `the Germinator panel shows only the phone capture "Clima en vivo: temperatura, humedad, VPD y gráfico"`
- `the Mate, Tinta y Disparate desktop window stands alone, with no phone over it`
- `the Mate, Tinta y Disparate panel has no <content>`
- `the Mate, Tinta y Disparate panel shows one capture of the site, its desktop window, with an empty text alternative`
- `the Mate, Tinta y Disparate publish flow is still read by screen readers`
- `the Mate, Tinta y Disparate publish flow read, in order, "<items>"`
- `the Menú capture is in the Android phone, labelled "<label>: <description>"`
- `the Menú panel has 1 screenshot buttons`
- `the Menú panel has no <content>`
- `the Pyzza! browser window headed "<caption>" is on top of the copy, full width and not rotated`
- `the Pyzza! browser window is at the left of the copy, turned about 8deg around its vertical axis and rotated -1deg`
- `the Pyzza! browser window shows the costing capture cropped to a square from its top left corner`
- `the Pyzza! browser window takes at least 55 % of its panel's width`
- `the Pyzza! costing capture is printed whole, uncropped and without the tilt, in its window with its header`
- `the Pyzza! costing capture shows whole in the browser window headed "<caption>", with nothing over it`
- `the Pyzza! detail link sits under the lead of the Pyzza! panel`
- `the Restobar Friends photo is the panel's only image`
- `the Tareas Hogar capture is in the Android phone, labelled "<label>: <description>"`
- `the Tareas Hogar panel has 1 screenshot buttons`
- `the Tareas Hogar panel has no bullets`
- `the Tareas Hogar panel has no chips`
- `the Tareas Hogar panel's callout reads "<callout>"`
- `the Turnero del CED panel has 0 screenshot buttons`
- `the Turnero del CED panel's chips read, in order, "React, MySQL, Docker, Java"`
- `the Turnero del CED panel's only link is its detail link to turnero/`
- `the Turnero del CED photo covers its whole panel`
- `the Turnero del CED photo is decorative and not a button that enlarges it`
- `the caption of the Menú capture is neither shown nor read`
- `the caption of the Tareas Hogar capture is neither shown nor read`
- `the captions under the Germinator screenshots is shown`
- `the chips of section 06 of the Cinema CEFI project page read, in order, "Python, Flask, Jinja, SQLite, Google OAuth, Trello, Bootstrap"`
- `the chips of section 06 of the Pyzza! project page read, in order, "Python, Flask, Jinja, MySQL, Bootstrap, JavaScript"`
- `the image of section 02 of the Pyzza! project page is cropped from the Pyzza! ingredients capture`
- `the labels of the 10 page buttons all differ`
- `the lead of the Centro de Estudiantes panel is set <relation> than on the 390x844 phone`
- `the page has 4 Android phones`
- `the page has 6 links that lead outside the site`
- `the page has 6 screenshot buttons`
- `the portfolio <portfolio> the capture "<capture>"`
- `the portfolio does not show the capture "<capture>"`
- `the portfolio does not show the capture "<films>"`
- `the portfolio does not show the capture "<table>"`
- `the portfolio does not show the capture "Monitor de la sala con el turno llamado, el puesto y los turnos previos"`
- `the protagonist of the <panel> panel has a soft glow of the panel's colour behind it`
- `the protagonist of the <panel> panel is <protagonist>`
- `the protagonist of the <panel> panel is turned about <angle>deg toward <direction>`
- `the protagonist of the <panel> panel takes at least <share> % of the panel's height`
- `the receipt of the Pyzza! project page has 7 rows`
- `the receipt of the Pyzza! project page is printed`
- `the receipt of the Pyzza! project page is titled "<title>"`
- `the receipt's note of the Pyzza! project page reads "<note>"`
- `the reiBOT panel has no feature list`
- `the reiBOT panel's chips read, in order, "Node.js, Express, MongoDB, Puppeteer"`
- `the reiBOT panel's only link is its detail link to reibot/`
- `the screens of the Cinema CEFI project page are in <columns> columns`
- `the screens of the Pyzza! project page are in <columns> columns`
- `the vegan pizza venture panel has no <content>`
- `the vegan pizza venture panel's lead is printed`

## ui
- **Allowed edits**: `src/ui/render.mjs`, `src/ui/styles.css`, `src/ui/project.mjs`, `src/ui/project.css`, `tests/ui/render.test.mjs`, `tests/ui/project.test.mjs`, `e2e/online-cv.mjs`
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 6, 7, 9, 10, 13, 14, 17, 20 to 27, 29 to 34, 36 to 43, 45 and 46.

Known gaps between the scenarios (which follow the spec) and the current implementation, to fix in the UI: the Menú panel gradient (menu-panel 9: spec #161311 to #4a2a1a); the printed built-with badge at the end of its panel for Tareas Hogar, Germinator and Menú (bdd-logo 26) and the Menú badge at 1440x900 (bdd-logo 27); the five Germinator app screens in one row (germinator-page 24: the CSS lays four).

## cleaner
Files to clean (the ones this feature changes): `src/core/panels.mjs`, `src/core/pages.mjs`, `src/ui/render.mjs`, `src/ui/styles.css`, `src/ui/project.mjs`, `src/ui/project.css`, `acceptance/steps/index.ts`, `acceptance/steps/pieces.ts`, `acceptance/steps/project.ts`

## architect
Boundaries to check, and the invariants worth a property test: content stays in `src/core/` (panels and pages data, both languages side by side) and `src/ui/` only renders it; a panel has at most one capture; every page button label is unique and at most 20 characters; every capture that left a panel is on its project page and not on the portfolio; every technology a panel or page names is in `cv.html`.

## hardener
Core files and features to mutate: `src/core/panels.mjs`, `src/core/pages.mjs`, `src/core/rules.mjs`; the 2 tests in `tests/hardening/` that still describe the old panels. Features: panels-variety, pyzza-panel, pyzza-page, leadership-lessons, germinator, tareas-hogar-panel, menu-panel.

## qa
New or changed flows, and what only QA covers: Flow 46 (new: layouts side by side, protagonist share of the panel's height measured in DevTools, tilt and glow by eye, the ten page buttons, where each capture went, what left the site); Flows 21 to 23, 25 to 27 and 31 to 34 rewritten for the new panels; Flows 6, 7, 9, 10, 13, 14, 17, 20, 24, 29, 30 and 36 to 45 updated for the labels, counts (6 outside links, 6 screenshot buttons, 4 Android phones), print, the new "05 · Las pantallas" sections and the receipt. Only QA covers that the protagonist reads as lit and draws the eye, and that no panel looks half empty.
