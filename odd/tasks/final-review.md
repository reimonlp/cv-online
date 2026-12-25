# Final review of the site (T5)

Read-only review of 2026-12-24 at e185c69: every panel and the ten project pages in both languages, the copy, the CV, the behaviour and the published site. 

`[x]` measured, reproduced or read in the source again after the reviewer reported it; `[ ]` reported by one reviewer with evidence, to confirm before fixing.

## Answer and state

- **R1** 2026-12-24, the user, on the numbered questions: "1 si / 2 si / 2022-2024 / 2014 / 4 / fijate si validaron / si tiene". That is: fix points 2 to 10 and the finishing touches (Curso Inicial's rules in one column on phones included, which changes R53); prepare a design sample of reiBOT and Germinator without boxes; the degree is 2022 to 2024; the restobar from 2014; four UNLP systems; look whether the advisor's scenarios were validated; Germinator has manual control.
- The advisor was validated: its feature closed on 2026-12-21 in the app's repository, audit 7/7, so the page no longer says it is pending.
- **Fixed** on `fix/final-review`: B1 to B8, C1 to C5, C7, S1 to S3, S6, F1 to F3, F5 to F9 (the bulbs, the stub and the `sizes`; "line-up" is left to the browser), the monitor's frame of F4, C6 except the presidency, S5's icon, the smaller captures of F10, Centro's course details of F11, high contrast, the hero's row and the links' names of F12.
- **Fixed** on `feat/boxless-flow`: D1. On master: C8; nothing is said of the presidency's result (C6), by the user's word.
- **Fixed** on `fix/minor-details`: C9; C10 (the capture's past winners never run again); C11 (three features retired, the alts promise no date); S5 (the link to `cv.pdf` carries its version); F11 (a no-break space between number and unit, the doubled rules); F12 (the hero on short landscape screens, the fan controller's link, the archnas seam).
- **Fixed** on `perf/page-data`: F10. Each page loads its own data only, all its modules are asked for at once, and the module keeps the arrived page instead of rendering it again, so the focus stays.
- **Fixed** on `fix/turnero-photo`: F4. The kiosk photo is enlarged to 1440px with Real-ESRGAN (realesrgan-x4plus, 88% over the original); the small line of the logo keeps the original, which the model garbled, and the laptop's screen is blurred.
- **Closed**: B9 and S4 closed by the user in Cloudflare and verified live on 2026-12-25; open: "line-up" of F9, left to the browser.

## Passed

- Browsers without cross-document view transitions (simulated in Chromium by removing the feature): panel, page and back on the ten pages in both languages, no error.
- The 48 QA flows, in CI run 51679036671 on this commit. No console error on any page.
- Without JavaScript on `dist/`, reduced motion, 200% zoom without sideways scroll, a whole Tab trip, the accessibility tree, the 14 outgoing links.
- The published CSS, modules and images are the ones of `dist/`; the HTML differs only by Cloudflare's email rewriting.
- Not covered: a real Firefox, Safari, iPhone or Android, and a screen reader by ear.

## Broken or noticeable

- [x] **B1** The language button makes every project page jump up 40 to 50% of the screen when used mid-page (1800 to 1440 to 1080 on Cinema at 1280x720): `focus()` inside the sticky bar, `src/ui/project.mjs` toggle. `focus({ preventScroll: true })`.
- [x] **B2** Arriving at the index with a hash and scrolling before the module runs throws the reader back to that panel (8100, 9000, 8100): `openPanelFromAddress` in `src/ui/render.mjs`.
- [x] **B3** Pyzza!, "Cómo se calcula el costo": the block never shrinks below 360px, so the text and the receipt's amounts are cut on narrower screens and touch the edge at 360. `.pz-rules` needs `minmax(0, 1fr)`.
- [x] **B4** reiBOT below 960px: the phone sticks to the right with an empty half beside it (`justify-self: end` of the panel leaks in); at 390 the chat also leaves half the phone empty, and red code chips appear inside the bubbles.
- [x] **B5** Hero from 720 to 959px (tablets in portrait): the 3D figure floats 33px above the panel's bottom edge.
- [x] **B6** Centro de Estudiantes: at 1366x650 and 1280x720 the photo's crop cuts the heads of the back row.
- [x] **B7** Cinema CEFI: at 1366x768, 1280x720 and 1536x730 the hero's buttons fall on or below the screen's edge; the stage ends in a hard line.
- [x] **B8** Curso Inicial on phones: the four rules are 130px cells, one to three words per line (two by two is R53's decision).
- [x] **B9** Published site without JavaScript: Cloudflare shows "[email protected]" instead of the email on the index, the pages and `cv.html`. A setting of the Cloudflare panel, or `<!--email_off-->` in the build.

## Decided and not done

- [x] **D1** L10 of `project-pages-flow.md`: reiBOT still has the four boxes of figures and Germinator the strip of four cells, with scenario counts that age. R49 and R52 still describe them.

## Copy and facts

- [x] **C1** Pyzza! in English: "Do you know what what you sell really costs you?" (R55).
- [x] **C2** The CV says Germinator has "sin modos manuales"; the page says "automática, manual o de la IA" and its capture shows the manual control.
- [x] **C3** Germinator's badge says the 1100 scenarios are verified; its page says the advisor's are still being validated.
- [x] **C4** Fan controller: "falla segura al 100 %" / "100% fail-safe" does not say what happens (the fans go to 100% if the sensor fails).
- [x] **C5** Two leads differ by language: Centro ("las herramientas del equipo" / "the tools students used") and FAU ("atención al público" / "public network").
- [x] **C6** The CV: Student Union presidency without a result; the degree "2022 – 2023 · carrera en curso"; the restobar "2014 – 2016 · iniciada en 2011"; "este sitio" in a PDF.
- [x] **C7** Hero: "3 sistemas" while the index shows four UNLP systems.
- [x] **C8** Skills leave out PostgreSQL/Supabase and SQLite and say "Electrónica básica".
- [x] **C9** One pass over literal English, "+3,500" for "3,500+", the school's names, d/m dates and straight quotes.
- [x] **C10** Cinema's results capture has last week's winner as a candidate again; Turnero says "los cinco anteriores" and its capture shows the current one and four [x].
- [x] **C11** Tareas Hogar: two features retired against three in the timeline; the capture's alt promises dates it does not show.

## Sharing and the published site

- [x] **S1** The ten project pages have no og, twitter or canonical tags.
- [x] **S2** The share image is an old hero ("Escribime").
- [x] **S3** A mistyped address shows GitHub's 404, with no way back.
- [x] **S4** `www.reimon.dev` has no DNS record (Cloudflare).
- [x] **S5** `cv.html` has no icon; an updated `cv.pdf` can be served old for up to four hours.
- [x] **S6** Turnero's page keeps its Spanish title in English.

## Finish

- [x] **F1** The contact's divider is 15 to 16px from the last text on Germinator, Turnero and Menú, 64 to 144 on the rest.
- [x] **F2** The filled buttons do not react to the mouse on project pages; on the panels they do.
- [x] **F3** Germinator: "El problema" label at 18px against 12; the Asesor pad 106px above its label.
- [x] **F4** Turnero: the monitor's frame has no bottom edge; the hero photo is 720px wide and looks soft on desktop.
- [x] **F5** bdd-pipeline in English: cards of one row at 86, 86 and 69px. Tareas Hogar in English: one of the three captions 11px higher.
- [x] **F6** Skills on phones: "Prompt engineering" leaves its column, and touches the one before it in English.
- [x] **F7** Hero at 1024x768: "Contactame" alone on a second row.
- [x] **F8** Images of the project pages reserve no height (no `width`/`height`).
- [x] **F9** Cinema: "line-up" breaks in two in English, bulbs cut in half, stub numbers off centre. Pyzza! and Cinema: `sizes` understates the hero capture, soft at 125 and 150%.
- [x] **F10** Phones download 2560 to 2880px captures; the module arrives late on slow networks and takes the focus; every page loads the text of the ten.
- [x] **F11** Number and unit split at the end of a line; Centro's course details wrap over the class images on phones; doubled rules on Curso Inicial and Tareas Hogar.
- [x] **F12** High contrast mode turns the ghost words solid; short landscape screens clip the hero's buttons; the fan controller's link crosses the artwork; the archnas seam below 960px; three links named "Ver el proyecto".
