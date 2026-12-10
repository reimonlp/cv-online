Feature: Skills panel

  # The skills panel keeps its title (R39, R34).
  @s56 @s85
  # Skills panel 1
  Scenario: Skills panel 1
    Given I open the portfolio in <language>
    Then the skills panel's title reads "<title>"

    Examples:
      | language | title            |
      | Spanish  | Con qué trabajo  |
      | English  | What I work with |

  # Each programming language on its own tile, in order (R39).
  @s56 @s85
  # Skills panel 2
  Scenario: Skills panel 2
    Given I open the portfolio with no stored language
    Then the skills panel's programming-language tiles read, in order, "Python, JavaScript, TypeScript, Java, C++, HTML / CSS"

  # One row per field, with the field's name and its tools; every tool in the accent colour, none highlighted over the others, three per row in fixed aligned columns, never wrapping inside a tool name (R39).
  @s85
  # Skills panel 3
  Scenario: Skills panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the skills panel has one row per field, each with the field's name and its tools
    And every tool of the skills panel is in the accent colour, none highlighted over the others
    And the tools of the skills panel sit three per row in fixed aligned columns, never wrapping inside a tool name

    Examples:
      | size     |
      | 360x640  |
      | 768x1024 |
      | 1440x900 |

  # Nothing of the skills panel drops, at any size (R39, R24).
  @s85
  # Skills panel 4
  Scenario: Skills panel 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                     |
      | 360x640  | skills panel's programming-language tiles |
      | 360x640  | skills panel's field rows                 |
      | 360x640  | skills panel's spoken languages           |
      | 768x1024 | skills panel's spoken languages           |
