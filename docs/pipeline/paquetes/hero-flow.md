# Package: hero-flow

The hero leads the reader to write to Ramón. "Contactame" / "Get in touch" becomes the first and filled button at every size, phones included; the three facts say more to someone who does not know him; the small text grows; the quality seal says in words what it is and opens the bdd-pipeline page; and the language toggle, on every page, shows the code of the language it leads to instead of a globe.

The implementation is the approved design gate sample, commit `25698cc` on branch `feat/hero-flow`, not on master: read it with `git show 25698cc`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). It touches only `src/core/panels.mjs`, `src/ui/render.mjs` and `src/ui/styles.css`.

Who the hero is for: `.flawless-ui-ux/product.md`.

## Log

- L1 (2026-12-25): user request, verbatim: «sacale los objetivos, commiteá y revisá la portada». The goals left the product record (`02c0537`); the review of the hero listed nine findings.
- L2 (2026-12-25): asked how to present himself, "Desarrollador de software" or "Asesor Informático", and whether to build the sample with the findings corrected, the user answered, verbatim: «asesor, armá la muestra».
- L3 (2026-12-25): the sample was shown with its changes listed (the order of the buttons, the role kept, the three facts, the sizes, the figure clear of the name, the seal with its words and its link, "EN" / "ES" on every page); asked "¿La aprobás? Si es así, sigo con el pipeline.", the user answered, verbatim: «si, aprobado, seguí con el pipeline».

## Decisions

