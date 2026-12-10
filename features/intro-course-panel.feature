Feature: Intro course panel

  # The panel keeps its title; the old screenshot, the rotation chips and the repository link are gone, so it has no link and no screenshot button (R37).
  @s54 @s78
  # Intro course panel 1
  Scenario: Intro course panel 1
    Given I open the portfolio in <language>
    Then the Curso Inicial 2022 panel's title reads "<title>"
    And the Curso Inicial 2022 panel has no link
    And the Curso Inicial 2022 panel has 0 screenshot buttons

    Examples:
      | language | title              |
      | Spanish  | Curso Inicial 2022 |
      | English  | Intro Course 2022  |

  # The app rebuilt crisp: a search for "M7A", its button, the group heading and two weeks of five days (R37).
  @s54 @s79
  # Intro course panel 2
  Scenario: Intro course panel 2
    Given I open the portfolio in <language>
    Then the Curso Inicial search box holds "M7A" beside the button "<button>"
    And the Curso Inicial group heading reads "<heading>"
    And the Curso Inicial timetable shows the weeks "<weeks>"
    And each week of the Curso Inicial timetable has the columns "<days>"

    Examples:
      | language | button | heading      | weeks                           | days                    |
      | Spanish  | Buscar | Comisión M7A | Semana del 7/2, Semana del 14/2 | Lun, Mar, Mié, Jue, Vie |
      | English  | Search | Group M7A    | Week of 7 Feb, Week of 14 Feb   | Mon, Tue, Wed, Thu, Fri |

  # Each class shows its name, then its time and mode, as in the app's data (R37).
  @s79 @s86 @s87
  # Intro course panel 3
  Scenario: Intro course panel 3
    Given I open the portfolio in <language>
    Then on <day> of week <week> the Curso Inicial timetable shows "<classes>"

    Examples:
      | language | week | day | classes                                         |
      | Spanish  | 1    | Lun | EPA 08:30 Presencial; MAT0 11:30 Presencial     |
      | Spanish  | 1    | Mar | Teoría COC 08:00 Webex; Teoría MAT0 12:00 Webex |
      | Spanish  | 1    | Mié | COC 08:30 Webex; Teoría EPA 12:00 Webex         |
      | Spanish  | 1    | Jue | EPA 08:30 Webex; MAT0 11:30 Webex               |
      | Spanish  | 1    | Vie | Teoría MAT0 08:00 Webex; Teoría EPA 12:00 Webex |
      | Spanish  | 2    | Lun | EPA 08:30 Presencial; MAT0 11:30 Presencial     |
      | Spanish  | 2    | Mar | Teoría COC 08:00 Webex; Teoría MAT0 12:00 Webex |
      | Spanish  | 2    | Mié | COC 08:30 Presencial; Teoría EPA 12:00 Webex    |
      | Spanish  | 2    | Jue | EPA 08:30 Webex; MAT0 11:30 Webex               |
      | Spanish  | 2    | Vie | Teoría MAT0 08:00 Webex; Teoría EPA 12:00 Webex |
      | English  | 1    | Mon | EPA 08:30 In person; MAT0 11:30 In person       |
      | English  | 2    | Wed | COC 08:30 In person; Teoría EPA 12:00 Webex     |

  # The one class that flips to in person, Wednesday COC of the second week, is outlined, with no extra text (R37).
  @s80 @s87
  # Intro course panel 4
  Scenario: Intro course panel 4
    Given I open the portfolio with no stored language
    Then the only outlined class of the Curso Inicial timetable is "COC 08:30 Presencial" on Mié of week 2
    And the Curso Inicial timetable has no text besides the weeks, the days and the classes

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

  # Phones show the first week and the bullet heads; tablets and the landscape phone drop nothing (R24, R37).
  @s12 @s62 @s83
  # Intro course panel 7
  Scenario: Intro course panel 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                               |
      | 360x640  | first week of the Curso Inicial timetable           |
      | 390x844  | first week of the Curso Inicial timetable           |
      | 360x640  | heads of the Curso Inicial bullets                  |
      | 768x1024 | second week of the Curso Inicial timetable          |
      | 768x1024 | Curso Inicial group heading                         |
      | 768x1024 | Curso Inicial chips                                 |
      | 768x1024 | detail after the colon of the Curso Inicial bullets |
      | 844x390  | second week of the Curso Inicial timetable          |
      | 844x390  | Curso Inicial chips                                 |

  # On the taller phone too, screen readers get the whole timetable, both weeks and the heading, the chips and the bullet details (R25, R37).
  @s63 @s83
  # Intro course panel 8
  Scenario: Intro course panel 8
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                               |
      | second week of the Curso Inicial timetable          |
      | Curso Inicial group heading                         |
      | Curso Inicial chips                                 |
      | detail after the colon of the Curso Inicial bullets |
