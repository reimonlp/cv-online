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

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
