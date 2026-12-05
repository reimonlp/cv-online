# Proposal: Scroll-Driven Single-Page CV

## Intent

One scene at a time; deterministic structure/positioning; user-approved redesign. `cv.pdf` untouched.

## Scope

### In Scope
- Grouped scenes: 4-5 panels (hero, perfil, proyectos, contacto).
- Tall blocks split into sub-panels; document is sole scroll container.
- Reduced motion: keep snap, drop smooth transition.
- Carousel timers reset on panel entry.
- Keep `data-collapsed="false"`; hide inactive scenes visually.
- Accessibility state (`inert`/`aria-hidden`/`aria-current`); hash deep links.

### Out of Scope
- Nine section panels; nested scroll containers.
- Strict slide-index idempotence deferred; index time-dependent.
- Implementation before design-gate approval; content/`cv.pdf` changes.

## Capabilities

> Contract; `openspec/specs/` empty.

### New Capabilities
- `scroll-panel-navigation`: one-scene snapping, grouped scenes, sub-panels, deep links.
- `scene-state`: active index, accessibility state, re-render focus, reduced-motion/print.

### Modified Capabilities
- None.

## Approach

Adopt exploration approach 4. CSS snap defines the panel; a thin `src/ui` module derives one index from scroll geometry, sets `inert`/`aria-hidden`/`aria-current`, restores hash/focus across re-renders. Policy stays DOM/IO-free in `src/core/rules.mjs`. Panels are `100svh`, no nested scroller; `@media print` neutralizes snap and unhides all. TDD: units, stubs, browser QA.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `index.html`, `src/main.mjs` | Modified | Host; scroll restore. |
| `src/ui/render.mjs`, `src/ui/styles.css` | Modified | Scenes; print. |
| `src/core/rules.mjs`, `src/core/i18n.mjs` | Modified | Policy; strings. |
| `docs/spec.md` | Modified | Deltas. |
| `features/*.feature` | Modified | Assertions. |
| `acceptance/steps/index.ts` | Modified | Steps/stubs. |
| `qa/online-cv.md`, `e2e/online-cv.mjs` | Modified | Flows; checks. |
| `docs/pipeline/design-gate.md`, `docs/pipeline/paquetes/online-cv.md` | Modified | Approval; log. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| All-expanded assertions | High | Revise R4/R7/R14/R15, Flows 1/3/6/8. |
| jsdom lacks layout/observers | High | Units + browser QA. |
| Toggle resets scroll/focus | High | Reapply both. |
| `inert`/focus management | Med | Manage focus. |
| Print breaks A4 | Med | Neutralize in print. |
| Tall content/nested scroll | Med | Sub-panels only. |
| Design-gate pending | High | Approve first. |
| Time-based carousel index | Med | Scope idempotence. |
| 800-line single PR | High | Split at `sdd-tasks`. |

## Rollback Plan

Revert snap CSS, scene grouping and UI module; restore always-expanded one-column flow and `data-collapsed="false"`; restore prior specs/tests; `cv.pdf` untouched.

## Dependencies

- Design-gate approval before implementation.
- Real-browser QA: snap/focus/print.

## Success Criteria

- [ ] One scene visible per scroll step, including sub-panels.
- [ ] Same offset/reload: identical structure/positioning.
- [ ] Keyboard nav/deep links set correct panel and `aria-current`.
- [ ] Print yields unchanged A4 CV.
- [ ] `npm test`, `npm run build`, `npm run check:arch`, `npm run acceptance:mutate` green.
