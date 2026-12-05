# Package: online-cv

Un CV online, servible como sitio estático en reimon.dev, derivado del CV maestro en `cv.html` / `cv.pdf`.

> Superseded on 2026-12-05 by the one-pager redesign (`odd/tasks/one-pager-redesign.md`). The current rules live in `docs/spec.md`, the scenarios in `features/` and the browser flows in `qa/online-cv.md`. The entries below are the history of the first version: its quick-jump navigation, `assets/shots/` captures, contact GitHub link and Mate, Tinta y Disparate link no longer exist.

## Log

- L1 (2026-12-03): original user request, verbatim: «bueno, ya tenemos un cv con mi info basica armado. ahora quiero q usemos un loop agentico con bdd-pipeline para diseñarme un cv online q pueda mostrar en reimon.dev»

- D2 (2026-12-03, user, via orchestrator): «Email y GitHub, sin teléfono (recomendado)» → answer to «¿Qué datos de contacto mostramos en la web pública?». The public site shows contacto@reimon.dev and github.com/reimonlp; the phone number is NOT shown on the web and stays only in the hand-delivered PDF.

- D3 (2026-12-03, user, via orchestrator): «Español con toggle a inglés» → answer to «¿En qué idioma armamos la web?». The portfolio shows Spanish by default and offers a language toggle to a full English translation of the same content; no third language.

