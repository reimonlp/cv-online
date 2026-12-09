# Package: leadership-lessons

This package adds the open classes the author taught to the Student Union panel (`#leadership`). There are two courses, each a linked heading over a row of screenshots taken from the recorded classes:

- **Fullstack workshop with React:** 5 classes in 2023, playlist `PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym`.
- **Computer Organization (COC) practice classes:** 3 classes for the 2025 intake, playlist `PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_`.

The lead gains one line with the real view count.

Product intent: the CV must persuade the reader that the author programs and designs well. For work that cannot be shown live, it does so with real numbers and proof the reader can check (memory "sell the apps").

The approved visual direction is the sample `tmp/franja/sample.diff`, which passed the design gate with the user's «si». Its assets are the cropped frames in `tmp/franja/assets/` (`clase-*.webp` plus their `-640` copies), cut from `tmp/franja/crops/`. Its screenshots are `tmp/franja/v1-desk.png`, `v1-tab.png`, `v1-phone.png` and `v1-small.png`. Implementation roles redo the sample with tests; the sample itself is not committed.

After D11–D13 the orchestrator adjusted the sample in `tmp/franja/sample-v2.diff`. It has the 2023–2024 label and the 2023 meta lines. Tablets show everything, with a shorter photo framed at 30 %. Phones show the frames as 44px buttons; on 360x640 the photo is shorter and the card tighter. Screenshots are `tmp/franja/v2-desk.png`, `v2-tab.png`, `v2-phone.png` and `v2-small.png`. The fit check passes all 16 combinations. v2 is superseded by v3.

The user then asked for better-looking frames and captions («podes mejorar ese diseño? quedaron medio feas las capturas y sus paratextos») and approved the result, `tmp/franja/sample-v3.diff`, with «si». Each course is a card. Its heading has the title as the link, followed by the meta on the right in small capitals. The " · " between them is read by screen readers but not shown. The ↗ after the title is CSS-generated and has no text alternative. Each row is a list of figures that fills its width. Every frame is cropped to 16:10 with rounded corners and a shadow. Its caption is the figcaption, laid over a dark band along the lower edge of the frame. Screenshots are `tmp/franja/v3-desk.png`, `v3-1280.png`, `v3-tab.png`, `v3-phone.png` and `v3-small.png`. The fit check passes all 16 combinations. Implementation roles follow v3.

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
- L3 (2026-12-09): the redesign of the frames and captions, verbatim: «podes mejorar ese diseño? quedaron medio feas las capturas y sus paratextos», then approval of sample v3 (`tmp/franja/sample-v3.diff`): «si».
- L4 (2026-12-09): approval of the scenarios and the QA procedure (`features/leadership-lessons.feature`, the rows in delivery, screen-sizes, design and language, and `qa/online-cv.md` Flow 22 and the updated flows): «si».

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
- **S13** (§4 R29 Lead): «- **Lead**: "El equipo con el que ganamos la elección y asumí la representación estudiantil en la Facultad de Informática. También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas." / "The team we won the election with, when I took on student representation at the Computer Science School. I also taught open classes, recorded on the group's channel: over 3,500 views."»
- **S14** (§4 R29 Courses): «- **Courses**: two, in this order (chronological): "Taller Fullstack con React" / "Fullstack workshop with React", meta "5 clases · 10 h · 2023" / "5 classes · 10 h · 2023", and "Organización de Computadoras" / "Computer Organization", meta "3 prácticas · ingreso 2023" / "3 practice classes · 2023 intake". Each course is a heading whose title is a public link (R5) to its playlist, opening in a new tab without access to the opener, followed by " · " and its meta; under it, a row of its class frames. There is no embedded player and nothing is fetched from YouTube (R8): the frames are self-hosted files.»
- **S15** (§4 R29 Frames): «- **Frames**: nine, each a button "Ampliar captura: <description>" with all of R17's behaviour, a touch target of at least 44 by 44 pixels and a visible focus ring (R10), with its caption under it. Workshop: "Ramas de git dibujadas en clase" / "Git branches drawn in class", caption "Git"; "Del archivo al repositorio: stage, commit y push" / "From file to repository: stage, commit and push", caption "Commits"; "HTML y CSS con el resultado al lado" / "HTML and CSS with the result beside it", caption "CSS"; "Upgrade de HTTP a WebSocket entre cliente y servidor" / "HTTP upgraded to WebSocket between client and server", caption "WebSocket"; "Servidor de chat con Express y socket.io, comentado línea por línea" / "Chat server with Express and socket.io, commented line by line", caption "socket.io". COC: "Binario a decimal: cada bit por su potencia de 2" / "Binary to decimal: each bit times its power of 2", caption "Binario" / "Binary"; "Tablas de verdad de las compuertas lógicas" / "Truth tables of the logic gates", caption "Compuertas" / "Gates"; "AND, OR y NOT hechas solo con NAND" / "AND, OR and NOT built only from NAND", caption "NAND"; "Memoria que necesita una terminal, en bits y bytes" / "Memory a terminal needs, in bits and bytes", caption "Memoria" / "Memory". Captions such as "Git" and "socket.io" are code-like text and are not translated (R1). Frames showing the Zoom chat with student names or document numbers are never used; the kept frames are cropped to their content.»
- **S16** (§4 R29 Screen sizes): «- **Screen sizes**: the nine frames are visible and can be enlarged at every size, including the short phone (360x640), and never drop (R24). The team photo gets shorter on tablets and phones to make room. Phones (360x640 and 390x844) drop the chips, the note and the frame captions; tablets (768x1024) and desktops drop nothing, so on a tablet the chips, the note and the captions show. Screen readers, print and the viewer keep everything (R7, R25): at every size screen readers get both course headings with their links and meta, and each frame's description and caption.»
- **S17** (§4 R30): «The presidency entry of `cv.html` gains one line with the two courses, dated 2023, their technologies (Git, HTML/CSS, WebSocket, socket.io, Express, React) and the view count, with no links. For example: "Di dos cursos abiertos grabados en el canal de la agrupación (2023): un taller de fullstack con React (Git, HTML/CSS, WebSocket, socket.io, Express) y tres prácticas de Organización de Computadoras para el ingreso, con más de 3.500 vistas." `cv.pdf` is regenerated from `cv.html` with `npm run build:cv`, stays two A4 pages and `npm run check:cv` passes; nothing else in the CV changes, and R6 stays as it is.»

