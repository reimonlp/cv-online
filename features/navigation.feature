# mutation-stamp: sha256=e41f433aedb5fb4f4b661b644dc258554170c5b84ffb5203dd77f716d4385004
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T19:48:23.023316469Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:f1274349bd894aefb43adb98d948aba311b16fb2d2398393b36870577615588a","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Navigation 1
  # Every section is visible and expanded on initial load with zero accordion controls (S4).
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then every section is visible and expanded without collapse controls

  # Navigation 2
  # A quick-jump navigation bar links to the main sections (S4).
  Scenario: Navigation 2
    Given I open the portfolio with no stored language
    Then a quick-jump navigation bar links to the main sections

  # Navigation 3
  # Every control is keyboard reachable and activatable (S10).
  Scenario: Navigation 3
    Given I open the portfolio with no stored language
    Then every control is reachable with Tab and activatable with Enter or Space
    When I focus the language toggle
    And I press Enter on the focused control
    Then the visible language is English

  # Navigation 4
  # Focus is visible (S10).
  Scenario: Navigation 4
    Given I open the portfolio with no stored language
    When I focus the language toggle
    Then the focused control shows a visible focus state

  # Navigation 5
  # Text contrast reaches 4.5 to 1 (S11).
  Scenario: Navigation 5
    Given I open the portfolio with no stored language
    Then text contrast is at least 4.5 to 1
