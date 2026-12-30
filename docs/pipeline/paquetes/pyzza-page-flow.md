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
- D40 (2026-12-30, orchestrator): the eleven lines of the menu say what the app's own menu says. "Choclo y verdeo" gains "aceitunas negras" / "black olives" and "Tomate y ajo" gains "aceitunas verdes" / "green olives", each where the app names it. The sample leaves them out. The user sees it when the scenarios are shown.

## Open questions

None (Q1, on those two lines, is answered by D40).

## Specs

Quoted from `docs/spec.md`. D21 and D23 are about how the roles work and add no rule; D39 is for gherkin-writer and qa.

- **S1** (R55, D1, D2, D4, D18, D20, D22): «**R55** The Pyzza! project page, the eighth one, at `reimon.dev/es/pyzza/` and `reimon.dev/en/pyzza/` (R18), does not follow the structure of the others: it answers one question, what a pizza costs, with the pizza itself, whole and with its price, as the customer sees it; cut by what each part costs, beside the bill; and then the whole menu, whose prices move with the price of an ingredient. It follows R48's rules for every project page (content as data, language, name, top bar, contact, no horizontal scroll at R48's sizes), with R10 and R11, and R8's static build. It has no section name lines, no figures, no callout, no grid of cards and no receipt. It names no endpoint (R47); its facts and figures come from the app's code and data; it gives no sales or customer figures; and it does not link or name the app's repository, which is private (R5), nor any address outside the site. The CV does not change, and neither do the redirects of `docs/cloudflare.md`: the address is the same. Its design is the sample approved on 2026-12-30, its texts in both languages included; where the sample and this rule differ, this rule holds. Its content is data of `src/core` in both languages (R48), with no `sections`, `figures` or `callout`: it has `served`, `bill`, `prices` and `made`. It travels to and from its panel with a view transition (R59).»
- **S2** (R55 Pyzza! title and description, D4, D19): «**Pyzza! title and description**: "Pyzza! — reimon.dev"; "Pyzza!: la aplicación que calculaba el costo real de cada pizza vegana de un emprendimiento propio en La Plata. Ingredientes, preparaciones, merma, gas y margen, en un solo precio." / "Pyzza!: the app that worked out the real cost of every vegan pizza I sold from my own business in La Plata. Ingredients, preparations, trim waste, gas and margin, in a single price.". Its share cards are `assets/og/pyzza.jpg` and `assets/og/en/pyzza.jpg` (R16, §6), and they show this page's header; no other card changes with this rule.»
- **S3** (R55 Pyzza! back link, D4): «**Pyzza! back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#pyzza`, the Pyzza! panel (R18), in the top bar with the language toggle.»
- **S4** (R55 Pyzza! look, D5, D32): «**Pyzza! look**: dark (R20), with no theme and no toggle: the ground is the app's bar, #212529, the menu stands on the red of the sauce, #8f2019, and the yellow of the cheese, #f4b73f, is the accent, the ground of the bill's totals and the ground of the contact. The bill is white, with its totals on the cheese. The page declares itself dark to the browser, with #212529 as its theme colour. The focus ring is the cheese on the dark ground and on the sauce, and #212529 on the cheese. Every text meets R11 but the wordmark, R11's one exception: it takes R27's colours, "Py" #3776ab and "zza!" #6c757d, which are 3.19 and 3.29 to 1 on the ground.»
- **S5** (R55 Pyzza! typeface, D6, D33): «**Pyzza! typeface**: Archivo, a variable font, in one self-hosted file, `assets/fonts/archivo.woff2` (SIL Open Font License), loaded on this page only (R8). Everything is set in it but the wordmark, which keeps its lettering, the language toggle, which stays in JetBrains Mono, and the headers of the two windows, which keep the site's lettering (R43).»
- **S6** (R55 Pyzza! order, D7): «**Pyzza! order**: the hero, the bill (`#cuenta`), the menu (`#precios`), how it is made (`#app`) and the contact (`#contacto`). No part has a name line.»
- **S7** (R55 Pyzza! hero, D7, D32, D34, D36): «**Pyzza! hero**: the panel's label, "Gastronomía · Negocio propio · 2018–2022" / "Food · My own business · 2018–2022" (R31), as it is written and not in capitals, with "Gastronomía" / "Food" in the cheese #f4b73f, not in R4's #ff8f66, and the rest in #c9ccce; the title `h1`, which is the panel's wordmark (the slice, decorative, "Py" and "zza!"; read as "Pyzza!"); the pitch "Vendía pizzas veganas con quesos vegetales propios y necesitaba saber cuánto me costaba cada una de verdad. Desarrollé la aplicación que hace esa cuenta y propone el precio de venta." / "I sold vegan pizzas with plant-based cheeses of my own making, and I needed to know what each one really cost me. I built the app that does that sum and proposes the sale price."; two buttons, "Hablemos" / "Let's talk" (filled), a jump to `#contacto`, and "Ver la cuenta ↓" / "See the sum ↓" (outlined), a jump to `#cuenta`; and a large round Margarita, described "Pizza Margarita vegana con tomate, albahaca y orégano" / "Vegan Margarita pizza with tomato, basil and oregano", with a price card on it that reads "Margarita", "$500" and "precio de 2021" / "2021 price, in pesos". From 960px wide the pizza stands beside the copy and nothing of the copy is over it, the "!" of the wordmark included; below, it is under the copy, wider than the screen, running off its right edge. It never adds a horizontal scroll. Its photo is a square file and is drawn round, as tall as wide.»
- **S8** (R55 Pyzza! bill, D8, D29): «**Pyzza! bill**: heading "La misma pizza, cortada por lo que cuesta" / "The same pizza, cut by what it costs"; lead "El cliente ve una Margarita a $500. Pyzza! ve diez costos, y acá cada porción es tan ancha como el suyo." / "The customer sees a Margarita for $500. Pyzza! sees ten costs, and here each portion is as wide as its own.". Then the bill: the ten costs of the Margarita, in this order, each a name and an amount and, on four of them, the rule of the app that shows there, under them. Spanish uses decimal commas and English decimal points ("$41,66" / "$41.66").

    | Cost | Amount | Under it |
    | --- | --- | --- |
    | "Queso de papa" / "Potato cheese" | $41,66 | "Es otra receta. Rinde para cuatro pizzas y cada una paga su parte." / "It is a recipe of its own. It makes enough for four pizzas, and each one pays its share." |
    | "Tomate" / "Tomato" | $41,26 | "Lleva 400 g y se pagan 421: el tomate rinde 95 %, y lo que se descarta también cuesta." / "It takes 400 g and pays for 421: tomato yields 95%, and what is trimmed away costs money too." |
    | "Caja" / "Box" | $23,00 | |
    | "Prepizza" / "Pizza base" | $21,40 | "Otra receta dentro de la receta, con su propia hora de horno." / "Another recipe inside the recipe, with an hour of oven of its own." |
    | "Albahaca" / "Basil" | $17,50 | |
    | "Salsa de tomate" / "Tomato sauce" | $11,78 | |
    | "Aceite de oliva" / "Olive oil" | $5,80 | |
    | "Orégano" / "Oregano" | $2,96 | |
    | "Gas" | $1,06 | "20 minutos de horno, por lo que consume y lo que vale el gas." / "20 minutes in the oven, by what it burns and what gas costs." |
    | "Sal" / "Salt" | $0,40 | |

    Under them, on the cheese, three totals: "Hacerla cuesta" / "Making it costs" $166,82, the sum of the ten; "Con un margen de 200 %" / "With a 200% margin" $500,46, three times the $166,82 shown; and "En la carta" / "On the menu" $500, in the largest type of the bill, with "redondeado a los $50 más cercanos" / "rounded to the nearest $50" under its label. Every amount matches the costing capture of the panel (R27). The bill reads as label and value pairs (R25). It does not move with the prices of the menu part: it is the Margarita at the 2021 prices.»