## Artifacts

- Gherkin: `features/leadership-lessons.feature` (S1, S2, S4, S5, S6, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17); `features/delivery.feature` (S2, S3); `features/screen-sizes.feature` (S6, S7, S10); `features/design.feature` (S4, S11); `features/language.feature` (S15).
- `features/leadership-lessons.feature` is new: Leadership lessons 1–11. Their `@s` tags are this package's S#.
- **S13 in `## Specs` quoted the wrong lead** (the Pyzza! lead, copied by mistake; the orchestrator fixed it). The lead is the one of R29 in `docs/spec.md` and of the sample: "El equipo con el que ganamos la elección y asumí la representación estudiantil en la Facultad de Informática. También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas." / "The team we won the election with, when I took on student representation at the Computer Science School. I also taught open classes, recorded on the group's channel: over 3,500 views." Leadership lessons 1 asserts it. This role does not edit `## Specs`; the orchestrator should fix S13.
- The other features change rows and comments only, and keep the `@s` tags of their own packages: Delivery 1 gains the two playlist rows (Centro de Estudiantes); Delivery 8 says 9 links instead of 7; Delivery 11 (printed) gains «Centro de Estudiantes course headings», «Centro de Estudiantes class frames», «captions under the Centro de Estudiantes class frames», «Centro de Estudiantes chips» and «Centro de Estudiantes note». Screen sizes 1 gains «Centro de Estudiantes chips», «Centro de Estudiantes note» and «captions under the Centro de Estudiantes class frames» on both phones; Screen sizes 6 (360x640, still read by screen readers) gains the same three. Design 8 gains «Centro de Estudiantes | 9» (30 screenshot buttons in all). Language 7 gains «Centro de Estudiantes | Git» and «Centro de Estudiantes | socket.io».
- Unchanged scenarios whose meaning now includes the panel's new content, and which must keep passing: Screen sizes 2 (every public link and every app screenshot, the two playlists and the nine class frames included, is shown at every size), Screen sizes 4 (tablets and desktops hide nothing that drops on phones, the Student Union pieces included), Design 4 and 5 (every app screenshot, the class frames included, is a button «Ampliar captura: …» / «Enlarge screenshot: …»; the team photo is not), Design 6 (Centro de Estudiantes stays dark in the light theme), Navigation 5 (every control, the frames and course links included, has a 44-pixel touch target), Navigation 6 (contrast), Navigation 7 and 12 (`#leadership` keeps its address and place), Delivery 3 (nothing fetched from outside, so nothing from YouTube), Contact and facts 3 (every technology the page names is in `cv.html`).
- What drops at 844x390 is not in Screen sizes 1 (only the terminal drops there); Leadership lessons 7 says the Student Union chips, note and captions show on the tablet and on the landscape phone.
- QA: `qa/online-cv.md` — new Flow 22 (the Student Union panel at every size and in both languages: label, lead, the two course rows, the frame crops, the playlists in a new tab, the viewer, focus order and ring, what drops on phones and shows on tablets, the shorter photo, the fit, contrast, the accessibility tree, print); Flows 2, 6, 9, 10, 13, 17 and 19 updated (untranslated captions, 44-pixel frames on phones, what prints, the two playlists among the links in page order, 30 screenshots, what drops by size, the CV line). Layout, the photo's height and framing, the crop, contrast and the fit are checked there; jsdom lays nothing out.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 2
- S2: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 2; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 1, 8; QA Flow 10, Flow 22
- S3: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 11; QA Flow 9, Flow 22
- S4: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 3, 4; `acceptance/generated/design.acceptance.test.ts` — Design 4, 5, 8; QA Flow 13
- S5: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 7, 12
- S6: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 5; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 2
- S7: `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 1; QA Flow 17, Flow 22
- S8: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 4, 5
- S9: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 7; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 4; QA Flow 22
- S10: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 8; `acceptance/generated/screen-sizes.acceptance.test.ts` — Screen sizes 6; QA Flow 17, Flow 22
- S11: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1; `acceptance/generated/design.acceptance.test.ts` — Design 6; `acceptance/generated/navigation.acceptance.test.ts` — Navigation 6; QA Flow 7, Flow 22
- S12: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1
- S13: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 1 (the R29 lead; see Artifacts)
- S14: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 2, 9; `acceptance/generated/delivery.acceptance.test.ts` — Delivery 3
- S15: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 3, 4, 5, 6; `acceptance/generated/language.acceptance.test.ts` — Language 7; QA Flow 22 (the crops)
- S16: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 4, 5, 7, 8; QA Flow 22 (the shorter photo)
- S17: `acceptance/generated/leadership-lessons.acceptance.test.ts` — Leadership lessons 10, 11; QA Flow 19

## core
**Allowed edits**: `src/core/panels.mjs`, `src/core/rules.mjs`, `tests/core/`, `cv.html`, `cv.pdf`, the eighteen frame files `assets/site/clase-{git-ramas,git-flujo,css-cajas,websocket,socketio,binario,compuertas,nand,memoria}.webp` and their `-640.webp` copies (take them from `tmp/franja/assets/`), `tests/ui/render.test.mjs` (only to let «every registered image is rendered» skip the nine class frames until ui renders them; ui removes that exception)
**Rules**: S1, S2, S4, S5, S12, S13, S14, S15, S17 (the data, the links and the CV).
- `panel('leadership')`: the label of S12 (`eyebrow`); the place, title, chips (`tags`) and note stay; the lead of R29 (S13); a list of two courses in the order of S14, each with its title, its meta and its playlist URL (S2), and its class frames as `shot(file, description, caption)` with the descriptions and captions of S15 in both languages (`t('Git')`, `t('Commits')`, `t('CSS')`, `t('WebSocket')`, `t('socket.io')`, `t('NAND')` are not translated). The sample `tmp/franja/sample-v3.diff` has the shape (`lessons`, `title`, `meta`, `link`, `shots`). No `link` on the panel itself: the playlists are the course titles' anchors.
- `externalLinks()`: the two playlists, in page order (after the Curso Inicial 2022 repository and before the education links), so `PUBLIC_LINKS` has 9 entries in the order the page renders them (S2; e2e Flow 10 compares them with the DOM).
- `IMAGES` in `rules.mjs`: the nine frames, 1600x900 with a 640 copy (as in the sample); their `sizes` is ui's call, the sample's `(max-width: 719px) 18vw, 90px` is a start.
- `cv.html`: one line in the presidency entry («Presidente — Centro de Estudiantes») with the two courses dated 2023, Git, HTML/CSS, WebSocket, socket.io, Express, React, «Organización de Computadoras», «fullstack» and «más de 3.500 vistas» (S17; Leadership lessons 10 checks each name, case-exact), with no link; then `npm run build:cv` and `npm run check:cv` (read `CODING_STANDARDS.md` first); `cv.pdf` stays two A4 pages.
- Tests in `tests/core/`: the panel data (label, lead, courses in order with title, meta and link, nine frames with descriptions and captions in both languages), `PUBLIC_LINKS`/`externalLinks()` in `rules.test.mjs` and `panels.test.mjs` (9 links), `IMAGES` against the files on disk, the CV line in `cv.test.mjs` as R28 did.
**Reuses**: `t`, `shot`, `site` in `panels.mjs`; `named` in `rules.mjs`; `scripts/build-cv.mjs`, `scripts/check-cv.mjs`.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Features to connect**: `features/leadership-lessons.feature` (new); `features/delivery.feature`, `features/screen-sizes.feature`, `features/design.feature` and `features/language.feature` (changed rows), all listed in `docs/pipeline/pendientes.txt`.
**New steps** (one handler per shape in `acceptance/steps/index.ts`; pieces in `acceptance/steps/pieces.ts`):
- `the Centro de Estudiantes panel's title reads "<title>"`; `the Centro de Estudiantes panel's label reads "<label>"`; `the Centro de Estudiantes panel's place reads "<place>"`; `the Centro de Estudiantes panel's lead reads "<lead>"` (whitespace-normalised text; the pizza handlers «the vegan pizza venture panel's label/lead reads» may become one handler on the panel name);
- `the Centro de Estudiantes panel has 2 course headings` (the panel's headings below its title, one per course);
- `course heading <position> of the Centro de Estudiantes panel reads "<heading>"` (the heading's whole text: title, " · ", meta);
- `course heading <position> of the Centro de Estudiantes panel links "<title>" to <address>` (the heading holds one anchor, whose text is the title and whose `href` is the address);
- `course heading <position> of the Centro de Estudiantes panel has <frames> class frames under it` (the screenshot buttons of that course's row);
- `class frame <position> of the Centro de Estudiantes panel is a screenshot button for "<description>" captioned "<caption>"` (the nine frames in DOM order; a native button labelled `UI.viewer.open[language]` + ": " + description, its image described by the description, its figure captioned with the caption);
- `the 9 class frames of the Centro de Estudiantes panel are shown` and `every class frame of the Centro de Estudiantes panel has a touch target of at least 44 by 44 pixels` (the cascade at that size, as «is not shown» and Navigation 5 read it: no `display: none`/`visibility: hidden`/off-screen rule on the frames, and a declared `min-width`/`min-height` or box of at least 44px on phones);
- `I focus class frame <position> of the Centro de Estudiantes panel` (then the existing `the focused control shows a visible focus ring`);
- `the <piece> is shown` (new shape, the opposite of «is not shown»), with pieces «Centro de Estudiantes chips» (`#leadership .chips`), «Centro de Estudiantes note», «captions under the Centro de Estudiantes class frames»;
- `screen readers get both course headings of the Centro de Estudiantes panel with their links and meta` and `screen readers get the description and caption of every class frame of the Centro de Estudiantes panel` (in the accessibility tree at that size, as `pieceInAccessibilityTree` reads it);
- `the Centro de Estudiantes panel embeds no video player` (no `iframe`, `video`, `embed` or `object` in it) and `every class frame of the Centro de Estudiantes panel is a file in assets/site` (each frame's `src` and `srcset` entries are relative `assets/site/` paths);
- `the presidency entry of cv.html names "<claim>"` (case-exact, in the entry titled «Presidente — Centro de Estudiantes»); `the presidency entry of cv.html has no link`; `cv.pdf says what the presidency entry of cv.html says` (the pizza handler may become one handler on the entry name); `cv.pdf is two A4 pages` (exists).
- New pieces for existing shapes: «Centro de Estudiantes chips», «Centro de Estudiantes note», «captions under the Centro de Estudiantes class frames» (`is not shown`, `is still read by screen readers`, `is printed`); «Centro de Estudiantes course headings» and «Centro de Estudiantes class frames» (`is printed`). Delivery 1's `the Centro de Estudiantes panel links to <address> in a new tab without access to the opener` and Design 8's `the Centro de Estudiantes panel has 9 screenshot buttons` reuse their shapes.
- Reused: `the screen is <size>`, `I open the portfolio in <language>`, `I open the portfolio with no stored language`, `I open the printable CV`, `I activate the screenshot "…"`, `the viewer is open with the largest file of "…" at 1x`, `focus is on the viewer's × button`, `the viewer shows the title "…"`, `I press the "Escape" key`, `the viewer is closed`, `focus is on the screenshot "…"`, `the focused control shows a visible focus ring`.
**Notes**: `PHONE_DROPS` gains the three Student Union pieces (Screen sizes 4 then checks them on tablets and desktops); `SHORT_PHONE_DROPS` gains nothing. `APP_SCREENSHOTS` gains the nine class frames (`panel('leadership').lessons…shots`), so Design 4, 5 and Screen sizes 2 include them. Language 2 («every visible string is in English») must accept the untranslated captions Git, Commits, CSS, WebSocket, socket.io and NAND. Remove each feature from `docs/pipeline/pendientes.txt` once its generated test passes.

## ui
**Allowed edits**: `src/ui/render.mjs`, `src/ui/styles.css`, `tests/ui/`, `e2e/online-cv.mjs` (only the expectations the new panel content changes: Flow 13 step 7, 21 → 30 screenshots with `leadership: 9`; Flow 17, the Student Union pieces in the phone drops and `PUBLIC_LINKS.length + 21` → `+ 30`; qa owns Flow 22 and the rest), `docs/pipeline/pendientes.txt` (remove the features once their generated tests pass)
**Visible behavior**: `qa/online-cv.md` (Flow 22 new; Flows 2, 6, 9, 10, 13, 17, 19 updated).
**Rules**: S3, S4, S6, S7, S8, S9, S10, S11, S14, S15, S16. Redo the approved sample v3 (`tmp/franja/sample-v3.diff`, screenshots `tmp/franja/v3-desk.png`, `v3-1280.png`, `v3-tab.png`, `v3-phone.png`, `v3-small.png`) with tests. Each course is a card. Its `h3` holds the title as an anchor (`target="_blank"`, `rel="noopener noreferrer"` like the repository links), then " · " for screen readers only (`.sr-only`), then the meta in a span. The heading's text therefore reads "<title> · <meta>". The ↗ is `::after` content with an empty alternative (`content: ' ↗' / ''`), so it is not part of the heading's text. Under the heading comes a list of `figure`s, one column per frame. Each figure is `zoomable` with its `figcaption`, laid over a band at the frame's lower edge. Phones (below 720px wide) take the chips, the note and the frame captions off the picture but keep them for screen readers (R25), not `display: none`; the frames keep at least 44 by 44 pixels there; on 360x640 the photo is shorter and the card tighter. Tablets (720–959px) drop nothing, with a shorter photo framed at 30 %. At 960px or more the two rows sit under the photo, beside the card. Print (R7, S3): both headings with their meta, the nine frames with their captions, the chips and the note. The team photo stays a photo, not a button.
**Reuses**: `zoomable`, `image`, `h` in `src/ui/render.mjs`; the existing phone, short-phone and print blocks of `styles.css`.
**Notes**: `tests/ui/render.test.mjs` «app screenshots are buttons that name what they enlarge» lists the expected sources: add the nine frames in DOM order; remove core's exception in «every registered image is rendered». Check with `npm run fit` (both languages, every R14 size; `scripts/browser.mjs` already fails if the copy card covers the team photo) and `npm run shot` before handing over.
