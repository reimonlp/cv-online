# curso-page

The Curso Inicial page redesigned from its content. Package: `docs/pipeline/paquetes/curso-page.md` (log and decisions, with the user's words). Branch of the sample: `feat/curso-page-flow`.

## Specs

- **S1** "el diseño se adaptara al contenido y no al reves"
- **S2** "seguí con curso inicial"

## Tasks

- [x] **T1** (S1, S2) the sample, by `docs/pipeline/design-gate.md`: both languages, captures at desktop and phone; stop for the approval.
- [x] **T2** (S1) the BDD pipeline, from spec-writer to qa.

## Log

- **L1** (2026-12-31) The request, verbatim in the package (L1, L2).
- **L2** (2026-12-31) The sample built in `1d7dc8c`. Checked: the timetable against the app's source (80 groups, no difference), 320 to 1920px in both languages without horizontal scroll, contrast of 4.5:1 or more in the texts (3:1 in the large ones), targets of 44px or more, the field and the button by keyboard, a group that does not exist, an empty field, the change of language, reduced motion, scripts off, the way in from the panel, `check:arch` and `check:dist`. 11 of 459 unit tests are red: they describe the old page or list the pages without sections. Not checked: the browser QA, a real phone, a screen reader, Safari and Firefox. It waits for the approval and for Q1.
- **L3** (2026-12-31) The sample and the names of the subjects approved (package, L3): on to T2.
- **L4** (2026-12-31) Analyst (`1dea5a9`), rules (`95b6699`) and the 78 scenarios of the page (`1bf1f39`) done, with QA Flow 40 rewritten. The user corrected the number of groups: 16 (package, D41). They wait for the approval before core.
- **L5** (2026-12-31) The scenarios approved (package, L5): on to core.
- **L6** (2026-12-31) Core (`221cd0e`), acceptance (`32847b8`) and ui (`df14b68`, `dc2102d`) done on `wt/pipeline`, every gate green. The ui left the design as approved (the first screen at 1366x768 is the sample, pixel by pixel) and mended the defects of D24 to D37.
- **L7** (2026-12-31) Cleaner (`b50ad69`), architect (`716afcf`) and hardener (`b143a1c`) done, every gate green: no mutant shows a defect of the page. Only Curso Inicial loads the timetable. QA is next.
- **L8** (2026-12-31) QA (`3b57322`) green, synced to the local `master` (`319bf9c`); not pushed. QA mended one defect: the Spanish share card cut the line under the field, which stands 6px higher in windows of 960px or more by 640px or less. One whole run of the browser QA, green, with neither of the known intermittent failures.
- **L9** (2026-12-31) Open: Saira's zero looks like its O ("MAT0") and the font has no slashed one; the list of subjects says "Matemática 0". Not checked: Safari, Firefox, a real phone, a real screen reader. For another feature: the drawing of the four parts adds about 2.8 KB compressed to every project page.
- **L10** (2026-12-31) Pushed on the user's go (`ece623b`); the sample's branch and worktree deleted.
- **L11** (2026-12-31) Not live: run 53053549296 failed in the browser QA, part 7 of 8, and nothing was published. No flow failed; the console had "InvalidStateError: Transition was aborted because of invalid state. Viewport size changed", the browser's own notice when the window is resized during a transition between pages.
- **L12** (2026-12-31) On the user's go, the QA takes that notice as the browser's own (`BROWSER_DROPPED`), as it did its two siblings, and it is pushed.
- **L13** (2026-12-31) Live: run 53056954752 (`3731b2a`) green whole and published; the page checked at its address.
