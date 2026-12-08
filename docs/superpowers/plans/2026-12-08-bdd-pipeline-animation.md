# bdd-pipeline animated case: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the bdd-pipeline figure with an animated typical case. Every role's gate colours its line, and nothing advances on red.

**Architecture:** The script lives in `src/core/panels.mjs`. `caseFrames(rows, script)` in `src/core/pipeline.mjs` validates the script and accumulates one state map per frame. `src/ui/render.mjs` renders the final frame. `src/ui/case.mjs` steps through the frames by setting `data-state` attributes, and `src/main.mjs` wires it to visibility and reduced motion.

**Tech Stack:** Vanilla ES modules, inline SVG, CSS; node:test and jsdom.

**Spec:** `docs/superpowers/specs/2026-12-08-bdd-pipeline-animation-design.md`

## Global Constraints

- States: `pending`, `working`, `fail`, `ask`, `escalate`, `pass`. Colours: grey, blue (`--c`), red `#ff6b6b`, amber `#ffc94d`, green `#5be3a0`.
- One frame about every 0.8 s (working and result frames, ~1.2 s per role step), with a 3 s hold on the final frame.
- Initial render, print, reduced motion and no JavaScript all show the final, all-green frame.
- The panel fits one screen at all 8 `npm run fit` sizes, in both languages.

## Review Focus

- A language switch re-renders the page: the player must re-attach and must not keep stepping detached nodes.
- Scrolling away mid-case pauses the player; coming back resumes it without skipping the gate rule.
- Reduced motion turned on while the case is playing leaves the final frame.
- The screen-reader list tells the case in the page language and never says "working".
- A frame must never show a later row active while an earlier row is not `pass`, and `caseFrames` must throw if the script tries.

---

### Task 1: The case in core

**Files:** modify `src/core/panels.mjs` (`loop.case`), `src/core/pipeline.mjs` (`caseRows`, `caseFrames`); test in `tests/core/pipeline.test.mjs`.

**Produces:**
- `caseRows(loop) -> [{ id, kind: 'role'|'approval'|'done', does: {es,en} }]`, in order: the specify roles, then approval, then the build roles, then done.
- `caseFrames(rows, script) -> [{ row, states: { [id]: state }, say: {es,en} }]`. `script` is a list of `{ row, state, say? }`, and `say` defaults to the row's `does`.

- [ ] Tests:
  - `caseFrames` throws:
    - on a step for a row whose earlier rows are not all `pass`;
    - on `pass` with no preceding `working`/`escalate` on that row;
    - on `escalate` before exactly two `fail`s;
    - on a change to a row already `pass`;
    - when the script ends with a row that is not `pass`.
  - On the real script: the last frame is all `pass`, and core, cleaner and hardener each have a `fail` frame. hardener has an `escalate` frame and analyst an `ask` frame.
- [ ] Run `node --test tests/core/rules.test.mjs` and see it fail, then implement and see it pass.

### Task 2: Render and play

**Files:** `src/ui/art.mjs` (`CASE_ICONS`), `src/ui/render.mjs` (replace `agentLoop`), new `src/ui/case.mjs`, `src/main.mjs`, `src/ui/styles.css`; tests in `tests/ui/render.test.mjs`.

- [ ] Tests:
  - every row renders `li[data-row][data-state="pass"]` with an icon and a gate;
  - the narration shows the done text;
  - the sr-only list holds one item per non-working frame, in both languages;
  - `createCasePlayer(document, section, language).step()` moves `data-state` through the frames: frame 0 is analyst `working` and all others `pending`; at core's first fail, core is `fail` and acceptance is `pending`;
  - `reset()` returns to the final frame.
- [ ] The `main.mjs` wiring: an IntersectionObserver starts and stops the player, `matchMedia('(prefers-reduced-motion: reduce)')` disables it, and the player re-attaches on `portfolio:change`.
- [ ] CSS: per-row spine segment, gate diamond and icon stroke coloured by `data-state`; ↺ on `fail`; phone rules.

### Task 3: Docs, fit and gate

- [ ] Update `docs/spec.md` line 17 (bdd-pipeline description).
- [ ] `npm test`, `npm run check:arch`, `npm run build && npm run fit`.
- [ ] Screenshots of three moments (core red, hardener amber, final) at 1440x900 and 390x844 for approval, then commit.
