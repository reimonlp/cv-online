# scroll-panel-navigation Specification

## Purpose

One scene at a time; grouped scenes and deep links.

## Requirements

### Requirement: Scene visibility

MUST show 4-5 grouped scenes (hero, perfil, proyectos, contacto), one per resting offset; document MUST be sole scroll container.

#### Scenario: One scene

- GIVEN portfolio at top
- WHEN scrolling stops
- THEN one scene is visible

#### Scenario: Tall scene

- GIVEN content exceeds viewport
- WHEN scrolling reaches it
- THEN sub-panels rest one at a time, no nested scroll

### Requirement: Deterministic positioning

For any offset or hash, structure and positions MUST match across reloads regardless of timing or language.

#### Scenario: Reload

- GIVEN an offset in proyectos
- WHEN page reloads there
- THEN structure and positions match

#### Scenario: Index excluded

- GIVEN same offset twice
- WHEN carousel is observed
- THEN structure and positions match; slide index MAY differ

### Requirement: Deep links and keyboard

Scenes MUST be hash-addressable; keyboard scrolling MUST rest on the offset's scene and mark it current.

#### Scenario: Hash link

- GIVEN hash for contacto
- WHEN page loads
- THEN contacto rests and is current

#### Scenario: Keyboard step

- GIVEN perfil at rest
- WHEN one scroll step
- THEN next scene rests and is current

### Requirement: Carousel reset

Carousel timers MUST restart on scene entry.

#### Scenario: Re-entry

- GIVEN timer elapsed while inactive
- WHEN scene becomes active
- THEN cycle restarts at slide one

#### Scenario: Carousel reload

- GIVEN reload at that offset
- WHEN it becomes active
- THEN timers restart; only structure and position must match

### Requirement: Expanded-content contract

Every section MUST keep `data-collapsed="false"` even when hidden.

#### Scenario: Inactive scene

- GIVEN perfil is hidden
- WHEN state is inspected
- THEN each section reports `data-collapsed="false"`

#### Scenario: After navigation

- GIVEN all scenes visited
- WHEN state is inspected
- THEN no section collapsed, no collapse control
