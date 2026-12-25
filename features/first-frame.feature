# mutation-stamp: sha256=bc4fcbda9e29b91d97a54e7eb52311b5918c87a53f97fc19c251f2fb95a745a3
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:05:46.520462464Z","feature_name":"First frame","feature_path":"features/first-frame.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:98c0b0c00a7ed7ccf69cb51e775fc0baf1ec1262d863c79939b328f29b271a11","scenarios":[{"index":0,"name":"First frame 1","scenario_hash":"278f2d0293566cee45e73594587268a8b2c98b0fa2a0941eeeaaa5bdcbe6c440","mutation_count":11,"result":{"Total":11,"Killed":11,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":1,"name":"First frame 2","scenario_hash":"e9985f386b90af99579476c554adfde001e37b109c0e1d307f7ce4797e5ff8c6","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":2,"name":"First frame 3","scenario_hash":"b3237ead206dc11a791d4f77bbbb895c9b476b2c8a50eae0c6a34fcdf7781ca4","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":3,"name":"First frame 4","scenario_hash":"ebf4a5e013dfd1dccaa24aadc1303ccb913921c86f304ad488d391595472dd5e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":4,"name":"First frame 5","scenario_hash":"88dd6c32ecb69d3da3045c0eae8dd6ac6f749d2e3559aee1634adb634bdd3252","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":5,"name":"First frame 6","scenario_hash":"530e1ab775a3d3d3198ff1de9b9ee604151ec15a172b5b360a82892c1f258c84","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"},{"index":6,"name":"First frame 7","scenario_hash":"68e117e950588518d2560bcec725e755c40d66514080971d45c5d0a2998388ec","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:46.520462464Z"}]}
# acceptance-mutation-manifest-end

Feature: First frame

  # The build prerenders the portfolio and every project page in each language: each arrives with its content already in the page (§7, R60).
  @s23
  # First frame 1
  Scenario: First frame 1
    Given I build the portfolio
    Then dist/<file> holds the content of its page before any script runs

    Examples:
      | file                             |
      | es/index.html                    |
      | es/bdd-pipeline/index.html       |
      | es/germinator/index.html         |
      | es/tareas-hogar/index.html       |
      | es/turnero/index.html            |
      | es/reibot/index.html             |
      | es/curso-inicial/index.html      |
      | es/cinema/index.html             |
      | es/pyzza/index.html              |
      | es/centro-estudiantes/index.html |
      | es/menu/index.html               |
      | en/index.html                    |
      | en/bdd-pipeline/index.html       |
      | en/germinator/index.html         |
      | en/tareas-hogar/index.html       |
      | en/turnero/index.html            |
      | en/reibot/index.html             |
      | en/curso-inicial/index.html      |
      | en/cinema/index.html             |
      | en/pyzza/index.html              |
      | en/centro-estudiantes/index.html |
      | en/menu/index.html               |

  # With English picked before, every page asked for with no language in its address arrives in English from its first frame, its lang, tab title and description included, on a direct visit, a reload and a transition, and the language never flips in view (R60, R48).
  @s2 @s21
  # First frame 2
  Scenario: First frame 2
    Given I have switched the portfolio to English
    When I arrive at the <page> by <arrival>
    Then the first frame of the <page> is in English, with its lang, tab title and description in English
    And the language of the <page> never changes in view

    Examples:
      | page                               | arrival                                  |
      | portfolio                          | a direct visit                           |
      | portfolio                          | a reload                                 |
      | portfolio                          | the back link of the reiBOT project page |
      | portfolio                          | the back link of the Pyzza! project page |
      | reiBOT project page                | the reiBOT panel's detail link           |
      | reiBOT project page                | a reload                                 |
      | Pyzza! project page                | the Pyzza! panel's detail link           |
      | Pyzza! project page                | a direct visit                           |
      | bdd-pipeline project page          | a direct visit                           |
      | Germinator project page            | the Germinator panel's detail link       |
      | Tareas Hogar project page          | a reload                                 |
      | Turnero project page               | a direct visit                           |
      | Curso Inicial project page         | the Curso Inicial panel's detail link    |
      | Cinema CEFI project page           | a reload                                 |
      | Centro de Estudiantes project page | a direct visit                           |
      | Menú project page                  | the Menú panel's detail link             |

  # Switching the language on a project page keeps it on the way back to the portfolio, which arrives in the new language from its first frame (R60, R48).
  @s21
  # First frame 3
  Scenario: First frame 3
    Given I open the portfolio with no stored language
    And I activate the <project> panel's detail link
    When I activate the language toggle
    And I go back to the portfolio by <way>
    Then the first frame of the portfolio is in English, with its lang, tab title and description in English
    And the language of the portfolio never changes in view

    Examples:
      | project     | way                                           |
      | reiBOT      | the back link of the reiBOT project page      |
      | Cinema CEFI | the back link of the Cinema CEFI project page |

  # With no choice stored the address of the site leads to Spanish, the default (R60, R1).
  @s22
  # First frame 4
  Scenario: First frame 4
    Given I open the <page> with no stored language
    Then the first frame of the <page> is in Spanish, with its lang, tab title and description in Spanish
    And the language of the <page> never changes in view

    Examples:
      | page                      |
      | portfolio                 |
      | reiBOT project page       |
      | Pyzza! project page       |
      | bdd-pipeline project page |

  # With cookies refused the address keeps the choice while the visit goes on, and the next visit starts in Spanish (R60, R2).
  @s22
  # First frame 5
  Scenario: First frame 5
    Given the browser refuses cookies
    And I open the portfolio with no stored language
    When I activate the language toggle
    And I activate the <project> panel's detail link
    Then the first frame of the <project> project page is in English, with its lang, tab title and description in English
    And the language of the <project> project page never changes in view
    When I open reimon.dev/
    Then the address is reimon.dev/es/

    Examples:
      | project      |
      | reiBOT       |
      | Pyzza!       |
      | bdd-pipeline |

  # With scripts off an address with no language leads to Spanish whatever was picked; the page is readable but static, and its toggle is a plain link (R60, R18).
  @s22
  # First frame 6
  Scenario: First frame 6
    Given English was stored by an earlier visit
    And scripts are off
    When I open the <page> keeping what is stored
    Then the <page> is in Spanish
    And the <page> shows all its content
    And the language toggle of the <page> is a link to its English address

    Examples:
      | page                      |
      | portfolio                 |
      | reiBOT project page       |
      | Pyzza! project page       |
      | bdd-pipeline project page |

  # With scripts off the bdd-pipeline case does not play (R60, R22).
  @s22
  # First frame 7
  Scenario: First frame 7
    Given scripts are off
    When I open the <page> with no stored language
    Then the bdd-pipeline case of the <page> stands still

    Examples:
      | page                      |
      | portfolio                 |
      | bdd-pipeline project page |

  # The browser's back button returns to the address it left, and the address says the language (R60, R18).
  @s21
  # First frame 8
  Scenario: First frame 8
    Given I open the portfolio with no stored language
    And I activate the <project> panel's detail link
    When I activate the language toggle
    And I go back to the portfolio by the browser's back button
    Then the first frame of the portfolio is in Spanish, with its lang, tab title and description in Spanish
    And the language of the portfolio never changes in view

    Examples:
      | project |
      | reiBOT  |
      | Pyzza!  |
