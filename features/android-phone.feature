# mutation-stamp: sha256=2208a432cf876f1f76b7c6b23ea2050f7b59695b27c71c61a0a41f9e551198fa
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:05:07.572995766Z","feature_name":"Android phone","feature_path":"features/android-phone.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:2770c8b1dc7620ee7bdf65067569f7d6bf9d6d17eb2303ef2a3a0f2583066596","scenarios":[{"index":0,"name":"Android phone 1","scenario_hash":"e12451334c24ac0af5daa3b07715fb423d8b5104005e98f06476d5fc2b7a6abd","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":1,"name":"Android phone 2","scenario_hash":"2c1f73f4cc48496f53076577bb24200efaab0306cf43858943e6c84016f49f93","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":2,"name":"Android phone 3","scenario_hash":"29daa036e13ffaa69d5469ddd36ad1bac60e5727bc8aa0d9a460ae524263c1cb","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":3,"name":"Android phone 5","scenario_hash":"2aa522abfaee6282adae7fbb026e43f0849478d02147a6a8b0238dd9ce8322b9","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":4,"name":"Android phone 6","scenario_hash":"f3f25c3ab2c4a790ae52776baa31031d6b64ad7d6140d24969d41160a1bb3105","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":5,"name":"Android phone 7","scenario_hash":"eef7b159662164c1501ddd2fdccbdd24b40cb0c853fdceb691e737b01cc15c95","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":6,"name":"Android phone 8","scenario_hash":"c2ce21c82f7084fb814cf973cefafc01f6bb84cf7b9621baeef726b5f2703196","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"},{"index":7,"name":"Android phone 9","scenario_hash":"79b075c6253f2355389b8a085d015ba0147702c995629b2f08ed403af15b6a32","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:07.572995766Z"}]}
# acceptance-mutation-manifest-end

Feature: Android phone

  # Every phone capture of the portfolio is shown in the one simulated Android phone: the Tareas Hogar capture, the Menú capture, the Germinator capture and reiBOT's conversation; Mate, Tinta y Disparate's phone version left the site, and no other phone mockup exists (R45, R58).
  @s57 @s43 @s81
  # Android phone 1
  Scenario: Android phone 1
    Given I open the portfolio with no stored language
    Then the page has 4 Android phones
    And the <panel> panel shows <count> Android phones

    Examples:
      | panel                   | count |
      | Mate, Tinta y Disparate | 0     |
      | Tareas Hogar            | 1     |
      | Menú                    | 1     |
      | Germinator              | 1     |
      | reiBOT                  | 1     |

  # A phone is not a window: from top to bottom it has a thin bezel, a status bar with a fixed time, signal, wifi and battery and a punch-hole camera in the middle, the screen and a gesture bar, and no window header or controls; none shows Chrome's address pill, since no phone capture of the site is a website any more (R45, R43, R58).
  @s57 @s43
  # Android phone 2
  Scenario: Android phone 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every Android phone of the <panel> panel has, from top to bottom, exactly "<parts>"

    Examples:
      | size     | panel        | parts                                  |
      | 1440x900 | Tareas Hogar | bezel, status bar, screen, gesture bar |
      | 1440x900 | Menú         | bezel, status bar, screen, gesture bar |
      | 1440x900 | Germinator   | bezel, status bar, screen, gesture bar |
      | 1440x900 | reiBOT       | bezel, status bar, screen, gesture bar |
      | 390x844  | Menú         | bezel, status bar, screen, gesture bar |
      | 390x844  | Germinator   | bezel, status bar, screen, gesture bar |

  # The status bar shows a fixed time, signal, wifi and battery, with a punch-hole camera in the middle (R45).
  @s57
  # Android phone 3
  Scenario: Android phone 3
    Given I open the portfolio with no stored language
    Then the status bar of every Android phone of the <panel> panel shows a fixed time, signal, wifi and battery, with a punch-hole camera in the middle

    Examples:
      | panel        |
      | Tareas Hogar |
      | Menú         |
      | Germinator   |
      | reiBOT       |

  # Every measure of the phone is in em of one font size that follows the phone's width with container query units, clamped; none is in px, and the screen's corners are rounded (R45).
  @s57
  # Android phone 5
  Scenario: Android phone 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every measure of the Android phones of the <panel> panel is in em of one font size that follows the phone's width with container query units, clamped
    And the screen of every Android phone of the <panel> panel has rounded corners

    Examples:
      | size     | panel        |
      | 1440x900 | Menú         |
      | 360x640  | Tareas Hogar |
      | 768x1024 | Tareas Hogar |
      | 390x844  | Germinator   |
      | 1440x900 | reiBOT       |

  # A phone has a phone's proportions at every size: its screen is about 9:19.5, never a wide or squat box, and the capture fills it from the top, also where the phone grows with the panel's height (R45, R58).
  @s57 @s82
  # Android phone 6
  Scenario: Android phone 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the screen of every Android phone of the <panel> panel is about 9:19.5
    And the capture fills the screen of every Android phone of the <panel> panel from the top

    Examples:
      | size      | panel        |
      | 1440x900  | Menú         |
      | 390x844   | Menú         |
      | 1280x720  | Tareas Hogar |
      | 768x1024  | Tareas Hogar |
      | 360x640   | Germinator   |
      | 1920x1080 | Germinator   |
      | 844x390   | Germinator   |

  # The viewer still shows the whole capture of a phone (R45, R17).
  @s7 @s57
  # Android phone 7
  Scenario: Android phone 7
    Given I open the portfolio with no stored language
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x

    Examples:
      | screenshot                                                                   |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima        |
      | Receta abierta con ingredientes, porciones, carbohidratos por porción y nota |
      | Clima en vivo: temperatura, humedad, VPD y gráfico                           |

  # The status bar, the address pill and the gesture bar are decoration, hidden from screen readers; the one capture of a panel's phone is a screenshot button with its description, inside the screen, and reiBOT's conversation is not one (R45, R25, R17).
  @s7 @s57
  # Android phone 8
  Scenario: Android phone 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the status bar, the address pill and the gesture bar of every Android phone of the <panel> panel are hidden from screen readers
    And the <panel> panel has <count> screenshot buttons inside the screens of its Android phones

    Examples:
      | size     | panel        | count |
      | 1440x900 | reiBOT       | 0     |
      | 1440x900 | Tareas Hogar | 1     |
      | 390x844  | Tareas Hogar | 1     |
      | 1440x900 | Menú         | 1     |
      | 1440x900 | Germinator   | 1     |
      | 360x640  | Germinator   | 1     |

  # An Android phone prints as on screen (R45, R7).
  @s57
  # Android phone 9
  Scenario: Android phone 9
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the Android phones of the <panel> panel are printed as on screen

    Examples:
      | panel        |
      | Tareas Hogar |
      | Menú         |
      | Germinator   |
      | reiBOT       |
