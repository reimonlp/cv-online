# Package: online-cv

Un CV online, servible como sitio estático en reimon.dev, derivado del CV maestro en `cv.html` / `cv.pdf`.

## Log

- L1 (2026-12-03): original user request, verbatim: «bueno, ya tenemos un cv con mi info basica armado. ahora quiero q usemos un loop agentico con bdd-pipeline para diseñarme un cv online q pueda mostrar en reimon.dev»

- D2 (2026-12-03, user, via orchestrator): «Email y GitHub, sin teléfono (recomendado)» → answer to «¿Qué datos de contacto mostramos en la web pública?». The public site shows contact@reimon.dev and github.com/reimonlp; the phone 221 303-9396 is NOT shown on the web and stays only in the hand-delivered PDF.

- D3 (2026-12-03, user, via orchestrator): «Español con toggle a inglés» → answer to «¿En qué idioma armamos la web?». The portfolio shows Spanish by default and offers a language toggle to a full English translation of the same content; no third language.

- D4 (2026-12-03, user, via orchestrator): «GitHub Pages» → answer to «¿Cómo publicamos el sitio en reimon.dev?». The site is a static build published from the repo via GitHub Pages with a CNAME for reimon.dev; no backend, no runtime secrets. NOTE: DNS for reimon.dev currently resolves to 2800:6c0:5::29ed, so the domain must be repointed to GitHub Pages at deploy time (out of scope of this feature's code).

## Specs

- **S1** (§4 R1): «The page opens in Spanish and offers a toggle to English; every visible string has a translation in both languages and there is no third language.»
- **S2** (§4 R2): «The selected language is stored locally and restored on the next visit.»
- **S3** (§4 R3): «The contact block shows contact@reimon.dev and github.com/reimonlp only; the phone number 221 303-9396 is never rendered in the page or present in its DOM.»
- **S4** (§4 R4): «Every section except the header and profile is collapsible and starts collapsed; a visitor can expand or collapse any section with a pointer or with Enter or Space while the control has focus.»
- **S5** (§4 R5): «Only publicly reachable repository URLs are rendered as links: github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate; private or internal projects are shown as text without a link.»
- **S6** (§4 R6): «The page contains no career fact that is absent from cv.html and cv.pdf: it never shows marital status, health information, the indoor.reimon.dev address, the word licenciado, or a link to github.com/reimonlp/reibot.»
- **S7** (§4 R7): «A print stylesheet expands every section, hides all interactive controls and prints the same content in A4 portrait.»
- **S8** (§4 R8): «The site is a static build only: no backend, no runtime API calls, no third-party scripts, no analytics and no externally fetched fonts.»
- **S9** (§4 R9): «The built site is published from the repository through GitHub Pages with a CNAME for reimon.dev, and the generated files live in dist/.»
- **S10** (§4 R10): «Every control is reachable with Tab, activatable with Enter or Space, and shows a visible focus state.»
- **S11** (§4 R11): «Text contrast is at least 4.5 to 1 in both languages.»
- **S12** (§4 R12): «The English translation keeps the same sections in the same order as the Spanish version.»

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
