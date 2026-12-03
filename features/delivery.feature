# mutation-stamp: sha256=5bb2eb20e3cba4d9629d477a78b7beb6d15e7bac74c6933aa072d920a83e5861
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T19:48:20.450450427Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:2a3bd021d49f857427ddae308c8273713ad78cd25ab9371c0cf5bb568952c392","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Delivery

  # Delivery 1
  # Only public repository URLs are rendered as project links inside their cards (S5).
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then only github.com/neurohogar/tareas-hogar and github.com/reimonlp/mate-tinta-disparate are rendered as links

  # Delivery 2
  # Printing keeps every section expanded and hides controls (S7).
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
