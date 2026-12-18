# Package: pyzza-page

Pyzza! gets the eighth project page, at `/pyzza/`, built from the same template as the other seven. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-pyzza.diff` (its shell `pyzza/index.html` at `tmp/muestra-pyzza-shell.html`, the cropped table at `tmp/pyzza-ingredientes-lista.webp` and `tmp/pyzza-ingredientes-lista-560.webp`); screenshots `tmp/py-1440.png`, `tmp/py-960.png`, `tmp/py-adv.png`, `tmp/py-adv-390.png`, `tmp/py-adv-1024.png`, `tmp/py-safety.png`, `tmp/pp-1440.png`, `tmp/pp-1280.png`, `tmp/pp-1024.png` and `tmp/pp-390.png`. The header shows the panel's Margarita costing capture in the site's window frame headed "Costeo", beside the title from 960px; the usage section shows the ingredients table cropped from the panel's ingredients capture, in the window frame headed "Ingredientes", 420px wide beside the steps.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de pyzza»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

- **S1** (§4 R55): «The Pyzza! project page is the eighth one, at `reimon.dev/pyzza/`»
- **S2** (§4 R55): «It is dark in the palette of the Pyzza! panel (R27): a #141719 ground with a soft red #dc3545 glow and a Python blue #3776ab glow, and the light blue accent #8bbce8»
- **S3** (§4 R55): «It does not link or name the app's repository, which is private (R5), nor any address outside the site.»
- **S4** (§4 R55): «**Pyzza! title and description**: "Pyzza! — reimon.dev"»
- **S5** (§4 R55): «**Pyzza! back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#pizzas`»
- **S6** (§4 R55): «**Pyzza! page header**: the panel's label (R31) with "Gastronomía" / "Food" in the chapter colour (R4); the title `h1` "Pyzza!", with "Py" in the accent, with no logo or slice»
- **S7** (§4 R55): «beside the title from 960px wide and starting level with it, up to 440px wide below 1200px and 600px from 1200px, and under the buttons below 960px»
- **S8** (§4 R55): «**Pyzza! figures**, four, laid out as R48's»
- **S9** (§4 R55): «**Pyzza! sections**, five, each with a number and name line and a heading»
- **S10** (§4 R55): «**Pyzza! problem**»
- **S11** (§4 R55): «**Pyzza! usage**: four numbered steps, each with its lead in bold and no monospace text»
- **S12** (§4 R55): «**Pyzza! ingredients window**: beside the steps from 960px, up to 420px wide, and under them below, the ingredients table cropped from the panel's ingredients capture (R17)»
- **S13** (§4 R55): «**Pyzza! rules**»
- **S14** (§4 R55): «**Pyzza! recalculation**»
- **S15** (§4 R55): «**Pyzza! stack**»
- **S16** (§4 R55): «**Pyzza! contact**»
- **S17** (§4 R55): «**Pyzza! links**: five anchors, all in the same tab»
- **S18** (§4 R55): «**Pyzza! print**»
- **S19** (§4 R55): «**Pyzza! panel**: after its bullets, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `pyzza/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT, Curso Inicial, Cinema CEFI and Pyzza! panels to their detail pages (R48, R49, R50, R51, R52, R53, R54, R55) lead inside the site and do not count among them.»
- **S21** (§1 R24): «the Pyzza! detail link (R55)»
- **S22** (§1 R18): «the one of Pyzza! `/pyzza/` (R55)»
- **S23** (§2): «two pizza polaroids and the button that leads to its detail page, R55»
- **S24** (§4 R48): «"2.642" / "2,642" with "escenarios Gherkin verificados en 5 proyectos"»
- **S25** (§4 R48): «"Este sitio" / "This site", 512»
- **S26** (§1 R24): «and the Pyzza! stack chips, which its project page lists (R55)»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code and its database dump in its private repository, read with `gh`; nothing of it is copied into the site, and its hardcoded credentials are neither copied nor quoted.
- D2 (2026-12-18, user): «Solo de la app»: the figures are counted in the app's data (11 pizzas on the menu, 12 preparations, 53 ingredients) and its rounding rule ($50); no sales or customer figures.
- D3 (2026-12-18, orchestrator): the repository is private, so, as for reiBOT, Curso Inicial and Cinema CEFI, neither the panel nor the page links or names it (R5).
- D4 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's light blue #8bbce8 with dark text #0f1a24, as the other panels' buttons take their panel's accent. To keep the panel on one screen (`npm run fit` failed at 390x844, 768x1024, 1024x768 and 1280x720 with the button under the chips), the chips share the button's row, they drop on phones as the Curso Inicial and bdd-pipeline chips do (the page lists the stack), and on desktops 820px tall or less the strip of thumbnails is narrower, the wordmark 80px and the bullets tighter. Nothing drops on tablets or desktops (R24).
- D5 (2026-12-18, orchestrator): section 02 shows the ingredients table cropped from the panel's full-page ingredients capture (`pyzza-ingredientes-lista.webp`, 1118x1214, with a 560px copy), since the whole page shrunk to the column was unreadable (olive backdrop, tiny rows); its column is 420px instead of R48's 250px.
- D6 (2026-12-18, orchestrator): the header capture is the panel's Margarita costing capture (its `app` capture) in a window headed by its caption "Costeo", as the panel draws it; from 960px to 1199px its column narrows to 440px and starts level with the title, as on the Cinema CEFI page, so "Pyzza!" fits.
- D7 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and JavaScript, used by the app's templates, to the panel's Python, Flask and MySQL; the image host the app uploads photos to is not named.
