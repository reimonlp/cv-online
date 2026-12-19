# Package: project-pages-flow

The project pages stop sharing one template and continue the look of their panel, and the panel's shared elements travel between the portfolio and its page with cross-document view transitions, both ways. This feature is the sample: the reiBOT (R52) and Pyzza! (R55) pages get a structure of their own and the transition; the other eight pages keep the template of R48 for now, and each one is a later feature of its own (D3).

The implementation is already on the integration branch (`224dc45` feat(flow), `843b66f` feat(pages)), built from the approved design gate sample (screenshots in `tmp/project-pages-flow/`, tracking `odd/tasks/project-pages-flow.md`); this package brings `docs/spec.md` (R48's "one template" changes and the build now prerenders, §7), `features/`, the acceptance steps, the unit tests and QA in line with it. Today 6 of 272 unit tests fail on it (the reiBOT page's avatar, the Pyzza! page's receipt, the template in either language, the build's versioning of the module tag twice and the freshness of a just-built site), and `scripts/fresh-dist.mjs` (used by `shot`, `fit` and `compare`) expects the module tag the build now replaces.

What changed (see `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/ui/flow.mjs`, `src/ui/build.mjs`):
- reiBOT page (`main.bot-page`): the panel's red rings run behind the whole page; the hero has the panel's eye as a round badge over the label and the title, then the pitch and the two buttons; the four figures read as the bot's reply bubbles; each section shows its name without its number (`.tag`) and its heading; the commands show each command as a sent WhatsApp bubble before its step; the moderation cards read as WhatsApp's lock notices; the API items sit on a lit line; then the stack and the contact. The sample chat's phone is an `aside` beside the whole story and sticky from 960px, and under the hero below 960px. The avatar no longer stands beside the commands.
- Pyzza! page (`main.pizza-page`): the hero is centred, with the label, the panel's wordmark (slice, "Py" and "zza") as the `h1`, the pitch, the buttons and the costing window straightened and wide under them; the problem sits beside the figures laid out as a menu (label, dotted leader, value); the steps run in a row with the ingredients table under them; the rule cards stand on both sides of the Margarita receipt; the recalculation runs as a chain with arrows; the screens, slightly tilted; the stack; the contact. Section names without numbers.
- Transition: `@view-transition { navigation: auto }` for every same-site navigation; shared elements travel in .6 s, the rest crossfades in .35 s; with reduced motion nothing animates. Shared names: reiBOT rings, eye, phone, title and label; Pyzza! window, title and label. On the portfolio only the panel being left or returned to carries the names.
- Build: index and every project page are prerendered in Spanish with jsdom, and the module tag becomes an inline loader that imports the module once the arriving transition is over (or at once without one); the portfolio's loader marks the panel of the page it comes back from. Reason: Chromium drops a cross-document transition whose new page is still fetching modules at its first paint.

## Specs

