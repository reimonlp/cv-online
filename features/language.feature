# mutation-stamp: sha256=9e5ade91c9d7e39f817600a53bfc238cd723c102dfa82251232487e8f88560ee
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T05:42:07.646077781Z","feature_name":"Language","feature_path":"features/language.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:783c8acea5920024e88804e6112f12007c993a1cec09fda3077238747f10a84f","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Language

  # The page opens in Spanish when no language is stored (R1).
  @s1
  # Language 1
  Scenario: Language 1
    Given I open the portfolio with no stored language
    Then the visible language is Spanish
    And every visible string is in Spanish

  # The toggle switches every visible string, image description and the page title to English (R1).
  @s1
  # Language 2
  Scenario: Language 2
    Given I open the portfolio with no stored language
    When I activate the language toggle
    Then the visible language is English
    And every visible string is in English

  # The selected language is restored on the next visit (R2).
  @s2
  # Language 3
  Scenario: Language 3
    Given I have switched the portfolio to English
    When I reload the portfolio
    Then the visible language is English

  # The English version keeps the same panels in the same order (R12).
  # Language 4
  Scenario: Language 4
    Given I open the portfolio in Spanish
    When I activate the language toggle
    Then the panels are in the same order as in Spanish

  # The selected theme is restored on the next visit (R2).
  @s2
  # Language 5
  Scenario: Language 5
    Given I have switched the portfolio to the light theme
    When I reload the portfolio
    Then the screen background is light

  # reiBOT's sample chat reproduces the real bot: it stays in Spanish in English too, marked as Spanish and labelled so (R1).
  @s1
  # Language 6
  Scenario: Language 6
    Given I have switched the portfolio to English
    Then every message of reiBOT's sample chat is in Spanish and marked as Spanish
    And reiBOT's sample chat is labelled "Sample chat with reiBOT, in Spanish as the bot spoke"

  # Code-like text (role ids, commands, technology names) is not translated (R1).
  @s1
  # Language 7
  Scenario: Language 7
    Given I have switched the portfolio to English
    Then the <panel> panel still shows "<text>"

    Examples:
      | panel        | text                           |
      | bdd-pipeline | gherkin-writer                 |
      | bdd-pipeline | bdd-pipeline acceptance-mutate |
      | reiBOT       | whatsapp-web.js                |

  # When the browser refuses local storage the choice lasts for the visit and the page still works (R2).
  @s2
  # Language 8
  Scenario: Language 8
    Given the browser refuses local storage
    And I open the portfolio with no stored language
    When I activate the language toggle
    And I activate the theme toggle
    Then the visible language is English
    And the screen background is light
    When I reload the portfolio
    Then the visible language is Spanish
    And the screen background is dark
