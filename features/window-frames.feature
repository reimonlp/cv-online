# mutation-stamp: sha256=1d389881ec2c2eb9d749c6f8ee801e6506703b8bcbed0b7fd757ed40879ebe88
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:08:00.063738256Z","feature_name":"Window frames","feature_path":"features/window-frames.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:a5b1eb22387bcc43db124868146e0045bc178e165d45e225ed2ddbb7189b57de","scenarios":[{"index":0,"name":"Window frames 1","scenario_hash":"d807eab2ab6bb4627a43e0a0f0e7293785813dd978b3e0a8d12d3b07bf19a63e","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:08:00.063738256Z"},{"index":5,"name":"Window frames 6","scenario_hash":"4130a783919b3ecf75ab4347ac90507df45865c137ab87850adb180cff5e2a71","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:08:00.063738256Z"},{"index":6,"name":"Window frames 7","scenario_hash":"1ecdedadce1aceed6de7a55ab54ae54c4066baa12e4b78cd5c5dfb395b8f3512","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:08:00.063738256Z"},{"index":9,"name":"Window frames 10","scenario_hash":"67e38212b9ca56169d9b1a0de3d188a65d35fc316a982f2e777bfea42c43deea","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:08:00.063738256Z"},{"index":10,"name":"Window frames 11","scenario_hash":"3b26b216ba50b1181dc201fb8b55f1e270ff538c9ecf1a6f14282eac6900a3eb","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:08:00.063738256Z"},{"index":2,"name":"Window frames 3","scenario_hash":"475e7ff2cc62f9f56294af494f286d650185c0fd1993503cfa52c08d519e32bc","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:34:54.837822114Z"},{"index":3,"name":"Window frames 4","scenario_hash":"4d930c4a666d25045f7b7cd592cdab3628d69c1f8ad9beacbfda56dd8aea5814","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:34:54.837822114Z"},{"index":4,"name":"Window frames 5","scenario_hash":"e9fe9fbe03e29fc46afca9d9a44769838b17a54eb0c32302baea85bde47c707e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:34:54.837822114Z"},{"index":7,"name":"Window frames 8","scenario_hash":"593fc413ee37591f2973c238bf17303589858fcc018c30a31fbd7a6cdf509c6c","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:34:54.837822114Z"},{"index":8,"name":"Window frames 9","scenario_hash":"3652b9f85f5808ea7870e7442a6595eebba0acf21cc47675e2d55f5cf217e842","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:34:54.837822114Z"}]}
# acceptance-mutation-manifest-end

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
      | 1440x900 | Spanish  | Pyzza! browser window                  | Costeo · Margarita                    |
      | 1024x768 | English  | Pyzza! browser window                  | Costing · Margarita                   |
      | 390x844  | Spanish  | Pyzza! browser window                  | Costeo · Margarita                    |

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

  # Only the window's outer corners are rounded: the address field and the controls are square, and so is the capture but where its corners are the window's own (R43).
  @s67
  # Window frames 6
  Scenario: Window frames 6
    Given the screen is 1440x900
    And I open the portfolio with no stored language
    Then only the outer corners of the <frame> are rounded

    Examples:
      | frame                                  |
      | Mate, Tinta y Disparate desktop window |
      | Pyzza! browser window                  |
      | Curso Inicial window                   |

  # Mate, Tinta y Disparate's desktop window stands alone, with no phone over it: from 960px it sits at the left of the copy, below it goes on top (R43, R35, R58).
  @s43
  # Window frames 7
  Scenario: Window frames 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate desktop window stands alone, with no phone over it
    And the Mate, Tinta y Disparate figure sits <where> the copy

    Examples:
      | size     | where          |
      | 1440x900 | at the left of |
      | 1024x768 | at the left of |
      | 768x1024 | on top of      |
      | 390x844  | on top of      |
      | 360x640  | on top of      |

  # Pyzza!'s window is rotated -1deg (and turned on desktops) with nothing over it, and the Curso Inicial seal stays over the corner of its window (R43, R27, R37).
  @s19 @s45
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

  # The Mate, Tinta y Disparate figure, its window, is decorative and hidden from screen readers; the Curso Inicial header is hidden too (R43, R25).
  @s43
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

  # The Pyzza! caption "Costeo · Margarita" / "Costing · Margarita", in the window header at every size, is read once (R43, R25).
  @s14 @s54
  # Window frames 10
  Scenario: Window frames 10
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Pyzza! caption "<caption>" is announced once by screen readers

    Examples:
      | size     | language | caption             |
      | 1440x900 | Spanish  | Costeo · Margarita  |
      | 1024x768 | English  | Costing · Margarita |
      | 768x1024 | Spanish  | Costeo · Margarita  |
      | 360x640  | English  | Costing · Margarita |

  # Print shows the Curso Inicial, the Mate, Tinta y Disparate and the Pyzza! windows with their headers as on screen (R7, R43).
  @s55
  # Window frames 11
  Scenario: Window frames 11
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <frame> is printed with its header

    Examples:
      | frame                                  |
      | Curso Inicial window                   |
      | Mate, Tinta y Disparate desktop window |
      | Pyzza! browser window                  |
