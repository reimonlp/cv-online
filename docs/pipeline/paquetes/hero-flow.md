# Package: hero-flow

The hero leads the reader to write to Ramón. "Contactame" / "Get in touch" becomes the first and filled button at every size, phones included; the three facts say more to someone who does not know him; the small text grows; the quality seal says in words what it is and opens the bdd-pipeline page; and the language toggle, on every page, shows the code of the language it leads to instead of a globe.

The implementation is the approved design gate sample, commit `25698cc` on branch `feat/hero-flow`, not on master: read it with `git show 25698cc`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). It touches only `src/core/panels.mjs`, `src/ui/render.mjs` and `src/ui/styles.css`.

Who the hero is for: `.flawless-ui-ux/product.md`.

## Log

- L1 (2026-12-25): user request, verbatim: «sacale los objetivos, commiteá y revisá la portada». The goals left the product record (`02c0537`); the review of the hero listed nine findings.
- L2 (2026-12-25): asked how to present himself, "Desarrollador de software" or "Asesor Informático", and whether to build the sample with the findings corrected, the user answered, verbatim: «asesor, armá la muestra».
- L3 (2026-12-25): the sample was shown with its changes listed (the order of the buttons, the role kept, the three facts, the sizes, the figure clear of the name, the seal with its words and its link, "EN" / "ES" on every page); asked "¿La aprobás? Si es así, sigo con el pipeline.", the user answered, verbatim: «si, aprobado, seguí con el pipeline».
- L4 (2026-12-25): the scenarios and QA flows were shown with the corrections of D19 and D21; asked "¿Los aprobás?", the user answered, verbatim: «si».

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
- D27 (2026-12-25, orchestrator): **core** also updates the two tests of `tests/ui/render.test.mjs` that describe the seal before the sample, to what R40 says, and `everyText` of `acceptance/steps/project.ts`, to admit the toggle's "EN" / "ES" (D10). Why: the pre-commit hook and core's gate run them, and they are red on the approved sample; nothing else of those files is core's.

## Open questions

None.

## Specs

