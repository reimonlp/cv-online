# scene-state Specification

## Purpose

Active index, accessibility state, focus, motion, print.

## Requirements

### Requirement: Active index and a11y state

Active index MUST derive from resting offset: active scene current; inactive scenes `aria-hidden` and `inert`.

#### Scenario: Active scene

- GIVEN proyectos at rest
- WHEN state is inspected
- THEN it is current; others are `aria-hidden` and `inert`

#### Scenario: No off-screen focus

- GIVEN inactive scenes hold controls
- WHEN Tab is pressed
- THEN focus never enters inactive scenes

### Requirement: State across re-render

Toggles MUST preserve scene, accessibility state, offset and focus across re-render; labels MUST be translated in both languages.

#### Scenario: Toggle focus

- GIVEN focus on language toggle in perfil
- WHEN it is activated
- THEN scene, offset, state and focus persist

#### Scenario: Theme after hash

- GIVEN hash opened contacto
- WHEN theme toggle is activated
- THEN contacto stays active and hash remains

### Requirement: Reduced motion

Reduced motion MUST keep snapping and disable smooth transitions.

#### Scenario: Reduced-motion scroll

- GIVEN reduced motion requested
- WHEN scrolling between scenes
- THEN scene snaps without smooth animation

#### Scenario: Hash under reduced motion

- GIVEN reduced motion and hash
- WHEN page loads
- THEN target scene appears at snap position

### Requirement: Print override

Print MUST suspend snapping, unhide scenes, clear inactive a11y state, hide controls, and yield the unchanged two-page A4 portrait CV.

#### Scenario: Print preview

- GIVEN contacto is active
- WHEN print is invoked
- THEN all scenes visible, none `inert` or `aria-hidden`, controls hidden

#### Scenario: CV unchanged

- GIVEN print from scene layout
- WHEN paper and CV are checked
- THEN output is A4, two pages, `cv.pdf` byte-identical
