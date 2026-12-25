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
