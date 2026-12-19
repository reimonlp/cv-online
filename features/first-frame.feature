Feature: First frame

  # The build prerenders the portfolio and every project page: each arrives with its content already in the page (§7, R60).
  @s23
  # First frame 1
  Scenario: First frame 1
    Given I build the portfolio
    Then dist/<file> holds the content of its page before any script runs

    Examples:
      | file                          |
      | index.html                    |
      | bdd-pipeline/index.html       |
      | germinator/index.html         |
      | tareas-hogar/index.html       |
      | turnero/index.html            |
      | reibot/index.html             |
      | curso-inicial/index.html      |
      | cinema/index.html             |
      | pyzza/index.html              |
      | centro-estudiantes/index.html |
      | menu/index.html               |

  # With English stored, every prerendered page arrives in English from its first frame, its lang, tab title and description included, on a direct visit, a reload and a transition, and the language never flips in view (R60, R48).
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

  # Switching the language on a project page is switching it everywhere: the way back to the portfolio arrives in the new language from its first frame (R60, R48).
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
      | reiBOT      | the browser's back button                     |
      | Pyzza!      | the browser's back button                     |
      | Cinema CEFI | the back link of the Cinema CEFI project page |

  # With no stored language every page arrives in Spanish, the default (R60, R1).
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

  # In a browser that refuses local storage a switch lasts for the page, and the next page arrives in Spanish (R60, R2).
  @s22
  # First frame 5
  Scenario: First frame 5
    Given the browser refuses local storage
    And I open the portfolio with no stored language
    When I activate the language toggle
    And I activate the <project> panel's detail link
    Then the first frame of the <project> project page is in Spanish, with its lang, tab title and description in Spanish
    And the language of the <project> project page never changes in view

    Examples:
      | project      |
      | reiBOT       |
      | Pyzza!       |
      | bdd-pipeline |

  # With scripts off a page arrives in Spanish whatever is stored, readable but static: no language toggle (R60).
  @s22
  # First frame 6
  Scenario: First frame 6
    Given English was stored by an earlier visit
    And scripts are off
    When I open the <page> keeping what is stored
    Then the <page> is in Spanish
    And the <page> shows all its content
    And the <page> shows no language toggle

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
