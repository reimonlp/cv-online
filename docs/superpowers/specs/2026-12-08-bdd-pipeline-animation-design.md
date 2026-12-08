# bdd-pipeline panel: animated typical case

## Intent

The right side of the bdd-pipeline panel becomes an animation of one typical change going through the ten roles. A visitor should leave with two ideas: **nothing moves on without tests**, and **the system corrects itself**. Each role is a small self-explanatory diagram. The lines between roles take a colour from the result the role got at its gate.

## Goals

- One scripted case, played in order: every role works, hits its gate, and only a green gate lets the line continue.
- The case includes self-correction: a failed gate, a retry with the error, and an escalation to a stronger model.
- Line colours carry the result: grey = pending, blue = working, red = gate failed, amber = escalated or asked me, green = passed.
- A narration line under the diagram says what is happening, in both languages: «core: 2 tests en rojo → reintenta con el error».

## Non-goals and anti-goals

- No controls (play, pause, scrub). The design gate limits interaction to the existing set.
- A failure: an animation that needs the narration to be understood, or one that breaks the one-screen fit at any of the 8 sizes.
- A failure: a case where a role advances on a red gate, even for one frame.

## Approaches

- **A. CSS only**: nodes in HTML, chained `animation-delay`s. Rejected: brittle with ten roles and retries, starts on load instead of on view, and the rule cannot be tested.
- **B. Case as data in core, played by the UI** (chosen by Ramón): the script lives in `src/core/panels.mjs`. A pure function in core turns it into frames, and the UI sets `data-state` per node so CSS animates the colours.
- **C. Video or Lottie**: rejected, because it cannot switch language and it is heavy.

## The case (proposal)

1. `analyst` is unsure, asks me (amber) and records the decision, then passes.
2. `spec-writer` passes.
3. `gherkin-writer` passes.
4. I approve the scenarios (the existing approval mark).
5. `core` fails its gate (2 red tests), retries with the error, then passes.
6. `acceptance` passes.
7. `ui` passes.
8. `cleaner` fails (CRAP 14 > 10), retries, then passes.
9. `architect` passes.
10. `hardener` fails (3 surviving mutants), fails again, escalates to a stronger model (amber), then passes.
11. `qa` passes.
12. Final review and merge (the seven checkpoints of docs/pipeline/CHECKPOINTS.md).

## Design

- **Layout**: it keeps today's vertical spine. Each row holds the role's diagram (an inline SVG pictogram), its id chip, and a gate diamond. The spine segment below a row takes the row's result colour, and a retry draws a small loop arrow back into the row. On phones, the rows drop the role description and keep the pictogram, id and gate.
- **Content**: it replaces the current figure (role list and the "Cada rol, en loop" card). Each role's `does` text moves into the narration while that role works, so no information is lost.
- **Playback**: one step about every 1.2 s, about 25 s in all. A 3 s pause on the final frame, then it starts again. It plays only while the panel is on screen (IntersectionObserver). With `prefers-reduced-motion`, and in print and screenshots before playback, it shows the final, all-green frame.
- **Accessibility**: the animation is `aria-hidden`. A visually hidden ordered list tells the same case in text, in the page language.
- **Core**: `caseFrames(script)` is pure. It returns the state of every role at each step and throws if the script ever advances past a role whose last gate was not green.
- **Tests**:
  - core: the script never advances on red; an escalation only happens on the second retry; the frames end all green.
  - ui: ten nodes render; reduced motion shows the final frame; the player steps through the frames (fake timers).
  - acceptance: update the scenario that checks this panel's loop.
  - docs: update `docs/spec.md`.
- **Gate**: screenshots of three moments (core red, hardener amber, final green) at desktop and phone, for approval before commit.

## Left to the builder

The exact pictograms, timing tweaks within ±0.3 s, and the colour values within the panel's palette, checked for contrast in both themes.
