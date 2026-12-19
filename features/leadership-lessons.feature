# mutation-stamp: sha256=ccca052519bc3b4d1cc5560f0018b27cebd33674fc4f608b0af64743461bf632
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T22:00:20.600676234Z","feature_name":"Leadership lessons","feature_path":"features/leadership-lessons.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:d9733cc429bfe35cad3131670ec2845cf29b8bd0525bb72e833a576e83a72d2d","scenarios":[{"index":0,"name":"Leadership lessons 1","scenario_hash":"45e815e86d8f9a63494af53c78a9dc3d38ddba18f7cfb384775c24edd39a5981","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:00:20.600676234Z"},{"index":6,"name":"Leadership lessons 7","scenario_hash":"4a85fc327e13d3faa6b12b6b3708d9d6c06065335326357dbd441c39e69737ac","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:00:20.600676234Z"},{"index":1,"name":"Leadership lessons 2","scenario_hash":"fd6e1195984ac65a0f268a483f7f72288f349f468700a0231d89e6a397677a23","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":2,"name":"Leadership lessons 3","scenario_hash":"48e599b414e5c253659a8f351429562b2349ae26a81415b666ab14a2d258d545","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":3,"name":"Leadership lessons 4","scenario_hash":"f17a3dc9f4f5f5f6f561862c57bcbe61f1b4a051684809aa4d5959cfce415157","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":4,"name":"Leadership lessons 5","scenario_hash":"f3252e835bc0573e657afe959e7aba6d7cc48e7dea767b8c626c2572f89efdd1","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":5,"name":"Leadership lessons 6","scenario_hash":"791c69d419c2b85cd019efed6f446f5466433d900f15c7aa5c81694a0f889d95","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":7,"name":"Leadership lessons 8","scenario_hash":"7050db2827a81d5d4d4591f8b52e08a487e5a2701eb1823dc7fc6eb10d82184e","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":9,"name":"Leadership lessons 10","scenario_hash":"59e2b93e100dc2e96b2a9b05cf8d22acaa0a74e4b038e8f20837fa11040a2a89","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"}]}
# acceptance-mutation-manifest-end

Feature: Leadership lessons

  # The Student Union panel keeps its title; its label is "UNLP · CEFI · 2023–2024" in both languages and its lead is the shorter one of R34: he presided over the CEFI in 2024, taught recorded open classes and built the team's tools (R29, R31, R34).
  @s24 @s36 @s37
  # Leadership lessons 1
  Scenario: Leadership lessons 1
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel's title reads "<title>"
    And the Centro de Estudiantes panel's label reads "UNLP · CEFI · 2023–2024"
    And the Centro de Estudiantes panel's lead reads "<lead>"

    Examples:
      | language | title                 | lead                                                                                                                                                 |
      | Spanish  | Centro de Estudiantes | Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé las herramientas del equipo. |
      | English  | Student Union         | I presided over the UNLP Computer Science Student Union (CEFI) in 2024, taught recorded open classes and built the tools students used.              |

  # The panel is a poster: the team photo, the lead and two figures; the courses, their class frames, the playlist links and the chips live on the project page, not on the panel (R29, R56, R58).
  @s23 @s26 @s75 @s80
  # Leadership lessons 12
  Scenario: Leadership lessons 12
    Given I open the portfolio with no stored language
    Then the Centro de Estudiantes panel has no <content>

    Examples:
      | content         |
      | course headings |
      | class frames    |
      | playlist links  |
      | chips           |

  # Two figures, each a value with its line, in the page language (R29).
  @s6 @s25
  # Leadership lessons 13
  Scenario: Leadership lessons 13
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel has 2 figures
    And figure <position> of the Centro de Estudiantes panel reads "<value>" with "<label>"

    Examples:
      | language | position | value   | label                     |
      | Spanish  | 1        | 61,92 % | de los votos en 2023      |
      | English  | 1        | 61.92%  | of the vote in 2023       |
      | Spanish  | 2        | +3.500  | vistas en clases abiertas |
      | English  | 2        | +3,500  | views on open classes     |

  # The team photo is on top: 16:9 and at most 36 % of the screen's height on phones and tablets, 21:9 and at most 46 % from 960px; it is decorative and not enlarged (R29, R17).
  @s23 @s13
  # Leadership lessons 14
  Scenario: Leadership lessons 14
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Centro de Estudiantes photo is <ratio> and at most <share> % of the screen's height
    And the Centro de Estudiantes photo is decorative and not a button that enlarges it

    Examples:
      | size      | ratio | share |
      | 360x640   | 16:9  | 36    |
      | 390x844   | 16:9  | 36    |
      | 768x1024  | 16:9  | 36    |
      | 1440x900  | 21:9  | 46    |
      | 1920x1080 | 21:9  | 46    |

  # The panel drops nothing at any size: the photo, the lead, the two figures and the button show, and it fits one screen (R24, R29).
  @s30
  # Leadership lessons 15
  Scenario: Leadership lessons 15
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown
    And the Centro de Estudiantes panel fits one screen

    Examples:
      | size      | piece                             |
      | 360x640   | Centro de Estudiantes photo       |
      | 360x640   | Centro de Estudiantes lead        |
      | 360x640   | Centro de Estudiantes figures     |
      | 360x640   | Centro de Estudiantes detail link |
      | 390x844   | Centro de Estudiantes figures     |
      | 768x1024  | Centro de Estudiantes photo       |
      | 844x390   | Centro de Estudiantes figures     |
      | 1440x900  | Centro de Estudiantes figures     |
      | 1920x1080 | Centro de Estudiantes photo       |

  # At every size screen readers get the lead and both figures with their lines (R25, R29).
  @s6 @s30
  # Leadership lessons 8
  Scenario: Leadership lessons 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get the lead of the Centro de Estudiantes panel and both figures with their lines

    Examples:
      | size     | language |
      | 360x640  | Spanish  |
      | 390x844  | English  |
      | 768x1024 | Spanish  |
      | 1440x900 | English  |

  # No video player is embedded and nothing is fetched from YouTube (R8, R29).
  @s23
  # Leadership lessons 9
  Scenario: Leadership lessons 9
    Given I open the portfolio with no stored language
    Then the Centro de Estudiantes panel embeds no video player

  # The presidency entry of the printable CV gains one line with the two courses, dated 2023, their technologies and the view count (R30).
  @s17
  # Leadership lessons 10
  Scenario: Leadership lessons 10
    Given I open the printable CV
    Then the presidency entry of cv.html names "<claim>"

    Examples:
      | claim                        |
      | 2023                         |
      | fullstack                    |
      | React                        |
      | Git                          |
      | HTML/CSS                     |
      | WebSocket                    |
      | socket.io                    |
      | Express                      |
      | Organización de Computadoras |
      | 3.500 vistas                 |

  # The CV line has no link, and cv.pdf is regenerated: it says the same and stays two A4 pages (R30).
  @s17
  # Leadership lessons 11
  Scenario: Leadership lessons 11
    Given I open the printable CV
    Then the presidency entry of cv.html has no link
    And cv.pdf says what the presidency entry of cv.html says
    And cv.pdf is two A4 pages
