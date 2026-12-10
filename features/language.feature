# mutation-stamp: sha256=dad507c38f912e34abf74935fad0e3f43d9b92200c0b5ca3b961585f1fe17795
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T21:59:27.453895191Z","feature_name":"Language","feature_path":"features/language.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c2746eeea0735b9febf61f8d455c6b15f556502ab75dc032762938e7322e105f","scenarios":[{"index":6,"name":"Language 7","scenario_hash":"2996f080dd9502f83fdc968307f155a3d2673887e0f86d942fb2a16c2bbf62ca","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:59:27.453895191Z"}]}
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

  # A theme stored by an earlier visit is ignored: the page opens dark, the one theme (R2, R20).
  @s2 @s8 @s21
  # Language 5
  Scenario: Language 5
    Given a light theme was stored by an earlier visit
    And I open the portfolio with no stored language
    Then the screen background is dark

  # reiBOT's sample chat reproduces the real bot: it stays in Spanish in English too, marked as Spanish and labelled so (R1).
  @s1
  # Language 6
  Scenario: Language 6
    Given I have switched the portfolio to English
    Then every message of reiBOT's sample chat is in Spanish and marked as Spanish
    And reiBOT's sample chat is labelled "Sample chat with reiBOT, in Spanish as the bot spoke"

  # Code-like text (role ids, repository addresses, technology names, the class frame captions Git and socket.io) and the text a window header or a phone address pill reproduces from the real app or site are not translated (R1, R29, R43, R45).
  @s1 @s7
  # Language 7
  Scenario: Language 7
    Given I have switched the portfolio to English
    Then the <panel> panel still shows "<text>"

    Examples:
      | panel                   | text                                  |
      | bdd-pipeline            | gherkin-writer                        |
      | bdd-pipeline            | github.com/reimonlp/bdd-pipeline      |
      | reiBOT                  | whatsapp-web.js                       |
      | Centro de Estudiantes   | Git                                   |
      | Centro de Estudiantes   | socket.io                             |
      | Curso Inicial 2022      | Curso Inicial 2022 - UNLP Informática |
      | Mate, Tinta y Disparate | disparate.com.ar                      |

  # When the browser refuses local storage the choice lasts for the visit and the page still works (R2).
  @s2
  # Language 8
  Scenario: Language 8
    Given the browser refuses local storage
    And I open the portfolio with no stored language
    When I activate the language toggle
    Then the visible language is English
    When I reload the portfolio
    Then the visible language is Spanish
