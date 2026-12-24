# mutation-stamp: sha256=4896f3e21598418a0ce593291ec50297a4f7064f3cb21ae87915ee23b53a1d8b
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:04:49.277527850Z","feature_name":"View transition","feature_path":"features/view-transition.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6d432ff0ac06fc8f9aaac18e94107401057f0d2cf5cefedd9d9d9a7a7503b27d","scenarios":[{"index":0,"name":"View transition 1","scenario_hash":"6830c5dee2aef080ac41ea4914b1ab6f5c0974df1517ee893bf8d6f40d410ee7","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":1,"name":"View transition 2","scenario_hash":"9a717c2678a0fdca71befe5b94d58777e6081b47dbdd527dfbd29aab57a5a7cb","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":2,"name":"View transition 3","scenario_hash":"4e33f8a81f759bbdde527c8406ab3165eeb4f70ddc5efd45ca4a760ce5b94b5e","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":3,"name":"View transition 4","scenario_hash":"2b73cf57fbb98960e322a53f620bdee07d421f846bccddb77076e9938e302ee2","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":4,"name":"View transition 5","scenario_hash":"6ccb061f938e663d428faa821c60091eeab506343a6d56779371d1f0aacd356c","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":5,"name":"View transition 6","scenario_hash":"b694d9bd716b3aa3389741ae455930f6c03ddaace96978821a5eb5c41b518a7a","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":6,"name":"View transition 7","scenario_hash":"ecdde44ee21d3162173135356a27299280ea3496d8834b050137122ef94c16f8","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":7,"name":"View transition 8","scenario_hash":"e5361d587142ec40d57bb250030c11ce8846a6c91bbe650252e66f76435d08a7","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":8,"name":"View transition 9","scenario_hash":"9e6491ee1bcbb8334c596636fca0a5b31f77f09ad135e0009777c885d6308b06","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":9,"name":"View transition 10","scenario_hash":"06013933f66fb6b347eee2379d88b1784ccea2143d7bd7e61ebc5f351a50383e","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":10,"name":"View transition 11","scenario_hash":"cb0ebfbf7a0c383cc6c056f1d2c20a6492fcd70358fad350fd1578aa050f329a","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":11,"name":"View transition 12","scenario_hash":"798218dbfa1ba19028c791993c03b3f5d1565962d2a9eb164cc61d85e7faae84","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":12,"name":"View transition 13","scenario_hash":"0339d746502418206abd5f3332bbee9dfe491012ac56dbad9a5062adff821e8e","mutation_count":46,"result":{"Total":46,"Killed":46,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"},{"index":13,"name":"View transition 14","scenario_hash":"a4654bf83ba64f4612899a40696219e161bd4ea7db594fff776da4017418a15a","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:04:49.277527850Z"}]}
# acceptance-mutation-manifest-end

