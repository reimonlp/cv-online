Feature: Contact and facts

  # Contact and facts 1
  # Only email and GitHub are shown in the contact block (S3).
  Scenario: Contact and facts 1
    Given I open the portfolio with no stored language
    Then the contact block shows contact@reimon.dev and github.com/reimonlp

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
