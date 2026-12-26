# mutation-stamp: sha256=93336f09c7e22d9e927b8b6c6b7af7a7fa3c5418cdcaf12e43ae2e5950ca4e76
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T22:47:27.350401158Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:ea476765a0805630c19ab8005300c3717c462b7ea63608cd4abee81f08993716","scenarios":[{"index":6,"name":"Navigation 7","scenario_hash":"54004c4116aaba17172032528d8cca347d5f0ab4e7c85cf42cfac1d6715d12b6","mutation_count":34,"result":{"Total":34,"Killed":34,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"},{"index":7,"name":"Navigation 8","scenario_hash":"21adc77ace905b73e82fbf3c85ba41c08c00b256fb4bc8c724868ebd10e1f563","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"},{"index":9,"name":"Navigation 10","scenario_hash":"365f29b4f3e193feaf48eae6205c6842bdf6a49cfb8c9ad51c01502a77c6805a","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"},{"index":11,"name":"Navigation 12","scenario_hash":"06e7119487eb9b5037bbbfb6de35b631ae57c6ec2b55e9378ab32fa2f93be68b","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"},{"index":12,"name":"Navigation 13","scenario_hash":"aa2ca8b1947f787158ef8c12a8fe0673a99ca7c91dd9cbba1c672ba7df56d1c5","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"},{"index":13,"name":"Navigation 14","scenario_hash":"2593fd770b3ad5a442f28286d36d0d6fcb385792b6a7a518dd6c03a504cf9cc4","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:27.350401158Z"}]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Eighteen full-screen panels in order, with nothing collapsed (R4, §3).
  @s15
  # Navigation 1
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then the page shows the eighteen panels in order with nothing collapsed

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

  # Text contrast reaches 4.5 to 1 in both languages, on the one dark theme (R11, R20).
  @s8 @s18 @s21
  # Navigation 6
  Scenario: Navigation 6
    Given I open the portfolio with no stored language
    Then text contrast is at least 4.5 to 1 in both languages

  # Every published panel address opens on its panel, so links already shared keep working (R4, R18).
  @s6
  # Navigation 7
  Scenario: Navigation 7
    Given I open the portfolio at an address ending in <hash>
    Then the <panel> panel is in view and the address ends in <hash>

    Examples:
      | hash                | panel                      |
      | #turnero            | Turnero del CED            |
      | #tareas-hogar       | Tareas Hogar               |
      | #menu               | Menú                       |
      | #disparate          | Mate, Tinta y Disparate    |
      | #bdd-pipeline       | bdd-pipeline               |
      | #germinator         | Germinator                 |
      | #ventiladores       | archnas and fan controller |
      | #reibot             | reiBOT                     |
      | #cinema             | Cinema CEFI                |
      | #curso-inicial      | Curso Inicial 2022         |
      | #centro-estudiantes | Centro de Estudiantes      |
      | #fau                | FAU technical support      |
      | #friends            | Restobar Friends           |
      | #pyzza              | vegan pizza venture        |
      | #conocimientos      | skills                     |
      | #formacion          | education                  |
      | #contacto           | contact                    |

  # An address whose hash names no panel, or names the hero, is left to the browser; so are the four replaced names (R18).
  @s6
  # Navigation 8
  Scenario: Navigation 8
    Given I open the portfolio at an address ending in <hash>
    Then the hero panel is in view and the address ends in <hash>

    Examples:
      | hash        |
      | #hero       |
      | #no-panel   |
      | #proyectos  |
      | #neurohogar |
      | #leadership |
      | #pizzas     |

  # Switching language keeps the panel in view and focus on the language toggle (R19).
  @s7 @s20
  # Navigation 9
  Scenario: Navigation 9
    Given I open the portfolio at an address ending in #cinema
    When I activate the language toggle
    Then the Cinema CEFI panel is in view and the address ends in #cinema
    And focus is on the language toggle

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
      | 4        | Menú                       |
      | 5        | Mate, Tinta y Disparate    |
      | 6        | Germinator                 |
      | 7        | archnas and fan controller |
      | 8        | Turnero del CED            |
      | 9        | reiBOT                     |
      | 10       | Cinema CEFI                |
      | 11       | Curso Inicial 2022         |
      | 12       | Centro de Estudiantes      |
      | 13       | FAU technical support      |
      | 14       | Restobar Friends           |
      | 15       | vegan pizza venture        |
      | 16       | skills                     |
      | 17       | education                  |
      | 18       | contact                    |

  # The language toggle shows the code of the language it leads to, in place of a globe; assistive technology gets its name and not the code (R19).
  @s5
  # Navigation 13
  Scenario: Navigation 13
    Given I open the portfolio in <language>
    Then the language toggle shows "<code>" and nothing else
    And the code of the language toggle is hidden from screen readers

    Examples:
      | language | code |
      | Spanish  | EN   |
      | English  | ES   |

  # Tab goes through the hero in this order: the language toggle, the three buttons, the quality seal, and then what the bdd-pipeline panel holds (R62, R10).
  @s13 @s26 @s29
  # Navigation 14
  Scenario: Navigation 14
    Given I open the portfolio with no stored language
    Then stop <position> of the Tab order is <control>

    Examples:
      | position | control                              |
      | 1        | the language toggle                  |
      | 2        | the hero link "Contactame"           |
      | 3        | the hero link "Ver proyectos"        |
      | 4        | the hero link "Descargar CV"         |
      | 5        | the hero's quality seal              |
      | 6        | the bdd-pipeline panel's detail link |

  # The shadow a figure casts falls behind the words beside it, never over them, wherever the figure stands (R11).
  @s8
  # Navigation 15
  Scenario: Navigation 15
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every text of the <place> is painted over the shadow of its <figure>

    Examples:
      | size     | place                         | figure |
      | 1440x900 | hero's quality seal           | logo   |
      | 1440x900 | bdd-pipeline panel            | logo   |
      | 1440x900 | Tareas Hogar panel            | phone  |
      | 1440x900 | Menú panel                    | phone  |
      | 1440x900 | Mate, Tinta y Disparate panel | window |
      | 1440x900 | Germinator panel              | phone  |
      | 1440x900 | reiBOT panel                  | phone  |
      | 1440x900 | Cinema CEFI panel             | screen |
      | 1440x900 | Curso Inicial 2022 panel      | window |
      | 1440x900 | Curso Inicial 2022 panel      | seal   |
      | 1440x900 | Centro de Estudiantes panel   | photo  |
      | 1440x900 | FAU technical support panel   | photo  |
      | 1440x900 | Restobar Friends panel        | photo  |
      | 1440x900 | vegan pizza venture panel     | window |
      | 390x844  | hero's quality seal           | logo   |
      | 390x844  | bdd-pipeline panel            | logo   |
      | 390x844  | Tareas Hogar panel            | phone  |
      | 390x844  | Menú panel                    | phone  |
      | 390x844  | Mate, Tinta y Disparate panel | window |
      | 390x844  | Germinator panel              | phone  |
      | 390x844  | reiBOT panel                  | phone  |
      | 390x844  | Cinema CEFI panel             | screen |
      | 390x844  | Curso Inicial 2022 panel      | window |
      | 390x844  | Curso Inicial 2022 panel      | seal   |
      | 390x844  | Centro de Estudiantes panel   | photo  |
      | 390x844  | FAU technical support panel   | photo  |
      | 390x844  | Restobar Friends panel        | photo  |
      | 390x844  | vegan pizza venture panel     | window |
