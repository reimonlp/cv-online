# mutation-stamp: sha256=764bf7d13aa534bb7a3ccae776007e98b2e18ceb4918f18b0394632dcaa026f1
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:07:41.279372014Z","feature_name":"reiBOT panel","feature_path":"features/reibot-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:1e70bce0fc145b63efc80cc050ef0401fb6df729884caf7639bb1daca71214f1","scenarios":[{"index":1,"name":"reiBOT panel 2","scenario_hash":"e587cce2add7f009d11505bb031f219d8d655142b2bd43d19ac1bc1b69c0e9b6","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:07:41.279372014Z"},{"index":6,"name":"reiBOT panel 7","scenario_hash":"f52f4c257c95494c080bf7b93eb00b8d00f1c2d0491802cc8792d90db18c8554","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:07:41.279372014Z"},{"index":0,"name":"reiBOT panel 1","scenario_hash":"9a19c2435824a79acee7a0af8682a556b459c7de73ba1558f93700218f43ae77","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T04:26:07.447100238Z"},{"index":2,"name":"reiBOT panel 3","scenario_hash":"debe52a1fbddf8bfc795b83329270c4b13bbe1005b163d95fad976c37a83c491","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T04:26:07.447100238Z"},{"index":3,"name":"reiBOT panel 4","scenario_hash":"9e0078d14bf163169fecd38db5a6be914b7a7a6784552d7e8594fab92d5fe5e3","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-18T04:26:07.447100238Z"},{"index":4,"name":"reiBOT panel 5","scenario_hash":"e341ef38abd2dced941dceaf533794d2c7bd03d05999cf07c226c4cd11f311ae","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-18T04:26:07.447100238Z"},{"index":5,"name":"reiBOT panel 6","scenario_hash":"e2f526d9093b48b55a5104b5ca2eb687faf6d4039b9a4aefb512bd5d4e212d6f","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T04:26:07.447100238Z"}]}
# acceptance-mutation-manifest-end

Feature: reiBOT panel

  # The sample conversation sits inside the site's Android phone, as WhatsApp: a header with a back arrow, an avatar, "reiBOT", "en línea" and the menu dots, the conversation, and an input bar "Mensaje" with the send button. Header and input bar reproduce the real app and stay in Spanish in both languages (R46, R1).
  @s5 @s7 @s80 @s81
  # reiBOT panel 1
  Scenario: reiBOT panel 1
    Given I open the portfolio in <language>
    Then the reiBOT phone shows, from top to bottom, its header, the sample chat and its input bar
    And the reiBOT phone's header shows a back arrow, an avatar, "reiBOT", "en línea" and the menu dots
    And the reiBOT phone's input bar reads "Mensaje" beside a send button

    Examples:
      | language |
      | Spanish  |
      | English  |

  # On tablets and desktops the phone stands in front of the bot's glowing eye, 274px wide on desktops and 196px on tablets; the panel has no feature list (R46, R45, R58).
  @s58 @s65
  # reiBOT panel 2
  Scenario: reiBOT panel 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the reiBOT phone stands in front of the bot's glowing eye
    And the reiBOT phone is shown <width>px wide
    And the reiBOT panel has no feature list

    Examples:
      | size      | width |
      | 1920x1080 | 274   |
      | 1440x900  | 274   |
      | 1024x768  | 274   |
      | 768x1024  | 196   |

  # On phones the copy keeps its place and the phone, 216px wide, rises from the panel's bottom edge, clipped by it, showing its header and the whole conversation, the quoted messages included (R46, R45).
  @s78 @s83
  # reiBOT panel 3
  Scenario: reiBOT panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the reiBOT phone is shown 216px wide
    And the reiBOT phone rises from the panel's bottom edge, clipped by it, below the copy
    And the reiBOT phone shows its header and every message of the sample chat, the quoted messages included

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # The panel stays dark, its text reaches 4.5 to 1, and it fits one screen at every size in both languages (R46, R20, R11).
  @s80
  # reiBOT panel 4
  Scenario: reiBOT panel 4
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the reiBOT panel has a dark background
    And every text of the reiBOT panel reaches 4.5 to 1 against what is behind it
    And the reiBOT panel does not overflow its screen

    Examples:
      | size      | language |
      | 360x640   | Spanish  |
      | 360x640   | English  |
      | 390x844   | English  |
      | 768x1024  | Spanish  |
      | 1024x768  | English  |
      | 1280x720  | Spanish  |
      | 1366x768  | English  |
      | 1440x900  | Spanish  |
      | 1920x1080 | English  |

  # In print the sample chat prints inside its phone, without the glowing eye, the phone's header and its input bar (R46, R7).
  @s15 @s81
  # reiBOT panel 5
  Scenario: reiBOT panel 5
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the reiBOT sample chat is printed inside its phone
    And the <piece> is not printed

    Examples:
      | piece                    |
      | reiBOT's glowing eye     |
      | reiBOT's phone header    |
      | reiBOT's phone input bar |

  # On short phones the phone runs past the panel's bottom edge, its input bar out of view, with the newest message of the sample chat in view, as WhatsApp keeps it (R46, R24).
  @s24
  # reiBOT panel 6
  Scenario: reiBOT panel 6
    Given the screen is 360x640
    And I open the portfolio in <language>
    Then the reiBOT phone runs past the panel's bottom edge, with its input bar out of view
    And the newest message of reiBOT's sample chat is in view, above the panel's bottom edge

    Examples:
      | language |
      | Spanish  |
      | English  |

  # Under its lead the panel has four chips and its one link, and no feature list (R46, R52, R58).
  @s58 @s65
  # reiBOT panel 7
  Scenario: reiBOT panel 7
    Given I open the portfolio in <language>
    Then the reiBOT panel's chips read, in order, "Node.js, Express, MongoDB, Puppeteer"
    And the reiBOT panel's only link is its detail link to reibot/

    Examples:
      | language |
      | Spanish  |
      | English  |