- D4 (2026-12-03, user, via orchestrator): «GitHub Pages» → answer to «¿Cómo publicamos el sitio en reimon.dev?». The site is a static build published from the repo via GitHub Pages with a CNAME for reimon.dev; no backend, no runtime secrets. NOTE: DNS for reimon.dev currently resolves to 2800:6c0:5::29ed, so the domain must be repointed to GitHub Pages at deploy time (out of scope of this feature's code).

- D5 (2026-12-03, user, via orchestrator): «Oscuro estilo dev» → answer to «¿Qué dirección visual querés para el portfolio?». The site uses a dark background, a green/cyan accent and a monospace face for technical data, with the sober CV content as the source of truth; the printable output stays A4 portrait.

- D6 (2026-12-03, user, via orchestrator): «Hero + header fijo + acordeón (recomendado)» → answer to «¿Cómo disponemos las secciones en pantalla?». A fixed header holds the name, role and language toggle; below it the sections form a single-column accordion.

- D7 (2026-12-03, user): «quiero q la web distribuya mi cv q construimos nosotros no el contenido de su web» → the site ships `cv.pdf` and `cv.html` unchanged in `dist/`, and the hero control downloads `cv.pdf`. Browser printing of the on-screen portfolio stays available through the print stylesheet but is no longer the distributed CV.

- D8 (2026-12-03, user): «quisiera q incorporaramos capturas reales de los proyectos, quiero q lo hagamos con mucho estilo y elegancia» → real WebP captures ship in `assets/shots/`. Mobile leads: Germinator environment + plant management and Tareas Hogar pending + task editor. Desktop also shows the initial 27-cell Germinator prototype and the NAS fan controller 3D render. Frames carry device labels, translated captions, alt text and lazy loading. Turnero has no real capture available and stays without one.

- D9 (2026-12-03, user): «tienen muy poca calidad las imagenes q capturaste y me gustaria q utlizaramos un diseño de singlepage con carruseles automaticos» → regenerate every capture from its native source at WebP quality 95 without downscaling, and convert the page to a one-column single-page flow whose featured section opens with an automatic CSS-only carousel (five slides, five-second cycle, pause on hover/focus, reduced-motion fallback showing all slides).

- D10 (2026-12-04, user): requested a realistic, gradual PCB-to-cannabis-leaf fusion for the Germinator visual. After comparing the paths from the ESP32 to the leaf, chose E (diagonal traces continuing as the central vein) and explicitly approved the desktop/mobile preview. The portfolio uses the verified-hardware artwork as a decorative background, subdued for mobile/light theme and omitted from print.

- D11 (2026-12-04, user): clarified that the 27-cell Germinator was the first attempt; later, damp pots were covered with plastic wrap. CV and portfolio copy now distinguish the prototype from the later method.

- D12 (2026-12-04, user): confirmed the technical-support workplace was the copy shop at the Faculty of Architecture and Urbanism (FAU), UNLP. The CED copy shop at the Faculty of Law refers to the separate turnero project.

## Specs

- **S1** (§4 R1): «The page opens in Spanish and offers a toggle to English; every visible string has a translation in both languages and there is no third language.»
- **S2** (§4 R2): «The selected language is stored locally and restored on the next visit.»
- **S3** (§4 R3): «The contact block shows contacto@reimon.dev and github.com/reimonlp only; no phone number is ever rendered in the page or present in its DOM.»
- **S4** (§4 R4): «Every section except the header and profile is collapsible and starts collapsed; a visitor can expand or collapse any section with a pointer or with Enter or Space while the control has focus.»
- **S5** (§4 R5): «Only publicly reachable repository URLs are rendered as links: github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate; private or internal projects are shown as text without a link.»
- **S6** (§4 R6): «The page contains no career fact that is absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, or a link to github.com/reimonlp/reibot.»
- **S7** (§4 R7): «A print stylesheet expands every section, hides all interactive controls and prints the same content in A4 portrait.»
- **S8** (§4 R8): «The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts.»
- **S9** (§4 R9): «The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/. The build also copies cv.pdf and cv.html into dist/ unchanged, and the header link downloads cv.pdf.»
- **S10** (§4 R10): «Every control is reachable with Tab, activatable with Enter or Space, and shows a visible focus state.»
- **S11** (§4 R11): «Text contrast is at least 4.5 to 1 in both languages.»
- **S12** (§4 R12): «The English translation keeps the same sections in the same order as the Spanish version.»
- **S13** (§4 R13): «The screen uses a dark background with a green and cyan accent; technical data uses a monospace face and the remaining text a sans-serif face.»
- **S14** (§4 R14): «A fixed header at the top of the screen holds the name, the role and the language toggle.»
- **S15** (§4 R15): «Below the fixed header the sections form a single-column accordion, each collapsible section showing its heading and control and revealing its content when expanded.»
- **S16** (§4 R16): «The printed output uses a light background and black text regardless of the dark screen theme.»

## Decisions

- D1 (2026-12-03, user, via orchestrator): «Portfolio interactivo» → answer to the orchestrator's question about scope («¿Qué alcance debe tener el CV online en reimon.dev?»). The online CV is an interactive portfolio: collapsible sections, links to projects/GitHub and a more visual design, with the CV content as the centerpiece (chosen over a faithful static replica and over a minimal landing + PDF).

## Artifacts

- Gherkin: `features/language.feature` (S1, S2, S12), `features/contact-and-facts.feature` (S3, S6), `features/navigation.feature` (S4, S10, S11), `features/delivery.feature` (S5, S7, S8, S9), `features/design.feature` (S13, S14, S15, S16)
- QA procedure: `qa/online-cv.md` (Flows 1–8)
- New step shapes: "I open the portfolio with no stored language", "I open the portfolio in Spanish", "I have switched the portfolio to English", "I activate the language toggle", "I expand the section <name>", "I collapse the section <name>", "I focus the control of the section <name>", "I press Enter on the focused control", "I print the portfolio", "I build the portfolio"; Thens: "the visible language is <language>", "every visible string is in <language>", "the section <name> is <state>", "the sections are in the same order as in Spanish", "the contact block shows contacto@reimon.dev and github.com/reimonlp", "no phone number is in the page DOM", "the page shows only facts present in cv.html", "the page shows no marital status, no health information, no indoor.reimon.dev address, the word licenciado, nor a link to github.com/reimonlp/reibot", "only github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate are rendered as links", "every section is expanded", "all interactive controls are hidden", "the printed page is A4 portrait", "the page makes no runtime API call and loads no third-party script, analytics or external font", "dist/ contains the static site and a CNAME for reimon.dev", "every control is reachable with Tab and activatable with Enter or Space", "the focused control shows a visible focus state", "text contrast is at least 4.5 to 1".

### Traceability (@s ↔ test)

- S1: `acceptance/generated/language.acceptance.test.ts` — Language 1, Language 2
- S2: `acceptance/generated/language.acceptance.test.ts` — Language 3
- S3: `acceptance/generated/contact-and-facts.acceptance.test.ts` — Contact and facts 1, Contact and facts 2
- S4: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 1, Navigation 2
- S5: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 1
- S6: `acceptance/generated/contact-and-facts.acceptance.test.ts` — Contact and facts 3, Contact and facts 4
- S7: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 2
- S8: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 3
- S9: `acceptance/generated/delivery.acceptance.test.ts` — Delivery 4
- S10: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 3, Navigation 4
- S11: `acceptance/generated/navigation.acceptance.test.ts` — Navigation 5
- S12: `acceptance/generated/language.acceptance.test.ts` — Language 4
- S13: `acceptance/generated/design.acceptance.test.ts` — Design 1
- S14: `acceptance/generated/design.acceptance.test.ts` — Design 2
- S15: `acceptance/generated/design.acceptance.test.ts` — Design 3
- S16: `acceptance/generated/design.acceptance.test.ts` — Design 4

## core

**Allowed edits**: `src/core/`, `tests/core/`, `package.json`
**Rules**: S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12. `content.ts` holds the verified CV sections and public links; `i18n.ts` holds the Spanish and English strings and the section order; `rules.ts` holds contact, link, print and static-delivery rules. Pure functions, no DOM. Unit tests use `node:test`.
**Reuses**: none; this is a new project.
**Notes**: every fact in `content.ts` must be traceable to `cv.html`; the phone number and the private repo URL are absent from the data, not filtered at render time.

## acceptance

**Allowed edits**: `acceptance/`, `src/ui/`, `src/main.mjs`, `index.html`, `docs/pipeline/pendientes.txt`, `package.json`, `package-lock.json`, `vitest.config.ts`
**Features to connect**: `features/language.feature`, `features/contact-and-facts.feature`, `features/navigation.feature`, `features/delivery.feature` (all new, listed in `docs/pipeline/pendientes.txt`).
**New steps**: every shape listed in Artifacts; each shape has one handler in `acceptance/steps/index.ts` and the state it needs in `acceptance/steps/world.ts`.
**Notes**: the acceptance world renders the real UI into a DOM and drives the same controls a visitor uses; no assertion reaches into `src/core/`. Remove the four feature names from `docs/pipeline/pendientes.txt` once their generated acceptance tests pass. Generated files are disposable and rebuild with `bdd-pipeline generate`.

## ui

**Allowed edits**: `index.html`, `src/main.mjs`, `src/ui/`, `package.json`
**Visible behavior**: `qa/online-cv.md` (Flows 1–8)
**Notes**: `index.html` is a minimal static shell; `render.ts` builds the sections from core data; `styles.css` holds both screen and `@media print` rules. No framework, no CDN, no external font. Keyboard support is native buttons with `aria-expanded`.
