# mutation-stamp: sha256=3a3e96b2ee33f42938ac6ede0d409e7784db1131fc1409b88f5f7c3ef26b421e
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-17T19:59:54.174628738Z","feature_name":"Germinator","feature_path":"features/germinator.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c999be65de255d2d77053f302198f2c7dc2933a8c0f21d1dacec119a31d01bbc","scenarios":[{"index":0,"name":"Germinator 1","scenario_hash":"5415afa425452a4ac5f7f9496c65917d7144584d162035c4fa3cf73f3377369b","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"},{"index":1,"name":"Germinator 2","scenario_hash":"5add294d4b90533cd70d904411753157b3b5c037b0e93bec459f0f74541427ec","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"},{"index":2,"name":"Germinator 3","scenario_hash":"f81b0fc394b533a598e93a587aa94c5c5d3e895a30d8a224f897e62b78470498","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"},{"index":4,"name":"Germinator 5","scenario_hash":"337d20bd5382c8fafe0ec24a87f90218a3d1ced3ef2cb3a43f0618a1528744cd","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"},{"index":6,"name":"Germinator 7","scenario_hash":"7f710711fc673d88fb05ed140a4a0914dff79d036f597ce278222d4ffa90feab","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"},{"index":8,"name":"Germinator 9","scenario_hash":"60c2e843d124ad38e5729c1f35e634ae85b3a955650746f6168dd1a38bb4b4c2","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-17T19:59:54.174628738Z"}]}
# acceptance-mutation-manifest-end

Feature: Germinator

  # The six phone captures show at once and never alternate, fade or pause, with or without reduced motion (R21, R23).
  @s9 @s11
  # Germinator 1
  Scenario: Germinator 1
    Given reduced motion is <reduced_motion>
    And I open the portfolio with no stored language
    Then the Germinator panel shows its six phone captures at once
    And no Germinator capture alternates, fades or pauses

    Examples:
      | reduced_motion |
      | off            |
      | on             |

  # All six captures are screenshot buttons, reached with Tab in reading order, each opening the viewer (R23).
  @s11
  # Germinator 2
  Scenario: Germinator 2
    Given I open the portfolio with no stored language
    Then Germinator capture <position> in Tab order is the screenshot "<screenshot>"
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x

    Examples:
      | position | screenshot                                         |
      | 1        | Clima en vivo: temperatura, humedad, VPD y gráfico |
      | 2        | Macetas activas con etapa y trasplante             |
      | 3        | Consumo eléctrico: gasto, proyección y equipos     |
      | 4        | Asesor con Gemini: consultas sobre plantas y clima |
      | 5        | Historial de cambios con botones de revertir       |
      | 6        | Historial de plantas: descartadas y cosechadas     |

  # The six captures show still at every screen size (R23).
  @s11
  # Germinator 3
  Scenario: Germinator 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Germinator panel shows its six phone captures at once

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

  # In print all six captures print (R23).
  @s11
  # Germinator 4
  Scenario: Germinator 4
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the six Germinator captures are printed

  # Three bullets in a plain list, in order: the ESP32-C3 bullet, the Moto E5 bullet with the advisor that locates each plant, and the autonomous climate (R41).
  @s42 @s52 @s53 @s57 @s4
  # Germinator 5
  Scenario: Germinator 5
    Given I open the portfolio in <language>
    Then the Germinator panel has 3 bullets
    And bullet <position> of the Germinator panel reads "<bullet>"

    Examples:
      | language | position | bullet                                                                                                                                                       |
      | Spanish  | 1        | Placa ESP32-C3 con firmware propio en C++ (PlatformIO): lee los sensores y prende o apaga los equipos con relés.                                             |
      | Spanish  | 2        | Un Moto E5 reciclado con Arch Linux ARM hace de central: timelapse, visión computacional y un asesor con Gemini que ubica cada planta en la foto.            |
      | Spanish  | 3        | Clima autónomo y seguro: regula sin modos manuales, con topes que protegen los equipos, y se monitorea desde cualquier lugar por Tailscale.                  |
      | English  | 1        | ESP32-C3 board with my own C++ firmware (PlatformIO): reads the sensors and switches devices on and off through relays.                                      |
      | English  | 2        | A recycled Moto E5 running Arch Linux ARM acts as the hub: timelapse, computer vision and a Gemini-powered advisor that locates each plant in the photo.     |
      | English  | 3        | Autonomous, safe climate: it regulates itself with no manual modes, within limits that protect the equipment, and is monitored from anywhere over Tailscale. |

  # The bullets stay a plain list with no bold head, and the stack chips name TypeScript, the language of its web app; Tailscale gets no chip (R41).
  @s53 @s5
  # Germinator 6
  Scenario: Germinator 6
    Given I open the portfolio with no stored language
    Then no bullet of the Germinator panel has a bold head
    And the Germinator stack chips read, in order, "C++, ESP32-C3, PlatformIO, Arch Linux ARM, Gemini, Python, TypeScript"

  # The CV's Germinator entry gains the advisor that locates each plant, the autonomous climate over Tailscale and the 1.100 BDD scenarios, and has its Python and TypeScript chips (R42).
  @s58 @s59 @s4 @s8
  # Germinator 7
  Scenario: Germinator 7
    Given I open the printable CV
    Then the Germinator entry of cv.html names "<claim>"

    Examples:
      | claim                |
      | cada planta          |
      | sin modos manuales   |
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

  # The panel's one link leads to the project page in the same tab, drawn as a button filled with the panel's green (R41, R49, R10, R11).
  @s3 @s6 @s7
  # Germinator 9
  Scenario: Germinator 9
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Germinator panel's detail link reads "<text>" and leads to germinator/ in the same tab
    And the Germinator panel's detail link is a button filled with the green #00d97a, with dark text that reaches 4.5 to 1
    And the Germinator detail link is shown
    And the Germinator detail link has a touch target of at least 44 by 44 pixels

    Examples:
      | size     | language | text                          |
      | 360x640  | Spanish  | Ver el proyecto en detalle →  |
      | 390x844  | English  | See the project in detail →   |
      | 1440x900 | Spanish  | Ver el proyecto en detalle →  |

  # Following it opens the Germinator project page in the language of the portfolio (R41, R49).
  @s3 @s6 @s10
  # Germinator 10
  Scenario: Germinator 10
    Given I have switched the portfolio to English
    When I activate the Germinator panel's detail link
    Then the Germinator project page is open in the same tab
    And the Germinator project page is in English
