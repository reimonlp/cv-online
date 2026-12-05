## Exploration: scroll-driven SPA

### Current State

The site is a static, dependency-free ESM single-page CV. `index.html` is a shell with `#app`, a stylesheet link and one module script; the document itself is the only scroll container (no nested scroller, no `overflow` on `html`/`body`).

`src/main.mjs` reads `cv-language` and `cv-theme` from `localStorage` once at startup, builds `{ language, theme, printing: false }`, calls `renderPortfolio(document, state)` and writes toggles back through a delegated document click listener. `src/ui/render.mjs` rebuilds the whole DOM with `app.replaceChildren()` on every language or theme toggle, then refocuses the toggled control. `toggleLanguage` and `toggleTheme` therefore reset all scroll-driven state unless it is explicitly preserved.

`renderPortfolio` creates one non-scrolling hero `header.site-header` (name, role, subtitle, city, three controls, contact bar and a six-pill quick-nav) followed by one `main` holding nine `<section class="cv-section section-X" id="section-X" data-section="X" data-collapsed="false">` elements, each with an `h2.section-heading` and a `div[data-role="content"]`. Every section is always in the DOM and expanded; `data-collapsed="false"` is static. `startsCollapsed()` exists in `src/core/rules.mjs` but is unused. `LAYOUT = { fixedHeader: false, columns: 1, accordion: false, alwaysVisible: [...SECTION_ORDER] }` encodes the current "everything visible, no fixed header" policy.

CSS positioning today: `#app` is a centered `max-width: 56rem` column with padding; `main` is `display: flex; flex-direction: column; gap: 44px`; `.site-header` is `position: relative; overflow: hidden` and scrolls away normally; `.cv-section` has only `scroll-margin-top: 20px`; `.card`, `.shot-frame` and `.showcase-carousel` are `position: relative`. The showcase carousel is the only stacking context (`isolation: isolate`) and the only `absolute` layout: `.showcase-track`, `.showcase-slide`, `.showcase-backdrop`, `.showcase-figure` and `.showcase-pips` are absolutely positioned inside it, with internal `z-index: 1/2/3` layers. The carousel is CSS-animation driven: 30s infinite cycle, per-slide `--i` delay of 5s, opacity keyframes, paused on `:hover`/`:focus-within`, and a reduced-motion fallback that stacks all five slides statically. Its slide sequence is a pure function of elapsed time, not of scroll position.

`docs/spec.md` R4/R7/R14/R15, §5 states and §6 screens require every section expanded from first render, a non-blocking hero, one-column scroll and a time-driven carousel. QA Flows 1, 3, 6 and 8 and BDD scenario Navigation 1 assert the same (`[data-role="collapse"]` count zero, every `section[data-collapsed="false"]`). Acceptance steps read `src/ui/styles.css` as text and assert literal CSS tokens, so CSS restructuring will break string-based checks even when behavior is correct. Tests run through jsdom (`node:test`, Vitest acceptance project, `npm run qa`); jsdom has no layout, scroll or `IntersectionObserver`, so no current test can verify positioning.

`docs/pipeline/design-gate.md` requires audience framing, a composed fold, desktop and mobile screenshots and explicit user approval before implementation of any visual feature. The package log (`docs/pipeline/paquetes/online-cv.md`) ends at decision D9 ("singlepage with automatic carousels"); no approval for a scroll-driven layout is recorded. `openspec/config.yaml` also requires confirming design-gate approval in the proposal rule for visual features.

### Affected Areas

