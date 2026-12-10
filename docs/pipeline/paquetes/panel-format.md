# Package: panel-format

This package redesigns the FAU technical support panel (`#fau`), which was the poorest panel of the page, and imposes one strict header format on every project panel. It also reorders the panels and moves Turnero del CED into the UNLP chapter.

- **FAU panel:** a work order beside the photo that proves it. The panel has a polished lead that names the CEFAU, a "Trabajo realizado" checklist, chips, the photo framed with the callout "Tendido Ethernet propio", and four icon tiles. No server software and no machine counts appear anywhere.
- **Header format:** every project panel label reads «Capítulo · Dónde · Años». The separate place and note lines disappear, and their useful facts move into the leads.
- **Order:** the Software and Hardware projects come first, then UNLP (Turnero first in it), then Gastronomía.

Approved visual direction: the isolated sample `tmp/fau-sample/`. Its parts are the `fau` entry of `src/core/panels.mjs`, the `bench` function of `src/ui/render.mjs` and the CSS appended at the end of `src/ui/styles.css`. Its screenshots are `tmp/fau-desktop.png` and `tmp/fau-mobile.png`. It passed the design gate with the user's «si». Implementation roles redo the sample with tests; the sample itself is not committed.

Measured on the sample (2026-12-10, `npm run fit` against `tmp/fau-sample/`): `#fau` fits every R14 size in both languages except 360x640. There it is 656px tall for 640px, and its content reaches 610px, so the overflow is spacing, not content. On 768x1024 the sample hides the tiles and chips (its breakpoint is 960px), although its content only reaches 810px of 1024px.

## Log

- L1 (2026-12-09): the original user request, the whole sequence, verbatim:
  1. «cual es el panel mas pobre del diseño?» → answer: Soporte técnico (`#fau`).
  2. «si» (redesign it through the design gate).
  3. «eran 7 puestos y 1 servidor. les actualice los rigidos mecanicos a sata, reinstale todos los sistemas operativos, cambie las pastas termicas, limpie a fondo el polvo de los gabinetes, reestructure las conexiones de red. eran 2 plotters pero yo jamas imprimi, mi trabajo era q funcionaran. en el servidor samba guardan archivos q eran de demanda popular y se compartian entre todos los puestos. hice el cableado ethernet de los puestos de pc q estaban disponibles al publico y se ven en la foto»
  4. «2 de los puestos eran de libreria pero no les pongas etiqueta, usa iconos svg para identificarlos. tampoco uses mis palabras, tenes q pulir un poco bastante mis textos siempre pero siempre siempre»
  5. «no me gusta delatar q usaban samba ni cuantas pcs, es informacion semi confidencial q puede ser utilizada por gente de otras agrupaciones»
  6. «quiero q haya un formato para todos los paneles y se respete a raja tabla»
  7. «Franja morada en la facu de informatica se llamaba CEFI centro de estudiantes de la facultad de informatica, creo q la de fau era cefau, la de derecho era ced» → later confirmed: CEFAU yes; Curso Inicial was for the CEFI.
  8. «el turnero corresponde a la unlp tmb, no a software» → «movelo» (Turnero moves into the UNLP block, first in it).
  9. «primero tiene q estar bdd, luego tareas hogar»
  10. Design gate approval of the sample `tmp/fau-sample/`: «si».
  11. Answer to Q1 (the FAU entry of the CV): «Reescribirla igual al panel (Recomendado)».
  12. Answer to Q2 (headers of the panels that are not projects): «Sacar los de Formación y Contacto».

## Specs