- **S9** (R55 Pyzza! cut pizza, D8, D18): «**Pyzza! cut pizza**: beside the bill from 960px wide, where it stays in view while the bill goes by, and between the lead and the bill below, the Margarita drawn as a pizza cut in ten portions, one for each cost, each as wide as its cost is of the $166,82, clockwise from the top in the order of the bill. The potato cheese, tomato, base, basil and sauce portions show what they are in a photo; the box, the olive oil, the oregano, the gas and the salt are portions of one colour. Price cards are stuck on the six widest, each a short name and the amount: "Queso" / "Cheese", "Tomate" / "Tomato", "Caja" / "Box", "Prepizza" / "Base", "Albahaca" / "Basil" and "Salsa" / "Sauce". The pizza and its cards are decoration, hidden from assistive technology: the bill is the text.»
- **S10** (R55 Pyzza! pointing and motion, D14, D37): «**Pyzza! pointing and motion**: pointing at a line of the bill or at a portion of the pizza pulls that portion out and underlines its line in the cheese, until the pointer leaves or points at another. The pizza is cut, its portions coming apart, as it scrolls into view. Both are decoration. With reduced motion (R21) the pizza is shown already cut and a portion pointed at comes out at once; a browser with no scroll-driven animations shows it cut from the start.»
- **S11** (R55 Pyzza! menu part, D7, D9): «**Pyzza! menu part**: heading "Subí un precio y mirá la carta" / "Raise a price and watch the menu"; lead "Los insumos cambiaban de precio seguido. La app vuelve a calcular las preparaciones, las once pizzas y la carta con cada precio nuevo. Acá hace lo mismo." / "Supplies changed price often. With every new price the app works out the preparations, the eleven pizzas and the menu again. Here it does the same.". Then, in this order: six ingredients, one picked at a time ("Harina" on arrival), each its name and its price; the price of the one picked, large, with the ingredient and its pack ("Harina, el kilo" / "Flour, a kilo"), a slider that moves it and a sentence that says what the menu does; "Lo que cuesta hacer" / "What it costs to make", with three costs, "Prepizza" / "Pizza base" ($21,40), "Queso de papa" / "Potato cheese" ($41,66) and "Una Margarita" / "One Margarita" ($166,82); the button "Volver a los precios de 2021" / "Back to the 2021 prices"; and "La carta" / "The menu", with the eleven pizzas. From 960px wide the menu stands at the right of the rest; below, all of it is one column.»
- **S12** (R55 Pyzza! ingredients, D9, D28): «**Pyzza! ingredients**: the slider of each goes from half its 2021 price, rounded up, to three times it, in whole pesos. Prices of ingredients are written whole and with no thousands separator ("$1155"), as in the app.

    | Ingredient | Its pack, as written | 2021 price | Slider | What the pack holds | Left once trimmed |
    | --- | --- | --- | --- | --- | --- |
    | "Harina" / "Flour" | "el kilo" / "a kilo" | $45 | $23 to $135 | 1000 g | 100 % |
    | "Papa" / "Potato" | "el kilo" / "a kilo" | $48 | $24 to $144 | 1000 g | 90 % |
    | "Tomate" / "Tomato" | "el kilo" / "a kilo" | $98 | $49 to $294 | 1000 g | 95 % |
    | "Limón" / "Lemon" | "el kilo" / "a kilo" | $150 | $75 to $450 | 1000 g | 70 % |
    | "Levadura nutricional" / "Nutritional yeast" | "los 200 g" / "for 200 g" | $385 | $193 to $1155 | 200 g | 100 % |
    | "Aceite de oliva" / "Olive oil" | "el medio litro" / "a half litre" | $290 | $145 to $870 | 500 ml | 100 % |»