- **S1** (§4 R48 Content as data; D10): «The layout is a template shared by the project pages, except the pages that have a layout of their own, which are the reiBOT page (R52) and the Pyzza! page (R55): their content is still data of `src/core`, in both languages, and only their layout is theirs. A page without a layout of its own uses the template»
- **S2** (§4 R48 Language; D16, D17): «It arrives in that language from its first frame (R60).»
- **S3** (§4 R52 intro; D2): «its layout is its own and not the template's: it is built around its piece, the bot's chat, with no forced row of figures and no numbered sections, and it continues the look of its panel.»
- **S4** (§4 R52 Page header; D12): «the panel's eye as a round badge over the label and the title, decorative, with an empty text alternative, because the `h1` already names the bot»
- **S5** (§4 R52 Page header; D1, D12): «which is the page's one capture: an `aside` beside the whole story and fixed in view while it scrolls from 960px wide, and under the hero below. The chat stays in Spanish in both languages, as the panel's (R1). The panel's red rings run behind the whole page.»
- **S6** (§4 R52 Five sections; D11): «each with a name line, without its number, and a heading: "El problema" / "The problem"»
- **S7** (§4 R52 Five sections; D11): «The jump "Ver los comandos ↓" leads to the second section.»
- **S8** (§4 R52 commands; D12): «The page has no avatar beside the commands: the phone with the sample chat is its one capture.»
- **S9** (§4 R52 print; D14): «it prints as R48's page: dark ink on a light background, the toggle and the buttons hidden and every section whole; the rings, the glows and the dark grounds of the bubbles and notices do not print;»
- **S10** (§4 R55 intro; D2): «its layout is its own and not the template's: it is built around its piece, the costing, with no forced row of figures and no numbered sections.»
- **S11** (§4 R55 Page header; D13): «the hero is centred: the label, the title `h1`, which is the panel's wordmark (the slice, "Py" in the accent and "zza")»
- **S12** (§4 R55 Page header; D13): «centred and wider than R48's captures, straightened (not rotated) and not enlarged, at every size.»
- **S13** (§4 R55 sections; D11): «each with a name line, without its number, and a heading: "El problema" / "The problem"»
- **S14** (§4 R55 sections; D11): «The jump "Ver cómo se calcula ↓" leads to the second section.»
- **S15** (§4 R55 print; D14): «it prints as R48's page: dark ink on a light background, the toggle and the buttons hidden and every section whole; the glows do not print;»
- **S16** (§4 R59 Shared elements; D1, D4): «on arrival the panel's shared elements travel and resize into a composition of the page's own, not a copy of the panel, and the same elements go back into their panel on the way back.»
- **S17** (§4 R59 Shared elements; D6): «They are reiBOT's rings, eye, phone, title and label, and Pyzza!'s costing window, title (the wordmark) and label, and no others; everything else of both pages crosses with a fade.»
- **S18** (§4 R59 Ways; D7): «the panel's button, the top bar's back link, the contact's "Volver al portfolio" / "Back to the portfolio" button and the browser's back and forward all animate»
- **S19** (§4 R59 Without animation; D8): «with reduced motion (R21), in a browser without cross-document view transitions, on a direct visit and when the page opens in a new tab, nothing animates: the page appears in place, whole and usable»
- **S20** (§4 R59 The other pages; D3, D9): «the other eight project pages and their panels have no shared elements; going to or from them is the plain crossfade of a same-site navigation»
- **S21** (§4 R60; D16, D17): «Every page the build prerenders arrives in the stored language from its first frame: the portfolio and the ten project pages, on a direct visit, a reload, a transition (R59) and the way back after switching the language on a project page»
- **S22** (§4 R60; D18): «With no stored language (a first visit, or a browser that refuses local storage, R2) and with scripts off, the pages arrive in Spanish, the default of R1; with scripts off they are readable but static, with no toggle and no case animation.»
- **S23** (§7 Delivery; D5, D16): «The build prerenders `index.html` and every project page, so each arrives with its content already in the page and, for the stored language, in that language from its first frame (R60); the module loads after the arriving transition is over, or at once when there is none (R59)»
- **S24** (§6 Project pages; D3, D11): «the reiBOT page (R52) and the Pyzza! page (R55) have a layout of their own, with unnumbered sections, and reach their panel and are reached from it with a view transition (R59).»

## Decisions

