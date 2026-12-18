# Package: turnero-page

The Turnero del CED gets the fourth project page, at `/turnero/`, built from the same template as the other three. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-turnero/` (built site), its diff `tmp/muestra-turnero.diff` and shell `tmp/muestra-turnero.shell.html`; screenshots `tmp/tu-1.png` to `tmp/tu-7.png`. The waiting-room monitor shows in a flat 16:9 television; the desk and settings captures in the site's window frame (R43); the kiosk photo with no frame.

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamos la pagina del turnero del ced»
- L2 (2026-12-17): design gate change, verbatim: «para la pantalla q muestra el numero q se esta llamando quiero q la decoracion sea un televisor plano de 16:9 y q en la decoracion del totem no le pongas ventanas de decoracion»
- L3 (2026-12-17): design gate approval, verbatim: «aprobado, implementalo»
- L4 (2026-12-17): design gate change, verbatim: «las pantallas de los puestos si pueden tener decoracion de ventana»

## Specs

- **S1** (§4 R51): «The Turnero del CED project page is the fourth one, at `reimon.dev/turnero/`»
- **S2** (§4 R51): «It is dark in the palette of the Turnero panel: a near-black #0b080d ground with a plum #3a1838 glow, the orchid accent #d986cf»
- **S3** (§4 R51): «Its repository is private: the page neither links nor names it.»
- **S4** (§4 R51): «**Title and description**: "Turnero del CED — reimon.dev"»
- **S5** (§4 R51): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#turnero`»
- **S6** (§4 R51): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "Turnero del CED" / "CED queue system", with no logo»
- **S7** (§4 R51): «the panel's monitor capture in a flat 16:9 television»
- **S8** (§4 R51): «**Turnero figures**, four, laid out as R48's»
- **S9** (§4 R51): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R51): «**Turnero problem**»
- **S11** (§4 R51): «**Turnero steps**: four numbered steps, each with its lead in bold»
- **S12** (§4 R51): «the panel's photo of the kiosk, with no frame»
- **S13** (§4 R51): «**Turnero screens**: the panel's desk and settings captures, each in the site's window frame (R43)»
- **S14** (§4 R51): «**Ticket steps**»
- **S15** (§4 R51): «**Turnero stack**»
- **S16** (§4 R51): «**Turnero contact**»
- **S17** (§4 R51): «**Turnero links**: five anchors, all in the same tab»
- **S18** (§4 R51): «**Turnero print**»
- **S19** (§4 R51): «**Turnero panel**: under its three captures, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `turnero/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar and Turnero del CED panels to their detail pages (R48, R49, R50, R51) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of the Turnero del CED `/turnero/` (R51)»
- **S22** (§4 R48): «"2.521" / "2,521" with "escenarios Gherkin verificados en 5 proyectos"»
- **S23** (§4 R48): «"Este sitio" / "This site", 391»

## Decisions

- D1 (2026-12-17, user): before the system there was «Fila física y desorden»: one line at the counter, people cutting in, nobody knowing who was next.
- D2 (2026-12-17, user): «Sin cifras de uso»: the figures are facts of the project (apps, desks, queues, the monitor's refresh), never tickets per day.
- D3 (2026-12-17, user): «No lo sé / no decirlo»: the page does not say whether the system is still in use.
- D4 (2026-12-17, user): «Privado, no linkear»: the repository is private; the page neither links nor names it.
- D5 (2026-12-17, user): L2 and L4: the monitor in a flat 16:9 television; the desk and settings screens in the window frame; the kiosk photo with no frame.
- D6 (2026-12-17, orchestrator): the facts come from the system's code (kiosk, desk, monitor, settings, the stored procedure that numbers each queue, the Java bridge to the thermal printer) and the panel's captures; the page names no machine, address or count of PCs (no-infra rule).
- D7 (2026-12-17, orchestrator): the panel's detail button is filled with the panel's orchid #d986cf, as the other panels' buttons take their panel's accent.
