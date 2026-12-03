# mutation-stamp: sha256=38b34b80d4d2e19a8edbe43ef21f5725667730dff5c4aa374bd74dcaa9916402
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-03T19:48:19.601607444Z","feature_name":"Contact and facts","feature_path":"features/contact-and-facts.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:c3f1a780983b748f9484001c7aebdd8e94bb9358bd8353a8a8e53615294712cb","scenarios":[]}
# acceptance-mutation-manifest-end

Feature: Contact and facts

  # Contact and facts 1
  # Only email and GitHub are shown in the contact block (S3).
  Scenario: Contact and facts 1
    Given I open the portfolio with no stored language
    Then the contact block shows contacto@reimon.dev and github.com/reimonlp

  # Contact and facts 2
  # The phone number is absent from the rendered page (S3).
  Scenario: Contact and facts 2
    Given I open the portfolio with no stored language
    Then the phone number 221 303-9396 is not in the page DOM

  # Contact and facts 3
  # No career fact outside the printable CV is shown (S6).
  Scenario: Contact and facts 3
    Given I open the portfolio with no stored language
    Then the page shows only facts present in cv.html

  # Contact and facts 4
  # Excluded facts and the private repo link never appear (S6).
  Scenario: Contact and facts 4
    Given I open the portfolio with no stored language
    Then the page shows no marital status, no health information, no indoor.reimon.dev address, the word licenciado, nor a link to github.com/reimonlp/reibot