- D1 (2026-12-19, usuario): «Se reacomoda»: on arrival the panel's shared elements travel and resize into a composition of the page's own, not a copy of the panel.
- D2 (2026-12-19, usuario): «Estructura propia»: each page is built around its piece (reiBOT's chat, Pyzza!'s costing), with no forced row of figures and no numbered sections.
- D3 (2026-12-19, usuario): «Muestra con 2 páginas»: reiBOT and Pyzza! first, with the transition both ways; the other 8 pages keep R48's template until each gets its own feature, after approval.
- D4 (2026-12-19, usuario): «Sí, ida y vuelta»: coming back animates the elements into their panel, with the portfolio placed on that project.
- D5 (2026-12-19, usuario): «si, aprobado, seguí con el pipeline»: the design gate is approved, the visual direction of the sample and prerendering the pages in the build included.
- D6 (2026-12-19, analyst): the shared elements are the sample's and no others: reiBOT's rings, eye, phone, title and label; Pyzza!'s costing window, title (wordmark) and label; everything else of both pages crosses with a fade. Why: it is what the approved sample does (D5), and each is an element both the panel and the page show.
- D7 (2026-12-19, analyst): every way between the portfolio and these two pages animates: the panel's button, the top bar's back link, the contact's "Volver al portfolio" button and the browser's back and forward, except when the browser plays its own animation for a back swipe, which then replaces ours. Why: D4 asks for the way back, and a visitor returns with the browser's back as often as with the link; two animations at once would fight.
- D8 (2026-12-19, analyst): with reduced motion (R21), in a browser without cross-document view transitions, on a direct visit or when the page opens in a new tab, there is no animation: the page appears in place, whole and usable. Why: R21 says nothing moves on its own, and the transition is an enhancement, never a condition to read the page.
- D9 (2026-12-19, analyst): the other 8 project pages and their panels have no shared elements yet; going to or from them is the plain page crossfade every same-site navigation gets. Why: D3 leaves them for later features, and the sample already crossfades them without harm.
- D10 (2026-12-19, analyst): the content of both pages stays data of `src/core` in both languages, as R48 asks; only the layout is each page's own, and a page without a layout of its own uses R48's template. Why: D2 changes the structure, not where the content lives, and D3 needs the template alive for the other 8.
- D11 (2026-12-19, analyst): on the reiBOT and Pyzza! pages a section shows its name without its number ("Cómo se usa", not "02 · Cómo se usa"); the jumps of the buttons ("Ver los comandos ↓", "Ver cómo se calcula ↓") still lead to the second section. Why: D2 ("no numbered sections").
- D12 (2026-12-19, analyst): the reiBOT eye over the title is decorative (empty text alternative), and the avatar described "Avatar de reiBOT" beside the commands leaves the page; the phone with the sample chat (R46) is the page's one capture. Why: the eye is now an ornament next to the `h1` that already names the bot, as in the approved sample.
- D13 (2026-12-19, analyst): the Pyzza! page's `h1` is the panel's wordmark, slice included (R55 said "with no logo or slice"), and its costing window sits centred under the buttons, wider than R55's 440/600px, not rotated, not enlarged. Why: the approved sample (D5), so the title and the window are the same elements as the panel's and can travel (D1).
- D14 (2026-12-19, analyst): both pages still print under R48: dark ink on a light background, toggle and buttons hidden, every section whole; the rings, the glows and the bubbles' and notices' dark grounds do not print; the phone prints its chat without header and input bar (R7, R46), and the Pyzza! windows and receipt print as on screen. Why: D2 changes the screen layout, not R7's print rule.
- D15 (2026-12-19, analyst): the rest of R48 holds for both pages unchanged: no horizontal scroll at any R14 size, R10's touch targets and focus rings, R11's contrast, the top bar, the stored language and its toggle, the titles, descriptions, links and no author name. Why: D2 is about structure and look, none of these.
- D16 (2026-12-19, usuario): «Inglés desde el inicio» — a visitor whose stored language is English sees the page in English from its first frame, transition included: the page arrives in the stored language and the travelling text is already English; the pages may carry both languages and weigh a little more, and the language never flips in view.
- D17 (2026-12-19, analyst): D16 holds for every page the build prerenders, the portfolio and the 10 project pages, and for every arrival, not only a transition: a direct visit, a reload, the way back after switching the language on a project page (the stored choice is shared, R48). The `lang`, the tab title and the description are in the stored language from the first frame too. Why: the prerender covers every page, and the user's answer is that the language never flips in view, whatever the way in.
- D18 (2026-12-19, analyst): with no stored language (a first visit, or a browser that refuses local storage, R2) and with scripts off, the pages arrive in Spanish, the default of R48; with scripts off they are readable but static (no toggle, no case animation). Why: R48 makes Spanish the first-visit language, and without a script nothing can read a stored choice.

## Artifacts

