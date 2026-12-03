# mutation-stamp: sha256=e4a181cf589af459f3665c4e611a69d68c23abb33186be57644e931c00eb5bf9
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T19:48:21.311163516Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6ffe71b627a0e06af0a8c965d285b0deb8ea244c45f4d2573ca4f5081947b141","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Design

  # Design 1
  # The screen uses a layered dark theme with a green/cyan accent and mono for technical data (S13).
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is green or cyan
    And technical data uses a monospace face

  # Design 2
  # A hero header holds name, role with subtitle, and toggles (S14).
  Scenario: Design 2
    Given I open the portfolio with no stored language
    Then a hero header at the top shows the name, the role with subtitle, the language toggle and the theme toggle

  # Design 3
  # Sections present scannable cards, categorized skills, and inline project links (S15).
  Scenario: Design 3
    Given I open the portfolio with no stored language
    Then skills are grouped by category and projects appear in scannable cards

  # Design 4
  # Print uses a light background and black text, and the theme toggle switches to light mode (S13, S16).
  Scenario: Design 4
    Given I open the portfolio with no stored language
    When I activate the theme toggle
    Then the screen background is light
    When I print the portfolio
    Then the printed page has a light background and black text