- **S1** (§3): «Every project panel opens with one label in the same format (R31).»
- **S2** (§3): «the 3D figure of Ramón standing on the panel's bottom edge), bdd-pipeline (a typical»
- **S3** (§3): «Turnero del CED (with its monitor, desk and settings screens), reiBOT,»
- **S4** (§3): «FAU technical support (a work order beside the photo that proves it: a lead, a "Trabajo realizado" checklist, chips, the framed photo with a callout and four icon tiles; the rules are R32)»
- **S5** (§4 R4): «Each project panel's label reads chapter · where · years, in the strict format of R31, and the chapter (Software, Hardware, UNLP, Gastronomía) is marked in one colour shared by every panel in it; the hero and the skills, education and contact panels carry no label, so over the education and contact panels the bar takes the theme accent.»
- **S6** (§4 R7): «and every caption. The Student Union panel prints both course headings with their meta lines, the nine class frames with their captions, and its chips. The FAU panel prints its checklist, chips, tiles and the photo with its callout.»
- **S7** (§4 R19): «The hero's "Ver proyectos" jumps to the first project panel (bdd-pipeline).»
- **S8** (§4 R20): «The project panels (bdd-pipeline to the pizza venture, Turnero del CED included) keep their own dark palettes in both themes»
- **S9** (§4 R24): «the FAU tiles and chips (the photo goes on top, R32)»
- **S10** (§4 R24): «the Student Union chips and the captions under the class frames (the frames and the course links stay, R29)»
- **S11** (§4 R24): «the Tareas Hogar repository link (github.com/neurohogar/tareas-hogar) shows alone at every size (R31)»
- **S12** (§4 R24): «The Student Union panel also drops nothing on tablets: its chips and the class frame captions show, and the team photo gets shorter to make room (R29). The FAU panel also drops nothing on tablets: its tiles and chips show; on the short phone (360x640) nothing else drops, because the panel fits by tightening its spacing (R32).»
- **S13** (§4 R25): «so do the Student Union chips and class frame captions where they are trimmed (R29), and the FAU lead, checklist, chips and four tiles at every size (R32),»
- **S14** (§4 R29): «**Label**: the label reads "UNLP · CEFI · 2023–2024" in both languages (the classes were recorded in 2023, the presidency is 2024), in the format of R31; the panel has no place line and no note.»
- **S15** (§4 R29): «"El equipo con el que ganamos la elección y asumí la presidencia del Centro de Estudiantes de la Facultad de Informática (CEFI) en 2024. También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas." / "The team we won the election with, when I became president of the Computer Science School Student Union (CEFI) in 2024. I also taught open classes, recorded on the group's channel: over 3,500 views."»
- **S16** (§4 R29): «Phones (360x640 and 390x844) drop the chips and the frame captions; tablets (768x1024) and desktops drop nothing, so on a tablet the chips and the captions show.»
- **S17** (§4 R31): «Every project panel carries one label in one strict format, "Capítulo · Dónde · Años", with no exception. The project panels are bdd-pipeline, Tareas Hogar, Germinator, `#ventiladores` (both halves: archnas and the fan controller), Turnero del CED, reiBOT, Cinema CEFI, Curso Inicial, Centro de Estudiantes, Soporte técnico (FAU), Restobar Friends and Pyzza!.»
- **S18** (§4 R31): «**Format**: three parts joined by " · ". The first is the chapter: "Software", "Hardware", "UNLP", "Gastronomía" / "Food", and it is the name of the panel's own chapter, so the label text and its colour (R4) agree. The second is where: the student union's acronym (CED, CEFI, CEFAU), "Proyecto propio" / "My own project", "Negocio propio" / "My own business" or "Negocio familiar" / "Family business", and never the project type. The acronyms are proper names and are not translated (R1). The third is the years: one four-digit year, or two such years joined by an en dash (–) with the first earlier than the second, identical in both languages.»
- **S19** (§4 R31, labels table): «| Ventiladores (archnas, which had "Hardware · NAS casero · 2026", and the fan controller, which had "Placa propia") | "Hardware · Proyecto propio · 2026" | "Hardware · My own project · 2026" |»
- **S20** (§4 R31, labels table): «| Soporte técnico | "UNLP · CEFAU · 2022–2024" | "UNLP · CEFAU · 2022–2024" |»
- **S21** (§4 R31, labels table): «| Restobar Friends | "Gastronomía · Negocio familiar · 2014–2016" | "Food · Family business · 2014–2016" |»
- **S22** (§4 R31): «**No place or note lines**: project panels have no separate place line and no note line; their useful facts live in the lead, polished, without repeating what the label or the title already say, and each acronym is spelled out once, in its own panel's lead. In English the unions are the "Law School Student Union (CED)", the "Computer Science School Student Union (CEFI)" and the "School of Architecture and Urbanism Student Union (CEFAU)", the term the page already uses (R29). The leads gain these facts: Turnero says the system served the copy centre of the Centro de Estudiantes de Derecho (CED) and that it was designed and put into production; Tareas Hogar says its design is evidence-based (ADHD, autism, giftedness) and that it is open source under AGPL-3.0, and its repository link stays; Germinator says its architecture is distributed, Edge + IoT; reiBOT, Cinema CEFI and Curso Inicial each spell out the Centro de Estudiantes de la Facultad de Informática (CEFI), and Cinema CEFI keeps the "Sala CEFI" room name besides; Centro de Estudiantes says he was its president in 2024 (R29); Restobar Friends gains "La Plata". The facts never drop (R24), and each lead is short enough that its panel still fits one screen at every R14 size in both languages.»
- **S23** (§4 R31): «**Chapter of Turnero**: Turnero del CED belongs to UNLP, so its label and the progress bar while it is in view take the UNLP colour (R4); the panel keeps its own dark palette in both themes (R20) and its address `#turnero` (R18).»
- **S24** (§4 R31): «**Panels without a label**: the hero and the skills ("Conocimientos"), education ("Formación") and contact ("Contacto") panels carry no label; their former one-word labels "Formación" / "Education" and "Contacto" / "Contact" are removed. Their titles stay: the skills panel keeps its title "CON QUÉ TRABAJO" / "WHAT I WORK WITH", its only `h2`, which names the section, and the education and contact titles ("Aprendizajes que me trajeron hasta acá", "Hablemos") stay too.»
- **S25** (§4 R31): «**Enforced by a test**: it checks every label of the table, the archnas label included, in both languages, for the three parts, the chapter, the where values and the years, and checks that the four panels above carry no label.»
- **S26** (§4 R32): «The FAU panel (`#fau`) is a work order beside the photo that proves it. It keeps its address (R18), its place in the order (after Centro de Estudiantes, before Restobar Friends), the title "Soporte técnico" / "Technical support" and the label "UNLP · CEFAU · 2022–2024" (R31), stays dark in both themes (R20), its text meets R11 and it fits one screen at every R14 size in both languages. It has no link (R5). Everything is in both languages. All copy is polished and none of it is the author's own wording.»
- **S27** (§4 R32): «**Lead**: "Mantuve operativa la red de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): puestos de trabajo, servidor de archivos y plotters, siempre listos para atender a estudiantes y docentes." / "I kept the network of the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU) up and running: workstations, file server and plotters, always ready to serve students and teachers."»
- **S28** (§4 R32): «**Checklist** "Trabajo realizado" / "Work done", five rows: "Migración de los discos a SATA" / "Drives migrated to SATA"; "Reinstalación de los sistemas operativos en todos los equipos" / "Operating systems reinstalled on every machine"; "Mantenimiento preventivo: pasta térmica y limpieza de gabinetes" / "Preventive maintenance: thermal paste and case cleaning"; "Reorganización de las conexiones de red" / "Network connections reorganised"; "Tendido Ethernet de los puestos de atención al público" / "Ethernet cabling for the public service stations". The wording "discos a SATA" is neutral on purpose.»
- **S29** (§4 R32): «**Chips**: "Hardware", "Redes" / "Networking", "Cableado Ethernet" / "Ethernet cabling", "Mantenimiento preventivo" / "Preventive maintenance", "Atención al público" / "Customer service".»
- **S30** (§4 R32): «**Photo**: framed as proof, with the callout "Tendido Ethernet propio" / "My Ethernet cabling". Its text alternative describes the public PC stations and the Ethernet cabling: "Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé" / "The copy centre's public PC stations, with the Ethernet cabling I installed". The callout is the photo's caption and is read. It is a photo and is not enlarged (R17).»
- **S31** (§4 R32): «**Tiles**: four icon tiles, "Puestos de trabajo" / "Workstations", "Puestos de librería" / "Bookshop stations", "Servidor de archivos" / "File server" and "Plotters", each with an SVG icon that is decorative.»
- **S32** (§4 R32): «**Confidentiality**: no server software name (Samba) and no count of machines appears in the panel, `cv.html` or `cv.pdf`; Samba stays only in the general skills lists, which do not tie it to FAU.»
- **S33** (§4 R32): «**Screen sizes**: phones (360x640, 390x844) put the photo on top and drop the tiles and chips (R24); tablets (768x1024) and desktops drop nothing; on the short phone (360x640) nothing else drops (R24). Screen readers get the lead, the checklist, the chips and the four tiles at every size (R25). Print shows the checklist, chips, tiles and the photo with its callout (R7).»
- **S34** (§4 R33): «The FAU entry of `cv.html` is rewritten to match the panel (R32). Its title names the copy centre of the Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU); its bullets state the work of the checklist, polished, with no count of machines and no server software name; its Samba chip is removed (the Samba chip of the skills section stays); every fact and technology of the panel, Ethernet cabling included, is in the CV. `cv.pdf` is regenerated from `cv.html` with `npm run build:cv`, stays two A4 pages and `npm run check:cv` passes; nothing else in the CV changes, and R6 stays as it is.»

