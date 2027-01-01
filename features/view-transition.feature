# mutation-stamp: sha256=c238c64fd75cf88a19406f50ef2496f4bf00c097637f56b13bdde7673621cebe
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-31T20:37:48.167018987Z","feature_name":"View transition","feature_path":"features/view-transition.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:2cd219779c619538cc5b7dc890293fe159ef6a800f4ea3463820f9444cc243d5","scenarios":[{"index":0,"name":"View transition 1","scenario_hash":"eff13e3c2ada2aac94006aada9783c08d680bb57200431fbfe03172af3c776a0","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":1,"name":"View transition 2","scenario_hash":"6cdeec340a17d261eef0cb48205dd18b713b03fd597a601a9570b36a31ed248f","mutation_count":86,"result":{"Total":86,"Killed":86,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":2,"name":"View transition 3","scenario_hash":"cd7ee221dd341fd141a59fb52ab9557a1cc4e551748ce56fe3241a23873a85df","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":3,"name":"View transition 4","scenario_hash":"9a7877f40ebc8ee9fb11426fbd55ee5b8d87d3db7342e59cd7fd9a6adb60c239","mutation_count":11,"result":{"Total":11,"Killed":11,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":4,"name":"View transition 5","scenario_hash":"4f31a59babaa99ae5aa26817e610ce320a657a040696d8d8e5842c210a64f284","mutation_count":99,"result":{"Total":99,"Killed":99,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":5,"name":"View transition 6","scenario_hash":"28adc2a2e932757bbb2bd17f2865aea49a46ee51f51ee2566415e36de7c34d0d","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":6,"name":"View transition 7","scenario_hash":"f2b5e2f301037688e43a55409a69edcf6cf878ad74c65028490112da82a058b7","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":7,"name":"View transition 8","scenario_hash":"7dcaaed967aada7c8fb13efaeafd04055121e14331bd6dcf79bf6a95b3699181","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":8,"name":"View transition 9","scenario_hash":"de3187dda6a83b2686b8a2f5bbb1cd28cfe86540cf7a69774adce8b60ea366b9","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":9,"name":"View transition 10","scenario_hash":"5f5c52b2cc18165c584d93bcf83637b2eeec183459a643a7e699e532088fd27e","mutation_count":44,"result":{"Total":44,"Killed":44,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":10,"name":"View transition 12","scenario_hash":"798218dbfa1ba19028c791993c03b3f5d1565962d2a9eb164cc61d85e7faae84","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":11,"name":"View transition 13","scenario_hash":"9ff14d870ab495347eaa96e599ba5d76d2474c023efe7126b874aae241d75d12","mutation_count":114,"result":{"Total":114,"Killed":114,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":12,"name":"View transition 14","scenario_hash":"a4654bf83ba64f4612899a40696219e161bd4ea7db594fff776da4017418a15a","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":14,"name":"View transition 16","scenario_hash":"05b0534c949625ad27b00968ac0288d6a39fc091593288258a0f5ada3ab622ba","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":15,"name":"View transition 17","scenario_hash":"7e661a4d95122b2da9d6890dfec72850adbe311a1f8b20a616f9c447fcda3740","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"},{"index":16,"name":"View transition 18","scenario_hash":"e7fb731fa88ee95ee7ac5523ccc7ba0f23f33e3eb9bac175d8ec4025aa57a2cc","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-31T20:37:48.167018987Z"}]}
# acceptance-mutation-manifest-end

