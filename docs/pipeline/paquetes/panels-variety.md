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