## Decisions

- D1 (2026-12-09, user): The FAU panel is redesigned as in the approved sample.
  - **Header:** the label reads «UNLP · CEFAU · 2022–2024» and the title «Soporte técnico».
  - **Lead:** a polished lead that spells out «Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU)».
  - **Checklist «Trabajo realizado»:** Migración de los discos a SATA; Reinstalación de los sistemas operativos en todos los equipos; Mantenimiento preventivo: pasta térmica y limpieza de gabinetes; Reorganización de las conexiones de red; Tendido Ethernet de los puestos de atención al público.
  - **Chips:** Hardware, Redes, Cableado Ethernet, Mantenimiento preventivo, Atención al público.
  - **Photo:** framed as proof, with the callout «Tendido Ethernet propio».
  - **Tiles:** four icon tiles (Puestos de trabajo, Puestos de librería, Servidor de archivos, Plotters) on desktop.
  - **Phones:** the photo goes on top and the tiles and chips are hidden, so the panel fits one screen.
  - **Languages:** everything is bilingual (es/en).

  The user did not confirm whether «discos a SATA» was IDE→SATA or HDD→SSD, so the neutral wording «Migración de los discos a SATA» is used.
- D2 (2026-12-09, user): Confidentiality. No server software name (Samba) and no machine count for the FAU workplace appears anywhere: not in the web panel, `cv.html` or `cv.pdf`. Samba stays in the general skills lists (the web skills panel and the skills section of `cv.html`), which do not tie it to FAU.
- D3 (2026-12-09, user): Every project panel follows one strict header format, «Capítulo · Dónde · Años», enforced by a test.
  - **Capítulo** ∈ {Software, Hardware, UNLP, Gastronomía}.
  - **Dónde** is the student union's acronym (CED, CEFI, CEFAU), «Proyecto propio», «Negocio propio» or «Negocio familiar», and never the project type.
  - **Años** is one year or a range with an en dash.

  Project panels drop their separate `place` and `note` lines. Useful facts move into the lead, polished, and each acronym is spelled out once in its panel's lead.

  The labels are:

  | Panel | Label |
  | --- | --- |
  | bdd-pipeline | «Software · Proyecto propio · 2026» |
  | Tareas Hogar | «Software · Proyecto propio · 2026» |
  | Germinator | «Hardware · Proyecto propio · 2026» |
  | Ventiladores | «Hardware · Proyecto propio · 2026» |
  | Turnero | «UNLP · CED · 2023» |
  | reiBOT | «UNLP · CEFI · 2023» |
  | Cinema CEFI | «UNLP · CEFI · 2022» |
  | Curso Inicial | «UNLP · CEFI · 2022» |
  | Centro de Estudiantes | «UNLP · CEFI · 2023–2024» |
  | Soporte técnico | «UNLP · CEFAU · 2022–2024» |
  | Restobar Friends | «Gastronomía · Negocio familiar · 2014–2016» |
  | Pyzza! | «Gastronomía · Negocio propio · 2018–2022» |