- **S13** (R55 Pyzza! pizzas, D28, D40): «**Pyzza! pizzas**: the eleven, always in this order, the app's from the cheapest to make to the dearest at the 2021 prices, each with its photo, its name, its toppings and its price. The toppings say what the app's own menu says. The menu keeps this order while prices move, though the app sorts it again: rows that change places would move what is under the slider.

    | Name | Toppings | 2021 price |
    | --- | --- | --- |
    | "Margarita" | "Tomate, albahaca, orégano, oliva" / "Tomato, basil, oregano, olive oil" | $500 |
    | "Fugazza" | "Cebolla rehogada, orégano, aceitunas verdes" / "Softened onion, oregano, green olives" | $550 |
    | "Ratatouille" | "Confit de tomate, zucchini, cebolla y berenjena" / "Confit of tomato, courgette, onion and aubergine" | $550 |
    | "Espinaca y cherry" / "Spinach and cherry tomato" | "Espinaca, nuez moscada, cherrys salteados" / "Spinach, nutmeg, sautéed cherry tomatoes" | $550 |
    | "Napolitana" | "Tomate, orégano, alcaparras, aceitunas verdes" / "Tomato, oregano, capers, green olives" | $550 |
    | "Choclo y verdeo" / "Corn and spring onion" | "Salsa blanca vegana, choclo, cebolla de verdeo, aceitunas negras" / "Vegan white sauce, corn, spring onion, black olives" | $600 |
    | "Funghi" | "Champiñones, rúcula, aceitunas negras" / "Mushrooms, rocket, black olives" | $600 |
    | "Tomate y ajo" / "Tomato and garlic" | "Tomate, ajo, orégano, perejil, aceitunas verdes" / "Tomato, garlic, oregano, parsley, green olives" | $600 |
    | "Morrones asados" / "Roasted peppers" | "Conserva de morrón asado y ajo en aceite" / "Preserved roasted pepper and garlic in oil" | $600 |
    | "Escabeche" | "Berenjena, zanahoria, cebolla y ajo en escabeche" / "Pickled aubergine, carrot, onion and garlic" | $600 |
    | "Brócoli y morrón" / "Broccoli and red pepper" | "Brócoli, morrón asado, ajo, aceitunas negras" / "Broccoli, roasted pepper, garlic, black olives" | $650 |»