- D1 (2026-12-25, usuario): L2, the role stays "Asesor Informático" / "IT Consultant", on the site and in the CV. `cv.html` and `cv.pdf` do not change.
- D2 (2026-12-25, usuario): L3, the approved sample is the design and its content.
- D3 (2026-12-25, orchestrator): buttons, in this order in the page and in the tab order: "Contactame" / "Get in touch", filled with the accent, to `mailto:contacto@reimon.dev`; "Ver proyectos" / "See projects", outlined, to `#bdd-pipeline`; "Descargar CV" / "Download CV", outlined, downloading `cv.pdf`. All three show at every size, on one row. Below 720px wide, "Descargar" / "Download" is hidden visually and stays for assistive technology (R25), so the button shows "CV ↓"; there "Ver proyectos" loses its arrow, and "Contactame" takes the width that is left. From 720px the arrow is on "Ver proyectos" and not on the CV. The arrows are decoration, hidden from assistive technology. The filled button gains a ring on hover, as the panels' filled buttons have. Why: writing to Ramón is what the site is for, and phones had no way to do it before the last panel.
- D4 (2026-12-25, orchestrator): the contact button opens the email, as the code and `features/design.feature` say; R34's "it still jumps to the contact panel" is wrong and gets corrected. Why: the two contradicted each other, and the user approved a button that opens the email.
- D5 (2026-12-25, orchestrator): the three facts are, in this order: "+20 años" "de programación autodidacta" / "20+ years" "of programming, self-taught"; "4 sistemas" "usados por estudiantes de la Universidad de La Plata" / "4 systems" "used by students at the University of La Plata"; "Open source" "Neurohogar, herramientas para hogares neurodivergentes" / "Neurohogar, tools for neurodivergent homes". Why: `cv.html` states all three («más de dos décadas de práctica autodidacta en programación»; Neurohogar, «organización de código abierto dedicada a herramientas basadas en evidencia para hogares neurodivergentes»), so R6 holds. R3's contact line "25 años en el mundo de las PC…" does not change.
- D6 (2026-12-25, orchestrator): layout of the facts. Below 720px wide they are three lines, each fact beside its label, with no border; from 720px, three columns split by hairlines, the fact over its label. They are never boxes.
- D7 (2026-12-25, orchestrator): no text of the hero, the seal's words included, is under 12px at any size, and below 720px wide the facts and their labels are at least 13px. The specialization is smaller than the role at every size.
- D8 (2026-12-25, orchestrator): the 3D figure covers no text and no button of the hero at any R14 size nor on landscape phones, the lime dot of the name included. Why: at 1024x768 it covered the dot.
- D9 (2026-12-25, orchestrator): the quality seal is a link to the bdd-pipeline project page, in the same tab and the page's language: the logo at 48px at every size (72px and 56px before) with its soft shadow, and under it two lines of text, "Construido con" and "bdd-pipeline" / "Built with" and "bdd-pipeline". Its accessible name is that text, "Construido con bdd-pipeline" / "Built with bdd-pipeline"; the logo in it is decoration, and it has no tooltip, since the words now show. It stands at the bottom right of the hero, covers no text, no button and not the figure's arm, never drops, has a touch target of at least 44 by 44 pixels and a visible focus ring. It leads inside the site, so R5's count of outside links does not change. R40's "Not links" keeps holding for the insignia, the gates and the badges. In print the seal shows its logo with the dark plate and its words in dark ink.
- D10 (2026-12-25, orchestrator): the language toggle shows, instead of the globe, the code of the language it leads to: "EN" while the page is in Spanish and "ES" while it is in English, on the portfolio and on the ten project pages. Its accessible name, tooltip, `lang` and behaviour (R19) do not change; the code is hidden from assistive technology, which already gets the name.
- D11 (2026-12-25, orchestrator): the seal travels to the bdd-pipeline page with the transition the site already has for it, and nothing flies in from outside the screen: if the panel's shared pieces do so when leaving from the hero, the panel carries the names only when it is in view. No new shared name.
- D12 (2026-12-25, orchestrator): the link preview images that show the hero or the toggle are taken again with `npm run og` (R16), by **ui**. The preview keeps its alternative text.
- D13 (2026-12-25, orchestrator): tab order on the hero: the language toggle, "Contactame", "Ver proyectos", "Descargar CV", the seal, and then the bdd-pipeline panel.
- D14 (2026-12-25, orchestrator): spec clauses to change: §3 (the hero's list), R5 (the seal is a link inside the site), R7 (the printed seal has words), R14 (landscape phones show the three buttons in the first screen), R19 (the code on the toggle), R24 (the email button leaves the phones' row; the word "Descargar" of the CV button enters it), R25 (the exception of the email button goes; the seal's name comes from its text), R34 "Other copy" (the facts and the contact button), R40 (variant, quality seal, not links, sizes). A search for "seal", "globe", "email button" and the old facts must find no other reader.
- D15 (2026-12-25, orchestrator): scenarios to change, **gherkin-writer**: `design.feature` Design 3; `bdd-logo.feature` the seal's size, name and tooltip, shadow and "sits clear" ones; `screen-sizes.feature` the rows and the scenario of the hero's email button; `panel-format.feature` the contact jump one, if its comment still applies; `delivery.feature` the CV link and what prints. New ones for what no scenario states: the order of the three buttons and which is filled, the CV button's short form on phones with its full name for screen readers, the facts as lines and as columns across 720px, the seal's destination and words, and the code on the toggle on the portfolio and on a project page. QA flows: 1, 2, 3, 5, 7 (landscape phones), 9, 11 (previews), the one of what drops by size, 29 (the seal), and 47 for the seal's trip. "The globe button" becomes "the language button (EN)".
- D16 (2026-12-25, orchestrator): what the sample leaves unused (the `mini` branch of `bddMark`, `ICONS.globe`, the `.icon-btn svg` rules) is removed by the **cleaner** only after a search confirms nothing else uses it.
- D17 (2026-12-25, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master.
- D18 (2026-12-25, analyst): D8 and D9 hold on the phones people carry, with the browser's bars showing, and not only at the R14 sizes: upright from 360x560 to 430x932, on their side from 568x320 to 932x430. There the figure and the seal cover no text and no button, the seal's words cover no part of the figure, and on their side the name, the three facts and the three buttons are inside the first screen. Why: a 360x640 phone shows about 360x560 under the address bar, and the sample breaks there what the live site respects (D19). R14's list and `FIT_SIZES` do not change; the browser QA measures these sizes (Flows 7 and 29).
- D19 (2026-12-25, analyst): defects of the sample, measured in Chromium in both languages; **ui** corrects them, and what the sample shows at the sizes the user saw stays as approved.
  - (a) Short phones: at 375x550 the seal lies over the CV button and takes the tap on its centre (18 of its 44px still answer); at 360x560 it takes 12 of its 44px. On upright phones at most 600px tall the logo stands beside its two lines instead of above them, as the insignia does on the short phone (R40).
  - (b) 360x800, a very common phone size, and 360x844: the seal's words lie over the figure's arm (at 375x812 and 384x854 only the empty edge of the link touches it). A figure at most 78vw tall clears it.
  - (c) 732x412: the same, on its side. A figure at most 38vw tall clears it.
  - (d) On its side and under 360px tall (568x320, 667x331): the hero is 360px tall and the buttons end at 339px, out of the first screen; the live site ends them at 300px at 568x320, so this is a step back. At 568x320 the figure also covers the third fact.
  - (e) 320px wide: the CV button runs off the screen and the seal covers it. Under 360px wide the buttons may take two rows, the one exception to D3's single row, and nothing is cut or covered.
  - (f) Exactly 960px wide in Spanish, the buttons take two rows for lack of a few pixels; D3 wants one.
  - (g) At 640x480 the figure covers most of the CV button; the live site covers none.
  - (h) In print the seal stands centred on the page; everything else of the hero starts at the left margin, and so does the seal.
  - (i) At 1200x630, the size of the link preview, the hero is 644px tall and the picture cuts its foot; it must fit, as it does live.
  - A trial with injected styles fixed (b), (c), (f) and (i), took the seal off the button in (a) and brought the buttons of (d) back into the first screen, where the figure still has to move off the seal's words. (e), (g) and (h) were not tried.
- D20 (2026-12-25, analyst): what the sample already meets, so it is checked and not redone: at every R14 size, and at 640x360, 667x375, 740x360 and 844x390, the figure covers no text, button or seal, the hero fits its screen and nothing scrolls sideways; the smallest text is 12px (D7); the lowest contrast of the hero is 5.79 to 1 (a fact's label at 360x640) and that of the toggle's code 9.1 over any panel; Tab follows D13, each stop with its ring; the CV button is read "Descargar CV" / "Download CV" and the seal "Construido con bdd-pipeline" / "Built with bdd-pipeline" at every size. Out of this feature, because the live site already does it and neither R14 nor D18 covers it: in windows 720 to 900px wide and 481 to 600px tall the figure covers part of the third fact.
- D21 (2026-12-25, analyst): D11 made exact. A panel carries its shared names, leaving and returning, only when it is the panel in view (§5, the one crossing the middle of the screen). Leaving by the seal, and coming back to the hero with the browser's back, the pages cross with R59's fade alone: nothing of the hero carries a name, the seal's logo included, so nothing travels. Why: frozen frames of the sample show the bdd-pipeline panel's logo, title, label, chain and ghost flying in from under the screen both ways. The live site already does it from that page's links "Este sitio" and "Germinator" (R48), and the same rule corrects them. The panel's button and every way back to the panel keep travelling as now.
- D22 (2026-12-25, analyst): D12 narrowed to two pictures, `assets/og-image.jpg` and `assets/og/en/portfolio.jpg`: `scripts/og.mjs` hides the toggle and the top bar, so the project pages' previews do not change. **ui** takes them after correcting D19 (i).
- D23 (2026-12-25, analyst): spec clauses D14 does not name. R59: the seal is one more way to the page, without shared elements, and the condition of D21. R40 "Not links, not enlarged": the seal is the exception, and stays not enlarged (R17). R14: "first buttons" becomes the three buttons. R24: its last sentence, on the email button as a jump the contact panel repeats, goes. R44's "one link" is of the panel and does not change; neither do R3, R9 and R48.
- D24 (2026-12-25, analyst): readers D15 does not name.
  - Features: `bdd-logo.feature` 8 (no logo is a link: now all but the seal), 9 (the seal's name, which is now its text) and 12 (the seal's change of size at 600px, which goes; the badges' stays); `screen-sizes.feature` 1 (its two rows of the email button) and 7 (it goes); `panel-format.feature` 14 keeps its steps and only its comment changes, "where it leads" being the email (D4). The code on the toggle goes beside `navigation.feature` 10 for the portfolio and beside the toggle's label scenario of `project-page.feature` for the page; the seal's trip goes in `view-transition.feature`.
  - **acceptance**: "the hero link … downloads cv.pdf" compares the raw text and now meets the hidden arrow; `sealIsClear` reads only the logo's box, and the seal is now taller, with its words; the steps that ask the seal for `role="img"`, `aria-label` and `title`; "no bdd-pipeline logo is a link"; the piece "hero's email button" of `pieces.ts`.
  - **ui**: in `tests/ui/render.test.mjs` the two seal tests are the only unit tests red on the sample; `tests/ui/flow.test.mjs` needs panels with a position, since jsdom gives every box 0; `scripts/vt.mjs` leaves only from the panel, so freezing the seal's trip needs a way to leave from the hero.
  - Browser QA (`e2e/online-cv.mjs` and `qa/online-cv.md`): Flow 1 (the facts, the text of the download), Flow 3 (the globe), Flow 7 (three buttons, not two, and the sizes of D18), Flow 8 (its audit reads `main *`, which leaves out the toggle, now a text), Flow 9 (the seal prints with its words), Flow 17 (the email button shows and is read at every size), Flow 29 steps 5, 6, 8, 12, 14 and 15 (Tab now lands on the seal) and Flow 47.
- D25 (2026-12-25, analyst): `docs/pipeline/pendientes.txt` gets, from the **gherkin-writer**, the features with a scenario that `src/` on master does not meet: `design`, `bdd-logo`, `screen-sizes`, `navigation`, `project-page`, `delivery` (the printed seal's words) and `view-transition`. Not `panel-format`, whose scenario passes before and after.
- D26 (2026-12-25, analyst): D16 also takes what the search found with no reader: the whole `ICONS` of `src/ui/art.mjs` (the sun and the moon lost theirs with the theme toggle) and `.icon-btn.accent`. The comments of `src/core/panels.mjs` that give the seal a tooltip are corrected.

## Open questions

None.

## Specs

## Artifacts

### Traceability (@s ↔ test)

## core

## acceptance

## ui

## cleaner

## architect

## hardener

## qa
