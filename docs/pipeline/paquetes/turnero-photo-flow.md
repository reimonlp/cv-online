# turnero-photo-flow

The Turnero photo shows what it is there for: the kiosk's screen with its six queues. Until now the photo hid them behind the card from 960px on the panel, and at every size on the project page. The kiosk now stands straight, beside the card on wide screens and above it on the others. No text changes.

The implementation is the approved design gate sample, commit `bfd479b` on branch `feat/turnero-photo-flow`, not on master: read it with `git show bfd479b`. It is merged into the roles' branch after the scenarios are approved and before core (`docs/pipeline/design-gate.md` step 6). It touches only `src/core/panels.mjs`, `src/core/rules.mjs`, `src/ui/styles.css`, `src/ui/project.css` and the two files of the new photo, `assets/site/turnero-kiosk.webp` and `assets/site/turnero-kiosk-1000.webp`.

The task it belongs to: S5 and T6 of `odd/tasks/review-fixes.md`.

## Specs

- **S1** (§3, D6, D7, D14): «Turnero del CED (a photo of the kiosk seen from the front, with the six queues of its screen in sight, its copy on a card at the bottom left, its four technologies and the button that leads to its detail page, R51)»
- **S2** (R7, D11): «The Turnero del CED panel prints its photo of the kiosk above its copy, whole and 120mm wide, with no fade and no plum ground, covering no text, so its six queues print (R51); with it the portfolio prints 21 pages in Spanish and 19 in English.»
- **S3** (R51 Turnero photo, D2): «**Turnero photo**: one picture of the kiosk, the same on the panel and on the page, 1560 by 1350 pixels with a 1000px copy (`turnero-kiosk.webp`, R15): the kiosk seen from the front, its shot with the tilt and the perspective corrected, so the box of the queues is a rectangle, and filled where the shot does not reach. The laptop that stood beside the kiosk is out of the frame, as its screen showed an internal address; only a dark strip of its base is left at the top edge. It is the only photo of the kiosk on the site, a still image, not a button and not enlarged (R17).»
- **S4** (R51 Turnero photo, D6, D7, D9, D12): «At each width the panel and the page show the same part of it across: below 960px, 1219 of its 1560 pixels (x 326 to 1545), from the kiosk's title to the logo; from 960 to 1279px, its first 1240, up to the end of the kiosk's title and without the logo, so the queues stay large; from 1280px, its whole width. Screens under 720px wide download the 1000px copy, up to three pixels per point.»
- **S5** (R51 Turnero queues in sight, D3, D4): «**Turnero queues in sight**: the photo is there to show the kiosk's screen with its six queues. In the pixels of the 1560 by 1350 picture, the icons and names of the queues take x 500 to 1200 and y 608 to 1112, and the kiosk's title above them, "FOTOCOPIADORA DEL CED", takes x 372 to 1212 and y 424 to 494. At every R14 size, in both languages, on the panel and on the page as it opens, before any scroll, the icon and the name of each of the six queues are in sight, whole and inside the screen, with nothing over them, neither the card nor the language toggle nor the page's top bar; so is the kiosk's title. The right end of a queue's frame holds no text and may be cut.»
- **S6** (R51 Turnero queues in sight, D1, D5, D11): «The queues are in sight too on upright phones from 320x568 to 430x932, also with the browser's bars showing (a 390x844 phone leaves the page 390x664); on upright tablets (such as 768x1024, 800x900, 820x1180, 900x1000 and 959x1280) and at 768x768; and in desktop windows from 960px wide and 480px tall (such as 960x480, 960x540 and 2560x1440). Where there is no room for both, the title leaves by the top before a queue is covered. There is room for both, and both are in sight, at 390x664, 430x932, 820x1180, 960x900, 1100x800, 1279x720, 1536x730 and 2560x1440, and on the panel also in short windows, where the language toggle covers neither the title nor a queue (such as 960x540, 1024x600 and 1279x620). Three screens are left out: one under 960px wide that is wider than tall, as a phone on its side, where the card takes most of it and the queues may stay behind it; one under 480px tall, shorter than the panel; and, on the panel, a narrow upright one whose card leaves the photo too little room, which happens under 528px tall at 360px wide and under 568px at 430, where the first queues may leave by the top.»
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
- D20 (2026-12-26, usuario): «Aceptar el límite», to the finding of **qa** on the panel in short upright screens. The six queues are whole from 560px tall at 320px wide, 528 at 360, 536 at 375, 544 at 390, 560 at 412 and 568 at 430 (552 in English); at 320x512 the first two are out of sight. The page has no such limit. The other option was a smaller card there, from the ui role on.
- D21 (2026-12-26, orchestrator): what **qa** measured and the spec now says: the portfolio prints 21 pages in Spanish and 19 in English, as many as before; a dark strip of the laptop's base, with no screen, is left at the top edge of the photo.