- Gherkin: `features/reibot-page.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9), changed: 10 (the chat's phone as the one capture, an aside beside the whole story and sticky from 960px, under the hero below), 11 (the jump leads to the second section), 13 (section names without numbers), 16 (each step after its sent bubble), 17 (no avatar; it replaces the avatar beside the steps), 26 (the rings, the glow and the dark grounds of the bubbles and notices do not print), new 29 (the eye badge) and 30 (the rings behind the whole page); `features/pyzza-page.feature` (S1, S2, S10, S11, S12, S13, S14, S15), changed: 9 (centred hero, the wordmark as the h1), 10 (the costing window under the buttons, centred, not rotated, not enlarged), 11 (wider than the template's header captures), 12, 13 (figures as a menu), 14 (names without numbers), 19 (the ingredients window under the steps), 22 (the cards on both sides of the receipt), 29 (print: no glows, nothing tilted), 34 (the screens slightly tilted), 35, new 38 (steps and chain in a row) and 39 (figures beside the problem); retired: 20 (the 250–420px ingredients window, its rule left R55); `features/project-page.feature` (S1, S3, S10, S24), new 51 (which pages have a layout of their own and which use the template); `features/view-transition.feature` (S16, S17, S18, S19, S20, S23, S24), new, 12 scenarios; `features/first-frame.feature` (S2, S21, S22, S23), new, 7 scenarios. Retired indices are not reused.
- QA: `qa/online-cv.md` new Flow 47 (transitions between a panel and its page, with the simulated clock and screenshots) and Flow 48 (the language from the first frame, scripts off included); Flows 39 and 42 rewritten to the new layouts; Flow 16 step 3 (reduced motion on the way to and from both pages), Flow 18 step 4 (refused storage arrives in Spanish), Flow 46 step 8 (where the Pyzza! screens, table and receipt now sit).

### Traceability (@s ↔ test)

- S1: project-page «Project page 51»; reibot-page «reiBOT page 2»; pyzza-page «Pyzza! page 2»
- S2: first-frame «First frame 2»; reibot-page «reiBOT page 5»; pyzza-page «Pyzza! page 5»
- S3: project-page «Project page 51»; reibot-page «reiBOT page 13», «reiBOT page 16»
- S4: reibot-page «reiBOT page 29»
- S5: reibot-page «reiBOT page 10», «reiBOT page 30»
- S6: reibot-page «reiBOT page 13»
- S7: reibot-page «reiBOT page 11»
- S8: reibot-page «reiBOT page 17»
- S9: reibot-page «reiBOT page 26»
- S10: project-page «Project page 51»; pyzza-page «Pyzza! page 13», «Pyzza! page 14», «Pyzza! page 19», «Pyzza! page 22», «Pyzza! page 34», «Pyzza! page 38», «Pyzza! page 39»
- S11: pyzza-page «Pyzza! page 9»
- S12: pyzza-page «Pyzza! page 10», «Pyzza! page 11»
- S13: pyzza-page «Pyzza! page 14»
- S14: pyzza-page «Pyzza! page 12»
- S15: pyzza-page «Pyzza! page 29»
- S16: view-transition «View transition 1», «View transition 2», «View transition 4», «View transition 5», «View transition 7»
- S17: view-transition «View transition 2», «View transition 3», «View transition 4»
- S18: view-transition «View transition 2», «View transition 5», «View transition 6»
- S19: view-transition «View transition 8», «View transition 9», «View transition 10»
- S20: view-transition «View transition 11»
- S21: first-frame «First frame 2», «First frame 3»
- S22: first-frame «First frame 4», «First frame 5», «First frame 6», «First frame 7»
- S23: first-frame «First frame 1»; view-transition «View transition 9», «View transition 10», «View transition 12»
- S24: project-page «Project page 51»; view-transition «View transition 2», «View transition 5»

## core
**Allowed edits**: `src/core/pages.mjs`, `src/core/rules.mjs`, `tests/core/`, `src/ui/project.mjs`, `tests/ui/project.test.mjs`, `tests/ui/build.test.mjs`, `tests/ui/fresh-dist.test.mjs`, `tests/ui/render.test.mjs`, `scripts/fresh-dist.mjs`, `src/ui/build.mjs`, `src/main.mjs`, `acceptance/steps/index.ts` (only the `dist/ ships <file>` step)
- The orchestrator widened these edits after core's first gate: the approved sample (224dc45, 843b66f) broke four ui tests that keep the core gate red — the two build tests expect the module tag the build now swaps for the inline loader, the freshness test sees the build exit 1, and the Pyzza! receipt test looks for `section.gates` where the layout now has `part-gates`. Core brings them in line with the sample as it is (prerendered pages, inline loader); R60's stored language at first paint stays with ui.
**Rules**: S1, S3, S8, S10, S21, S22.
- The content of both pages stays data of `src/core` in both languages (D10); the reiBOT page's data drops the avatar capture of the commands section (D12), as `reibotLayout` no longer shows it, and `tests/core/pages.test.mjs` follows (the avatar and the Pyzza! receipt's place are two of today's failing tests).
- Whether a page has a layout of its own, and the stored-language rule the first frame reads (R60: English stored → English; nothing stored, storage refused or scripts off → Spanish), are core rules the ui consumes.

## acceptance
**Allowed edits**: `acceptance/`, `docs/pipeline/pendientes.txt`
**Rules**: every S.
- The world (`acceptance/steps/world.ts`) needs: opening the built (prerendered) pages and reading their first frame before the module runs; following a link or the browser's back and forward with a view transition (the `pageswap` / `pagereveal` events and a transition that finishes), with and without browser support; a direct visit, a reload and a new tab; scripts off; English stored by an earlier visit.
- New step forms (the `<project>` and `<page>` forms generalise the existing per-project literals: `<page>` is "portfolio" or "<project> project page"):
  - `#advisor-title of the <project> project page is the heading of its section <section>`
  - `English was stored by an earlier visit`; `scripts are off`; `the browser has no cross-document view transitions`
  - `I activate the <project> panel's detail link`; `I open the <project> project page in <language>`; `I open the <page> with no stored language`; `I open the <page> keeping what is stored`
  - `I arrive at the <page> by <arrival>` (a direct visit, a reload, a new tab, a panel's detail link, a page's back link)
  - `I go back to the portfolio by <way>` (the back link / the contact's way back button of the <project> project page, the browser's back button); `I go forward by the browser's forward button`
  - `dist/<file> holds the content of its page before any script runs`
  - `the first frame of the <page> is in <English|Spanish>, with its lang, tab title and description in <English|Spanish>`; `the language of the <page> never changes in view`; `the <page> is in Spanish`; `the <page> shows all its content`; `the <page> shows no language toggle`; `the bdd-pipeline case of the <page> stands still`
  - `the <page> takes part in cross-document view transitions between pages of the site`; `on the <page> the shared elements travel in <shared> seconds and the rest crosses in <rest> seconds`
  - `the <element> of the <project> panel and the <element> of the <project> project page carry the same transition name`; `the elements of the <project> project page that carry a transition name are, and are only, "<elements>"`; `no element of the portfolio carries a transition name` (also `… while the transition runs` and `once the transition is over …`); `no element of the <project> project page carries a transition name`; `no panel of the portfolio other than the <project> panel carries a transition name`; `the <project> panel carries the same transition names as the <project> project page while the transition runs`
  - `nothing animates in the transition to the <project> project page` / `… to the portfolio`; `no view transition runs`; `the <project> project page is in place, whole and usable`; `the <project> project page is open in the same tab`; `the <project> panel is in view and the address ends in <hash>`
  - `the module of the <project> project page has not loaded while the transition runs`, `… loads once the transition is over`, `… loads at once`, and the same for the portfolio
  - `the <project> project page is laid out in <layout>`; `every text of the <project> project page is the <language> text of its page data in src/core`
  - reiBOT: `the reiBOT project page shows the panel's sample chat in an Android phone, with its header and its input bar, in an aside`; `the phone of the reiBOT project page sits <place>`; `the name lines of the reiBOT project page's sections read, in order, "<sections>"`; `no name line of the reiBOT project page carries a number`; `step <position> of section 02 of the reiBOT project page comes after a sent WhatsApp bubble reading "<sent>"`; `no image of the reiBOT project page is described "<avatar>"`; `the phone with the sample chat is the only capture of the reiBOT project page`; `the header of the reiBOT project page shows the reiBOT panel's eye as a round badge over the label and the title`; `the eye of the reiBOT project page is decorative, with an empty text alternative`; `the reiBOT panel's red rings run behind the whole reiBOT project page`; `the red rings of the reiBOT project page are hidden from screen readers`; new print pieces (red rings, glow, the dark grounds of the figure bubbles, the sent bubbles and the moderation notices)
  - Pyzza!: `the hero of the Pyzza! project page is centred`; `the title of the Pyzza! project page is the Pyzza! panel's wordmark: the slice, "Py" and "zza"`; `the window of the Pyzza! project page's header sits under the buttons, centred`; `… is not rotated`; `the capture of the Pyzza! project page's header is shown no wider than its image`; `the window of the Pyzza! project page's header is wider than the header capture of the <template> project page at the same size`; `figure <position> of the Pyzza! project page is a menu line: its line, a dotted leader, then "<number>"`; `the figures of the Pyzza! project page sit <place> the body of section 01`; `the name lines of the Pyzza! project page's sections read, in order, "<sections>"`; `no name line of the Pyzza! project page carries a number`; `the window of section 02 of the Pyzza! project page sits under the steps`; `the cards of section 03 of the Pyzza! project page sit <cards>`; `the receipt of the Pyzza! project page sits <receipt>`; `section 03 of the Pyzza! project page shows the receipt with its cards`; `the steps of section 02 of the Pyzza! project page run in a row of <count>`; `the items of section 04 of the Pyzza! project page run in a row of <count>, with an arrow between each two`; `every screen of section 05 of the Pyzza! project page is slightly tilted`; `no window of the Pyzza! project page is printed tilted`; new print pieces (red glow, Python blue glow)