- **S1** (§3 Content model, D5, D9, D14): «hero (name, role, specialization, three facts — years of self-taught programming, systems used by students at the University of La Plata, open source — three buttons, to write to Ramón, to see the projects and to download the CV, the 3D figure of Ramón standing on the panel's bottom edge, and the bdd-pipeline quality seal at its bottom right, a link with its words; the rules of the hero are R62 and those of the seal R40)»
- **S2** (§4 R5, D9, D14): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Menú, Turnero del CED, reiBOT, Curso Inicial, Cinema CEFI, Pyzza! and Centro de Estudiantes panels to their detail pages (R48, R49, R50, R57, R51, R52, R53, R54, R55, R56) lead inside the site and do not count among them, and neither does the hero's quality seal, which leads to the bdd-pipeline project page (R40).»
- **S3** (§4 R7, D9, D14, D19): «The logos are images and print (R40): the bdd-pipeline insignia, the built-with badges of the four panels and the quality seal of the hero, all with the dark plate, because the printed background is light; the printed seal has no shadow, shows its two lines "Construido con" and "bdd-pipeline" / "Built with" and "bdd-pipeline" in dark ink, and starts at the left margin, as the rest of the hero does, not centred on the page; Contacto carries no mark.»
- **S4** (§4 R14, D14, D23): «on landscape phones panels may scroll, but the hero shows its name, its three facts and its three buttons in the first screen (R62, which also holds the further phone sizes the hero is measured at).»
- **S5** (§4 R19, D10, D14): «The language toggle is a link to the same page in the other language, so it works with scripts off, opens in a new tab like any link and search engines follow it. A plain click switches in place: the address changes to the other language's with no new history entry, the panel stays in view and focus stays on the toggle. What it shows is the code of the language it leads to, in place of a globe: "EN" while the page is in Spanish and "ES" while it is in English, on the portfolio and on the ten project pages. The code is hidden from assistive technology, which gets the name. Its name, which is also its tooltip, is in the language it switches to ("Switch language to English" while the page is in Spanish, "Cambiar el idioma a español" while it is in English). The hero's "Ver proyectos" / "See projects" jumps to the first project panel (bdd-pipeline, R62).»
- **S6** (§4 R24 phones row, D3, D14): «| Phones (360x640 and 390x844) | The word "Descargar" / "Download" of the hero's CV button, from view only (R25, R62); the Given/When/Then ghost; the bdd-pipeline stack chips and the line saying what each role does (the narration says it while the role works); the FAU tiles (the photo goes on top, R32); the Mate, Tinta y Disparate publish flow (R35) |»
- **S7** (§4 R24, never drop and the email button gone, D3, D23): «The six app captures of the panels (R17), the bdd-pipeline insignia and its detail link (R44), the detail link of every panel that has one (R58), the hero's three buttons (R62), the built-with badges and the hero's quality seal (R40) never drop (on phones a badge shows its count, "escenarios Gherkin" and its logo, R40).»
- **S8** (§4 R25, D3, D9, D14): «The hero's CV button is read "Descargar CV" / "Download CV" at every size, below 720px wide too, where its first word is hidden from view, and the arrows of the hero's buttons are decoration, hidden from assistive technology (R62). The bdd-pipeline insignia, the built-with badges (read as text, count and explanation, with the logo decorative, R40) and the hero's quality seal (a link named by its own two lines of text, with the logo decorative) are read at every size with the names of R40.»
- **S9** (§4 R34 Other copy, D4, D5, D14): «**Other copy**: the hero's subtitle and role, the title "Con qué trabajo" and the skills groups comply and do not change. The hero's three facts are those of R62. The hero's contact button changes from "Escribime" / "Email me" to "Contactame" / "Get in touch"; it opens the email, a `mailto:` to contacto@reimon.dev (R62), and does not jump to the contact panel.»
- **S10** (§4 R40 Quality seal, D9, D14): «**Quality seal**: the site itself, also built with the pipeline, carries its own mark as a quality seal at the bottom right of the hero (not of Contacto). The seal says in words what it is and is a link to the bdd-pipeline project page (R48), in the same tab and in the page's language: from `/es/` to `/es/bdd-pipeline/` and from `/en/` to `/en/bdd-pipeline/`. It leads inside the site, so it is not one of the links of R5 that leave it.»
- **S11** (§4 R40 Quality seal, Look, D7, D9, D19): «**Look**: the logo at 48px at every size, with a soft drop shadow, in the light plate, the hero being dark (R20), and under it two lines of text, "Construido con" and "bdd-pipeline" / "Built with" and "bdd-pipeline". On upright phones at most 600px tall (375x550, 360x560) the logo stands beside its two lines instead of above them, as the insignia does on the short phone.»
- **S12** (§4 R40 Quality seal, Name, D9): «**Name**: its accessible name is its text, "Construido con bdd-pipeline" / "Built with bdd-pipeline", at every size; the logo in it is decorative (empty text alternative, hidden from assistive technology), and it has no tooltip, since the words show.»
- **S13** (§4 R40 Quality seal, Control, D9): «**Control**: it never drops (R24), has a touch target of at least 44 by 44 pixels and shows a visible focus ring (R10).»
- **S14** (§4 R40 Quality seal, Never covers, D9, D18): «**Never covers**: at every R14 size, on landscape phones and at the phone sizes of R62, the seal covers no text and no button of the hero, its words lie over no part of the figure, the figure's arm included, and at every R14 size and on landscape phones it does not make the hero overflow its screen.»
- **S15** (§4 R40 Quality seal, Travel and print, D9, D11): «**Travel and print**: it leads to the page with no shared element (R59); it prints as R7 says.»
- **S16** (§4 R40 Not links, not enlarged, D9, D23): «**Not links, not enlarged**: the logos of the insignia, the gates and the badges are not links (R5); the seal's logo is the one exception, being part of the seal's link inside the site. No logo is enlarged (R17), the seal's included; they are images, not text, so R11 does not apply to them (it applies to the seal's words).»
- **S17** (§5 R59 Shared elements, D11, D21): «On the portfolio only the panel being left or returned to carries the shared names, and it carries them, leaving and returning, only when it is the panel in view (§5), the one crossing the middle of the screen.»
- **S18** (§5 R59 The hero's seal, D11, D21, D23): «**The hero's seal** (R40): it is one more way to the bdd-pipeline page, without shared elements. Leaving by the seal, and coming back to the hero with the browser's back, the pages cross with the fade alone: nothing of the hero carries a name, the seal's logo included, and neither does the bdd-pipeline panel, which is not in view, so nothing travels or flies in from outside the screen. The same holds for that page's links "Este sitio" and "Germinator" (R48), which reach the portfolio with the bdd-pipeline panel out of view. The panel's button and every way back to the panel travel with the shared elements.»
- **S19** (§5 R61 Chain, D21): «On arrival from its panel through the transition it travels into the page's chain as the page first paints it, then plays as above (R59); arriving from the hero's seal, it crosses with the fade and plays as above.»
- **S20** (§5 R62, D2, D3): «**R62** The hero leads the reader to write to Ramón. It stays dark (R20), its text meets R11, everything is in both languages and it fits one screen at every R14 size in both languages. Its design is the sample approved on 2026-12-25: at the sizes it was approved on, it looks as the sample does.»
- **S21** (§5 R62 Contents, D1): «**Contents**, in this order: the name; the role "Asesor Informático" / "IT Consultant", the same as in the CV (`cv.html` and `cv.pdf` do not change); the specialization "Desarrollo Web, Sistemas Linux & IoT" / "Web Development, Linux Systems & IoT"; three facts; three buttons; the 3D figure; and the quality seal (R40).»
- **S22** (§5 R62 Facts, D5):

  «
  **Facts**, three, in this order, each a fact and its label:

  | Fact | Spanish | English |
  | --- | --- | --- |
  | 1 | "+20 años" "de programación autodidacta" | "20+ years" "of programming, self-taught" |
  | 2 | "4 sistemas" "usados por estudiantes de la Universidad de La Plata" | "4 systems" "used by students at the University of La Plata" |
  | 3 | "Open source" "Neurohogar, herramientas para hogares neurodivergentes" | "Open source" "Neurohogar, tools for neurodivergent homes" |
  »
- **S23** (§5 R62 Sources, D5): «**Sources**: `cv.html` holds all three (R6): more than two decades of self-taught practice in programming; the four systems, each an entry of its own (the Turnero del CED, reiBOT, Cinema CEFI and Curso Inicial); and Neurohogar as an open-source organization of tools for neurodivergent homes. The line of the contact panel, "25 años en el mundo de las PC…" (R3), is another text and does not change.»
- **S24** (§5 R62 Layout of the facts, D6): «**Layout of the facts**: below 720px wide they are three lines, each fact beside its label, with no border; from 720px they are three columns split by hairlines, each fact over its label. They are never boxes.»
- **S25** (§5 R62 Text sizes, D7, D20): «**Text sizes**: no text of the hero, the seal's words included, is under 12px at any size; below 720px wide the facts and their labels are at least 13px; the specialization is smaller than the role at every size.»
- **S26** (§5 R62 Buttons, D3, D4):

  «
  **Buttons**, three, in this order in the page and in the tab order:

  | Order | Spanish | English | Style | Leads to |
  | --- | --- | --- | --- | --- |
  | 1 | "Contactame" | "Get in touch" | filled with the lime accent (R13) | `mailto:contacto@reimon.dev` (it opens the email) |
  | 2 | "Ver proyectos" | "See projects" | outlined | `#bdd-pipeline` (R19) |
  | 3 | "Descargar CV" | "Download CV" | outlined | downloads cv.pdf (R9) |
  »
- **S27** (§5 R62 One row, D3, D19): «**One row**: all three show at every size, phones included, on one row, from 360px wide up (at exactly 960px wide in Spanish too). Under 360px wide (a screen of 320px) they may take two rows, the one exception, and nothing is cut, runs off the screen or is covered. The filled button gains a ring on hover, as the panels' filled buttons have.»
- **S28** (§5 R62 Arrows and the short CV button, D3): «**Arrows and the short CV button**: below 720px wide "Descargar" / "Download" is hidden visually and stays for assistive technology (R25), so the button shows "CV ↓"; "Ver proyectos" shows no arrow and "Contactame" takes the width that is left. From 720px the arrow is on "Ver proyectos" and not on the CV button. The arrows are decoration, hidden from assistive technology. For example, at 390x844 the row reads "Contactame", "Ver proyectos", "CV ↓", and at 1280x720 "Contactame", "Ver proyectos ↓", "Descargar CV"; screen readers get "Descargar CV" at both.»
- **S29** (§5 R62 Tab order, D13): «**Tab order** (R10): the language toggle, "Contactame", "Ver proyectos", "Descargar CV", the seal, and then what the bdd-pipeline panel holds.»
- **S30** (§5 R62 Nothing covered, D8, D18, D19, D20): «**Nothing covered**: the figure covers no text, the lime dot after the name included, and no button of the hero, and the seal covers no text and no button, its words over no part of the figure (R40). This holds at every R14 size, on landscape phones, and on the phones people carry with the browser's bars showing: upright from 360x560 to 430x932 and on their side from 568x320 to 932x430. At 640x480 the figure covers no button either. Windows 720 to 900px wide and 481 to 600px tall are none of these sizes and this rule does not cover them: there the figure may cover part of the third fact.»
- **S31** (§5 R62 On their side, D18, D19): «**On their side**: from 568x320 to 932x430 the name, the three facts and the three buttons are inside the first screen; for example, at 568x320 the buttons end above the 320px of the screen. The list of R14 and `FIT_SIZES` do not change; the browser QA measures these further sizes too.»
- **S32** (§6 Link preview, D12, D19, D22): «**Link preview**: `assets/og-image.jpg` and `assets/og/en/portfolio.jpg`, a 1200x630 capture of the hero panel in each language, and `assets/og/<page>.jpg` and `assets/og/en/<page>.jpg`, one of each project page's header. `npm run og` takes them again. The hero fits 1200x630, so its two pictures show it whole, with its foot; they show it as it is now, with no toggle and no top bar, which the capture hides, and their alternative text does not change.»

## Artifacts

- Gherkin: `features/design.feature` (S1, S8, S9, S20, S21, S22, S23, S24, S25, S26, S27, S28), changed: 3 (what the hero holds, in order, in both languages); new: 10 (the three facts), 11 (the CV states them), 12 (lines and columns across 720px), 13 and 14 (text sizes), 15 (the three buttons: order, style, destination), 16 (the arrows and the short CV button, and the names screen readers get), 17 (the width of the contact button), 18 (its ring on hover). `features/bdd-logo.feature` (S1, S2, S3, S8, S10, S11, S12, S13, S14, S15, S16, S30), changed: 4 (the seal's logo at 48px), 8 (no logo but the seal's is a link), 9 (the seal read as a link), 12 (only the badges' size), 14 (the seal with its words sits clear), 22 (its two lines, no tooltip); 3, 5, 6, 7 and 13 keep their steps; new: 30 (its destination), 31 (the logo above or beside its lines). `features/screen-sizes.feature` (S4, S6, S7, S8, S13, S27, S31), changed: 1 and 6 (the word "Descargar" of the CV button); new: 12 (what the hero never drops); retired: 7. `features/navigation.feature` (S5, S13, S20, S26, S29), new: 13 (the code on the toggle), 14 (the Tab order of the hero). `features/project-page.feature` (S5), new: 63 (the code on the ten pages). `features/delivery.feature` (S2, S3, S15, S26, S32), changed: 8 (the row "hero"); 5 and 7 keep their steps; new: 12 (the printed seal). `features/view-transition.feature` (S15, S17, S18, S19), changed: 4 (its comment); new: 15 (leaving by the seal), 16 (arriving where the panel is not in view), 17 (the ways back to the panel after the seal), 18 (the chain when arriving by the seal). Retired indices are not reused. Panel format 14 keeps its steps and passes before and after; only its comment changed (D24, D25).
- QA: `qa/online-cv.md` Flow 1 steps 4 to 9; Flow 2 steps 1, 2 and 6; Flow 3 step 1; Flow 5 steps 2 to 4; Flow 6 steps 1 and 3; Flow 7 steps 2 to 6; Flow 8 step 2; Flow 9 step 4; Flow 10 step 3; Flow 12 step 2b; Flow 17 steps 1, 4 and 6; Flow 29 steps 5, 6, 8, 12, 14 and 15; Flow 47 steps 3i, 3j and 3k. What covers what, the sizes with the browser's bars showing, one row or two and the focus rings are checked there and not in Gherkin.

### Traceability (@s ↔ test)

- S1: design «Design 3», «Design 10»; bdd-logo «bdd-pipeline logo 3», «bdd-pipeline logo 22»
- S2: delivery «Delivery 8»; bdd-logo «bdd-pipeline logo 30»
- S3: delivery «Delivery 12»; bdd-logo «bdd-pipeline logo 7», «bdd-pipeline logo 13»
- S4: screen-sizes «Screen sizes 12»; QA Flow 7 step 2
- S5: navigation «Navigation 13», «Navigation 9», «Navigation 10», «Navigation 11» (9 to 11 unchanged); project-page «Project page 63», «Project page 9», «Project page 10» (9 and 10 unchanged)
- S6: screen-sizes «Screen sizes 1»; design «Design 16»
- S7: screen-sizes «Screen sizes 12»; bdd-logo «bdd-pipeline logo 4»
- S8: design «Design 16»; screen-sizes «Screen sizes 6»; bdd-logo «bdd-pipeline logo 9»
- S9: design «Design 15»; panel-format «Panel format 14» (unchanged)
- S10: bdd-logo «bdd-pipeline logo 30»
- S11: bdd-logo «bdd-pipeline logo 4», «bdd-pipeline logo 5», «bdd-pipeline logo 13», «bdd-pipeline logo 22», «bdd-pipeline logo 31» (5 unchanged)
- S12: bdd-logo «bdd-pipeline logo 9», «bdd-pipeline logo 22»
- S13: screen-sizes «Screen sizes 12»; navigation «Navigation 5», «Navigation 14» (5 unchanged); QA Flow 5 step 3, Flow 6
- S14: bdd-logo «bdd-pipeline logo 14»; QA Flow 7 step 3, Flow 29 step 6
- S15: view-transition «View transition 15»; delivery «Delivery 12»; bdd-logo «bdd-pipeline logo 7»
- S16: bdd-logo «bdd-pipeline logo 8»
- S17: view-transition «View transition 4», «View transition 15», «View transition 16», «View transition 17»
- S18: view-transition «View transition 15», «View transition 16», «View transition 17»
- S19: view-transition «View transition 18»
- S20: design «Design 6»; navigation «Navigation 6» (both unchanged); QA Flow 7 step 1, Flow 8
- S21: design «Design 3»
- S22: design «Design 10»
- S23: design «Design 11»; contact-and-facts «Contact and facts 1» (unchanged: the line of the contact panel)
- S24: design «Design 12»
- S25: design «Design 13», «Design 14»
- S26: design «Design 15»; delivery «Delivery 5» (unchanged); navigation «Navigation 14»
- S27: screen-sizes «Screen sizes 12»; design «Design 18»; QA Flow 7 step 5
- S28: design «Design 16», «Design 17»
- S29: navigation «Navigation 14»; QA Flow 5 step 3
- S30: bdd-logo «bdd-pipeline logo 14»; QA Flow 7 steps 3 and 4
- S31: screen-sizes «Screen sizes 12»; QA Flow 7 step 2
- S32: delivery «Delivery 7» (unchanged); QA Flow 7 step 6, Flow 12 step 2b

## core
**Allowed edits**: `src/core/panels.mjs`, `tests/core/`, `tests/ui/render.test.mjs` (only the two tests of the seal, D27), `acceptance/steps/project.ts` (only `everyText`, D27)
**Rules**: S9, S21, S22, S23 (data).
- Done in the sample: the three facts of `panels.mjs`, values and labels, in both languages. The role, the specialization, the button texts and `UI.builtWith` are already right and do not change; neither do `cv.html`, `cv.pdf` and `FIT_SIZES`.
- Missing: the two comments of `panels.mjs` that give the seal a tooltip or a place of its own (over `UI.builtWith` and over `builtWith` of the hero): the seal shows the text and is named by it, only the badges have it as their tooltip (D26); the title of the matching test in `tests/core/panel-format.test.mjs`.
- Missing tests: the three facts exactly, in order and in both languages; the role equal to the one of `cv.html`; the "25 años" line of the contact panel unchanged. No core test is red on the sample.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- Names: "the built-with mark of the hero panel" is the logo inside the seal (`logo()` in `steps/pieces.ts`), and "the hero's quality seal" the whole link with its words (`[data-role="site-seal"]`).
- Existing steps to change (D24):
  - `the hero link "…" downloads cv.pdf` compares the raw text: read the name without what is `aria-hidden`.
  - `sealIsClear` measures the whole seal, two lines included, and serves the new form `the hero's quality seal sits clear of every text and button of the hero`.
  - `I activate the <project> panel's detail link`: a visitor clicks a panel they see, so the step brings that panel into view first; from then on `view-transition` 2, 4, 12 and 13 leave with the panel in view, as D21 asks. The panels need positions, in the open page and in `openBuilt`, since jsdom gives every box 0: the panel in view (`w.viewport.panel` when leaving, the address's panel or the one the browser restores when arriving) crosses the middle of the screen and no other does.
  - `piece()`: `hero's email button` goes, from `PHONE_DROPS` too; in its place `word "Descargar" of the hero's CV button`, hidden from view and still read. New: `code of the language toggle` (it is read on the project pages too), `logo of the hero's quality seal`.
  - `I go back to the portfolio by <way>` also takes `the usage row "<name>" of the bdd-pipeline project page`.
- New forms:
  - `the hero holds, in order, the name, the role "<role>", the specialization "<specialization>", three facts, three buttons, the 3D figure and the quality seal`
  - `the hero has 3 facts`, `fact <position> of the hero reads "<fact>", with the label "<label>"`
  - `cv.html states "<claim>"` (the text of the page, tags aside)
  - `the facts of the hero are three <layout>, each fact <place> its label, <rule>` (`lines`, `beside`, `with no border`; `columns`, `over`, `split by hairlines`), `no fact of the hero sits in a box of its own`
  - `no text of the hero is under <minimum>px` (every text shown, the seal's included), `the specialization of the hero is smaller than its role`, `no fact of the hero and no label of a fact is under <minimum>px`
  - `the hero has 3 buttons`, `button <position> of the hero is "<button>", <style>, and leads to <destination>` (`filled with the lime accent`, `outlined`; an address or `the download of cv.pdf`)
  - `the buttons of the hero show, in order, "<contact>", "<projects>" and "<cv>"` (what is seen, arrows included), `screen readers get the buttons of the hero, in order, as "<contact>", "<projects_name>" and "<cv_name>"`
  - `the contact button of the hero <width>` (`takes the width that is left in the row`, `is as wide as its text`)
  - `I hover over the contact button of the hero`, `a ring shows around the contact button of the hero` (none before the hover)
  - `no bdd-pipeline logo other than the hero's quality seal is a link or inside one`
  - `screen readers get the bdd-pipeline insignia as "bdd-pipeline"`, `screen readers get the hero's quality seal as the link "<name>"` (the name comes from its text: no `aria-label`, no `role="img"`)
  - `the hero's quality seal shows the lines "<first_line>" and "<second_line>"`, `the hero's quality seal has no tooltip`
  - `I activate the hero's quality seal` (a navigation, as the detail links)
  - `the logo of the hero's quality seal stands <place> its two lines` (`above`, `beside`)
  - `the hero shows its name, its three facts, its three buttons and its quality seal`
  - `the language toggle shows "<code>" and nothing else` (on the portfolio and on every project page)
  - `stop <position> of the Tab order is <control>` (`the language toggle`, `the hero link "…"`, `the hero's quality seal`, `the bdd-pipeline panel's detail link`)
  - `the hero's quality seal is printed with the lines "<first_line>" and "<second_line>" in dark ink`, `the hero's quality seal is printed at the left margin, where the name of the hero starts`
  - `no element of the portfolio carries a transition name while the transition runs` (it fails when no transition runs), `the <panel> panel is in view`
- Retired forms, nothing calls them: `the hero shows the name, the role, the specialization and the CV download`; `the hero shows the facts "…", "…" and "…"`; `the built-with mark of the hero panel is named "…" with the same tooltip`; `the built-with mark of the hero panel sits clear of every text and button of the hero`; `no bdd-pipeline logo is a link or inside one`; `screen readers get the bdd-pipeline insignia as "bdd-pipeline" and the built-with mark of the hero panel as "…"`.
- `equivalence.ts`: in Design 13 and 14 `minimum` is a floor, so a lower one can only pass more, as `height` in "pixels high".
- `pendientes.txt`: `design`, `screen-sizes`, `navigation` and `project-page` leave it here once green on the sample. `bdd-logo` (31, the logo beside its lines), `delivery` (12, the left margin) and `view-transition` (15 to 17) stay red until ui does D19 (a), D19 (h) and D21.

## ui
**Allowed edits**: `src/ui/render.mjs`, `src/ui/styles.css`, `src/ui/flow.mjs`, `src/main.mjs`, `tests/ui/`, `e2e/online-cv.mjs`, `scripts/vt.mjs`, `assets/og-image.jpg`, `assets/og/en/portfolio.jpg`, `docs/pipeline/pendientes.txt`
**Rules**: S3 to S8, S10 to S20, S24 to S32.
- Done in the sample: the order, style and texts of the buttons, the verb hidden below 720px, the arrows, the hover ring, the facts as lines and columns, the text sizes, the seal as a link with its words and its 48px logo, the code on the toggle (portfolio and pages). D20 lists what was measured and holds: check it, do not redo it. The look at the sizes the user saw stays as approved.
- Missing, the defects of D19, all of them:
  - (a) upright phones at most 600px tall: the seal's logo beside its two lines, and the seal off "CV ↓" (375x550, 360x560).
  - (b) 360x800 and 360x844, and (c) 732x412: the seal's words off the figure's arm; D19 gives the tried heights of the figure, 78vw and 38vw at most.
  - (d) on its side under 360px tall (568x320, 667x331): the buttons inside the first screen, the figure off the third fact and off the seal's words.
  - (e) 320px wide: two rows are allowed, with nothing cut or covered.
  - (f) 960px wide in Spanish: the three buttons on one row.
  - (g) 640x480: the figure off the CV button.
  - (h) print: the seal at the left margin.
  - (i) 1200x630: the hero fits whole.
- Missing, D21: a panel carries its shared names, leaving and returning, only when it is the one crossing the middle of the screen. Two places in `src/ui/flow.mjs` name it: `enableFlow` (`pageswap`, and `pagereveal` from the back/forward cache) and the inline `loaderScript` of the built page. The ways back to `#bdd-pipeline` must keep travelling: check that at the reveal the browser is already placed on the panel.
- Missing, D22: after (i), `npm run build`, `npm run og` and `npm run build` again; commit only the two pictures of the allowed edits.
- Tests: in `tests/ui/render.test.mjs` the two seal tests are red on the sample; add the buttons, the facts and the toggle's code on the portfolio and on a page. `tests/ui/flow.test.mjs`: panels with a position, and the case of a panel out of view, both ways.
- `scripts/vt.mjs`: a way to leave from the hero by the seal, to freeze its trip.
- `e2e/online-cv.mjs`: Flow 1 (the facts, the raw text of the download), Flow 2 (the code), Flow 3 (the globe's messages), Flow 5 (the whole Tab order), Flow 6 (the taps), Flow 7 (three buttons and not `slice(0, 2)`, the sizes of steps 2 to 6, the figure's drawn pixels), Flow 8 (`main *` leaves out the toggle), Flow 9 and 29 (the printed seal), Flow 17 (`email` goes from the drops and from the tree's absences), Flow 29 (size, name, tooltip, click and Tab of the seal, whose centre now navigates), Flow 47 (steps 3i to 3k, in a part of its own).
- `pendientes.txt` is empty when this role ends.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): `npm run qa -- 1 2 3 4 5 6 7 8 9 10 11 12 17 29 30 35 47 48`

## cleaner
Files to clean (the ones this feature changes): `src/core/panels.mjs`, `src/ui/render.mjs`, `src/ui/art.mjs`, `src/ui/styles.css`, `src/ui/flow.mjs`, `src/main.mjs`, `acceptance/steps/index.ts`, `acceptance/steps/flow.ts`, `acceptance/steps/pieces.ts`, `acceptance/steps/built.ts`, `acceptance/steps/world.ts`, `acceptance/steps/hero.ts`, `acceptance/oracle.ts`, `acceptance/equivalence.ts`, `tests/core/`, `tests/ui/render.test.mjs`, `tests/ui/flow.test.mjs`, `e2e/online-cv.mjs`, `scripts/vt.mjs`.
- D16 and D26, what goes once a search confirms no reader: the `mini` branch of `bddMark` (the `mini` class stays while the seal's style uses it), the whole `ICONS` of `art.mjs` and its import in `render.mjs`, the `.icon-btn svg` rules and `.icon-btn.accent`. `CASE_ICONS` and `TILE_ICONS` stay.
- In `styles.css` the sample added to `.hero` rules it also kept: join the repeated ones (`.hero h1` in the 960px block, `.icon-btn`), and correct the comment over `.built-with` ("larger").
- The comments of `flow.mjs` say that the panel of the page carries the names: now only when it is in view.

## architect
Boundaries to check, and the invariants worth a property test: the texts of the hero, the seal and the toggle are data of `src/core` and `ui` only draws them; the short CV button is the same text with a part hidden from view, with no second string; the code on the toggle is the `lang` of the language it leads to; whether a panel is in view is decided the same way in `enableFlow` and in the inline script; the hero has three facts, each in both languages; no link of the hero leads outside the site but the email.

## hardener
Core files and features to mutate: `src/core/panels.mjs`; `features/design.feature`, `features/bdd-logo.feature`, `features/screen-sizes.feature`, `features/navigation.feature`, `features/project-page.feature`, `features/delivery.feature`, `features/view-transition.feature`, and `features/panel-format.feature` (only a comment changed, so its stamp has to be renewed).

## qa
New or changed flows, and what only QA covers: `npm run qa -- 1 2 3 4 5 6 7 8 9 10 11 12 17 29 30 35 47 48`
- Flow 7: the figure and the seal cover nothing, at the R14 sizes and with the browser's bars showing, upright from 360x560 to 430x932 and on their side from 568x320 to 932x430 (S14, S30, S31); one row of buttons (S27); 640x480; 1200x630.
- Flow 6: the taps on the three buttons and the seal at the short phones, where the sample failed.
- Flow 5: the Tab order with a whole focus ring at each stop. Flow 8: the toggle's code over every panel.
- Flow 9 and 29: the printed seal at the left margin with its words.
- Flow 12: the two pictures of the link preview, looked at.
- Flow 47 steps 3i to 3k: frozen frames of the trip from the hero and back; nothing flies in from outside the screen.
