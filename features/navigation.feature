# mutation-stamp: sha256=ac4254fe9294e4605e62b8ecdee5d78fd51ce8ba0708f06a7e31bac03cb304cb
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:19.281095928Z","feature_name":"Navigation","feature_path":"features/navigation.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:00ea69fcb9dc494824adae5e151d8f28de43b84b5fec750dcca0b5d3c972a215","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Navigation

  # Navigation 1
  # Fourteen full-screen panels in order, with nothing collapsed (R4).
  Scenario: Navigation 1
    Given I open the portfolio with no stored language
    Then the page shows the fourteen panels in order with nothing collapsed

  # Navigation 2
  # One progress dot per panel marks the panel in view; the dots are not navigation.
  # The address names the panel in view without adding history entries (R4).
  Scenario: Navigation 2
    Given I open the portfolio with no stored language
    Then there is one progress dot per panel and only the first one is active
    And the progress dots are neither links nor buttons and are hidden from assistive technology
    When the seventh panel comes into view
    Then only the seventh progress dot is active
    And the address ends with the seventh panel's name without a new history entry
    When the first panel comes back into view
    Then the address has no panel name

  # Navigation 3
  # One main landmark, and Tab starts at the corner controls (R10).
  Scenario: Navigation 3
    Given I open the portfolio with no stored language
    Then the page has a single main landmark and Tab starts at the language toggle

  # Navigation 4
  # Every control is keyboard reachable and activatable (R10).
  Scenario: Navigation 4
    Given I open the portfolio with no stored language
    Then every control is a native button or link reachable with Tab
    When I focus the language toggle
    And I press Enter on the focused control
    Then the visible language is English

  # Navigation 5
  # Focus is visible and touch targets are at least 44 pixels (R10).
  Scenario: Navigation 5
    Given I open the portfolio with no stored language
    When I focus the language toggle
    Then the focused control shows a visible focus ring
    And every control has a touch target of at least 44 pixels

  # Navigation 6
  # Text contrast reaches 4.5 to 1 in both themes (R11).
  Scenario: Navigation 6
    Given I open the portfolio with no stored language
    Then text contrast is at least 4.5 to 1 in both themes

  # Navigation 7
  # A shared address with a panel name opens on that panel (R4).
  Scenario: Navigation 7
    Given I open the portfolio at the address of the education panel
    Then the education panel is in view and the address keeps its name
