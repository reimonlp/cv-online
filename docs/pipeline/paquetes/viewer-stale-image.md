# Package: viewer-stale-image

Fixes a bug in the screenshot viewer (R17): opening a screenshot shows the previously opened one for almost a second. The viewer reuses one image and swaps in the new screenshot's largest file; while that file downloads, the browser keeps painting the previous one (`open()` in `src/ui/viewer.mjs`).

## Log

- L1 (2026-12-09): original user request, verbatim: «hay un bug bastante molesto. cuando abris una imagen aparece la imagen previa por casi un segundo» → route chosen by the user, verbatim: «Por el pipeline (Recom.)».
- L2 (2026-12-09): the user approved the scenarios (Screenshot viewer 11-20) and QA Flow 20, verbatim: «si».

## Specs

- **S1** (§5 R17): «The viewer never shows a screenshot other than the one just opened, not even for an instant: not when the same screenshot is reopened, not when another is opened right after closing, and not while the previous one's largest file is still downloading (a late file never replaces the current screenshot).»
- **S2** (§5 R17): «The viewer does not wait for the largest file: it opens at once, fitted (1x), with focus on its × button, its caption and usage hint, and it closes the same way (× button, Escape or a tap beside the screenshot) while the file loads.»
- **S3** (§5 R17): «While the largest file downloads, the viewer shows the screenshot's thumbnail already on the page, at the size the largest file will have; when the largest file finishes loading it replaces the thumbnail in place, with no fade or animation, at the same size and position.»
- **S4** (§5 R17): «A screenshot whose largest file already loaded in this visit opens with it at once.»
- **S5** (§5 R17): «If the largest file fails to load, the viewer keeps the thumbnail, with no notice, and zoom and the rest work the same.»
- **S6** (§5 R17): «Zoom and pan work from the first instant, while the largest file loads, and are kept when it arrives.»
- **S7** (§5 R17): «If the thumbnail has not loaded yet when the viewer opens (thumbnails load lazily, R15), the viewer shows no image, only the caption, usage hint and buttons, until the first of the two files arrives; then the rules above apply.»
- **S8** (§5 R17): «The viewer's label and the image description are the screenshot's from the first instant and do not change when the file does.»

## Decisions

- D1 (2026-12-09, analyst): the viewer never shows a screenshot other than the one just opened, not even for an instant; this holds when the same screenshot is reopened, when another one is opened right after closing, and when the previous one's largest file is still downloading (a late file never replaces the current screenshot). R17 states it. Why: it is the bug of L1; R17 says the viewer opens «it», the screenshot pressed.
- D2 (2026-12-09, analyst): the rest of the opening does not wait for the largest file: the viewer opens at once, fitted (1x), with focus on its ×, its caption and usage hint, and it closes the same way (×, Escape, tap beside) while the file loads. Why: R17 already fixes these and nothing in L1 asks to change them; waiting would only move the delay elsewhere.
- D3 (2026-12-09, analyst): when the screenshot shown changes from one file to another of the same screenshot, it changes in place, with no fade or animation, at the same size and position, so nothing new moves and R21 needs no change. Why: R21 says nothing moves on its own with reduced motion; an instant swap keeps that true in every mode with no new rule.
- D4 (2026-12-09, analyst): a screenshot that has already loaded its largest file in this visit opens with it at once. Why: there is nothing to wait for; showing a lesser file first would be a step back.
- D5 (2026-12-09, analyst): screen readers are told nothing about the loading: the viewer's label and the image description are the screenshot's from the first instant, and they do not change when the file does. Why: R25 asks for the same text, and the description belongs to the screenshot, not to the file.
- D6 (2026-12-09, user): P1, what the viewer shows while the largest file downloads: «a) Miniatura (Recom.)» — the thumbnail already on the page, at the size the sharp one will have, replaced by the sharp one when it finishes loading.
- D7 (2026-12-09, user): P2, when the largest file fails to load: «a) Queda la miniatura (Recom.)» — the viewer keeps the thumbnail, with no notice; zoom and the rest work the same.
- D8 (2026-12-09, user): P3, zoom and pan while the largest file loads: «a) Sí, desde el inicio (Recom.)» — they work from the first instant and are kept when the sharp one arrives.
- D9 (2026-12-09, analyst): if the screenshot's thumbnail has not loaded yet when the viewer opens (it loads lazily, R15), the stage shows no image, only the caption, hint and buttons, until the first of the two files arrives; then D6 to D8 apply. Why: D1 forbids the previous screenshot and D6 has no thumbnail to show; waiting for whichever arrives first is the shortest wait without a new indicator (D6 chose no loading indicator).

## Artifacts

- Gherkin: `features/screenshot-viewer.feature` (S1, S2, S3, S4, S5, S6, S7, S8) — new scenarios Screenshot viewer 11–20; 1–10 are unchanged and their `@s5 @s16 @s18` tags are the S# of `docs/pipeline/paquetes/portfolio-one-pager.md`, not of this package.
- QA: `qa/online-cv.md` — new Flow 20, screenshot viewer on a slow network (throttled or delayed full-size files, a blocked one, thumbnails not loaded yet, screen recording frame by frame for the one-frame flash, accessibility tree, reduced motion). The visible flash in a real browser, «the same box», pan while loading and the reduced-motion swap are checked there; jsdom lays nothing out.
- The feature opens with a comment fixing the world's default: a file the page asks for arrives at once unless the scenario says it «has not arrived yet»; it then arrives or fails only when the scenario says so. Screenshot viewer 1–10 keep passing under that default.

