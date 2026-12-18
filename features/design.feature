# mutation-stamp: sha256=1ac7d5b099438c7c4a14b51a6708dc087048e30af6e6d2b7ee92d44c43a99083
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T21:56:33.072300451Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:15b663f9d4812b13f7b7efbb161875873b324ebada30fb5f8865d4c223c34aaf","scenarios":[{"index":5,"name":"Design 6","scenario_hash":"433fe658a17d1da3576efdc14b627802b327fd9bf37c301471d7b71f7a2f6b95","mutation_count":34,"result":{"Total":34,"Killed":34,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:56:33.072300451Z"},{"index":6,"name":"Design 7","scenario_hash":"f956dea7585e13e8c6aa15ea4c4476e49ccd54e7d0c8710fd659f5dee0d5bebd","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:56:33.072300451Z"},{"index":7,"name":"Design 8","scenario_hash":"f66d67b07eb14c534396288b3832bec3c348c5d6aad73db5e9457cdb48e3b92c","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:01:31.374646519Z"}]}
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
    And the hero shows the facts "25 años", "3 sistemas" and "Open source"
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

  # Every app screenshot the rule names is enlargeable, the nine Student Union class frames included; the Curso Inicial capture of the original app is one; Menú has two: 32 in all (R17, R29, R37).
  @s5
  # Design 8
  Scenario: Design 8
    Given I open the portfolio with no stored language
    Then the <panel> panel has <count> screenshot buttons

    Examples:
      | panel                 | count |
      | Turnero del CED       | 3     |
      | Tareas Hogar          | 3     |
      | Menú                  | 2     |
      | Germinator            | 6     |
      | Cinema CEFI           | 4     |
      | Curso Inicial 2022    | 1     |
      | Centro de Estudiantes | 9     |
      | vegan pizza venture   | 4     |

  # The skills panel holds programming languages, technology groups and spoken languages (§3).
  @s15
  # Design 9
  Scenario: Design 9
    Given I open the portfolio with no stored language
    Then the skills panel shows programming languages, technology groups and spoken languages
