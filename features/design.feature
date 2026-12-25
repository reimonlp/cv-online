# mutation-stamp: sha256=356594e83f7ea14633e403ee64dc7251abe3ba618c60d0aaa4b627a92fd41322
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:05:41.040461343Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:15b663f9d4812b13f7b7efbb161875873b324ebada30fb5f8865d4c223c34aaf","scenarios":[{"index":7,"name":"Design 8","scenario_hash":"78c6fa0a9d73e4e0a3af5a4a423472ceb13f3e890e854ee12861fe792ea7b38b","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:41.040461343Z"},{"index":5,"name":"Design 6","scenario_hash":"206bf0253ee756e8fe7dad7054561287184cc938e12a71ce3b844c146e273a59","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:06.667993489Z"},{"index":6,"name":"Design 7","scenario_hash":"f956dea7585e13e8c6aa15ea4c4476e49ccd54e7d0c8710fd659f5dee0d5bebd","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:56:33.072300451Z"}]}
# acceptance-mutation-manifest-end

Feature: Design

  # The screen opens dark with a lime accent and the three self-hosted faces (R13).
  # Design 1
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is lime
    And headings use Space Grotesk, body text Inter and technical data JetBrains Mono

  # The site has one theme, dark: the only corner control is the language toggle, so there is no theme toggle (R20, §6).
  @s1 @s2 @s21 @s85
  # Design 2
  Scenario: Design 2
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the corner controls are exactly the language toggle

  # The hero holds the name, the role, the specialization, three facts, the CV download, two jumps and the 3D figure of Ramón (§3).
  @s15
  # Design 3
  Scenario: Design 3
    Given I open the portfolio with no stored language
    Then the hero shows the name, the role, the specialization and the CV download
    And the hero shows the facts "25 años", "4 sistemas" and "Open source"
    And the hero jumps to the projects with "Ver proyectos" and to email with "Contactame"
    And the hero shows the 3D figure of Ramón described as "Ramón Ligorria como muñeco 3D, con las manos en los bolsillos"

  # Each app screenshot is a button that opens the viewer with its largest file; photos are not enlarged (R17).
  @s5
  # Design 4
  Scenario: Design 4
    Given I open the portfolio with no stored language
    Then every app screenshot is a button labelled "Ampliar captura" followed by its description
    And each one points to the largest file of its screenshot
    And no photo, logo or artwork is a button that enlarges it

  # The English page names the same buttons in English (R1, R17).
  @s1 @s5
  # Design 5
  Scenario: Design 5
    Given I have switched the portfolio to English
    Then every app screenshot is a button labelled "Enlarge screenshot" followed by its description

  # The site has one theme, dark: the hero, skills, education and contact, like every project panel from bdd-pipeline to the pizza venture with Turnero del CED included, have a dark background (R20).
  @s8 @s19 @s21 @s29
  # Design 6
  Scenario: Design 6
    Given I open the portfolio with no stored language
    Then the <panel> panel has a <shade> background

    Examples:
      | panel                      | shade |
      | hero                       | dark  |
      | bdd-pipeline               | dark  |
      | Tareas Hogar               | dark  |
      | Menú                       | dark  |
      | Mate, Tinta y Disparate    | dark  |
      | Germinator                 | dark  |
      | archnas and fan controller | dark  |
      | Turnero del CED            | dark  |
      | reiBOT                     | dark  |
      | Cinema CEFI                | dark  |
      | Curso Inicial 2022         | dark  |
      | Centro de Estudiantes      | dark  |
      | FAU technical support      | dark  |
      | Restobar Friends           | dark  |
      | vegan pizza venture        | dark  |
      | skills                     | dark  |
      | education                  | dark  |
      | contact                    | dark  |

  # Each chapter has one colour: every label of a chapter shares it, a light theme stored by an earlier visit changing nothing (R20, R2).
  @s8 @s21
  # Design 7
  Scenario: Design 7
    Given a light theme was stored by an earlier visit
    And I open the portfolio with no stored language
    Then every label of the <chapter> chapter has the same colour

    Examples:
      | chapter     |
      | Software    |
      | Hardware    |
      | UNLP        |
      | Gastronomía |

  # Every app screenshot a panel shows is enlargeable: six, one per panel (Tareas Hogar, Menú, Germinator, Cinema CEFI, Curso Inicial and Pyzza!); the Turnero photo and the Student Union photo are not screenshots, and the class frames left the panel (R17, R29, R58).
  @s7 @s81
  # Design 8
  Scenario: Design 8
    Given I open the portfolio with no stored language
    Then the page has 6 screenshot buttons
    And the <panel> panel has <count> screenshot buttons

    Examples:
      | panel                 | count |
      | Turnero del CED       | 0     |
      | Tareas Hogar          | 1     |
      | Menú                  | 1     |
      | Germinator            | 1     |
      | Cinema CEFI           | 1     |
      | Curso Inicial 2022    | 1     |
      | Centro de Estudiantes | 0     |
      | vegan pizza venture   | 1     |

  # The skills panel holds programming languages, technology groups and spoken languages (§3).
  @s15
  # Design 9
  Scenario: Design 9
    Given I open the portfolio with no stored language
    Then the skills panel shows programming languages, technology groups and spoken languages
