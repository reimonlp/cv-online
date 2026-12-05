# Design: Scroll-Driven Single-Page CV

## Technical Approach

CSS scroll-snap on the document defines the visible panel; a thin `src/ui/scene-nav.mjs` derives one active index from scroll geometry for a11y state, hash and carousel reset. Policy stays in `src/core/rules.mjs` (`check-arch` keeps core pure). Panels are `100svh`; tall scenes split into sub-panels, never nested scrollers. Every section keeps `data-collapsed="false"`. Implements approach 4.

## Design Gate — steps 1 and 2

### 1. Audience framing

- **Employers**: the `h1` name and `hero-role` line in the hero panel earn five seconds.
- **Hiring managers**: the first `.showcase-carousel` slide in proyectos shows real evidence.
- **Developers**: the `.chip` row on the first project card signals tooling depth.

### 2. Composed fold

Hero `100svh`: identity upper third, 44px controls and contact lower third, quick-nav pills at bottom (thumb zone). One scannable unit rests per panel: profile, showcase or one card per sub-panel, split skill groups; no nested scrolling.

**Conflict**: step 2 says "Every section renders expanded from the first paint; interaction stays limited to language, theme, print and quick jumps." Superseded: one scene rests at a time, inactive panels `inert`/`aria-hidden`. `docs/pipeline/design-gate.md` MUST change during implementation. Steps 3 (desktop/mobile screenshots into `tmp/`) and 4 (show and approve) are pending gates before implementation; none taken.

## Architecture Decisions

| Decision | Alternatives | Choice | Rationale |
|---|---|---|---|
| Scroll container | nested scroller | document | keeps `#section-X` anchors and restoration |
| Scene map | nine panels; four scenes | five scenes (hero, perfil, proyectos, experiencia, contacto) + `100svh` sub-panels | confirmed 4–5 grouping |
| Active index | wheel counters; IO | `clamp(round(scrollTop/height))` from offsets | pure, idempotent |
| A11y state | `aria-hidden` only | `inert`+`aria-hidden` per panel, `aria-current` pill | no off-screen tabs |
| Deep links | `pushState`; localStorage | `#section-X`/`#panel-X-N`, `replaceState`, manual restoration | reload restores; one store |
| Re-render | refocus only | capture index + `data-role` target, reapply | no jump to panel 0 |
| Reduced motion | disable snap | mandatory snap, `scroll-behavior: auto` | drop transition only |
| Print | separate print DOM | clear a11y/snap/height, keep `@page` A4 | protects `cv.pdf` |
| Carousel | scroll-tied index | restart on entry only | structure idempotent |
| Test seam | acceptance mocks | pure functions + jsdom stubs | jsdom has no layout |

## Data Flow

```
scrollTop + offsets ─▶ deriveActiveIndex() ─▶ activeIndex ─▶ applySceneState() ─▶ inert/aria/current
hash/reload ─▶ resolveHashToIndex() ─┘
localStorage ─▶ renderPortfolio() ─▶ focus + scroll restore
print ─▶ flat DOM, snap off, a11y cleared
```

## File Changes

| File | Action | Description |
|---|---|---|
| `src/ui/scene-nav.mjs` | Create | navigation module |
| `src/core/rules.mjs` | Modify | pure `SCENES`, `PANEL`, policy |
| `src/core/i18n.mjs` | Modify | `es`/`en` navigation strings |
| `src/main.mjs` | Modify | scroll restoration, focus capture |
| `src/ui/render.mjs` | Modify | grouped panels, print path |
| `src/ui/styles.css` | Modify | snap, motion/print overrides |
| `tests/ui/scene-nav.test.mjs` | Create | unit cases |
| `docs/spec.md` | Modify | R4/R7/R14/R15, §5/§6 |
| `docs/pipeline/design-gate.md` | Modify | replace step-2; approval |
| `docs/pipeline/paquetes/online-cv.md` | Modify | log decision |
| `features/*.feature` | Modify | assertions; regenerate |
| `acceptance/steps/index.ts`, `world.ts` | Modify | steps, browser stubs |
| `qa/online-cv.md`, `e2e/online-cv.mjs` | Modify | Flows 1/3/6/8 |

## Interfaces / Contracts

```js
// Panel = { id, hash, sceneId, sectionIds }
export const SCENES = {
  hero: ['header'], perfil: ['profile'],
  proyectos: ['featuredProjects', 'otherProjects'],
  experiencia: ['experience', 'skills'],
  contacto: ['leadership', 'education', 'complementaryTraining', 'languages']
};
export const PANEL = { height: '100svh', snap: 'mandatory' };
export function panelsFromScenes(scenes) {}              // -> Panel[]
// ui adapter
export function deriveActiveIndex(offsets, scrollTop) {} // -> number
export function resolveHashToIndex(hash, panels) {}      // -> number
export function applySceneState(document, panels, index, printing) {}
export function restartCarousel(document, panelId) {}
export function createSceneNavigation({ document, panels, state, onIndexChange }) {} // getIndex/setIndex/sync/destroy
// SceneState = { activeIndex, panels, focusTarget, printing }
```

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Unit (`node:test`) | index, hash, scene map, print | pure functions |
| Integration (Vitest) | a11y, focus, print clearing | `world.ts` stubs |
| E2E (browser QA) | snapping, positioning, A4 | `qa/online-cv.md`; no jsdom layout |
| Gates | arch, CV, build, mutation | `check:arch`, `check:cv`, `build`, `acceptance:mutate`, `npm test` |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No data migration. Prerequisite: gate steps 3–4 approval. Single PR; split at `sdd-tasks` if over 800 lines. `cv.pdf` untouched; `check:cv` guards it.

## Open Questions

- [ ] Tall-scene sub-panel cut points need screenshot review in gate step 3.
- [ ] Carousel restart and `100svh` vs `100dvh` need device QA.
