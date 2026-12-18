# Package: reibot-page

reiBOT gets the fifth project page, at `/reibot/`, built from the same template as the other four. Its panel gains a "Ver el proyecto en detalle →" button; the repository is private and nothing links or names it. The new scenarios raise this site's count, so the bdd-pipeline page's "Este sitio" row and its first figure follow.

Approved visual direction: the sample in `tmp/muestra-reibot/` (built site), its diff `tmp/muestra-reibot.diff` and shell `tmp/muestra-reibot.shell.html`; screenshots `tmp/rb-1440.png`, `tmp/rb-1440-b.png` to `tmp/rb-1440-d.png`, `tmp/rb-390.png`, `tmp/rb-panel.png` and `tmp/rb-p360.png`. The header shows the panel's sample chat in the site's Android phone, as WhatsApp; the commands section shows the bot's avatar in a round frame. In the panel, the detail button makes room by narrowing the tablet phone and, on short phones, by hiding the feature list visually and letting the phone run past the bottom edge with the chat's newest messages in view.

## Log

- L1 (2026-12-18): the original request, verbatim: «hagamos la pagina de reibot»
- L2 (2026-12-18): design gate change, verbatim: «el celular de la ultima captura se ve raro, preferia cuando no mostrabas la parte inferior»
- L3 (2026-12-18): design gate approval, verbatim: «si»

## Specs

- **S1** (§4 R52): «The reiBOT project page is the fifth one, at `reimon.dev/reibot/`»
- **S2** (§4 R52): «It is dark in the palette of the reiBOT panel: a near-black #0c0203 ground with a deep red #5a0d08 glow and the red accent #ff5a45»
- **S3** (§4 R52): «Its repository is private: the page neither links nor names it (R6).»
- **S4** (§4 R52): «**Title and description**: "reiBOT — reimon.dev"»
- **S5** (§4 R52): «**Back link**: "← Volver al portfolio" / "← Back to the portfolio", to `../#reibot`»
- **S6** (§4 R52): «**Page header**: the panel's label (R31) with "UNLP" in the chapter colour (R4); the title `h1` "reiBOT" (a name, not translated), with the "i" in the accent, with no logo»
- **S7** (§4 R52): «the panel's sample chat in the site's Android phone, as WhatsApp (R46, R45), with its header and input bar, beside the title from 960px wide and under the buttons below»
- **S8** (§4 R52): «**reiBOT figures**, four, laid out as R48's»
- **S9** (§4 R52): «**Five sections**, each with a number and name line and a heading»
- **S10** (§4 R52): «**reiBOT problem**»
- **S11** (§4 R52): «**reiBOT commands**: four numbered steps, each with its lead in bold and its commands in monospace»
- **S12** (§4 R52): «the panel's avatar of the bot in a round frame, with no phone or window»
- **S13** (§4 R52): «**reiBOT moderation**»
- **S14** (§4 R52): «**reiBOT API**»
- **S15** (§4 R52): «**reiBOT stack**»
- **S16** (§4 R52): «**reiBOT contact**»
- **S17** (§4 R52): «**reiBOT links**: five anchors, all in the same tab»
- **S18** (§4 R52): «**reiBOT print**»
- **S19** (§4 R52): «**reiBOT panel**: under its lead, feature list and chips, the panel's one link, "Ver el proyecto en detalle →" / "See the project in detail →", to `reibot/` in the same tab»
- **S20** (§1 R5): «The links of the bdd-pipeline, Germinator, Tareas Hogar, Turnero del CED and reiBOT panels to their detail pages (R48, R49, R50, R51, R52) lead inside the site and do not count among them.»
- **S21** (§1 R18): «the one of reiBOT `/reibot/` (R52)»
- **S22** (§4 R24): «reiBOT's feature list and chips (hidden visually, still read by assistive technology, R46)»
- **S23** (§4 R46): «The phone is 262px wide on desktops and 196px on tablets.»
- **S24** (§4 R46): «the phone runs past the bottom edge with its input bar out of view, its conversation scrolled to the newest message, as WhatsApp keeps it»
- **S25** (§4 R48): «"2.550" / "2,550" with "escenarios Gherkin verificados en 5 proyectos"»
- **S26** (§4 R48): «"Este sitio" / "This site", 420»

## Decisions

- D1 (2026-12-18, user): «Sí, leelo con gh»: the facts come from the bot's code in its private repository, read with `gh`; nothing of it is copied into the site, and its `.env`, contact lists and preferences are not read.
- D2 (2026-12-18, user): «Sin cifras de uso»: the figures are facts of the bot (22 frequent answers, a 6-character code per group, one group per class section, 4 blacklist commands), never members, groups or messages counted.
- D3 (2026-12-18, user): «Privado, no linkear»: the repository is private; the page neither links nor names it (R6 already forbids github.com/reimonlp/reibot).
- D4 (2026-12-18, user): L2: on short phones the panel's phone runs past the bottom edge, its input bar out of view, as on the other phone sizes.
- D5 (2026-12-18, orchestrator): the page leaves out the bot's minor commands (weather, media, raffle, grades) and names no group, number or person.
- D6 (2026-12-18, orchestrator): the panel's detail button is filled with the panel's red #ff5a45, as the other panels' buttons take their panel's accent. To fit it, the tablet phone goes from 210px to 196px and, on short phones, the feature list hides visually and stays for assistive technology, like the chips (R24, R25).

## Artifacts
