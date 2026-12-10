Feature: bdd-pipeline panel

  # The panel links its public repository, shown without the scheme, in a new tab without access to the opener; the address is not translated (R44, R5).
  @s11 @s69 @s70
  # bdd-pipeline panel 1
  Scenario: bdd-pipeline panel 1
    Given I open the portfolio in <language>
    Then the bdd-pipeline panel's repository link reads "github.com/reimonlp/bdd-pipeline"
    And the bdd-pipeline panel links to https://github.com/reimonlp/bdd-pipeline in a new tab without access to the opener

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The repository link sits under the lead and before the case, at every size, the short phone with the insignia beside the title included (R44).
  @s70 @s73
  # bdd-pipeline panel 2
  Scenario: bdd-pipeline panel 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline repository link sits under the lead and before the case

    Examples:
      | size     |
      | 1440x900 |
      | 768x1024 |
      | 390x844  |
      | 360x640  |

  # The repository link never drops (R44, R24).
  @s25 @s70
  # bdd-pipeline panel 3
  Scenario: bdd-pipeline panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline repository link is shown

    Examples:
      | size      |
      | 360x640   |
      | 390x844   |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |
      | 844x390   |

  # The terminal is gone: the panel has no terminal window, and nothing it shows, prints or gives screen readers names a terminal, in either language (R44, R7, R24, R25).
  @s69 @s71
  # bdd-pipeline panel 4
  Scenario: bdd-pipeline panel 4
    Given I open the portfolio with no stored language
    Then the bdd-pipeline panel has no terminal window
    And no text of the bdd-pipeline panel names a terminal, in either language, on screen, in print or for screen readers

  # The CV's bdd-pipeline entry gains the sentence of the lead on the estimate per role and the reopen of the chain (R42).
  @s58 @s61
  # bdd-pipeline panel 5
  Scenario: bdd-pipeline panel 5
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html names "<claim>"

    Examples:
      | claim            |
      | por rol          |
      | reabre la cadena |

  # The CV's bdd-pipeline entry shows its repository as text in the mono-link style of the fan controller's repository, and cv.pdf says the same in two A4 pages (R42).
  @s58 @s61
  # bdd-pipeline panel 6
  Scenario: bdd-pipeline panel 6
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html shows the repository "github.com/reimonlp/bdd-pipeline" as the fan controller entry shows its own
    And cv.pdf says what the bdd-pipeline entry of cv.html says
    And cv.pdf is two A4 pages