- `index.html` — root shell and viewport meta; may need the scroll container, root data hooks or an external fixed rail element.
- `src/main.mjs` — startup state hydration, hash/scroll restore, `history.scrollRestoration` policy, scroll observer registration and persistence of the active panel.
- `src/ui/render.mjs` — builds all panels; must add stable panel identities, active/inactive accessibility state and preserve the active panel across full re-renders triggered by language/theme/print toggles.
- `src/ui/styles.css` — primary change surface: scroll container, snap points, panel sizing, `position: fixed/sticky/relative`, `overflow`, stacking contexts, reduced-motion and print overrides.
- `src/core/rules.mjs` — should own the pure scroll/panel policy constants (panel granularity, reduced-motion and print behavior); must stay free of DOM and IO (`scripts/check-arch.mjs`).
- `src/core/content.mjs` — `SECTIONS`, `SECTION_ORDER` and `QUICK_NAV_IDS` define panel granularity; splitting tall sections into sub-panels would change these canonical lists.
- `src/core/i18n.mjs` — new progress/navigation strings (for example "Section 3 of 9", "Scroll to continue") need Spanish and English entries in both tables.
- `docs/spec.md` — R4, R7, R14, R15 and §5/§6 conflict with "one panel visible at a time" and must be revised through a spec delta.
- `features/navigation.feature`, `features/design.feature`, `features/delivery.feature`, `features/language.feature` and `acceptance/generated/*` — current scenarios assert every section visible/expanded; features and generated IR/tests must be regenerated with `bdd-pipeline generate`, and mutation manifests will change.
- `acceptance/steps/index.ts` and `acceptance/steps/world.ts` — add step definitions for active panel, scroll position and deep links; provide a stub for browser-only APIs in jsdom.
- `tests/ui/render.test.mjs` and `e2e/online-cv.mjs` — assert semantic state rather than pixels; Flow 1 and Flow 6 currently require nine expanded sections and will need deliberate rewrites.
- `qa/online-cv.md` — Flows 1, 3, 4, 6 and 8 describe current scannable and carousel behavior.
- `docs/pipeline/design-gate.md` and `docs/pipeline/paquetes/online-cv.md` — approval gate and decision log must record the new visual direction before implementation.
- `scripts/check-arch.mjs` — constrains placement: pure policy in `src/core`, observers and DOM work in `src/ui`; `src/ui/build.mjs` needs no change but enforces the no-runtime-dependency constraint.

### Approaches

1. **CSS scroll-snap with viewport-height panels (CSS-only)** — keep the document as scroll container, give each section `min-height: 100svh; scroll-snap-align: start; scroll-snap-stop: always;` and set `scroll-snap-type: y mandatory` on the root; hero becomes panel 0.
   - Pros: visual state is a pure function of scroll offset; no observer or runtime state; native keyboard, wheel and anchor scrolling; graceful degradation when CSS snap is unsupported; small code surface.
   - Cons: a section taller than the viewport cannot show "one panel at a time" without internal scrolling or sub-panels; no accessible active/inactive state for assistive tech without JS; snap behavior differs across browsers and must be neutralized for print and reduced motion; jsdom cannot verify it.
   - Effort: Medium.

2. **IntersectionObserver-driven active-panel state (JS-first)** — observe panels, derive an active index, set `data-active`, `aria-hidden` and `inert` on inactive panels, update a progress rail and `location.hash` with `history.replaceState`.
   - Pros: explicit, testable accessibility state; deep links and quick-jump navigation can be unified under one index; can move focus deterministically when the panel changes.
   - Cons: observer fires asynchronously after first paint, so a flash of the wrong panel is possible; jsdom has no `IntersectionObserver`; state must be derived from scroll position rather than accumulated increments to preserve idempotence; more code and more failure modes.
   - Effort: Medium–High.

3. **CSS-only `:has()` and scroll-driven animations (`animation-timeline: view()`/`scroll()`)** — express panel emphasis directly as a function of scroll progress with an `@supports` fallback.
   - Pros: strongest declarative idempotence; no JS state; visually precise.
   - Cons: uneven cross-browser support requires a real fallback; cannot remove inactive panels from the accessibility tree or tab order; hardest to test and debug; print and reduced-motion overrides still mandatory.
   - Effort: High.

