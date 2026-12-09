# Package: pyzza-panel

Visual and copy redesign of the vegan pizza venture panel (`#pizzas`): the Pyzza! wordmark as title, the app's own palette, a lead and five benefit bullets built from facts verified in the app's source and data (`~/Work/pizza/flask_app.py`, `~/Work/pizza/dump-pizzas.sql`), the Margarita costing capture cropped and uncovered, and a receipt that shows how the app reached its sale price. Product intent (L1, message 9): persuade a possible client, with verified facts only, that the author programs and designs well, for an app that cannot be shown live.

Approved visual direction: `tmp/pyzza/sample.diff`, assets in `tmp/pyzza/assets/`, screenshots `tmp/pyzza/v10-*.png` (design gate passed, message 11). Implementation roles redo the sample with tests; the sample itself is not committed.

## Log

- L1 (2026-12-09): original user request, the whole sequence, verbatim:
  1. «quiero q mejores visualmente el panel de pyzza!»
  2. Answer to «¿Hacia dónde querés llevarlo?»: «Limpiar la app (Recommended)» (crop the capture to the Margarita costing modal, without the olive backdrop, larger and readable; polaroids beside the window, not covering it).
  3. «tmb quiero q mejores el texto del panel, q el nombre de la app se vea grande y en sus colores originales, de hecho intenta integrar los colores de la app»
  4. «examina lo q tenia cargado en la app para completar el texto»
  5. «no me gusta tanto el titulo q dice pizzas veganas» → answer: «Pyzza! como título (Recommended)» (the wordmark becomes the panel title; the vegan pizza business goes into the copy).
  6. «no me gusta la tarjeta en el medio» (no boxed card in the text column).
  7. «se ve rara la pantalla de la captura de pantalla en mobiles» (phones: no narrow window with polaroids covering it).
  8. «pq haces tan grandes los bordes del explorador falso de la captura?» (thinner fake browser bar).
  9. «la idea del cv es intentar convencer al lector q soy muy bueno programando y diseñando, en el caso de las apps q no puedo mostrar funcionando en vivo necesito q hagas un esfuerzo extra por transmitir todas las bondades q tenia la app para q un posible cliente me solicite algo parecido o mejor»
  10. Answer to the phone question: «1» = «se ven los cinco beneficios y el ticket; la captura grande y las polaroids se esconden (la captura queda en la tira de miniaturas, para ampliarla)».
  11. Design gate approval of the sample (`tmp/pyzza/sample.diff`): «si».

## Specs

## Decisions

