# mutation-stamp: sha256=01dd4f7c728c611d284b5d1db7a7628078010c18ef1a277717b9298f1512b53a
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:52:29.202564786Z","feature_name":"Android phone","feature_path":"features/android-phone.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:5b4a002ed75be82c7f16e889670f39d1eebb8b360966ca7045c169b16d71ea82","scenarios":[{"index":0,"name":"Android phone 1","scenario_hash":"628acb668d2f3b484355e9ce2af7417cb71b3566c590a9c2d28ce63cbc199a12","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:52:29.202564786Z"},{"index":1,"name":"Android phone 2","scenario_hash":"cd595410d883b9d897aaace66cb9aebf7167b2c643a30d1e0e308f6eabcbe520","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":2,"name":"Android phone 3","scenario_hash":"3fa5493f2356eb42d1c7e3516ac9d5cb95e2eef13c6a114f083856bd46aae86e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":3,"name":"Android phone 4","scenario_hash":"a624daffe42c7dd7430901ef85ad19d646381986df6dba193508e1c039b239df","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":4,"name":"Android phone 5","scenario_hash":"f88c5e7f379ff29458d884155995c6a0f233015a354fdd2b088174080c45a75b","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":5,"name":"Android phone 6","scenario_hash":"ad61cefdfa6084904389cb23110bf2c87ae76b19cf16ea501880baa0eeeba865","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":6,"name":"Android phone 7","scenario_hash":"274f33342ebad390609fcdc4ec1b94c167e97b48061437e11359edb5bce2f8df","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":7,"name":"Android phone 8","scenario_hash":"aaa2ec3b1bc25558eec60e8b76ca599c3368a01706ce7f541d43d9f67be83abd","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"},{"index":8,"name":"Android phone 9","scenario_hash":"7bfa9d8b432f2fe2fdada33be7eacb40fa2886d907fbd3ebf509ab611d46d827","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:18:05.557501541Z"}]}
# acceptance-mutation-manifest-end

Feature: Android phone

  # Every phone capture on the site is shown in the one simulated Android phone: Mate, Tinta y Disparate's phone version, the three Tareas Hogar captures, the two Menú captures, the six Germinator captures and reiBOT's conversation, and no other phone mockup exists (R45).
  @s3 @s4 @s5 @s55 @s74 @s75
  # Android phone 1
  Scenario: Android phone 1
    Given I open the portfolio with no stored language
    Then the page has 13 Android phones
    And the <panel> panel shows <count> Android phones

    Examples:
      | panel                   | count |
      | Mate, Tinta y Disparate | 1     |
      | Tareas Hogar            | 3     |
      | Menú                    | 2     |
      | Germinator              | 6     |
      | reiBOT                  | 1     |

  # A phone is not a window: from top to bottom it has a thin bezel, a status bar with a fixed time, signal, wifi and battery and a punch-hole camera in the middle, Chrome's address pill only for a website, the screen and a gesture bar, and no window header or controls (R45, R43).
  @s63 @s74 @s76
  # Android phone 2
  Scenario: Android phone 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every Android phone of the <panel> panel has, from top to bottom, exactly "<parts>"

    Examples:
      | size     | panel                   | parts                                                |
      | 1440x900 | Mate, Tinta y Disparate | bezel, status bar, address pill, screen, gesture bar |
      | 1440x900 | Tareas Hogar            | bezel, status bar, screen, gesture bar               |
      | 1440x900 | Germinator              | bezel, status bar, screen, gesture bar               |
      | 1440x900 | reiBOT                  | bezel, status bar, screen, gesture bar               |
      | 390x844  | Mate, Tinta y Disparate | bezel, status bar, address pill, screen, gesture bar |
      | 390x844  | Germinator              | bezel, status bar, screen, gesture bar               |

  # The status bar shows a fixed time, signal, wifi and battery, with a punch-hole camera in the middle (R45).
  @s76
  # Android phone 3
  Scenario: Android phone 3
    Given I open the portfolio with no stored language
    Then the status bar of every Android phone of the <panel> panel shows a fixed time, signal, wifi and battery, with a punch-hole camera in the middle

    Examples:
      | panel                   |
      | Mate, Tinta y Disparate |
      | Tareas Hogar            |
      | Germinator              |
      | reiBOT                  |

  # Mate, Tinta y Disparate's phone is a website, so its address pill reads disparate.com.ar, not translated, in both languages (R45, R1).
  @s7 @s35 @s76
  # Android phone 4
  Scenario: Android phone 4
    Given I open the portfolio in <language>
    Then the address pill of the Mate, Tinta y Disparate phone reads "disparate.com.ar"

    Examples:
      | language |
      | Spanish  |
      | English  |

  # Every measure of the phone is in em of one font size that follows the phone's width with container query units, clamped; none is in px, and the screen's corners are rounded (R45).
  @s77
  # Android phone 5
  Scenario: Android phone 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every measure of the Android phones of the <panel> panel is in em of one font size that follows the phone's width with container query units, clamped
    And the screen of every Android phone of the <panel> panel has rounded corners

    Examples:
      | size     | panel                   |
      | 1440x900 | Mate, Tinta y Disparate |
      | 360x640  | Mate, Tinta y Disparate |
      | 768x1024 | Tareas Hogar            |
      | 390x844  | Germinator              |
      | 1440x900 | reiBOT                  |

  # A phone has a phone's proportions at every size: its screen is about 9:19.5, never a wide or squat box, and the capture fills it from the top (R45).
  @s78
  # Android phone 6
  Scenario: Android phone 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the screen of every Android phone of the <panel> panel is about 9:19.5
    And the capture fills the screen of every Android phone of the <panel> panel from the top

    Examples:
      | size      | panel                   |
      | 1440x900  | Mate, Tinta y Disparate |
      | 390x844   | Mate, Tinta y Disparate |
      | 1280x720  | Tareas Hogar            |
      | 768x1024  | Tareas Hogar            |
      | 360x640   | Germinator              |
      | 1920x1080 | Germinator              |
      | 844x390   | Germinator              |

  # The viewer still shows the whole capture of a phone (R45, R17).
  @s78
  # Android phone 7
  Scenario: Android phone 7
    Given I open the portfolio with no stored language
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x

    Examples:
      | screenshot                                                            |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima |
      | Clima en vivo: temperatura, humedad, VPD y gráfico                    |

  # The status bar, the address pill and the gesture bar are decoration, hidden from screen readers; a capture that is a screenshot button stays a button with its description, inside the screen (R45, R25, R17).
  @s28 @s79
  # Android phone 8
  Scenario: Android phone 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the status bar, the address pill and the gesture bar of every Android phone of the <panel> panel are hidden from screen readers
    And the <panel> panel has <count> screenshot buttons inside the screens of its Android phones

    Examples:
      | size     | panel                   | count |
      | 1440x900 | Mate, Tinta y Disparate | 0     |
      | 1440x900 | Tareas Hogar            | 3     |
      | 390x844  | Tareas Hogar            | 3     |
      | 1440x900 | Germinator              | 6     |
      | 360x640  | Germinator              | 6     |

  # An Android phone prints as on screen (R45, R7).
  @s13 @s79
  # Android phone 9
  Scenario: Android phone 9
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the Android phones of the <panel> panel are printed as on screen

    Examples:
      | panel                   |
      | Mate, Tinta y Disparate |
      | Tareas Hogar            |
      | Germinator              |
      | reiBOT                  |
