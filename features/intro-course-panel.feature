# mutation-stamp: sha256=a508f21bb837fb78f04071b94b2f56161e8b654f0cd11b2888ba493205e9cf1e
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T10:37:08.347319095Z","feature_name":"Intro course panel","feature_path":"features/intro-course-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:063bddab06366a2c9be6a8ff20e8bd028cf373ad24e49f0a48c613e63bd70fd4","scenarios":[{"index":0,"name":"Intro course panel 1","scenario_hash":"1cab1ed90b15f31edc0d07470ada1af71176df1c52be54a5fc84b3031f00e45b","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T10:37:08.347319095Z"},{"index":1,"name":"Intro course panel 2","scenario_hash":"c1ebab3ecb4d064a3f174e22814210c48b89659dd2564b5639f7f3446031e777","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":2,"name":"Intro course panel 3","scenario_hash":"6e6782afa55c2efc61bba9308cc20cb3e96b3bbafcd68e5779cbeeeeb67f8424","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":3,"name":"Intro course panel 4","scenario_hash":"5960a820785c1fb00f02e16308d928560f3f5eabae679fa0c9ef72b6781a0832","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":4,"name":"Intro course panel 5","scenario_hash":"04ad629faa91efd9cd8cd50ff6ba3e530dc583e6b53a9aa72bcc4265d698e5d6","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":5,"name":"Intro course panel 6","scenario_hash":"64c8c2a9e4f09cef1943277f1e1718b04cbbf2f80de0b3601b1c678ef7b14068","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":6,"name":"Intro course panel 7","scenario_hash":"2acad24e56a2ef11f3b6bc40cfdfea4e9413ecc9d33ab37fe6e4537d9d8da56b","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":7,"name":"Intro course panel 8","scenario_hash":"c508eda7f5e608d0023904aec75d3a5e376922d6ed22253d58e974a39ee269ca","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"},{"index":8,"name":"Intro course panel 9","scenario_hash":"2c9a491d0e9777d8dfb70ae53036792fd535261b91d6d8eac77dc7cbe5849417","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:39:47.280073986Z"}]}
# acceptance-mutation-manifest-end

Feature: Intro course panel

  # The panel keeps its title; the old screenshot, the rotation chips and the repository link are gone, so its one link leads to its project page (R37, R53).
  @s54 @s78
  # Intro course panel 1
  Scenario: Intro course panel 1
    Given I open the portfolio in <language>
    Then the Curso Inicial 2022 panel's title reads "<title>"
    And the Curso Inicial 2022 panel's only link is its detail link to curso-inicial/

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

    Examples:
      | language |
      | Spanish  |
      | English  |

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

  # The seal takes a click on its centre and opens nothing: the click does not pass through to the capture under it (R37, R17).
  @s82
  # Intro course panel 10
  Scenario: Intro course panel 10
    Given I open the portfolio with no stored language
    When I click the centre of the Curso Inicial seal
    Then the viewer is closed
