# Package: panel-refresh

This package refreshes the panels with the user's recent repository work and reworks four visual details the user disliked.

- **Copy:** Germinator and Tareas Hogar gain their BDD scenario counts and their latest features. The bdd-pipeline lead names its time estimate and its reopen. Pyzza! copy stays as it is, because the project is archived.
- **Built-with mark:** on panels whose title carried the inline mini mark, it becomes a badge with its own place, large enough to notice.
- **Window frames:** every capture frame (Mate, Tinta y Disparate desktop and phone, Curso Inicial, Pyzza!) uses one Linux-style header, sized relative to the figure. The macOS dots and the phone mockup go away.
- **bdd-pipeline panel:** the terminal goes away and the panel links its public GitHub repository.
- **FAU panel:** the photo callout «Tendido Ethernet propio» goes away.

Approved visual direction: the isolated sample `tmp/refresh-sample/`. Its parts are:
- `windowBar`, `brand()`, `bddPipeline`, `introCourse`, `disparate`, `bench` and `pizzaVenture` in `src/ui/render.mjs`;
- the `link` of `bdd-pipeline` in `src/core/panels.mjs`;
- the blocks appended at the end of `src/ui/styles.css`, marked `SAMPLE`.

Its screenshots are `tmp/r-mtd.png`, `tmp/r-mtd-m.png`, `tmp/r-curso.png`, `tmp/r-curso-m.png`, `tmp/r-pz.png`, `tmp/r-bdd.png`, `tmp/r-bdd-m.png`, `tmp/r-bdd-s.png` and `tmp/r-th.png`. It passed the design gate with the user's «si». Implementation roles redo the sample with tests; the sample itself is not committed. The copy of D1–D3 is not in the sample.

Measured on the sample (2026-12-10, `npm run fit` against `tmp/refresh-sample/`): every panel fits every R14 size in both languages (16/16 OK). The sample has no copy changes yet, so Germinator and Tareas Hogar must be measured again with the new bullets.

## Log

- L1 (2026-12-10): the original user request, the whole sequence, verbatim:
  1. «ya q estamos quisiera actualizar la informacion de todos los paneles, estuve haciendo cambios por aqui y por alla»
  2. «en los repos, tmb podes fijarte los ultimos archivos modificados en mi carpeta Work»
  3. «eso es todo creo»
  4. «quiero cambiar algunas cositas»
  5. «sobre la foto del fau pusiste un texto del tendido de ethernet, quedo muy grasa eso / no me gusta el loguito de bdd pegado inline al titulo, quiero q tenga su lugar propio segun el diseño y q se note, q no sea un icono chiquito / a pyzza! no le cambie nada si se ajusto algo fue para corregir algun bug de ejecucion pero no pongamos novedades pq ese proyecto esta archivado»
  6. «no me gusta la forma del celular del panel de mate tinta disparate y tampoco las decoraciones del browser, yo no uso mac no me gusta»
  7. «ponele decoraciones pero no de mac, ahh y saca la terminal en bdd y ponele el link a github»
  8. «para las decoraciones de browser o de celular usa siempre el mismo estilo y paleta pero no uses tamaño fijos, tenes q usar medidas relativas para q en celular los controles de la ventana no terminen siendo mas grandes q el texto del screenshot. no hace falta rendondear todos los bordes, fijate cual necesita realmente»
  9. Design gate approval of the sample `tmp/refresh-sample/`: «si».
  10. Approval of the copy of D1–D3: «si».
  11. Answer to the analyst's Q1 (what gives way in bdd-pipeline at 360x640): «1» (the logo beside the title at 44px).
  12. «- el theme light no sirve para nada, la mayoria de los paneles igual se muestran oscuros. vamos a conservar solo el tema oscuro para simplificar y resolver facil / - no menciones endpoints en ninguno de los paneles, esa es informacion sensible / - si vamos a mencionar los escenarios gherkin vamos a ponerlo junto al loguito de bdd, tipo el contador a un lado con algun texto explicativo y el loguito al otro en colores tipo platino»
  13. «me gustaba el celular superpuesto en la captura de disparate»
  14. «pero lo celulares no tienen ventanas como los browsers de escritorio»
  15. «simula un celular tipo android»
  16. «si, usa el mismo estilo para todo el sitio»
  17. «podes mejorar visualmente el panel de reibot?»
  18. «si vamos a simular un celular tiene q tener un tamaño parecido a un celular»
  19. Approval of the reworked sample `tmp/refresh-sample/` (D26–D32): «si».

## Specs

