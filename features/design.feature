# mutation-stamp: sha256=3792fcbc68dad2278636bc8051cae1db52afeaab27835ebd4713ee28e5786587
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T18:43:49.316978477Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6ffe71b627a0e06af0a8c965d285b0deb8ea244c45f4d2573ca4f5081947b141","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Design

  # Design 1
  # The screen uses a dark theme with a green/cyan accent and mono for technical data (S13).
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is green or cyan
    And technical data uses a monospace face

  # Design 2
  # A fixed header holds name, role and language toggle (S14).
  Scenario: Design 2
    Given I open the portfolio with no stored language
    Then a fixed header at the top shows the name, the role and the language toggle

  # Design 3
  # Sections form a single-column accordion (S15).
  Scenario: Design 3
    Given I open the portfolio with no stored language
    Then the sections are a single-column accordion

  # Design 4
  # Print uses a light background and black text (S16).
  Scenario: Design 4
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the printed page has a light background and black text
