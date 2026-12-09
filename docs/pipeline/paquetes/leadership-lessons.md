# Package: leadership-lessons

This package adds the open classes the author taught to the Student Union panel (`#leadership`). There are two courses, each a linked heading over a row of screenshots taken from the recorded classes:

- **Fullstack workshop with React:** 5 classes in 2023, playlist `PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym`.
- **Computer Organization (COC) practice classes:** 3 classes for the 2025 intake, playlist `PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_`.

The lead gains one line with the real view count.

Product intent: the CV must persuade the reader that the author programs and designs well. For work that cannot be shown live, it does so with real numbers and proof the reader can check (memory "sell the apps").

The approved visual direction is the sample `tmp/franja/sample.diff`, which passed the design gate with the user's «si». Its assets are the cropped frames in `tmp/franja/assets/` (`clase-*.webp` plus their `-640` copies), cut from `tmp/franja/crops/`. Its screenshots are `tmp/franja/v1-desk.png`, `v1-tab.png`, `v1-phone.png` and `v1-small.png`. Implementation roles redo the sample with tests; the sample itself is not committed.

After D11–D13 the orchestrator adjusted the sample in `tmp/franja/sample-v2.diff`. It has the 2023–2024 label and the 2023 meta lines. Tablets show everything, with a shorter photo framed at 30 %. Phones show the frames as 44px buttons; on 360x640 the photo is shorter and the card tighter. Screenshots are `tmp/franja/v2-desk.png`, `v2-tab.png`, `v2-phone.png` and `v2-small.png`. The fit check passes all 16 combinations. Implementation roles follow v2.

## Verified facts

The facts below come from YouTube (yt-dlp) on 2026-12-09, channel "Franja Morada Informática UNLP".

**Fullstack workshop with React**, uploaded 2023-11-03 to 2023-11-29:

| Class | Video | Views | Duration |
|---|---|---|---|
| 1 de 5 | `vyeUccPWMwM` | 574 | 2:06:05 |
| 2 de 5 | `pp2qKASftKI` | 224 | 1:55:10 |
| 3 de 5 | `yPtEoFIC6C4` | 136 | 2:18:13 |
| 4 de 5 | `tPn9IvK8_dM` | 132 | 2:21:21 |
| 5 de 5 | `VRibAnxF94c` | 277 | 1:41:38 |

Total: 1,343 views and 10 h 22 min.

**COC practice classes**, uploaded 2025-02-17 to 2025-02-19:

| Class | Video | Views | Duration |
|---|---|---|---|
| Representing numbers | `7rXkOk3edOo` | 567 | 1:39:26 |
| Logic gates and masks | `IBF4Bq5fPfM` | 607 | 45:15 |
| Peripherals | `QeRxfHdOSuE` | 1,002 | 35:57 |

Total: 2,176 views and about 3 h.

Both courses together have 3,519 views.

**Recording dates (checked 2026-12-09 on the frames):**

| Course | Evidence | Recorded |
|---|---|---|
| Workshop | Windows clock in the frames | 28/10/2023 to 8/11/2023 |
| COC "Representing numbers" | Windows clock in the frames | 22/2/2023 |
| COC, all three classes | the sheets they use are titled "Curso de Ingreso 2023" | February 2023 |

The COC videos were uploaded in February 2025, two years after the classes. Both courses therefore predate the 2024 presidency.

**Frames:** frames showing the Zoom chat with student names, document numbers or the "No seguro" chat demo were rejected. The kept frames are cropped to their content, without the Zoom bar or the Windows taskbar.

**Against the CV (checked 2026-12-09):** `cv.html` dates the presidency 2024 and does not mention the classes. Of the technologies the sample names (React, Express, HTML/CSS, Git, WebSocket, socket.io), Git, WebSocket and socket.io are not in `cv.html`.

## Decisions