4. **Hybrid: CSS snap for mechanics plus a thin UI module for accessibility state (recommended)** — CSS snap defines the visible panel; a small `src/ui` module derives the active index from scroll position, applies `inert`/`aria-hidden` and `aria-current`, restores the index from the hash on load and preserves it across re-renders.
   - Pros: deterministic visual mapping from CSS, correct accessibility semantics from JS, one index as single source of truth, works with JS disabled for visual navigation.
   - Cons: two layers must stay synchronized; re-render and hash/scroll-restore order must be specified carefully; still needs real-browser QA because jsdom cannot check layout.
   - Effort: Medium.

### Recommendation

Adopt approach 4. Keep the document as the scroll container so existing `#section-X` anchors, keyboard scrolling and browser scroll restoration keep working; make each of the nine sections a snap panel with the hero as panel 0; derive one integer panel index from scroll position and treat it as the only mutable state. Preserve `data-collapsed="false"` on every section so existing BDD semantics about "no collapsed content" remain true while the visual layer hides inactive panels. Do not start implementation before the design-gate approval step and before the user decides panel granularity, tall-section handling, reduced-motion behavior and carousel determinism.

### Idempotence Design

- Single source of truth: `activeIndex = clamp(round(scrollTop / panelHeight), 0, N-1)` derived from geometry, never incremented on wheel or button events. CSS snap guarantees the final resting offset corresponds to that index.
- Canonical deep link: keep `#section-X` as the panel identifier. On load, resolve the hash to an index and set scroll once after layout; use `history.replaceState` when the panel changes so reload returns to the same panel. Choose either manual scroll restoration or browser restoration, not both.
- Re-render hazard: `toggleLanguage`, `toggleTheme` and the print path call `renderPortfolio` and rebuild the DOM, which resets scroll and focus. The active index and focus target must be captured before re-render and reapplied after it; otherwise a toggle silently jumps to panel 0.
- Language and theme change string lengths, so panel heights must be viewport-relative (`100svh`/`dvh`) and not content-driven; tall content needs an explicit inner-scroll or sub-panel policy chosen up front.
- Persistence of language and theme already works through `localStorage`; add no second store for the panel index beyond the URL hash.
- Reduced motion: reset `scroll-behavior` to `auto` and disable animated smooth jumps; decide explicitly whether snap remains mandatory or whether users get a continuous all-content layout. Document the choice in the spec delta.
- Print: `@media print` must reset height, overflow and snap, restore `display: block`, unhide every panel and clear `inert`/`aria-hidden`; keep the existing A4 portrait light layout and hidden controls. The `state.printing` re-render path can render a flat DOM.
- Carousel determinism: the current five-slide rotation is a function of elapsed time, not scroll position. If "always shows the same for the same scroll position" includes the carousel, it must be tied to the active panel or scroll progress; that is a product decision, not an implementation detail.
- Reload: with fixed viewport-relative panels, image lazy loading and `aspect-ratio` boxes do not change outer geometry, so the same hash yields the same layout regardless of load timing.

### Structural / Positioning Analysis

