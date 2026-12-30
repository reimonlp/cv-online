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
- D24 (2026-12-30, analyst): corrects D10. Every way back to the page opens it as on arrival: the 2021 prices, "Harina" picked and nothing announced. A reload and a change of language already do. The browser's Back does not: from the back/forward cache the sample brings the 2021 prices but keeps the last ingredient picked, and the announcement ("Cambian 7 de las 11 pizzas.") stays in the page for a screen reader. "Volver a los precios de 2021" keeps the ingredient picked.
- D25 (2026-12-30, analyst): corrects D12. From 360px up, in both languages, nothing under the slider moves, nor the slider itself, when an ingredient is picked, when one price or the six move along their whole range, or when they are reset. In the sample only the reset holds. Picking "Levadura nutricional" moves the slider and all under it 16px up to 410px wide, and "Aceite de oliva" up to 395px (in English, "Nutritional yeast" up to 375px). A yeast price of four digits moves them 16px from 415 to 440px wide (380 to 405 in English) and, in Spanish, 15px from 960 to 1050px, 1024x768 included. With the six at their highest, prices such as "$1200" wrap the toppings again and the page grows up to 42px in Spanish and 61px in English between 360 and 470px wide.
- D26 (2026-12-30, analyst): completes D11 and D12, for short windows. The slider stays in view under the top bar below 960px wide only if the window is at least 480px tall, and from 960px wide the column of the ingredients only where it fits whole; elsewhere they scroll with the page. No focused control is covered by the bar or by the slider (R10). In the sample bar and slider take 228px: at 844x390 and 640x360 (a phone on its side, or 1280x720 at 200% zoom) they leave 162 and 132px for the menu and cover more than half of the focused "Volver a los precios de 2021". From 960px wide the column needs 640px of height: at 960x540 that button is out of sight until the part ends. On resetting, the page scrolls only if the slider is out of view.
- D27 (2026-12-30, analyst): completes D11. With the pointer the summary is announced on release; with the keys each press is a move, and the summary is announced only when it says something new: the sample writes the same sentence again at each press. Names: the group is "Ingrediente", each radio its ingredient and its price ("Harina $45"), the slider the ingredient picked, with its value read "$45 el kilo", in the HTML too (the sample adds it by script). Each pizza of the menu is a heading, its toppings and its price; "antes $500" is read before the new price, and only once it has moved, as the sample does.
- D28 (2026-12-30, analyst): completes D9. The ranges, half the price rounded up: flour 23 to 135, potato 24 to 144, tomato 49 to 294, lemon 75 to 450, nutritional yeast 193 to 1155, olive oil 145 to 870. No thousands separator ("$1155"), as in the app. The menu keeps its 2021 order while prices move, though the app sorts it from the cheapest to the dearest: rows that change places would break D25. Only the eleven prices of the menu say what they were; the prices of the ingredients and the three costs just take the accent. A price taken back by hand to its 2021 value has not moved. The summary has five sentences: no price moved, the cost changes and no pizza does, one pizza, several, the eleven; the reset shows in all but the first.
- D29 (2026-12-30, analyst): the facts. The six prices with their packs and yields, the ten preparations and the eleven menu prices of `src/core/costing.mjs` match the app's captures, and the claims of the texts hold: ten costs that add up to $166,82, 400 g that are paid as 421, four pizzas from a batch of potato cheese, 60 minutes of oven for the bases and 20 for the pizza. As in the app, each pizza carries the minutes of a preparation whole and not a quarter of them, and the spec says so. $500,46 is three times the $166,82 shown.
- D30 (2026-12-30, analyst): completes D13. The exception is six texts of `prices`, and §7 of the spec names them: the `pack` of the yeast ("los 200 g" / "for 200 g") and of the olive oil ("el medio litro" / "a half litre"), and `says.same`, `says.one`, `says.many` and `says.all`. "Volver a los precios de 2021" and each "antes $500" are in the HTML, hidden from sight and from assistive technology until a price moves.
- D31 (2026-12-30, analyst): completes D13. The disabled controls keep the approved look, at 7.79 to 1, with the ordinary pointer and no underline: the sample shows the hand and the grab over controls that do not answer.
- D32 (2026-12-30, analyst): completes D5. The label is as it is written, not in capitals, with "Gastronomía" in the cheese #f4b73f and not in R4's #ff8f66, and the rest in #c9ccce. The wordmark takes R27's colours, "Py" #3776ab and "zza!" #6c757d (3.19 and 3.29 to 1 on the ground, R11's exception); the old page had "Py" in its accent. The bill is white, with its totals on the cheese. The page declares itself dark to the browser, with #212529 as its theme colour. The focus ring is the cheese on the dark ground and on the sauce, and #212529 on the cheese.
- D33 (2026-12-30, analyst): completes D6. Everything is set in Archivo but the wordmark, the language toggle and the headers of the two windows, which keep the site's lettering (R43).
- D34 (2026-12-30, analyst): from 960px wide the pizza stands beside the copy and nothing of the copy is over it. In the sample the "!" of the wordmark is over the pizza from 960 to about 1015px wide, up to 35px, and at 1024x768 it clears it by about 1px. The photo is 696x700 and is drawn 3 to 5px taller than wide: it is made square.
- D35 (2026-12-30, analyst): completes D17. Besides the recipes and preparations captures with their copies, nothing names `pyzza-ingredientes.webp` with its two copies (the page shows its crop, `pyzza-ingredientes-lista.webp`) nor `pyzza-pizza-420.webp`: the ten files go, and their entries in `IMAGES` of `src/core/rules.mjs`. The eleven photos of the menu are 192px wide and shown at 72px: 144px is enough (R15).
- D36 (2026-12-30, analyst): completes D7 and D18. Besides the language toggle the page has five anchors, all in the same tab: two to `../#pyzza`, the jumps "Hablemos" / "Let's talk" (filled) to `#contacto` and "Ver la cuenta ↓" / "See the sum ↓" (outlined) to `#cuenta`, and the `mailto:`. After a jump the title shows whole under the bar.
- D37 (2026-12-30, analyst): completes D14. With reduced motion the pizza is shown already cut and a portion pointed at comes out at once. A browser with no scroll-driven animations shows it cut from the start.
- D38 (2026-12-30, analyst): completes D4 and D16. These also speak of the old page and change with R55. Rules: R7 (the clause on the receipt, and Pyzza! in the one on the project pages that print), R8, R13, R25 (the bill reads as label and value pairs), R27 (its opening and the "Receipt, on the project page" item), R28 (the worked examples: the onion's 80% and the flour are no longer texts of the page, the tomato's 95% is), R48 (its opening, "Content as data" and "Print"), R58 (the "Where the rest went" row), R59 (the shared elements and the list of what fades), §3 (the receipt as an example), §6 ("Project pages") and §7 (D30). R20, R43 and §2 hold as they are.
- D39 (2026-12-30, analyst): completes D38. Scenarios: `pyzza-page` whole; `view-transition` 2, 3 and 13; `first-frame` 6; `panels-variety` 14 (the recipes and preparations rows go, the ingredients one stays) and 15 (the receipt is nowhere); the comments of `pyzza-panel` 3 and 13. QA: Flow 42 whole, Flow 11 steps 1 and 2 (the typeface, the images that leave), Flow 12 (a step for the two share cards), Flow 21 step 11, Flow 44 step 1, Flow 46 step 8, Flow 47 step 3 and Flow 48 step 5.

## Open questions

- Q1 (2026-12-30, analyst): two pizzas of the approved menu leave out an ingredient that the app's own menu names: "Choclo y verdeo" ("aceitunas negras") and "Tomate y ajo" ("aceitunas verdes", in sight in its photo). The other nine match. Do the two lines say it?
  1. Yes, as in the app (recommended): "Salsa blanca vegana, choclo, cebolla de verdeo, aceitunas negras" / "Vegan white sauce, corn, spring onion, black olives" and "Tomate, ajo, orégano, perejil, aceitunas verdes" / "Tomato, garlic, oregano, parsley, green olives". The eleven lines match their source.
  2. No, they stay as approved. Nothing they say is false, but they are shorter than the app's.

  It does not hold the spec: with no answer, they stay as approved (D2).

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