- D4 (2026-12-09, user): The panel order is Hero → bdd-pipeline → Tareas Hogar → Germinator → Ventiladores → Turnero → reiBOT → Cinema → Curso Inicial → Centro de Estudiantes → Soporte técnico → Restobar Friends → Pyzza! → Conocimientos → Formación → Contacto. Turnero's chapter becomes UNLP.
- D5 (2026-12-09, user): All copy is polished, professional text and never the user's verbatim phrasing.
- D6 (2026-12-10, analyst): English labels use the same three parts.
  - **Capítulo:** "Software", "Hardware", "UNLP", "Food".
  - **Dónde:** "My own project", "My own business", "Family business". The acronyms CED, CEFI and CEFAU are proper names and are not translated (R1).
  - **Años:** identical in both languages.

  Why: R27 already fixes "Food · My own business · 2018–2022", and the other values follow its wording.
- D7 (2026-12-10, analyst): The archnas half of `#ventiladores` has its own label, «Hardware · NAS casero · 2026». It becomes «Hardware · Proyecto propio · 2026» / "Hardware · My own project · 2026", the same as the fan controller half. The format test checks it too. Why: D3 bans the project type as «Dónde», and «NAS casero» is a type, as is the fan controller's former «Placa propia». Both halves are own projects from 2026.
- D8 (2026-12-10, analyst): The format test covers every project panel label, the archnas label included, in both languages. Each label must be three parts joined by " · ". The first part must be the name of the panel's own chapter, so the label text and its colour (R4) always agree. The second part must be one of the D3/D6 values. The third part must be a four-digit year, or two such years joined by an en dash (–) with the first earlier than the second. The hero and the skills, education and contact panels are not project panels and carry no label (D19), so the test also checks that they have none.
- D9 (2026-12-10, analyst): The facts of the dropped `place` and `note` lines go to these leads (polished, D5). Facts already given by the lead, the label or the title are not repeated.
  - **Turnero:** the lead says the system served the copy centre of the Centro de Estudiantes de Derecho (CED), spelled out once, and that it was designed and put into production.
  - **Tareas Hogar:** the lead adds the evidence-based design (ADHD, autism, giftedness) and that it is open source under AGPL-3.0, because the label no longer says «Open source». The repository link github.com/neurohogar/tareas-hogar stays and now shows alone, at every size.
  - **Germinator:** the lead adds the distributed Edge + IoT architecture.
  - **reiBOT, Cinema CEFI and Curso Inicial:** each lead spells out the Centro de Estudiantes de la Facultad de Informática (CEFI) once. For Cinema CEFI the spelled-out name is in addition to the «Sala CEFI» room name.
  - **Centro de Estudiantes:** the lead spells out the CEFI and says he was its president in 2024. «Presidencia · 2024» was the only place where the panel stated the presidency, and it is the main fact of the panel. The note «Facultad de Informática · Universidad Nacional de La Plata» is already in the lead and the label.
  - **Soporte técnico:** the sample's lead (D1). The copy centre and the faculty are in it.
  - **Restobar Friends:** the place line's areas (kitchen, bar, service, music, technical support) are already in the lead. The lead gains "La Plata" from the note.
