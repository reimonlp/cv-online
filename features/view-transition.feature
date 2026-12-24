# mutation-stamp: sha256=0510a5d0d3ca320c2f67fa950c2aa11791cd98a0cb8814eee10fb0b9b02ed13f
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-24T13:34:50.191669284Z","feature_name":"View transition","feature_path":"features/view-transition.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6d432ff0ac06fc8f9aaac18e94107401057f0d2cf5cefedd9d9d9a7a7503b27d","scenarios":[{"index":0,"name":"View transition 1","scenario_hash":"10c9652726743d65d6364dc11451121160698bed19dcb36ddca61116dd2570d8","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":1,"name":"View transition 2","scenario_hash":"f0d3c878b37e46d9088eb2650fdfba2fa928a7a3937ffe0597a21a6d15feac33","mutation_count":80,"result":{"Total":80,"Killed":80,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":2,"name":"View transition 3","scenario_hash":"02066d55d5acbf2387524cc37a4351c84c65b9441c5b9d82e3d47940d90a914d","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":3,"name":"View transition 4","scenario_hash":"4a3b7d713e9dc4bc3605c93f29b5b48c127a86df243c6d9e9a68a433e300dac4","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":4,"name":"View transition 5","scenario_hash":"537ee3a3458fc8cc7867b4139400a02272e7f7f91a65648a6304202d88fd2c7b","mutation_count":81,"result":{"Total":81,"Killed":81,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":5,"name":"View transition 6","scenario_hash":"38c4f60b449b95cc676397778717edd6346c76001a45c5babd199c337ab184c6","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":6,"name":"View transition 7","scenario_hash":"cc741ba30513bc05d44eb7d1345a821a13f0d4cc7d834bd5c0ce6068e1d79976","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":7,"name":"View transition 8","scenario_hash":"52beedc5ed0cac0931ea0e73bbdfd0366b06f7341c279a674f9977db655920e9","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":8,"name":"View transition 9","scenario_hash":"b4520455f80d44a11737ad1f1cab78d199f15db38c0740eda8206ee493e9bcb9","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":9,"name":"View transition 10","scenario_hash":"00b5f366c14c297af401300782bc9376bb9ee456df84b07f694abd8928e182ff","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":10,"name":"View transition 11","scenario_hash":"909d7054365f3db962c6fbf51e4e0ad5147ca6cbed18ca60ae04efa9bdd33bba","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":11,"name":"View transition 12","scenario_hash":"798218dbfa1ba19028c791993c03b3f5d1565962d2a9eb164cc61d85e7faae84","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":12,"name":"View transition 13","scenario_hash":"e7c8d6fe51626e47d45e5f159edb22b6929019011e8a4d202228c71cfd45e268","mutation_count":60,"result":{"Total":60,"Killed":60,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"},{"index":13,"name":"View transition 14","scenario_hash":"a4654bf83ba64f4612899a40696219e161bd4ea7db594fff776da4017418a15a","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-24T13:34:50.191669284Z"}]}
# acceptance-mutation-manifest-end

Feature: View transition

  # Every page of the site takes part in cross-document view transitions between pages of the site (R59).
  @s43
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
      | Menú project page                  |

  # Leaving by the panel's button, each shared element of the panel and its counterpart on the page carry one transition name, so it travels and resizes into the page's own composition (R59, R61, R51, R50, R57).
  @s39 @s44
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
      | Menú                  | phone                       |
      | Menú                  | title                       |
      | Menú                  | label                       |

  # The shared elements are these and no others; everything else of the page crosses with a fade (R59, R61).
  @s39 @s44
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
      | Menú                  | phone, title, label                                         |

  # On the portfolio only the panel being left carries the shared names, and only on its shared elements: Tareas Hogar's and Menú's lead and badge carry none; at rest, none does (R59).
  @s39 @s43 @s45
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
      | Menú                  |

  # Every way back animates the shared elements into their panel, with the portfolio placed on that panel; once the transition is over, no panel keeps the names (R59, R18).
  @s43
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
      | Menú                  | #menu          | the back link of the Menú project page                                  |
      | Menú                  | #menu          | the contact's way back button of the Menú project page                  |
      | Menú                  | #menu          | the browser's back button                                               |

  # The browser's forward button animates as well: the panel and the page carry the same names again (R59).
  @s43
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
      | Menú                  | #menu          |

  # The shared elements travel in 0.6 s and the rest crosses in 0.35 s (R59).
  @s43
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
      | Menú project page                  | 0.6    | 0.35 |

  # With reduced motion nothing animates: the page appears in place, whole and usable, both ways (R59, R21).
  @s43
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
      | Menú                  | #menu          |

  # A browser without cross-document view transitions navigates plainly: the page opens whole and usable, its module loading at once (R59).
  @s43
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
      | Menú                  | #menu          |

  # On a direct visit and when the page opens in a new tab nothing animates, and the module loads at once (R59).
  @s43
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
      | Menú                  | a direct visit |
      | Menú                  | a new tab      |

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

  # bdd-pipeline's summary of the run, its rail and its sections are not shared, nor are Germinator's leaf of traces, its figures and its sections, nor Curso Inicial's figures band and its weeks, nor Centro de Estudiantes' sections and its election, nor Cinema CEFI's letter board, its tickets, its film strip, its billboard and the projector's beam, nor Turnero del CED's calls, its sections, its monitor and its receipt; Turnero del CED's facts, its pitch and its buttons cross inside its card, not as elements of their own; nor are Tareas Hogar's pitch, its facts, its buttons, its stones, its checkboxes, its sections and its other phones, nor Menú's pitch, its facts, its buttons, its band, its sections, its month window, its other phones, its shopping list and its merge: they cross with the fade (R59, R61, R51, R50, R57).
  @s39 @s45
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
      | Menú                  | pitch                       |
      | Menú                  | figure                      |
      | Menú                  | header button               |
      | Menú                  | band                        |
      | Menú                  | section                     |
      | Menú                  | month window                |
      | Menú                  | phone of a section          |
      | Menú                  | shopping list               |
      | Menú                  | merge                       |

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
