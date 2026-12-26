# mutation-stamp: sha256=2526bf77d325e943410d175df973333788260abb0dc9cabccae62b025886e101
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T21:51:20.798704352Z","feature_name":"Contact and facts","feature_path":"features/contact-and-facts.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:2758cae542e90473640ef9fb54b345ab858ddb6e20960ac78d53d7bd4dd21985","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Contact and facts

  # The contact panel shows the closing line, the email, the location, a GitHub link and the CV download (R3).
  # Contact and facts 1
  Scenario: Contact and facts 1
    Given I open the portfolio with no stored language
    Then the contact panel shows "25 años en el mundo de las PC. Integro hardware, software e IA, del cliente a la solución."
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

  # Every technology the page names is in the printable CV of its language (R6, R63, §3).
  @s15
  # Contact and facts 3
  Scenario: Contact and facts 3
    Given I open the portfolio in <language>
    Then every technology the page names appears in <cv>

    Examples:
      | language | cv         |
      | Spanish  | cv.html    |
      | English  | cv-en.html |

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

  # The CV in English is the same document as the one in Spanish: the same entries, lines, chips, figures and addresses, drawn by one stylesheet (R63).
  # Contact and facts 6
  Scenario: Contact and facts 6
    Given I open the printable CV
    Then cv-en.html has the entries, the lines and the chips of cv.html, in the same order
    And each line of cv-en.html gives the figures of its line in cv.html, and only "9 out of 10" adds one
    And cv-en.html shows the addresses of cv.html, with "/en" after those that lead to the site in English
    And cv.html and cv-en.html are drawn by cv.css alone

  # What the CV in English says of its own: the role of the hero, the degree as studies that were not finished, the grade with its scale (R63, R62).
  # Contact and facts 7
  Scenario: Contact and facts 7
    Given I open the printable CV
    Then cv-en.html states "<claim>"

    Examples:
      | claim                                                |
      | IT Consultant · Web Development, Linux Systems & IoT |
      | Degree studies in Computer Science — UNLP            |
      | 9 courses passed                                     |
      | 9 out of 10 (2022)                                   |

  # Each PDF is printed from its page: it says every line of it, on two A4 pages (R63, R9).
  # Contact and facts 8
  Scenario: Contact and facts 8
    Given I open the printable CV
    Then <pdf> says every line of <page>
    And <pdf> is two A4 pages

    Examples:
      | pdf       | page       |
      | cv.pdf    | cv.html    |
      | cv-en.pdf | cv-en.html |
