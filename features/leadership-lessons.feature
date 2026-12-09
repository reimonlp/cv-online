# mutation-stamp: sha256=2d55aa3fdc4299b0eb9a8b8b7602c8757dd36bec0ac954da36c45d85c68612bb
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T22:56:57.081699554Z","feature_name":"Leadership lessons","feature_path":"features/leadership-lessons.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:d9733cc429bfe35cad3131670ec2845cf29b8bd0525bb72e833a576e83a72d2d","scenarios":[{"index":0,"name":"Leadership lessons 1","scenario_hash":"f42299b178d8235842897495fad0ca548fa576f40b6aeb8dd4684cfa85ea172f","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":1,"name":"Leadership lessons 2","scenario_hash":"fd6e1195984ac65a0f268a483f7f72288f349f468700a0231d89e6a397677a23","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":2,"name":"Leadership lessons 3","scenario_hash":"48e599b414e5c253659a8f351429562b2349ae26a81415b666ab14a2d258d545","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":3,"name":"Leadership lessons 4","scenario_hash":"f17a3dc9f4f5f5f6f561862c57bcbe61f1b4a051684809aa4d5959cfce415157","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":4,"name":"Leadership lessons 5","scenario_hash":"f3252e835bc0573e657afe959e7aba6d7cc48e7dea767b8c626c2572f89efdd1","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":5,"name":"Leadership lessons 6","scenario_hash":"791c69d419c2b85cd019efed6f446f5466433d900f15c7aa5c81694a0f889d95","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":6,"name":"Leadership lessons 7","scenario_hash":"28438d6751449609f9cec8bdceb1ea94bea6412b6407020a9d6eb98a661c37c1","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":7,"name":"Leadership lessons 8","scenario_hash":"7050db2827a81d5d4d4591f8b52e08a487e5a2701eb1823dc7fc6eb10d82184e","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"},{"index":9,"name":"Leadership lessons 10","scenario_hash":"59e2b93e100dc2e96b2a9b05cf8d22acaa0a74e4b038e8f20837fa11040a2a89","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-09T22:56:57.081699554Z"}]}
# acceptance-mutation-manifest-end