- **S14** (R55 Pyzza! costing, D3, D9, D29): «**Pyzza! costing**: the three costs and the eleven prices are worked out as the app does, with the prices, recipes and settings of its last database (July 2021). The amounts they need are public, in `src/core/costing.mjs`. "To the cent" rounds to two decimals, a half going up.
    - An **ingredient** of the six costs its price divided by what the pack holds, times the amount used divided by the share left once trimmed, to the cent: 400 g of tomato are paid as 421,05 g, $41,26 at $98.
    - The **gas** of some minutes of oven is $3,1904 an hour (0,32 of consumption by $9,97), by the minutes.
    - A **preparation** costs a pizza: what it takes of the six, costed, plus the rest of what it takes, divided by the pizzas it makes and times the shares the pizza takes, plus the gas of its minutes, to the cent. As in the app, each pizza carries the minutes of a preparation whole and not its share of them, and once even when it takes two shares.
    - A **pizza** costs what it takes itself of the six, costed, plus the rest of what it takes, its preparations, a box of $23 and the gas of its minutes; its cost is that sum to the cent.
    - Its **price** is that sum with a 200 % margin (three times it, taken before it is rounded to the cent, then to the cent), rounded to the nearest $50, a half going up. With lemon at $398 the Escabeche costs $225,00 and is $650: the sum is a little under $225, and three times it rounds to $674,99. The bill's $500,46 is three times the $166,82 it shows, as the app's costing shows it.

    The preparations ("the rest" is what the ingredients a slider does not move cost, at their 2021 prices):

    | Preparation | Pizzas it makes | Oven minutes | Of the six | The rest |
    | --- | --- | --- | --- | --- |
    | Pizza base | 4 | 60 | 1000 g flour | $27,83 |
    | Tomato sauce | 4 | 0 | none | $47,13 |
    | Potato cheese | 4 | 15 | 500 g potato, 10 ml olive oil, 30 g yeast, 200 g lemon | $30,37 |
    | Roasted peppers | 10 | 20 | 50 ml olive oil | $325,90 |
    | Ratatouille | 4 | 60 | 500 g tomato, 50 ml olive oil | $230,63 |
    | Escabeche | 3 | 30 | none | $204,19 |
    | Softened onion | 1 | 20 | none | $60,03 |
    | Garlic in oil | 8 | 0 | 150 ml olive oil | $177,59 |
    | White sauce | 6 | 5 | 90 g flour | $287,54 |
    | Sautéed cherry tomatoes | 1 | 10 | none | $20,48 |

    The pizzas ("usual" is one share each of the pizza base, the tomato sauce and the potato cheese):

    | Pizza | Oven minutes | Of the six | The rest | Preparations, one share each unless said |
    | --- | --- | --- | --- | --- |
    | Margarita | 20 | 10 ml olive oil, 400 g tomato | $20,86 | usual |
    | Fugazza | 15 | none | $28,00 | pizza base, potato cheese, softened onion |
    | Ratatouille | 20 | none | $0,00 | usual, ratatouille |
    | Spinach and cherry tomato | 15 | none | $64,20 | usual, cherry tomatoes |
    | Napolitana | 15 | 5 ml olive oil, 400 g tomato | $41,96 | usual |
    | Corn and spring onion | 15 | none | $86,00 | pizza base, tomato sauce, white sauce |
    | Funghi | 15 | none | $100,87 | usual |
    | Tomato and garlic | 15 | 400 g tomato | $32,56 | usual, garlic in oil |
    | Roasted peppers | 15 | none | $2,96 | usual, garlic in oil, two shares of roasted peppers |
    | Escabeche | 15 | none | $5,92 | usual, escabeche, garlic in oil |
    | Broccoli and red pepper | 15 | none | $40,96 | usual, roasted peppers, garlic in oil |»
