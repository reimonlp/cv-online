# One-pager redesign

Objective: replace the current portfolio web with the approved mockup. Branch: `feat/portfolio-visuals`. Delivery: ask-on-risk, no publishing.
Tests: `npm run build && npm test && npm run -s qa && npm run check:arch`.

## Specs

Visual source of truth: `tmp/build-paneles.py` + `tmp/fixes.css` over `tmp/fuentes.html`, producing `tmp/paneles.html` (dark) and `tmp/light.html`. `tmp/` is gitignored.

- **S1** Panels, in order: hero, turnero, neurohogar (Tareas Hogar), bdd-pipeline, proyectos (Germinator), ventiladores, reibot, curso-inicial, leadership, fau, friends, conocimientos, formacion, contacto. Texts and images as in the mockup. "mate tinta y disparate dejemoslo afuera q ni siquiera esta online"; "el curso de ingles no me importa".
- **S2** "no necesito q cada panel tenga un nombre ni q sean clickeables": side dots are only a progress indicator, with the right count and active state. This replaces the quick-jump navigation (old R4/R14).
- **S3** Language toggle (Spanish default, stored; every visible string and alt text in both), theme toggle (dark default, light, stored) and "Descargar CV" (`cv.pdf`) work.
- **S4** Contact: "Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución." plus email and location; no GitHub link there, as shown in the mockup. No phone number, no PHP, no Clojure, no 27-cell reference.
- **S5** Fits one screen per panel on portrait phones (360x640, 390x844), 768x1024 and desktop; landscape phones scroll.
- **S6** Accessibility: `main`, skip link, visible focus, 44px targets, contrast at least 4.5:1.
- **S7** Assets move from `tmp/` into `assets/`, lighter, lazy loaded. Fonts Space Grotesk, Inter, JetBrains Mono are self-hosted (R8). The faculty logo swaps by width with `<picture>`.
- **S8** Page title, description, link preview and favicon.
- **S9** Print keeps every panel, light background, no controls.
- **S10** `docs/spec.md`, `features/`, acceptance IR and steps, unit tests, e2e and `qa/online-cv.md` match the new design.

Assumption to confirm in review: public links are the ones the mockup shows. `cv.html`/`cv.pdf` content does not change.

## Tasks

- [x] T1 Assets and self-hosted fonts into `assets/` (S7), inline — assets/site (1.4 MB), assets/fonts, font CSS in tmp/fonts.css
- [x] T2 Content model and ES/EN strings (S1, S3, S4), inline — src/core/panels.mjs; RED: module missing, GREEN: unit tests
- [x] T3 Render panels, styles, themes, dots, accessibility (S1, S2, S3, S5, S6, S9), inline — f5c95cb
- [x] T4 Head metadata and build (S7, S8), inline — 6a50e77
- [x] T5 Spec, features, e2e, QA (S10), inline — this commit

Forecast: well over 400 authored lines.

## Log

- L1 (2026-12-05) "vamos con la implementacion de la maqueta" (earlier: "mejor implementa la maqueta como nueva web"). Read as design-gate approval.
- Pre-existing uncommitted changes (review fixes, PHP, 27 cells, phone guard) are on the branch; they must be committed apart from this work.
- (2026-12-05) "si, y acordate de la deuda tecnica". Read as: leave no technical debt. CSS is rewritten clean (not the mockup's stacked overrides); T3 removes the old render, styles, and the content.mjs/i18n.mjs parts that panels.mjs replaces, and moves check-cv onto the single source. Assumption to confirm.
- Open debt until T3: panels.mjs duplicates facts held in content.mjs/i18n.mjs and nothing renders it yet.
- T2 EN strings are new translations, pending user review.
- (2026-12-05) "Retomá odd/tasks/one-pager-redesign.md y arrancá directo con T3, hasta terminarlo, sin preguntarme si seguís. Sin deuda técnica: CSS limpio y borrar el render, los estilos y los textos viejos. Commits locales, sin push."
- (2026-12-05) "perdon quiero rehacer desde t3 con claude opus". The interrupted first T3 attempt is kept as stash@{0}, untouched; T3 was redone from the T2 commit.
- T3 decisions: `stack` lists technologies and `tags` lists features or duties; check:cv now requires cv.html and cv.pdf to name every web technology (aliases in PRINT_ALIASES) instead of matching chip lists. The Friends detail photo moves to the bottom right on phones. Hero images load eagerly; the rest lazily. Module scripts do not run from file:// in Chromium, so QA must serve dist over HTTP. Fonts were never committed in T1; they are now subset to Latin (472 KB to 136 KB). f5c95cb is green for unit tests, check:arch and check:cv only; acceptance and e2e stay red until T5.
- T4: title and description live in UI and follow the language; index.html repeats the Spanish pair (a unit test keeps them equal). New favicon "r." from Space Grotesk glyphs as paths, apple-touch-icon, og-image.jpg 1200x630 from the hero without controls.
- T5: docs/spec.md rewritten (R1-R16). Features rewritten for the panels (25 scenarios) and regenerated with `bdd-pipeline generate`; the acceptance world reloads index.html and restores choices through the same `portfolio:change` event and STORAGE_KEYS as src/main.mjs. The e2e moved from jsdom to a headless Chromium over CDP against dist/ served over HTTP (12 flows, real keys and clicks), because one-screen fit, contrast, 44px targets, focus ring and print cannot be measured in jsdom; CI uses the runner's Chrome with --no-sandbox when CI is set. Evidence that the checks bite: sabotaging the translation, the print rule, the muted token, the toggle size and a text colour each failed the right scenario or flow. `bdd-pipeline acceptance-mutate` finds no mutants in this .mjs code (it never did), so the stamps record 0 mutants. docs/pipeline/paquetes/online-cv.md is kept as history with a superseded note.
- Open question for the user: cv.html and cv.pdf still list Mate, Tinta y Disparate and its repository, while the web dropped it ("ni siquiera esta online"). The CV was out of scope here.
- User: "si, sacalo del cv también". Removed the Mate, Tinta y Disparate card from cv.html, regenerated cv.pdf (still 2 A4 pages, "Otros proyectos" now a 2x2 grid) and made check:cv reject it. Astro and Nginx stay as skills because the web lists them too.