- Retired step forms with nothing left to call them: the reiBOT avatar beside the steps, the Pyzza! header window beside the title and its 440/600px widths, the 250–420px ingredients window, the "number and name lines" of both pages, the Pyzza! screens' columns.

## ui
**Allowed edits**: `src/ui/`, `src/main.mjs`, `src/project.mjs`, `index.html`, `reibot/`, `pyzza/`, `bdd-pipeline/`, `germinator/`, `tareas-hogar/`, `turnero/`, `curso-inicial/`, `cinema/`, `centro-estudiantes/`, `menu/`, `scripts/fresh-dist.mjs`, `tests/ui/`, `tests/hardening/`, `e2e/online-cv.mjs`, `docs/pipeline/pendientes.txt`
**Rules**: every S; `npm run fit` at every R14 size in both languages.
QA flows to run before the gate (every flow of `qa/online-cv.md` that touches what this feature changes: new or edited flows, tab order, print, `dist/` contents, counts): 1, 2, 5, 9, 11, 12, 15, 16, 18, 35, 39, 42, 46, 47 and 48.
- The layouts and the transition are on master (`224dc45`, `843b66f`); what is missing is R60 (D16, D17): every prerendered page must arrive in the stored language from its first frame (today it is prerendered in Spanish and re-rendered by the module), with `lang`, title and description included, on every arrival, the way back through the back/forward cache included, and with scripts off it arrives in Spanish without a toggle (D18). The build's versioning of the module tag the loader replaces and `scripts/fresh-dist.mjs` (used by `shot`, `fit` and `compare`) follow the inline loader.

