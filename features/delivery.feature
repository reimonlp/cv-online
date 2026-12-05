# mutation-stamp: sha256=8c4da65886b9a0002c86c0d1dc2fd5f1a91b1eb4f2e26e4dd54faaf42807cf73
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-05T18:04:06.346364891Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c73791dd32547486141273a9c6eaf8931a7c84dd0f87b91ce4cb6b62e7145e26","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Delivery

  # Delivery 1
  # Only public links are rendered, and they open in a new tab without the opener (R5).
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then only the Tareas Hogar repository, the course pages and the GitHub profile are rendered as links, in page order
    And every external link opens in a new tab without access to the opener

  # Delivery 2
  # Printing keeps every panel, hides controls and prints dark on light A4 portrait (R7).
  Scenario: Delivery 2
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then every panel is printed
    And the toggles, the progress dots, the hero portrait and decorative artwork are hidden
    And the printed page is A4 portrait with dark ink on a light background

  # Delivery 3
  # The site has no runtime dependencies and self-hosts its fonts (R8).
  Scenario: Delivery 3
    Given I open the portfolio with no stored language
    Then the page loads only its own module script and stylesheet
    And Space Grotesk, Inter and JetBrains Mono are served from assets/fonts

  # Delivery 4
  # The static build carries the CNAME and the unchanged CV files (R9).
  Scenario: Delivery 4
    Given I build the portfolio
    Then dist/ contains the static site and a CNAME for reimon.dev
    And dist/ ships cv.pdf and cv.html unchanged

  # Delivery 5
  # The hero downloads the printable CV (R9).
  Scenario: Delivery 5
    Given I open the portfolio with no stored language
    Then the hero link "Descargar CV" downloads cv.pdf

  # Delivery 6
  # Images below the hero load lazily and the faculty logo swaps on small screens (R15).
  Scenario: Delivery 6
    Given I open the portfolio with no stored language
    Then every image below the hero loads lazily
    And the faculty logo has a narrow version for small screens

  # Delivery 7
  # The page has a title, a description, a link preview and a favicon (R16).
  Scenario: Delivery 7
    Given I open the portfolio with no stored language
    Then the page has a title, a description, a link preview image and a favicon
