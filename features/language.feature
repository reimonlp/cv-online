Feature: Language

  # Language 1
  # The page opens in Spanish when no language is stored (S1).
  Scenario: Language 1
    Given I open the portfolio with no stored language
    Then the visible language is Spanish
    And every visible string is in Spanish

  # Language 2
  # The toggle switches every visible string to English (S1).
  Scenario: Language 2
    Given I open the portfolio with no stored language
    When I activate the language toggle
    Then the visible language is English
    And every visible string is in English

  # Language 3
  # The selected language is restored on the next visit (S2).
  Scenario: Language 3
    Given I have switched the portfolio to English
    When I reload the portfolio
    Then the visible language is English

  # Language 4
  # The English translation keeps the same section order (S12).
  Scenario: Language 4
    Given I open the portfolio in Spanish
    When I activate the language toggle
    Then the sections are in the same order as in Spanish
