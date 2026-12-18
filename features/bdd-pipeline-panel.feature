# mutation-stamp: sha256=a5d8dc4abbab3dd1f58eb44db81cac1a9180f42ee1f79a1859306f63934191bd
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T01:29:13.399183851Z","feature_name":"bdd-pipeline panel","feature_path":"features/bdd-pipeline-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:35474805e47dd75afc865e26fff1b4cc932ca0ccb4d7d2358e0f6eede3aac647","scenarios":[{"index":0,"name":"bdd-pipeline panel 1","scenario_hash":"ce198b971f3a3a0298adb2ee3bb078a31a170f3d359d454a515a8c80be6c7040","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":1,"name":"bdd-pipeline panel 2","scenario_hash":"bdb92900918d78bbdc807f126579274974c5d90ea7d767e84e6a7bea447d069c","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":2,"name":"bdd-pipeline panel 3","scenario_hash":"a567799b1aa138c315c7759f3e7e3831ec2af00d0f477cdd1526e0701bc45672","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":4,"name":"bdd-pipeline panel 5","scenario_hash":"dadb3a3ff0d691ac06abc9914b6f47e2d1da4445f6eda14f508c5a8adc804862","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":6,"name":"bdd-pipeline panel 7","scenario_hash":"ac121458f3973c78d55f01cbfe7cf711750314cb585339389d5ad807bbf6b351","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":8,"name":"bdd-pipeline panel 9","scenario_hash":"03d36128776ba3a464f02e8b8c1e8409f12e89163c66c6b4ecc1c00c9e8a84cc","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"},{"index":10,"name":"bdd-pipeline panel 11","scenario_hash":"ca98dc50a09205222577eeea463c7d31158b4fb5a7a7bbeb1c074b543ef4e393","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T14:25:49.293853147Z"}]}
# acceptance-mutation-manifest-end

Feature: bdd-pipeline panel

  # The panel does not link its repository: no link of it leads outside the site, and no text of it names the repository address; the project page links it (R44, R48, R5).
  @s38
  # bdd-pipeline panel 1
  Scenario: bdd-pipeline panel 1
    Given I open the portfolio in <language>
    Then no link of the bdd-pipeline panel leads outside the site
    And no text of the bdd-pipeline panel names github.com/reimonlp/bdd-pipeline

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The detail link sits under the lead and before the case at every size, the short phone with the insignia beside the title included (R44, R40).
  @s9 @s12 @s13
  # bdd-pipeline panel 2
  Scenario: bdd-pipeline panel 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline detail link sits under the lead and before the case

    Examples:
      | size     |
      | 1440x900 |
      | 768x1024 |
      | 390x844  |
      | 360x640  |

  # The detail link never drops and has a touch target of at least 44 by 44 pixels (R44, R24, R10).
  @s12 @s13
  # bdd-pipeline panel 3
  Scenario: bdd-pipeline panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline detail link is shown
    And the bdd-pipeline detail link has a touch target of at least 44 by 44 pixels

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

  # The CV's bdd-pipeline entry keeps the estimate per role and the reopen of the chain, even though the panel's lead no longer says them, and names the stacks it adapts to and the reruns of only what changed (R42, R44).
  @s58 @s61 @s10
  # bdd-pipeline panel 5
  Scenario: bdd-pipeline panel 5
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html names "<claim>"

    Examples:
      | claim                |
      | por rol              |
      | reabre la cadena     |
      | TS, Flutter o Python |
      | lo que cambió        |

  # The CV's bdd-pipeline entry shows its repository as text in the mono-link style of the fan controller's repository, and cv.pdf says the same in two A4 pages (R42).
  @s58 @s61
  # bdd-pipeline panel 6
  Scenario: bdd-pipeline panel 6
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html shows the repository "github.com/reimonlp/bdd-pipeline" as the fan controller entry shows its own
    And cv.pdf says what the bdd-pipeline entry of cv.html says
    And cv.pdf is two A4 pages

  # The panel's one link reads "Ver el proyecto en detalle →" / "See the project in detail →": a plain link to bdd-pipeline/ that opens in the same tab (R44, R48).
  @s3 @s12
  # bdd-pipeline panel 7
  Scenario: bdd-pipeline panel 7
    Given I open the portfolio in <language>
    Then the bdd-pipeline panel's detail link reads "<text>"
    And the bdd-pipeline panel's detail link is a plain link to bdd-pipeline/ that opens in the same tab

    Examples:
      | language | text                         |
      | Spanish  | Ver el proyecto en detalle → |
      | English  | See the project in detail →  |

  # The detail link leads inside the site, so the page has 8 links that lead outside it (R5, R44, R50).
  @s4 @s12
  # bdd-pipeline panel 8
  Scenario: bdd-pipeline panel 8
    Given I open the portfolio with no stored language
    Then the page has 8 links that lead outside the site
    And the bdd-pipeline panel's detail link leads inside the site

  # The detail link is the panel's one call to action: drawn as a button filled with the panel's emerald, with dark text that reaches 4.5 to 1 on it (R44, R40, R11).
  @s39
  # bdd-pipeline panel 9
  Scenario: bdd-pipeline panel 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the bdd-pipeline panel's detail link is drawn as a button filled with the emerald #34d399
    And the text of the bdd-pipeline panel's detail link is dark and reaches 4.5 to 1 on that fill

    Examples:
      | size     |
      | 1440x900 |
      | 390x844  |

  # The panel prints the link to its detail page (R7, R44).
  @s8 @s12
  # bdd-pipeline panel 10
  Scenario: bdd-pipeline panel 10
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the bdd-pipeline detail link is printed

  # Following the detail link opens the bdd-pipeline project page in the language of the portfolio (R44, R48).
  @s12 @s17
  # bdd-pipeline panel 11
  Scenario: bdd-pipeline panel 11
    Given I open the portfolio in <language>
    When I activate the bdd-pipeline panel's detail link
    Then the bdd-pipeline project page is open in the same tab
    And the bdd-pipeline project page is in <language>

    Examples:
      | language |
      | Spanish  |
      | English  |
