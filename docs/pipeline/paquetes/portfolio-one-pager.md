# Package: portfolio-one-pager

Regularizes through the pipeline the one-pager portfolio built outside it: every commit on `master` after `8ff4c13` (the qa close of `online-cv`). The site already exists and is deployed; this package makes `docs/spec.md`, `features/`, the acceptance tests, the browser QA and the audit cover what it does today.

Context for the roles: the one-pager redesign was tracked in `odd/tasks/one-pager-redesign.md`; later panels (Turnero screenshots, Germinator, archnas and its fan controller, reiBOT, Cinema CEFI, Curso Inicial, the pizza venture, unified chapter labels and colours, the skills avatar and the animated bdd-pipeline case) have their design notes in `docs/superpowers/` and in commit messages (`git log 8ff4c13..master`). The current rules live in `docs/spec.md`.

## Log

- L1 (2026-12-08): original user request, verbatim: «quiero q implementemos mi bdd-pipeline en este proyecto» → after the orchestrator found 43+ commits made outside the pipeline, the user chose: «2, regularizar lo hecho. luego 1».

## Specs

## Decisions

- D1 (2026-12-08, analyst): the site as built at the head of this branch is the source of truth; where `docs/spec.md` and the code differ, the spec is rewritten to match the code unless a question below says otherwise. Why: L1, «regularizar lo hecho».
- D2 (2026-12-08, analyst): R5 drops «the Curso Inicial post on Instagram» (no longer linked) and adds the IGA site (igalaplata.com.ar) and the Aguas Grandes Instagram profile (instagram.com/aguasgrandes), linked from their logos in the education panel with a label naming the destination. Why: commit 9b1abe0, «Link IGA and the Aguas Grandes Instagram profile».
- D3 (2026-12-08, analyst): R17 adds Cinema CEFI to the screenshots that enlarge: the week's results on the projected screen and its three pages (films, vote, stats). Why: commit 8c41494 and §3 already say «three more pages to enlarge»; R17's list was not updated.
- D4 (2026-12-08, analyst): R17 gains the viewer details the code fixes: it always opens fitted (1x) with focus on its × button; it shows the screenshot's caption (or its description) and a usage hint in the page language; a tap beside the screenshot closes it only while it is not zoomed in. Why: deliberate behaviour in `src/ui/viewer.mjs`; a tap while zoomed belongs to panning.
- D5 (2026-12-08, analyst): R1 gets two exceptions: reiBOT's sample chat stays in Spanish in both languages, marked as Spanish, with an English label saying so; and code-like text (role ids, commands, technology names) is not translated. Why: commit d0f0234 and the comment in `panels.mjs` («The bot only spoke Spanish»); the chat reproduces the real bot.
- D6 (2026-12-08, analyst): the light theme lightens the hero, skills, education and contact panels; the project panels (Turnero to the pizza venture) keep their own dark palettes in both themes, so each chapter has one colour in both. R11 still applies to both themes. Why: the approved light mockup of the redesign (`tmp/light.html`, odd/tasks/one-pager-redesign.md) and the deliberate note in `styles.css` from commit 721d8c1.
- D7 (2026-12-08, analyst): with reduced motion nothing moves on its own: the fan, the NAS disk light, the golden diagonal and its plus, the gate pulse and the viewer's zoom transition stand still, and the bdd-pipeline case shows finished. The Germinator phones are left to a question. Why: `prefers-reduced-motion` block in `styles.css`; §3 already states it for the case.
- D8 (2026-12-08, analyst): §3/§4 state the rules of the bdd-pipeline case that the core enforces: rows run specify roles, my approval of the scenarios, build roles, then the final review and merge; a row starts only after every row above passed; a gate passes only work it has just checked; a stronger model takes over only after a row's second failed gate; the case ends all green. It plays only while at least about a third of the panel is on screen, starts over from the first step every time the panel comes back into view, and holds the finished case before starting again. Exact timings are not spec. Why: `src/core/pipeline.mjs`, `src/main.mjs`, commits e749f90, f48674c, 93b6183 and the approved design in `docs/superpowers/specs/2026-12-08-bdd-pipeline-animation-design.md` (timings «left to the builder»).
- D9 (2026-12-08, analyst): the panel addresses are the ids already published and the spec names them so they stay stable: `#turnero`, `#neurohogar` (Tareas Hogar), `#bdd-pipeline`, `#proyectos` (Germinator), `#ventiladores` (archnas and the fan controller), `#reibot`, `#cinema`, `#curso-inicial`, `#leadership`, `#fau`, `#friends`, `#pizzas`, `#conocimientos`, `#formacion`, `#contacto`; the hero has the bare address. An address whose hash names no panel (or names the hero) is left to the browser; the page does not move to a panel for it. Why: ids listed in S1 of odd/tasks/one-pager-redesign.md; renaming would break links already shared.
- D10 (2026-12-08, analyst): switching language or theme keeps the panel in view and keeps focus on the toggle just used; the language button is labelled in the language it switches to; the hero's «Ver proyectos» jumps to the first project panel (Turnero). Why: deliberate code and comments in `src/ui/render.mjs`.
- D11 (2026-12-08, analyst): when the browser refuses local storage (private mode) the choice lasts for the visit and the page still works. Why: comment in `src/main.mjs`; refines R2.
- D12 (2026-12-08, analyst): the Germinator panel's six phone captures show as two sets of three that alternate on their own, pause while hovered or focused, and only the set on screen takes clicks and focus. Why: the auto carousel predates the redesign (b078f6b) and was kept in f5c95cb; its behaviour under reduced motion and print is left to a question.
- D13 (2026-12-08, analyst): R7 names what print hides as it is today: the corner controls, the progress bar, the hero buttons and portrait, and decorative artwork (backgrounds, the Given/When/Then ghost, the fan, the golden diagonal, the contact watermark); the fan controller's board render prints. §5 adds the states «Screenshot viewer open» and «bdd-pipeline case playing / finished», and §6 adds the screenshot viewer screen. Why: `@media print` in `styles.css`; the viewer and the case already exist in R17 and §3.
- D14 (2026-12-08, user, via orchestrator): «Cae lo secundario» → answer to Q1 (content hidden by screen size). Secondary content may drop to fit one screen, and the spec lists what drops at each size; public links and app screenshots never drop. The Tareas Hogar repository link shows on phones and in print, and the 360x640 fit is checked again.
- D15 (2026-12-08, user, via orchestrator): «Las 6 quietas» → answer to Q2 (Germinator captures). With reduced motion and in print the six Germinator captures show still; that layout fits the 8 sizes.
- D16 (2026-12-08, user, via orchestrator): «Texto completo» → answer to Q3 (screen readers). Screen readers get the full text at every size; a screen size trims only what is seen.
- D17 (2026-12-08, user, via orchestrator): «Sumarlo al CV» → answer to Q4 (Aguas Grandes). «Aguas Grandes» is added to the masseur line in cv.html and cv.pdf is regenerated; R6 stays unchanged and `npm run check:cv` must pass.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