- **S15** (R55 Pyzza! recalculation, D9, D28): «**Pyzza! recalculation**: as the slider moves, the price of the ingredient, the three costs and the eleven prices follow at once. Changes stay when another ingredient is picked, so the six add up. An ingredient's price or one of the three costs that differs from its 2021 value takes the accent; a pizza whose price differs from its 2021 price takes the accent and says what it was before the new price, "antes $500" / "was $500". Only the eleven prices of the menu say what they were. A price taken back by hand to its 2021 value has not moved. "Volver a los precios de 2021" is shown while any ingredient differs from its 2021 price; it puts the six back and keeps the ingredient picked. The sentence says one of five things, counting the pizzas whose price differs from 2021:

    | When | Spanish | English |
    | --- | --- | --- |
    | No ingredient differs from its 2021 price (on arrival) | "Estos son los precios de 2021, en pesos." | "These are the 2021 prices, in Argentine pesos." |
    | An ingredient does and no pizza's price does | "Cambió el costo, pero ningún precio de la carta: el redondeo a $50 lo absorbe." | "The cost changed, but no price on the menu did: rounding to $50 absorbs it." |
    | One pizza | "Cambia 1 de las 11 pizzas." | "1 of the 11 pizzas changes." |
    | Two to ten (the count in place of 7) | "Cambian 7 de las 11 pizzas." | "7 of the 11 pizzas change." |
    | The eleven | "Cambian las 11 pizzas." | "All 11 pizzas change." |

    For example, one price moved from arrival:

    | Move | Pizza base | Potato cheese | One Margarita | Margarita on the menu | Menu | Sentence |
    | --- | --- | --- | --- | --- | --- | --- |
    | none | $21,40 | $41,66 | $166,82 | $500 | as in 2021 | the 2021 prices |
    | Flour to $46 | $21,65 | $41,66 | $167,07 | $500 | no price changes | the cost changes |
    | Tomato to $104 | $21,40 | $41,66 | $169,35 | $500 | no price changes | the cost changes |
    | Tomato to $105 | $21,40 | $41,66 | $169,77 | $500 | Tomate y ajo $600 → $650 | 1 |
    | Potato to $24, its lowest | $21,40 | $38,33 | $163,49 | $500 | Fugazza $550 → $500, Brócoli y morrón $650 → $600 | 2 |
    | Flour to $108 | $37,15 | $41,66 | $182,57 | $550 | all but Brócoli y morrón change | 10 |
    | Flour to $109 | $37,40 | $41,66 | $182,82 | $550 | every price changes, Brócoli y morrón $650 → $700 | all 11 |

    And at the ends of each slider, the other five at their 2021 prices:

    | Ingredient | Lowest: Margarita's cost and price, pizzas that change | Highest: Margarita's cost and price, pizzas that change |
    | --- | --- | --- |
    | Flour ($23, $135) | $161,32, $500, 4 | $189,32, $550, 11 |
    | Potato ($24, $144) | $163,49, $500, 2 | $180,15, $550, 8 |
    | Tomato ($49, $294) | $146,19, $450, 4 | $249,35, $750, 4 |
    | Lemon ($75, $450) | $161,46, $500, 3 | $188,25, $550, 10 |
    | Nutritional yeast ($193, $1155) | $159,62, $500, 3 | $195,70, $600, 10 |
    | Olive oil ($145, $870) | $163,20, $500, 1 | $181,32, $550, 7 |

    With the six at their lowest, the Margarita costs $121,17 and the eleven change: in the menu's order, $350, $450, $450, $500, $400, $550, $550, $450, $550, $550, $550. With the six at their highest, it costs $349,99 and the eleven change: $1050, $800, $950, $800, $1100, $650, $850, $1200, $1000, $950, $1000. Changes adding up: flour to $135 and then tomato to $294 give a Margarita of $271,85, $800 on the menu; "Volver a los precios de 2021" then brings the six, the costs and the menu back, with "Tomate" still picked.»