Feature: View transition

  # Every page of the site takes part in cross-document view transitions between pages of the site (R59).
  @s34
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
      | Cinema CEFI project page           |
      | bdd-pipeline project page          |
      | Turnero project page               |
      | Tareas Hogar project page          |

  # Leaving by the panel's button, each shared element of the panel and its counterpart on the page carry one transition name, so it travels and resizes into the page's own composition (R59, R61, R51, R50).
  @s28 @s35
  # View transition 2
  Scenario: View transition 2
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then the <element> of the <project> panel and the <element> of the <project> project page carry the same transition name

    Examples:
      | project               | element                     |
      | Germinator            | title                       |
      | Germinator            | label                       |
      | Germinator            | spec rows                   |
      | Germinator            | phone                       |
      | Germinator            | caption                     |
      | reiBOT                | rings                       |
      | reiBOT                | eye                         |
      | reiBOT                | phone                       |
      | reiBOT                | title                       |
      | reiBOT                | label                       |
      | Pyzza!                | costing window              |
      | Pyzza!                | title                       |
      | Pyzza!                | label                       |
      | Centro de Estudiantes | photo                       |
      | Centro de Estudiantes | title                       |
      | Centro de Estudiantes | label                       |
      | Centro de Estudiantes | figure lines                |
      | Curso Inicial         | window                      |
      | Curso Inicial         | seal                        |
      | Curso Inicial         | title                       |
      | Curso Inicial         | label                       |
      | Curso Inicial         | ghost "16"                  |
      | Cinema CEFI           | screen                      |
      | Cinema CEFI           | title                       |
      | Cinema CEFI           | label                       |
      | Cinema CEFI           | left curtain                |
      | Cinema CEFI           | right curtain               |
      | bdd-pipeline          | logo                        |
      | bdd-pipeline          | title                       |
      | bdd-pipeline          | label                       |
      | bdd-pipeline          | role chain                  |
      | bdd-pipeline          | ghost "Given / When / Then" |
      | Turnero               | photo                       |
      | Turnero               | card                        |
      | Turnero               | title                       |
      | Turnero               | label                       |
      | Tareas Hogar          | phone                       |
      | Tareas Hogar          | title                       |
      | Tareas Hogar          | label                       |
      | Tareas Hogar          | callout                     |

  # The shared elements are these and no others; everything else of the page crosses with a fade (R59, R61).
  @s28 @s35
  # View transition 3
  Scenario: View transition 3
    Given I open the <project> project page with no stored language
    Then the elements of the <project> project page that carry a transition name are, and are only, "<elements>"

    Examples:
      | project               | elements                                                    |
      | Germinator            | title, label, spec rows, phone, caption                     |
      | reiBOT                | rings, eye, phone, title, label                             |
      | Pyzza!                | costing window, title, label                                |
      | Centro de Estudiantes | photo, title, label, figure lines                           |
      | Curso Inicial         | window, seal, title, label, ghost "16"                      |
      | Cinema CEFI           | screen, title, label, left curtain, right curtain           |
      | bdd-pipeline          | logo, title, label, role chain, ghost "Given / When / Then" |
      | Turnero               | photo, card, title, label                                   |
      | Tareas Hogar          | phone, title, label, callout                                |

  # On the portfolio only the panel being left carries the shared names, and only on its shared elements: Tareas Hogar's lead and badge carry none; at rest, none does (R59).
  @s34 @s36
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
      | Cinema CEFI           |
      | bdd-pipeline          |
      | Turnero               |
      | Tareas Hogar          |

  # Every way back animates the shared elements into their panel, with the portfolio placed on that panel; once the transition is over, no panel keeps the names (R59, R18).
  @s34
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
      | Cinema CEFI           | #cinema        | the back link of the Cinema CEFI project page                           |
      | Cinema CEFI           | #cinema        | the contact's way back button of the Cinema CEFI project page           |
      | Cinema CEFI           | #cinema        | the browser's back button                                               |
      | bdd-pipeline          | #bdd-pipeline  | the back link of the bdd-pipeline project page                          |
      | bdd-pipeline          | #bdd-pipeline  | the contact's way back button of the bdd-pipeline project page          |
      | bdd-pipeline          | #bdd-pipeline  | the browser's back button                                               |
      | Turnero               | #turnero       | the back link of the Turnero project page                               |
      | Turnero               | #turnero       | the contact's way back button of the Turnero project page               |
      | Turnero               | #turnero       | the browser's back button                                               |
      | Tareas Hogar          | #neurohogar    | the back link of the Tareas Hogar project page                          |
      | Tareas Hogar          | #neurohogar    | the contact's way back button of the Tareas Hogar project page          |
      | Tareas Hogar          | #neurohogar    | the browser's back button                                               |

  # The browser's forward button animates as well: the panel and the page carry the same names again (R59).
  @s34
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
      | Cinema CEFI           | #cinema        |
      | bdd-pipeline          | #bdd-pipeline  |
      | Turnero               | #turnero       |
      | Tareas Hogar          | #neurohogar    |

  # The shared elements travel in 0.6 s and the rest crosses in 0.35 s (R59).
  @s34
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
      | Cinema CEFI project page           | 0.6    | 0.35 |
      | bdd-pipeline project page          | 0.6    | 0.35 |
      | Turnero project page               | 0.6    | 0.35 |
      | Tareas Hogar project page          | 0.6    | 0.35 |

  # With reduced motion nothing animates: the page appears in place, whole and usable, both ways (R59, R21).
  @s34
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
      | Cinema CEFI           | #cinema        |
      | bdd-pipeline          | #bdd-pipeline  |
      | Turnero               | #turnero       |
      | Tareas Hogar          | #neurohogar    |

  # A browser without cross-document view transitions navigates plainly: the page opens whole and usable, its module loading at once (R59).
  @s34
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
      | Cinema CEFI           | #cinema        |
      | bdd-pipeline          | #bdd-pipeline  |
      | Turnero               | #turnero       |
      | Tareas Hogar          | #neurohogar    |

  # On a direct visit and when the page opens in a new tab nothing animates, and the module loads at once (R59).
  @s34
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
      | Cinema CEFI           | a direct visit |
      | Cinema CEFI           | a new tab      |
      | bdd-pipeline          | a direct visit |
      | bdd-pipeline          | a new tab      |
      | Turnero               | a direct visit |
      | Turnero               | a new tab      |
      | Tareas Hogar          | a direct visit |
      | Tareas Hogar          | a new tab      |

  # The other project page, Menú, and its panel have no shared elements: going to it, and back, is the plain crossfade of a same-site navigation (R59).
  @s37
  # View transition 11
  Scenario: View transition 11
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then no element of the portfolio carries a transition name
    And no element of the <project> project page carries a transition name
    When I go back to the portfolio by the back link of the <project> project page
    Then no element of the portfolio carries a transition name while the transition runs

    Examples:
      | project |
      | Menú    |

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

  # bdd-pipeline's summary of the run, its rail and its sections are not shared, nor are Germinator's leaf of traces, its figures and its sections, nor Curso Inicial's figures band and its weeks, nor Centro de Estudiantes' sections and its election, nor Cinema CEFI's letter board, its tickets, its film strip, its billboard and the projector's beam, nor Turnero del CED's calls, its sections, its monitor and its receipt; Turnero del CED's facts, its pitch and its buttons cross inside its card, not as elements of their own; nor are Tareas Hogar's pitch, its facts, its buttons, its stones, its checkboxes, its sections and its other phones: they cross with the fade (R59, R61, R51, R50).
  @s28 @s36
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
      | Cinema CEFI           | letter board                |
      | Cinema CEFI           | ticket                      |
      | Cinema CEFI           | film strip                  |
      | Cinema CEFI           | billboard                   |
      | Cinema CEFI           | projector's beam            |
      | bdd-pipeline          | summary of the run          |
      | bdd-pipeline          | rail                        |
      | bdd-pipeline          | section                     |
      | Turnero               | call                        |
      | Turnero               | section                     |
      | Turnero               | monitor                     |
      | Turnero               | receipt                     |
      | Turnero               | figure                      |
      | Turnero               | pitch                       |
      | Turnero               | header button               |
      | Tareas Hogar          | pitch                       |
      | Tareas Hogar          | figure                      |
      | Tareas Hogar          | header button               |
      | Tareas Hogar          | stones                      |
      | Tareas Hogar          | checkbox                    |
      | Tareas Hogar          | section                     |
      | Tareas Hogar          | phone of a section          |

  # On arrival through the transition the role chain travels into the page's chain as the page first paints it, and only then plays, as R61 says (R59, R61).
  @s23
  # View transition 14
  Scenario: View transition 14
    Given I open the portfolio at an address ending in <hash>
    When I activate the <project> panel's detail link
    Then the role chain of the <project> project page stays as the page first paints it while the transition runs
    And once the transition is over the <project> project page's case plays while about a third of it is on screen

    Examples:
      | project      | hash          |
      | bdd-pipeline | #bdd-pipeline |
