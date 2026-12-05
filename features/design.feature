# mutation-stamp: sha256=f329b4b2f6ce84c767c4ef3512016e144c57a1ad83c3719cec26ee47bffb0ad1
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:18.474247272Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:a4834131d538a248e29598c16ca800da29ecf75bfffb6d5b8cd5a7aac55cd9e0","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Design

  # Design 1
  # The screen opens dark with a lime accent and the three self-hosted faces (R13).
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is lime
    And headings use Space Grotesk, body text Inter and technical data JetBrains Mono

  # Design 2
  # The theme toggle switches to light and offers to switch back (R13).
  Scenario: Design 2
    Given I open the portfolio with no stored language
    When I activate the theme toggle
    Then the screen background is light
    And the theme toggle offers to switch to the dark theme

  # Design 3
  # The hero holds the name, the role, the specialization and the CV download (§3).
  Scenario: Design 3
    Given I open the portfolio with no stored language
    Then the hero shows the name, the role, the specialization and the CV download

  # Design 4
  # Each app screenshot is a button that opens the viewer with its largest file; photos are not enlarged (R17).
  Scenario: Design 4
    Given I open the portfolio with no stored language
    Then every app screenshot is a button labelled "Ampliar captura" followed by its description
    And each one points to the largest file of its screenshot
    And no photo, logo or artwork is a button that enlarges it

  # Design 5
  # The English page names the same buttons in English (R17).
  Scenario: Design 5
    Given I have switched the portfolio to English
    Then every app screenshot is a button labelled "Enlarge screenshot" followed by its description
