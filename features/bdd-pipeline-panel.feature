# mutation-stamp: sha256=13c397ce67523c9b51449732dbe64927aa73e378d62e8a6f1a1ac0b06bd27cab
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T21:51:19.309908334Z","feature_name":"bdd-pipeline panel","feature_path":"features/bdd-pipeline-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:dd94638be8717d6de07a03cb83e3411363f05595f3111ee2c2872660f2ee5634","scenarios":[{"index":0,"name":"bdd-pipeline panel 1","scenario_hash":"9fb122ffe98c37e84202229a4d63c3a36784568263d8432d540e23138756e1bc","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:51:19.309908334Z"},{"index":1,"name":"bdd-pipeline panel 2","scenario_hash":"eb27070a388402a5ef2cdc2bf6909fe146965a19aa1198cdb0409667a3d3249e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:51:19.309908334Z"},{"index":2,"name":"bdd-pipeline panel 3","scenario_hash":"8f538d2adc19127c1728a5e4b6bb31fff89e1ed51cb71cc8c30343a2d1dc60c9","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:51:19.309908334Z"},{"index":4,"name":"bdd-pipeline panel 5","scenario_hash":"04768d4d46e85e3e08eae341c31aa8bed9ef75a44def6f77fee9463151a43622","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:51:19.309908334Z"}]}
# acceptance-mutation-manifest-end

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

  # The CV's bdd-pipeline entry gains the sentences of the lead on the estimate per role, the reopen of the chain, the stacks it adapts to and the reruns of only what changed (R42).
  @s58 @s61
  # bdd-pipeline panel 5
  Scenario: bdd-pipeline panel 5
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html names "<claim>"

    Examples:
      | claim                        |
      | por rol                      |
      | reabre la cadena             |
      | TS, Flutter o Python         |
      | lo que cambió                |

  # The CV's bdd-pipeline entry shows its repository as text in the mono-link style of the fan controller's repository, and cv.pdf says the same in two A4 pages (R42).
  @s58 @s61
  # bdd-pipeline panel 6
  Scenario: bdd-pipeline panel 6
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html shows the repository "github.com/reimonlp/bdd-pipeline" as the fan controller entry shows its own
    And cv.pdf says what the bdd-pipeline entry of cv.html says
    And cv.pdf is two A4 pages
