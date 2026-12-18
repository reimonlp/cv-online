# Package: cinema-page

Cinema CEFI gets the seventh project page, at `/cinema/`, built from the same template as the other six. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-cinema.diff` (its shell `cinema/index.html` at `tmp/muestra-cinema-shell.html`); screenshots `tmp/cin-1440.png`, `tmp/cin-390.png`, `tmp/cin-adv.png`, `tmp/cin-adv-390.png`, `tmp/cin-safety.png`, `tmp/cin-panel-390.png` and `tmp/cin-panel-1440.png`. The header shows the panel's capture of the week's results on a projection screen (a black bezel with the projector's glow, no window), wide beside the title from 960px; the usage section shows the panel's capture of the films up for the vote in the site's window frame headed "Cinema CEFI".

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina del siguiente proyecto, cinema cefi»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Specs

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
