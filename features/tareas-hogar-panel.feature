# mutation-stamp: sha256=b5ea8dad453399755ad94907dccb7c466ac83175833ad51b94309beb5cfa7d87
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T01:29:04.229174571Z","feature_name":"Tareas Hogar panel","feature_path":"features/tareas-hogar-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:ab8e6bc9530eb23df5e49522b63caae701166e13aae63480a15a49fd37473aac","scenarios":[{"index":0,"name":"Tareas Hogar panel 1","scenario_hash":"ab48be1fd3a9f9da5031d28d10d86c01d16b32677e965db52b6a01c561c7d75b","mutation_count":48,"result":{"Total":48,"Killed":48,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":1,"name":"Tareas Hogar panel 2","scenario_hash":"56beba4f75257c0f1b992a63eabb9ae74f23befa26b92f14cb183e9f6c7a4c91","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":2,"name":"Tareas Hogar panel 3","scenario_hash":"7be4198d750b5b125116ca76a0134221da622165d096246659bd8bb03caeafa6","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":3,"name":"Tareas Hogar panel 4","scenario_hash":"00b1f28c3dd70e0a5fd3178ea66c10b3ecb88fa47529160c33a4c0206c223270","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":5,"name":"Tareas Hogar panel 6","scenario_hash":"ddfc7f5408c83b9633ea6e10e573ac16a3fc8ab86415f94483adf1875ca08b0a","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":7,"name":"Tareas Hogar panel 8","scenario_hash":"bc4cb51c3942e194ee7bf7244674d66c2629e03c32c1b1af5ef626a6a61726de","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"}]}
# acceptance-mutation-manifest-end

