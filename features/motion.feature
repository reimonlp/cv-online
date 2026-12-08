Feature: Motion

  Background:
    Given reduced motion is on
    And I open the portfolio with no stored language

  # With reduced motion nothing moves on its own (R21).
  @s9
  # Motion 1
  Scenario: Motion 1
    Then the <piece> stands still

    Examples:
      | piece                                  |
      | fan                                    |
      | NAS disk light                         |
      | golden diagonal                        |
      | plus on the golden diagonal            |
      | gate pulse of the bdd-pipeline case    |

  # With reduced motion the bdd-pipeline case shows finished, even with its panel on screen (R21, §5).
  @s9 @s17
  # Motion 2
  Scenario: Motion 2
    When half of the bdd-pipeline panel comes on screen
    Then the bdd-pipeline case is finished

  # With reduced motion the viewer zooms without a transition (R21).
  @s9
  # Motion 3
  Scenario: Motion 3
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    Then the viewer's zoom changes without a transition
