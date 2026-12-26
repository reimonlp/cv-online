# turnero-photo-flow

The Turnero photo shows what it is there for: the kiosk's screen with its six queues. Until now the photo hid them behind the card from 960px on the panel, and at every size on the project page. The kiosk now stands straight, beside the card on wide screens and above it on the others. No text changes.

The implementation is the approved design gate sample, commit `bfd479b` on branch `feat/turnero-photo-flow`, not on master: read it with `git show bfd479b`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). It touches only `src/core/panels.mjs`, `src/core/rules.mjs`, `src/ui/styles.css`, `src/ui/project.css` and the two files of the new photo, `assets/site/turnero-kiosk.webp` and `assets/site/turnero-kiosk-1000.webp`.

The task it belongs to: S5 and T6 of `odd/tasks/review-fixes.md`.

## Specs

- **S1** (§3, D6, D7, D14): «Turnero del CED (a photo of the kiosk seen from the front, with the six queues of its screen in sight, its copy on a card at the bottom left, its four technologies and the button that leads to its detail page, R51)»
- **S2** (R7, D11): «The Turnero del CED panel prints its photo of the kiosk above its copy, whole and 120mm wide, with no fade and no plum ground, covering no text, so its six queues print (R51); with it the portfolio prints 21 pages.»
- **S3** (R51 Turnero photo, D2): «**Turnero photo**: one picture of the kiosk, the same on the panel and on the page, 1560 by 1350 pixels with a 1000px copy (`turnero-kiosk.webp`, R15): the kiosk seen from the front, its shot with the tilt and the perspective corrected, so the box of the queues is a rectangle, and filled where the shot does not reach. The laptop that stood beside the kiosk is out of the frame, as its screen showed an internal address. It is the only photo of the kiosk on the site, a still image, not a button and not enlarged (R17).»
- **S4** (R51 Turnero photo, D6, D7, D9, D12): «At each width the panel and the page show the same part of it across: below 960px, 1219 of its 1560 pixels (x 326 to 1545), from the kiosk's title to the logo; from 960 to 1279px, its first 1240, up to the end of the kiosk's title and without the logo, so the queues stay large; from 1280px, its whole width. Screens under 720px wide download the 1000px copy, up to three pixels per point.»
- **S5** (R51 Turnero queues in sight, D3, D4): «**Turnero queues in sight**: the photo is there to show the kiosk's screen with its six queues. In the pixels of the 1560 by 1350 picture, the icons and names of the queues take x 500 to 1200 and y 608 to 1112, and the kiosk's title above them, "FOTOCOPIADORA DEL CED", takes x 372 to 1212 and y 424 to 494. At every R14 size, in both languages, on the panel and on the page as it opens, before any scroll, the icon and the name of each of the six queues are in sight, whole and inside the screen, with nothing over them, neither the card nor the language toggle nor the page's top bar; so is the kiosk's title. The right end of a queue's frame holds no text and may be cut.»
- **S6** (R51 Turnero queues in sight, D1, D5, D11): «The queues are in sight too on upright phones from 320x568 to 430x932, also with the browser's bars showing (a 390x844 phone leaves the page 390x664); on upright tablets (such as 768x1024, 800x900, 820x1180, 900x1000 and 959x1280) and at 768x768; and in desktop windows from 960px wide and 480px tall (such as 960x480, 960x540 and 2560x1440). Where there is no room for both, the title leaves by the top before a queue is covered. There is room for both, and both are in sight, at 390x664, 430x932, 820x1180, 960x900, 1100x800, 1279x720, 1536x730 and 2560x1440, and on the panel also in short windows, where the language toggle covers neither the title nor a queue (such as 960x540, 1024x600 and 1279x620). Two screens are left out: one under 960px wide that is wider than tall, as a phone on its side, where the card takes most of it and the queues may stay behind it; and one under 480px tall, shorter than the panel.»
- **S7** (R51 Page header, D1, D2, D8, D10): «**Page header**: the hero, as the panel's. The photo of the kiosk (**Turnero photo**) heads it, described "El tótem de la fotocopiadora con las seis colas para elegir" / "The copy centre kiosk with its six queues to choose from". Below 960px the photo spans the screen edge to edge, with its queues above the card; from 960px it stands at the right, beside the card, over the panel's dark plum ground, which spans the screen edge to edge. Photo and ground fade into the page at their foot. Over that foot, at the bottom left at every width, floats the card,»
- **S8** (R51 Page header, D17): «The page's share cards in both languages (`assets/og/turnero.jpg` and `assets/og/en/turnero.jpg`, R16) show this header with this photo.»
- **S9** (R51 Turnero shared names, D9): «The photo shows the same part on both at each width (**Turnero photo**), so its shape does not change and the transition only moves it and scales it.»
- **S10** (R51 Turnero panel, D1, D6, D7, D11): «**Turnero panel**: the photo of the kiosk (**Turnero photo**) and the copy on a card. From 960px the card is at the bottom left and the kiosk stands at the right, on the foot of the panel; the photo does not cover the whole panel: it fades at its left and at its top into a dark plum ground, a radial gradient of #3b1438, #1c0b20 and #0b0710, with no wash over the photo. Below 960px the card is under the photo, which fills the room the card leaves above it, edge to edge, and fades at its foot into the panel's ground (#120a16), with no empty band between the two. The photo holds its place and its shape before its file has loaded, so it does not move or change size when it arrives.»
- **S11** (R51 Turnero panel, D2, D10): «The photo is decorative on the panel and not enlarged (R17); the monitor, desk and settings captures left the panel (R58).»
- **S12** (R58 table, D14): «| Turnero del CED | a photo of the kiosk, for its six queues (R51) | the copy on a card at the bottom left, the photo at the right | the photo on top, the copy under it |»
- **S13** (R58 paragraph under the table of heights, D14): «the Turnero photo is held to keeping its six queues in sight (R51), not to a share of its panel.»

