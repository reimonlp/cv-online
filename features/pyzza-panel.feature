# mutation-stamp: sha256=75eaa80595c0a4fed0e6c5d092dfbf44ec00fde6e970aa30c95c86da7117d1a0
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T22:07:03.127411028Z","feature_name":"Pyzza panel","feature_path":"features/pyzza-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:3c5543236e761e5e93b9ed4fb3037d1ae19d86e2d5238c16cdff4348339507d1","scenarios":[{"index":1,"name":"Pyzza panel 2","scenario_hash":"93c0cbee73e3eaae52111e18ad08cacb08ed754a5b6ae806ef0282a3e7ecce77","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:07:03.127411028Z"},{"index":0,"name":"Pyzza panel 1","scenario_hash":"229af6305c6287e63fc7e7882eca0326a37cd33655f7d9d63b728aeeeae9269c","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":2,"name":"Pyzza panel 3","scenario_hash":"8d5fd06a02a087ba4daa4cc5c8435a2c3e03d801f9e7d5ad7b09d1b7b8e758a6","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":3,"name":"Pyzza panel 4","scenario_hash":"f7bc20be1ae928ed0c3cb9423f7235d54ea97f16ad25a38f354860914844c76e","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":4,"name":"Pyzza panel 5","scenario_hash":"8eb1abc14e1219dda5a4576ef5a7ff7c6ce1817fabd8e99bdbb545dac37196a3","mutation_count":56,"result":{"Total":56,"Killed":56,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":5,"name":"Pyzza panel 6","scenario_hash":"51874b744b35d771d95366ed6248dc51d1a04c416338a0c13f49a24bf9a7f683","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":6,"name":"Pyzza panel 7","scenario_hash":"fbe72d45b12ff180dcb4102846ee422009e0f977e92cf674b05442789542e138","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":7,"name":"Pyzza panel 8","scenario_hash":"f29124e6fc6da032b357e6af74c7636daac0052378c25af2a8e5e86b36ddb2a8","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":8,"name":"Pyzza panel 9","scenario_hash":"f270b27f6532a32b4a2283b9790bbfd4ce4caedb16dc02ea0889d3a7df7e7cf4","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":9,"name":"Pyzza panel 10","scenario_hash":"47a6e544d94e29ee94392d1f1be7348bd1c3878878819223cb1728c748f5eec3","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":10,"name":"Pyzza panel 11","scenario_hash":"6e804d5f231baef36c5371e06310a9573d3fcfa7416569da4c2628f2c2700178","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":11,"name":"Pyzza panel 12","scenario_hash":"4f8fe81332e62f6efe1d43b5ad0dcf103fd4ac5009f2e31793851e85410d1b2a","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"},{"index":12,"name":"Pyzza panel 13","scenario_hash":"4013349b8159a5c67174dca98b926e1039b7d33da235435cfd9c06e5b702a44d","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:16:47.392332061Z"}]}
# acceptance-mutation-manifest-end

