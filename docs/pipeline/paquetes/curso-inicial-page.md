# Package: curso-inicial-page

Curso Inicial 2022 gets the sixth project page, at `/curso-inicial/`, built from the same template as the other five. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-curso-inicial.diff` (its shell `curso-inicial/index.html` included, also at `tmp/muestra-curso-inicial-shell.html`); screenshots `tmp/ci-1440.png`, `tmp/ci-1366.png`, `tmp/ci-1440-b.png` to `tmp/ci-1440-d.png`, `tmp/ci-390.png`, `tmp/ci-390-b.png`, `tmp/ci-panel.png` and `tmp/ci-panel-360.png`. The header shows the panel's capture of the original app in the site's window frame, wide beside the title from 960px; the usage section shows the panel's "Ingreso 2022" seal in a round frame.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de curso inicial»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, dejalo en 16 comisiones»

## Specs

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code in its public repository github.com/reimonlp/ingreso_info_unlp, read with `gh`; nothing of it is copied into the site.
- D2 (2026-12-18, user): «Sin link»: neither the panel nor the page links the repository (R37 already removed the panel's link).
- D3 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the course and the app (16 groups, 5 weeks, 3 subjects, 2 modes), never students or visits counted.
- D4 (2026-12-18, user): L2: the page says "16 comisiones" / "16 groups", as the panel (R37), although the app's search accepts 80 group codes that share 16 timetables in blocks of five.
- D5 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's gold #ffc50f with dark text, as the other panels' buttons take their panel's accent; it fits at every R14 size with nothing else dropping (`tmp/ci-panel-360.png`).
- D6 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and jQuery, named in the app's README and templates, to the panel's Python, Flask, FullCalendar and JavaScript.

## Artifacts

### Traceability (@s ↔ test)
