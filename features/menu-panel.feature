# mutation-stamp: sha256=3499530311cc22cac93721384fdd2d56467139b5bf32001236778e6cbfda04fd
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:06:27.774189252Z","feature_name":"Menú panel","feature_path":"features/menu-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:bc39703b8e1b2dcc9a9b728ec8c7f5d1e474e9937d24be38ecbc8269e644a209","scenarios":[{"index":1,"name":"Menú panel 2","scenario_hash":"a314a9afca33fab0624dace53c0489b23ba9d8b473ffd573eb2101cb2f04f7a0","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":2,"name":"Menú panel 3","scenario_hash":"9c38a45cbe8eda33b19c7efaf9f167996100e99a8af98456a45014ab7a846910","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":3,"name":"Menú panel 5","scenario_hash":"403df74aa58339cc971bf0d204771d7fe08288b9d044f43e622cf7c573481107","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":4,"name":"Menú panel 6","scenario_hash":"c17645e3fd8ddc27ed9c070431004144ca6c463d0f06eaf2fa75f3eccd4f3ba0","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":6,"name":"Menú panel 8","scenario_hash":"362c3a90aa5a92b91e93f6d4ae1078893932e3dfc2bf0cd8169f970d4008b446","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":8,"name":"Menú panel 12","scenario_hash":"d6b040fc7fb796f95be3ee97d28bd27c3bf0370ff684cb5b99106a20af4fcb4c","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":9,"name":"Menú panel 14","scenario_hash":"37c183381a8af60c32634a102a0d2a9bde1511105c97cae8613023d809ce42a5","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"},{"index":10,"name":"Menú panel 15","scenario_hash":"2901c03ac53593a6a1b22ff036f2056bb3ae3795f7f1a4a5a1b8b60162aac9b4","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:27.774189252Z"}]}
# acceptance-mutation-manifest-end