- **S16** (R55 Pyzza! controls, D11, D27): «**Pyzza! controls**: the ingredients are a group named "Ingrediente" / "Ingredient" of native radio buttons, each named by its ingredient and its price ("Harina $45" / "Flour $45"). The price is moved by a native slider, a peso a step, named by the ingredient picked ("Harina" / "Flour"), with its value read "$45 el kilo" / "$45 a kilo", in the HTML too. Radios and slider answer their own keys (R10), and every control has a touch target of at least 44 by 44 pixels. Each pizza of the menu is a heading, its name, then its toppings and its price; "antes $500" is read before the new price, and only once it has moved. The photos of the menu are decoration. The sentence is announced politely when a move ends, not at each step: with the pointer on release, and with the keys at each press. It is announced only when it says something new: pressing the right arrow twice from $45 of flour ($46, $47) announces "Cambió el costo…" once. Nothing is announced on arrival or on picking an ingredient. "Volver a los precios de 2021" is a move: its sentence is announced and the focus goes to the slider, and the page scrolls only if the slider is out of view.»
- **S17** (R55 Pyzza! room, D12, D25, D26): «**Pyzza! room**: from 360px wide up, in both languages, nothing under the slider moves, nor the slider itself, when an ingredient is picked, when one price or the six move along their whole range, or when they are reset: the price, the pack, the sentence, the button and each "antes $500" keep their room. For example, picking "Levadura nutricional" or "Aceite de oliva" leaves the slider where it was, and so does a yeast price of four digits; with the six at their highest, "$1200" and its like move no row of the menu. Below 960px wide the slider, with its price and its sentence, stays in view under the top bar while the menu goes by, if the window is at least 480px tall; from 960px wide the column of the ingredients, the three costs and the button does, where it fits whole. Elsewhere they scroll with the page, as at 844x390, 640x360 and 960x540. No focused control is covered by the top bar or by the slider (R10).»
- **S18** (R55 Pyzza! memory, D10, D24): «**Pyzza! memory**: nothing of the menu is stored or sent. Every way back to the page opens it as on arrival, with the 2021 prices, "Harina" picked and nothing announced: a reload, a change of language, and leaving the page and coming back, the browser's Back included.»
- **S19** (R55 Pyzza! how it is made, D17, D29): «**Pyzza! how it is made**: heading "No guarda ningún costo: lo calcula cada vez" / "It stores no cost: it works it out every time"; "Cambiar un precio no obliga a corregir nada más. Cada costo sale del último precio de cada ingrediente en el momento de abrir la página, y los precios anteriores quedan guardados con su fecha." / "Changing a price leaves nothing else to correct. Every cost comes from the latest price of each ingredient the moment the page opens, and the former prices are kept with their date."; "La carta, con fotos y precios, es pública. El detalle de los costos queda detrás del inicio de sesión." / "The menu, with photos and prices, is public. The cost breakdown stays behind the sign-in."; in one line of names split by "·", not chips and not translated (R1), "Python · Flask · Jinja · MySQL · Bootstrap · JavaScript"; and two windows, still images and not buttons (R17, R58), in the site's window frame (R43): the panel's costing capture, header "Costeo · Margarita" / "Costing · Margarita", described as on the panel, and the ingredients list, header "Ingredientes" / "Ingredients", described "Ingredientes con cantidad, rendimiento y precio" / "Ingredients with quantity, yield and price", shown from its top and as tall as the costing. From 960px the two stand side by side; below, one under the other.»
- **S20** (R55 Pyzza! contact, D4, D18): «**Pyzza! contact**: "¿Sabés cuánto te cuesta de verdad lo que vendés?" / "Do you know the real cost of what you sell?", "Puedo convertir tus recetas, insumos y precios en una herramienta que calcule el costo real y el precio de venta." / "I can turn your recipes, supplies and prices into a tool that works out the real cost and the sale price.", the address as a `mailto:` button and "Volver al portfolio" / "Back to the portfolio" to `../#pyzza`.»
- **S21** (R55 Pyzza! links, D18, D36): «**Pyzza! links**: besides the language toggle, five anchors, all in the same tab: two to `../#pyzza`, the jumps `#contacto` and `#cuenta`, and the `mailto:`. After a jump the title of the part shows whole under the top bar. The page links no repository and no address outside the site.»
- **S22** (R55 Pyzza! images, D17, D18, D35): «**Pyzza! images**: the photos of the pizzas, whole, in portions and on the menu, are crops of the app's own captures. The photos of the menu are shown 72px wide, in files no wider than 144px (R15). The recipes and preparations captures and their narrower copies, the whole ingredients capture (`pyzza-ingredientes.webp`) and its two copies (the page shows its crop, `pyzza-ingredientes-lista.webp`) and `pyzza-pizza-420.webp`, ten files, leave the site, and their entries leave `IMAGES` of `src/core/rules.mjs`.»
- **S23** (R55 Pyzza! without scripts, D13, D30, D31): «**Pyzza! without scripts**: everything reads, with the 2021 prices and the radios and the slider disabled, and the jumps work. The disabled controls keep their look, their text at 7.79 to 1, with the ordinary pointer and no underline on hover. "Volver a los precios de 2021" and each "antes $500" are in the HTML, hidden from sight and from assistive technology until a price moves. The six texts that only a moved price or another ingredient shows are not in the HTML (§7).»
- **S24** (R55 Pyzza! panel, D16): «**Pyzza! panel**: the wordmark, the lead of R34, the costing window (R27) and the panel's one link, "Continuar leyendo →" / "Continue reading →", to `pyzza/` in the same tab, drawn as a button filled with the panel's light blue #8bbce8 with dark text that reaches 4.5 to 1 (R11), under the lead; it is shown at every size (R14) and printed (R7), and nothing of the panel drops.»
- **S25** (§3, D38): «Each panel carries only facts present in the printable CV (a worked example taken from an app's own data that illustrates a claim the CV states, like the Margarita's bill on the Pyzza! project page (R55), is not a separate fact)»
- **S26** (R7, D20, D38): «The reiBOT project page prints under the same rules (R48, R52); the bdd-pipeline page has no print rule (R61).»
- **S27** (R7, D38): «The Pyzza! panel prints its lead and its costing capture whole, uncropped and without the tilt, in its window with its header (R27, R43).»
- **S28** (R8, D6, D38): «The project page `pyzza/` (R55), and no other page, loads Archivo, a variable font: one self-hosted file, `assets/fonts/archivo.woff2` (SIL Open Font License).»
- **S29** (R13, D6, D33, D38): «`pyzza/` (R55) is dark, with the yellow of cheese as its accent, and all of it is set in Archivo (R8), technical data included, but the wordmark, the language toggle, which stays in JetBrains Mono, and the headers of its two windows (R43).»
- **S30** (R25, D8, D38): «On the Pyzza! page the Margarita's bill reads as label and value pairs in the page language, and the pizza cut beside it, with its price cards, is hidden from assistive technology (R55).»
- **S31** (R27, its item "Receipt, on the project page" removed, D8, D16, D38): «It shows one capture of the app, the costing, in a browser window that takes most of the panel (R58): the Margarita receipt is nowhere on the site, its amounts being the bill of the project page (R55), and the two pizza polaroids left it, as the author decided; the panel has no bullets, no chips, no receipt, no thumbnails and no polaroids.»
- **S32** (R28, D38): «The worked examples of the Pyzza! page (the amounts of the Margarita's bill, tomato yielding 95 %) are not in the CV.»
- **S33** (R48, D4, D38): «the pages of R50 and R64 are light, have their own colours and typefaces, and have no sections or figures; the page of R55, dark, has its own colours and typeface and no sections or figures either.»
- **S34** (R48 Content as data, D4, D38): «Nor does the data of the Pyzza! page: it has `served`, `bill`, `prices` and `made` (R55).»
- **S35** (R48 Print, D20, D38): «**Print**: the reiBOT page (R52) prints as R48's page, and this is how it prints: under R7, in dark ink on a light background in A4 portrait, with the corner toggle and the buttons hidden and every section whole. The bdd-pipeline page has no print rule of its own (R61).»
- **S36** (R58, D8, D38): «the captures stay in the details except one per panel that describes the project and draws attention; button texts that are short and do not all say the same ("Continuar leyendo", "Ver más detalles"); the Pyzza! receipt stays for the details (today its amounts are the bill of the Pyzza! page, R55) and the polaroids do not come back;»
- **S37** (R58 Where the rest went, D8, D17, D35, D38): «| Pyzza! | the Margarita receipt, the recipes, preparations and ingredients captures, the five bullets, the chips | the ingredients capture, cropped, in the page's how it is made, and the Margarita's amounts as its bill (R55); the receipt, the recipes and preparations captures and the two polaroids leave the site |»
- **S38** (R59 Shared elements, D15, D38): «Pyzza!'s title (the wordmark) and label,»
- **S39** (R59 Shared elements, D15, D38): «Nor are Pyzza!'s panel's lead, costing window, which has no pair on the page, and button, or its page's pitch, buttons, pizzas, bill, menu and windows: they cross with the fade.»
- **S40** (§6 Project pages, D38): «**Project pages**: the eleven detail pages, one scrolling column with a top bar, a header, sections (moments in Mate, Tinta y Disparate's, R64; in Tareas Hogar's, the row of a chore and blocks with no name line, R50; in Pyzza!'s, a pizza, its bill, its menu and how it is made, with no name line, R55) and a contact call to action (R48 to R57, R64). Each has a layout of its own (the bdd-pipeline page R61, Germinator R49, reiBOT R52, Curso Inicial R53, Cinema CEFI R54, Pyzza! R55, Centro de Estudiantes R56, Turnero del CED R51, Tareas Hogar R50, Menú R57 and Mate, Tinta y Disparate R64), with unnumbered sections or moments, and reaches its panel and is reached from it with a view transition (R59).»
- **S41** (§7, D13, D30, D38): «The HTML carries every text of the page in its language with no script run, with two exceptions.»
- **S42** (§7, D13, D30, D38): «On `pyzza/` (R55) they are the six texts of its `prices` that only a moved price or another ingredient shows, and no others: the `pack` of the yeast ("los 200 g" / "for 200 g") and of the olive oil ("el medio litro" / "a half litre"), and `says.same`, `says.one`, `says.many` and `says.all`.»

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