## Open questions

None.

## Artifacts

- Gherkin: `features/turnero-page.feature` (S1, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13), changed: 10 (the hero's photo by width: edge to edge below 960px, at the right beside the card from 960px, fading at its foot); 29 keeps its steps, only its comment changed; new: 35 (the same part of the photo on the panel and on the page, by width, and its shape before it loads), 36 (that part holds the queues and the title), 37 (the one file, its size and its copy), 38 (the former file is gone), 39 (the file each screen downloads), 40 (the queues clear of the card, where the stylesheet alone decides it), 41 (the panel from 960px: place, fades, ground, no wash), 42 (the panel below 960px: edge to edge, no empty band, its fade), 43 (the page's plum ground from 960px), 44 (the page's share card in each language: which file and its size, not what it shows). `features/panels-variety.feature` (S12, S13), changed: 6 (Turnero's row at 1440x900), 9 (without its Turnero step). `features/delivery.feature` (S2), new: 13 (the printed photo). No scenario is retired or renumbered.
- QA: `qa/online-cv.md`, Flow 9 steps 2 and 4b, Flow 11 step 1, Flow 12 steps 2b and 2c, Flow 38 steps 2, 3 and 11, Flow 46 steps 3, 4, 5, 11 and 12 (11 and 12 are new), Flow 47 step 3f.
- Pending: `delivery`, `panels-variety`, `turnero-page`.

### Traceability (@s ↔ test)

- S1: panels-variety «Panels variety 5», «Panels variety 6»; turnero-page «Turnero page 29» (5 unchanged)
- S2: delivery «Delivery 13»; QA Flow 9 steps 2 and 4b (the 21 pages)
- S3: turnero-page «Turnero page 10», «Turnero page 29», «Turnero page 37», «Turnero page 38»
- S4: turnero-page «Turnero page 35», «Turnero page 36», «Turnero page 39»; QA Flow 46 step 12
- S5: turnero-page «Turnero page 36», «Turnero page 40»; QA Flow 46 step 11
- S6: turnero-page «Turnero page 40»; QA Flow 46 step 11
- S7: turnero-page «Turnero page 10», «Turnero page 40», «Turnero page 43»; QA Flow 38 step 3
- S8: turnero-page «Turnero page 44»; QA Flow 12 step 2c (that the cards show the header with this photo)
- S9: turnero-page «Turnero page 35»; view-transition «View transition 2», «View transition 3» (both unchanged); QA Flow 47 step 3f
- S10: turnero-page «Turnero page 35», «Turnero page 40», «Turnero page 41», «Turnero page 42»; QA Flow 46 steps 3, 4 and 12
- S11: turnero-page «Turnero page 29»
- S12: panels-variety «Panels variety 6»; turnero-page «Turnero page 41», «Turnero page 42»
- S13: panels-variety «Panels variety 9»; turnero-page «Turnero page 41»; QA Flow 46 step 5