## Decisions

- D1 (2026-12-26, usuario): L2, the approved sample is the design, with what its message listed: the photo straightened digitally and filled where the shot does not reach; on desktop the photo no longer covers the whole panel; from 960 to 1279px the kiosk ends after its title, without the logo; on phones and tablets the photo takes the place of the empty band; the project page changes too; a phone on its side keeps the queues out of sight, as on the live site.
- D2 (2026-12-26, orchestrator): the photo. One file, `turnero-kiosk.webp`, 1560 by 1350 pixels, with a 1000px copy, on the panel and on the page: the same shot as before, with its tilt and perspective corrected so the box of the queues is a rectangle. The former `turnero-ced.webp` and its 720px copy leave the repo. The laptop is out of the frame, so R51's clause on its blurred screen goes. Its description does not change, and says now what is seen. It stays a still image, decorative on the panel (R17).
- D3 (2026-12-26, orchestrator): the rule. At every R14 size, in both languages, on the panel and on the page, the six queues are in sight: the icon and the name of each one, whole, inside the screen, with nothing over them, neither the card nor the language toggle nor the page's top bar. So is the kiosk's title above them, "FOTOCOPIADORA DEL CED". The right end of a queue's frame holds no text and may be cut.
- D4 (2026-12-26, orchestrator): where they are in the photo, in its 1560 by 1350 pixels, for every check to compute from: icons and names of the queues, x 500 to 1200 and y 608 to 1112; the kiosk's title, x 372 to 1212 and y 424 to 494.
- D5 (2026-12-26, orchestrator): sizes that are not in R14. The queues are in sight too on upright phones from 320x568 to 430x932 with the browser's bars showing, on upright tablets and in desktop windows from 960px wide and 480px tall; where there is no room for both, the title leaves by the top before a queue is covered. Two screens are left out: one under 960px wide that is wider than tall, as a phone on its side, where the card takes most of it and the queues may stay behind it, as on the live site; and one under 480px tall, shorter than the panel. The 480px are measured with the values of D11, from 960 to 2560px wide, on the panel and on the page, in both languages; at 1920x440 the last queue is already cut.
- D6 (2026-12-26, orchestrator): the panel from 960px. The kiosk stands at the right, on the foot of the panel; the card keeps its place at the bottom left, with its size and its text. The photo is not full-bleed: it fades at its left and at its top into a dark plum ground, a radial gradient #3b1438, #1c0b20, #0b0710, with no wash over it. From 960 to 1279px the photo shows its first 1240 pixels, up to the end of the kiosk's title, so the queues stay large; from 1280px, its whole width.
- D7 (2026-12-26, orchestrator): the panel below 960px. The photo fills the room the card leaves above it, edge to edge, and fades at its foot into the panel's ground (#120a16); there is no empty band between the two. It shows 1219 of its 1560 pixels, from the kiosk's title to the logo. The card does not move.
- D8 (2026-12-26, orchestrator): the page. The hero keeps its card where it is, with its size, its order and its overlap on the photo's foot. Below 960px the photo spans the screen edge to edge, with its queues above the card; from 960px it stands at the right, beside the card, over the same plum ground, which spans the screen edge to edge. Photo and ground fade into the page at their foot.
- D9 (2026-12-26, orchestrator): R59. At each width the panel and the page show the same part of the photo, so its shape does not change and the transition only moves it and scales it. The four shared names stay as they are.
- D10 (2026-12-26, orchestrator): no text of the site changes: neither the panel, nor the page, nor any description.
- D11 (2026-12-26, analyst): defects of the sample, measured in Chromium in both languages; **ui** corrects them, and what the user saw stays as approved. A trial with injected styles fixed all four, with the queues in sight at 42 sizes; the values are the trial's.
  - (a) Print: the photo's negative margins, made for phones, lay it over the label "UNLP · CED · 2023", and four of the six queues print. The printed photo stands above the copy, covers no text and shows its six queues: whole, 120mm wide, with no mask, no margin and its place in the flow. The portfolio still prints 21 pages.
  - (b) The page from 800 to 959px wide (800x900, 900x1000, 959x1280) and at 768x768: the last queues go under the card. D5's order holds there with a third term in the photo's `top`: `min(0px, 50cqh - 30px - 63.2cqw, 100cqh - 132px - 91.3cqw)`.
  - (c) The panel from 960 to 1279px wide and up to 620px tall (960x540, 1024x600, 1279x620): the language toggle covers the end of the kiosk's title. The cap by height becomes `1.34 * (100cqh - 78px)` instead of `119cqh`: 3px of difference at 1279x720, none at the other approved sizes.
  - (d) From 1280px the photo of the panel has no proportions until it loads, because its image has no size in the markup. `aspect-ratio: 1560 / 1350` gives it, with the parts of D6 and D7 over it.
