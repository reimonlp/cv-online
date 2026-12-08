Feature: Screen sizes

  # Secondary content drops to fit one screen, by screen size (R14, R24).
  @s12
  # Screen sizes 1
  Scenario: Screen sizes 1
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is not shown

    Examples:
      | size    | piece                                        |
      | 390x844 | hero's email button                          |
      | 390x844 | bdd-pipeline terminal window                 |
      | 390x844 | Given/When/Then ghost                        |
      | 390x844 | bdd-pipeline stack chips                     |
      | 390x844 | line saying what each bdd-pipeline role does |
      | 390x844 | Germinator note                              |
      | 390x844 | Tareas Hogar note text                       |
      | 360x640 | hero's email button                          |
      | 360x640 | bdd-pipeline terminal window                 |
      | 360x640 | Given/When/Then ghost                        |
      | 360x640 | bdd-pipeline stack chips                     |
      | 360x640 | line saying what each bdd-pipeline role does |
      | 360x640 | Germinator note                              |
      | 360x640 | Tareas Hogar note text                       |
      | 360x640 | Tareas Hogar bullets from the third on       |
      | 360x640 | Germinator bullets from the third on         |
      | 360x640 | Tareas Hogar chips                           |
      | 360x640 | Germinator stack chips                       |
      | 360x640 | Turnero note                                 |
      | 360x640 | captions under the Turnero screenshots       |
      | 360x640 | captions under the Cinema CEFI screenshots   |
      | 360x640 | captions under the Pyzza! screenshots        |
      | 360x640 | captions under the Germinator screenshots    |
      | 360x640 | polaroid captions                            |
      | 360x640 | reiBOT's chat header                         |
      | 360x640 | reiBOT's quoted messages                     |
      | 360x640 | fan controller's board render                |
      | 360x640 | skills avatar                                |
      | 844x390 | bdd-pipeline terminal window                 |

  # Public links and app screenshots never drop (R24).
  @s12
  # Screen sizes 2
  Scenario: Screen sizes 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every public link and every app screenshot is shown

    Examples:
      | size      |
      | 360x640   |
      | 390x844   |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |
      | 844x390   |

  # On phones the Tareas Hogar repository link stays and shows alone, without the note text (R24).
  @s12
  # Screen sizes 3
  Scenario: Screen sizes 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Tareas Hogar repository link https://github.com/neurohogar/tareas-hogar is shown alone, without the note text

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # Tablets and desktops drop nothing, and the Tareas Hogar note shows whole (R24).
  @s12
  # Screen sizes 4
  Scenario: Screen sizes 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then nothing that drops on phones is hidden
    And the Tareas Hogar note shows whole

    Examples:
      | size      |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |

  # The taller phone keeps what only the short phone drops (R24).
  @s12
  # Screen sizes 5
  Scenario: Screen sizes 5
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then nothing that drops only on the short phone is hidden

  # Screen readers get the full text at every size: what a size trims, and the text alternative of a trimmed image, stay available (R25).
  @s13
  # Screen sizes 6
  Scenario: Screen sizes 6
    Given the screen is 360x640
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                       |
      | bdd-pipeline stack chips                    |
      | Germinator note                             |
      | Tareas Hogar note text                      |
      | Tareas Hogar bullets from the third on      |
      | Germinator bullets from the third on        |
      | Tareas Hogar chips                          |
      | Germinator stack chips                      |
      | Turnero note                                |
      | captions under the Turnero screenshots      |
      | captions under the Cinema CEFI screenshots  |
      | captions under the Pyzza! screenshots       |
      | captions under the Germinator screenshots   |
      | polaroid captions                           |
      | reiBOT's quoted messages                    |
      | fan controller's board render description   |
      | skills avatar description                   |

  # The hero's email button is a control: where it drops, it drops for screen readers too (R25).
  @s13
  # Screen sizes 7
  Scenario: Screen sizes 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the hero's email button is hidden from screen readers

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # Pieces that repeat or decorate content read elsewhere stay hidden from screen readers (R25).
  @s13
  # Screen sizes 8
  Scenario: Screen sizes 8
    Given I open the portfolio with no stored language
    Then the <piece> is hidden from screen readers

    Examples:
      | piece                        |
      | reiBOT's chat header         |
      | bdd-pipeline terminal window |
      | Given/When/Then ghost        |
