Feature: Restobar panel

  # Beside the copy, the panel carries the five area chips (R38).
  @s55 @s84
  # Restobar panel 1
  Scenario: Restobar panel 1
    Given I open the portfolio in <language>
    Then the Restobar Friends chips read, in order, "<chips>"

    Examples:
      | language | chips                                            |
      | Spanish  | Servicio, Cocina, Barra, Soporte técnico, Música |
      | English  | Service, Kitchen, Bar, Technical support, Music  |

  # The photo is the protagonist, framed beside the copy: an image, not a background, decorative and not enlarged (R38, R17).
  @s55 @s84
  # Restobar panel 2
  Scenario: Restobar panel 2
    Given I open the portfolio with no stored language
    Then the Restobar Friends photo is an image with an empty text alternative, not a background
    And the Restobar Friends photo is not a button that enlarges it

  # Nothing of the panel drops, at any size (R38, R24).
  @s84
  # Restobar panel 3
  Scenario: Restobar panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                  |
      | 360x640  | Restobar Friends photo |
      | 360x640  | Restobar Friends chips |
      | 360x640  | Restobar Friends lead  |
      | 768x1024 | Restobar Friends photo |
      | 1440x900 | Restobar Friends chips |