Feature: Menú panel
  # The portfolio gains the Menú panel right after Tareas Hogar, at #menu: eighteen panels in all (R57, R4, R18).
  @s1 @s3 @s31 @s33
  # Menú panel 1
  Scenario: Menú panel 1
    Given I open the portfolio with no stored language
    Then the portfolio has 18 panels
    And the Menú panel comes right after the Tareas Hogar panel
    And the Menú panel has the address #menu

  # The label in its strict format, the title and the shorter lead of R34 (R57, R31, R34).
  @s36 @s37 @s39
  # Menú panel 2
  Scenario: Menú panel 2
    Given I open the portfolio in <language>
    Then the label of the Menú panel reads "<label>"
    And the title of the Menú panel reads "Menú"
    And the lead of the Menú panel reads "<lead>"

    Examples:
      | language | label                             | lead                                                                                                                                                                       |
      | Spanish  | Software · Proyecto propio · 2026 | PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real: dos personas pueden editar la misma receta y sus cambios se combinan campo por campo. |
      | English  | Software · My own project · 2026  | Open-source (AGPL-3.0) PWA where a household shares its recipes in real time: two people can edit the same recipe and their changes merge field by field.                  |

  # The panel has no bullets and no tags: what they said is on the project page (R57, R58).
  @s78 @s80
  # Menú panel 3
  Scenario: Menú panel 3
    Given I open the portfolio with no stored language
    Then the Menú panel has no <content>

    Examples:
      | content |
      | bullets |
      | tags    |

  # The built-with badge counts the 92 scenarios of the app's repository (R57, R40).
  @s4 @s36
  # Menú panel 5
  Scenario: Menú panel 5
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Menú panel's built-with badge shows 92 with "<line>"

    Examples:
      | size     | language | line               |
      | 1440x900 | Spanish  | escenarios Gherkin |
      | 390x844  | English  | Gherkin scenarios  |

  # The panel's one link, "Explorar la app →" / "Explore the app →", leads to the project page in the same tab, drawn as a terracotta button; the panel shows neither the repository nor the live app (R57, R5, R10, R11, R58).
  @s77 @s83
  # Menú panel 6
  Scenario: Menú panel 6
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Menú panel's detail link reads "<text>" and leads to menu/ in the same tab
    And the Menú panel's detail link is a button filled with the terracotta #f58e5b, with dark text that reaches 4.5 to 1
    And the Menú detail link has a touch target of at least 44 by 44 pixels
    And the Menú panel has no other link
    And the Menú panel does not show "github.com/neurohogar/meal-planner"
    And the Menú panel does not show "menu.reimon.dev"

    Examples:
      | size     | language | text              |
      | 360x640  | Spanish  | Explorar la app → |
      | 390x844  | English  | Explore the app → |
      | 1440x900 | Spanish  | Explorar la app → |

  # Following it opens the Menú project page in the language of the portfolio (R57).
  @s7
  # Menú panel 7
  Scenario: Menú panel 7
    Given I have switched the portfolio to English
    When I activate the Menú panel's detail link
    Then the Menú project page is open in the same tab
    And the Menú project page is in English

  # One capture in the site's Android phone, the open recipe, an enlargeable screenshot; its caption is neither shown nor read on the panel, and the viewer shows it; the recipe list and the desktop window are on the project page (R57, R17, R25, R45, R58).
  @s15 @s78 @s79
  # Menú panel 8
  Scenario: Menú panel 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Menú panel has 1 screenshot buttons
    And the Menú capture is in the Android phone, labelled "<label>: <description>"
    And the caption of the Menú capture is neither shown nor read
    When I activate the screenshot "<description>"
    Then the viewer shows the title "<caption>"

    Examples:
      | size     | language | label              | description                                                                  | caption                  |
      | 1440x900 | Spanish  | Ampliar captura    | Receta abierta con ingredientes, porciones, carbohidratos por porción y nota | Receta · todos sus datos |
      | 390x844  | English  | Enlarge screenshot | An open recipe with ingredients, servings, carbs per serving and a note      | Recipe · all its data    |

  # The panel is dark in its own warm palette with the terracotta accent (R57).
  @s3
  # Menú panel 9
  Scenario: Menú panel 9
    Given I open the portfolio with no stored language
    Then the Menú panel's ground is a gradient from #161311 to #4a2a1a
    And the accent of the Menú panel is the terracotta #f58e5b

  # The panel drops nothing at any size: the button and the capture, whole, stay (R57, R24).
  @s76
  # Menú panel 12
  Scenario: Menú panel 12
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Menú detail link is shown
    And every Menú capture is shown whole

    Examples:
      | size      |
      | 360x640   |
      | 390x844   |
      | 768x1024  |
      | 1366x768  |
      | 1920x1080 |

  # The panel fits one screen at every size, in both languages (R14, R57).
  @s3
  # Menú panel 14
  Scenario: Menú panel 14
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Menú panel fits one screen

    Examples:
      | size      | language |
      | 360x640   | Spanish  |
      | 390x844   | English  |
      | 768x1024  | Spanish  |
      | 1024x768  | English  |
      | 1280x720  | Spanish  |
      | 1366x768  | English  |
      | 1440x900  | Spanish  |
      | 1920x1080 | English  |

  # The CV's full-width Menú entry, after Mate, Tinta y Disparate, names the panel's facts and closes on what works, with no count (R57, §3).
  @s41
  # Menú panel 15
  Scenario: Menú panel 15
    Given I open the printable CV
    Then the Menú entry of cv.html is full width and comes right after the Mate, Tinta y Disparate entry
    And the Menú entry of cv.html names "<claim>"

    Examples:
      | claim                                                                          |
      | menu.reimon.dev                                                                |
      | github.com/neurohogar/meal-planner                                             |
      | AGPL-3.0                                                                       |
      | Svelte 5                                                                       |
      | Supabase                                                                       |
      | Row Level Security                                                             |
      | campo por campo                                                                |
      | Con calendario del mes y lista de compras; probada con escenarios BDD y pgTAP. |

  # cv.pdf is regenerated: it says what the Menú entry says and stays two A4 pages (R57, R42).
  @s30
  # Menú panel 16
  Scenario: Menú panel 16
    Given I open the printable CV
    Then cv.pdf says what the Menú entry of cv.html says
    And cv.pdf is two A4 pages

  # The CV's Menú entry gives no figure that ages: no count of scenarios or tests, and nothing in progress (R57).
  @s41
  # Menú panel 17
  Scenario: Menú panel 17
    Given I open the printable CV
    Then the Menú entry of cv.html does not name "<text>"

    Examples:
      | text          |
      | 92            |
      | 145           |
      | en desarrollo |
