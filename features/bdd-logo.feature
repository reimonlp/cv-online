# mutation-stamp: sha256=4603764bc2c84d104948e942cfb3ad5639cbe0cdd637b34d04712eb17fabfcb5
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T17:10:49.870502767Z","feature_name":"bdd-pipeline logo","feature_path":"features/bdd-logo.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:d693feae36b64b72cae28228e76950dfa589a11a8e7d4685c33e7bd95184a6c2","scenarios":[{"index":0,"name":"bdd-pipeline logo 1","scenario_hash":"a5e59efae6f8fa0def3d8b3fef27dfb86d7da2eab9d5d90a390531e18b7cc582","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":1,"name":"bdd-pipeline logo 2","scenario_hash":"292f4438c2e50722d7c78971a18e0a3e48326d2add41a11be7729ded658563bd","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":3,"name":"bdd-pipeline logo 4","scenario_hash":"37dffa1252d4aee2526346e86ba5564737bcd47e557a200d52a745fc72bb6704","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":4,"name":"bdd-pipeline logo 5","scenario_hash":"ebd425e361301769072c19b12302e6e2e42f26b1f4845d1676ce3067ecdf9d28","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":5,"name":"bdd-pipeline logo 6","scenario_hash":"f2dabbf84854ca070424cfdd87e4027e24ed49f7b8c11916b035c034476ccf94","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":6,"name":"bdd-pipeline logo 7","scenario_hash":"694de539009a677ba252258077e3cec294898c6829f0b128a22dc45f8a083812","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":8,"name":"bdd-pipeline logo 9","scenario_hash":"55c0932b9141c4c54d630fc6b7b834c12dff03a89787a24c971ff7c04d617dcc","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":9,"name":"bdd-pipeline logo 10","scenario_hash":"8fae353f42eddacb14a83f691f2ba9bc60d77bd7196d1e8fad3adee40f7bf206","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":10,"name":"bdd-pipeline logo 11","scenario_hash":"2878041ded52157433425e8486ef724e9f79d88d94caef86ba49993cd4ed7d6e","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":11,"name":"bdd-pipeline logo 12","scenario_hash":"221b59739a218cebea7da59ece48090adf59f68c24163c0c28727cbd9df64a05","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":13,"name":"bdd-pipeline logo 14","scenario_hash":"46d5ec967e2170bcd6e9138c5d0bbf1e58ba6306b98073906fcd9aadb469677a","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":15,"name":"bdd-pipeline logo 16","scenario_hash":"6eef93a960be698c9165bec424b5432c88631d644aaa821b2acfed1bc38a6c47","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":16,"name":"bdd-pipeline logo 17","scenario_hash":"13372baea989f3e1f32b6a80d00c5f1015b32c8dd17e1969f45705ae9c2694a5","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":17,"name":"bdd-pipeline logo 18","scenario_hash":"a5c24027e123fe8bb00ed0cb68077e3c13dcc06f4d19fad33fec4449a9186f6b","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":19,"name":"bdd-pipeline logo 20","scenario_hash":"5ca6695e57e545b70934691d31e639ed37b6962240595db3e674711b7a837af1","mutation_count":11,"result":{"Total":11,"Killed":11,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"},{"index":20,"name":"bdd-pipeline logo 21","scenario_hash":"d3c5577db20af6d7e957d2620fe4b39458d1bd1def3c05feb6be94e2c8569100","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T17:10:49.870502767Z"}]}
# acceptance-mutation-manifest-end

