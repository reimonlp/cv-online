Feature: View transition

  # Every page of the site takes part in cross-document view transitions between pages of the site (R59).
  @s16
  # View transition 1
  Scenario: View transition 1
    Given I open the <page> with no stored language
    Then the <page> takes part in cross-document view transitions between pages of the site

    Examples:
      | page                      |
      | portfolio                 |
      | reiBOT project page       |
      | Pyzza! project page       |
      | bdd-pipeline project page |

  # Leaving by the panel's button, each shared element of the panel and its counterpart on the page carry one transition name, so it travels and resizes into the page's own composition (R59).
  @s16 @s17 @s18 @s24
  # View transition 2
  Scenario: View transition 2
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then the <element> of the <project> panel and the <element> of the <project> project page carry the same transition name

    Examples:
      | project | element        |
      | reiBOT  | rings          |
      | reiBOT  | eye            |
      | reiBOT  | phone          |
      | reiBOT  | title          |
      | reiBOT  | label          |
      | Pyzza!  | costing window |
      | Pyzza!  | title          |
      | Pyzza!  | label          |

  # The shared elements are these and no others; everything else of the page crosses with a fade (R59).
  @s17
  # View transition 3
  Scenario: View transition 3
    Given I open the <project> project page with no stored language
    Then the elements of the <project> project page that carry a transition name are, and are only, "<elements>"

    Examples:
      | project | elements                        |
      | reiBOT  | rings, eye, phone, title, label |
      | Pyzza!  | costing window, title, label    |

  # On the portfolio only the panel being left carries the shared names; at rest, none does (R59).
  @s16 @s17
  # View transition 4
  Scenario: View transition 4
    Given I open the portfolio with no stored language
    Then no element of the portfolio carries a transition name
    When I activate the <project> panel's detail link
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And no panel of the portfolio other than the <project> panel carries a transition name

    Examples:
      | project |
      | reiBOT  |
      | Pyzza!  |

  # Every way back animates the shared elements into their panel, with the portfolio placed on that panel; once the transition is over, no panel keeps the names (R59, R18).
  @s16 @s18 @s24
  # View transition 5
  Scenario: View transition 5
    Given I open the portfolio at an address ending in <hash>
    And I activate the <project> panel's detail link
    When I go back to the portfolio by <way>
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And the <project> panel is in view and the address ends in <hash>
    And once the transition is over no element of the portfolio carries a transition name

    Examples:
      | project | hash    | way                                                      |
      | reiBOT  | #reibot | the back link of the reiBOT project page                 |
      | reiBOT  | #reibot | the contact's way back button of the reiBOT project page |
      | reiBOT  | #reibot | the browser's back button                                |
      | Pyzza!  | #pizzas | the back link of the Pyzza! project page                 |
      | Pyzza!  | #pizzas | the contact's way back button of the Pyzza! project page |
      | Pyzza!  | #pizzas | the browser's back button                                |

  # The browser's forward button animates as well: the panel and the page carry the same names again (R59).
  @s18
  # View transition 6
  Scenario: View transition 6
    Given I open the portfolio at an address ending in <hash>
    And I activate the <project> panel's detail link
    And I go back to the portfolio by the browser's back button
    When I go forward by the browser's forward button
    Then the <project> panel carries the same transition names as the <project> project page while the transition runs
    And the <project> project page is open in the same tab

    Examples:
      | project | hash    |
      | reiBOT  | #reibot |
      | Pyzza!  | #pizzas |

  # The shared elements travel in 0.6 s and the rest crosses in 0.35 s (R59).
  @s16
  # View transition 7
  Scenario: View transition 7
    Given I open the <page> with no stored language
    Then on the <page> the shared elements travel in <shared> seconds and the rest crosses in <rest> seconds

    Examples:
      | page                | shared | rest |
      | portfolio           | 0.6    | 0.35 |
      | reiBOT project page | 0.6    | 0.35 |
      | Pyzza! project page | 0.6    | 0.35 |

  # With reduced motion nothing animates: the page appears in place, whole and usable, both ways (R59, R21).
  @s19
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
      | project | hash    |
      | reiBOT  | #reibot |
      | Pyzza!  | #pizzas |

  # A browser without cross-document view transitions navigates plainly: the page opens whole and usable, its module loading at once (R59).
  @s19 @s23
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
      | project | hash    |
      | reiBOT  | #reibot |
      | Pyzza!  | #pizzas |

  # On a direct visit and when the page opens in a new tab nothing animates, and the module loads at once (R59).
  @s19 @s23
  # View transition 10
  Scenario: View transition 10
    Given I arrive at the <project> project page by <arrival>
    Then no view transition runs
    And the module of the <project> project page loads at once
    And the <project> project page is in place, whole and usable

    Examples:
      | project | arrival        |
      | reiBOT  | a direct visit |
      | reiBOT  | a new tab      |
      | Pyzza!  | a direct visit |
      | Pyzza!  | a new tab      |

  # The other eight project pages and their panels have no shared elements: going to them, and back, is the plain crossfade of a same-site navigation (R59).
  @s20
  # View transition 11
  Scenario: View transition 11
    Given I open the portfolio with no stored language
    When I activate the <project> panel's detail link
    Then no element of the portfolio carries a transition name
    And no element of the <project> project page carries a transition name
    When I go back to the portfolio by the back link of the <project> project page
    Then no element of the portfolio carries a transition name while the transition runs

    Examples:
      | project               |
      | bdd-pipeline          |
      | Germinator            |
      | Tareas Hogar          |
      | Turnero               |
      | Curso Inicial         |
      | Cinema CEFI           |
      | Centro de Estudiantes |
      | Menú                  |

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
