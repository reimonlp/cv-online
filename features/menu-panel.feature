# mutation-stamp: sha256=a5a63f7be7d39f28cd2acba6525c7e8e5014baebbb929cd02ef77d49a0b36501
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:55:27.361253616Z","feature_name":"Menú panel","feature_path":"features/menu-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:9e9af4e7fb50cce847cdda6212ada96cb587481d9fbb1d08a9dc22f4582bf89c","scenarios":[{"index":1,"name":"Menú panel 2","scenario_hash":"147b01b715e04274e9136b8e4d99a4512e4fc2083eb9eacf1f8b472ef37945d9","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":2,"name":"Menú panel 3","scenario_hash":"724ba1e9a16bf01e18a2b8292e48ea6555a94e748b73e2858a40beb6667de52d","mutation_count":40,"result":{"Total":40,"Killed":40,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":3,"name":"Menú panel 4","scenario_hash":"b65aeab68e86c426f6015c44b0d7a8410a690bc4c29e6ea3ef255dd66cc1c447","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":4,"name":"Menú panel 5","scenario_hash":"403df74aa58339cc971bf0d204771d7fe08288b9d044f43e622cf7c573481107","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":5,"name":"Menú panel 6","scenario_hash":"7c9058540e7a02b18c862d659239180e7957915602799948e3f562bc34adb62f","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":7,"name":"Menú panel 8","scenario_hash":"a5902b95d77703a9de53bb94cbb21557388fd84598a11a8358b9b21afa9db589","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":9,"name":"Menú panel 10","scenario_hash":"f4c6f3d63f5b20ff3334e425b36ada738094954d72c153694955606c1a83a961","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":10,"name":"Menú panel 11","scenario_hash":"0b9cad79d5356bb826a8d9c1af6b194e4a1803a0d3a6b5b8866918ce0a1da1c1","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":11,"name":"Menú panel 12","scenario_hash":"d6b040fc7fb796f95be3ee97d28bd27c3bf0370ff684cb5b99106a20af4fcb4c","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":13,"name":"Menú panel 14","scenario_hash":"37c183381a8af60c32634a102a0d2a9bde1511105c97cae8613023d809ce42a5","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"},{"index":14,"name":"Menú panel 15","scenario_hash":"2901c03ac53593a6a1b22ff036f2056bb3ae3795f7f1a4a5a1b8b60162aac9b4","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:55:27.361253616Z"}]}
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

  # The label in its strict format, the title and the lead (R57, R31).
  @s3
  # Menú panel 2
  Scenario: Menú panel 2
    Given I open the portfolio in <language>
    Then the label of the Menú panel reads "<label>"
    And the title of the Menú panel reads "Menú"
    And the lead of the Menú panel reads "<lead>"

    Examples:
      | language | label                             | lead                                                                                                                                                        |
      | Spanish  | Software · Proyecto propio · 2026 | Creé Menú, una PWA de código abierto (AGPL-3.0) donde una casa comparte sus recetas en tiempo real: lo que carga una persona aparece al instante en el teléfono de las demás. |
      | English  | Software · My own project · 2026  | I created Menú, an open-source (AGPL-3.0) PWA where a household shares its recipes in real time: what one person adds shows up instantly on everyone else’s phone.          |

  # Five bullets, each "Head: detail" with the head in bold; the last one names what is still in progress (R57).
  @s2 @s5
  # Menú panel 3
  Scenario: Menú panel 3
    Given I open the portfolio in <language>
    Then the Menú panel has 5 bullets
    And bullet <position> of the Menú panel reads "<bullet>"
    And bullet <position> of the Menú panel has the bold head "<head>"

    Examples:
      | language | position | head                          | bullet                                                                                                                  |
      | Spanish  | 1        | Sin fricción para entrar      | Sin fricción para entrar: cuenta de Google y un link de invitación; el grupo se arma en un minuto.                      |
      | Spanish  | 2        | Dos personas, la misma receta | Dos personas, la misma receta: si editan a la vez, los cambios se combinan campo por campo y fila por fila.             |
      | Spanish  | 3        | Recetas completas             | Recetas completas: ingredientes, porciones, carbohidratos por porción y nota, con buscador y sugerencias del grupo.     |
      | Spanish  | 4        | Cada grupo ve solo lo suyo    | Cada grupo ve solo lo suyo: Row Level Security en Postgres, con 145 pruebas de la base.                                 |
      | Spanish  | 5        | En desarrollo                 | En desarrollo: el calendario del mes, con almuerzo y cena, y la lista de compras.                                       |
      | English  | 1        | No friction to join           | No friction to join: a Google account and an invitation link; the group is set up in a minute.                          |
      | English  | 2        | Two people, one recipe        | Two people, one recipe: when both edit at once, the changes merge field by field and row by row.                        |
      | English  | 3        | Complete recipes              | Complete recipes: ingredients, servings, carbs per serving and a note, with search and the group’s suggestions.         |
      | English  | 4        | Each group sees only its own  | Each group sees only its own: Row Level Security in Postgres, with 145 database tests.                                  |
      | English  | 5        | In progress                   | In progress: the month’s calendar, with lunch and dinner, and the shopping list.                                        |

  # Eight tags, in order (R57).
  @s6
  # Menú panel 4
  Scenario: Menú panel 4
    Given I open the portfolio in <language>
    Then the tags of the Menú panel read, in order, "<tags>"

    Examples:
      | language | tags                                                                                                   |
      | Spanish  | Tiempo real, Merge por campo, Link de invitación, Entrar con Google, Row Level Security, Supabase, PWA, Instalable |
      | English  | Real time, Field-level merge, Invitation link, Google sign-in, Row Level Security, Supabase, PWA, Installable     |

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

  # The panel's one link leads to the project page in the same tab, drawn as a terracotta button; the panel shows neither the repository nor the live app (R57, R5, R10, R11).
  @s7 @s9 @s32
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
      | size     | language | text                         |
      | 360x640  | Spanish  | Ver el proyecto en detalle → |
      | 390x844  | English  | See the project in detail →  |
      | 1440x900 | Spanish  | Ver el proyecto en detalle → |

  # Following it opens the Menú project page in the language of the portfolio (R57).
  @s7
  # Menú panel 7
  Scenario: Menú panel 7
    Given I have switched the portfolio to English
    When I activate the Menú panel's detail link
    Then the Menú project page is open in the same tab
    And the Menú project page is in English

  # Two captures in the site's Android phone, each an enlargeable screenshot with its caption (R57, R17, R45).
  @s8 @s34
  # Menú panel 8
  Scenario: Menú panel 8
    Given I open the portfolio in <language>
    Then the Menú panel has 2 screenshot buttons
    And Menú capture <position> is in the Android phone, labelled "<label>" and captioned "<caption>"

    Examples:
      | language | position | label                                                                                          | caption                  |
      | Spanish  | 1        | Ampliar captura: Lista de recetas del grupo con buscador y botón para agregar                  | Recetas · buscador       |
      | English  | 1        | Enlarge screenshot: The group’s recipe list with search and an add button                      | Recipes · search         |
      | Spanish  | 2        | Ampliar captura: Receta abierta con ingredientes, porciones, carbohidratos por porción y nota   | Receta · todos sus datos |
      | English  | 2        | Enlarge screenshot: An open recipe with ingredients, servings, carbs per serving and a note    | Recipe · all its data    |

  # The panel is dark in its own warm palette with the terracotta accent (R57).
  @s3
  # Menú panel 9
  Scenario: Menú panel 9
    Given I open the portfolio with no stored language
    Then the Menú panel's ground is a gradient from #161311 to #4a2a1a
    And the accent of the Menú panel is the terracotta #f58e5b

  # Phones show the bullet heads; the short phone shows the heads of the first two bullets and drops the chips (R57, R24).
  @s10
  # Menú panel 10
  Scenario: Menú panel 10
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is <state>

    Examples:
      | size    | piece                                       | state  |
      | 390x844 | heads of the Menú bullets                   | shown  |
      | 390x844 | detail after the colon of the Menú bullets  | hidden |
      | 360x640 | heads of the first two Menú bullets         | shown  |
      | 360x640 | Menú bullets from the third on              | hidden |
      | 360x640 | Menú chips                                  | hidden |

  # Tablets and desktops drop nothing of the panel (R57, R24).
  @s10
  # Menú panel 11
  Scenario: Menú panel 11
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size      | piece                                      |
      | 768x1024  | detail after the colon of the Menú bullets |
      | 768x1024  | Menú bullets from the third on             |
      | 1024x768  | Menú chips                                 |
      | 1280x720  | detail after the colon of the Menú bullets |
      | 1366x768  | Menú bullets from the third on             |
      | 1440x900  | Menú chips                                 |
      | 1920x1080 | detail after the colon of the Menú bullets |

  # The detail link and the two captures never drop (R57, R24).
  @s35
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

  # On phones, screen readers still get the bullet details (R25, R57).
  @s10
  # Menú panel 13
  Scenario: Menú panel 13
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then the detail after the colon of the Menú bullets is still read by screen readers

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

  # The CV gains a full-width Menú entry after Mate, Tinta y Disparate that names the panel's facts (R57, §3).
  @s29
  # Menú panel 15
  Scenario: Menú panel 15
    Given I open the printable CV
    Then the Menú entry of cv.html is full width and comes right after the Mate, Tinta y Disparate entry
    And the Menú entry of cv.html names "<claim>"

    Examples:
      | claim                                |
      | menu.reimon.dev                      |
      | github.com/neurohogar/meal-planner   |
      | AGPL-3.0                             |
      | Svelte 5                             |
      | Supabase                             |
      | Row Level Security                   |
      | campo por campo                      |
      | 92 escenarios BDD                    |
      | 145 pruebas pgTAP                    |
      | calendario y compras en desarrollo   |

  # cv.pdf is regenerated: it says what the Menú entry says and stays two A4 pages (R57, R42).
  @s30
  # Menú panel 16
  Scenario: Menú panel 16
    Given I open the printable CV
    Then cv.pdf says what the Menú entry of cv.html says
    And cv.pdf is two A4 pages