- D1 (2026-12-09, analyst): The two playlist URLs join the R5 list of public links. The course titles are the anchors and open in a new tab without access to the opener, so the page has 9 links that lead outside the site instead of 7. Why: the playlists are public, R5 lists every public link, and the approved sample links the headings.
- D2 (2026-12-09, analyst): There is no embedded YouTube player and nothing is fetched from YouTube. The frames are self-hosted files. Why: R8.
- D3 (2026-12-09, analyst): The nine class frames can be enlarged. Each one is an R17 button "Ampliar captura: <description>" that opens the viewer with all of R17's behaviour, has a touch target of at least 44 by 44 pixels, and has a focus ring (R10). Why: the approved sample makes them zoomable, and R10 applies to every control.
- D4 (2026-12-09, analyst): The count is fixed text, "más de 3.500 vistas" / "over 3,500 views", and is never fetched. Why: R8. The verified total is 3,519, and view counts only grow.
- D5 (2026-12-09, analyst): Print (R7) shows both course headings, the nine thumbnails with their captions, and the panel's chips and note. A4 is narrower than 960px, but the screen-size trimming of the sample does not apply to print. Why: R7 says print is not a screen size.
- D6 (2026-12-09, analyst): At every size, screen readers get both course headings with their links and meta, and each frame's description and caption (R25).
- D7 (2026-12-09, analyst): `#leadership` keeps its address, its place in the order and its title (R18, R4). It stays dark in both themes (R20), and the new text meets 4.5 to 1 (R11). Why: the feature only adds content to an existing panel.
- D8 (2026-12-09, analyst): The workshop comes first and the COC practice classes second. Why: this is chronological and matches the approved sample.
- D9 (2026-12-09, analyst): The copy is the approved sample's: the lead sentence, course titles, meta lines, captions and descriptions in both languages, except where an answer below changes it. Technology captions such as "Git" and "socket.io" are code-like text and are not translated (R1). Why: the user approved the sample at the design gate.
- D10 (2026-12-09, user, Q1): «Agregar una línea al CV (Recommended)». The presidency entry in `cv.html` gains one line with the two courses, their technologies (Git, HTML/CSS, WebSocket, socket.io, Express, React) and the view count, with no links. `cv.pdf` is regenerated and stays two A4 pages, and `npm run check:cv` passes.
- D11 (2026-12-09, user, Q2): «Etiqueta 2023–2024». The label becomes "UNLP · Facultad de Informática · 2023–2024" ("UNLP · Computer Science School · 2023–2024"), and the place stays "Presidencia · 2024". The meta lines use the recording years: "5 clases · 10 h · 2023" and "3 prácticas · ingreso 2023" ("3 practice classes · 2023 intake"). The CV line dates both courses 2023.
- D12 (2026-12-09, user, Q3): «En tablets se ve todo». On tablets (768x1024) nothing drops: the chips, the note and the thumbnail captions show, and the team photo gets shorter to make room. Only phones drop the chips, the note and the captions, and screen readers, print and the viewer keep them.
- D13 (2026-12-09, user, Q4): «Mostrarlas siempre». The nine thumbnails are visible and can be enlarged at every size, including 360x640, with touch targets of at least 44 by 44 pixels. The team photo gets shorter on phones to make room. The class frames count among the screenshots that never drop.

## Log

- L1 (2026-12-09): the original user request, the whole sequence, verbatim:
  1. «durante mi pasaje por la facultad y franja morada, grabe unos videos q se subieron a youtube. 5 eran de un taller a distancia sobre fullstack y otros 3 clases de conceptos de organizacion de computadoras https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ quiero q saques multiples caputas de cada video y luego nos quedemos con las mejores para agregar contenido a mi gestion como presidente»
  2. «de los de coc, solo las practicas»
  3. «elijamos las mejores, las q no tengan problemas graves» (9 frames kept: git branches, git flow, CSS boxes, WebSocket diagram, socket.io server, binary to decimal, logic gates, NAND, terminal memory)
  4. «agregalas al panel de presidente con el bdd»
  5. Design gate approval of the sample (`tmp/franja/sample.diff`): «si».
- L2 (2026-12-09): the answers to the analyst's questions, verbatim:
  - Q1: «Agregar una línea al CV (Recommended)»
  - Q2, first answer: «los videos son del 2023 y 2024, los subieron mas tarde o quizas los retocaron». The orchestrator checked the frames and found both courses recorded in 2023. Re-asked, the user answered «Etiqueta 2023–2024».
  - Q3: «En tablets se ve todo»
  - Q4: «Mostrarlas siempre»

## Specs

