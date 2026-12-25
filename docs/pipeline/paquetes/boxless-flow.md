# Package: boxless-flow

The reiBOT page (R52) and the Germinator page (R49) stop showing their four facts as a row or strip of boxes, the last two pages that did (project-pages-flow L10). The facts stay, woven into each page's own look, and Germinator's page stops showing scenario counts, which age.

The implementation is the approved design gate sample, commit `e82e593` on branch `feat/boxless-flow`, not on master: read it with `git show e82e593`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). It touches only `src/core/pages.mjs`, `src/ui/project.mjs` and `src/ui/project.css`.

What changed:
- reiBOT: the four bubbles in a grid (`.rb-figures`) become one message of the bot (`.rb-reply`): the sender "reiBOT" (`.rb-from`, decoration, hidden from assistive technology) and the same four facts, one per line, each its number and its label (`.rb-facts`).
- Germinator facts: the readout strip (`.gm-readout`) becomes the first taps of the copper trace that runs down the page (`.gm-taps`), one per line: 2 s, 5, 32 °C and 90 days.
- Germinator "How it is tested": the bars and counts become a chip labelled GHERKIN whose pins are the nine areas by name (`.gm-pins`), with pins at both sides from 720px and at one side below.

## Log

- L1 (2026-12-24): asked "¿Preparo la muestra de reiBOT y Germinator sin cajas? Te la muestro antes de implementarla", the user answered, verbatim: «2 si». The request behind it, 2026-12-20, verbatim: «ojo no digo q dejes de mencionar todos esos datos, solo q odio esa estructura de 4 cajas con cifras».
- L2 (2026-12-25): the sample was shown with its changes listed (the message of the bot, the taps of the trace, the chip without counts, the 32 °C fact in place of the scenario count, the badge untouched); asked "¿Aprobás la muestra?", the user answered, verbatim: «1 si».

## Decisions

- D1 (2026-12-24, usuario): L1, no boxes of figures on either page; the facts stay.
- D2 (2026-12-25, usuario): L2, the approved sample is the design and its content.
- D3 (2026-12-24, orchestrator): reiBOT keeps its four facts, 22, 6, 1 and 4, with their labels and order unchanged. Why: none of them ages; the bot is finished.
- D4 (2026-12-24, orchestrator): Germinator's facts are, in this order: "2 s" "entre un control de seguridad y el siguiente" / "between one safety check and the next"; "5" "condiciones que cortan el calefactor por sí solas" / "conditions that each cut the heater on their own"; "32 °C" "es el techo que la IA no puede subir" / "is the ceiling the AI cannot raise"; "90 días" / "90 days" "de historial de clima, minuto a minuto" / "of climate history, minute by minute". The scenario count leaves. Why: it ages; 32 °C is a rule of the gateway the page's advisor section already states (R49 Advisor).
- D5 (2026-12-24, orchestrator): Germinator's tested section is titled "Todo probado, del relé a la pantalla" / "Everything tested, from the relay to the screen", keeps its lead and its link to bdd-pipeline, and lists nine areas by name, with no count, bar, share or total, on the page or in its data, in this order: Seguridad de actuadores, Control de clima, Relés y escrituras firmadas, Telemetría y energía, Alertas, Cámara y timelapse, Plantas, Programas agronómicos, Asesor con IA (from the board to the advisor).
- D6 (2026-12-24, orchestrator): the panels' badges keep their counts (Germinator 1100) and `cv.html` keeps its "1.100 escenarios BDD". Why: the user keeps the badges apart from the pages (project-pages-flow L14); the CV was not part of the request.
- D7 (2026-12-24, orchestrator): neither page gains a print rule or scenario (germinator-page-flow D6); reiBOT's existing print clause stays as it is.
- D8 (2026-12-24, orchestrator): the view transition does not change: no new shared name on either page.
- D9 (2026-12-24, orchestrator): what the sample leaves unused (`usageRows`, `BODIES.tested`, `pairs`, `groupedNumber`, their styles) is removed by the cleaner only after a search confirms no other page uses it.
- D10 (2026-12-24, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master.

## Open questions

None.
