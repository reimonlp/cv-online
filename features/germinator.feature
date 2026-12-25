# mutation-stamp: sha256=0f14d6bff5fb34ac78624eaf0cfb6e34c3b871c29d89d466dbc350e571c55236
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T22:49:50.018829183Z","feature_name":"Germinator","feature_path":"features/germinator.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c999be65de255d2d77053f302198f2c7dc2933a8c0f21d1dacec119a31d01bbc","scenarios":[{"index":0,"name":"Germinator 1","scenario_hash":"aa08956c9d199dbfd0e03578ac0158717741bee3e322d3992f51fdc64f030d70","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":1,"name":"Germinator 2","scenario_hash":"3524e39fe890e62ae3840ca21874a1b02aeab011dbb6f44b6f5c3a73f3a6e11d","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":2,"name":"Germinator 3","scenario_hash":"3f407b6a3fa1734960458daaff5e314d895e58919abb33b289a3300982288e42","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":4,"name":"Germinator 5","scenario_hash":"07c7d4120b2f34df08980c05ec19c226cbba806dbb40a8c96376043cba80b492","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":5,"name":"Germinator 6","scenario_hash":"0f0178beb4682f2e94d452fbed85c747c2388d3f94d8e488eca439ff7448a322","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":6,"name":"Germinator 7","scenario_hash":"6dceceb973beca3c96d1a17d0809fc8fb41a84fb040975d53869f35c025cc076","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"},{"index":8,"name":"Germinator 9","scenario_hash":"a422136b207569c696fb66d9bf623c450556407e5531a8a7feadbbbf38310944","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:49:50.018829183Z"}]}
# acceptance-mutation-manifest-end

Feature: Germinator

  # The panel shows one phone capture, the live climate, still: it never alternates, fades or pauses, with or without reduced motion; the other five captures of the app are on the project page (R21, R23, R58).
  @s9 @s10
  # Germinator 1
  Scenario: Germinator 1
    Given reduced motion is <reduced_motion>
    And I open the portfolio with no stored language
    Then the Germinator panel shows only the phone capture "Clima en vivo: temperatura, humedad, VPD y gráfico"
    And no Germinator capture alternates, fades or pauses

    Examples:
      | reduced_motion |
      | off            |
      | on             |

  # The capture is a screenshot button, reached with Tab, opening the viewer (R23, R17).
  @s9
  # Germinator 2
  Scenario: Germinator 2
    Given I open the portfolio in <language>
    Then Germinator capture 1 in Tab order is the screenshot "<screenshot>"
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x

    Examples:
      | language | screenshot                                         |
      | Spanish  | Clima en vivo: temperatura, humedad, VPD y gráfico |
      | English  | Live climate: temperature, humidity, VPD and chart |

  # The capture shows still at every screen size (R23).
  @s9
  # Germinator 3
  Scenario: Germinator 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Germinator panel shows only the phone capture "Clima en vivo: temperatura, humedad, VPD y gráfico"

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

  # In print the capture prints, still (R23, R7).
  @s9
  # Germinator 4
  Scenario: Germinator 4
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the Germinator capture is printed

  # Three spec rows, each a key and a value in monospace, in order: control, hub and access (R41).
  @s49 @s50
  # Germinator 5
  Scenario: Germinator 5
    Given I open the portfolio in <language>
    Then the Germinator panel has 3 spec rows
    And spec row <position> of the Germinator panel reads "<key>" with "<value>" in monospace

    Examples:
      | language | position | key     | value                        |
      | Spanish  | 1        | Control | ESP32-C3 · firmware C++      |
      | Spanish  | 2        | Central | Moto E5 · Arch Linux ARM     |
      | Spanish  | 3        | Acceso  | Web app · Tailscale · Gemini |
      | English  | 2        | Hub     | Moto E5 · Arch Linux ARM     |
      | English  | 3        | Access  | Web app · Tailscale · Gemini |

  # The panel has no bullets and no chips: the advisor, the climate that regulates itself and the stack are told by the project page and the CV (R41, R58).
  @s49 @s80
  # Germinator 6
  Scenario: Germinator 6
    Given I open the portfolio with no stored language
    Then the Germinator panel has no <content>

    Examples:
      | content |
      | bullets |
      | chips   |

  # The CV's Germinator entry gains the advisor that locates each plant, the autonomous climate over Tailscale and the 1.100 BDD scenarios, and has its Python and TypeScript chips (R42).
  @s58 @s59 @s4 @s8
  # Germinator 7
  Scenario: Germinator 7
    Given I open the printable CV
    Then the Germinator entry of cv.html names "<claim>"

    Examples:
      | claim                |
      | cada planta          |
      | automática, manual o de la IA   |
      | Tailscale            |
      | 1.100 escenarios BDD |
      | Python               |
      | TypeScript           |

  # The test suite sentence gives way to the 1.100 BDD scenarios; cv.pdf says what the entry says and stays two A4 pages (R42).
  @s58 @s59 @s4
  # Germinator 8
  Scenario: Germinator 8
    Given I open the printable CV
    Then the Germinator entry of cv.html does not name "suite de tests en Python y JavaScript"
    And cv.pdf says what the Germinator entry of cv.html says
    And cv.pdf is two A4 pages

  # The panel's one link, "Ver arquitectura →" / "See architecture →", leads to the project page in the same tab, drawn as a button filled with the panel's green (R41, R49, R10, R11, R58).
  @s51 @s83
  # Germinator 9
  Scenario: Germinator 9
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Germinator panel's detail link reads "<text>" and leads to germinator/ in the same tab
    And the Germinator panel's detail link is a button filled with the green #00d97a, with dark text that reaches 4.5 to 1
    And the Germinator detail link is shown
    And the Germinator detail link has a touch target of at least 44 by 44 pixels

    Examples:
      | size     | language | text               |
      | 360x640  | Spanish  | Ver arquitectura → |
      | 390x844  | English  | See architecture → |
      | 1440x900 | Spanish  | Ver arquitectura → |

  # Following it opens the Germinator project page in the language of the portfolio (R41, R49).
  @s3 @s6 @s10
  # Germinator 10
  Scenario: Germinator 10
    Given I have switched the portfolio to English
    When I activate the Germinator panel's detail link
    Then the Germinator project page is open in the same tab
    And the Germinator project page is in English
