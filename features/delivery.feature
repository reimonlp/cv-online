Feature: Delivery

  # Delivery 1
  # Only public repository URLs are rendered as links (S5).
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then only github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate are rendered as links

  # Delivery 2
  # Printing expands sections and hides controls (S7).
  Scenario: Delivery 2
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then every section is expanded
    And all interactive controls are hidden
    And the printed page is A4 portrait

  # Delivery 3
  # The site has no runtime dependencies (S8).
  Scenario: Delivery 3
    Given I open the portfolio with no stored language
    Then the page makes no runtime API call and loads no third-party script, analytics or external font

  # Delivery 4
  # The static build carries the CNAME (S9).
  Scenario: Delivery 4
    Given I build the portfolio
    Then dist/ contains the static site and a CNAME for reimon.dev
