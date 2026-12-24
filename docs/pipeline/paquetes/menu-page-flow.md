# Package: menu-page-flow

The Menú page (R57) stops using the template of R48: it gets a layout of its own that continues its panel, and its panel's shared elements travel between the portfolio and the page with the view transition of R59, both ways. It is the last of the pages left by project-pages-flow (D3 there); after it no page uses the template.

The implementation is the design gate sample, commit `a2a3d1d` on branch `feat/menu-flow` (worktree `../cv-worktrees/menu-sample`), not on master: read it with `git show a2a3d1d`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6).

What changed (see `src/ui/project.mjs` `menuLayout`, `src/ui/project.css`, `src/ui/styles.css`, `src/core/pages.mjs` `menuPage` and `OWN_LAYOUTS`, `src/core/rules.mjs` `IMAGES`, `menu/index.html`, `scripts/captures/menu.*`):
- Hero of `main.recipe-page`: the copy (label, `h1`, a new pitch, three facts as quiet lines, three buttons) at the left and the panel's phone with the open recipe at the right, turned as on the panel (under the copy below 960px).
- Sections: the problem; how it works (four steps beside the recipe list phone); the month (the desktop calendar in the site's window, one day open in a phone over its corner); the shopping (four items of the captured week, each with the meals behind its amount, summed from the data); real time (what each of two people wrote, and the form where both meet, with the four rules); how it is tested (five areas by name, no counts); the stack; the contact.
- The progress section ("Cómo avanza") is gone: the calendar and the shopping list it announced are live.
- Captures: `menu-receta` and `menu-recetas` retaken with the app's three tabs (the panel's capture changes too), new `menu-dia` and `menu-mes`, `menu-escritorio` removed.
- Transition: the shared names are `mn-phone`, `mn-title` and `mn-kicker`, and no others.

## Log

- L1 (2026-12-24): the user's request for this page, verbatim: «si, arrancá la muestra de menú».
- L2 (2026-12-24): after the sample was shown, verbatim: «si, apruebo la muestra de menú».

## Decisions

- D1 (2026-12-24, usuario): L1, the Menú page gets a layout of its own.
- D2 (2026-12-24, orchestrator): the page sells the calendar and the shopping list as working. Why: they are on the app's `master` (3493423, 2026-12-18) and in the bundle served at menu.reimon.dev, checked on 2026-12-24. R57's "named only as in progress" is withdrawn.
- D3 (2026-12-24, orchestrator): no figure that ages and no figure boxes (project-pages-flow L10, tareas-page-flow D26): the counts of scenarios (92), database tests (145) and simultaneous-editing cases (6) leave the page, and so do the dated progress rows.
- D4 (2026-12-24, orchestrator): the merge example follows the app's own rules (`features/formulario-abierto.feature` 1, 2, 5 and 7): a field both touched keeps the editor's value, a row only the other changed arrives, a row the other added goes after the existing ones, and the notice shows.
- D5 (2026-12-24, orchestrator): the shopping list is drawn as text, not captured. Why: it shows where each amount comes from, and the app's own list has a layout defect today (the tick sits above its text).
- D6 (2026-12-24, orchestrator): no print rule or scenario for this page (germinator-page-flow D6).
- D7 (2026-12-24, usuario): L2, the approved sample is the design and its content, the changes the message listed included: the month and shopping sections, the retaken panel capture, no progress section and no ageing counts.
- D8 (2026-12-24, orchestrator): the panel's badge keeps its count (92) in this feature, though the app has 175 scenarios now. Why: the user keeps the badges apart from the pages (project-pages-flow L14); it was reported and not requested.
- D9 (2026-12-24, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master (tareas-page-flow D9).

## Open questions

None: L2 approved the visual direction (D7).