- **S1** (§3): «Centro de Estudiantes (with the two courses the author taught and their nine class frames; the rules are R29)»
- **S2** (§4 R5): «and the two YouTube playlists of the classes taught (R29): youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym (Fullstack workshop with React) and youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ (Computer Organization). The page therefore has 9 links that lead outside the site. The playlists' anchors are the course titles.»
- **S3** (§4 R7): «The Student Union panel prints both course headings with their meta lines, the nine class frames with their captions, and its chips and note.»
- **S4** (§4 R17): «the nine class frames of the Student Union panel (R29)»
- **S5** (§4 R18): «`#leadership` (Centro de Estudiantes, which keeps its address and its title when it gains the classes taught, R29)»
- **S6** (§4 R24): «public links (R5), app screenshots and the nine class frames (R17, R29) never drop.»
- **S7** (§4 R24): «the Student Union chips, note and the captions under the class frames (the frames and the course links stay, R29)»
- **S8** (§4 R24): «(the Student Union class frames stay visible and enlargeable, R29)»
- **S9** (§4 R24): «The Student Union panel also drops nothing on tablets: its chips, note and the class frame captions show, and the team photo gets shorter to make room (R29).»
- **S10** (§4 R25): «so do the Student Union chips, note and class frame captions where they are trimmed (R29)»
- **S11** (§4 R29): «The Student Union panel (`#leadership`) gains the open classes the author taught, recorded and published on YouTube. It keeps its address, its place in the order and its title "Centro de Estudiantes" / "Student Union" (R4, R18), stays dark in both themes (R20), its new text meets R11 and it fits one screen at every R14 size in both languages.»
- **S12** (§4 R29 Label and place): «- **Label and place**: the label reads "UNLP · Facultad de Informática · 2023–2024" / "UNLP · Computer Science School · 2023–2024" (the classes were recorded in 2023, the presidency is 2024); the place stays "Presidencia · 2024" / "President · 2024".»
- **S13** (§4 R29 Lead): «- **Lead**: "Hacía y vendía pizzas veganas en La Plata, con quesos vegetales propios: Paparella de papa, mozzarella de girasol y queso de maní. Para ponerles precio sin adivinar, programé Pyzza!." / "I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own: potato Paparella, sunflower mozzarella and peanut cheese. To price them without guessing, I built Pyzza!."»
- **S14** (§4 R29 Courses): «- **Courses**: two, in this order (chronological): "Taller Fullstack con React" / "Fullstack workshop with React", meta "5 clases · 10 h · 2023" / "5 classes · 10 h · 2023", and "Organización de Computadoras" / "Computer Organization", meta "3 prácticas · ingreso 2023" / "3 practice classes · 2023 intake". Each course is a heading whose title is a public link (R5) to its playlist, opening in a new tab without access to the opener, followed by " · " and its meta; under it, a row of its class frames. There is no embedded player and nothing is fetched from YouTube (R8): the frames are self-hosted files.»
- **S15** (§4 R29 Frames): «- **Frames**: nine, each a button "Ampliar captura: <description>" with all of R17's behaviour, a touch target of at least 44 by 44 pixels and a visible focus ring (R10), with its caption under it. Workshop: "Ramas de git dibujadas en clase" / "Git branches drawn in class", caption "Git"; "Del archivo al repositorio: stage, commit y push" / "From file to repository: stage, commit and push", caption "Commits"; "HTML y CSS con el resultado al lado" / "HTML and CSS with the result beside it", caption "CSS"; "Upgrade de HTTP a WebSocket entre cliente y servidor" / "HTTP upgraded to WebSocket between client and server", caption "WebSocket"; "Servidor de chat con Express y socket.io, comentado línea por línea" / "Chat server with Express and socket.io, commented line by line", caption "socket.io". COC: "Binario a decimal: cada bit por su potencia de 2" / "Binary to decimal: each bit times its power of 2", caption "Binario" / "Binary"; "Tablas de verdad de las compuertas lógicas" / "Truth tables of the logic gates", caption "Compuertas" / "Gates"; "AND, OR y NOT hechas solo con NAND" / "AND, OR and NOT built only from NAND", caption "NAND"; "Memoria que necesita una terminal, en bits y bytes" / "Memory a terminal needs, in bits and bytes", caption "Memoria" / "Memory". Captions such as "Git" and "socket.io" are code-like text and are not translated (R1). Frames showing the Zoom chat with student names or document numbers are never used; the kept frames are cropped to their content.»
- **S16** (§4 R29 Screen sizes): «- **Screen sizes**: the nine frames are visible and can be enlarged at every size, including the short phone (360x640), and never drop (R24). The team photo gets shorter on tablets and phones to make room. Phones (360x640 and 390x844) drop the chips, the note and the frame captions; tablets (768x1024) and desktops drop nothing, so on a tablet the chips, the note and the captions show. Screen readers, print and the viewer keep everything (R7, R25): at every size screen readers get both course headings with their links and meta, and each frame's description and caption.»
- **S17** (§4 R30): «The presidency entry of `cv.html` gains one line with the two courses, dated 2023, their technologies (Git, HTML/CSS, WebSocket, socket.io, Express, React) and the view count, with no links. For example: "Di dos cursos abiertos grabados en el canal de la agrupación (2023): un taller de fullstack con React (Git, HTML/CSS, WebSocket, socket.io, Express) y tres prácticas de Organización de Computadoras para el ingreso, con más de 3.500 vistas." `cv.pdf` is regenerated from `cv.html` with `npm run build:cv`, stays two A4 pages and `npm run check:cv` passes; nothing else in the CV changes, and R6 stays as it is.»