- D10 (2026-12-10, analyst): In English the three student unions are named with the term the page already uses, "Student Union". They are the "Law School Student Union (CED)", the "Computer Science School Student Union (CEFI)" and the "School of Architecture and Urbanism Student Union (CEFAU)". The sample's English lead ("… Student Centre (CEFAU)") changes to match. Why: R29 locks the title "Student Union", and the Turnero place already said "Students' Union". Two terms for the same kind of body would read as two different things.
- D11 (2026-12-10, analyst): The facts that move into the leads never drop, because leads are not secondary content (R24). The R24/R25/R7 mentions of the dropped notes go away: the Turnero note, the Germinator note, the text of the Tareas Hogar note, and the Student Union note and place. Each lead must stay short enough that its panel still fits 360x640 in both languages (R14). The Student Union chips keep their R29 behaviour.
- D12 (2026-12-10, analyst): Turnero, now in UNLP, shows its label in the UNLP chapter colour, and so does the progress bar while it is in view (R4). The panel keeps its own dark palette in both themes (R20). Its address `#turnero` does not change (R18).
- D13 (2026-12-10, analyst): bdd-pipeline is now the first project panel. The hero's «Ver proyectos» jumps to it (R19), and the project panels that stay dark in both themes run from bdd-pipeline to the pizza venture (R20). §3 lists the panels in the D4 order, and R4, R12 and §6 follow it. There are still sixteen panels, and no address changes (R18).
- D14 (2026-12-10, analyst): FAU screen sizes:
  - **Tablets (768x1024):** drop nothing. The tiles and the chips show there (R24's "Tablets and desktops: Nothing"). D1 hides them only on phones, and the sample leaves about 200px free on tablets.
  - **Phones (360x640, 390x844):** the photo goes on top and the tiles and chips drop, as D1 says.
  - **Short phone (360x640):** nothing else drops. The sample's 16px overflow is spacing (content reaches 610px), so the panel fits by tightening the spacing.

  Why: the precedent D12 of leadership-lessons («En tablets se ve todo»), and R24.
- D15 (2026-12-10, analyst): FAU accessibility and print:
  - **Screen readers:** they get the lead, the checklist, the chips and the four tiles at every size, the trimmed ones included (R25).
  - **Images:** the tile icons are decorative. The photo has a text alternative that describes the public PC stations and the Ethernet cabling. The callout is the photo's caption and is read.
  - **Enlarging:** the photo is a photo, not an app screenshot, so it cannot be enlarged (R17).
  - **Print:** it shows the checklist, chips, tiles and the photo with its callout (R7: print is not a screen size).
  - **Theme and fit:** the panel stays dark in both themes (R20), its text meets 4.5 to 1 (R11), it fits one screen at every R14 size in both languages, and it keeps `#fau` (R18).
- D16 (2026-12-10, analyst): Outside the FAU entry (D18), `cv.html` keeps its own entries and order. The reiBOT and Cinema entries keep «Franja Morada Informática · Facultad de Informática, UNLP», and the Curso Inicial, Turnero and presidency entries do not change. Why: D3 is a format for the web panel labels, not for the CV. CEFI is already in the CV (the «Sala CEFI», the Centro de Estudiantes of the Facultad de Informática), and the user equates the CEFI with Franja Morada at Informática.
- D17 (2026-12-10, analyst): No link is added or removed. The page keeps 9 links that lead outside the site (R5), and the FAU panel has no link.
- D18 (2026-12-10, user, Q1): «Reescribirla igual al panel (Recomendado)». The FAU entry of `cv.html` is rewritten to match the panel.
  - **Title:** it names the copy centre of the Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU).
  - **Bullets:** they state the work done of D1, polished (D5), with no machine counts and no server software name (D2).
  - **Chips:** the entry's Samba chip is removed. The Samba chip of the skills section stays (D2).
  - **Build:** `cv.pdf` is regenerated from `cv.html` with `npm run build:cv`, stays two A4 pages, and `npm run check:cv` passes.

  Every fact and technology of the new FAU panel is then in the CV (§3), Ethernet cabling included.
- D19 (2026-12-10, user, Q2): «Sacar los de Formación y Contacto». Only project panels have a header (label). The one-word labels «Formación» / "Education" and «Contacto» / "Contact" are removed, and the hero keeps none. With no label left on those two panels, the progress bar takes the theme accent there (R4: "else the theme accent").
- D20 (2026-12-10, analyst): The «CON QUÉ TRABAJO» / "WHAT I WORK WITH" line of Conocimientos stays, because it is not a header (label). It is the panel's title, its only `h2` (`conocimientos-title`), styled small and uppercase. The section takes its accessible name from it (`aria-labelledby`), and the panel has no label (`eyebrow`/`kicker`). Removing it would leave the panel without a heading or an accessible name (R10, WCAG). Formación and Contacto likewise keep their titles («Aprendizajes que me trajeron hasta acá», «Hablemos»); only their labels go.

## Artifacts

