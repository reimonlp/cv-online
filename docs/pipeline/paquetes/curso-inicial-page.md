# Package: curso-inicial-page

Curso Inicial 2022 gets the sixth project page, at `/curso-inicial/`, built from the same template as the other five. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-curso-inicial.diff` (its shell `curso-inicial/index.html` included, also at `tmp/muestra-curso-inicial-shell.html`); screenshots `tmp/ci-1440.png`, `tmp/ci-1366.png`, `tmp/ci-1440-b.png` to `tmp/ci-1440-d.png`, `tmp/ci-390.png`, `tmp/ci-390-b.png`, `tmp/ci-panel.png` and `tmp/ci-panel-360.png`. The header shows the panel's capture of the original app in the site's window frame, wide beside the title from 960px; the usage section shows the panel's "Ingreso 2022" seal in a round frame.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de curso inicial»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, dejalo en 16 comisiones»

## Specs

- **S1** (§4 R53): «The Curso Inicial project page is the sixth one, at `reimon.dev/curso-inicial/`»
- **S2** (§4 R53): «It is dark in the palette of the Curso Inicial panel: a deep violet #16021f ground with a #6a1a86 glow and the gold accent #ffc50f»
- **S3** (§4 R53): «It does not link the app's repository, github.com/reimonlp/ingreso_info_unlp, nor any address outside the site.»
- **S4** (§4 R53): «**Title and description**: "Curso Inicial 2022 — reimon.dev" / "Intro Course 2022 — reimon.dev"»
- **S5** (§4 R53): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#curso-inicial`»
- **S6** (§4 R53): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Curso Inicial 2022" / "Intro Course 2022", with "2022" in the accent, with no logo»
- **S7** (§4 R53): «the panel's capture of the original app (R37) in the site's window frame with the header "Curso Inicial 2022 - UNLP Informática" (R43), described as in the panel, beside the title from 960px wide, up to 600px wide, and under the buttons below»
- **S8** (§4 R53): «**Curso Inicial figures**, four, laid out as R48's»
- **S9** (§4 R53): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R53): «**Curso Inicial problem**»
- **S11** (§4 R53): «**Curso Inicial usage**: four numbered steps, each with its lead in bold, the group code in monospace»
- **S12** (§4 R53): «the panel's seal in a round frame, with no window, described as in the panel: "Ingreso 2022" / "2022 intake"»
- **S13** (§4 R53): «**Curso Inicial rules**»
- **S14** (§4 R53): «**Curso Inicial pass**»
- **S15** (§4 R53): «**Curso Inicial stack**»
- **S16** (§4 R53): «**Curso Inicial contact**»
- **S17** (§4 R53): «**Curso Inicial links**: five anchors, all in the same tab»
- **S18** (§4 R53): «**Curso Inicial print**»
- **S19** (§4 R53): «**Curso Inicial panel**: under its lead, bullets and chips, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `curso-inicial/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED, reiBOT and Curso Inicial panels to their detail pages (R48, R49, R50, R51, R52, R53) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of the Curso Inicial `/curso-inicial/` (R53)»
- **S22** (§4 R37): «the panel's one link leads to its detail page (R53)»
- **S23** (§4 R48): «"2.580" / "2,580" with "escenarios Gherkin verificados en 5 proyectos"»
- **S24** (§4 R48): «"Este sitio" / "This site", 450»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code in its public repository github.com/reimonlp/ingreso_info_unlp, read with `gh`; nothing of it is copied into the site.
- D2 (2026-12-18, user): «Sin link»: neither the panel nor the page links the repository (R37 already removed the panel's link).
- D3 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the course and the app (16 groups, 5 weeks, 3 subjects, 2 modes), never students or visits counted.
- D4 (2026-12-18, user): L2: the page says "16 comisiones" / "16 groups", as the panel (R37), although the app's search accepts 80 group codes that share 16 timetables in blocks of five.
- D5 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's gold #ffc50f with dark text, as the other panels' buttons take their panel's accent; it fits at every R14 size with nothing else dropping (`tmp/ci-panel-360.png`).
- D6 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and jQuery, named in the app's README and templates, to the panel's Python, Flask, FullCalendar and JavaScript.

## Artifacts

### Traceability (@s ↔ test)
