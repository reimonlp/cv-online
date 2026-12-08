# mutation-stamp: sha256=f329b4b2f6ce84c767c4ef3512016e144c57a1ad83c3719cec26ee47bffb0ad1
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:18.474247272Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:a4834131d538a248e29598c16ca800da29ecf75bfffb6d5b8cd5a7aac55cd9e0","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Design

  # The screen opens dark with a lime accent and the three self-hosted faces (R13).
  # Design 1
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is lime
    And headings use Space Grotesk, body text Inter and technical data JetBrains Mono

  # The theme toggle switches to light and offers to switch back (R13).
  # Design 2
  Scenario: Design 2
    Given I open the portfolio with no stored language
    When I activate the theme toggle
    Then the screen background is light
    And the theme toggle offers to switch to the dark theme

  # The hero holds the name, the role, the specialization, three facts, the CV download, two jumps and a portrait (§3).
  @s15
  # Design 3
  Scenario: Design 3
    Given I open the portfolio with no stored language
    Then the hero shows the name, the role, the specialization and the CV download
    And the hero shows the facts "25 años", "3 sistemas" and "Open source"
    And the hero jumps to the projects with "Ver proyectos" and to email with "Escribime"
    And the hero shows a portrait photo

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

  # The light theme lightens the hero, skills, education and contact; project panels keep their dark palettes (R20).
  @s8
  # Design 6
  Scenario: Design 6
    Given I have switched the portfolio to the light theme
    Then the <panel> panel has a <shade> background

    Examples:
      | panel                      | shade |
      | hero                       | light |
      | Turnero del CED            | dark  |
      | Tareas Hogar               | dark  |
      | bdd-pipeline               | dark  |
      | Germinator                 | dark  |
      | archnas and fan controller | dark  |
      | reiBOT                     | dark  |
      | Cinema CEFI                | dark  |
      | Curso Inicial 2022         | dark  |
      | Centro de Estudiantes      | dark  |
      | FAU technical support      | dark  |
      | Restobar Friends           | dark  |
      | vegan pizza venture        | dark  |
      | skills                     | light |
      | education                  | light |
      | contact                    | light |

  # Each chapter keeps one colour in both themes (R20).
  @s8
  # Design 7
  Scenario: Design 7
    Given I have switched the portfolio to the light theme
    Then the <chapter> chapter label has the same colour as in the dark theme

    Examples:
      | chapter      |
      | Software     |
      | Hardware     |
      | UNLP         |
      | Gastronomía  |

  # Every app screenshot the rule names is enlargeable: 21 in all (R17).
  @s5
  # Design 8
  Scenario: Design 8
    Given I open the portfolio with no stored language
    Then the <panel> panel has <count> screenshot buttons

    Examples:
      | panel               | count |
      | Turnero del CED     | 3     |
      | Tareas Hogar        | 3     |
      | Germinator          | 6     |
      | Cinema CEFI         | 4     |
      | Curso Inicial 2022  | 1     |
      | vegan pizza venture | 4     |

  # The skills panel holds programming languages, technology groups, spoken languages and the 3D figure of Ramón (§3).
  @s15
  # Design 9
  Scenario: Design 9
    Given I open the portfolio with no stored language
    Then the skills panel shows programming languages, technology groups and spoken languages
    And the skills panel shows the 3D figure of Ramón described as "Ramón como muñeco 3D, asomándose con las manos en los bolsillos"
