# pyzza-page-flow

The Pyzza! project page (R55) is redesigned from its content: it answers one question, what a pizza costs, with the pizza itself, and leaves the shared skeleton of sections, cards and receipt.

The sample of the design gate is commit `b61e2c7` of branch `feat/pyzza-page-flow` (worktree `../cv-worktrees/pyzza-page`), approved on 2026-12-30 and not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-pyzza.mjs`, the rules of the costing in `src/core/costing.mjs`, its behaviour in `src/ui/prices.mjs`, its layout in `pyzzaLayout` of `src/ui/project.mjs` and its styles in the `pz-` block of `src/ui/project.css`.

The task it belongs to: `odd/tasks/pyzza-page-flow.md`.

## Hierarchy

A Margarita with its price; the same Margarita cut by what each part costs, beside the bill; the menu, whose prices move with the price of an ingredient; how it is made; the contact.

- Employers: the pizza and its $500 card.
- Hiring managers: the pizza cut in ten costs, and the bill that ends in the same $500.
- Developers: the slider that works out preparations, costs and the eleven prices again, with the app's own rules.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Pyzza! was second in the order proposed, after Tareas Hogar.
- L2 (2026-12-30): «mientras sigamos con la muestra de pyzza!»
- L3 (2026-12-30): the sample was shown on desktop and phone, told what was not run, that the unit tests of the old page are red on the branch and that the page's script carries the amounts of the potato cheese recipe; asked whether to approve the design and whether to publish the amounts, the user answered, verbatim: «si, aprobado, publicá las cantidades y seguí con el pipeline».

## Decisions

- D1 (2026-12-30, usuario): L1, L2, the page's design follows its content.
- D2 (2026-12-30, usuario): L3, the approved sample is the design, its texts in both languages included.
- D3 (2026-12-30, usuario): L3, the amounts of the recipes that the recalculation needs are published in `src/core/costing.mjs`.
- D4 (2026-12-30, orchestrator): the rule. R55 is rewritten in place and keeps its number, its address, its title and description and its back link. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its section names and its figures: the page's data has no `sections`, `figures` or `callout`, but `served`, `bill`, `prices` and `made`.
- D5 (2026-12-30, orchestrator): the look. Dark (R20): the app's bar #212529 as ground, the sauce #8f2019 under the menu, the cheese #f4b73f as accent, on the totals and under the contact. R11 holds, the wordmark being its known exception. No theme and no toggle.
- D6 (2026-12-30, orchestrator): the typeface is Archivo, variable, one self-hosted file (`assets/fonts/archivo.woff2`, SIL Open Font License), loaded on this page only. R8 and R13 say it. The wordmark keeps its lettering and the language toggle stays in JetBrains Mono.
- D7 (2026-12-30, orchestrator): the order. The hero, with the label, the wordmark, the pitch, two buttons and the Margarita with its price card; the bill (`#cuenta`); the menu (`#precios`); how it is made (`#app`); the contact (`#contacto`). No section name lines.
- D8 (2026-12-30, orchestrator): the bill. Ten costs, each portion of the pizza as wide as its cost; the pizza and its cards are decoration, hidden from assistive technology, and the bill beside them is the text. The amounts are those of the panel's costing capture and of the old receipt (R27), whose place on the page the bill takes: the receipt leaves the page. "Con un margen de 200 %" stays at $500,46, the sum of the amounts as shown.
- D9 (2026-12-30, orchestrator): the menu. Six ingredients, one at a time, each from half its 2021 price to three times it, in whole pesos. The preparations, the Margarita and the eleven prices are worked out with the app's rules: yield, recipes inside recipes, gas by minutes, box, 200% margin and rounding to the nearest $50. A moved price is in the accent and says what it was ("antes $500"). Changes stay when another ingredient is picked, and "Volver a los precios de 2021" undoes them all.
- D10 (2026-12-30, orchestrator): nothing of the menu is stored or sent. A reload, a change of language, leaving the page and the browser's Back bring the 2021 prices.
- D11 (2026-12-30, orchestrator): the keyboard. The ingredients are native radio buttons and the price a native slider, with their own keys; on resetting, the focus goes to the slider without scrolling. The summary is announced politely once a move ends, not at each step, and nothing is announced on arrival.
- D12 (2026-12-30, orchestrator): from 360px up, moving a price moves nothing under it.
- D13 (2026-12-30, orchestrator): with scripts off everything reads, with the 2021 prices and the controls disabled. The texts that only a moved price or another ingredient shows are the declared exception to the check that the HTML carries every text of its data; the analyst names them one by one. Disabled controls meet R11.
- D14 (2026-12-30, orchestrator): the motion. The pizza is cut as it scrolls into view and a portion comes out when its line or itself is pointed at, and both are decoration. None with reduced motion (R21).
- D15 (2026-12-30, orchestrator): R59. The panel and the page share the wordmark and the label. The panel's window has no pair on the page and crosses with the fade: its shared name goes from `src/ui/styles.css`. **ui** and **qa** look at the frames, both ways.
- D16 (2026-12-30, orchestrator): the panel does not change (R27, R34), but for the clauses that send the receipt to the page.
- D17 (2026-12-30, orchestrator): the windows of how it is made are still images, not buttons (R17, R58): the panel's costing capture and the ingredients list. The captures of recipes and preparations leave the site with the old page; **ui** removes the images nothing names any more.
- D18 (2026-12-30, orchestrator): the photos of the pizzas are crops of the app's own captures. The links are the two jumps, the contact and the way back; the page links no repository and says no sales or customer figures.
- D19 (2026-12-30, orchestrator): the share cards `assets/og/pyzza.jpg` and `assets/og/en/pyzza.jpg` are taken again with `npm run og` (R16), by **ui**, and no other card.
- D20 (2026-12-30, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it, and R55's print clause goes. If a check of R7 turns red, the smallest fix.
- D21 (2026-12-30, orchestrator): the unit tests the sample turns red were listed and not all examined. **core** and **ui** go through them one by one and say in their commit what each was: a test of the old R55 (rewritten), a check over every page's sections (this page gets checks of its own) or a defect of the sample (mended).
- D22 (2026-12-30, orchestrator): the CV does not change, and neither does `docs/cloudflare.md`: the address is the same.
- D23 (2026-12-30, orchestrator): the sample stays on its branch until the scenarios are approved.

## Open questions

None.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits (add `acceptance/oracle.ts` when a list it mirrors from `src/core/` changes):

## acceptance
Allowed edits:

## ui
Allowed edits:
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts):

## cleaner
Files to clean (the ones this feature changes):

## architect
Boundaries to check, and the invariants worth a property test:

## hardener
Core files and features to mutate:

## qa
New or changed flows, and what only QA covers:
