# mutation-stamp: sha256=9e5ade91c9d7e39f817600a53bfc238cd723c102dfa82251232487e8f88560ee
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:07.646077781Z","feature_name":"Language","feature_path":"features/language.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:783c8acea5920024e88804e6112f12007c993a1cec09fda3077238747f10a84f","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Language

  # Language 1
  # The page opens in Spanish when no language is stored (R1).
  Scenario: Language 1
    Given I open the portfolio with no stored language
    Then the visible language is Spanish
    And every visible string is in Spanish

  # Language 2
  # The toggle switches every visible string, image description and the page title to English (R1).
  Scenario: Language 2
    Given I open the portfolio with no stored language
    When I activate the language toggle
    Then the visible language is English
    And every visible string is in English

  # Language 3
  # The selected language is restored on the next visit (R2).
  Scenario: Language 3
    Given I have switched the portfolio to English
    When I reload the portfolio
    Then the visible language is English

  # Language 4
  # The English version keeps the same panels in the same order (R12).
  Scenario: Language 4
    Given I open the portfolio in Spanish
    When I activate the language toggle
    Then the panels are in the same order as in Spanish

  # Language 5
  # The selected theme is restored on the next visit (R2).
  Scenario: Language 5
    Given I have switched the portfolio to the light theme
    When I reload the portfolio
    Then the screen background is light
