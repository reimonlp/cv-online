# mutation-stamp: sha256=b5ea8dad453399755ad94907dccb7c466ac83175833ad51b94309beb5cfa7d87
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T01:29:04.229174571Z","feature_name":"Tareas Hogar panel","feature_path":"features/tareas-hogar-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:ab8e6bc9530eb23df5e49522b63caae701166e13aae63480a15a49fd37473aac","scenarios":[{"index":0,"name":"Tareas Hogar panel 1","scenario_hash":"ab48be1fd3a9f9da5031d28d10d86c01d16b32677e965db52b6a01c561c7d75b","mutation_count":48,"result":{"Total":48,"Killed":48,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":1,"name":"Tareas Hogar panel 2","scenario_hash":"56beba4f75257c0f1b992a63eabb9ae74f23befa26b92f14cb183e9f6c7a4c91","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":2,"name":"Tareas Hogar panel 3","scenario_hash":"7be4198d750b5b125116ca76a0134221da622165d096246659bd8bb03caeafa6","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":3,"name":"Tareas Hogar panel 4","scenario_hash":"00b1f28c3dd70e0a5fd3178ea66c10b3ecb88fa47529160c33a4c0206c223270","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":5,"name":"Tareas Hogar panel 6","scenario_hash":"ddfc7f5408c83b9633ea6e10e573ac16a3fc8ab86415f94483adf1875ca08b0a","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"},{"index":7,"name":"Tareas Hogar panel 8","scenario_hash":"bc4cb51c3942e194ee7bf7244674d66c2629e03c32c1b1af5ef626a6a61726de","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:04.229174571Z"}]}
# acceptance-mutation-manifest-end

Feature: Tareas Hogar panel

  # The panel carries little text: its lead and a callout; it has no bullets and no chips, and what they said lives on the project page and in the CV (R41, R58).
  @s49 @s52 @s80
  # Tareas Hogar panel 1
  Scenario: Tareas Hogar panel 1
    Given I open the portfolio in <language>
    Then the Tareas Hogar panel's callout reads "<callout>"
    And the Tareas Hogar panel has no bullets
    And the Tareas Hogar panel has no chips

    Examples:
      | language | callout                                                                                      |
      | Spanish  | Sin rachas, sin alertas rojas: cada tarea muestra su primer paso y acepta su versión mínima. |
      | English  | No streaks, no red alerts: every task shows its first step and accepts its minimum version.  |

  # One capture in the site's Android phone, the pending list, an enlargeable screenshot; its caption is neither shown nor read on the panel, and the viewer shows it (R41, R17, R25, R45).
  @s15 @s49
  # Tareas Hogar panel 2
  Scenario: Tareas Hogar panel 2
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Tareas Hogar panel has 1 screenshot buttons
    And the Tareas Hogar capture is in the Android phone, labelled "<label>: <description>"
    And the caption of the Tareas Hogar capture is neither shown nor read
    When I activate the screenshot "<description>"
    Then the viewer shows the title "<caption>"

    Examples:
      | size     | language | label              | description                                                           | caption                |
      | 1440x900 | Spanish  | Ampliar captura    | Lista de pendientes con fecha sin culpa, primer paso y versión mínima | Pendientes · sin culpa |
      | 390x844  | English  | Enlarge screenshot | Pending list with guilt-free dates, first step and minimum version    | Pending · no guilt     |

  # The panel drops nothing at any size: the capture stays whole and enlargeable and the button stays (R41, R24).
  @s49
  # Tareas Hogar panel 4
  Scenario: Tareas Hogar panel 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every Tareas Hogar capture is shown whole
    And the Tareas Hogar panel has 1 screenshot buttons
    And the Tareas Hogar detail link is shown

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

  # The panel's one link, "Ver más detalles →" / "See more details →", leads to the project page in the same tab, drawn as a button filled with the panel's sage; the panel no longer shows its repository (R41, R50, R5, R10, R11, R58).
  @s53 @s83
  # Tareas Hogar panel 8
  Scenario: Tareas Hogar panel 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Tareas Hogar panel's detail link reads "<text>" and leads to tareas-hogar/ in the same tab
    And the Tareas Hogar panel's detail link is a button filled with the sage #9ed0b4, with dark text that reaches 4.5 to 1
    And the Tareas Hogar detail link has a touch target of at least 44 by 44 pixels
    And the Tareas Hogar panel does not show "github.com/neurohogar/tareas-hogar"

    Examples:
      | size     | language | text               |
      | 360x640  | Spanish  | Ver más detalles → |
      | 390x844  | English  | See more details → |
      | 1440x900 | Spanish  | Ver más detalles → |

  # Following it opens the Tareas Hogar project page in the language of the portfolio (R41, R50).
  @s17
  # Tareas Hogar panel 9
  Scenario: Tareas Hogar panel 9
    Given I have switched the portfolio to English
    When I activate the Tareas Hogar panel's detail link
    Then the Tareas Hogar project page is open in the same tab
    And the Tareas Hogar project page is in English
