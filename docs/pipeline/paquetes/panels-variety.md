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
