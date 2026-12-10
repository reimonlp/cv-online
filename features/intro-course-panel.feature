Feature: Intro course panel

  # The panel keeps its title; the old screenshot, the rotation chips and the repository link are gone, so it has no link (R37).
  @s54 @s78
  # Intro course panel 1
  Scenario: Intro course panel 1
    Given I open the portfolio in <language>
    Then the Curso Inicial 2022 panel's title reads "<title>"
    And the Curso Inicial 2022 panel has no link

    Examples:
      | language | title              |
      | Spanish  | Curso Inicial 2022 |
      | English  | Intro Course 2022  |

  # The panel shows the original app as one capture inside a window frame, not a rebuild: no grid, week, outlined class or group heading of its own (R37).
  @s54 @s78 @s79
  # Intro course panel 2
  Scenario: Intro course panel 2
    Given I open the portfolio in <language>
    Then the Curso Inicial window frame holds only the capture of the original app
    And the Curso Inicial 2022 panel does not say "<rebuilt text>"

    Examples:
      | language | rebuilt text    |
      | Spanish  | Comisión M7A    |
      | Spanish  | Semana del 7/2  |
      | Spanish  | Semana del 14/2 |
      | English  | Group M7A       |
      | English  | Week of 7 Feb   |

  # The capture is an app screenshot: a button "Ampliar captura: <description>", and its description, in the page language, is its text alternative (R37, R17).
  @s80 @s86
  # Intro course panel 3
  Scenario: Intro course panel 3
    Given I open the portfolio in <language>
    Then the Curso Inicial capture is a button labelled "<label>: <description>"
    And the Curso Inicial capture is described as "<description>"

    Examples:
      | language | label              | description                                                                                           |
      | Spanish  | Ampliar captura    | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3  |
      | English  | Enlarge screenshot | Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar |

  # The capture opens the viewer fitted, captioned with its description, at every size, phones included, and closing returns focus to it (R37, R17).
  @s80 @s83 @s86
  # Intro course panel 4
  Scenario: Intro course panel 4
    Given the screen is <size>
    And I open the portfolio in <language>
    When I activate the screenshot "<description>"
    Then the viewer is open with the largest file of "<description>" at 1x
    And focus is on the viewer's × button
    And the viewer shows the title "<description>"
    When I press the "Escape" key
    Then the viewer is closed
    And focus is on the screenshot "<description>"

    Examples:
      | size     | language | description                                                                                           |
      | 360x640  | Spanish  | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3  |
      | 390x844  | English  | Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar |
      | 768x1024 | Spanish  | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3  |
      | 1440x900 | English  | Curso Inicial 2022 timetables: search for Groups M6A to M10A and the whole month, from 1 Feb to 4 Mar |

  # Three bullets, each "Head: detail" (R37).
  @s81
  # Intro course panel 5
  Scenario: Intro course panel 5
    Given I open the portfolio in <language>
    Then the Curso Inicial 2022 panel has 3 bullets
    And bullet <position> of the Curso Inicial 2022 panel reads "<bullet>"

    Examples:
      | language | position | bullet                                                                                        |
      | Spanish  | 1        | Un buscador por comisión: cada estudiante escribía la suya y veía solo su horario.            |
      | Spanish  | 2        | Alternancia automática: la app calculaba qué semanas tocaban presenciales y cuáles virtuales. |
      | Spanish  | 3        | Todo el ingreso en una página: 16 comisiones durante las 5 semanas del curso.                 |
      | English  | 1        | One search per group: each student typed theirs and saw only their timetable.                 |
      | English  | 2        | Automatic rotation: the app worked out which weeks were in person and which online.           |
      | English  | 3        | The whole intake on one page: 16 groups across the course's 5 weeks.                          |

  # The chips, and the "Ingreso 2022" seal over the window's corner, artwork that is not enlarged (R37, R17).
  @s82
  # Intro course panel 6
  Scenario: Intro course panel 6
    Given I open the portfolio in <language>
    Then the Curso Inicial chips read, in order, "Python, Flask, FullCalendar, JavaScript"
    And the Curso Inicial seal reads "<seal>"
    And the Curso Inicial seal is not a button that enlarges it

    Examples:
      | language | seal         |
      | Spanish  | Ingreso 2022 |
      | English  | 2022 intake  |

  # The capture never drops; phones keep the bullet heads; tablets and the landscape phone drop nothing (R24, R37).
  @s12 @s62 @s83
  # Intro course panel 7
  Scenario: Intro course panel 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                               |
      | 360x640  | Curso Inicial capture                               |
      | 390x844  | Curso Inicial capture                               |
      | 768x1024 | Curso Inicial capture                               |
      | 844x390  | Curso Inicial capture                               |
      | 1440x900 | Curso Inicial capture                               |
      | 360x640  | heads of the Curso Inicial bullets                  |
      | 768x1024 | Curso Inicial chips                                 |
      | 768x1024 | detail after the colon of the Curso Inicial bullets |
      | 844x390  | Curso Inicial chips                                 |

  # Phones show the capture whole, not cut to a part of the month; the viewer gives the zoom (R24, R37).
  @s62 @s83
  # Intro course panel 8
  Scenario: Intro course panel 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Curso Inicial capture is shown whole

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # On the taller phone too, screen readers get the capture's text alternative, the chips and the bullet details (R25, R37).
  @s63 @s83
  # Intro course panel 9
  Scenario: Intro course panel 9
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                               |
      | Curso Inicial capture's text alternative            |
      | Curso Inicial chips                                 |
      | detail after the colon of the Curso Inicial bullets |
