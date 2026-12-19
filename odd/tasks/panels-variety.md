# Panels variety

Objective: less content per panel, no two neighbouring panels laid out alike, one capture per panel, the rest on the project pages, and short, varied button labels. Branch: `panels-variety`. Delivery: local commits, no push.
Tests: `npm run build && npm test && npm run fit`.

## Specs

Visual source of truth: `tmp/panels-redesign-sample/` (approved design gate sample), with S4–S6 applied.

- **S1** "quiero reducir la cantidad de contenido por panel y romper la estructura de q sean todos iguales."
- **S2** "las capturas de pantalla van a quedar en detalles salvo por una q sepa describir el proyecto y llame la atencion."
- **S3** "cambiemos el texto de los botones para ver mas detalles, no necesitan decir todos lo mismo"
- **S4** Pyzza! receipt: "q quede para los detalles" (only on the /pyzza/ page).
- **S5** Menú panel capture: "mobile" (`menu-receta.webp` in the phone, not the desktop window).
- **S7** "la imagen de cada panel tiene q tener protagonismo, no puede ser una captura q ocupe media ventana y el resto quede vacio. necesito despertar el interes de quien este mirando para q haga clic en mas detalles"
- **S6** Button labels: "q no sea un texto muy largo, algo como "Continuar leyendo" o "Ver más detalles"".

## Tasks

- [x] T1 Panels copy and data (S1–S6): `src/core/panels.mjs`; captures moved to `src/core/pages.mjs`
- [x] T2 Render and styles (S1, S2, S5): `src/ui/render.mjs`, `src/ui/styles.css`; receipt on the Pyzza! page (S4); `npm run fit` green
- [x] T2b Captures as protagonists (S7): phones fill the panel height, tilted, with a glow; Pyzza! window takes most of the panel; `npm run fit` green
- [x] T3 Unit tests (`tests/core`, `tests/ui`) describe the new panels (pipeline core role)
- [x] T4 Acceptance steps, features and `docs/spec.md` describe the new panels: spec R58, 36 features green, hardening fixed
- [x] T5 `npm test` green, cv check, commits: 10 role gates green, audit 7/7, QA 46/46, fit OK; merged into master (local, not pushed)

## Log

- L1 (2026-12-18) S1–S3; design gate sample shown; user answered S4–S6, read as approval. Earlier provider ran out of quota after T1; resumed here.
- Menú and Tareas Hogar share the phone layout; Menú flips the sides so the neighbours differ.
- Pyzza! polaroids left the portfolio and do not appear on the page: confirmed by the user ("no las agregues").
- (2026-12-18) T1–T2 committed on `panels-variety` with the suite red; paused to ask how to take T3–T4 (inline or the bdd pipeline roles).
- (2026-12-18) User chose the bdd pipeline roles for T3–T4, after S7. S7 shown for approval before the pipeline starts.
