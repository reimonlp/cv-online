# mutation-stamp: sha256=86edf6820023dc1fb1ad5ec4c88b948dbe0eec1addf1fc3f5785bb5bb085a4ed
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-27T06:29:07.394927566Z","feature_name":"Design","feature_path":"features/design.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6a5583f844f0beb77d6c29a48c8ce2a8cfaddc7a2249df84ef036078ca5b8c4d","scenarios":[{"index":2,"name":"Design 3","scenario_hash":"791c99e539ee134db3614a5816a9f9dbb03dd859868c5fffb7a30cf788acc0c1","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":5,"name":"Design 6","scenario_hash":"206bf0253ee756e8fe7dad7054561287184cc938e12a71ce3b844c146e273a59","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":6,"name":"Design 7","scenario_hash":"f956dea7585e13e8c6aa15ea4c4476e49ccd54e7d0c8710fd659f5dee0d5bebd","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":7,"name":"Design 8","scenario_hash":"78c6fa0a9d73e4e0a3af5a4a423472ceb13f3e890e854ee12861fe792ea7b38b","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":9,"name":"Design 10","scenario_hash":"59918f69fabb0c0107e4a000f68981198327d57e6a78762d3e4c777189f62d1b","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":10,"name":"Design 11","scenario_hash":"41fcf35a8a8a5f3767af0c7de43269d6141557214cabdd034af3e8043bb04ec6","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":11,"name":"Design 12","scenario_hash":"85bab954ee0be54701058e99c03d52b1cffc2bfd37e21de335fadd47ca10d52a","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":12,"name":"Design 13","scenario_hash":"eefbf84e9ad1ed033b873c81c5e817800f2dfdec61e7b327b380aa3abfd9c71b","mutation_count":19,"result":{"Total":19,"Killed":19,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":13,"name":"Design 14","scenario_hash":"c38ea4006382c6159ced8a10f084d06b69031623c8063c9e637a6cbd0aecfb2c","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":14,"name":"Design 15","scenario_hash":"3d78fb8d4c33e4cb243ee9ef0117a8a5a08cd9b5d98467655dd9f329d715b9af","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":15,"name":"Design 16","scenario_hash":"60ceb6a8f8a5af8173d6b59cf166bbb13f67eba4cde4cdd38e41988ddb1867d7","mutation_count":49,"result":{"Total":49,"Killed":49,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":16,"name":"Design 17","scenario_hash":"70fa56c5a3df3b699c130d28b32fce8924a469b12e7c32d18a2a070b98dbacea","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":18,"name":"Design 19","scenario_hash":"1d24f4e4f65ddde78ea2b1d8bb3c14ccb8cb0495aaa502e0d7cecd782f9db9d8","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"},{"index":19,"name":"Design 20","scenario_hash":"8c0513a79cc3b7697a4b690bb65daf1b4346483372e5c5b519ea9e949a91bcd9","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:29:07.394927566Z"}]}
# acceptance-mutation-manifest-end

Feature: Design

  # The screen opens dark with a lime accent and the three self-hosted faces (R13).
  # Design 1
  Scenario: Design 1
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the accent color is lime
    And headings use Space Grotesk, body text Inter and technical data JetBrains Mono

  # The site has one theme, dark: the only corner control is the language toggle, so there is no theme toggle (R20, §6).
  @s1 @s2 @s21 @s85
  # Design 2
  Scenario: Design 2
    Given I open the portfolio with no stored language
    Then the screen background is dark
    And the corner controls are exactly the language toggle

  # The hero holds, in this order, the name, the role of the CV, the specialization, three facts, three buttons, the 3D figure of Ramón and the quality seal (§3, R62).
  @s1 @s21
  # Design 3
  Scenario: Design 3
    Given I open the portfolio in <language>
    Then the hero holds, in order, the name, the role "<role>", the specialization "<specialization>", three facts, three buttons, the 3D figure and the quality seal
    And the hero shows the 3D figure of Ramón described as "<figure>"

    Examples:
      | language | role               | specialization                       | figure                                                        |
      | Spanish  | Asesor Informático | Desarrollo Web, Sistemas Linux & IoT | Ramón Ligorria como muñeco 3D, con las manos en los bolsillos |
      | English  | IT Consultant      | Web Development, Linux Systems & IoT | Ramón Ligorria as a 3D figure, hands in pockets               |

  # Each app screenshot is a button that opens the viewer with its largest file; photos are not enlarged (R17).
  @s5
  # Design 4
  Scenario: Design 4
    Given I open the portfolio with no stored language
    Then every app screenshot is a button labelled "Ampliar captura" followed by its description
    And each one points to the largest file of its screenshot
    And no photo, logo or artwork is a button that enlarges it

  # The English page names the same buttons in English (R1, R17).
  @s1 @s5
  # Design 5
  Scenario: Design 5
    Given I have switched the portfolio to English
    Then every app screenshot is a button labelled "Enlarge screenshot" followed by its description

  # The site has one theme, dark: the hero, skills, education and contact, like every project panel from bdd-pipeline to the pizza venture with Turnero del CED included, have a dark background (R20).
  @s8 @s19 @s21 @s29
  # Design 6
  Scenario: Design 6
    Given I open the portfolio with no stored language
    Then the <panel> panel has a <shade> background

    Examples:
      | panel                      | shade |
      | hero                       | dark  |
      | bdd-pipeline               | dark  |
      | Tareas Hogar               | dark  |
      | Menú                       | dark  |
      | Mate, Tinta y Disparate    | dark  |
      | Germinator                 | dark  |
      | archnas and fan controller | dark  |
      | Turnero del CED            | dark  |
      | reiBOT                     | dark  |
      | Cinema CEFI                | dark  |
      | Curso Inicial 2022         | dark  |
      | Centro de Estudiantes      | dark  |
      | FAU technical support      | dark  |
      | Restobar Friends           | dark  |
      | vegan pizza venture        | dark  |
      | skills                     | dark  |
      | education                  | dark  |
      | contact                    | dark  |

  # Each chapter has one colour: every label of a chapter shares it, a light theme stored by an earlier visit changing nothing (R20, R2).
  @s8 @s21
  # Design 7
  Scenario: Design 7
    Given a light theme was stored by an earlier visit
    And I open the portfolio with no stored language
    Then every label of the <chapter> chapter has the same colour

    Examples:
      | chapter     |
      | Software    |
      | Hardware    |
      | UNLP        |
      | Gastronomía |

  # Every app screenshot a panel shows is enlargeable: six, one per panel (Tareas Hogar, Menú, Germinator, Cinema CEFI, Curso Inicial and Pyzza!); the Turnero photo and the Student Union photo are not screenshots, and the class frames left the panel (R17, R29, R58).
  @s7 @s81
  # Design 8
  Scenario: Design 8
    Given I open the portfolio with no stored language
    Then the page has 6 screenshot buttons
    And the <panel> panel has <count> screenshot buttons

    Examples:
      | panel                 | count |
      | Turnero del CED       | 0     |
      | Tareas Hogar          | 1     |
      | Menú                  | 1     |
      | Germinator            | 1     |
      | Cinema CEFI           | 1     |
      | Curso Inicial 2022    | 1     |
      | Centro de Estudiantes | 0     |
      | vegan pizza venture   | 1     |

  # The skills panel holds programming languages, technology groups and spoken languages (§3).
  @s15
  # Design 9
  Scenario: Design 9
    Given I open the portfolio with no stored language
    Then the skills panel shows programming languages, technology groups and spoken languages

  # The three facts of the hero, each a fact and its label, in order and in both languages (R62, §3).
  @s1 @s22
  # Design 10
  Scenario: Design 10
    Given I open the portfolio in <language>
    Then the hero has 3 facts
    And fact <position> of the hero reads "<fact>", with the label "<label>"

    Examples:
      | language | position | fact        | label                                                  |
      | Spanish  | 1        | +20 años    | de programación autodidacta                            |
      | Spanish  | 2        | 4 sistemas  | usados por estudiantes de la Universidad de La Plata   |
      | Spanish  | 3        | Open source | Neurohogar, herramientas para hogares neurodivergentes |
      | English  | 1        | 20+ years   | of programming, self-taught                            |
      | English  | 2        | 4 systems   | used by students at the University of La Plata         |
      | English  | 3        | Open source | Neurohogar, tools for neurodivergent homes             |

  # The CV states what the first and the third fact say, so the hero claims nothing of its own (R62, R6).
  @s23
  # Design 11
  Scenario: Design 11
    Given I open the printable CV
    Then cv.html states "<claim>"

    Examples:
      | claim                                                                                                     |
      | más de dos décadas de práctica autodidacta en programación                                                |
      | organización de código abierto dedicada a herramientas basadas en evidencia para hogares neurodivergentes |

  # The facts are lines below 720px wide, each fact beside its label, and columns from 720px, each fact over its label, split by hairlines; they are never boxes (R62).
  @s24
  # Design 12
  Scenario: Design 12
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the facts of the hero are three <layout>, each fact <place> its label, <rule>
    And no fact of the hero sits in a box of its own

    Examples:
      | size     | layout  | place  | rule               |
      | 360x640  | lines   | beside | with no border     |
      | 568x320  | lines   | beside | with no border     |
      | 719x900  | lines   | beside | with no border     |
      | 720x900  | columns | over   | split by hairlines |
      | 844x390  | columns | over   | split by hairlines |
      | 1440x900 | columns | over   | split by hairlines |

  # No text of the hero, the words of the quality seal included, is under 12px at any size, and the specialization is smaller than the role (R62, R40).
  @s25
  # Design 13
  Scenario: Design 13
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then no text of the hero is under <minimum>px
    And the specialization of the hero is smaller than its role

    Examples:
      | size      | minimum |
      | 320x568   | 12      |
      | 360x560   | 12      |
      | 360x640   | 12      |
      | 390x844   | 12      |
      | 568x320   | 12      |
      | 844x390   | 12      |
      | 768x1024  | 12      |
      | 960x900   | 12      |
      | 1024x768  | 12      |
      | 1280x720  | 12      |
      | 1366x768  | 12      |
      | 1440x900  | 12      |
      | 1920x1080 | 12      |

  # Below 720px wide the facts and their labels are at least 13px (R62).
  @s25
  # Design 14
  Scenario: Design 14
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then no fact of the hero and no label of a fact is under <minimum>px

    Examples:
      | size    | minimum |
      | 320x568 | 13      |
      | 360x640 | 13      |
      | 390x844 | 13      |
      | 568x320 | 13      |
      | 719x900 | 13      |

  # The three buttons of the hero, in order: writing to Ramón first and the only one filled, then the projects, then the CV; the first opens the email and does not jump to the contact panel (R62, R34, R13).
  @s9 @s26
  # Design 15
  Scenario: Design 15
    Given I open the portfolio in <language>
    Then the hero has 3 buttons
    And button <position> of the hero is "<button>", <style>, and leads to <destination>

    Examples:
      | language | position | button        | style                       | destination                |
      | Spanish  | 1        | Contactame    | filled with the lime accent | mailto:contacto@reimon.dev |
      | Spanish  | 2        | Ver proyectos | outlined                    | #bdd-pipeline              |
      | Spanish  | 3        | Descargar CV  | outlined                    | the download of cv.pdf     |
      | English  | 1        | Get in touch  | filled with the lime accent | mailto:contacto@reimon.dev |
      | English  | 2        | See projects  | outlined                    | #bdd-pipeline              |
      | English  | 3        | Download CV   | outlined                    | the download of cv-en.pdf  |

  # Below 720px wide the CV button shows "CV ↓" and the projects one no arrow; from 720px the arrow is on the projects and not on the CV. Screen readers get the full names, with no arrow, at every size (R62, R25, R24).
  @s6 @s8 @s28
  # Design 16
  Scenario: Design 16
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the buttons of the hero show, in order, "<contact>", "<projects>" and "<cv>"
    And screen readers get the buttons of the hero, in order, as "<contact>", "<projects_name>" and "<cv_name>"

    Examples:
      | size     | language | contact      | projects        | cv           | projects_name | cv_name      |
      | 360x640  | English  | Get in touch | See projects    | CV ↓         | See projects  | Download CV  |
      | 390x844  | Spanish  | Contactame   | Ver proyectos   | CV ↓         | Ver proyectos | Descargar CV |
      | 568x320  | Spanish  | Contactame   | Ver proyectos   | CV ↓         | Ver proyectos | Descargar CV |
      | 719x900  | English  | Get in touch | See projects    | CV ↓         | See projects  | Download CV  |
      | 720x900  | Spanish  | Contactame   | Ver proyectos ↓ | Descargar CV | Ver proyectos | Descargar CV |
      | 844x390  | English  | Get in touch | See projects ↓  | Download CV  | See projects  | Download CV  |
      | 1280x720 | Spanish  | Contactame   | Ver proyectos ↓ | Descargar CV | Ver proyectos | Descargar CV |

  # Below 720px wide the contact button takes the width the other two leave in the row; from 720px it is as wide as its text (R62).
  @s28
  # Design 17
  Scenario: Design 17
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the contact button of the hero <width>

    Examples:
      | size     | width                                   |
      | 360x640  | takes the width that is left in the row |
      | 719x900  | takes the width that is left in the row |
      | 720x900  | is as wide as its text                  |
      | 1280x720 | is as wide as its text                  |

  # The filled button of the hero gains a ring on hover, as the filled buttons of the panels do (R62).
  @s27
  # Design 18
  Scenario: Design 18
    Given I open the portfolio with no stored language
    When I hover over the contact button of the hero
    Then a ring shows around the contact button of the hero

  # A capture that enlarges says so at every size: two arrows in a dark circle on the bottom left corner of its frame. The mark belongs to the button that opens the viewer, and nothing else carries it (R17).
  # Design 19
  Scenario: Design 19
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the capture of the <panel> panel carries, on the bottom left corner of its frame, the mark that says it enlarges
    And the page has 6 of those marks, each in a screenshot button of its own

    Examples:
      | size     | panel               |
      | 1440x900 | Tareas Hogar        |
      | 1440x900 | Menú                |
      | 1440x900 | Germinator          |
      | 1440x900 | Cinema CEFI         |
      | 1440x900 | Curso Inicial 2022  |
      | 1440x900 | vegan pizza venture |
      | 360x640  | Tareas Hogar        |
      | 360x640  | Menú                |
      | 360x640  | Germinator          |
      | 360x640  | Cinema CEFI         |
      | 360x640  | Curso Inicial 2022  |
      | 360x640  | vegan pizza venture |

  # The mark takes the accent of its panel while the button of its capture is pointed at or focused (R17).
  # Design 20
  Scenario: Design 20
    Given I open the portfolio with no stored language
    When I <action> the capture of the <panel> panel
    Then the mark on the capture of the <panel> panel takes <accent>

    Examples:
      | action                  | panel               | accent                 |
      | hover over              | Tareas Hogar        | the sage #9ed0b4       |
      | hover over              | Menú                | the terracotta #f58e5b |
      | hover over              | Germinator          | the green #00d97a      |
      | hover over              | Cinema CEFI         | the amber #ffc65c      |
      | hover over              | Curso Inicial 2022  | the gold #ffc50f       |
      | hover over              | vegan pizza venture | the light blue #8bbce8 |
      | focus with the keyboard | Tareas Hogar        | the sage #9ed0b4       |
      | focus with the keyboard | Menú                | the terracotta #f58e5b |
      | focus with the keyboard | Germinator          | the green #00d97a      |
      | focus with the keyboard | Cinema CEFI         | the amber #ffc65c      |
      | focus with the keyboard | Curso Inicial 2022  | the gold #ffc50f       |
      | focus with the keyboard | vegan pizza venture | the light blue #8bbce8 |