Feature: Tareas Hogar panel

  # Six bullets, each "Head: detail" with the head in bold: the five of before in their order, then the updates; there is no "Calidad verificable" bullet, as the 889 scenarios are shown by the badge (R41, R40).
  @s42 @s52 @s54
  # Tareas Hogar panel 1
  Scenario: Tareas Hogar panel 1
    Given I open the portfolio in <language>
    Then the Tareas Hogar panel has 6 bullets
    And bullet <position> of the Tareas Hogar panel reads "<bullet>"
    And bullet <position> of the Tareas Hogar panel has the bold head "<head>"

    Examples:
      | language | position | head                          | bullet                                                                                                                 |
      | Spanish  | 1        | Lo que importa ahora, primero | Lo que importa ahora, primero: sin contadores, alertas rojas ni rachas que se rompen.                                  |
      | Spanish  | 2        | Lo recurrente no se pierde    | Lo recurrente no se pierde: «¿cuándo limpié el baño?» tiene respuesta y vuelve sola.                                   |
      | Spanish  | 3        | Empezar cuesta menos          | Empezar cuesta menos: cada tarea muestra su primer paso concreto, no solo el nombre.                                   |
      | Spanish  | 4        | Hacer menos también cuenta    | Hacer menos también cuenta: la versión mínima también se marca como hecha.                                             |
      | Spanish  | 5        | Sin culpa                     | Sin culpa: lo atrasado se lee con fecha, no como reto.                                                                 |
      | Spanish  | 6        | Actualizaciones sin sorpresas | Actualizaciones sin sorpresas: pide permiso antes de instalar la versión nueva y nunca deja de funcionar sin conexión. |
      | English  | 1        | What matters now comes first  | What matters now comes first: no counters, red alerts or streaks to break.                                             |
      | English  | 2        | Recurring chores are not lost | Recurring chores are not lost: “when did I clean the bathroom?” has an answer and comes back by itself.                |
      | English  | 3        | Starting is easier            | Starting is easier: every task shows its first concrete step, not just its name.                                       |
      | English  | 4        | Doing less counts too         | Doing less counts too: the minimum version can be marked as done.                                                      |
      | English  | 5        | No guilt                      | No guilt: overdue items read as a date, not a scolding.                                                                |
      | English  | 6        | No-surprise updates           | No-surprise updates: it asks before installing a new version and never stops working offline.                          |

  # Phones show the bullet heads; the short phone shows the heads of the first two bullets, as it drops the bullets from the third on (R41, R24).
  @s23 @s55
  # Tareas Hogar panel 2
  Scenario: Tareas Hogar panel 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size    | piece                                       |
      | 390x844 | heads of the Tareas Hogar bullets           |
      | 360x640 | heads of the first two Tareas Hogar bullets |

  # Tablets and desktops drop nothing of the panel: the six bullets show whole (R41, R24).
  @s26 @s55
  # Tareas Hogar panel 3
  Scenario: Tareas Hogar panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size      | piece                                              |
      | 768x1024  | detail after the colon of the Tareas Hogar bullets |
      | 768x1024  | Tareas Hogar bullets from the third on             |
      | 1024x768  | detail after the colon of the Tareas Hogar bullets |
      | 1280x720  | Tareas Hogar bullets from the third on             |
      | 1366x768  | detail after the colon of the Tareas Hogar bullets |
      | 1440x900  | Tareas Hogar bullets from the third on             |
      | 1920x1080 | detail after the colon of the Tareas Hogar bullets |

  # On tablets and desktops the three captures, each in the site's Android phone, stay whole and enlargeable in their shorter strip (R41, R17, R45).
  @s26 @s55 @s75
  # Tareas Hogar panel 4
  Scenario: Tareas Hogar panel 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every Tareas Hogar capture is shown whole
    And the Tareas Hogar panel has 3 screenshot buttons

    Examples:
      | size      |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |

  # On the taller phone too, screen readers get the bullet details (R25, R41).
  @s55
  # Tareas Hogar panel 5
  Scenario: Tareas Hogar panel 5
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then the detail after the colon of the Tareas Hogar bullets is still read by screen readers

  # The CV's Tareas Hogar entry gains the update that asks before installing and keeps working offline, and the 889 BDD scenarios (R42).
  @s58 @s60
  # Tareas Hogar panel 6
  Scenario: Tareas Hogar panel 6
    Given I open the printable CV
    Then the Tareas Hogar entry of cv.html names "<claim>"

    Examples:
      | claim              |
      | antes de instalar  |
      | sin conexión       |
      | 889 escenarios BDD |

  # cv.pdf is regenerated: it says what the Tareas Hogar entry says and stays two A4 pages (R42).
  @s58
  # Tareas Hogar panel 7
  Scenario: Tareas Hogar panel 7
    Given I open the printable CV
    Then cv.pdf says what the Tareas Hogar entry of cv.html says
    And cv.pdf is two A4 pages

  # The panel's one link leads to the project page in the same tab, drawn as a button filled with the panel's sage; the panel no longer shows its repository (R41, R50, R5, R10, R11).
  @s17 @s18
  # Tareas Hogar panel 8
  Scenario: Tareas Hogar panel 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Tareas Hogar panel's detail link reads "<text>" and leads to tareas-hogar/ in the same tab
    And the Tareas Hogar panel's detail link is a button filled with the sage #9ed0b4, with dark text that reaches 4.5 to 1
    And the Tareas Hogar detail link has a touch target of at least 44 by 44 pixels
    And the Tareas Hogar panel does not show "github.com/neurohogar/tareas-hogar"

    Examples:
      | size     | language | text                          |
      | 360x640  | Spanish  | Ver el proyecto en detalle →  |
      | 390x844  | English  | See the project in detail →   |
      | 1440x900 | Spanish  | Ver el proyecto en detalle →  |

  # Following it opens the Tareas Hogar project page in the language of the portfolio (R41, R50).
  @s17
  # Tareas Hogar panel 9
  Scenario: Tareas Hogar panel 9
    Given I have switched the portfolio to English
    When I activate the Tareas Hogar panel's detail link
    Then the Tareas Hogar project page is open in the same tab
    And the Tareas Hogar project page is in English
