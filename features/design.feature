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
