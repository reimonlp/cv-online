# mutation-stamp: sha256=47be1f66e0062d4582aa7210415984551eab53d120f4755c21c23b6344e0cdec
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-20T19:55:42.583006579Z","feature_name":"View transition","feature_path":"features/view-transition.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:b4908a3e5ff5c11ec93e48f7be99fa989db39c59497aaa20264aac4f2e637245","scenarios":[{"index":0,"name":"View transition 1","scenario_hash":"7db65d459672b128af1d2ee7e2cd47696f03d0d400b11d9ba20954c513707a0b","mutation_count":7,"result":{"Total":7,"Killed":7,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":1,"name":"View transition 2","scenario_hash":"6f88c015605fb866e8b15b3a29b7756c4d5894e3fa8a0aebdcf25ef4e580140a","mutation_count":44,"result":{"Total":44,"Killed":44,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":2,"name":"View transition 3","scenario_hash":"47da1bf21a2823e3c022d0a704376f8fe5843915d9993624f0d2e81029540d30","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":3,"name":"View transition 4","scenario_hash":"b79b0276871ae386267b4876794111267eccfd63bc767c687425514decabfdba","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":4,"name":"View transition 5","scenario_hash":"eedadb480923e7596c3f59c0ef20a1b00eb95db10d806c7f995c9f31f5383729","mutation_count":45,"result":{"Total":45,"Killed":45,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":5,"name":"View transition 6","scenario_hash":"5479855d006ff5234b70efa3ac37a2416a132d4c2161903e1789dcc9990260b6","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":6,"name":"View transition 7","scenario_hash":"b50ef64adc8ed3d6c1929dd177126d77cc500b77a56316576cb65b0d87443431","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":7,"name":"View transition 8","scenario_hash":"37331682878c684152f54c2318353a46c79ec9ed31d514dbbf202b1913b6f142","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":8,"name":"View transition 9","scenario_hash":"01eb3403de97966eca179513eed1f797f0ebed83e68459240830bfcd7e5deefa","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":9,"name":"View transition 10","scenario_hash":"776b75efd60d397597b50830f761677684444d8c19de2097a61f14a0c42e6195","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":10,"name":"View transition 11","scenario_hash":"1085199c84bc786620b2a9e3aeac53aea54cbebe1e70460c1459d936388bfde2","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":11,"name":"View transition 12","scenario_hash":"798218dbfa1ba19028c791993c03b3f5d1565962d2a9eb164cc61d85e7faae84","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"},{"index":12,"name":"View transition 13","scenario_hash":"87251a9208df75fcd11478028037b8ab6aa48686af1e0c1f63d54026bc14148e","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-20T19:55:42.583006579Z"}]}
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
