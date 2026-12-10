Feature: Window frames

  # Every capture frame wears the one dark window header: its title or address on the left, the minimise, maximise and close glyphs on the right. disparate.com.ar and the Curso Inicial page title reproduce the real site and app and are not translated; the Pyzza! caption is (R43, R1).
  @s7 @s30 @s35 @s37 @s63 @s64 @s65
  # Window frames 1
  Scenario: Window frames 1
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the <frame> has the shared dark window header with "<title>" on the left and the minimise, maximise and close glyphs on the right

    Examples:
      | size     | language | frame                                  | title                                 |
      | 1440x900 | Spanish  | Mate, Tinta y Disparate desktop window | disparate.com.ar                      |
      | 1440x900 | English  | Mate, Tinta y Disparate desktop window | disparate.com.ar                      |
      | 390x844  | Spanish  | Mate, Tinta y Disparate desktop window | disparate.com.ar                      |
      | 1440x900 | Spanish  | Curso Inicial window                   | Curso Inicial 2022 - UNLP Informática |
      | 1440x900 | English  | Curso Inicial window                   | Curso Inicial 2022 - UNLP Informática |
      | 390x844  | English  | Curso Inicial window                   | Curso Inicial 2022 - UNLP Informática |
      | 1440x900 | Spanish  | Pyzza! browser window                  | Costeo                                |
      | 1024x768 | English  | Pyzza! browser window                  | Costing                               |

  # There are exactly three window frames on the page, and none is macOS: no coloured dots (R43).
  @s63 @s64
  # Window frames 2
  Scenario: Window frames 2
    Given the screen is 1440x900
    And I open the portfolio with no stored language
    Then the page has 3 window frames
    And no window frame of the page has coloured dots

  # The header's text reaches 4.5 to 1 on its dark ground (R43, R11).
  @s18 @s64
  # Window frames 3
  Scenario: Window frames 3
    Given the screen is 1440x900
    And I open the portfolio in <language>
    Then the title of the <frame> header reaches 4.5 to 1 against the header

    Examples:
      | language | frame                                  |
      | Spanish  | Mate, Tinta y Disparate desktop window |
      | English  | Curso Inicial window                   |
      | Spanish  | Pyzza! browser window                  |
      | English  | Pyzza! browser window                  |

  # Every measure of a header is in em of one font size that follows the figure's width with container query units, clamped; none is in px (R43).
  @s66
  # Window frames 4
  Scenario: Window frames 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every measure of the <frame> header is in em of one font size that follows the figure's width with container query units, clamped

    Examples:
      | size     | frame                                  |
      | 1440x900 | Mate, Tinta y Disparate desktop window |
      | 390x844  | Mate, Tinta y Disparate desktop window |
      | 360x640  | Curso Inicial window                   |
      | 1440x900 | Pyzza! browser window                  |

  # On phones the header's controls stay smaller than the capture's text (R43).
  @s66
  # Window frames 5
  Scenario: Window frames 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the controls of the <frame> header are smaller than the text of its capture

    Examples:
      | size    | frame                                  |
      | 390x844 | Mate, Tinta y Disparate desktop window |
      | 360x640 | Curso Inicial window                   |

  # Only the window's outer corners are rounded: the address field, the controls and the capture inside are square (R43).
  @s67
  # Window frames 6
  Scenario: Window frames 6
    Given the screen is 1440x900
    And I open the portfolio with no stored language
    Then only the outer corners of the <frame> are rounded

    Examples:
      | frame                                  |
      | Mate, Tinta y Disparate desktop window |
      | Curso Inicial window                   |
      | Pyzza! browser window                  |

  # Mate, Tinta y Disparate's phone overlaps the desktop window's right edge, not tiled beside it; at 960px wide and up the figure sits beside the copy; below it goes on top, the phone over the window's lower right corner, and phones show it as tablets do (R35, R43, R45).
  @s35 @s36 @s67
  # Window frames 7
  Scenario: Window frames 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate phone overlaps the <edge> of its desktop window
    And the Mate, Tinta y Disparate figure sits <where> the copy

    Examples:
      | size     | edge               | where     |
      | 1440x900 | right edge         | beside    |
      | 1024x768 | right edge         | beside    |
      | 768x1024 | lower right corner | on top of |
      | 390x844  | lower right corner | on top of |
      | 360x640  | lower right corner | on top of |

  # Pyzza!'s window keeps its -1deg rotation with nothing over it, and the Curso Inicial seal stays over the corner of its window (R43, R27, R37).
  @s30 @s67
  # Window frames 8
  Scenario: Window frames 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Pyzza! browser window is rotated -1deg with nothing over it
    And the Curso Inicial seal sits over the corner of its window

    Examples:
      | size     |
      | 1024x768 |
      | 1440x900 |

  # The Mate, Tinta y Disparate figure, window and phone, is decorative and hidden from screen readers; the Curso Inicial header is hidden too (R43, R25).
  @s28 @s68
  # Window frames 9
  Scenario: Window frames 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is hidden from screen readers

    Examples:
      | size     | piece                          |
      | 1440x900 | Mate, Tinta y Disparate figure |
      | 390x844  | Mate, Tinta y Disparate figure |
      | 1440x900 | Curso Inicial window header    |
      | 390x844  | Curso Inicial window header    |

  # The Pyzza! caption, visible in the window header at 960px wide and up, is read once at each size (R43, R25).
  @s68
  # Window frames 10
  Scenario: Window frames 10
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Pyzza! caption "<caption>" is announced once by screen readers

    Examples:
      | size     | language | caption |
      | 1440x900 | Spanish  | Costeo  |
      | 1024x768 | English  | Costing |
      | 768x1024 | Spanish  | Costeo  |
      | 360x640  | English  | Costing |

  # Print shows the Curso Inicial and the Mate, Tinta y Disparate windows with their headers as on screen (R7, R43).
  @s13 @s68
  # Window frames 11
  Scenario: Window frames 11
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <frame> is printed with its header

    Examples:
      | frame                                  |
      | Curso Inicial window                   |
      | Mate, Tinta y Disparate desktop window |
