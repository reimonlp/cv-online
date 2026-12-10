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

  # The text mentions the logos replace are gone: the bdd-pipeline lead no longer lists the projects it drives, and Mate no longer says it was built with bdd-pipeline (R40, R34, R35).
  @s65 @s71 @s94 @s98
  # bdd-pipeline logo 10
  Scenario: bdd-pipeline logo 10
    Given I open the portfolio in <language>
    Then the <panel> panel does not say "<text>"

    Examples:
      | language | panel                   | text                            |
      | Spanish  | bdd-pipeline            | Hoy gobierna el desarrollo      |
      | English  | bdd-pipeline            | Today it drives the development |
      | Spanish  | Mate, Tinta y Disparate | desarrollado con bdd-pipeline   |
      | English  | Mate, Tinta y Disparate | built with bdd-pipeline         |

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
