# turnero-app

The Turnero del CED project page (R51) is redesigned from its content: it does what the system does. The visitor takes a ticket at the kiosk of the photo, calls it from a desk and sees it on the room's monitor. It leaves the photo as a cover, the list of four facts, the five sections with their calls, the steps, the television and the chips.

The sample of the design gate is commit `0cb8600`, with the two captures of D5 deleted in `ca6389c`, of branch `feat/turnero-page-flow` (worktree `../cv-worktrees/turnero-page`), approved on 2026-12-31 and not on master: read it there. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). Its texts are in `src/core/page-turnero.mjs`, the rules of the queue in `src/core/queue.mjs`, its behaviour in `src/ui/room.mjs`.

The task it belongs to: `odd/tasks/turnero-app.md`.

## Hierarchy

The real kiosk, whose six queues work, and the ticket it prints; the monitor and the desk side by side, where the visitor calls the next one; the way of that number to the paper, through the container; the settings; the contact.

- Employers: the photo of the real kiosk, which answers when it is touched.
- Hiring managers: one ticket seen from the three sides of the counter, kiosk, desk and monitor.
- Developers: the way of the number to a printer whose driver only ran on an old Ubuntu.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Turnero was fourth in the order agreed.
- L2 (2026-12-31): «si, hacé push, borrá la rama y seguí con turnero»
- L3 (2026-12-31): the sample was shown on desktop and phone, told what was not run and that 13 unit tests of the old page are red on the branch; asked whether to approve the design and go on with the pipeline, whether to delete the two captures no longer shown, and whether to mend the QA and push, the user answered, verbatim: «si, aprobado, borrá las capturas, arreglá el QA y hacé push».

## Decisions

- D1 (2026-12-31, usuario): L1, L2, the page's design follows its content.
- D2 (2026-12-31, orchestrator): the rules of the queue are those of the system, read in its source: a ticket is its queue's letter and the last number plus one, in two digits; a desk calls whoever arrived first among the queues it takes; repeating brings back the desk's last call; the average is that of the last five called. The repository is private: neither linked nor named.
- D3 (2026-12-31, orchestrator): the room on arrival is the sample data of the panel's captures (F12, L37, P13, F13, R03, L38 waiting; F11 called at desk 2). It is a sample, not a usage figure.
- D4 (2026-12-31, orchestrator): the typeface is Overpass, variable, one self-hosted file (SIL Open Font License), on this page only. It comes from road signs, drawn to be read from afar.

- D5 (2026-12-31, usuario): L3, the approved sample is the design, its texts in both languages included; the captures of the monitor and of the desk (`turnero-monitor`, `turnero-puesto`, with their copies) are deleted with their entries in `IMAGES` (`ca6389c`). The unit tests that use their names as an example of any image (`rules.test`, `viewer.test`, `viewer-gestures.test`) take another image that exists.
- D6 (2026-12-31, orchestrator): the rule. R51 is rewritten in place and keeps its number, its address, its title and description, its back link and its contact. R48's rules for every project page hold (content as data, language, name, top bar, contact, no horizontal scroll, focus and 44px targets), except its section names, its figures and the buttons of the hero: the page has no `sections`, `figures` or `actions` of its own.
- D7 (2026-12-31, orchestrator): the look. Dark (R20), each part as the machine that stood there: the photo of the kiosk; the monitor in wine, gold and white tiles; the desk's light screen under its wine bar; the printer's paper. The accent goes from orchid to the kiosk's gold on this page; the panel does not change.
- D8 (2026-12-31, orchestrator): the order. The hero (label, title, pitch, what to do, the kiosk `#totem`, the ticket and where it stands); the room (`#sala`) with the monitor, the visitor's paper and desk 3; the printer (`#impresora`); the settings and what it is made of (`#configuracion`); the contact (`#contacto`). No section name lines.
- D9 (2026-12-31, orchestrator): the photo. Each button lies on the row of its queue and is 44px tall or more at every width; the six queues' names are in sight, whole, at every R14 size; the photo is the panel's file. In English each queue has a subtitle over the photo, which speaks Spanish. Beside the kiosk from 1100px, under the copy below.
- D10 (2026-12-31, orchestrator): every ticket taken is the visitor's new one, and the earlier ones stay in the queue. The desk is number 3 and starts with P and F. With nobody waiting in its queues the call button is off and the desk says to add another queue.
- D11 (2026-12-31, orchestrator): time runs from the visitor's arrival, by their clock, read by `src/ui/room.mjs`: the core has no clock. The room is kept when the language changes and lost on any other return to the page (R50, R53, R55, R64). Nothing is stored or sent.
- D12 (2026-12-31, orchestrator): a new ticket and a call are announced politely; nothing is announced on arrival.
- D13 (2026-12-31, orchestrator): with scripts off everything reads, with the room as found, and the buttons are disabled. The texts that only a visitor's ticket shows are the declared exception to the check that the HTML carries every text of its data; the analyst names them one by one.
- D14 (2026-12-31, orchestrator): the motion. The paper comes out line by line and the ticket's tile lights up on a call. None with reduced motion (R21).
- D15 (2026-12-31, orchestrator): R59. The photo, the card, the title and the label travel. **ui** and **qa** look at the frames, both ways: only the way in was looked at in the sample.
- D16 (2026-12-31, orchestrator): the share cards `assets/og/turnero.jpg` and `assets/og/en/turnero.jpg` are taken again with `npm run og` (R16), by **ui**, and no other card.
- D17 (2026-12-31, orchestrator): how the page prints does not matter to the user: no rule, scenario, QA step or fix on it, and R51's print clauses go. If a check of R7 turns red, the smallest fix.
- D18 (2026-12-31, orchestrator): the CV does not change, and neither does `docs/cloudflare.md`: the address is the same. The page keeps saying no usage figures, whether the system is still in use, nor any machine, address or count of PCs.
- D19 (2026-12-31, orchestrator): the sample turns 13 unit tests red, not all examined. **core** and **ui** go through them one by one and say in their commit what each was: a test of the old R51 (rewritten), a check over every page (this page gets checks of its own) or a defect of the sample (mended).

## Open questions