- Scroll container: prefer the document over a nested `main` scroller. A nested scroller breaks the current anchor-based quick-nav contract and complicates focus and scroll restoration; if a nested scroller is chosen, every quick-nav link must be rewritten to `scrollTo` on that element.
- `#app`: currently a centered `max-width: 56rem` block with padding. As a panel host it should become full-bleed (`max-width: none; margin: 0; padding: 0`) with an inner content wrapper retaining the readable measure; otherwise panels cannot cover the viewport.
- `main`: replace `display: flex; flex-direction: column; gap: 44px` with a contiguous panel list (`gap: 0`) so snap offsets are exact; keep `counter-reset: section-counter` for heading numbers.
- `.site-header`: currently `position: relative; overflow: hidden` and scrolls away. It becomes panel 0 with `min-height: 100svh; scroll-snap-align: start`. Any permanently visible control rail must be a sibling of the header, not a child, because `overflow: hidden` clips fixed descendants and a transformed or filtered ancestor would become the containing block for `position: fixed`.
- `.cv-section`: add `position: relative; min-height: 100svh; scroll-snap-align: start; scroll-snap-stop: always;` and keep `scroll-margin-top` equal to the height of any fixed rail. If content can overflow, add an inner `overflow-y: auto` region with `overscroll-behavior: contain`; that creates a second scroll container, so document it explicitly.
- Fixed vs sticky: use `position: fixed` only for a minimal progress rail or control cluster; `position: sticky` is preferable for a rail that should scroll with the panel list. Establish an explicit `z-index` scale (rail above panels, panels above background) and keep it separate from the carousel's existing internal `z-index: 1/2/3`.
- Stacking contexts: `.showcase-carousel { isolation: isolate }` is already one; a fixed rail with `z-index` creates another. Do not place the rail inside `.site-header` or any element with `transform`, `filter`, `contain` or `overflow: hidden`.
- Overflow containers: `.site-header`, `.showcase-carousel` and `.shot-frame` already clip. Adding `overflow-y: auto` to panels introduces nested scrollers; verify wheel and keyboard behavior on each panel.
- Carousel: its `aspect-ratio: 16/9` and absolutely positioned slides must be height-constrained inside a viewport-height panel; the reduced-motion fallback currently switches to `aspect-ratio: auto` and stacks all slides, which will overflow a panel unless inner scrolling is provided.
- Quick nav: `#section-X` hrefs remain valid as long as section ids and `scroll-margin-top` survive; add `aria-current` to the active pill and move focus with the panel.
- Print: neutralize every panel property added for screen (`height`, `overflow`, snap, `position`, `inert`) inside `@media print` and keep `@page` A4 portrait unchanged.

### Risks

- Direct contradiction with `docs/spec.md` R4/R7/R14/R15, BDD Navigation 1, QA Flows 1/3/6/8 and the e2e assertions for nine expanded sections; these must be revised deliberately, not left failing.
- Mutation-stamped features require regeneration and new manifests after any scenario change; `npm test` and `npm run acceptance:mutate` must be re-run.
- Design-gate approval is missing; AGENTS.md and `openspec/config.yaml` require it before any implementation role starts.
- Accessibility: `aria-hidden` alone does not remove focusable descendants from tab order; use `inert`, manage focus on panel change and avoid keyboard traps.
- jsdom has no layout, scroll, `IntersectionObserver` or meaningful `matchMedia`; acceptance tests need a seam or stub, and true positioning correctness needs real-browser screenshots, which the current `npm run qa` does not provide.
- Full DOM re-render on language/theme toggle will reset scroll and focus unless the active index is restored; this is the main idempotence regression risk.
- Tall sections (featured projects, experience, skills) may not fit one viewport; panel granularity is unresolved and affects canonical `SECTION_ORDER` and quick nav.
- The time-driven carousel is not deterministic with respect to scroll position; a product decision is needed.
- No runtime dependencies are allowed, so a scroll library cannot be introduced; all behavior must use native CSS and JavaScript.
- `scripts/check-arch.mjs` forbids DOM/IO in `src/core`, so scroll policy constants belong in core and observers in `src/ui`.
- Acceptance steps assert literal CSS strings such as `min-height: 44px` and `outline: 3px solid`; CSS restructuring must preserve or update those assertions.
- Review budget is 800 lines and the delivery strategy is unresolved; the preflight notes that chained-PR auto-forecast is invalid, so scope must be split before `sdd-tasks`.

### Ready for Proposal

No. The orchestrator should ask the user to decide: panel granularity (nine sections versus sub-panels), whether the hero is a full panel or a persistent rail, behavior for content taller than one panel, reduced-motion behavior, whether the carousel becomes scroll-deterministic, and completion of the design-gate approval step. The delivery strategy also needs correction before task planning; do not record a strategy in this artifact.