- Gherkin: `features/panel-format.feature` (S1, S5, S17, S18, S19, S20, S21, S22, S23, S24, S25); `features/fau-panel.feature` (S4, S9, S12, S13, S26, S27, S28, S29, S30, S31, S32, S33, S34); `features/navigation.feature` (S2, S3, S7); `features/design.feature` (S8); `features/screen-sizes.feature` (S9, S10, S11, S12, S13); `features/delivery.feature` (S6, S26); `features/leadership-lessons.feature` (S14, S15, S16).
- New: `features/panel-format.feature` (Panel format 1–11: the R31 labels, archnas's two halves, the format rule, label colour by chapter, the progress bar over Turnero and over the unlabelled education and contact panels, the four panels with no label, the titles that stay, no place or note lines, the facts the leads gain) and `features/fau-panel.feature` (FAU panel 1–13: title and lead, checklist, chips and tiles, decorative tile icons, the photo and its callout, confidentiality on the page, what shows by size, screen readers, the CV entry, cv.pdf). Their `@s` tags are this package's S#.
- Changed rows and comments only; the scenarios keep the `@s` tags of their own packages:
  - Navigation 11: "Ver proyectos" jumps to bdd-pipeline (`#bdd-pipeline`). Navigation 12: the D4 order (2 bdd-pipeline, 3 Tareas Hogar, 4 Germinator, 5 archnas and fan controller, 6 Turnero del CED, 7 reiBOT…). Navigation 2 is unchanged: the seventh panel is still reiBOT (UNLP).
  - Design 6: rows in the new order (all project panels stay dark).
  - Screen sizes 1: both phones lose «Germinator note», «Tareas Hogar note text», «Centro de Estudiantes note» and gain «FAU tiles», «FAU chips»; 360x640 loses «Turnero note». Screen sizes 3: «the Tareas Hogar repository link … is shown alone» (the «, without the note text» is gone) at all nine sizes. Screen sizes 4 loses «the Tareas Hogar note shows whole». Screen sizes 6 loses the four notes and gains «FAU tiles», «FAU chips».
  - Delivery 8 gains «FAU technical support» (no link). Delivery 11 loses the four notes and gains «FAU checklist», «FAU chips», «FAU tiles», «FAU photo», «FAU photo's callout».
  - Leadership lessons 1: label «UNLP · CEFI · 2023–2024» in both languages, the new lead of S15, no place step. Leadership lessons 7 loses the «Centro de Estudiantes note» rows.
- Unchanged scenarios whose meaning now includes this feature, and which must keep passing: Navigation 1 (sixteen panels in the new order), Navigation 6 (contrast, the FAU panel included), Navigation 7 (`#turnero` and `#fau` keep their addresses), Design 4 and 5 (the FAU photo is not a screenshot button), Design 7 (chapter colours), Language 1 and 2 (every FAU string in the page language), Language 4 (same order in English), Screen sizes 2 and 4 (FAU tiles and chips show on tablets and desktops once they are in `PHONE_DROPS`), Contact and facts 3 and 4, Pyzza panel 2 (its label is already in format).
- Not in Gherkin, checked in QA: that the FAU photo goes on top on phones, the panel fitting one screen at every size with tighter spacing on 360x640, the work-order look of the sample, that leads read polished, that each union is spelled out once. jsdom lays nothing out.
- QA: `qa/online-cv.md` — new Flow 23 (the FAU panel at every size and in both languages) and Flow 24 (the labels of every panel, the unlabelled panels, the leads' facts); Flows 1, 3, 4, 9, 10, 13, 17, 19 and 22 updated (order, dark range, the bar over Turnero and over education/contact, "Ver proyectos", print without notes and with the FAU pieces, FAU without link, FAU photo not enlarged, what drops by size, the CV's FAU entry, the Student Union label, lead and no note).

### Traceability (@s ↔ test)

- S1: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1; QA Flow 24
- S2: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 1, 12; QA Flow 1
- S3: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 12; QA Flow 1
- S4: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 1, 2, 4, 6; QA Flow 23
- S5: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1, 4, 5, 6, 7; QA Flow 4, Flow 24
- S6: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 9, Flow 23
- S7: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 11; QA Flow 4
- S8: `acceptance/generated/design.acceptance.test.ts` — Design 6; QA Flow 3
- S9: `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1; `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 8; QA Flow 17, Flow 23
- S10: `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1; `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 7; QA Flow 17, Flow 22
- S11: `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 3; QA Flow 17
- S12: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 8, 9; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 4; QA Flow 23
- S13: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 10; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 6; QA Flow 17, Flow 23
- S14: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1
- S15: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1; QA Flow 22
- S16: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 7; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1; QA Flow 22
- S17: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1, 2, 3; QA Flow 24
- S18: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1, 3, 4
- S19: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 2
- S20: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1; QA Flow 23
- S21: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 1
- S22: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 10, 11; QA Flow 24
- S23: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 4, 5; `acceptance/generated/design.acceptance.test.ts` — Design 6; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 7; QA Flow 24
- S24: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 6, 8, 9; QA Flow 24
- S25: `acceptance/generated/panel-format.acceptance.test.ts` — Panel format 3, 6; `tests/core/panels.test.mjs` (the format test of R31)
- S26: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 1, 7; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 8; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 6, 7; QA Flow 23
- S27: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 1
- S28: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 2, 3
- S29: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 4
- S30: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 6, 10; QA Flow 23
- S31: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 4, 5
- S32: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 7, 12, 13; QA Flow 19, Flow 23
- S33: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 8, 9, 10; QA Flow 23
- S34: `acceptance/generated/fau-panel.acceptance.test.ts` — FAU panel 11, 12, 13; QA Flow 19

## core
**Allowed edits**: `src/core/panels.mjs`, `tests/core/`, `cv.html`, `cv.pdf`, `src/ui/render.mjs` (only so the page still renders without the removed place and note fields, e.g. panel.note?.[language]; ui owns the rest of the file), `tests/ui/render.test.mjs` (only the expectations the data changes break: Turnero's chapter unlp, the panel order, the Tareas Hogar note test and the Student Union place; ui owns the rest)
**Rules**: S1, S2, S3, S5, S14, S15, S17–S25, S26–S32 (the data), S34 (the CV).
- `PANELS` in the D4 order: hero, bdd-pipeline, neurohogar, proyectos, ventiladores, turnero, reibot, cinema, curso-inicial, leadership, fau, friends, pizzas, conocimientos, formacion, contacto. Ids do not change (R18).
- Labels (`eyebrow`) of the R31 table in both languages (S18–S21), the archnas half (`nas.eyebrow`) included; Turnero's `chapter` becomes `'unlp'` (S23).
- No `place` and no `note` on any project panel (S22). Their facts go into the leads (S22, D9, D10), polished (D5); Panel format 11 checks these fragments, case-exact: Turnero "Centro de Estudiantes de Derecho (CED)", "producción" / "Law School Student Union (CED)", "production"; Tareas Hogar "evidencia", "TDAH", "autismo", "altas capacidades", "AGPL-3.0" / "evidence", "ADHD", "autism", "giftedness", "AGPL-3.0"; Germinator "distribuida", "Edge + IoT" / "distributed", "Edge + IoT"; reiBOT, Cinema CEFI, Curso Inicial "Centro de Estudiantes de la Facultad de Informática (CEFI)" / "Computer Science School Student Union (CEFI)"; Cinema also "Sala CEFI" / "CEFI room"; Restobar Friends "La Plata". The Student Union lead is S15 verbatim; its label "UNLP · CEFI · 2023–2024" in both languages. Each lead stays short (R14 fit is checked by ui with `npm run fit`).
- `formacion` and `contacto` lose their `eyebrow` (S24); titles stay.
- `fau` (S26–S31, from the sample `tmp/fau-sample/src/core/panels.mjs`, with D10's English lead): title, label, lead of S27; a checklist titled "Trabajo realizado" / "Work done" with the five rows of S28; `tags` the five chips of S29; the photo `fau-photocopy.webp` with the description and callout of S30; four tiles of S31 (name in both languages; the icon is ui's). No `link`, no "Samba", no count of machines (S32): the old `tags` Samba/Plotters/… and `tagsLabel` go.
- Tests in `tests/core/`: the R31 format test of S25 (every project label, archnas included, both languages: three parts joined by " · ", the first the panel's own chapter name — Software, Hardware, UNLP, Gastronomía / Food —, the second one of CED, CEFI, CEFAU, Proyecto propio / My own project, Negocio propio / My own business, Negocio familiar / Family business, the third `YYYY` or `YYYY–YYYY` with an en dash and the first year earlier; hero, conocimientos, formacion and contacto have no `eyebrow`); no project has `place` or `note`; the panel order; the FAU data; no "Samba" in `panel('fau')` and no digits outside its label; replace the R29 test of the Student Union place.
- `cv.html` (S34, D18): the FAU entry rewritten. Its title names the copy centre of the "Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU)" (FAU panel 11 checks that text in the title, case-exact); its bullets state the checklist's work, polished, so the entry names, case-exact: "SATA", "sistemas operativos", "pasta térmica", "gabinetes", "conexiones de red", "Ethernet", "atención al público", "servidor de archivos", "plotters"; no "Samba", no digit outside its date badge and no number word ("dos", "siete"…); its Samba chip goes (the skills section's stays: cv.html then names Samba only there, and cv.pdf once). Nothing else in the CV changes (D16). Then `npm run build:cv` and `npm run check:cv` (read `CODING_STANDARDS.md` first); `cv.pdf` stays two A4 pages.
**Reuses**: `t`, `site`, `tech` in `panels.mjs`; `scripts/build-cv.mjs`, `scripts/check-cv.mjs`; the `presidencyEntry` helper shape in `tests/core/cv.test.mjs`.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Features to connect**: `features/panel-format.feature` and `features/fau-panel.feature` (new); `features/navigation.feature`, `features/design.feature`, `features/screen-sizes.feature`, `features/delivery.feature` and `features/leadership-lessons.feature` (changed rows), all listed in `docs/pipeline/pendientes.txt`.
**New steps** (one handler per shape in `acceptance/steps/index.ts`; pieces in `acceptance/steps/pieces.ts`):
- `both halves of the archnas and fan controller panel are labelled "<label>"` (every `.kicker, .eyebrow` in `#ventiladores`, two of them, each reading the label).
- `every project panel label has three parts joined by " · "`; `the first part of every project panel label is the name of the panel's own chapter` (the chapter's name in the page language, from the panel's `chapter`: software → Software, hardware → Hardware, unlp → UNLP, food → Gastronomía / Food); `the second part of every project panel label is one of "<where>"` (the comma-separated list); `the third part of every project panel label is a four-digit year, or two such years joined by an en dash with the first earlier than the second`. "Every project panel label" is every label rendered in the twelve project panels, both `#ventiladores` halves included, read from the page.
- `the <panel> panel's label has the colour of the <chapter> chapter` (each label's `.chapter` mark has `data-chapter` of that chapter and the computed colour of that chapter's mark elsewhere; for archnas and fan controller every label in the panel).
- `the <panel> panel comes into view` (as «the seventh panel comes into view», by panel name); `the progress bar takes the colour of the <chapter> chapter`; `the progress bar takes the theme accent` (no `--bar` set, so the bar keeps the accent).
- `the <panel> panel has no label` (no `.kicker, .eyebrow` and no `.chapter` in it).
- `the skills panel has one heading and takes its accessible name from it` (one `h1`–`h6` in `#conocimientos`, and its `aria-labelledby` points to it).
- `the <panel> panel has no place line and no note line` (no `.place`, `.note` or `.note-text` in the panel).
- `the <panel> panel's lead names "<fact>"` (whitespace-normalised `.lead` text includes the fact, case-exact; may share a handler with «… lead reads»).
- `the FAU checklist is titled "<heading>"`; `the FAU checklist has 5 rows`; `row <position> of the FAU checklist reads "<row>"` (the checklist is a list with a heading in `#fau`; ui chooses the markup, the handler reads the list items' text).
- `the <piece> read, in order, "<items>"` with pieces «FAU chips» and «FAU tiles» (each item's visible-or-sr text, comma-separated; the tile's text is its name, not the icon).
- `every FAU tile has an SVG icon`.
- `the FAU photo is captioned "<callout>" and described as "<description>"` (an `img` with that `alt` inside a `figure` whose `figcaption` reads the callout); `the FAU photo is not a button that enlarges it` (no `[data-role="zoom"]` and no `button` around it).
- `the FAU technical support panel states no count of machines` (in `#fau`, no digit outside the label and no number word dos/tres/cuatro/cinco/seis/siete/ocho/nueve/diez / two…ten, whole words).
- `the page names "<word>" only in the skills panel` (the rendered text of every panel but `#conocimientos` lacks the word; the skills panel has it).
- `screen readers get the FAU lead, checklist, chips and four tiles` and `screen readers get the FAU photo's description and its callout` (in the accessibility tree at that size, as `pieceInAccessibilityTree` reads it).
- `the title of the FAU entry of cv.html names "<text>"`; `the FAU entry of cv.html names "<claim>"`; `the FAU entry of cv.html does not name "<text>"`; `the FAU entry of cv.html states no count of machines` (no digit outside `.date-badge`, no number word); `cv.html names "<word>" only in its skills section`; `cv.pdf says what the FAU entry of cv.html says` (extend the pizza/presidency handler); `cv.pdf names "<word>" once`. The FAU entry is the `.card` whose `.entry-title` contains "(CEFAU)" (its title text changes, so `CV_ENTRIES` cannot key it by the whole title).
- `the Tareas Hogar repository link <address> is shown alone` replaces «… shown alone, without the note text» (the link is shown and its block holds no other text).
- New pieces: «FAU tiles», «FAU chips», «FAU lead», «FAU checklist», «FAU photo», «FAU photo's callout» (`is shown`, `is not shown`, `is still read by screen readers`, `is printed`); «icon of every FAU tile» (`is hidden from screen readers`). Selectors follow ui's markup.
- Reused: `I open the portfolio in <language>`, `I open the portfolio with no stored language`, `the screen is <size>`, `I open the printable CV`, `the <panel> panel's title reads`, `the <panel> panel's label reads`, `the <panel> panel's lead reads`, `the <piece> is shown`, `cv.pdf is two A4 pages`, `I activate the hero link "…"`, `the <panel> panel is in view and the address ends in <hash>`, `panel <position> is the <panel> panel`.
**Notes**: `PANEL_IDS` must follow the D4 order (Navigation 1 reads `PANEL_ORDER` from it). `PHONE_DROPS` loses «Germinator note», «Tareas Hogar note text», «Centro de Estudiantes note» and gains «FAU tiles», «FAU chips»; `SHORT_PHONE_DROPS` loses «Turnero note»; remove the four note pieces, `noteText` and «the Tareas Hogar note shows whole». Remove each feature from `docs/pipeline/pendientes.txt` once its generated test passes.

## ui
**Allowed edits**: `src/ui/render.mjs`, `src/ui/styles.css`, `tests/ui/`, `e2e/online-cv.mjs` (only the expectations this feature changes: Flow 3 dark range from bdd-pipeline, Flow 4 "Ver proyectos" to #bdd-pipeline, the Tareas Hogar note checks, the notes in the Flow 9 print list and the Flow 17 drop lists, the FAU tiles and chips in the phone drops, the Student Union place and note; qa owns Flows 23 and 24 and the rest), `docs/pipeline/pendientes.txt` (remove the features once their generated tests pass)
**Visible behavior**: `qa/online-cv.md` (Flows 23 and 24 new; Flows 1, 3, 4, 9, 10, 13, 17, 19, 22 updated).
**Rules**: S4, S5, S6, S9, S10, S11, S12, S13, S16, S23, S24, S26, S30, S31, S33. Redo the approved sample `tmp/fau-sample/` (the `bench` function of its `src/ui/render.mjs` and the CSS appended at the end of its `src/ui/styles.css`; screenshots `tmp/fau-desktop.png`, `tmp/fau-mobile.png`) with tests.
- `#fau` is a work order beside the photo: label, title, lead, the checklist under its heading, the chips, the four tiles each with a decorative inline SVG icon (`aria-hidden="true"`) and its name; the photo in a `figure` with the callout as its `figcaption` and the alt of S30, not zoomable. No link.
- Phones (below 720px): photo on top, tiles and chips off the picture but still read (the `.sr-only` way, not `display: none`, R25). Tablets (768x1024): nothing drops — the sample's 960px breakpoint for tiles and chips must move down to the phone one (D14). 360x640: nothing else drops; tighten spacing (the sample overflows by 16px there).
- Print (R7): checklist, chips, tiles, photo and callout.
- Remove the place and note rendering and their CSS (`.work .place`, `.work .note`, `.feature .note`, `#turnero .note`, the phone/short-phone rules for the notes); the Tareas Hogar repository link shows alone at every size, outside any note, keeping its 44px target. No `.note` and no `.place` remain in project panels.
- Turnero's label takes the UNLP chapter colour through `data-chapter` (its own `#turnero` palette for the rest stays dark, R20). Education and contact render no label (no `.kicker`), so `paintProgress` leaves the theme accent there; skills keeps its `h2` title.
**Reuses**: `work`, `label`, `chips`, `image`, `h`, `svg` in `src/ui/render.mjs`; the `.sr-only` pattern and the phone, short-phone and print blocks of `styles.css`.
**Notes**: `tests/ui/render.test.mjs`: the chapter test (Turnero `unlp`; formacion and contacto have no label), the progress bar test (line 215 uses `#formacion .kicker`, which no longer exists), the Tareas Hogar note test, the Student Union CSS test that names `#leadership .note`. Check with `npm run fit` (both languages, every R14 size) and `npm run shot` before handing over.
