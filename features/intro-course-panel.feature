# mutation-stamp: sha256=0d5c945e91dede76a5a6bef86a99a344b928cdd0a2140f7f8dcc0f6bbca08509
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:06:00.499335143Z","feature_name":"Intro course panel","feature_path":"features/intro-course-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:b74c0c858c85522b75103fa63e4c6382a4f6d63386735fc9a550f37fd9531dbb","scenarios":[{"index":0,"name":"Intro course panel 1","scenario_hash":"1cab1ed90b15f31edc0d07470ada1af71176df1c52be54a5fc84b3031f00e45b","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":1,"name":"Intro course panel 2","scenario_hash":"c1ebab3ecb4d064a3f174e22814210c48b89659dd2564b5639f7f3446031e777","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":2,"name":"Intro course panel 3","scenario_hash":"6e6782afa55c2efc61bba9308cc20cb3e96b3bbafcd68e5779cbeeeeb67f8424","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":3,"name":"Intro course panel 4","scenario_hash":"5960a820785c1fb00f02e16308d928560f3f5eabae679fa0c9ef72b6781a0832","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":4,"name":"Intro course panel 6","scenario_hash":"18c6059f05a37f404315528f1d173084facb0a5bad09eb3d477ae9d935354e0e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":5,"name":"Intro course panel 7","scenario_hash":"5086e057afc6428c5302346895dc6416acaa0413cf7e3f2115cebd27c85f7d22","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":6,"name":"Intro course panel 8","scenario_hash":"c508eda7f5e608d0023904aec75d3a5e376922d6ed22253d58e974a39ee269ca","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"},{"index":7,"name":"Intro course panel 9","scenario_hash":"54a8a74e65f6a447358ff62e06d38a99626da4348783bb2d63c960ec42bd6a3f","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:00.499335143Z"}]}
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

  # The "Ingreso 2022" seal over the window's corner, artwork that is not enlarged; the bullets and the chips left the panel (R37, R17, R58).
  @s44 @s45
  # Intro course panel 6
  Scenario: Intro course panel 6
    Given I open the portfolio in <language>
    Then the Curso Inicial seal reads "<seal>"
    And the Curso Inicial seal is not a button that enlarges it

    Examples:
      | language | seal         |
      | Spanish  | Ingreso 2022 |
      | English  | 2022 intake  |

  # The panel drops nothing at any size: the capture, its seal and the button stay (R24, R37).
  @s44
  # Intro course panel 7
  Scenario: Intro course panel 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                     |
      | 360x640  | Curso Inicial capture     |
      | 390x844  | Curso Inicial capture     |
      | 768x1024 | Curso Inicial capture     |
      | 844x390  | Curso Inicial capture     |
      | 1440x900 | Curso Inicial capture     |
      | 360x640  | Curso Inicial seal        |
      | 360x640  | Curso Inicial detail link |
      | 844x390  | Curso Inicial detail link |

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

  # On the phones too, screen readers get the capture's text alternative (R25, R37).
  @s44
  # Intro course panel 9
  Scenario: Intro course panel 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | size    | piece                                    |
      | 390x844 | Curso Inicial capture's text alternative |
      | 360x640 | Curso Inicial capture's text alternative |

  # The seal takes a click on its centre and opens nothing: the click does not pass through to the capture under it (R37, R17).
  @s82
  # Intro course panel 10
  Scenario: Intro course panel 10
    Given I open the portfolio with no stored language
    When I click the centre of the Curso Inicial seal
    Then the viewer is closed
