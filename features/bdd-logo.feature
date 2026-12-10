# mutation-stamp: sha256=34fe10b579bf859cf7efb5db64207f8b192c0e18788bd209774b590e6bcf2f49
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T14:46:51.214497628Z","feature_name":"bdd-pipeline logo","feature_path":"features/bdd-logo.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:2ee86e5a5634e6a34aa8b64d8ece00b2a4d5bfb769661b454b5b19f23be5ba69","scenarios":[{"index":9,"name":"bdd-pipeline logo 10","scenario_hash":"8fae353f42eddacb14a83f691f2ba9bc60d77bd7196d1e8fad3adee40f7bf206","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:51.214497628Z"},{"index":0,"name":"bdd-pipeline logo 1","scenario_hash":"a5e59efae6f8fa0def3d8b3fef27dfb86d7da2eab9d5d90a390531e18b7cc582","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":1,"name":"bdd-pipeline logo 2","scenario_hash":"976bc42d6718a905b7b560a6bcd8e441410b634b4b1396c3a454f4d69c27785d","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":3,"name":"bdd-pipeline logo 4","scenario_hash":"9eeb7b9f49754470e4e681ac5a8467432f03933844d963ed74d9aa100611bbeb","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":4,"name":"bdd-pipeline logo 5","scenario_hash":"c7095c7ea071aa946aa14b2d56b3179ab3492d88a173e9411e6c6c5634227935","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":5,"name":"bdd-pipeline logo 6","scenario_hash":"d7706598ec99ac4584255c14eac0ed04f802104ce9bdce1ce005d3593f1a8405","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":6,"name":"bdd-pipeline logo 7","scenario_hash":"182a8f39fd318b7ddbbaff25d35c4fee551cca3e725b67e91e277f6d72777eea","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":8,"name":"bdd-pipeline logo 9","scenario_hash":"55c0932b9141c4c54d630fc6b7b834c12dff03a89787a24c971ff7c04d617dcc","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"},{"index":10,"name":"bdd-pipeline logo 11","scenario_hash":"2878041ded52157433425e8486ef724e9f79d88d94caef86ba49993cd4ed7d6e","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:40:29.006938925Z"}]}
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

  # The projects built with the pipeline carry the built-with mark at the end of their title (inside the emphasised last line when the title has one), and the site itself carries it at the bottom right of Contacto; its name and tooltip are in the page language (R40).
  @s87 @s88 @s92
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
      | Spanish  | contact                 | at its bottom right     | Construido con bdd-pipeline |
      | English  | contact                 | at its bottom right     | Built with bdd-pipeline     |

  # No other panel carries the mark: the four of the rule above and nothing else (R40).
  @s92
  # bdd-pipeline logo 3
  Scenario: bdd-pipeline logo 3
    Given I open the portfolio with no stored language
    Then the page carries 4 built-with marks

  # At every size the insignia is 120px from 768px wide up and 72px on phones, and every mark is 28px: the logos never drop and are never under 16px (R40, R24).
  @s89 @s91 @s92 @s94 @s96
  # bdd-pipeline logo 4
  Scenario: bdd-pipeline logo 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline insignia is shown <width>px wide
    And every built-with mark is shown 28px wide

    Examples:
      | size      | width |
      | 360x640   | 72    |
      | 390x844   | 72    |
      | 768x1024  | 120   |
      | 1024x768  | 120   |
      | 1280x720  | 120   |
      | 1366x768  | 120   |
      | 1440x900  | 120   |
      | 1920x1080 | 120   |
      | 844x390   | 120   |

  # In the dark theme every place of a logo is dark, so every logo shows the light plate; the plate column stays for the Gherkin mutation (R40, R20).
  @s90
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
      | built-with mark of the contact panel                 | light |

  # Switching to the light theme swaps only the contact mark, whose background turns light, to the dark plate, at once; the project panels stay dark and keep the light plate (R40, R19, R20).
  @s90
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
      | built-with mark of the contact panel                 | dark  |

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
      | built-with mark of the contact panel                 |

  # The logos are not links and are not enlarged (R40, R5, R17).
  @s93
  # bdd-pipeline logo 8
  Scenario: bdd-pipeline logo 8
    Given I open the portfolio with no stored language
    Then no bdd-pipeline logo is a link or inside one
    And no bdd-pipeline logo is a button that enlarges it

  # Screen readers get the insignia and every mark with their names at every size (R40, R25).
  @s94 @s97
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
