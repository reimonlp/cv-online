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

### Traceability (@s ↔ test)

## core
Allowed edits:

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

- L1 (2026-12-19): the user's original request, verbatim: «no me gusta q todas las paginas de los proyectos tengan forzada la misma estructura y no continuen con la estetica q traian del panel. mi idea es usar efectos css para hacer unas transiciones entre las paginas utilizando los elementos en comun»
- L2 (2026-12-19): answers to the design gate questions (first view, body, scope, way back), verbatim: «Se reacomoda», «Estructura propia», «Muestra con 2 páginas», «Sí, ida y vuelta».
- L3 (2026-12-19): after the sample was shown, verbatim: «si, aprobado, seguí con el pipeline»
- L4 (2026-12-19, analyst): known consequence of the prerender, open as a question: the pages are prerendered in Spanish, so a visitor whose stored language is English sees Spanish during the transition (and on the portfolio's first paint) until the module renders again in English.
- L5 (2026-12-19): answer to L4, verbatim: «Inglés desde el inicio (Recomendado)» (D16).
