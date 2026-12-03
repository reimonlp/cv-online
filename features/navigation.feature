# mutation-stamp: sha256=804914faace52ed6a35424ed90b06832d86bc5efefd674373fc1e14fe46579aa
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T18:43:50.963007646Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:f1274349bd894aefb43adb98d948aba311b16fb2d2398393b36870577615588a","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Navigation 1
  # Every section except header and profile starts collapsed (S4).
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then every section except header and profile is collapsed

  # Navigation 2
  # A section can be expanded and collapsed (S4).
  Scenario: Navigation 2
    Given I open the portfolio with no stored language
    When I expand the section "Featured projects"
    Then the section "Featured projects" is expanded
    When I collapse the section "Featured projects"
    Then the section "Featured projects" is collapsed

  # Navigation 3
  # Every control is keyboard reachable and activatable (S10).
  Scenario: Navigation 3
    Given I open the portfolio with no stored language
    When I focus the control of the section "Featured projects"
    And I press Enter on the focused control
    Then the section "Featured projects" is expanded

  # Navigation 4
  # Focus is visible (S10).
  Scenario: Navigation 4
    Given I open the portfolio with no stored language
    When I focus the control of the section "Featured projects"
    Then the focused control shows a visible focus state

  # Navigation 5
  # Text contrast reaches 4.5 to 1 (S11).
  Scenario: Navigation 5
    Given I open the portfolio with no stored language
    Then text contrast is at least 4.5 to 1