### Traceability (@s ↔ test)

- S1: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 11, 12, 13, 16
- S2: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 14
- S3: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 11, 15
- S4: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 16
- S5: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 17
- S6: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 18
- S7: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 19
- S8: `acceptance/generated/screenshot-viewer.acceptance.test.ts` — Screenshot viewer 20

## core
**Allowed edits**: `src/core/rules.mjs`, `tests/core/rules.test.mjs`
**Rules**: S3 (only the data the viewer needs). `IMAGES` holds each screenshot's full width and its narrower copies, not its height; if the viewer needs the largest file's dimensions to show the thumbnail at that size before the file arrives, add them there, with a test that each listed screenshot has them. No other rule of R17 is core: zoom stays in `src/core/zoom.mjs`, untouched.
**Reuses**: `IMAGES` and its `width`; `FITTED`, `clampView`, `zoomAt` in `src/core/zoom.mjs` (S6: the view is kept as is when the file changes).
**Notes**: if ui gets the size from the page's thumbnail alone (same aspect ratio as the largest file), core changes nothing.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Features to connect**: `features/screenshot-viewer.feature` (existing, new scenarios 11–20), listed in `docs/pipeline/pendientes.txt`.
**New steps** (one handler per shape in `acceptance/steps/index.ts`, file loading in `acceptance/steps/world.ts`):
- Givens: `the <thumbnail|largest file> of "<description>" has not arrived yet`.
- Whens: `the <thumbnail|largest file> of "<description>" arrives`; `the largest file of "<description>" fails to load`.
- Thens: `the viewer shows the <thumbnail|largest file> of "<description>"`; `the viewer shows no image`; `the viewer's screenshot has the size of the largest file of "<description>"`; `the change of file had no fade, animation or move`; `the viewer has shown nothing but the <thumbnail|largest file> of "<description>" since it opened`; `the viewer shows no notice`; `the viewer's zoom and position are as they were before the largest file arrived`; `the viewer's label and its screenshot's description are "<description>"`.
- Reused: `I activate the screenshot`, `I press the "<key>" key`, `I activate the viewer's "×" button`, `I tap beside the screenshot`, `the viewer is open with the largest file of "<description>" at 1x`, `the viewer's zoom is …`, `focus is on the viewer's × button`, `the viewer shows the title/hint`, `the viewer's buttons are labelled …`, `the viewer is closed`.
**Notes**: jsdom loads no image, so the world plays the network: per file (the screenshot's thumbnail is the page `img`; its largest file is the widest of its `srcset`, as `widestFile` already reads), it holds a file the scenario says «has not arrived yet» and, on «arrives» / «fails to load», marks it loaded or failed and fires `load` / `error` on every `img` of the document that is waiting for that file; any other file is loaded as soon as it is asked for and stays loaded for the visit (S4). Keep it in domain terms in the steps, never DOM events in the Gherkin. «Shows» means what a visitor sees: the viewer image whose file has loaded (a set `src` still downloading shows nothing in the browser and must not count as the new file, nor as the old one gone); «has shown nothing but» records every file the viewer image displayed from `showModal` on, including attribute changes within one task (a MutationObserver with `attributeOldValue`, or a recording `src` setter), and fails on any file of another screenshot or a lesser one. «No fade, animation or move»: no transition or animation applies to the viewer image across the change (`transitions` in `pieces.ts`) and its transform and declared size are the same before and after. «Size of the largest file»: jsdom has no layout, so read what the page declares for the viewer image (attributes or inline style) against the largest file's dimensions; agree the mechanism with ui. «No notice»: the dialog's visible text is only title, hint and the three buttons, with no broken-image state. Pan cannot be measured without layout (`offsetWidth` is 0); S6 checks zoom and position as recorded, pan is QA Flow 20. Remove `screenshot-viewer` from `docs/pipeline/pendientes.txt` once its generated test passes.

## ui
**Allowed edits**: `src/ui/viewer.mjs`, `src/ui/styles.css`, `src/ui/render.mjs`, `tests/ui/`
**Visible behavior**: `qa/online-cv.md` (Flow 20 new; Flow 13 unchanged).
**Rules**: S1–S8. `open()` in `src/ui/viewer.mjs` reuses one `img` and sets its `src` to the largest file, so the browser keeps painting the previous one while it downloads: never show another screenshot (S1; a late `load` of a previous file must not touch the current one), show the page's already loaded thumbnail (its `currentSrc`) at the largest file's size and swap to the largest file in place when it loads, without a fade and keeping the view (S3, S6); a file already loaded in the visit shows at once (S4); on `error` keep the thumbnail, silently (S5); with neither loaded show no image until the first arrives, and a thumbnail arriving after the largest file does not replace it (S7); the dialog label and `alt` are set at opening and do not change (S8). Opening, focus, caption, hint and closing do not wait (S2). The swap must not trigger the zoom transition (`data-animate`) and stays instant with reduced motion (R21).
**Reuses**: `enableViewer`, `show`, `FITTED`; `responsive()`/`IMAGES` in `src/ui/render.mjs` give each thumbnail its `srcset` and the full width.
**Notes**: `render.mjs` only if the page `img` needs to expose the largest file's size (e.g. `width`/`height`). `e2e/online-cv.mjs` (Flow 20) belongs to the qa role.
