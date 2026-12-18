# Package: reibot-page

reiBOT gets the fifth project page, at `/reibot/`, built from the same template as the other four. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-reibot/` (built site), its diff `tmp/muestra-reibot.diff` and shell `tmp/muestra-reibot.shell.html`; screenshots `tmp/rb-1440.png`, `tmp/rb-1440-b.png` to `tmp/rb-1440-d.png`, `tmp/rb-390.png`, `tmp/rb-panel.png` and `tmp/rb-p360.png`. The header shows the panel's sample chat in the site's Android phone, as WhatsApp; the commands section shows the bot's avatar in a round frame. In the panel, the detail button makes room by narrowing the tablet phone and, on short phones, by hiding the feature list visually and letting the phone run past the bottom edge with the chat's newest messages in view.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de reibot»
- L2 (2026-12-18): design gate change, verbatim: «el celular de la ultima captura se ve raro, preferia cuando no mostrabas la parte inferior»
- L3 (2026-12-18): design gate approval, verbatim: «si»

## Specs

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the bot's code in its private repository, read with `gh`; nothing of it is copied into the site, and its `.env`, contact lists and preferences are not read.
- D2 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the bot (22 frequent answers, a 6-character code per group, one group per class section, 4 blacklist commands), never members, groups or messages counted.
- D3 (2026-12-18, user): «Privado, no linkear»: the repository is private; the page neither links nor names it (R6 already forbids github.com/reimonlp/reibot).
- D4 (2026-12-18, user): L2: on short phones the panel's phone runs past the bottom edge, its input bar out of view, as on the other phone sizes.
- D5 (2026-12-18, orchestrator): the page leaves out the bot's minor commands (weather, media, raffle, grades) and names no group, number or person.
- D6 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's red #ff5a45, as the other panels' buttons take their panel's accent. To fit it, the tablet phone goes from 210px to 196px and, on short phones, the feature list hides visually and stays for assistive technology, like the chips (R24, R25).

## Artifacts