- D12 (2026-12-26, analyst): weight (R15). Phones take the 1000px copy at any density, as they took the small copy of the former photo: 31 KB instead of 71 KB, with no visible difference on a 390x844 screen at three pixels per point, since the shot was enlarged from 720 pixels. The first size of its `sizes` becomes `(max-width: 719px) 333px`. **core**, in `IMAGES`.
- D13 (2026-12-26, analyst): what the sample already meets, so it is checked and not redone: `npm run fit` 176 of 176; the queues and the title in sight at the R14 sizes and at 390x664, 430x932, 820x1180, 960x900, 1100x800, 1279x720, 1536x730 and 2560x1440, on the panel and on the page, in both languages; the frames of the transition, both ways, on desktop and on a phone; 3085 of the 3090 acceptance scenarios, all but the five examples of Turnero page 10. The browser QA of the whole site on the sample: 50 flows run, and only Flow 38 fails (D16).
- D14 (2026-12-26, orchestrator): spec clauses to change: §3 (the Turnero of the list of panels, "a full-bleed photo of the kiosk with the copy on a card at the bottom left"); R7 (the printed photo of D11 (a), which no clause names); R51 "Page header" and "Turnero panel"; R58's table of layouts (Turnero's row) and the paragraph under its table of heights ("the Turnero photo covers its whole panel from 960px"). R17, R31, R34, R59 and R20 do not change.
- D15 (2026-12-26, analyst): readers of the photo, for the **gherkin-writer**.
  - Features: `panels-variety.feature` 6 (the two rows of Turnero del CED) and 9 (its last step and its comment); `turnero-page.feature` 10 (its first step and its comment) and the comment of 29. New scenarios for what none states: the queues and the title in sight, on the panel and on the page, by size; the photo of the same shape on both sides; the photo above the copy in print, in `delivery.feature`.
  - QA procedure: Flow 7 or Flow 46 measures the queues at the R14 sizes and at those of D5; Flow 9 (print); Flow 38 steps 2, 3 and 11; Flow 46 steps 3, 4 and 5; Flow 47 step 3f.
- D16 (2026-12-26, analyst): readers of the photo for the other roles. **acceptance**: `acceptance/steps/index.ts` ("the Turnero del CED photo covers its whole panel" reads the box, not the photo: it passes on the sample, where the photo no longer covers the panel, so it goes and the new step reads the image) and the layouts of `protagonist`; `acceptance/steps/project.ts` (the photo of the page's hero, whose fade was on its box and is now on the image). A stylesheet reading cannot see pixels: the steps compute the place of the queues from the declared size and position and from D4, and the browser QA measures it. **ui**: `e2e/online-cv.mjs`, Flow 11's list of files names `turnero-ced.webp`, Flow 38 reads the fade of `.tn-photo`, and Flow 46 asks that the photo cover its panel. On the sample Flow 38 stops at that reading ("the kiosk photo once, in the hero, fading at its foot"), so its later steps have not run there; Flow 46 passes because it reads the box and not the image, and Flow 11 because the former file is still in the repo.
- D17 (2026-12-26, orchestrator): the share cards of the page, `assets/og/turnero.jpg` and `assets/og/en/turnero.jpg`, are taken again with `npm run og` (R16), by **ui**, and no other card.
- D18 (2026-12-26, orchestrator): the `.work` rules are left with one reader, the Turnero panel, and its own rules now undo most of them (the photo's height, width and washes at each width). The **cleaner** leaves one rule for each thing, after a search confirms that nothing else reads them.
- D19 (2026-12-26, orchestrator): the sample stays on its branch until the scenarios are approved; the specification roles read it there and commit no `src/` change on master.

## Open questions

None.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits (add `acceptance/oracle.ts` when a list it mirrors from `src/core/` changes):

## acceptance
Allowed edits:

## ui
Allowed edits:
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts):

## cleaner
Files to clean (the ones this feature changes):

## architect
Boundaries to check, and the invariants worth a property test:

## hardener
Core files and features to mutate:

## qa
New or changed flows, and what only QA covers:

## Log

- L1 (2026-12-26): the user, verbatim: «si», to «¿Armo una muestra de ese arreglo para que la apruebes?». The fix is the first open finding of the review the user asked for (`odd/tasks/review-fixes.md`, L2): the kiosk photo of the Turnero panel hides its six queues from 960px.
- L2 (2026-12-26): the sample was shown, before and after, with its changes listed (D1); asked «¿Aprobás la muestra?», the user answered, verbatim: «si, aprobado, seguí con el pipeline».
