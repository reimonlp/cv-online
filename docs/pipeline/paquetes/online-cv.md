# Package: online-cv

Un CV online, servible como sitio estático en reimon.dev, derivado del CV maestro en `cv.html` / `cv.pdf`.

## Log

- L1 (2026-12-03): original user request, verbatim: «bueno, ya tenemos un cv con mi info basica armado. ahora quiero q usemos un loop agentico con bdd-pipeline para diseñarme un cv online q pueda mostrar en reimon.dev»

- D2 (2026-12-03, user, via orchestrator): «Email y GitHub, sin teléfono (recomendado)» → answer to «¿Qué datos de contacto mostramos en la web pública?». The public site shows contact@reimon.dev and github.com/reimonlp; the phone 221 303-9396 is NOT shown on the web and stays only in the hand-delivered PDF.

- D3 (2026-12-03, user, via orchestrator): «Español con toggle a inglés» → answer to «¿En qué idioma armamos la web?». The portfolio shows Spanish by default and offers a language toggle to a full English translation of the same content; no third language.

- D4 (2026-12-03, user, via orchestrator): «GitHub Pages» → answer to «¿Cómo publicamos el sitio en reimon.dev?». The site is a static build published from the repo via GitHub Pages with a CNAME for reimon.dev; no backend, no runtime secrets. NOTE: DNS for reimon.dev currently resolves to 2800:6c0:5::29ed, so the domain must be repointed to GitHub Pages at deploy time (out of scope of this feature's code).

## Specs

## Decisions

- D1 (2026-12-03, user, via orchestrator): «Portfolio interactivo» → answer to the orchestrator's question about scope («¿Qué alcance debe tener el CV online en reimon.dev?»). The online CV is an interactive portfolio: collapsible sections, links to projects/GitHub and a more visual design, with the CV content as the centerpiece (chosen over a faithful static replica and over a minimal landing + PDF).

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
