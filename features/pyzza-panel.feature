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

  # The panel keeps its label; its lead is the shorter one of R34, telling the vegan pizza business that Pyzza! priced (R27, R34).
  @s18 @s36 @s37
  # Pyzza panel 2
  Scenario: Pyzza panel 2
    Given I open the portfolio in <language>
    Then the vegan pizza venture panel's label reads "<label>"
    And the vegan pizza venture panel's lead reads "<lead>"

    Examples:
      | language | label                                    | lead                                                                                                                                                     |
      | Spanish  | Gastronomía · Negocio propio · 2018–2022 | Pizzas veganas con quesos vegetales propios en La Plata. Para fijar precios reales creé Pyzza!, mi app de costeo con mermas, sub-recetas y gas de horno. |
      | English  | Food · My own business · 2018–2022       | Vegan pizzas with house-made plant cheeses in La Plata. To set real prices I built Pyzza!, my costing app with trim waste, sub-recipes and oven gas.     |

  # The panel shows one capture of the app, the costing, and nothing else: no bullets, no chips, no receipt, no thumbnails and no polaroids; the receipt moved to the project page and the polaroids left the site (R27, R58).
  @s16 @s17 @s80
  # Pyzza panel 3
  Scenario: Pyzza panel 3
    Given I open the portfolio with no stored language
    Then the vegan pizza venture panel has no <content>

    Examples:
      | content    |
      | bullets    |
      | chips      |
      | receipt    |
      | thumbnails |
      | polaroids  |

  # From 960px wide the costing capture shows whole in the browser window headed "Costeo · Margarita" / "Costing · Margarita", with nothing over it; the window is at the left, turned about 8deg around its vertical axis and rotated -1deg, and the wordmark, the lead and the button are on the right (R17, R27, R43, R58).
  @s16 @s19 @s54
  # Pyzza panel 7
  Scenario: Pyzza panel 7
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Pyzza! costing capture shows whole in the browser window headed "<caption>", with nothing over it
    And the Pyzza! browser window is at the left of the copy, turned about 8deg around its vertical axis and rotated -1deg

    Examples:
      | size      | language | caption             |
      | 1024x768  | Spanish  | Costeo · Margarita  |
      | 1280x720  | English  | Costing · Margarita |
      | 1366x768  | Spanish  | Costeo · Margarita  |
      | 1440x900  | English  | Costing · Margarita |
      | 1920x1080 | Spanish  | Costeo · Margarita  |

  # Below 960px wide the window goes on top, full width and not rotated, and shows the capture cropped to a square from its top left corner, so the pizza and its ingredients read larger (R27, R24, R58).
  @s13 @s20
  # Pyzza panel 8
  Scenario: Pyzza panel 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Pyzza! browser window headed "<caption>" is on top of the copy, full width and not rotated
    And the Pyzza! browser window shows the costing capture cropped to a square from its top left corner

    Examples:
      | size     | language | caption             |
      | 360x640  | Spanish  | Costeo · Margarita  |
      | 390x844  | English  | Costing · Margarita |
      | 768x1024 | Spanish  | Costeo · Margarita  |
      | 844x390  | English  | Costing · Margarita |

  # The costing capture opens the viewer with the whole capture, captioned "Costeo · Margarita", at every size (R17, R27).
  @s7 @s20 @s54
  # Pyzza panel 9
  Scenario: Pyzza panel 9
    Given the screen is <size>
    And I open the portfolio in <language>
    When I activate the screenshot "<description>"
    Then the viewer is open with the largest file of "<description>" at 1x
    And the viewer shows the title "<caption>"

    Examples:
      | size     | language | description                                                                | caption             |
      | 390x844  | Spanish  | Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio | Costeo · Margarita  |
      | 768x1024 | English  | Cost of the Margarita pizza: ingredients, preparations, baking and price   | Costing · Margarita |
      | 1440x900 | Spanish  | Costo de la pizza Margarita: ingredientes, preparaciones, cocción y precio | Costeo · Margarita  |

  # The costing capture is announced once, and so is its window header (R25, R43).
  @s14
  # Pyzza panel 10
  Scenario: Pyzza panel 10
    Given the screen is <size>
    And I open the portfolio in Spanish
    Then the Pyzza! costing capture is announced once by screen readers

    Examples:
      | size     |
      | 360x640  |
      | 390x844  |
      | 768x1024 |
      | 1024x768 |

  # In print the window prints whole, uncropped and without the tilt, with its header, and the lead prints (R7, R27, R43).
  @s5 @s55
  # Pyzza panel 15
  Scenario: Pyzza panel 15
    Given the screen is <size>
    And I open the portfolio with no stored language
    When I print the portfolio
    Then the Pyzza! costing capture is printed whole, uncropped and without the tilt, in its window with its header
    And the vegan pizza venture panel's lead is printed

    Examples:
      | size     |
      | 390x844  |
      | 1440x900 |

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

  # The worked examples of the Pyzza! page, from the app's data, illustrate the CV line and stay out of the CV (R28, §3).
  @s22 @s72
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
