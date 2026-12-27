# mutation-stamp: sha256=d34d24a8de33e54f76eac64489e9a78eb05c5cdebd73b584efa3c8851e479511
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-27T06:25:15.658016901Z","feature_name":"Language","feature_path":"features/language.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:bf347bb7e595e0c9f41a0b48a6756ec591910b26e0e1ed0f871d6c57e05f40b5","scenarios":[{"index":6,"name":"Language 7","scenario_hash":"96c83ad7f8f61192782c073a00edb4972ad90413e84076b00a5351a5591a85e6","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:33.522786062Z"},{"index":8,"name":"Language 9","scenario_hash":"5de54d4c89de1e41133a25206da536d1ee4f4613fab38b1b4d5b8892160611dc","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:33.522786062Z"},{"index":9,"name":"Language 10","scenario_hash":"bdf472f746ef0d65cb5ef55a527f0f05c9e93052ee52abb98e191cd54d43c90d","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:33.522786062Z"}]}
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

  # Code-like text (role ids, repository addresses, technology names) and the text a window header reproduces from the real app or site are not translated (R1, R43).
  @s2
  # Language 7
  Scenario: Language 7
    Given I have switched the portfolio to English
    Then the <panel> panel still shows "<text>"

    Examples:
      | panel                   | text                                  |
      | bdd-pipeline            | gherkin-writer                        |
      | reiBOT                  | Puppeteer                             |
      | Turnero del CED         | MySQL                                 |
      | Curso Inicial 2022      | Curso Inicial 2022 - UNLP Informática |
      | Mate, Tinta y Disparate | disparate.com.ar                      |

  # When the browser refuses cookies the address keeps the choice, and an address with no language opens in Spanish (R2).
  @s2
  # Language 8
  Scenario: Language 8
    Given the browser refuses cookies
    And I open the portfolio with no stored language
    When I activate the language toggle
    Then the visible language is English
    When I reload the portfolio
    Then the visible language is English
    When I open reimon.dev/
    Then the visible language is Spanish

  # The address says the language: the same link opens the same for everyone, whatever they picked before (R18, R60).
  @s2
  # Language 9
  Scenario: Language 9
    Given <picked> was picked on an earlier visit
    When I open reimon.dev<address>
    Then the visible language is <language>
    And the address is reimon.dev<address>

    Examples:
      | picked  | address         | language |
      | English | /es/            | Spanish  |
      | Spanish | /en/            | English  |
      | English | /es/#formacion  | Spanish  |
      | Spanish | /en/#germinator | English  |

  # An address with no language, the root and the ones pages had before, leads to the language picked before, with its panel (R18, R2).
  @s2
  # Language 10
  Scenario: Language 10
    Given <picked> was picked on an earlier visit
    When I open reimon.dev<address>
    Then the address is reimon.dev<opened>

    Examples:
      | picked  | address      | opened          |
      | English | /            | /en/            |
      | Spanish | /            | /es/            |
      | English | /#germinator | /en/#germinator |
      | English | /menu/       | /en/menu/       |
      | English | /disparate/  | /en/disparate/  |
      | Spanish | /pyzza/      | /es/pyzza/      |

  # The toggle moves the address to the other language, on the same panel (R18, R19).
  @s7
  # Language 11
  Scenario: Language 11
    Given I open reimon.dev/es/#cinema
    When I activate the language toggle
    Then the address is reimon.dev/en/#cinema
    When I activate the language toggle
    Then the address is reimon.dev/es/#cinema
