# mutation-stamp: sha256=b720a8845adfcddfb4981555f2e324bafbdce4090a7c2f40c2e18383e68cac4c
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T18:04:05.020240122Z","feature_name":"Contact and facts","feature_path":"features/contact-and-facts.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c3f1a780983b748f9484001c7aebdd8e94bb9358bd8353a8a8e53615294712cb","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Contact and facts

  # The contact panel shows the closing line, the email, the location, a GitHub link and the CV download (R3).
  # Contact and facts 1
  Scenario: Contact and facts 1
    Given I open the portfolio with no stored language
    Then the contact panel shows "Unos 25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución."
    And the contact panel shows contacto@reimon.dev and the location
    And the contact panel links to https://github.com/reimonlp in a new tab
    And the contact panel downloads cv.pdf

  # No phone number is rendered in either language (R3).
  # Contact and facts 2
  Scenario: Contact and facts 2
    Given I open the portfolio with no stored language
    Then no phone number is in the page DOM
    When I activate the language toggle
    Then no phone number is in the page DOM

  # Every technology the page names is in the printable CV (R6, §3).
  @s15
  # Contact and facts 3
  Scenario: Contact and facts 3
    Given I open the portfolio with no stored language
    Then every technology the page names appears in cv.html

  # Excluded facts never appear in either language (R6).
  # Contact and facts 4
  Scenario: Contact and facts 4
    Given I open the portfolio with no stored language
    Then the page shows no excluded fact
    When I activate the language toggle
    Then the page shows no excluded fact

  # The masseur line of the printable CV names Aguas Grandes, without a link, and cv.pdf says the same (R26).
  @s14
  # Contact and facts 5
  Scenario: Contact and facts 5
    Given I open the printable CV
    Then the masseur line of cv.html reads "credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante)"
    And the masseur line of cv.html has no link
    And cv.pdf names Aguas Grandes in its masseur line