Feature: Pyzza panel

  # The panel's title is the app's wordmark: a decorative pizza slice, then "Py" and "zza!" in the app's colours and lettering, read as "Pyzza!" and not translated (R27, R11, R13, R25).
  @s4 @s5 @s10 @s12
  # Pyzza panel 1
  Scenario: Pyzza panel 1
    Given I open the portfolio in <language>
    Then the vegan pizza venture panel's title is read as "Pyzza!"
    And the Pyzza! wordmark is a pizza slice, then "Py" in #3776AB and "zza!" in #6c757d, in italic 700
    And the Pyzza! wordmark's pizza slice is hidden from screen readers

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The panel keeps its label; its lead, the exact text of R34, tells the vegan pizza business that Pyzza! priced, and five bullets follow (R27, R34).
  @s11 @s14 @s15
  # Pyzza panel 2
  Scenario: Pyzza panel 2
    Given I open the portfolio in <language>
    Then the vegan pizza venture panel's label reads "<label>"
    And the vegan pizza venture panel's lead reads "<lead>"
    And the vegan pizza venture panel has 5 bullets

    Examples:
      | language | label                                    | lead                                                                                                                                                                                                                                                                    |
      | Spanish  | Gastronomía · Negocio propio · 2018–2022 | Elaboré y vendí pizzas veganas en La Plata, con quesos vegetales de producción propia: Paparella de papa, mozzarella de girasol y queso de maní. Para fijar sus precios con datos reales, desarrollé Pyzza!, una aplicación propia que calcula el costo de cada receta. |
      | English  | Food · My own business · 2018–2022       | I made and sold vegan pizzas in La Plata, with plant-based cheeses of my own production: potato Paparella, sunflower mozzarella and peanut cheese. To set their prices on real figures, I built Pyzza!, my own application that calculates the cost of every recipe.    |

  # Five benefit bullets, each "Head: detail", counting eleven pizzas (R27).
  @s15 @s56
  # Pyzza panel 3
  Scenario: Pyzza panel 3
    Given I open the portfolio in <language>
    Then bullet <position> of the vegan pizza venture panel reads "<bullet>"

    Examples:
      | language | position | bullet                                                                                                                       |
      | Spanish  | 1        | El costo real de cada pizza: suma sus ingredientes, sus preparaciones, la caja y el gas de sus minutos de horno.             |
      | Spanish  | 2        | Recetas dentro de recetas: la Paparella o la prepizza tienen su propio costo por unidad y entran en cualquier pizza.         |
      | Spanish  | 3        | Lo que se tira también se paga: cada ingrediente lleva su merma, como la cebolla, que rinde 80 %.                            |
      | Spanish  | 4        | Un precio cambia y todo se recalcula: cargás la harina nueva y se actualizan las once pizzas, con cada precio fechado.       |
      | Spanish  | 5        | Lista para vender: margen configurable, precio redondeado a $50 y una carta pública con foto y precio.                       |
      | English  | 1        | The real cost of every pizza: it adds up its ingredients, its preparations, the box and the gas for its minutes in the oven. |
      | English  | 2        | Recipes inside recipes: Paparella or the pizza base have their own cost per unit and go into any pizza.                      |
      | English  | 3        | What gets thrown away is paid for too: every ingredient carries its trim waste, like onion, which yields 80%.                |
      | English  | 4        | One price changes and everything follows: enter the new flour price and all eleven pizzas update, every price dated.         |
      | English  | 5        | Ready to sell: an adjustable margin, prices rounded to $50 and a public menu with photo and price.                           |

  # The Margarita receipt is titled after the pizza, has seven rows and a note on the rounding and the prices' year (R27).
  @s16
  # Pyzza panel 4
  Scenario: Pyzza panel 4
    Given I open the portfolio in <language>
    Then the Pyzza! receipt is titled "<title>"
    And the Pyzza! receipt has 7 rows
    And the Pyzza! receipt's note reads "<note>"

    Examples:
      | language | title                  | note                                          |
      | Spanish  | Margarita · costo real | Redondeado a $50 · precios de 2021            |
      | English  | Margarita · real cost  | Rounded to $50 · Argentine pesos, 2021 prices |

  # The receipt's rows follow the app's order, with decimal commas in Spanish and decimal points in English (R27).
  @s16
  # Pyzza panel 5
  Scenario: Pyzza panel 5
    Given I open the portfolio in <language>
    Then row <position> of the Pyzza! receipt reads "<label>" and "<amount>"

    Examples:
      | language | position | label                 | amount  |
      | Spanish  | 1        | Ingredientes (5)      | $67,92  |
      | Spanish  | 2        | Preparaciones (3)     | $74,84  |
      | Spanish  | 3        | Caja                  | $23,00  |
      | Spanish  | 4        | Costo                 | $165,76 |
      | Spanish  | 5        | Gas · 20 min de horno | $1,06   |
      | Spanish  | 6        | Con margen de 200 %   | $500,46 |
      | Spanish  | 7        | Precio de venta       | $500    |
      | English  | 1        | Ingredients (5)       | $67.92  |
      | English  | 2        | Preparations (3)      | $74.84  |
      | English  | 3        | Box                   | $23.00  |
      | English  | 4        | Cost                  | $165.76 |
      | English  | 5        | Gas · 20 oven minutes | $1.06   |
      | English  | 6        | With a 200% margin    | $500.46 |
      | English  | 7        | Sale price            | $500    |

  # Screen readers get the receipt as label and value pairs in the page language (R25).
  @s10
  # Pyzza panel 6
  Scenario: Pyzza panel 6
    Given I open the portfolio in <language>
    Then screen readers get the Pyzza! receipt as label and value pairs

    Examples:
      | language |
      | Spanish  |
      | English  |

  # At 960px wide or more the costing capture shows in the browser window and the strip holds the other three screens (R17, R27).
  @s1 @s6 @s17
  # Pyzza panel 7
  Scenario: Pyzza panel 7
    Given the screen is <size>
    And I open the portfolio in Spanish
    Then the Pyzza! costing capture shows in the browser window
    And the Pyzza! strip shows the screenshots captioned, in order, "Recetas, Preparaciones, Ingredientes"

    Examples:
      | size      |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |

  # Below 960px wide there is no browser window: the costing capture is the fourth thumbnail of the strip (R17, R24, R27).
  @s6 @s7 @s9 @s18
  # Pyzza panel 8
  Scenario: Pyzza panel 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Pyzza! browser window is not shown
    And the Pyzza! strip shows the screenshots captioned, in order, "<captions>"

    Examples:
      | size     | language | captions                                     |
      | 360x640  | Spanish  | Recetas, Preparaciones, Ingredientes, Costeo |
      | 390x844  | Spanish  | Recetas, Preparaciones, Ingredientes, Costeo |
      | 768x1024 | Spanish  | Recetas, Preparaciones, Ingredientes, Costeo |
      | 844x390  | Spanish  | Recetas, Preparaciones, Ingredientes, Costeo |
      | 390x844  | English  | Recipes, Preparations, Ingredients, Costing  |

  # The costing capture opens the viewer, captioned "Costeo", wherever it shows (R17, R27).
  @s6 @s18
  # Pyzza panel 9
  Scenario: Pyzza panel 9
    Given the screen is <size>
    And I open the portfolio in Spanish
    When I activate the screenshot "Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio"
    Then the viewer is open with the largest file of "Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio" at 1x
    And the viewer shows the title "Costeo"

    Examples:
      | size     |
      | 390x844  |
      | 1440x900 |

  # The costing capture is announced once at each size, not twice (R25).
  @s10
  # Pyzza panel 10
  Scenario: Pyzza panel 10
    Given the screen is <size>
    And I open the portfolio in Spanish
    Then the Pyzza! costing capture is announced once by screen readers

    Examples:
      | size     |
      | 360x640  |
      | 768x1024 |
      | 1024x768 |

  # Below 720px wide each bullet keeps its head; the detail after the colon is not shown (R24, R27).
  @s7 @s18
  # Pyzza panel 11
  Scenario: Pyzza panel 11
    Given the screen is <size>
    And I open the portfolio in Spanish
    Then the heads of the five Pyzza! bullets are shown

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # The CV's pizza venture entry gains one line naming what Pyzza! does (R28).
  @s20
  # Pyzza panel 12
  Scenario: Pyzza panel 12
    Given I open the printable CV
    Then the pizza venture entry of cv.html names "<claim>"

    Examples:
      | claim                     |
      | Pyzza!                    |
      | costo real                |
      | merma                     |
      | recetas dentro de recetas |
      | costo por unidad          |
      | caja                      |
      | gas del horno             |
      | fecha                     |
      | recalculan                |
      | margen ajustable          |
      | redondeado a $50          |
      | carta pública             |
      | foto y precio             |
      | once pizzas               |

  # The panel's worked examples from the app's data illustrate the CV line and stay out of the CV (R28, §3).
  @s2 @s20
  # Pyzza panel 13
  Scenario: Pyzza panel 13
    Given I open the printable CV
    Then the pizza venture entry of cv.html does not name "<example>"

    Examples:
      | example   |
      | Margarita |
      | $500      |
      | 80 %      |
      | cebolla   |
      | harina    |

  # cv.pdf is regenerated from cv.html: it says the same and stays two A4 pages (R28).
  @s20
  # Pyzza panel 14
  Scenario: Pyzza panel 14
    Given I open the printable CV
    Then cv.pdf says what the pizza venture entry of cv.html says
    And cv.pdf is two A4 pages
