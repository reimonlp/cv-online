# mutation-stamp: sha256=893d6b19599b6d38e34c64c4606bc3ff4ebfbb9c6b93934ae44911ef1d0636b8
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T02:50:21.068819455Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:fb676e984f6e91de98ed2f4b541d158520d178c916f262489e427e04b07f6e6f","scenarios":[{"index":6,"name":"Navigation 7","scenario_hash":"c033c9febd40cbd7012d486af4e8ccfea4cc46e3a7c0d0122ed89c6bae0c8ca9","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:50:21.068819455Z"},{"index":7,"name":"Navigation 8","scenario_hash":"8ba2e7b51a5dde9999b8531bf642cf67491082e7c8d8b26bf6e392462b2fb165","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:50:21.068819455Z"},{"index":8,"name":"Navigation 9","scenario_hash":"809ad8e634d5e51dbdae03afee5347122060984da01ac4168c74f6e2c47bc652","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:50:21.068819455Z"},{"index":9,"name":"Navigation 10","scenario_hash":"365f29b4f3e193feaf48eae6205c6842bdf6a49cfb8c9ad51c01502a77c6805a","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:50:21.068819455Z"},{"index":11,"name":"Navigation 12","scenario_hash":"154cc9919de4ca62703f901bf38a1f5cab7a331936b0c085f330199b11abba74","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:50:21.068819455Z"}]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Seventeen full-screen panels in order, with nothing collapsed (R4, §3).
  @s15
  # Navigation 1
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then the page shows the seventeen panels in order with nothing collapsed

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
      | hash           | panel                      |
      | #turnero       | Turnero del CED            |
      | #neurohogar    | Tareas Hogar               |
      | #disparate     | Mate, Tinta y Disparate    |
      | #bdd-pipeline  | bdd-pipeline               |
      | #proyectos     | Germinator                 |
      | #ventiladores  | archnas and fan controller |
      | #reibot        | reiBOT                     |
      | #cinema        | Cinema CEFI                |
      | #curso-inicial | Curso Inicial 2022         |
      | #leadership    | Centro de Estudiantes      |
      | #fau           | FAU technical support      |
      | #friends       | Restobar Friends           |
      | #pizzas        | vegan pizza venture        |
      | #conocimientos | skills                     |
      | #formacion     | education                  |
      | #contacto      | contact                    |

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
      | language | label                       | target  |
      | Spanish  | Switch language to English  | English |
      | English  | Cambiar el idioma a español | Spanish |

  # The hero's "Ver proyectos" jumps to the first project panel, bdd-pipeline (R19).
  @s7
  # Navigation 11
  Scenario: Navigation 11
    Given I open the portfolio with no stored language
    When I activate the hero link "Ver proyectos"
    Then the bdd-pipeline panel is in view and the address ends in #bdd-pipeline

  # The panels follow the order of the content model (§3).
  @s15
  # Navigation 12
  Scenario: Navigation 12
    Given I open the portfolio with no stored language
    Then panel <position> is the <panel> panel

    Examples:
      | position | panel                      |
      | 1        | hero                       |
      | 2        | bdd-pipeline               |
      | 3        | Tareas Hogar               |
      | 4        | Mate, Tinta y Disparate    |
      | 5        | Germinator                 |
      | 6        | archnas and fan controller |
      | 7        | Turnero del CED            |
      | 8        | reiBOT                     |
      | 9        | Cinema CEFI                |
      | 10       | Curso Inicial 2022         |
      | 11       | Centro de Estudiantes      |
      | 12       | FAU technical support      |
      | 13       | Restobar Friends           |
      | 14       | vegan pizza venture        |
      | 15       | skills                     |
      | 16       | education                  |
      | 17       | contact                    |
