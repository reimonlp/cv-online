# Package: tareas-hogar-page

Tareas Hogar gets the third project page, at `/tareas-hogar/`, built from the same template as bdd-pipeline's and Germinator's. Its panel trades the repository link for a "Ver el proyecto en detalle →" button; only the page links the repository. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-tareas-hogar/` (built site), its diff `tmp/muestra-tareas-hogar.diff` and shell `tmp/muestra-tareas-hogar.shell.html`; screenshots `tmp/th-1440.png`, `tmp/th-1440-b.png`, `tmp/th-1440-c.png`, `tmp/th-1440-d.png`, `tmp/th-390.png`, `tmp/th-390-b.png`. The approval added section "04 · La app" with the three captures.

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamos la pagina de tareas hogar»
- L2 (2026-12-17): design gate approval, verbatim: «aprobado, el link a github queda solo en la página, quiero captura del historial tmb»

## Specs

- **S1** (§4 R50): «The Tareas Hogar project page is the third one, at `reimon.dev/tareas-hogar/`»
- **S2** (§4 R50): «It is dark in the palette of the Tareas Hogar panel: a deep green #0b221a ground with a #2b5c45 glow, the sage accent #9ed0b4»
- **S3** (§4 R50): «**Title and description**: "Tareas Hogar — reimon.dev"»
- **S4** (§4 R50): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#neurohogar`»
- **S5** (§4 R50): «**Page header**: the panel's label (R31) with "Software" in the chapter colour (R4); the title `h1` "Tareas Hogar", with no logo»
- **S6** (§4 R50): «**Tareas Hogar figures**, four, laid out as R48's»
- **S7** (§4 R50): «**Seven sections**, each with a number and name line and a heading»
- **S8** (§4 R50): «**Research rules**»
- **S9** (§4 R50): «**How it works**: four numbered steps, each with its lead in bold»
- **S10** (§4 R50): «**Tareas Hogar screens**: the panel's three captures in the Android phone, each with a title and a line»
- **S11** (§4 R50): «**Evolution**: six rows, each a date in code and a line»
- **S12** (§4 R50): «**Tareas Hogar scenarios by area**»
- **S13** (§4 R50): «**Tareas Hogar stack**»
- **S14** (§4 R50): «**Tareas Hogar contact**»
- **S15** (§4 R50): «**Tareas Hogar links**: seven anchors»
- **S16** (§4 R50): «**Tareas Hogar print**»
- **S17** (§4 R41): «Under the tags, the panel's one link leads to the project page (R50)»
- **S18** (§4 R41): «The panel no longer links or shows its repository address: the project page links it (R50).»
- **S19** (§1 R5): «The page therefore has 8 links that lead outside the site.»
- **S20** (§4 R48): «"verified Gherkin scenarios across 5 projects"»

## Decisions

- D1 (2026-12-17, user): «el link a github queda solo en la página»: the panel shows the detail button and no repository link; the page's header links the repository.
- D2 (2026-12-17, user): «quiero captura del historial tmb»: section "04 · La app" shows the three captures (pending, task panel, history), as Germinator's app section.
- D3 (2026-12-17, orchestrator): the detail button is filled with the panel's sage #9ed0b4, as Germinator's is filled with its panel's green.

## Artifacts

### Traceability (@s ↔ test)
