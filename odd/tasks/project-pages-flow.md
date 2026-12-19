# Project pages flow

Objective: every project page keeps the look of its panel and has a structure of its own, and the panel's shared elements travel between the portfolio and the page with cross-document view transitions. Branch: `feat/project-pages-flow`. Delivery: design gate first (`docs/pipeline/design-gate.md`), then the BDD pipeline; push only on the user's go.

## Specs

- **S1** "no me gusta q todas las paginas de los proyectos tengan forzada la misma estructura y no continuen con la estetica q traian del panel" — each page continues its panel's look (background, colors, framing) and has a structure of its own; the single template (R48) goes.
- **S2** "mi idea es usar efectos css para hacer unas transiciones entre las paginas utilizando los elementos en comun" — CSS view transitions between portfolio and page over the shared elements (title, device or window, label, background).
- **S3** First view: "Se reacomoda" — the shared elements travel and resize into a new composition of the page's own, not a copy of the panel.
- **S4** Body: "Estructura propia" — each page is built around its piece (reiBOT's chat, Pyzza!'s costing), no forced figures row or numbered sections.
- **S5** Scope: "Muestra con 2 páginas" — reiBOT and Pyzza! first, with the transition both ways; the other 8 after approval.
- **S6** Back: "Sí, ida y vuelta" — returning animates the elements back into their panel, with the portfolio placed on that project.

## Tasks

- [x] T1 Design gate sample: reiBOT and Pyzza! pages and the two-way transition; screenshots desktop and mobile plus a recording into `tmp/` (S1–S6)
- [ ] T2 User approval of the visual direction (design gate step 4)
- [ ] T3 Spec (replace R48), Gherkin, acceptance, UI for reiBOT and Pyzza! through the pipeline (S1–S6)
- [ ] T4 The other 8 pages, one by one, each with its own structure (S1, S4)
- [ ] T5 QA: fit, flows, browsers without view transitions navigate plainly

## Log

- **L1** 2026-12-19: "no me gusta q todas las paginas de los proyectos tengan forzada la misma estructura y no continuen con la estetica q traian del panel. mi idea es usar efectos css para hacer unas transiciones entre las paginas utilizando los elementos en comun". Answers: se reacomoda; estructura propia; muestra con 2 páginas; ida y vuelta.
- **L2** 2026-12-19: Chromium drops a cross-document view transition when the arriving page is still fetching ES modules at its first paint (pagereveal gets null). Fix in the sample: `ui/build` prerenders every page with jsdom (Spanish) and replaces the module tag with an inline loader (`ui/flow` `loaderScript`) that imports the module after `viewTransition.finished`; the portfolio's loader also marks the panel on the way back. Verified 10/10 forward with 20 ms latency, back works; a zero-latency local server still races now and then. Consequences for T3: build tests and `scripts/fresh-dist.mjs` expect the module tag; English visitors see Spanish until the module re-renders.