Feature: View transition

  # Every page of the site takes part in cross-document view transitions between pages of the site (R59).
  @s43
  # View transition 1
  Scenario: View transition 1
    Given I open the <page> with no stored language
    Then the <page> takes part in cross-document view transitions between pages of the site

    Examples:
      | page                                 |
      | portfolio                            |
      | Germinator project page              |
      | reiBOT project page                  |
      | Pyzza! project page                  |
      | Centro de Estudiantes project page   |
      | Curso Inicial project page           |
      | Cinema CEFI project page             |
      | bdd-pipeline project page            |
      | Turnero project page                 |
      | Tareas Hogar project page            |
      | Menú project page                    |
      | Mate, Tinta y Disparate project page |

  # Leaving by the panel's button, each shared element of the panel and its counterpart on the page carry one transition name, so it travels and resizes into the page's own composition; Curso Inicial's window becomes the page's month, its title included (R59, R61, R51, R50, R57, R53).
  @s39 @s44
  # View transition 2
  Scenario: View transition 2
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then the <element> of the <project> panel and the <element> of the <project> project page carry the same transition name

    Examples:
      | project                 | element                     |
      | Germinator              | title                       |
      | Germinator              | label                       |
      | Germinator              | spec rows                   |
      | Germinator              | phone                       |
      | Germinator              | caption                     |
      | reiBOT                  | rings                       |
      | reiBOT                  | eye                         |
      | reiBOT                  | phone                       |
      | reiBOT                  | title                       |
      | reiBOT                  | label                       |
      | Pyzza!                  | title                       |
      | Pyzza!                  | label                       |
      | Centro de Estudiantes   | photo                       |
      | Centro de Estudiantes   | title                       |
      | Centro de Estudiantes   | label                       |
      | Centro de Estudiantes   | figure lines                |
      | Curso Inicial           | window                      |
      | Curso Inicial           | seal                        |
      | Curso Inicial           | title                       |
      | Curso Inicial           | label                       |
      | Cinema CEFI             | screen                      |
      | Cinema CEFI             | title                       |
      | Cinema CEFI             | label                       |
      | Cinema CEFI             | left curtain                |
      | Cinema CEFI             | right curtain               |
      | bdd-pipeline            | logo                        |
      | bdd-pipeline            | title                       |
      | bdd-pipeline            | label                       |
      | bdd-pipeline            | role chain                  |
      | bdd-pipeline            | ghost "Given / When / Then" |
      | Turnero                 | photo                       |
      | Turnero                 | card                        |
      | Turnero                 | title                       |
      | Turnero                 | label                       |
      | Tareas Hogar            | phone                       |
      | Tareas Hogar            | title                       |
      | Tareas Hogar            | label                       |
      | Menú                    | phone                       |
      | Menú                    | title                       |
      | Menú                    | label                       |
      | Mate, Tinta y Disparate | window                      |
      | Mate, Tinta y Disparate | title                       |
      | Mate, Tinta y Disparate | label                       |

  # The shared elements are these and no others; everything else of the page crosses with a fade (R59, R61).
  @s39 @s44
  # View transition 3
  Scenario: View transition 3
    Given I open the <project> project page with no stored language
    Then the elements of the <project> project page that carry a transition name are, and are only, "<elements>"

    Examples:
      | project                 | elements                                                    |
      | Germinator              | title, label, spec rows, phone, caption                     |
      | reiBOT                  | rings, eye, phone, title, label                             |
      | Pyzza!                  | title, label                                                |
      | Centro de Estudiantes   | photo, title, label, figure lines                           |
      | Curso Inicial           | window, seal, title, label                                  |
      | Cinema CEFI             | screen, title, label, left curtain, right curtain           |
      | bdd-pipeline            | logo, title, label, role chain, ghost "Given / When / Then" |
      | Turnero                 | photo, card, title, label                                   |
      | Tareas Hogar            | phone, title, label                                         |
      | Menú                    | phone, title, label                                         |
      | Mate, Tinta y Disparate | window, title, label                                        |

  # On the portfolio only the panel being left carries the shared names, being the panel in view, and only on its shared elements: Tareas Hogar's lead, callout and badge and Menú's lead and badge carry none, nor do Mate, Tinta y Disparate's lead, buttons, flow and badge, nor Pyzza!'s lead, costing window and button, nor Curso Inicial's ghost "16", lead and button; at rest, none does (R59).
  @s17
  # View transition 4
  Scenario: View transition 4
    Given I open the portfolio with no stored language
    Then no element of the portfolio carries a transition name
    When I activate the <project> panel's detail link
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And no panel of the portfolio other than the <project> panel carries a transition name

    Examples:
      | project                 |
      | Germinator              |
      | reiBOT                  |
      | Pyzza!                  |
      | Centro de Estudiantes   |
      | Curso Inicial           |
      | Cinema CEFI             |
      | bdd-pipeline            |
      | Turnero                 |
      | Tareas Hogar            |
      | Menú                    |
      | Mate, Tinta y Disparate |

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
      | project                 | hash                | way                                                                       |
      | Germinator              | #germinator         | the back link of the Germinator project page                              |
      | Germinator              | #germinator         | the contact's way back button of the Germinator project page              |
      | Germinator              | #germinator         | the browser's back button                                                 |
      | reiBOT                  | #reibot             | the back link of the reiBOT project page                                  |
      | reiBOT                  | #reibot             | the contact's way back button of the reiBOT project page                  |
      | reiBOT                  | #reibot             | the browser's back button                                                 |
      | Pyzza!                  | #pyzza              | the back link of the Pyzza! project page                                  |
      | Pyzza!                  | #pyzza              | the contact's way back button of the Pyzza! project page                  |
      | Pyzza!                  | #pyzza              | the browser's back button                                                 |
      | Centro de Estudiantes   | #centro-estudiantes | the back link of the Centro de Estudiantes project page                   |
      | Centro de Estudiantes   | #centro-estudiantes | the contact's way back button of the Centro de Estudiantes project page   |
      | Centro de Estudiantes   | #centro-estudiantes | the browser's back button                                                 |
      | Curso Inicial           | #curso-inicial      | the back link of the Curso Inicial project page                           |
      | Curso Inicial           | #curso-inicial      | the contact's way back button of the Curso Inicial project page           |
      | Curso Inicial           | #curso-inicial      | the browser's back button                                                 |
      | Cinema CEFI             | #cinema             | the back link of the Cinema CEFI project page                             |
      | Cinema CEFI             | #cinema             | the contact's way back button of the Cinema CEFI project page             |
      | Cinema CEFI             | #cinema             | the browser's back button                                                 |
      | bdd-pipeline            | #bdd-pipeline       | the back link of the bdd-pipeline project page                            |
      | bdd-pipeline            | #bdd-pipeline       | the contact's way back button of the bdd-pipeline project page            |
      | bdd-pipeline            | #bdd-pipeline       | the browser's back button                                                 |
      | Turnero                 | #turnero            | the back link of the Turnero project page                                 |
      | Turnero                 | #turnero            | the contact's way back button of the Turnero project page                 |
      | Turnero                 | #turnero            | the browser's back button                                                 |
      | Tareas Hogar            | #tareas-hogar       | the back link of the Tareas Hogar project page                            |
      | Tareas Hogar            | #tareas-hogar       | the contact's way back button of the Tareas Hogar project page            |
      | Tareas Hogar            | #tareas-hogar       | the browser's back button                                                 |
      | Menú                    | #menu               | the back link of the Menú project page                                    |
      | Menú                    | #menu               | the contact's way back button of the Menú project page                    |
      | Menú                    | #menu               | the browser's back button                                                 |
      | Mate, Tinta y Disparate | #disparate          | the back link of the Mate, Tinta y Disparate project page                 |
      | Mate, Tinta y Disparate | #disparate          | the contact's way back button of the Mate, Tinta y Disparate project page |
      | Mate, Tinta y Disparate | #disparate          | the browser's back button                                                 |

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
      | project                 | hash                |
      | Germinator              | #germinator         |
      | reiBOT                  | #reibot             |
      | Pyzza!                  | #pyzza              |
      | Centro de Estudiantes   | #centro-estudiantes |
      | Curso Inicial           | #curso-inicial      |
      | Cinema CEFI             | #cinema             |
      | bdd-pipeline            | #bdd-pipeline       |
      | Turnero                 | #turnero            |
      | Tareas Hogar            | #tareas-hogar       |
      | Menú                    | #menu               |
      | Mate, Tinta y Disparate | #disparate          |

  # The shared elements travel in 0.6 s and the rest crosses in 0.35 s (R59).
  @s43
  # View transition 7
  Scenario: View transition 7
    Given I open the <page> with no stored language
    Then on the <page> the shared elements travel in <shared> seconds and the rest crosses in <rest> seconds

    Examples:
      | page                                 | shared | rest |
      | portfolio                            | 0.6    | 0.35 |
      | Germinator project page              | 0.6    | 0.35 |
      | reiBOT project page                  | 0.6    | 0.35 |
      | Pyzza! project page                  | 0.6    | 0.35 |
      | Centro de Estudiantes project page   | 0.6    | 0.35 |
      | Curso Inicial project page           | 0.6    | 0.35 |
      | Cinema CEFI project page             | 0.6    | 0.35 |
      | bdd-pipeline project page            | 0.6    | 0.35 |
      | Turnero project page                 | 0.6    | 0.35 |
      | Tareas Hogar project page            | 0.6    | 0.35 |
      | Menú project page                    | 0.6    | 0.35 |
      | Mate, Tinta y Disparate project page | 0.6    | 0.35 |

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
      | project                 | hash                |
      | Germinator              | #germinator         |
      | reiBOT                  | #reibot             |
      | Pyzza!                  | #pyzza              |
      | Centro de Estudiantes   | #centro-estudiantes |
      | Curso Inicial           | #curso-inicial      |
      | Cinema CEFI             | #cinema             |
      | bdd-pipeline            | #bdd-pipeline       |
      | Turnero                 | #turnero            |
      | Tareas Hogar            | #tareas-hogar       |
      | Menú                    | #menu               |
      | Mate, Tinta y Disparate | #disparate          |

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
      | project                 | hash                |
      | Germinator              | #germinator         |
      | reiBOT                  | #reibot             |
      | Pyzza!                  | #pyzza              |
      | Centro de Estudiantes   | #centro-estudiantes |
      | Curso Inicial           | #curso-inicial      |
      | Cinema CEFI             | #cinema             |
      | bdd-pipeline            | #bdd-pipeline       |
      | Turnero                 | #turnero            |
      | Tareas Hogar            | #tareas-hogar       |
      | Menú                    | #menu               |
      | Mate, Tinta y Disparate | #disparate          |

  # On a direct visit and when the page opens in a new tab nothing animates, and the module loads at once (R59).
  @s43
  # View transition 10
  Scenario: View transition 10
    Given I arrive at the <project> project page by <arrival>
    Then no view transition runs
    And the module of the <project> project page loads at once
    And the <project> project page is in place, whole and usable

    Examples:
      | project                 | arrival        |
      | Germinator              | a direct visit |
      | Germinator              | a new tab      |
      | reiBOT                  | a direct visit |
      | reiBOT                  | a new tab      |
      | Pyzza!                  | a direct visit |
      | Pyzza!                  | a new tab      |
      | Centro de Estudiantes   | a direct visit |
      | Centro de Estudiantes   | a new tab      |
      | Curso Inicial           | a direct visit |
      | Curso Inicial           | a new tab      |
      | Cinema CEFI             | a direct visit |
      | Cinema CEFI             | a new tab      |
      | bdd-pipeline            | a direct visit |
      | bdd-pipeline            | a new tab      |
      | Turnero                 | a direct visit |
      | Turnero                 | a new tab      |
      | Tareas Hogar            | a direct visit |
      | Tareas Hogar            | a new tab      |
      | Menú                    | a direct visit |
      | Menú                    | a new tab      |
      | Mate, Tinta y Disparate | a direct visit |
      | Mate, Tinta y Disparate | a new tab      |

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

  # bdd-pipeline's summary of the run, its rail and its sections are not shared, nor are Germinator's leaf of traces, its figures and its sections, nor Curso Inicial's pitch, its field, its button, its classroom, its grid, its four bits and its app's window, nor Centro de Estudiantes' sections and its election, nor Cinema CEFI's letter board, its tickets, its film strip, its billboard and the projector's beam, nor Turnero del CED's queues, its ticket, its room, its printer and its settings; Turnero del CED's pitch and its line of what to do cross inside its card, not as elements of their own; nor are Tareas Hogar's pitch, its buttons, the row of its chore, its sections and its other phones, nor Menú's pitch, its facts, its buttons, its band, its sections, its month window, its other phones, its shopping list and its merge, nor Mate, Tinta y Disparate's pitch, its buttons, its ropes, its hung pieces but the window, its sheets and its moments, nor Pyzza!'s pitch, its buttons, its two pizzas, its bill, its menu and its windows: they cross with the fade (R59, R61, R51, R50, R57, R64, R55).
  @s39 @s45
  # View transition 13
  Scenario: View transition 13
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then no <piece> of the <project> project page carries a transition name

    Examples:
      | project                 | piece                       |
      | Germinator              | leaf of traces              |
      | Germinator              | figure                      |
      | Germinator              | section                     |
      | Centro de Estudiantes   | section                     |
      | Centro de Estudiantes   | election row                |
      | Centro de Estudiantes   | margin note of the election |
      | Curso Inicial           | pitch                       |
      | Curso Inicial           | field                       |
      | Curso Inicial           | button of the division      |
      | Curso Inicial           | classroom                   |
      | Curso Inicial           | grid                        |
      | Curso Inicial           | four bits                   |
      | Curso Inicial           | app's window                |
      | Cinema CEFI             | letter board                |
      | Cinema CEFI             | ticket                      |
      | Cinema CEFI             | film strip                  |
      | Cinema CEFI             | billboard                   |
      | Cinema CEFI             | projector's beam            |
      | bdd-pipeline            | summary of the run          |
      | bdd-pipeline            | rail                        |
      | bdd-pipeline            | section                     |
      | Turnero                 | queue                       |
      | Turnero                 | ticket                      |
      | Turnero                 | room                        |
      | Turnero                 | printer                     |
      | Turnero                 | settings                    |
      | Turnero                 | pitch                       |
      | Turnero                 | line of what to do          |
      | Pyzza!                  | pitch                       |
      | Pyzza!                  | header button               |
      | Pyzza!                  | pizza                       |
      | Pyzza!                  | cut pizza                   |
      | Pyzza!                  | bill                        |
      | Pyzza!                  | menu                        |
      | Pyzza!                  | window                      |
      | Tareas Hogar            | pitch                       |
      | Tareas Hogar            | header button               |
      | Tareas Hogar            | row of the chore            |
      | Tareas Hogar            | section                     |
      | Tareas Hogar            | phone of a section          |
      | Menú                    | pitch                       |
      | Menú                    | figure                      |
      | Menú                    | header button               |
      | Menú                    | band                        |
      | Menú                    | section                     |
      | Menú                    | month window                |
      | Menú                    | phone of a section          |
      | Menú                    | shopping list               |
      | Menú                    | merge                       |
      | Mate, Tinta y Disparate | pitch                       |
      | Mate, Tinta y Disparate | header button               |
      | Mate, Tinta y Disparate | rope                        |
      | Mate, Tinta y Disparate | hung flyer                  |
      | Mate, Tinta y Disparate | hung card                   |
      | Mate, Tinta y Disparate | sheet                       |
      | Mate, Tinta y Disparate | piece on the clothesline    |
      | Mate, Tinta y Disparate | moment after the first      |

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

  # Leaving by the hero's quality seal the pages cross with the fade alone: nothing of the hero carries a name, the seal's logo included, and neither does the bdd-pipeline panel, which is not in view (R59, R40).
  @s15 @s17 @s18
  # View transition 15
  Scenario: View transition 15
    Given I open the portfolio with no stored language
    When I activate the hero's quality seal
    Then the bdd-pipeline project page is open in the same tab
    And no element of the portfolio carries a transition name while the transition runs

  # Coming back from the bdd-pipeline page to a place where its panel is not in view, nothing carries a name: the browser's back to the hero, and the page's links to the portfolio and to the panels of other projects (R59, R48).
  @s17 @s18
  # View transition 16
  Scenario: View transition 16
    Given I open the portfolio with no stored language
    And I activate the hero's quality seal
    When I go back to the portfolio by <way>
    Then no element of the portfolio carries a transition name while the transition runs
    And the <panel> panel is in view
    And once the transition is over no element of the portfolio carries a transition name

    Examples:
      | way                                                                      | panel                   |
      | the browser's back button                                                | hero                    |
      | the usage row "Este sitio" of the bdd-pipeline project page              | hero                    |
      | the usage row "Germinator" of the bdd-pipeline project page              | Germinator              |
      | the usage row "Tareas Hogar" of the bdd-pipeline project page            | Tareas Hogar            |
      | the usage row "Mate, Tinta y Disparate" of the bdd-pipeline project page | Mate, Tinta y Disparate |
      | the usage row "Menú" of the bdd-pipeline project page                    | Menú                    |

  # Every way back to the bdd-pipeline panel travels with the shared elements, also after arriving by the hero's quality seal, as the panel is then the one in view (R59).
  @s17 @s18
  # View transition 17
  Scenario: View transition 17
    Given I open the portfolio with no stored language
    And I activate the hero's quality seal
    When I go back to the portfolio by <way>
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And the <project> panel is in view and the address ends in <hash>
    And once the transition is over no element of the portfolio carries a transition name

    Examples:
      | project      | hash          | way                                                            |
      | bdd-pipeline | #bdd-pipeline | the back link of the bdd-pipeline project page                 |
      | bdd-pipeline | #bdd-pipeline | the contact's way back button of the bdd-pipeline project page |

  # Arriving from the hero's quality seal the page's role chain crosses with the fade as the page first paints it, and then plays as R61 says (R61, R59).
  @s19
  # View transition 18
  Scenario: View transition 18
    Given I open the portfolio with no stored language
    When I activate the hero's quality seal
    Then the role chain of the <project> project page stays as the page first paints it while the transition runs
    And once the transition is over the <project> project page's case plays while about a third of it is on screen

    Examples:
      | project      |
      | bdd-pipeline |
