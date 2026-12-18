# Package: pyzza-page

Pyzza! gets the eighth project page, at `/pyzza/`, built from the same template as the other seven. Its panel gains a "Ver el proyecto en detalle →" button; the page does not link the app's private repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the diff `tmp/muestra-pyzza.diff` (its shell `pyzza/index.html` at `tmp/muestra-pyzza-shell.html`, the cropped table at `tmp/pyzza-ingredientes-lista.webp` and `tmp/pyzza-ingredientes-lista-560.webp`); screenshots `tmp/py-1440.png`, `tmp/py-960.png`, `tmp/py-adv.png`, `tmp/py-adv-390.png`, `tmp/py-adv-1024.png`, `tmp/py-safety.png`, `tmp/pp-1440.png`, `tmp/pp-1280.png`, `tmp/pp-1024.png` and `tmp/pp-390.png`. The header shows the panel's Margarita costing capture in the site's window frame headed "Costeo", beside the title from 960px; the usage section shows the ingredients table cropped from the panel's ingredients capture, in the window frame headed "Ingredientes", 420px wide beside the steps.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de pyzza»
- L2 (2026-12-18): design gate approval, verbatim: «aprobado, implementalo»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the app's code and its database dump in its private repository, read with `gh`; nothing of it is copied into the site, and its hardcoded credentials are neither copied nor quoted.
- D2 (2026-12-18, user): «Solo de la app»: the figures are counted in the app's data (11 pizzas on the menu, 12 preparations, 53 ingredients) and its rounding rule ($50); no sales or customer figures.
- D3 (2026-12-18, orchestrator): the repository is private, so, as for reiBOT, Curso Inicial and Cinema CEFI, neither the panel nor the page links or names it (R5).
- D4 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's light blue #8bbce8 with dark text #0f1a24, as the other panels' buttons take their panel's accent. To keep the panel on one screen (`npm run fit` failed at 390x844, 768x1024, 1024x768 and 1280x720 with the button under the chips), the chips share the button's row, they drop on phones as the Curso Inicial and bdd-pipeline chips do (the page lists the stack), and on desktops 820px tall or less the strip of thumbnails is narrower, the wordmark 80px and the bullets tighter. Nothing drops on tablets or desktops (R24).
- D5 (2026-12-18, orchestrator): section 02 shows the ingredients table cropped from the panel's full-page ingredients capture (`pyzza-ingredientes-lista.webp`, 1118x1214, with a 560px copy), since the whole page shrunk to the column was unreadable (olive backdrop, tiny rows); its column is 420px instead of R48's 250px.
- D6 (2026-12-18, orchestrator): the header capture is the panel's Margarita costing capture (its `app` capture) in a window headed by its caption "Costeo", as the panel draws it; from 960px to 1199px its column narrows to 440px and starts level with the title, as on the Cinema CEFI page, so "Pyzza!" fits.
- D7 (2026-12-18, orchestrator): the stack chips add Jinja, Bootstrap and JavaScript, used by the app's templates, to the panel's Python, Flask and MySQL; the image host the app uploads photos to is not named.
