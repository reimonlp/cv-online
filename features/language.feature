# mutation-stamp: sha256=ba6025d775b305e94128db9b622401d3b39a9599f983c96a26207f58b57e331d
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T18:43:50.138694047Z","feature_name":"Language","feature_path":"features/language.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:502d2661b248ff9dcb8f7ec63e1f089bbbf516249ef13e911488f31f98e4b9ae","scenarios":[]}
# acceptance-mutation-manifest-end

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
