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
- [x] T2 User approval of the visual direction (design gate step 4)
- [x] T3 Spec (replace R48), Gherkin, acceptance, UI for reiBOT and Pyzza! through the pipeline (S1–S6)
- [ ] T4 The other 8 pages, one by one, each with its own structure (S1, S4)
- [ ] T5 QA: fit, flows, browsers without view transitions navigate plainly

## Log

- **L1** 2026-12-19: "no me gusta q todas las paginas de los proyectos tengan forzada la misma estructura y no continuen con la estetica q traian del panel. mi idea es usar efectos css para hacer unas transiciones entre las paginas utilizando los elementos en comun". Answers: se reacomoda; estructura propia; muestra con 2 páginas; ida y vuelta.
- **L2** 2026-12-19: Chromium drops a cross-document view transition when the arriving page is still fetching ES modules at its first paint (pagereveal gets null). Fix in the sample: `ui/build` prerenders every page with jsdom (Spanish) and replaces the module tag with an inline loader (`ui/flow` `loaderScript`) that imports the module after `viewTransition.finished`; the portfolio's loader also marks the panel on the way back. Verified 10/10 forward with 20 ms latency, back works; a zero-latency local server still races now and then. Consequences for T3: build tests and `scripts/fresh-dist.mjs` expect the module tag; English visitors see Spanish until the module re-renders.
- **L3** 2026-12-19: T3 done through the pipeline (R59, R60; 7/7 gates, audit OK, merged at 7bb589d). D16: pages arrive in the stored language from the first frame (inline arrival script plus per-language templates). Headless skips of view transitions were measured as a zero-latency race, not caused by the arrival script: headed Chromium 12/20 vs 9/20 without it at 0 ms, 19/20 at 20 ms. Acceptance workers no longer rebuild dist/ under each other (globalSetup build-once).
- **L4** 2026-12-20: "por germinator". T4 starts with Germinator: design-gate sample on feat/germinator-flow. The page is the panel's board: a copper trace with a pad per section, the panel's spec rows and phone in the hero over its leaf of traces, the figures as a readout, the five cuts in series. Shared names: gm-title, gm-kicker, gm-specs, gm-phone, gm-caption.
- **L5** 2026-12-20: Germinator done through the pipeline (germinator-page-flow: 7/7 gates, audit OK, merged at e4ef953). D6 no print rule for the page; D7 the "→ 250 W" end at every size; Flow 47 retries alternate 0/30 ms latency. Seven pages remain for T4.
- **L6** 2026-12-20: "vamos con el centro primero". Centro de Estudiantes is next: design-gate sample on feat/centro-flow. The page is the panel's poster: the team photo across the top, the copy and the panel's two figures on the band under it; the story as a printed spread (name and heading in the margin, body beside), the election as the night's count with the shares as headlines, the lead of 888 votes as a margin note, the open classes across the spread. Shared names: cs-photo, cs-title, cs-kicker, cs-stats.
- **L7** 2026-12-20: "se aprueba todo". Centro's scenarios approved; its implementation runs in the worktree. Curso Inicial's sample approved (on master at 5c1fb14): the page as the panel's month, the window and seal beside the copy over the ghost 16, the figures on the crimson band, the story as the course's five weeks. Shared names: ci-window, ci-seal, ci-title, ci-kicker, ci-ghost. Curso is specified with `next --especificacion` while Centro is implemented.
- **L8** 2026-12-20: "apruebo cinema". Cinema CEFI sample approved (feat/cinema-flow, da3ec10, package cinema-page-flow): the page as the panel's theatre, curtains and beam over the big screen, the figures on a marquee, the story as the night's programme (tickets, film strip) and a new 2022 billboard with three screening flyers and the "Elegí la película" card from the Student Union's Instagram. Shared names: cn-screen, cn-title, cn-kicker, cn-curtain-left, cn-curtain-right. It lands on master after curso-page-flow's core has merged master, then is specified with `next --especificacion`.
- **L9** 2026-12-20: "apruebo". bdd-pipeline sample approved (feat/bdd-flow on top of feat/cinema-flow, package bdd-page-flow): the page as the panel's pipeline run, the role chain beside the copy over the grid and the outlined ghost, the figures as passed checks, the story down the pipeline's rail (the approval as the amber human gate, the gates marked PASS, speed as a terminal). On the user's word («no podas los escenarios de cada app») the page shows no scenario count: the uses list has no counts or bars and the first figure counts projects. Shared names: bd-logo, bd-title, bd-kicker, bd-loop, bd-ghost. It is specified after cinema-page-flow.
