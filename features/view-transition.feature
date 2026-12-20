# mutation-stamp: sha256=4f005e9c079e9dedc73ab89cd067b3786f3eaa45b5eaa5e9dfe320e7c1cf2da4
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-20T17:20:23.034794062Z","feature_name":"View transition","feature_path":"features/view-transition.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:b4908a3e5ff5c11ec93e48f7be99fa989db39c59497aaa20264aac4f2e637245","scenarios":[{"index":0,"name":"View transition 1","scenario_hash":"6a76cd0f645d2db55722d6afece7337110e9533dcf937cb14af27f1c65895e9a","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":1,"name":"View transition 2","scenario_hash":"6eaa19b2d8389628e779bbaa31a1641949b87ec01d63d0a6b9280d2642e42b95","mutation_count":34,"result":{"Total":34,"Killed":34,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":2,"name":"View transition 3","scenario_hash":"f475abfeb3cb98023f9ba30b46adeb2b65813286bd46dae6ccf84eb923c3119b","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":3,"name":"View transition 4","scenario_hash":"9c3002a48e548cf15114f39161cbfc06e2e376c8b0640e6431fe35dc3dba260f","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":4,"name":"View transition 5","scenario_hash":"440cdbe3fa15b97cc9943718d26dd7e3b36d08e88312dcc8767ab717952e10f0","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":5,"name":"View transition 6","scenario_hash":"92cf207cbd11baf93f40372b08d56db514fdf33bab35197d1f4c16843055b634","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":6,"name":"View transition 7","scenario_hash":"a5452a12fe23f760d32d09c41665e6f57333b3f6261a87c85f03b5970a452bea","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":7,"name":"View transition 8","scenario_hash":"4bf1e0ee92c5dfed2a89dc9658f14212a553f8b5e1bfb4b5ae6dd78477e4f77d","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":8,"name":"View transition 9","scenario_hash":"d03dc1ac3f222c1c9abbbc7ef6c26d0d081f3f95839e991821b7a6f2d69968a4","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":9,"name":"View transition 10","scenario_hash":"8279a3107de46ecd8f5d5c9ecc122a8742cb71afa12a3530fc5bc4981781a02b","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":10,"name":"View transition 11","scenario_hash":"a83da7f32eb61574b0831d7241d08878641989be96b5010a19d4a21142df9498","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":11,"name":"View transition 12","scenario_hash":"798218dbfa1ba19028c791993c03b3f5d1565962d2a9eb164cc61d85e7faae84","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"},{"index":12,"name":"View transition 13","scenario_hash":"bb1b2e2864bfd31e83195492e6a4f8e58d8b8afa1c6ad897146c348df9707ee4","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-20T17:20:23.034794062Z"}]}
# acceptance-mutation-manifest-end

