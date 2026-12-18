# Package: cinema-page

Cinema CEFI gets the seventh project page, at `/cinema/`, built from the same template as the other six. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-cinema.diff` (its shell `cinema/index.html` at `tmp/muestra-cinema-shell.html`); screenshots `tmp/cin-1440.png`, `tmp/cin-390.png`, `tmp/cin-adv.png`, `tmp/cin-adv-390.png`, `tmp/cin-safety.png`, `tmp/cin-panel-390.png` and `tmp/cin-panel-1440.png`. The header shows the panel's capture of the week's results on a projection screen (a black bezel with the projector's glow, no window), wide beside the title from 960px; the usage section shows the panel's capture of the films up for the vote in the site's window frame headed "Cinema CEFI".

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina del siguiente proyecto, cinema cefi»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

- **S1** (§4 R54): «The Cinema CEFI project page is the seventh one, at `reimon.dev/cinema/`»
- **S2** (§4 R54): «It is dark in the palette of the Cinema CEFI panel: a midnight blue #050915 ground with a #14244f glow and the amber accent #ffc65c»
- **S3** (§4 R54): «It does not link or name the app's repository, which is private (R5), nor any address outside the site.»
- **S4** (§4 R54): «**Title and description**: "Cinema CEFI — reimon.dev"»
- **S5** (§4 R54): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#cinema`»
- **S6** (§4 R54): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Cinema CEFI", with "CEFI" in the accent, with no logo»
- **S7** (§4 R54): «the panel's capture of the week's results (R17) on a projection screen, a black bezel with the projector's glow and no window, phone or television around it, described as in the panel, beside the title from 960px wide, up to 600px wide, and under the buttons below»
- **S8** (§4 R54): «**Cinema CEFI figures**, four, laid out as R48's»
- **S9** (§4 R54): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R54): «**Cinema CEFI problem**»
- **S11** (§4 R54): «**Cinema CEFI voting**: four numbered steps, each with its lead in bold and no monospace text»
- **S12** (§4 R54): «**Cinema CEFI films window**»
- **S13** (§4 R54): «**Cinema CEFI rules**»
- **S14** (§4 R54): «**Cinema CEFI pass**»
- **S15** (§4 R54): «**Cinema CEFI stack**»
- **S16** (§4 R54): «**Cinema CEFI contact**»
- **S17** (§4 R54): «**Cinema CEFI links**: five anchors, all in the same tab»
- **S18** (§4 R54): «**Cinema CEFI print**»
- **S19** (§4 R54): «**Cinema CEFI panel**: under its lead, chips and three thumbnails, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `cinema/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT, Curso Inicial and Cinema CEFI panels to their detail pages (R48, R49, R50, R51, R52, R53, R54) lead inside the site and do not count among them.»
- **S21** (§1 R24): «the Cinema CEFI detail link (R54)»
- **S22** (§1 R18): «the one of Cinema CEFI `/cinema/` (R54)»
- **S23** (§2): «three more pages to enlarge and the button that leads to its detail page, R54»
- **S24** (§4 R48): «"2.610" / "2,610" with "escenarios Gherkin verificados en 5 proyectos"»
- **S25** (§4 R48): «"Este sitio" / "This site", 480»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code in its private repository, read with `gh`; nothing of it is copied into the site, and its credentials were not opened.
- D2 (2026-12-18, user): «Sin link»: neither the panel nor the page links or names the repository; it is private (R5).
- D3 (2026-12-18, user): «Sin cifras de uso»: the figures are rules of the vote (3 votes a week, 1 per film, a 3-place podium, 1 screening a week), never votes or voters counted.
- D4 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's amber #ffc65c with dark text, as the other panels' buttons take their panel's accent; `npm run fit` passes at every R14 size with the button in (`tmp/cin-panel-390.png`).
- D5 (2026-12-18, orchestrator): the header capture is the panel's projected results (its `app` capture), on a projection screen like the panel's; section 02 shows the films capture, which reads at 250px where the single film page does not (`tmp/cin-adv.png`).
- D6 (2026-12-18, orchestrator): the stack chips add Jinja, Trello and Bootstrap, used by the app's code and templates, to the panel's Python, Flask, SQLite and Google OAuth.
- D7 (2026-12-18, orchestrator): the rules section states the rules the app's own rules page and code enforce (the Thursday-to-Wednesday week, three votes one per film, 2nd and 3rd carrying over, weeks with no screening); the tie-break rule is left out, as the code orders ties by insertion rather than voiding the last vote.

## Artifacts

### Traceability (@s ↔ test)
