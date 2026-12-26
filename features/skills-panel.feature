# mutation-stamp: sha256=d2c2d9e86e0930a20a76a23958fc3227eea30dbc74918e50e251c2550b467a84
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:07:46.950512321Z","feature_name":"Skills panel","feature_path":"features/skills-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:fece9dabfdcb53398ded6249e8b411b69772402b10b30d1c68e41c9fc06939ca","scenarios":[{"index":0,"name":"Skills panel 1","scenario_hash":"eb11528bee1c9cc7c5845a1c8c478f84541906595c3ca61e52f1295b8c254705","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:28:49.086370388Z"},{"index":2,"name":"Skills panel 3","scenario_hash":"d6ae0f0999376e1172e04e9ea0bee01dafbe0a320e15bd63243e53db480e278a","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:28:49.086370388Z"},{"index":3,"name":"Skills panel 4","scenario_hash":"ef52e4c8563e218e341f300a3d671c184c0ef236950544afae57aed220bb540e","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:28:49.086370388Z"}]}
# acceptance-mutation-manifest-end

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

  # A logo alone does not say which language it is: each one has its name in view at every size, under the logo from 720px wide and beside it below (R39).
  @s85
  # Skills panel 5
  Scenario: Skills panel 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every programming language of the skills panel shows its logo and, <place> it, its name

    Examples:
      | size     | place  |
      | 360x640  | beside |
      | 390x844  | beside |
      | 719x900  | beside |
      | 720x900  | under  |
      | 768x1024 | under  |
      | 1440x900 | under  |

  # Below 720px the languages line up with the tools under them (R39).
  @s85
  # Skills panel 6
  Scenario: Skills panel 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the programming languages of the skills panel sit in the three columns of its tools

    Examples:
      | size    |
      | 360x640 |
      | 719x900 |