Feature: Leadership lessons

  # The Student Union panel keeps its title and place; its label spans 2023–2024 and its lead adds the open classes with their fixed view count (R29).
  @s5 @s11 @s12 @s13
  # Leadership lessons 1
  Scenario: Leadership lessons 1
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel's title reads "<title>"
    And the Centro de Estudiantes panel's label reads "<label>"
    And the Centro de Estudiantes panel's place reads "<place>"
    And the Centro de Estudiantes panel's lead reads "<lead>"

    Examples:
      | language | title                 | label                                      | place              | lead                                                                                                                                                                                                  |
      | Spanish  | Centro de Estudiantes | UNLP · Facultad de Informática · 2023–2024 | Presidencia · 2024 | El equipo con el que ganamos la elección y asumí la representación estudiantil en la Facultad de Informática. También di clases abiertas, grabadas en el canal de la agrupación: más de 3.500 vistas. |
      | English  | Student Union         | UNLP · Computer Science School · 2023–2024 | President · 2024   | The team we won the election with, when I took on student representation at the Computer Science School. I also taught open classes, recorded on the group's channel: over 3,500 views.               |

  # Two courses in chronological order, each a heading whose title links to its playlist, then " · " and its meta, over a row of its class frames (R29, R5).
  @s1 @s2 @s14
  # Leadership lessons 2
  Scenario: Leadership lessons 2
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel has 2 course headings
    And course heading <position> of the Centro de Estudiantes panel reads "<heading>"
    And course heading <position> of the Centro de Estudiantes panel links "<title>" to <address>
    And course heading <position> of the Centro de Estudiantes panel has <frames> class frames under it

    Examples:
      | language | position | heading                                                   | title                         | address                                                                  | frames |
      | Spanish  | 1        | Taller Fullstack con React · 5 clases · 10 h · 2023       | Taller Fullstack con React    | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym | 5      |
      | Spanish  | 2        | Organización de Computadoras · 3 prácticas · ingreso 2023 | Organización de Computadoras  | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ | 4      |
      | English  | 1        | Fullstack workshop with React · 5 classes · 10 h · 2023   | Fullstack workshop with React | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym | 5      |
      | English  | 2        | Computer Organization · 3 practice classes · 2023 intake  | Computer Organization         | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ | 4      |

  # Nine class frames, in order, each an enlargeable screenshot with its description and its caption; code-like captions are not translated (R29, R17, R1).
  @s4 @s15
  # Leadership lessons 3
  Scenario: Leadership lessons 3
    Given I open the portfolio in <language>
    Then class frame <position> of the Centro de Estudiantes panel is a screenshot button for "<description>" captioned "<caption>"

    Examples:
      | language | position | description                                                         | caption    |
      | Spanish  | 1        | Ramas de git dibujadas en clase                                     | Git        |
      | Spanish  | 2        | Del archivo al repositorio: stage, commit y push                    | Commits    |
      | Spanish  | 3        | HTML y CSS con el resultado al lado                                 | CSS        |
      | Spanish  | 4        | Upgrade de HTTP a WebSocket entre cliente y servidor                | WebSocket  |
      | Spanish  | 5        | Servidor de chat con Express y socket.io, comentado línea por línea | socket.io  |
      | Spanish  | 6        | Binario a decimal: cada bit por su potencia de 2                    | Binario    |
      | Spanish  | 7        | Tablas de verdad de las compuertas lógicas                          | Compuertas |
      | Spanish  | 8        | AND, OR y NOT hechas solo con NAND                                  | NAND       |
      | Spanish  | 9        | Memoria que necesita una terminal, en bits y bytes                  | Memoria    |
      | English  | 1        | Git branches drawn in class                                         | Git        |
      | English  | 2        | From file to repository: stage, commit and push                     | Commits    |
      | English  | 3        | HTML and CSS with the result beside it                              | CSS        |
      | English  | 4        | HTTP upgraded to WebSocket between client and server                | WebSocket  |
      | English  | 5        | Chat server with Express and socket.io, commented line by line      | socket.io  |
      | English  | 6        | Binary to decimal: each bit times its power of 2                    | Binary     |
      | English  | 7        | Truth tables of the logic gates                                     | Gates      |
      | English  | 8        | AND, OR and NOT built only from NAND                                | NAND       |
      | English  | 9        | Memory a terminal needs, in bits and bytes                          | Memory     |

  # A class frame opens the viewer fitted, with its caption, at every size, phones included, and closing returns focus to it (R17, R29).
  @s4 @s8 @s15 @s16
  # Leadership lessons 4
  Scenario: Leadership lessons 4
    Given the screen is <size>
    And I open the portfolio in <language>
    When I activate the screenshot "<description>"
    Then the viewer is open with the largest file of "<description>" at 1x
    And focus is on the viewer's × button
    And the viewer shows the title "<caption>"
    When I press the "Escape" key
    Then the viewer is closed
    And focus is on the screenshot "<description>"

    Examples:
      | size     | language | description                                                    | caption   |
      | 360x640  | Spanish  | Ramas de git dibujadas en clase                                | Git       |
      | 390x844  | English  | Memory a terminal needs, in bits and bytes                     | Memory    |
      | 768x1024 | Spanish  | AND, OR y NOT hechas solo con NAND                             | NAND      |
      | 1440x900 | English  | Chat server with Express and socket.io, commented line by line | socket.io |

  # The nine class frames never drop: they show at every size, each with a touch target of at least 44 by 44 pixels (R24, R29, R10).
  @s6 @s8 @s15 @s16
  # Leadership lessons 5
  Scenario: Leadership lessons 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the 9 class frames of the Centro de Estudiantes panel are shown
    And every class frame of the Centro de Estudiantes panel has a touch target of at least 44 by 44 pixels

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

  # A focused class frame shows a visible focus ring (R10, R29).
  @s15
  # Leadership lessons 6
  Scenario: Leadership lessons 6
    Given I open the portfolio with no stored language
    When I focus class frame <position> of the Centro de Estudiantes panel
    Then the focused control shows a visible focus ring

    Examples:
      | position |
      | 1        |
      | 9        |

  # Tablets and the landscape phone drop nothing of the panel: its chips, note and class frame captions show (R24, R29).
  @s9 @s16
  # Leadership lessons 7
  Scenario: Leadership lessons 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                                 |
      | 768x1024 | Centro de Estudiantes chips                           |
      | 768x1024 | Centro de Estudiantes note                            |
      | 768x1024 | captions under the Centro de Estudiantes class frames |
      | 844x390  | Centro de Estudiantes chips                           |
      | 844x390  | Centro de Estudiantes note                            |
      | 844x390  | captions under the Centro de Estudiantes class frames |

  # At every size screen readers get both course headings with their links and meta, and each class frame's description and caption (R25, R29).
  @s10 @s16
  # Leadership lessons 8
  Scenario: Leadership lessons 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get both course headings of the Centro de Estudiantes panel with their links and meta
    And screen readers get the description and caption of every class frame of the Centro de Estudiantes panel

    Examples:
      | size     | language |
      | 360x640  | Spanish  |
      | 390x844  | English  |
      | 768x1024 | Spanish  |
      | 1440x900 | English  |

  # No video player is embedded: the class frames are files served by the site itself (R8, R29).
  @s14
  # Leadership lessons 9
  Scenario: Leadership lessons 9
    Given I open the portfolio with no stored language
    Then the Centro de Estudiantes panel embeds no video player
    And every class frame of the Centro de Estudiantes panel is a file in assets/site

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
