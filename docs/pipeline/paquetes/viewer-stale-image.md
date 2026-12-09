# Package: viewer-stale-image

Fixes a bug in the screenshot viewer (R17): opening a screenshot shows the previously opened one for almost a second. The viewer reuses one image and swaps in the new screenshot's largest file; while that file downloads, the browser keeps painting the previous one (`open()` in `src/ui/viewer.mjs`).

## Log

- L1 (2026-12-09): original user request, verbatim: «hay un bug bastante molesto. cuando abris una imagen aparece la imagen previa por casi un segundo» → route chosen by the user, verbatim: «Por el pipeline (Recom.)».

## Specs

- S1 (D1, §5 R17): «The viewer never shows a screenshot other than the one just opened, not even for an instant: not when the same screenshot is reopened, not when another is opened right after closing, and not while the previous one's largest file is still downloading (a late file never replaces the current screenshot).»
- S2 (D2, §5 R17): «The viewer does not wait for the largest file: it opens at once, fitted (1x), with focus on its × button, its caption and usage hint, and it closes the same way (× button, Escape or a tap beside the screenshot) while the file loads.»
- S3 (D3, D6, §5 R17): «While the largest file downloads, the viewer shows the screenshot's thumbnail already on the page, at the size the largest file will have; when the largest file finishes loading it replaces the thumbnail in place, with no fade or animation, at the same size and position.»
- S4 (D4, §5 R17): «A screenshot whose largest file already loaded in this visit opens with it at once.»
- S5 (D7, §5 R17): «If the largest file fails to load, the viewer keeps the thumbnail, with no notice, and zoom and the rest work the same.»
- S6 (D8, §5 R17): «Zoom and pan work from the first instant, while the largest file loads, and are kept when it arrives.»
- S7 (D9, §5 R17): «If the thumbnail has not loaded yet when the viewer opens (thumbnails load lazily, R15), the viewer shows no image, only the caption, usage hint and buttons, until the first of the two files arrives; then the rules above apply.»
- S8 (D5, §5 R17): «The viewer's label and the image description are the screenshot's from the first instant and do not change when the file does.»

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

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
