# tareas-page

The Tareas Hogar page redesigned from its content. Package: `docs/pipeline/paquetes/tareas-page.md` (log and decisions, with the user's words). Branch of the sample: `feat/tareas-page-flow`.

## Specs

- **S1** "el diseño se adaptara al contenido y no al reves"
- **S2** "armá la muestra de Tareas Hogar"

## Tasks

- [x] **T1** (S1, S2) the sample, by `docs/pipeline/design-gate.md`: both languages, captures at desktop and phone; stop for the approval.
- [ ] **T2** (S1) the BDD pipeline, from spec-writer to qa.

## Log

- **L1** (2026-12-30) The request, verbatim in the package (L1, L2).
- **L2** (2026-12-30) The sample built in `739ecc9`. Checked: 320 to 1920px without horizontal scroll, contrast 5.31:1 or more, targets of 44px or more, keyboard, language toggle, no scripts, `fit`, `check:arch`, `check:dist`. Not run: acceptance, hardening, browser QA, reduced motion, screen reader, real devices.
- **L3** (2026-12-30) The sample approved (package, L3): on to T2.
- **L4** (2026-12-30) The analyst's two findings answered by the user (package, L4). Rules (R50), 57 scenarios and QA Flow 37 written; they wait for the user's approval before core.
- **L5** (2026-12-30) The scenarios and the QA flow approved (package, L5): on to core.
