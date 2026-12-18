# Package: turnero-page

The Turnero del CED gets the fourth project page, at `/turnero/`, built from the same template as the other three. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-turnero/` (built site), its diff `tmp/muestra-turnero.diff` and shell `tmp/muestra-turnero.shell.html`; screenshots `tmp/tu-1.png` to `tmp/tu-7.png`. The waiting-room monitor shows in a flat 16:9 television; the desk and settings captures in the site's window frame (R43); the kiosk photo with no frame.

## Log

- L1 (2026-12-17): the original request, verbatim: «hagamos la pagina del turnero del ced»
- L2 (2026-12-17): design gate change, verbatim: «para la pantalla q muestra el numero q se esta llamando quiero q la decoracion sea un televisor plano de 16:9 y q en la decoracion del totem no le pongas ventanas de decoracion»
- L3 (2026-12-17): design gate approval, verbatim: «aprobado, implementalo»
- L4 (2026-12-17): design gate change, verbatim: «las pantallas de los puestos si pueden tener decoracion de ventana»

## Decisions

- D1 (2026-12-17, user): before the system there was «Fila física y desorden»: one line at the counter, people cutting in, nobody knowing who was next.
- D2 (2026-12-17, user): «Sin cifras de uso»: the figures are facts of the project (apps, desks, queues, the monitor's refresh), never tickets per day.
- D3 (2026-12-17, user): «No lo sé / no decirlo»: the page does not say whether the system is still in use.
- D4 (2026-12-17, user): «Privado, no linkear»: the repository is private; the page neither links nor names it.
- D5 (2026-12-17, user): L2 and L4: the monitor in a flat 16:9 television; the desk and settings screens in the window frame; the kiosk photo with no frame.
- D6 (2026-12-17, orchestrator): the facts come from the system's code (kiosk, desk, monitor, settings, the stored procedure that numbers each queue, the Java bridge to the thermal printer) and the panel's captures; the page names no machine, address or count of PCs (no-infra rule).
- D7 (2026-12-17, orchestrator): the panel's detail button is filled with the panel's orchid #d986cf, as the other panels' buttons take their panel's accent.