## core
**Allowed edits**: `src/core/rules.mjs`, `src/core/panels.mjs`, `tests/core/`
**Rules**: S3, S4 (data).
- Done in the sample: `photos` of the Turnero in `panels.mjs` names `turnero-kiosk.webp`, and `IMAGES` in `rules.mjs` has its entry, 1560 by 1350 with the 1000px copy, in place of the former one. The page reads the photo and its description from there (`src/core/page-turnero.mjs`), which does not change; no text does (D10).
- Missing, D12: the first size of that entry's `sizes` becomes `(max-width: 719px) 333px`, so three pixels per point ask for 999px and take the 1000px copy; the other two sizes stay. Its comment says why phones promise less than they draw.
- Tests: the entry's size, copy and `sizes`; the Turnero has one photo, and no entry of `IMAGES` names the former file.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- No layout and no pixels here: the steps compute from what is declared, resolved for the screen of the scenario. The photo is the image, `#turnero .work-photo img` on the panel and `.tn-photo img` on the page, never its box alone: the box still spans the panel from 960px (D16). The stylesheet uses container units (`cqw`, `cqh`) inside `min()`, `max()` and `calc()`, and the custom property `--card`: the length reader has to resolve them against the box that declares `container-type`.
- In `acceptance/oracle.ts`, from D4 and S4 and not from the stylesheet: the picture (1560 by 1350), the areas of the queues and of the title, and the three parts by width. A step also compares the numbers of its Examples with them, so a mutated cell fails.
- The Turnero project page and the portfolio are both read in 35, 36, 37, 39 and 40, after `I build the portfolio`; `openBuilt` in `steps/built.ts` opens a built page.
- New forms:
  - `the hero of the Turnero project page shows the panel's kiosk photo described as "<photo>"`
  - `the kiosk photo of the Turnero project page's hero stands <place>` (`edge to edge of the screen`; `at the right, beside the card`)
  - `the kiosk photo of the Turnero project page's hero fades into the page at its foot` (the mask of the image)
  - `the Turnero del CED panel and the Turnero project page show the same part of the kiosk photo across, from x <from> to x <to> of the picture` (from the `aspect-ratio`, `object-fit` and `object-position` in force at that width; within a pixel, as 95.7 % gives 326.3)
  - `the kiosk photo of the Turnero del CED panel has the shape of that part before its file has loaded` (a declared proportion, not the file's own)
  - `the part of the kiosk photo that the Turnero del CED panel and the Turnero project page show holds the <piece>, at x <left> to <right> and y <top> to <bottom> of the picture` (`icons and names of the six queues`; `kiosk's title`)
  - `the Turnero del CED panel and the Turnero project page show the kiosk photo <file>, and no other photo of the kiosk`
  - `<file> is <width> by <height> pixels, with a copy <copy> pixels wide` (read from the files, and offered by the `srcset`)
  - `dist/ does not ship <file>`
  - `the screen is <size> with <density> pixels per point`
  - `the Turnero del CED panel and the Turnero project page download the kiosk photo <width> pixels wide` (what a browser picks: the narrowest file of the `srcset` that covers the size promised by `sizes` times the density)
  - `the six queues of the kiosk photo of the <place> stand <where> its card` (`Turnero del CED panel`, `Turnero project page`; `at the right of` compares pixel x 500 of the picture with the card's right edge; `above` compares pixel y 1112 with the card's top, which on the page is its negative margin over the foot of the photo's box)
  - `the Turnero del CED photo stands at the right of its panel, on its foot, and does not cover the whole panel`
  - `the Turnero del CED photo fades at its left and at its top`
  - `the ground behind the Turnero del CED photo is a radial gradient of <inner>, <middle> and <outer>`
  - `nothing washes the Turnero del CED photo` (no layer over the image paints anything)
  - `the Turnero del CED photo stands above the card of its panel, edge to edge of the screen`
  - `the Turnero del CED photo fills the room its card leaves above it, with no empty band between the two` (it is in the flow, takes the room that is left and reaches the card)
  - `the Turnero del CED photo fades at its foot into the panel's ground <ground>`
  - `the ground behind the kiosk photo of the Turnero project page's hero is a radial gradient of <inner>, <middle> and <outer>`
  - `that ground spans the screen edge to edge and fades into the page at its foot`
  - `the Turnero project page in <language> names <file> as its share card`, `the share card <file> is a picture of <width> by <height> pixels` (`cardOf` in `src/ui/share.mjs` gives the page its card; read the built page and the file)
  - `the Turnero del CED photo is printed above the copy of its panel, <width> wide`
  - `the printed Turnero del CED photo is the whole picture, with no fade and no ground behind it`
  - `the printed Turnero del CED photo covers no text` (in the flow, with no negative margin). A printed page is 703px wide, so the rules for screens under 960px are in force on it: the print rules have to win.
- Changed: the layouts of `protagonist` in `steps/index.ts` gain `the copy on a card at the bottom left, the photo at the right`; the step of Turnero page 10 that reads that nothing reaches past the screen's width reads the photo at the right too.
- Retired forms, nothing calls them: `the Turnero del CED photo covers its whole panel`; the layout `the photo full-bleed, the copy on a card at the bottom left`; `the hero of the Turnero project page shows the panel's kiosk photo described as "…", edge to edge of the screen, fading into the page at its foot`.
- `equivalence.ts`: in Turnero page 39, under 720px wide, a density below the one written still takes the 1000px copy ("up to three"), so that mutant can only pass more.
- `pendientes.txt`: `panels-variety` leaves it here once green. `turnero-page` stays until ui, red on the sample at 35 (1280x720 and 1920x1080, D11 d), 38 (the former files are still there) and 40 (the page at 768x768, 800x900, 900x1000 and 959x1280, D11 b); `delivery` stays too, red at 13 (D11 a). Any other red is of the step, or a finding for ui.

## ui
**Allowed edits**: `src/ui/styles.css`, `src/ui/project.css`, `src/ui/render.mjs`, `tests/ui/`, `e2e/online-cv.mjs`, `assets/site/turnero-ced.webp`, `assets/site/turnero-ced-720.webp`, `assets/og/turnero.jpg`, `assets/og/en/turnero.jpg`, `docs/pipeline/pendientes.txt`
**Rules**: S1 to S13.
- Done in the sample: the photo's part, place and fades on the panel and on the page, the plum ground, the band gone on phones. D13 lists what was measured and holds: check it, do not redo it. What the user saw stays as approved (D1).
- Missing, the four defects of D11, with the values its trial used:
  - (a) Print (S2, Delivery 13): the printed photo above the copy, whole, 120mm wide, with no mask, no margin, no ground and its place in the flow; it covers no text and the portfolio still prints 21 pages.
  - (b) The page from 800 to 959px wide and at 768x768 (S6, Turnero page 40): the photo's `top` becomes `min(0px, 50cqh - 30px - 63.2cqw, 100cqh - 132px - 91.3cqw)`.
  - (c) The panel from 960 to 1279px wide and up to 620px tall (S6, Flow 46 step 11): its cap by height becomes `1.34 * (100cqh - 78px)` instead of `119cqh`, so the language button leaves the title in sight.
  - (d) The panel from 1280px (S10, Turnero page 35): `aspect-ratio: 1560 / 1350` for the image, with the parts of the other two stretches over it.
- Missing, D2: delete `turnero-ced.webp` and `turnero-ced-720.webp` from `assets/site/`, after a search confirms no reader (`e2e/online-cv.mjs` Flow 11 has the last one).
- Missing, D17: the two share cards of the page, and no other: `npm run build`, `npm run og -- turnero`, `npm run build`. Look at both.
- The comments that call the photo a full-bleed backdrop (`work` in `render.mjs`, the Turnero headings of `styles.css`) say what it is now.
- `e2e/online-cv.mjs`: Flow 9 (21 pages, the printed photo over no text), Flow 11 (the new files in the list and the former ones answering 404), Flow 38 (the fade is on the image and not on `.tn-photo`; the photo edge to edge only below 960px, at the right of the card from 960px; its later steps have not run on the sample), Flow 46 (`covers` goes for Turnero; its side, the band below 960px, and steps 11 and 12), Flow 47 step 3f (the photo keeps its proportion through the frames). Step 11 measures the image and what is over it with the coordinates of D4, never the box of the photo.
- `scripts/vt.mjs` freezes the frames of the transition; `npm run fit` stays at 176 of 176.
- `pendientes.txt` is empty when this role ends.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): `npm run qa -- 7 8 9 11 12 13 38 46 47`

## cleaner
Files to clean (the ones this feature changes): `src/core/rules.mjs`, `src/core/panels.mjs`, `src/ui/styles.css`, `src/ui/project.css`, `src/ui/render.mjs`, `acceptance/steps/index.ts`, `acceptance/steps/project.ts`, `acceptance/steps/pieces.ts`, `acceptance/oracle.ts`, `acceptance/equivalence.ts`, `tests/core/`, `tests/ui/`, `e2e/online-cv.mjs`.
- D18: the `.work` rules have one reader left, the Turnero panel, whose own rules undo most of them (the photo's height, width and washes at each width, and the print block). Leave one rule for each thing, after a search confirms that nothing else reads them, `--work-wash` included. Nothing changes on the screen: `npm run compare` against the commit before.
- What the panel and the page share of the photo (its part at each width, its fade below 960px) stays declared once, for both.

## architect
Boundaries to check, and the invariants worth a property test:
- The one worth most: at every width from 320 to 2560px, the part of the photo that shows, on the panel and on the page, holds the whole areas of the queues (x 500 to 1200) and of the title (x 372 to 1212), and is the same on both.
- From 960px the left edge of the queues (x 500) is at the right of the card at every width, on the panel and on the page; on the page below 960px, at every upright size from 320x568 and at 768x768, the foot of the queues (y 1112) is above the card.
- Under 720px wide, any density up to three takes the 1000px copy.
- The file name lives only in `src/core` (`photos` of the panel and `IMAGES`): the page takes it from its panel, and `src/ui` does not name it.

## hardener
Core files and features to mutate: `src/core/rules.mjs`, `src/core/panels.mjs`; `features/turnero-page.feature`, `features/panels-variety.feature`, `features/delivery.feature`.

## qa
New or changed flows, and what only QA covers: `npm run qa -- 7 8 9 11 12 13 38 46 47`
- Flow 46 step 11: the six queues and the kiosk's title in sight, size by size, in both languages, on the panel and on the page as it opens, with nothing over them (S5, S6). Only a browser knows how tall the card's text is and where the language button falls. It is the rule this feature exists for: look at the pictures too, at 360x640, 390x664, 768x768, 959x1280, 960x480, 1024x600 and 1440x900 at least.
- Flow 46 step 12: the photo does not move or change size when it arrives, and the file each screen downloads.
- Flow 9: the printed photo with its six queues, over no text, and the 21 pages.
- Flow 12 step 2c: the two share cards, looked at.
- Flow 47 step 3f: frozen frames, both ways; the photo only moves and scales.
- Flow 8: the texts of the card and the language button over the new photo and its ground.

## Log

- L1 (2026-12-26): the user, verbatim: «si», to «¿Armo una muestra de ese arreglo para que la apruebes?». The fix is the first open finding of the review the user asked for (`odd/tasks/review-fixes.md`, L2): the kiosk photo of the Turnero panel hides its six queues from 960px.
- L2 (2026-12-26): the sample was shown, before and after, with its changes listed (D1); asked «¿Aprobás la muestra?», the user answered, verbatim: «si, aprobado, seguí con el pipeline».
