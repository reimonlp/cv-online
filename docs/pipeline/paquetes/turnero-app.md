# turnero-app

The Turnero del CED project page (R51) is redesigned from its content: it does what the system does. The visitor takes a ticket at the kiosk of the photo, calls it from a desk and sees it on the room's monitor. It leaves the photo as a cover, the list of four facts, the five sections with their calls, the steps, the television and the chips.

The sample of the design gate is commit `0cb8600` of branch `feat/turnero-page-flow` (worktree `../cv-worktrees/turnero-page`), not approved yet and not on master: read it there. Its texts are in `src/core/page-turnero.mjs`, the rules of the queue in `src/core/queue.mjs`, its behaviour in `src/ui/room.mjs`.

The task it belongs to: `odd/tasks/turnero-app.md`.

## Hierarchy

The real kiosk, whose six queues work, and the ticket it prints; the monitor and the desk side by side, where the visitor calls the next one; the way of that number to the paper, through the container; the settings; the contact.

- Employers: the photo of the real kiosk, which answers when it is touched.
- Hiring managers: one ticket seen from the three sides of the counter, kiosk, desk and monitor.
- Developers: the way of the number to a printer whose driver only ran on an old Ubuntu.

## Log

- L1 (2026-12-30): the user, on the pages to redesign from their content: «me encanto lo q hiciste con la pagina de mate tinta disparate, justamente lo q te venia pidiendo q el diseño se adaptara al contenido y no al reves». Turnero was fourth in the order agreed.
- L2 (2026-12-31): «si, hacé push, borrá la rama y seguí con turnero»

## Decisions

- D1 (2026-12-31, usuario): L1, L2, the page's design follows its content.
- D2 (2026-12-31, orchestrator): the rules of the queue are those of the system, read in its source: a ticket is its queue's letter and the last number plus one, in two digits; a desk calls whoever arrived first among the queues it takes; repeating brings back the desk's last call; the average is that of the last five called. The repository is private: neither linked nor named.
- D3 (2026-12-31, orchestrator): the room on arrival is the sample data of the panel's captures (F12, L37, P13, F13, R03, L38 waiting; F11 called at desk 2). It is a sample, not a usage figure.
- D4 (2026-12-31, orchestrator): the typeface is Overpass, variable, one self-hosted file (SIL Open Font License), on this page only. It comes from road signs, drawn to be read from afar.

## Open questions

- Q1: the captures of the monitor and of the desk are no longer shown, as the page draws both live. Delete `turnero-monitor` and `turnero-puesto` from `assets/site`? The sample keeps the files.