- D1 (2026-12-09, analyst): the panel title is the app's wordmark, not «Pizzas veganas»: a pizza slice (the app's favicon is the pizza emoji), then «Py» in #3776AB and «zza!» in #6c757d, italic 700, large; the vegan pizza business moves into the lead. Why: L1.3 «q el nombre de la app se vea grande y en sus colores originales» and L1.5 «Pyzza! como título (Recommended)»; colours from `~/Work/pizza/static/custom.css` (`.highlight` #3776AB, `.navbar .title` #6c757d). Contrast and heading font of the wordmark: see P3.
- D2 (2026-12-09, analyst): the panel takes the app's palette: Bootstrap's dark background (#2b3035 to #141719), a soft #dc3545 glow, basil green #5cc98a for the bullet marks (the app's + buttons are #198754), light blue #8bbce8 as the panel accent; the label keeps the Gastronomía chapter colour, and the panel stays dark in both themes. Why: L1.3 «intenta integrar los colores de la app»; R4 (one colour per chapter) and R20 (project panels keep their dark palette in both themes) already require the last two.
- D3 (2026-12-09, analyst): the lead, in both languages, says the vegan pizza business in La Plata with its own plant-based cheeses (potato Paparella, sunflower mozzarella, peanut cheese), then «Para ponerles precio sin adivinar, programé Pyzza!.» / «To price them without guessing, I built Pyzza!.» (exact text in the sample). Why: L1.5 (the business goes into the copy) and the approved sample (L1.11).
- D4 (2026-12-09, analyst): five benefit bullets, each «Head: detail», with the sample's exact es/en text: real cost of each pizza; recipes inside recipes; trim waste per ingredient (onion yields 80 %); one price change recalculates all eleven pizzas, every price dated; ready to sell (adjustable margin, price rounded to $50, public menu with photo and price). One correction to the sample: the fourth bullet's example ingredient is flour, not tomato — es «cargás la harina nueva y se actualizan las once pizzas, con cada precio fechado», en «enter the new flour price and all eleven pizzas update, every price dated». Why: L1.9 asks to sell the app and the brief allows verified facts only; in `dump-pizzas.sql` fresh tomato goes only into Margarita, Napolitana, Tomate y Ajo and (through the Ratatouille preparation) Ratatouille, while Harina 000 goes into the Prepizza preparation that all eleven recipes use.
- D5 (2026-12-09, analyst): the copy counts eleven pizzas; the twelfth row of the app's data («Mila de Garbanzo», no photo, no description, no baking time) is unfinished and not counted. Why: a recipe without photo or description was never on the menu; counting it would overstate.
- D6 (2026-12-09, analyst): no boxed card in the text column; the bullets are a plain list with thin rules. Why: L1.6 «no me gusta la tarjeta en el medio».
- D7 (2026-12-09, analyst): on screens 960px wide or more, the figure is the Margarita costing capture cropped to the app's navbar and the costing modal (no olive backdrop), in a fake browser with a thin bar (16px, 6px dots, 8px radius), nearly flat (rotated -1deg), with nothing over it; below it the receipt (see D11), and the two pizza polaroids beside the receipt. Why: L1.2 (crop, larger, readable, polaroids not covering it), L1.8 (thinner bar), L1.11.
- D8 (2026-12-09, analyst): on phones (360x640 and 390x844) the big browser window and the two polaroids are not shown; the costing capture becomes a fourth thumbnail «Costeo» / «Costing» in the strip, which opens the viewer; the five bullets and the receipt stay. Below 720px wide only the bullet heads are seen (the detail after the colon is trimmed). On the short phone (360x640) the receipt is trimmed too. R24's phones row gains these pieces; the short-phone entry «the polaroid captions» no longer applies to any panel. Why: L1.7 and L1.10 «se ven los cinco beneficios y el ticket; la captura grande y las polaroids se esconden (la captura queda en la tira de miniaturas, para ampliarla)»; the short-phone receipt and the heads-only bullets are in the approved sample (L1.11). Tablets: see P2.
- D9 (2026-12-09, analyst): Pyzza! keeps four R17 screenshots — recipe costing, recipes, preparations, ingredients — and the page keeps 21 enlargeable screenshots in all; the costing capture is one screenshot whichever place shows it (big window or fourth thumbnail), never drops, and the viewer shows the cropped capture. The uncropped capture with the olive backdrop leaves the page. Why: R17 and R24 (screenshots never drop) already require it; L1.2 chose the crop.
- D10 (2026-12-09, analyst): screen readers get the whole panel at every size (R25): the bullet details, the receipt and the polaroids' descriptions and captions stay available where they are trimmed; the costing capture is announced once at each size, not twice; the title's accessible name is «Pyzza!» and the slice is decorative; the receipt reads as label and value pairs in the page language. Why: R25 already states it; the duplicate capture is a repeat, which R25 hides from assistive technology.
- D11 (2026-12-09, analyst): the receipt is content, not decorative artwork: a white till receipt in the app's colours, «Margarita · costo real» / «Margarita · real cost», with the rows of the sample (ingredients (5), preparations (3), box, gas for 20 oven minutes, cost, with a 200 % margin, sale price $500 in green) and the note «Redondeado a $50 · precios de 2021» / «Rounded to $50 · 2021 prices», Spanish with decimal commas and English with decimal points. In print (R7) it prints, together with the full bullets, the capture and the polaroids with their captions. Why: L1.10 names it («y el ticket») as content kept on phones; R7 prints every text R24 trims. Its cost line and its currency: see P4 and P5.
- D12 (2026-12-09, analyst): «Pyzza!» is a name and is not translated; every other new string (bullets, receipt, the «Costeo» caption) has both languages. Why: R1.
- D13 (2026-12-09, analyst): the panel has no link to the app. Why: the app is not public (R5); «carta pública» describes what the app did, not a live address.
- D15 (2026-12-09, user): P1, facts on the panel that the printed CV lacks: «Agregar una línea al CV» — a short line on what Pyzza! does is added to the CV (`cv.html`) and `cv.pdf` is regenerated, so the web and the PDF say the same; the PDF must still fit two A4 pages.
- D16 (2026-12-09, user): P2, tablets (768x1024): «Polaroids junto al ticket (Recommended)» — on tablets the two polaroids show beside the receipt and the capture stays as the fourth thumbnail; R24 does not change.
- D17 (2026-12-09, user): P3, the wordmark's contrast and font: «Tratarlo como logotipo (Recommended)» — it keeps its original colours and lettering, R11 and R13 gain an exception for the logotype (WCAG exempts logotypes), and screen readers read «Pyzza!».
- D18 (2026-12-09, user): P4, the receipt's cost line: «Seguir el orden de la app (Recommended)» — ingredients, preparations and box give Cost $165,76; then gas $1,06; with a 200 % margin $500,46; sale price $500. Every figure matches the capture.
- D19 (2026-12-09, user): P5, currency in English: «Nota solo en inglés (Recommended)» — the English note reads «Rounded to $50 · Argentine pesos, 2021 prices»; Spanish stays as is.
- D14 (2026-12-09, analyst): the panel keeps `#pizzas`, its place in the order and its label «Gastronomía · Negocio propio · 2018–2022», and it fits one screen at every R14 size in both languages. Why: R4, R12, R14, R18; the sample already passes `npm run fit` in all 16 combinations.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