- **S1** (§1 Summary): «with a Spanish/English toggle, and»
- **S2** (§2 Glossary): «**Toggle**: the corner control that switches every visible string between Spanish and English. The site has one theme, dark (R20).»
- **S3** (§3 Content model): «Tinta y Disparate (the site of a writing workshop, live in production: its live link, three benefits, the publish flow and two captures of the site, its desktop window with its phone version overlapping it; the rules are R35, R43 and R45)»
- **S4** (§3 Content model): «Germinator (six phone captures in the site's Android phone, all still, R45); the panels of Tareas Hogar, Mate, Tinta y Disparate and Germinator carry the built-with badge of bdd-pipeline, which has its own place and counts the project's Gherkin scenarios (R40)»
- **S5** (§3 Content model): «reiBOT (its sample chat in the site's Android phone, R46)»
- **S6** (§3 Content model): «bdd-pipeline (its logo large as its insignia, the rules of which are R40, its lead with the link to its public repository (R44), then a typical change»
- **S7** (§4 R1): «Three things are not translated: reiBOT's sample chat, which reproduces the real bot and stays in Spanish in both languages, marked as Spanish with an English label saying so; code-like text (role ids, commands, technology names); and text a capture's window header or phone address pill reproduces from the real app or site (R43, R45): "Curso Inicial 2022 - UNLP Informática" and `disparate.com.ar`.»
- **S8** (§4 R2): «**R2** The selected language is stored locally and restored on the next visit. A theme stored by an earlier visit is ignored (R20).»
- **S9** (§4 R4): «else the colour of its label, else the accent)»
- **S10** (§4 R4): «the bar takes the accent.»
- **S11** (§4 R5): «Only public links are rendered as anchors: github.com/reimonlp/bdd-pipeline (the bdd-pipeline repository, R44), github.com/reimonlp (contact),»
- **S12** (§4 R5): «The page therefore has 10 links that lead outside the site.»
- **S13** (§4 R7): «A window frame prints with its header as on screen, the Curso Inicial and the Mate, Tinta y Disparate windows (R43), and an Android phone prints as on screen (R45).»
- **S14** (§4 R7): «A printed badge stands in the flow at the end of its panel and shows its count and its two lines "escenarios Gherkin" / "verificados con bdd-pipeline" / "Gherkin scenarios" / "verified with bdd-pipeline" in dark ink, with the dark-plate logo, with no box, shadow or blur (R40).»
- **S15** (§4 R7): «The reiBOT panel prints its sample chat in its phone, without the glowing eye, the phone's header and its input bar (R46).»
- **S16** (§4 R7): «The bdd-pipeline panel prints the link to its repository (R44).»
- **S17** (§4 R7): «its big browser window with its header does not print (R27, R43).»
- **S18** (§4 R11): «**R11** Text contrast is at least 4.5 to 1 in both languages.»
- **S19** (§4 R13): «The screen is dark, with a lime accent; headings»
- **S20** (§4 R19): «**R19** Switching language keeps the panel in view and keeps focus on the language toggle.»
- **S21** (§4 R20): «**R20** The site has one theme, dark: no light theme, no theme toggle and no stored theme preference. The hero, the skills, education and contact panels and the project panels (bdd-pipeline to the pizza venture, Turnero del CED included) each keep their own dark palette, so each chapter has one colour. Print is paper, not a theme, and stays light (R7). R11 applies to every text.»
- **S22** (§4 R24): «The hero's email button; the Given/When/Then ghost; the bdd-pipeline stack chips and the line saying what each role does (the narration says it while the role works); the FAU tiles and chips (the photo goes on top, R32); the Mate, Tinta y Disparate publish flow and chips, and the detail after the colon of its three bullets, whose heads stay (R35);»
- **S23** (§4 R24): «the detail after the colon of the six Tareas Hogar bullets, whose heads stay (R41);»
- **S24** (§4 R24): «reiBOT's chips (hidden visually, still read by assistive technology, R46);»
- **S25** (§4 R24): «the bdd-pipeline insignia and its repository link (R44), the built-with badges and the hero's quality seal (R40) never drop (on phones a badge shows its count, "escenarios Gherkin" and its logo, R40),»
- **S26** (§4 R24): «On tablets and desktops Tareas Hogar drops nothing either: its layout gives the six bullets a wider column and the strip of its three captures less height, and the captures stay whole and enlargeable (R17, R41).»
- **S27** (§4 R25): «The bdd-pipeline insignia, the built-with badges (read as text, count and explanation, with the logo decorative, R40) and the hero's quality seal are read at every size with the names of R40.»
- **S28** (§4 R25): «reiBOT's phone header and input bar, the status bar, address pill and gesture bar of every Android phone (R45), the Curso Inicial window header (the capture's text alternative already says what it shows, R37) and the Given/When/Then ghost.»
- **S29** (§5 States): «| Dark theme | The only screen theme (R20). |»
- **S30** (§4 R27): «in a browser window with the window header of R43, whose caption is "Costeo" / "Costing", rotated -1deg and with nothing over it;»
- **S31** (§4 R32): «**Photo**: framed as proof, with no callout and no caption. Its text alternative, which is all a reader gets from it, describes the public PC stations and the Ethernet cabling: "Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé" / "The copy centre's public PC stations, with the Ethernet cabling I installed". The Ethernet cabling stays in the checklist, the text alternative and the CV (R33).»
- **S32** (§4 R34): «the bdd-pipeline lead is the exception: it is longer, because the terminal that left its panel (R44) frees more room than its added sentence takes.»
- **S33** (§4 R35): «**Bullets**, three, each "Head: detail": "Autonomía total: edita todo desde su panel con Decap CMS, y cada cambio queda como commit en el repositorio." / "Full autonomy: she edits everything from her panel with Decap CMS, and every change lands as a commit in the repository."; "Publicación automática: cada commit dispara GitHub Actions y el sitio se actualiza solo, con dominio propio y HTTPS." / "Automatic publishing: every commit triggers GitHub Actions and the site updates itself, on its own domain with HTTPS."; "Acceso seguro: inicio de sesión con GitHub a través de un proxy OAuth propio en Cloudflare Workers." / "Secure access: GitHub sign-in through my own OAuth proxy on Cloudflare Workers." The bullet "Calidad verificable: 93 escenarios BDD lo respaldan." / "Verifiable quality: 93 BDD scenarios back it." goes away: the count of 93 is shown by the badge (R40). The text no longer says the site was built with bdd-pipeline: its panel carries the built-with badge instead (R40). No bullet or step names an endpoint (R47).»
- **S34** (§4 R35): «"Edita en Decap" / "Edits in Decap"»
- **S35** (§4 R35): «**Figure**: the desktop capture of the live site in a browser window with the header `disparate.com.ar` (R43), and over the window's right edge the capture of its phone version in the site's Android phone with the address pill `disparate.com.ar` (R45), overlapping the window as before; they are not tiled side by side and the phone has no window header or controls. Both are decorative (empty text alternative, the bullets and the flow carry the content) and are not enlarged: they show a public site, not an app screenshot of R17.»
- **S36** (§4 R35): «**Screen sizes**: below 960px the figure goes on top and the phone overlaps the window's lower right corner, and phones show it as tablets do.»
- **S37** (§4 R37): «inside a window frame with the header "Curso Inicial 2022 - UNLP Informática" (R43)»
- **S38** (§4 R40 (files)): «and a third made for the site, `assets/site/bdd-logo-platinum.svg`, all self-hosted (R8)»
- **S39** (§4 R40 (files)): «`bdd-logo-platinum.svg` is the platinum plate: a light metallic gradient with a graphite BDD and the emerald light, and is for the badge's dark box.»
- **S40** (§4 R40 (variant)): «**Variant (background rule)**: the variant follows the real background of the place. The screen is dark everywhere (R20), so on screen every logo gets the light plate (`bdd-logo-light.svg`): the insignia, the gates and the hero's seal; the one exception is the badge, whose logo is the platinum plate on the badge's own dark box. In print the background is light (R7), so every logo prints with the dark plate (`bdd-logo.svg`). Contacto carries no logo.»
- **S41** (§4 R40 (insignia)): «the bdd-pipeline panel shows the logo large: above its title, 120px at 768px wide and up and 72px on phones taller than 700px (390x844); on phones at most 700px tall, the short phone (360x640) included, it is 44px and stands beside the title, in the title row, instead of above it, so that the lead with its added sentence (R34) fits; nothing else hides there.»
- **S42** (§4 R40 (badge)): «**Built-with badge**: the panels of Tareas Hogar, Mate, Tinta y Disparate and Germinator, the projects built with the pipeline, carry a badge with its own place, not an icon inline at the end of the title (so on Mate it is no longer inside the emphasised part of the title). It shows the number of Gherkin scenarios of the project's own repository, kept as data on its panel (`scenarios`): Tareas Hogar 889, Germinator 217, Mate, Tinta y Disparate 93. The counts replace the "Calidad verificable" bullets of those panels, which no longer exist (R35, R41).»
- **S43** (§4 R40 (badge)): «**Tablets and desktops** (wider than 600px): a dark box at the panel's bottom right, out of the content flow. On one side, the count large, with beside it two lines of explanation, "escenarios Gherkin" and "verificados con bdd-pipeline" / "Gherkin scenarios" and "verified with bdd-pipeline"; on the other side, past a thin divider, the bdd-pipeline logo in the platinum plate, 46px. Example: Tareas Hogar reads "889 escenarios Gherkin / verificados con bdd-pipeline" and the logo.»
- **S44** (§4 R40 (badge)): «**Phones** (600px wide and below): compact, at the end of the title row, beside the title: the count, "escenarios Gherkin" / "Gherkin scenarios" and the logo, 30px; the second line "verificados con bdd-pipeline" / "verified with bdd-pipeline" is hidden visually and stays for assistive technology (R25).»
- **S45** (§4 R40 (badge)): «**Contrast**: the count and both lines meet R11 on the box's dark ground.»
- **S46** (§4 R40 (badge)): «**Name**: the badge reads as text at every size, "889 escenarios Gherkin, verificados con bdd-pipeline" / "889 Gherkin scenarios, verified with bdd-pipeline" (with the count of its panel); the logo in it is decorative (empty text alternative, hidden from assistive technology). The badge carries the tooltip "Construido con bdd-pipeline" / "Built with bdd-pipeline" at every size, phones included.»
- **S47** (§4 R40 (badge)): «**Never covers**: at every R14 size and on landscape phones, it covers no text, link, chip, capture or caption and does not make its panel overflow. It never drops, is not a link and is not enlarged (R24, R5, R17).»
- **S48** (§4 R40 (badge)): «**Print**: it stands in the flow at the end of its panel with its count and both lines in dark ink and the dark-plate logo, with no box, shadow or blur (R7).»
- **S49** (§4 R40 (badge)): «**Code**: `logoPlacement` gives `badge` where it gave `title`; the hero seal (`footer`) and the insignia do not change. No other panel carries the badge, and Contacto carries none.»
- **S50** (§4 R40 (seal)): «larger than the logos of the badges, with a soft drop shadow. Its plate is the light plate, the hero being dark (R20). It has the accessible name and tooltip "Construido con bdd-pipeline" / "Built with bdd-pipeline".»
- **S51** (§4 R40 (rest)): «the emerald accent #34d399 marks the emphasised word of the title, the chips and the narration.»
- **S52** (§4 R41): «**R41** The copy of Germinator and Tareas Hogar gains the author's recent work; Pyzza! gains nothing. Everything is in both languages, polished in the same senior voice (R34), and every panel still fits one screen at every R14 size in both languages.»
- **S53** (§4 R41): «**Germinator**, four bullets, a plain list with no bold head, in this order: the ESP32-C3 bullet, unchanged; the Moto E5 bullet; the temperature, humidity and VPD bullet, unchanged; and "Clima autónomo y seguro: regula sin modos manuales, con topes que protegen los equipos, y se monitorea desde cualquier lugar por Tailscale." / "Autonomous, safe climate: it regulates itself with no manual modes, within limits that protect the equipment, and is monitored from anywhere over Tailscale." The bullet "Suite de tests en Python y JavaScript cubriendo el ciclo completo" goes away with no bullet in its place: the 217 scenarios are shown by the badge (R40). The Moto E5 bullet ends in Spanish "…timelapse, visión computacional y un asesor con Gemini que ubica cada planta en la foto." and reads in English "A recycled Moto E5 running Arch Linux ARM acts as the hub: timelapse, computer vision and a Gemini-powered advisor that locates each plant in the photo." Its stack chips do not change: Tailscale gets no chip. Its lead (R34) does not change: the web app still sets relay overrides and setpoints, so "controla su temperatura y su luz desde el celular" stays true.»
- **S54** (§4 R41): «**Tareas Hogar**, six bullets, each "Head: detail" with the head in bold, like Mate, Curso Inicial and Pyzza!: the five current ones in their order, then "Actualizaciones sin sorpresas: pide permiso antes de instalar la versión nueva y nunca deja de funcionar sin conexión." / "No-surprise updates: it asks before installing a new version and never stops working offline." There is no "Calidad verificable" bullet: the 889 scenarios are shown by the badge (R40).»
- **S55** (§4 R41): «**Tareas Hogar screen sizes**: phones (360x640, 390x844) show only the bullet heads; the details stay for screen readers (R25) and print (R7). The short phone (360x640) also keeps its R24 rule: bullets from the third on and the chips drop. Tablets and desktops drop nothing: the layout gives the bullets a wider column and the strip of captures less height, and the three captures, each in the site's Android phone (R45), stay whole and enlargeable (R17).»
- **S56** (§4 R41): «**Pyzza!**: its copy does not change (R27); the project is archived and its 2026 fixes only repaired run-time bugs.»
- **S57** (§4 R41): «**Confidentiality and sources**: R32's rule and R6 still hold; the counts of 217 and 889 shown by the badges (R40) are the scenarios of each project's own repository, as the 93 of Mate, Tinta y Disparate.»
- **S58** (§4 R42): «**R42** The CV carries the same new facts (R6, R41). `cv.html` changes only in these entries, and `cv.pdf` is regenerated with `npm run build:cv`, stays two A4 pages and `npm run check:cv` passes; if the PDF runs over, the wording tightens and no fact drops.»
- **S59** (§4 R42): «**Germinator**: the Moto E5 advisor locates each plant in the photo; the climate regulates itself with no manual modes, within protective limits, monitored over Tailscale; "cubrí el ciclo con una suite de tests en Python y JavaScript" becomes the 217 BDD scenarios across firmware, gateway and web. Its Python and JavaScript chips stay.»
- **S60** (§4 R42): «**Tareas Hogar**: the update that asks before installing and keeps working offline, and the 889 BDD scenarios.»
- **S61** (§4 R42): «**bdd-pipeline**: the sentence of its lead (R34) and its repository, as `<span class="mono-link">github.com/reimonlp/bdd-pipeline</span>`, the way the fan controller's mini-card shows its repository.»
- **S62** (§4 R42): «**Unchanged**: the FAU entry (R33, with no server software name and no machine count) and everything else. The personal finance project is never named.»
- **S63** (§4 R43): «**R43** Every capture frame uses one window header, the same style and palette everywhere. The frames are the Mate, Tinta y Disparate desktop window (R35), the Curso Inicial browser (R37) and the Pyzza! costing browser (R27). Phones are not windows: they use the Android phone of R45, with no header or controls.»
- **S64** (§4 R43): «**Header**: dark, the one palette for all frames; it replaces Curso Inicial's light grey bar and Mate's cream bar and the thin bar of R27 (16px high, 6px dots, 8px radius). On the left, a title or address; on the right, minimise, maximise and close glyphs, decorative. It is never macOS: no colored dots. Its text meets R11 on its ground.»
- **S65** (§4 R43): «**Titles**: `disparate.com.ar` on the Mate, Tinta y Disparate window; "Curso Inicial 2022 - UNLP Informática" on Curso Inicial's, which is not translated because it reproduces the original app's own page title, like the capture it frames (R1, R37); the caption "Costeo" / "Costing" on Pyzza!'s, which was its hidden caption and is now visible.»
- **S66** (§4 R43): «**Relative size**: every measure of the header (height, padding, glyphs, gaps, borders) is in `em` of one font size that derives from the figure's width with container query units, clamped; none is in px. On phones the controls stay smaller than the capture's text.»
- **S67** (§4 R43): «**Shape**: only the window's outer corners are rounded; the address field, the controls and the captures inside have square corners. Pyzza!'s window keeps its -1deg rotation and has nothing over it (R27). The Curso Inicial seal "Ingreso 2022" stays over the corner of its window (R37). Mate's phone overlaps its desktop window's right edge (R35, R45).»
- **S68** (§4 R43): «**Readers and print**: the Curso Inicial header is hidden from assistive technology, since the capture's text alternative says what it shows (R25, R37); the Mate figure, window and phone, is decorative and hidden; Pyzza!'s header is read once at each size (R25). Print shows a frame with its header as on screen for Curso Inicial and Mate; Pyzza!'s window still does not print (R7).»
- **S69** (§4 R44): «**R44** The bdd-pipeline panel (`#bdd-pipeline`) has no terminal and links its public repository. Its address, label and place do not change (R18, R31).»
- **S70** (§4 R44): «**Link**: `github.com/reimonlp/bdd-pipeline`, a public link (R5) to https://github.com/reimonlp/bdd-pipeline, shown without the scheme as the other repository links are, under the lead and before the case. It opens in a new tab without access to the opener, never drops (R24), prints (R7) and meets R11 on the panel's ground (R40).»
- **S71** (§4 R44): «**No terminal**: the terminal window and its `commands` data go away; nothing in the panel, print or the readers' text names a terminal (R7, R24, R25, R40).»
- **S72** (§4 R44): «**Lead**: the lead of R34 gains the sentence about the estimate per role and the reopen of the chain.»
- **S73** (§4 R44): «**Fit**: the panel fits one screen at every R14 size in both languages; on phones at most 700px tall the insignia stands beside the title (R40).»
- **S74** (§4 R45): «**R45** Every phone capture on the site is shown in one simulated Android phone, the same style everywhere. A phone is not a window: it has no header and no window controls (R43), and no other phone mockup exists.»
- **S75** (§4 R45): «**Where**: Mate, Tinta y Disparate's phone version (R35), the three Tareas Hogar captures (R41), the six Germinator captures (R23) and reiBOT's conversation (R46).»
- **S76** (§4 R45): «**Parts**, from top to bottom: a thin bezel; a status bar with a fixed time, signal, wifi and battery and a punch-hole camera in the middle; Chrome's address pill only when the capture is a website, which is Mate's, with `disparate.com.ar` (R1), and not Tareas Hogar's (an installed PWA) nor Germinator's; the screen; a gesture bar.»
- **S77** (§4 R45): «**Relative size**: every measure of the phone (bezel, bar, camera, pill, gesture bar, gaps) is in `em` of one font size that derives from the phone's width with container query units, clamped; none is in px. The screen's corners are rounded.»
- **S78** (§4 R45): «**Proportions**: a phone has a phone's proportions, about 9:19.5 (390x844) for its screen at every size, never a wide or squat box; the capture fills the screen from the top. The viewer still shows the whole capture (R17). reiBOT's phone is 262px wide on desktops, 210px on tablets and 216px on phones (R46).»
- **S79** (§4 R45): «**Readers and print**: the status bar, address pill and gesture bar are decoration, hidden from assistive technology. A capture that is an R17 button stays a button with its description, inside the screen. A phone prints as on screen (R7).»
- **S80** (§4 R46): «**R46** The reiBOT panel (`#reibot`) shows its sample conversation inside the site's Android phone (R45), as WhatsApp. It keeps its address, its place, its label (R31) and its lead (R34), stays dark (R20), its text meets R11 and it fits one screen at every R14 size in both languages.»
- **S81** (§4 R46): «**Phone content**: a header with a back arrow, an avatar, "reiBOT" and "en línea", and the menu dots; the conversation; an input bar "Mensaje" with the send button. Header and input bar are decoration, hidden from assistive technology and from print (R25, R7); they reproduce the real app and, like the sample chat, stay in Spanish in both languages (R1).»
- **S82** (§4 R46): «**Layout**: on tablets and desktops the phone stands in front of the bot's glowing eye, and the feature list goes in two columns. The phone is 262px wide on desktops and 210px on tablets.»
- **S83** (§4 R46): «**Phones** (360x640, 390x844): the copy keeps its place and the phone, 216px wide, rises from the panel's bottom edge, clipped by it, showing the header and the whole conversation. On short phones (height 700px or less) the chips hide visually and stay for assistive technology (R24, R25).»
- **S84** (§4 R47): «**R47** No panel, image description, caption, flow step or the CV names an endpoint (the path of an admin area or of an API): it is sensitive information. Mate, Tinta y Disparate's `/admin` is the one that was there and goes away (R35); `cv.html` names none and keeps it that way.»
- **S85** (§6 Screens): «with the language toggle in the top-right corner»

## Decisions

- D1 (2026-12-10, user): Germinator copy.
  - The bullet «Suite de tests en Python y JavaScript cubriendo el ciclo completo» is replaced by «**Calidad verificable:** 217 escenarios BDD cubren firmware, gateway y web.»
  - New bullet: «**Clima autónomo y seguro:** regula sin modos manuales, con topes que protegen los equipos, y se monitorea desde cualquier lugar por Tailscale.»
  - The Moto E5 bullet ends «…timelapse, visión computacional y un asesor con Gemini que ubica cada planta en la foto.»
  - English is a polished translation in the same senior voice.
- D2 (2026-12-10, user): Tareas Hogar copy gains two bullets:
  - «**Actualizaciones sin sorpresas:** pide permiso antes de instalar la versión nueva y nunca deja de funcionar sin conexión.»
  - «**Calidad verificable:** 889 escenarios BDD lo respaldan.»
  - English is a polished translation.
- D3 (2026-12-10, user): The bdd-pipeline lead gains, at its end: «Estima cuánto falta por rol y, si QA encuentra un problema, reabre la cadena desde el rol afectado.» English is a polished translation.
- D4 (2026-12-10, user): Pyzza! copy does not change. The project is archived, and its 2026 fixes only repaired run-time bugs.
- D5 (2026-12-10, user): `cv.html` and `cv.pdf` carry the same new facts as D1–D3 where those projects appear.
  - `cv.pdf` stays at 2 pages.
  - The FAU confidentiality rule of panel-format D2 still holds: no server software name and no machine count.
- D6 (2026-12-10, user): The FAU photo loses its callout «Tendido Ethernet propio». The photo keeps its frame and its alt text.
- D7 (2026-12-10, user): The built-with mark has its own place, as in the sample. It replaces the inline mini mark at the end of the title, the `title` placement of `logoPlacement`.
  - **Desktop and tablet:** a badge «Construido con / bdd-pipeline» («Built with / bdd-pipeline») shows the 44px logo plate. It sits at the panel's bottom right, out of the content flow.
  - **Phones (≤600px):** the badge shows only the 44px logo, at the end of the title row, beside the title. The words are hidden.
  - **Accessibility:** the logo keeps its accessible name; the visible words are `aria-hidden`.
  - **Unchanged placements:** the Hero quality seal (`footer`) and the bdd-pipeline insignia do not change.
- D8 (2026-12-10, user): Every capture frame uses one window header, the same style and palette everywhere.
  - **Frames:** the Mate, Tinta y Disparate desktop and phone, the Curso Inicial browser and the Pyzza! costing browser.
  - **Layout:** a title or address on the left (`disparate.com.ar`; «Curso Inicial 2022 - UNLP Informática»; the Pyzza! capture caption «Costeo»/«Costing»), then minimise, maximise and close glyphs on the right.
  - **Never macOS:** no colored dots, and no phone mockup.
  - **Mate, Tinta y Disparate:** the two captures are tiled windows side by side, with a gap and a thin border.
- D9 (2026-12-10, user): Window headers are sized relative to the figure, never in fixed px.
  - Every measure of the header is in `em` of one font size, which derives from the figure's width (container query units, clamped).
  - On phones the controls stay smaller than the capture's text.
  - Only the window's outer corners are rounded. The address field, the controls and the captures inside have square corners.
- D10 (2026-12-10, user): The bdd-pipeline panel loses its terminal.
  - It links its public repository, `https://github.com/reimonlp/bdd-pipeline`. The link shows without the scheme, the way the other repository links do.
  - The panel's `commands` data goes away if nothing else uses it.
  - The panel still fits 360x640: on short phones (height ≤700px) the insignia shrinks to 52px and the gap between copy and figure tightens.
- D11 (2026-12-10, analyst): English copy of D1–D3, in the voice of the page (Mate's "Verifiable quality" bullet sets the pattern):
  - Germinator, Moto E5 bullet: "A recycled Moto E5 running Arch Linux ARM acts as the hub: timelapse, computer vision and a Gemini-powered advisor that locates each plant in the photo."
  - Germinator: "Autonomous, safe climate: it regulates itself with no manual modes, within limits that protect the equipment, and is monitored from anywhere over Tailscale."
  - Germinator: "Verifiable quality: 217 BDD scenarios cover the firmware, the gateway and the web app."
  - Tareas Hogar: "No-surprise updates: it asks before installing a new version and never stops working offline."
  - Tareas Hogar: "Verifiable quality: 889 BDD scenarios back it."
  - bdd-pipeline lead, appended: "It estimates the time left for each role and, when QA finds a defect, reopens the chain from the affected role."
- D12 (2026-12-10, analyst): Bullet order. Why: «Calidad verificable» closes the list as it does on Mate, and the first two bullets, the ones the short phone keeps (R24), do not change.
  - **Germinator**, five: ESP32-C3; Moto E5 (D1 ending); Temperatura, humedad y VPD; Clima autónomo y seguro; Calidad verificable (in place of the test suite bullet).
  - **Tareas Hogar**, seven: the five current ones in their order, then Actualizaciones sin sorpresas, then Calidad verificable.
- D13 (2026-12-10, analyst): Tareas Hogar bullets become "Head: detail" with the head in bold, like Mate, Curso Inicial and Pyzza!. Its seven bullets already read that way.
  - **Phones (360x640, 390x844):** only the heads show; the details stay for screen readers (R25) and print (R7). This adds Tareas Hogar to R24's phone row.
  - **Short phone (360x640):** keeps its R24 rule: bullets from the third on and the chips drop.
  - **Tablets and desktops:** nothing drops. The layout makes room: a wider bullet column and a shorter capture strip. The three captures stay whole and enlargeable (R17).
  - Why: seven bullets do not fit. Measured on a copy of the sample with D1–D3 applied: Tareas Hogar overflowed at 390x844 (922px es) and at 1024x768, 1280x720, 1366x768 and 1440x900. With heads-only phones, a 72% bullet column and the strip at 27vh (short desktops) or 36vh (others), all 16 checks pass. The heads-only rule is the one the page already uses for "Head: detail" bullets.
- D14 (2026-12-10, analyst): Germinator keeps its plain bullet list, with no bold head, in both languages. D1's bold marked the heads only in the approval text. Three of its five bullets have no short head, so bold on two would look uneven. Measured: Germinator fits every R14 size with five bullets.
  - Its stack chips do not change. Tailscale gets no chip; it is already a CV technology (archnas).
  - The lead «controla su temperatura y su luz desde el celular» stays true. The Germinator repository keeps relay overrides and setpoints from the web app (relay-overrides, T3). «Sin modos manuales» removes the modes, not control from the phone.
- D15 (2026-12-10, analyst): `cv.html` changes (D5), and nothing else in the CV changes.
  - **Germinator:** the Moto E5 advisor locates each plant in the photo; the climate regulates itself with no manual modes, within protective limits, monitored over Tailscale; «cubrí el ciclo con una suite de tests en Python y JavaScript» becomes the 217 BDD scenarios across firmware, gateway and web. The Python and JavaScript chips stay.
  - **Tareas Hogar:** the update that asks before installing and keeps working offline, and the 889 BDD scenarios.
  - **bdd-pipeline:** the D3 sentence, and its repository as `<span class="mono-link">github.com/reimonlp/bdd-pipeline</span>`, the way the fan controller's mini-card shows its repository.
  - `cv.pdf` is regenerated with `npm run build:cv` and stays two A4 pages; `npm run check:cv` passes. If the PDF runs over, the wording tightens; no fact drops. If it still runs over, the analyst is called back.
  - The FAU entry does not change. The personal finance project is never named.
- D16 (2026-12-10, analyst): The bdd-pipeline lead in R34's table gains the D3 sentence in both languages. It is longer than the lead it replaces, an exception to R34's "about as long" clause, because the terminal it frees takes more room than the sentence. The "lead ends there" checks of the tests change with it.
- D17 (2026-12-10, analyst): The bdd-pipeline repository link.
  - **Place:** under the lead, before the case, as in the sample. Its text is `github.com/reimonlp/bdd-pipeline`. It opens in a new tab without access to the opener (R5).
  - **R5:** the list of public links gains it, first in page order, and the page has 10 links that lead outside the site, not 9.
  - **Sizes, print and contrast:** it never drops (R24), it prints (R7) and it meets R11 on the panel's ground.
  - **R40 Panel identity:** the panel's layout and copy now change (D3, D10). The emerald accent no longer marks a terminal prompt and cursor; it marks the title's emphasised word, the chips and the narration.
- D18 (2026-12-10, analyst): With the terminal gone, the spec drops it everywhere:
  - R7: it is no longer named among what print hides.
  - R24: it leaves the phone row, and the landscape-phone row ("Wide short screens") goes, because nothing else drops there.
  - R25: it leaves the hidden pieces.
  - R40: it leaves the palette and the contrast list (the prompt).
  - The `commands` data goes away; only the tests used it.
- D19 (2026-12-10, analyst): FAU without its callout (D6). R32's photo has no caption. Its text alternative, unchanged, is all a reader gets from it. §3 says "the framed photo", and R7, R24 and R25 drop the callout. The `photo.caption` data goes away. The Ethernet cabling stays in the checklist, the alt text and the CV (R33).
- D20 (2026-12-10, analyst): The built-with badge (D7) replaces R40's "Built-with mark" bullet.
  - **Where:** on the same three panels: Tareas Hogar, Mate, Tinta y Disparate and Germinator. On Mate it no longer sits inside the emphasised part of the title.
  - **Size:** the logo is 44px at every size.
  - **Plate:** the light plate on screen in both themes (the project panels stay dark, R20). The badge's own dark box is not a background change.
  - **Name and tooltip:** the logo keeps «Construido con bdd-pipeline» / "Built with bdd-pipeline" at every size, so phones, where the words hide, still have the tooltip.
  - **Never covers:** at every R14 size and on landscape phones, it covers no text, link, chip, capture or caption, and does not make its panel overflow, as R40 asks of the hero seal.
  - **Never drops,** is not a link and is not enlarged (R24, R5, R17).
  - **Code:** `logoPlacement` gives `badge` where it gave `title`. The hero seal (`footer`) and the insignia do not change.
- D21 (2026-12-10, analyst): In print (R7), the badge stands in the flow at the end of its panel. It shows the dark-plate logo and its words in dark ink, with no box, shadow or blur. Why: print is light (R40), and print shows every text.
- D22 (2026-12-10, analyst): Window headers (D8, D9).
  - **One palette:** the sample's dark header, everywhere. It replaces Curso Inicial's light grey bar and Mate's cream bar. R27's "thin bar (16px high, 6px dots, 8px radius)" goes; Pyzza!'s window keeps its -1deg rotation and nothing over it.
  - **Curso Inicial:** its header «Curso Inicial 2022 - UNLP Informática» is not translated. It reproduces the original app's own page title, like the capture it frames (R37). R1's exceptions gain "text a capture's frame reproduces from the real app or site": that title and `disparate.com.ar`.
  - **Readers:** the Curso Inicial header is hidden from assistive technology. The capture's text alternative already says what it shows (R25). The Mate figure is already hidden.
  - **Pyzza!:** the header is the window's caption, «Costeo» / "Costing", now visible. It is read once at each size (R25), as the hidden caption was.
  - **The Curso Inicial seal** «Ingreso 2022» stays over the window's corner (R37).
  - **Print:** a frame prints with its header as on screen (Curso Inicial and Mate). Pyzza!'s window still does not print (R17, R27).
- D23 (2026-12-10, analyst): R35's figure becomes two tiled windows side by side: the desktop capture on the left, wider, and the phone version on the right, each with the header, `disparate.com.ar`. Both stay decorative and are not enlarged. Below 960px the figure goes on top, and phones show it as on tablets.
- D24 (2026-12-10, analyst): Tests and flows these changes break, to rewrite, not delete:
  - **Units and properties:** `tests/core/panel-format.test.mjs` (the bdd-pipeline lead, the FAU callout, the external links), `tests/core/panels.test.mjs` (`externalLinks`), `tests/core/properties.test.mjs` (the `title` placement), and `tests/ui/render.test.mjs` (the FAU `figcaption.callout`, the 28px `.bdd-mark.mini`, the `.term` prompt, cursor and colours).
  - **Gherkin:** `features/screen-sizes.feature` (the terminal on phones and the landscape row), `features/delivery.feature` (9 links; print of the terminal and the callout), `features/fau-panel.feature` (the callout), `features/bdd-logo.feature` (28px marks; the terminal prompt and cursor; the lead), and `features/panel-format.feature` (the lead).
  - **e2e and QA:** `e2e/online-cv.mjs` (the terminal, `commands[0]`, the FAU callout, the Pyzza! 16px bar and 6px dots, `.mtd-phone` over the corner, the 28px marks inside `EM`, the lead ending) and `qa/online-cv.md` Flows 9 (print), 10 (links), 15 (bdd-pipeline), 17 (what drops), 19 (CV), 21 (Pyzza!), 23 (FAU), 24 (leads), 25 (Mate), 26 (Curso Inicial) and 29 (logos).
- D25 (2026-12-10, user, answer to the analyst's Q1): «1». On short phones (360x640, any phone ≤700px tall), the bdd-pipeline insignia stands at 44px beside the title, in the title row, instead of above it, so the D3 sentence fits. Nothing else hides.
- D26 (2026-12-10, user): The site keeps only the dark theme. The theme toggle, the stored theme preference and the light theme's styles go away, and every rule that depends on the theme reads as the dark theme (the Hero quality seal keeps its light plate). Print stays light (R7): it is paper, not a theme.
- D27 (2026-12-10, user): No panel names an endpoint; it is sensitive information. The only one today is Mate, Tinta y Disparate's `/admin`:
  - The bullet reads «**Autonomía total:** edita todo desde su panel con Decap CMS, y cada cambio queda como commit en el repositorio.» / «**Full autonomy:** she edits everything from her panel with Decap CMS, and every change lands as a commit in the repository.»
  - The flow's first step reads «Edita en Decap» / «Edits in Decap».
  - `cv.html` names no endpoint today and keeps it that way.
- D28 (2026-12-10, user): The BDD scenario counts move out of the bullets and into the built-with badge (this supersedes the «Calidad verificable» bullets of D1 and D2, and Mate's existing one, which go away).
  - **Badge:** the count on one side, large, with the explanatory text «escenarios Gherkin» / «verificados con bdd-pipeline» («Gherkin scenarios» / «verified with bdd-pipeline»), and on the other side, past a thin divider, the bdd-pipeline logo in platinum colours (a new platinum plate: a light metallic gradient with a graphite «BDD» and the emerald light).
  - **Counts:** Tareas Hogar 889, Germinator 217, Mate, Tinta y Disparate 93, each kept as data on its panel.
  - **Phones (≤600px):** at the end of the title row, compact: the count, «escenarios Gherkin» and the logo; the second line is hidden.
  - **Accessibility:** the badge reads as text (count and explanation); the logo is decorative there.
- D29 (2026-12-10, user): Every phone capture on the site is an Android phone, one style everywhere (this supersedes D8's phone window and Germinator's old notch frame):
  - a thin bezel; a status bar with the time, signal, wifi and battery, and a punch-hole camera in the middle; Chrome's address pill only when the capture is a website (Mate: `disparate.com.ar`); the screen; a gesture bar;
  - every measure in `em` of a size relative to the phone's width (container query units, clamped), the screen's corners rounded, no window controls;
  - **where:** Mate's phone, Tareas Hogar's three captures (no address pill: it is an installed PWA) and Germinator's six captures.
- D30 (2026-12-10, user): Mate, Tinta y Disparate's phone overlaps the desktop window's right edge again, as before this package (not tiled side by side; this supersedes D23's tiling).
- D31 (2026-12-10, user): reiBOT is reworked visually:
  - the sample conversation sits inside the site's Android phone, as WhatsApp: a header with back arrow, avatar, «reiBOT» and «en línea», and the menu dots; the chat; an input bar «Mensaje» with the send button; the header and the input bar are decoration;
  - the phone stands in front of the bot's glowing eye; the feature list goes in two columns.
  - **Phones:** the copy keeps its place and the phone rises from the panel's bottom edge, clipped by it, showing the header and the whole conversation. On short phones (height ≤700px) the chips hide visually (still read by assistive technology).
- D32 (2026-12-10, user): A simulated phone has a phone's proportions, about 9:19.5 (reiBOT's phone: 262px wide on desktop, 210px on tablets, 216px on phones).
