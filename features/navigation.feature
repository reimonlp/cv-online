# mutation-stamp: sha256=ac4254fe9294e4605e62b8ecdee5d78fd51ce8ba0708f06a7e31bac03cb304cb
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:19.281095928Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:00ea69fcb9dc494824adae5e151d8f28de43b84b5fec750dcca0b5d3c972a215","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Sixteen full-screen panels in order, with nothing collapsed (R4, §3).
  @s15
  # Navigation 1
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then the page shows the sixteen panels in order with nothing collapsed

  # A top progress bar replaces the dots; the address names the panel in view without adding history entries (R4).
  # Navigation 2
  Scenario: Navigation 2
    Given I open the portfolio with no stored language
    Then the page shows a progress bar hidden from assistive technology and no progress dots
    When the seventh panel comes into view
    Then the address ends with the seventh panel's name without a new history entry
    And the progress bar takes the colour of the seventh panel's chapter
    When the first panel comes back into view
    Then the address has no panel name

  # One main landmark, and Tab starts at the corner controls (R10).
  # Navigation 3
  Scenario: Navigation 3
    Given I open the portfolio with no stored language
    Then the page has a single main landmark and Tab starts at the language toggle

  # Every control is keyboard reachable and activatable (R10).
  # Navigation 4
  Scenario: Navigation 4
    Given I open the portfolio with no stored language
    Then every control is a native button or link reachable with Tab
    When I focus the language toggle
    And I press Enter on the focused control
    Then the visible language is English

  # Focus is visible and touch targets are at least 44 pixels (R10).
  # Navigation 5
  Scenario: Navigation 5
    Given I open the portfolio with no stored language
    When I focus the language toggle
    Then the focused control shows a visible focus ring
    And every control has a touch target of at least 44 pixels

  # Text contrast reaches 4.5 to 1 in both themes (R11, R20).
  @s8
  # Navigation 6
  Scenario: Navigation 6
    Given I open the portfolio with no stored language
    Then text contrast is at least 4.5 to 1 in both themes

  # Every published panel address opens on its panel, so links already shared keep working (R4, R18).
  @s6
  # Navigation 7
  Scenario: Navigation 7
    Given I open the portfolio at an address ending in <hash>
    Then the <panel> panel is in view and the address ends in <hash>

    Examples:
      | hash           | panel                  |
      | #turnero       | Turnero del CED        |
      | #neurohogar    | Tareas Hogar           |
      | #bdd-pipeline  | bdd-pipeline           |
      | #proyectos     | Germinator             |
      | #ventiladores  | archnas and fan controller |
      | #reibot        | reiBOT                 |
      | #cinema        | Cinema CEFI            |
      | #curso-inicial | Curso Inicial 2022     |
      | #leadership    | Centro de Estudiantes  |
      | #fau           | FAU technical support  |
      | #friends       | Restobar Friends       |
      | #pizzas        | vegan pizza venture    |
      | #conocimientos | skills                 |
      | #formacion     | education              |
      | #contacto      | contact                |

  # An address whose hash names no panel, or names the hero, is left to the browser (R18).
  @s6
  # Navigation 8
  Scenario: Navigation 8
    Given I open the portfolio at an address ending in <hash>
    Then the hero panel is in view and the address ends in <hash>

    Examples:
      | hash      |
      | #hero     |
      | #no-panel |

  # Switching language or theme keeps the panel in view and focus on the toggle just used (R19).
  @s7
  # Navigation 9
  Scenario: Navigation 9
    Given I open the portfolio at an address ending in #cinema
    When I activate the <toggle> toggle
    Then the Cinema CEFI panel is in view and the address ends in #cinema
    And focus is on the <toggle> toggle

    Examples:
      | toggle   |
      | language |
      | theme    |

  # The language button is labelled in the language it switches to (R19).
  @s7
  # Navigation 10
  Scenario: Navigation 10
    Given I open the portfolio in <language>
    Then the language toggle is labelled "<label>" in <target>

    Examples:
      | language | label                      | target  |
      | Spanish  | Switch language to English | English |
      | English  | Cambiar el idioma a español | Spanish |

  # The hero's "Ver proyectos" jumps to the first project panel (R19).
  @s7
  # Navigation 11
  Scenario: Navigation 11
    Given I open the portfolio with no stored language
    When I activate the hero link "Ver proyectos"
    Then the Turnero del CED panel is in view and the address ends in #turnero

  # The panels follow the order of the content model (§3).
  @s15
  # Navigation 12
  Scenario: Navigation 12
    Given I open the portfolio with no stored language
    Then panel <position> is the <panel> panel

    Examples:
      | position | panel                      |
      | 1        | hero                       |
      | 2        | Turnero del CED            |
      | 3        | Tareas Hogar               |
      | 4        | bdd-pipeline               |
      | 5        | Germinator                 |
      | 6        | archnas and fan controller |
      | 7        | reiBOT                     |
      | 8        | Cinema CEFI                |
      | 9        | Curso Inicial 2022         |
      | 10       | Centro de Estudiantes      |
      | 11       | FAU technical support      |
      | 12       | Restobar Friends           |
      | 13       | vegan pizza venture        |
      | 14       | skills                     |
      | 15       | education                  |
      | 16       | contact                    |