Feature: View transition

  # Every page of the site takes part in cross-document view transitions between pages of the site (R59).
  @s15
  # View transition 1
  Scenario: View transition 1
    Given I open the <page> with no stored language
    Then the <page> takes part in cross-document view transitions between pages of the site

    Examples:
      | page                               |
      | portfolio                          |
      | Germinator project page            |
      | reiBOT project page                |
      | Pyzza! project page                |
      | Centro de Estudiantes project page |
      | Curso Inicial project page         |
      | bdd-pipeline project page          |

  # Leaving by the panel's button, each shared element of the panel and its counterpart on the page carry one transition name, so it travels and resizes into the page's own composition (R59).
  @s4 @s15 @s16
  # View transition 2
  Scenario: View transition 2
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then the <element> of the <project> panel and the <element> of the <project> project page carry the same transition name

    Examples:
      | project               | element         |
      | Germinator            | title           |
      | Germinator            | label           |
      | Germinator            | spec rows       |
      | Germinator            | phone           |
      | Germinator            | caption         |
      | reiBOT                | rings           |
      | reiBOT                | eye             |
      | reiBOT                | phone           |
      | reiBOT                | title           |
      | reiBOT                | label           |
      | Pyzza!                | costing window  |
      | Pyzza!                | title           |
      | Pyzza!                | label           |
      | Centro de Estudiantes | photo           |
      | Centro de Estudiantes | title           |
      | Centro de Estudiantes | label           |
      | Centro de Estudiantes | card of figures |
      | Curso Inicial         | window          |
      | Curso Inicial         | seal            |
      | Curso Inicial         | title           |
      | Curso Inicial         | label           |
      | Curso Inicial         | ghost "16"      |

  # The shared elements are these and no others; everything else of the page crosses with a fade (R59).
  @s16
  # View transition 3
  Scenario: View transition 3
    Given I open the <project> project page with no stored language
    Then the elements of the <project> project page that carry a transition name are, and are only, "<elements>"

    Examples:
      | project               | elements                                |
      | Germinator            | title, label, spec rows, phone, caption |
      | reiBOT                | rings, eye, phone, title, label         |
      | Pyzza!                | costing window, title, label            |
      | Centro de Estudiantes | photo, title, label, card of figures    |
      | Curso Inicial         | window, seal, title, label, ghost "16"  |

  # On the portfolio only the panel being left carries the shared names; at rest, none does (R59).
  @s15
  # View transition 4
  Scenario: View transition 4
    Given I open the portfolio with no stored language
    Then no element of the portfolio carries a transition name
    When I activate the <project> panel's detail link
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And no panel of the portfolio other than the <project> panel carries a transition name

    Examples:
      | project               |
      | Germinator            |
      | reiBOT                |
      | Pyzza!                |
      | Centro de Estudiantes |
      | Curso Inicial         |

  # Every way back animates the shared elements into their panel, with the portfolio placed on that panel; once the transition is over, no panel keeps the names (R59, R18).
  @s4 @s15
  # View transition 5
  Scenario: View transition 5
    Given I open the portfolio at an address ending in <hash>
    And I activate the <project> panel's detail link
    When I go back to the portfolio by <way>
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And the <project> panel is in view and the address ends in <hash>
    And once the transition is over no element of the portfolio carries a transition name

    Examples:
      | project               | hash           | way                                                                     |
      | Germinator            | #proyectos     | the back link of the Germinator project page                            |
      | Germinator            | #proyectos     | the contact's way back button of the Germinator project page            |
      | Germinator            | #proyectos     | the browser's back button                                               |
      | reiBOT                | #reibot        | the back link of the reiBOT project page                                |
      | reiBOT                | #reibot        | the contact's way back button of the reiBOT project page                |
      | reiBOT                | #reibot        | the browser's back button                                               |
      | Pyzza!                | #pizzas        | the back link of the Pyzza! project page                                |
      | Pyzza!                | #pizzas        | the contact's way back button of the Pyzza! project page                |
      | Pyzza!                | #pizzas        | the browser's back button                                               |
      | Centro de Estudiantes | #leadership    | the back link of the Centro de Estudiantes project page                 |
      | Centro de Estudiantes | #leadership    | the contact's way back button of the Centro de Estudiantes project page |
      | Centro de Estudiantes | #leadership    | the browser's back button                                               |
      | Curso Inicial         | #curso-inicial | the back link of the Curso Inicial project page                         |
      | Curso Inicial         | #curso-inicial | the contact's way back button of the Curso Inicial project page         |
      | Curso Inicial         | #curso-inicial | the browser's back button                                               |

  # The browser's forward button animates as well: the panel and the page carry the same names again (R59).
  @s15
  # View transition 6
  Scenario: View transition 6
    Given I open the portfolio at an address ending in <hash>
    And I activate the <project> panel's detail link
    And I go back to the portfolio by the browser's back button
    When I go forward by the browser's forward button
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And the <project> project page is open in the same tab

    Examples:
      | project               | hash           |
      | Germinator            | #proyectos     |
      | reiBOT                | #reibot        |
      | Pyzza!                | #pizzas        |
      | Centro de Estudiantes | #leadership    |
      | Curso Inicial         | #curso-inicial |

  # The shared elements travel in 0.6 s and the rest crosses in 0.35 s (R59).
  @s15
  # View transition 7
  Scenario: View transition 7
    Given I open the <page> with no stored language
    Then on the <page> the shared elements travel in <shared> seconds and the rest crosses in <rest> seconds

    Examples:
      | page                               | shared | rest |
      | portfolio                          | 0.6    | 0.35 |
      | Germinator project page            | 0.6    | 0.35 |
      | reiBOT project page                | 0.6    | 0.35 |
      | Pyzza! project page                | 0.6    | 0.35 |
      | Centro de Estudiantes project page | 0.6    | 0.35 |
      | Curso Inicial project page         | 0.6    | 0.35 |

  # With reduced motion nothing animates: the page appears in place, whole and usable, both ways (R59, R21).
  @s15
  # View transition 8
  Scenario: View transition 8
    Given reduced motion is on
    And I open the portfolio at an address ending in <hash>
    When I activate the <project> panel's detail link
    Then nothing animates in the transition to the <project> project page
    And the <project> project page is in place, whole and usable
    When I go back to the portfolio by the back link of the <project> project page
    Then nothing animates in the transition to the portfolio
    And the <project> panel is in view and the address ends in <hash>

    Examples:
      | project               | hash           |
      | Germinator            | #proyectos     |
      | reiBOT                | #reibot        |
      | Pyzza!                | #pizzas        |
      | Centro de Estudiantes | #leadership    |
      | Curso Inicial         | #curso-inicial |

  # A browser without cross-document view transitions navigates plainly: the page opens whole and usable, its module loading at once (R59).
  @s15
  # View transition 9
  Scenario: View transition 9
    Given the browser has no cross-document view transitions
    And I open the portfolio at an address ending in <hash>
    When I activate the <project> panel's detail link
    Then the <project> project page is open in the same tab
    And no view transition runs
    And the module of the <project> project page loads at once
    And the <project> project page is in place, whole and usable
    When I go back to the portfolio by the back link of the <project> project page
    Then the <project> panel is in view and the address ends in <hash>

    Examples:
      | project               | hash           |
      | Germinator            | #proyectos     |
      | reiBOT                | #reibot        |
      | Pyzza!                | #pizzas        |
      | Centro de Estudiantes | #leadership    |
      | Curso Inicial         | #curso-inicial |

  # On a direct visit and when the page opens in a new tab nothing animates, and the module loads at once (R59).
  @s15
  # View transition 10
  Scenario: View transition 10
    Given I arrive at the <project> project page by <arrival>
    Then no view transition runs
    And the module of the <project> project page loads at once
    And the <project> project page is in place, whole and usable

    Examples:
      | project               | arrival        |
      | Germinator            | a direct visit |
      | Germinator            | a new tab      |
      | reiBOT                | a direct visit |
      | reiBOT                | a new tab      |
      | Pyzza!                | a direct visit |
      | Pyzza!                | a new tab      |
      | Centro de Estudiantes | a direct visit |
      | Centro de Estudiantes | a new tab      |
      | Curso Inicial         | a direct visit |
      | Curso Inicial         | a new tab      |

  # The other five project pages and their panels have no shared elements: going to them, and back, is the plain crossfade of a same-site navigation (R59).
  @s18
  # View transition 11
  Scenario: View transition 11
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then no element of the portfolio carries a transition name
    And no element of the <project> project page carries a transition name
    When I go back to the portfolio by the back link of the <project> project page
    Then no element of the portfolio carries a transition name while the transition runs

    Examples:
      | project      |
      | bdd-pipeline |
      | Tareas Hogar |
      | Turnero      |
      | Cinema CEFI  |
      | Menú         |

  # The arriving page's module loads only once the transition is over, so the page is whole in its first frame and the transition is not dropped (R59, §7).
  @s23
  # View transition 12
  Scenario: View transition 12
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then the module of the <project> project page has not loaded while the transition runs
    And the module of the <project> project page loads once the transition is over
    When I go back to the portfolio by the back link of the <project> project page
    Then the module of the portfolio has not loaded while the transition runs
    And the module of the portfolio loads once the transition is over

    Examples:
      | project |
      | reiBOT  |
      | Pyzza!  |
      | Menú    |

  # Germinator's leaf of traces, its figures and its sections are not shared, nor are Curso Inicial's figures band and its weeks, nor Centro de Estudiantes' sections and its election: they cross with the fade (R59).
  @s17
  # View transition 13
  Scenario: View transition 13
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then no <piece> of the <project> project page carries a transition name

    Examples:
      | project               | piece                       |
      | Germinator            | leaf of traces              |
      | Germinator            | figure                      |
      | Germinator            | section                     |
      | Centro de Estudiantes | section                     |
      | Centro de Estudiantes | election row                |
      | Centro de Estudiantes | margin note of the election |
      | Curso Inicial         | figures band                |
      | Curso Inicial         | week row                    |
