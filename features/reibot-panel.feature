Feature: reiBOT panel

  # The sample conversation sits inside the site's Android phone, as WhatsApp: a header with a back arrow, an avatar, "reiBOT", "en línea" and the menu dots, the conversation, and an input bar "Mensaje" with the send button. Header and input bar reproduce the real app and stay in Spanish in both languages (R46, R1).
  @s5 @s7 @s80 @s81
  # reiBOT panel 1
  Scenario: reiBOT panel 1
    Given I open the portfolio in <language>
    Then the reiBOT phone shows, from top to bottom, its header, the sample chat and its input bar
    And the reiBOT phone's header shows a back arrow, an avatar, "reiBOT", "en línea" and the menu dots
    And the reiBOT phone's input bar reads "Mensaje" beside a send button

    Examples:
      | language |
      | Spanish  |
      | English  |

  # On tablets and desktops the phone stands in front of the bot's glowing eye, 262px wide on desktops and 210px on tablets, and the feature list goes in two columns (R46, R45).
  @s78 @s82
  # reiBOT panel 2
  Scenario: reiBOT panel 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the reiBOT phone stands in front of the bot's glowing eye
    And the reiBOT phone is shown <width>px wide
    And the reiBOT feature list is in 2 columns

    Examples:
      | size      | width |
      | 1920x1080 | 262   |
      | 1440x900  | 262   |
      | 1024x768  | 262   |
      | 768x1024  | 210   |

  # On phones the copy keeps its place and the phone, 216px wide, rises from the panel's bottom edge, clipped by it, showing its header and the whole conversation, the quoted messages included (R46, R45).
  @s78 @s83
  # reiBOT panel 3
  Scenario: reiBOT panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the reiBOT phone is shown 216px wide
    And the reiBOT phone rises from the panel's bottom edge, clipped by it, below the copy
    And the reiBOT phone shows its header and every message of the sample chat, the quoted messages included

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # The panel stays dark, its text reaches 4.5 to 1, and it fits one screen at every size in both languages (R46, R20, R11).
  @s80
  # reiBOT panel 4
  Scenario: reiBOT panel 4
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the reiBOT panel has a dark background
    And every text of the reiBOT panel reaches 4.5 to 1 against what is behind it
    And the reiBOT panel does not overflow its screen

    Examples:
      | size      | language |
      | 360x640   | Spanish  |
      | 360x640   | English  |
      | 390x844   | English  |
      | 768x1024  | Spanish  |
      | 1024x768  | English  |
      | 1280x720  | Spanish  |
      | 1366x768  | English  |
      | 1440x900  | Spanish  |
      | 1920x1080 | English  |

  # In print the sample chat prints inside its phone, without the glowing eye, the phone's header and its input bar (R46, R7).
  @s15 @s81
  # reiBOT panel 5
  Scenario: reiBOT panel 5
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the reiBOT sample chat is printed inside its phone
    And the <piece> is not printed

    Examples:
      | piece                    |
      | reiBOT's glowing eye     |
      | reiBOT's phone header    |
      | reiBOT's phone input bar |