## cleaner
Files to clean (the ones this feature changes): `src/ui/project.mjs`, `src/ui/project.css`, `src/ui/styles.css`, `src/ui/flow.mjs`, `src/ui/build.mjs`, `src/ui/render.mjs`, `src/core/pages.mjs`, `scripts/fresh-dist.mjs`, `acceptance/steps/world.ts`, `acceptance/steps/project.ts`, `acceptance/steps/index.ts`.

## architect
Boundaries to check, and the invariants worth a property test: the language a page arrives in is a pure rule of `src/core` (stored value, storage refused, nothing stored → one language), used both by the first-frame code and by the module, so they never disagree (D16: the language never flips in view); every page in `PAGES` is either in the layouts of its own or rendered by the template, and its panel's shared names exist on both sides only for those with a layout of their own (R59: only reiBOT and Pyzza!); `PANEL_OF` maps every page to an existing panel id.

## hardener
Core files and features to mutate: `src/core/pages.mjs`, `src/core/rules.mjs`; `features/reibot-page.feature`, `features/pyzza-page.feature`, `features/project-page.feature`, `features/view-transition.feature`, `features/first-frame.feature`.

## qa
New or changed flows, and what only QA covers: Flow 47 (new: the motion itself, shared elements travelling and resizing into the page's composition and back, 0.6 s against 0.35 s, the portfolio placed on the panel, every way back, the browser's own back swipe animation replacing ours, the plain crossfade of the other eight pages; with the simulated clock and screenshots at the start, middle and end); Flow 48 (new: the first frame of every arrival in the stored language, scripts off); Flows 39 and 42 (rewritten: the looks the Gherkin cannot see — the rings behind the page as it scrolls, the figures as reply bubbles, the moderation cards as lock notices, the API on a lit line, the Pyzza! menu leaders, the slight tilt); Flows 16, 18 and 46 (steps updated).

## Log

- L1 (2026-12-19): the user's original request, verbatim: «no me gusta q todas las paginas de los proyectos tengan forzada la misma estructura y no continuen con la estetica q traian del panel. mi idea es usar efectos css para hacer unas transiciones entre las paginas utilizando los elementos en comun»
- L2 (2026-12-19): answers to the design gate questions (first view, body, scope, way back), verbatim: «Se reacomoda», «Estructura propia», «Muestra con 2 páginas», «Sí, ida y vuelta».
- L3 (2026-12-19): after the sample was shown, verbatim: «si, aprobado, seguí con el pipeline»
- L4 (2026-12-19, analyst): known consequence of the prerender, open as a question: the pages are prerendered in Spanish, so a visitor whose stored language is English sees Spanish during the transition (and on the portfolio's first paint) until the module renders again in English.
- L5 (2026-12-19): answer to L4, verbatim: «Inglés desde el inicio (Recomendado)» (D16).
- L6 (2026-12-19): the user approved the scenarios and the QA procedure, verbatim: «si»
- L7 (2026-12-19): core blocked twice on files outside its edits (main.mjs's window reference, the `dist/ ships <file>` step); the user chose, verbatim: «Ampliar a core (Recomendado)».