Feature: bdd-pipeline logo

  # The bdd-pipeline panel shows the logo above its title as its insignia, named "bdd-pipeline" in both languages: a name, not translated (R40, R1).
  @s2 @s88 @s91
  # bdd-pipeline logo 1
  Scenario: bdd-pipeline logo 1
    Given I open the portfolio in <language>
    Then the bdd-pipeline insignia sits above the bdd-pipeline panel's title
    And the bdd-pipeline insignia is named "bdd-pipeline"

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The projects built with the pipeline carry the built-with mark at the end of their title (inside the emphasised last line when the title has one), and the site itself carries it as its quality seal at the bottom right of the hero, not of Contacto; its name and tooltip are in the page language (R40).
  @s2 @s87 @s88 @s92 @s99
  # bdd-pipeline logo 2
  Scenario: bdd-pipeline logo 2
    Given I open the portfolio in <language>
    Then the built-with mark of the <panel> panel sits <place>
    And the built-with mark of the <panel> panel is named "<name>" with the same tooltip

    Examples:
      | language | panel                   | place                   | name                        |
      | Spanish  | Tareas Hogar            | at the end of its title | Construido con bdd-pipeline |
      | English  | Tareas Hogar            | at the end of its title | Built with bdd-pipeline     |
      | Spanish  | Mate, Tinta y Disparate | at the end of its title | Construido con bdd-pipeline |
      | English  | Mate, Tinta y Disparate | at the end of its title | Built with bdd-pipeline     |
      | Spanish  | Germinator              | at the end of its title | Construido con bdd-pipeline |
      | English  | Germinator              | at the end of its title | Built with bdd-pipeline     |
      | Spanish  | hero                    | at its bottom right     | Construido con bdd-pipeline |
      | English  | hero                    | at its bottom right     | Built with bdd-pipeline     |

  # No other panel carries the mark: the four of the rule above and nothing else, so Contacto carries none (R40).
  @s92 @s99
  # bdd-pipeline logo 3
  Scenario: bdd-pipeline logo 3
    Given I open the portfolio with no stored language
    Then the page carries 4 built-with marks

  # At every size the insignia is 120px from 768px wide up and 72px on phones, every project mark is 28px, and the hero's quality seal is 72px on desktops and tablets and 56px on phones: the logos never drop and are never under 16px (R40, R24).
  @s89 @s91 @s92 @s94 @s96 @s99
  # bdd-pipeline logo 4
  Scenario: bdd-pipeline logo 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline insignia is shown <insignia>px wide
    And every built-with mark of a project panel is shown 28px wide
    And the built-with mark of the hero panel is shown <seal>px wide

    Examples:
      | size      | insignia | seal |
      | 360x640   | 72       | 56   |
      | 390x844   | 72       | 56   |
      | 768x1024  | 120      | 72   |
      | 1024x768  | 120      | 72   |
      | 1280x720  | 120      | 72   |
      | 1366x768  | 120      | 72   |
      | 1440x900  | 120      | 72   |
      | 1920x1080 | 120      | 72   |
      | 844x390   | 120      | 72   |

  # In the dark theme every place of a logo is dark, so every logo shows the light plate; the plate column stays for the Gherkin mutation (R40, R20).
  @s90 @s99
  # bdd-pipeline logo 5
  Scenario: bdd-pipeline logo 5
    Given I open the portfolio with no stored language
    Then the <logo> shows the <plate> plate

    Examples:
      | logo                                                 | plate |
      | bdd-pipeline insignia                                | light |
      | built-with mark of the Tareas Hogar panel            | light |
      | built-with mark of the Mate, Tinta y Disparate panel | light |
      | built-with mark of the Germinator panel              | light |
      | built-with mark of the hero panel                    | light |

  # Switching to the light theme swaps only the hero's quality seal, whose background turns light, to the dark plate, at once; the project panels stay dark and keep the light plate (R40, R19, R20).
  @s90 @s99
  # bdd-pipeline logo 6
  Scenario: bdd-pipeline logo 6
    Given I open the portfolio with no stored language
    When I activate the theme toggle
    Then the <logo> shows the <plate> plate

    Examples:
      | logo                                                 | plate |
      | bdd-pipeline insignia                                | light |
      | built-with mark of the Tareas Hogar panel            | light |
      | built-with mark of the Mate, Tinta y Disparate panel | light |
      | built-with mark of the Germinator panel              | light |
      | built-with mark of the hero panel                    | dark  |

  # The printed background is light, so every logo prints, with the dark plate (R40, R7).
  @s90 @s95
  # bdd-pipeline logo 7
  Scenario: bdd-pipeline logo 7
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <logo> is printed with the dark plate

    Examples:
      | logo                                                 |
      | bdd-pipeline insignia                                |
      | built-with mark of the Tareas Hogar panel            |
      | built-with mark of the Mate, Tinta y Disparate panel |
      | built-with mark of the Germinator panel              |
      | built-with mark of the hero panel                    |

  # The logos are not links and are not enlarged (R40, R5, R17).
  @s93
  # bdd-pipeline logo 8
  Scenario: bdd-pipeline logo 8
    Given I open the portfolio with no stored language
    Then no bdd-pipeline logo is a link or inside one
    And no bdd-pipeline logo is a button that enlarges it

  # Screen readers get the insignia and every mark with their names at every size (R40, R25).
  @s94 @s97 @s99
  # bdd-pipeline logo 9
  Scenario: bdd-pipeline logo 9
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get the bdd-pipeline insignia as "bdd-pipeline" and every built-with mark as "<name>"

    Examples:
      | size      | language | name                        |
      | 360x640   | Spanish  | Construido con bdd-pipeline |
      | 390x844   | English  | Built with bdd-pipeline     |
      | 768x1024  | Spanish  | Construido con bdd-pipeline |
      | 1024x768  | English  | Built with bdd-pipeline     |
      | 1280x720  | Spanish  | Construido con bdd-pipeline |
      | 1366x768  | English  | Built with bdd-pipeline     |
      | 1440x900  | Spanish  | Construido con bdd-pipeline |
      | 1920x1080 | English  | Built with bdd-pipeline     |
      | 844x390   | Spanish  | Construido con bdd-pipeline |

  # The bdd-pipeline lead no longer lists the projects it drives, and Mate says nothing of being built with bdd-pipeline: the lead is the exact text (R40, R34, R35).
  @s65 @s71 @s94 @s98
  # bdd-pipeline logo 10
  Scenario: bdd-pipeline logo 10
    Given I open the portfolio in <language>
    Then the <panel> panel's lead reads "<lead>"

    Examples:
      | language | panel        | lead |
      | Spanish  | bdd-pipeline | Diseñé y construí una CLI en TypeScript que somete cada cambio a pasos fijos: el requisito se escribe como escenario, después el código, y nada avanza hasta que los tests, con mutation testing incluido, lo prueban. |
      | English  | bdd-pipeline | I designed and built a TypeScript CLI that puts every change through fixed steps: the requirement is written as a scenario, then the code, and nothing advances until the tests, mutation testing included, prove it. |

  # Both plates are self-hosted files shipped with the site (R40, R8, §7).
  @s89
  # bdd-pipeline logo 11
  Scenario: bdd-pipeline logo 11
    Given I build the portfolio
    Then dist/ ships <file>

    Examples:
      | file                           |
      | assets/site/bdd-logo.svg       |
      | assets/site/bdd-logo-light.svg |

  # The quality seal is 72px above 600px wide and 56px at 600px and below (R40).
  @s99
  # bdd-pipeline logo 12
  Scenario: bdd-pipeline logo 12
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the built-with mark of the hero panel is shown <seal>px wide

    Examples:
      | size    | seal |
      | 600x900 | 56   |
      | 601x900 | 72   |

  # The quality seal casts a soft drop shadow on screen and prints without it (R40, R7).
  @s95 @s99
  # bdd-pipeline logo 13
  Scenario: bdd-pipeline logo 13
    Given I open the portfolio with no stored language
    Then the built-with mark of the hero panel casts a soft shadow
    When I print the portfolio
    Then the built-with mark of the hero panel casts no shadow

  # At every size the quality seal sits clear of the hero's texts and buttons (R40, R14).
  @s2 @s99
  # bdd-pipeline logo 14
  Scenario: bdd-pipeline logo 14
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the built-with mark of the hero panel sits clear of every text and button of the hero

    Examples:
      | size      | language |
      | 360x640   | Spanish  |
      | 390x844   | English  |
      | 768x1024  | Spanish  |
      | 1024x768  | English  |
      | 1280x720  | Spanish  |
      | 1366x768  | English  |
      | 1440x900  | Spanish  |
      | 1920x1080 | English  |
      | 844x390   | Spanish  |
      | 844x390   | English  |
      | 1280x720  | English  |

  # The bdd-pipeline panel takes the logo's ground in both themes: slate with a slate glow, the panel staying dark (R40, R20).
  @s101
  # bdd-pipeline logo 15
  Scenario: bdd-pipeline logo 15
    Given I open the portfolio with no stored language
    Then the bdd-pipeline panel's ground is the slate #020617 with a #1e293b glow in both themes

  # The emerald accent of the logo marks the title's emphasised word, the chips, the terminal prompt and cursor, and the narration (R40).
  @s101
  # bdd-pipeline logo 16
  Scenario: bdd-pipeline logo 16
    Given I open the portfolio with no stored language
    Then the <part> of the bdd-pipeline panel is marked in the emerald #34d399

    Examples:
      | part                         |
      | emphasised word of the title |
      | chips                        |
      | terminal prompt              |
      | terminal cursor              |
      | narration                    |

  # Each role's gate lights in the colour of its state, and its stretch of the line takes the same colour: white while it works, red when it fails, amber when it asks me or a stronger model takes over, emerald when it passes (R40, R22).
  @s100 @s101
  # bdd-pipeline logo 17
  Scenario: bdd-pipeline logo 17
    Given I open the portfolio with no stored language
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays until a role's gate is <state>
    Then that gate's light is <light>
    And that gate's stretch of the line is <line>

    Examples:
      | state                       | light         | line    |
      | working                     | pulsing white | white   |
      | failed                      | red           | red     |
      | asking me                   | amber         | amber   |
      | handed to a stronger model  | amber         | amber   |
      | passed                      | emerald       | emerald |

  # Each gate is the logo's plate in small, a 16px rounded square: the light plate with an emerald light once it passed, the dark plate with a pulsing white light while the role works, and the dark plate with a dim light before the role runs (R40).
  @s100 @s101
  # bdd-pipeline logo 18
  Scenario: bdd-pipeline logo 18
    Given I open the portfolio with no stored language
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays until a role's gate is <state>
    Then that gate is the logo's <plate> plate in small, a 16px rounded square
    And that gate's light is <light>

    Examples:
      | state          | plate | light         |
      | passed         | light | emerald       |
      | working        | dark  | pulsing white |
      | waiting to run | dark  | dim           |

  # The phase numbers sit on the logo's dark plate, and the ghost "Given When Then" is drawn in outline, like the logo's stroked letters (R40).
  @s101
  # bdd-pipeline logo 19
  Scenario: bdd-pipeline logo 19
    Given I open the portfolio with no stored language
    Then the phase numbers of the bdd-pipeline case sit on the logo's dark plate #0f172a
    And the ghost "Given When Then" of the bdd-pipeline panel is drawn in outline

  # Every text of the bdd-pipeline panel reaches 4.5 to 1 against the plate or ground behind it, in both themes (R40, R11, R20).
  @s102
  # bdd-pipeline logo 20
  Scenario: bdd-pipeline logo 20
    Given I open the portfolio with no stored language
    Then the <text> of the bdd-pipeline panel reaches 4.5 to 1 against what is behind it in both themes

    Examples:
      | text                         |
      | label                        |
      | title                        |
      | emphasised word of the title |
      | lead                         |
      | chips                        |
      | role names                   |
      | role descriptions            |
      | narration                    |
      | terminal prompt              |
      | terminal commands            |
      | phase numbers                |

  # A state is never told by the colour of its gate alone: the role chip keeps its mark, which reaches 4.5 to 1 too (R40, R22, R11).
  @s102
  # bdd-pipeline logo 21
  Scenario: bdd-pipeline logo 21
    Given I open the portfolio with no stored language
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays until a role's gate is <state>
    Then the role chip of that gate ends in "<mark>"
    And the mark of that role chip reaches 4.5 to 1 against what is behind it in both themes

    Examples:
      | state                      | mark |
      | passed                     | ✓    |
      | failed                     | ✗↺   |
      | asking me                  | ?    |
      | handed to a stronger model | ⇧    |
