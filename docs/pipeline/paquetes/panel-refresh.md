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

## Specs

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
