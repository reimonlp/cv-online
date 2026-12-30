# tareas-page

The Tareas Hogar page redesigned from its content. Package: `docs/pipeline/paquetes/tareas-page.md` (log and decisions, with the user's words). Branch of the sample: `feat/tareas-page-flow`.

## Specs

- **S1** "el diseño se adaptara al contenido y no al reves"
- **S2** "armá la muestra de Tareas Hogar"

## Tasks

- [x] **T1** (S1, S2) the sample, by `docs/pipeline/design-gate.md`: both languages, captures at desktop and phone; stop for the approval.
- [x] **T2** (S1) the BDD pipeline, from spec-writer to qa.

## Log

- **L1** (2026-12-30) The request, verbatim in the package (L1, L2).
- **L2** (2026-12-30) The sample built in `739ecc9`. Checked: 320 to 1920px without horizontal scroll, contrast 5.31:1 or more, targets of 44px or more, keyboard, language toggle, no scripts, `fit`, `check:arch`, `check:dist`. Not run: acceptance, hardening, browser QA, reduced motion, screen reader, real devices.
- **L3** (2026-12-30) The sample approved (package, L3): on to T2.
- **L4** (2026-12-30) The analyst's two findings answered by the user (package, L4). Rules (R50), 57 scenarios and QA Flow 37 written; they wait for the user's approval before core.
- **L5** (2026-12-30) The scenarios and the QA flow approved (package, L5): on to core.
- **L6** (2026-12-30) Implementation done, from core (`b2e8dff`) to QA (`4d5c93b`), every gate green, and synced to the local `master`; not pushed. QA ran the whole suite and Flow 37 in a loopback-only network. Not checked: a real screen reader, Firefox, Safari, real phones.
- **L7** (2026-12-30) Open, older than this feature: a page restored from the back/forward cache does not catch the promises of its arriving transition (`pagereveal` with `once` in `src/ui/flow.mjs`), so resizing the window during that transition leaves an uncaught `InvalidStateError` in the console (6 of 20 on `master`); the page stays right. A second `pagereveal` listener that calls `quiet` brought it to 0 of 20 in a copy. Hiding the tab during a transition gives the same error even so.
- **L8** (2026-12-30) "si, arreglá ese error, hacé push y borrá la rama". The loader now quiets the transition of every reveal, not only the first one. Forward and a resize during the transition, in Chrome: `InvalidStateError` 5 of 20 before, 0 of 20 after. What stays is Chrome's own `AbortError: Transition was skipped`, when it drops a transition before the page is revealed: `pagereveal` brings no transition, so no page code can catch it, and the QA already tolerates it.
