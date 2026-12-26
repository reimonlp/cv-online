# mutation-stamp: sha256=3c0a3290864091a7cd37fd73416beb1df0a675141f6c09eee26dec5da89a8da1
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-26T21:38:09.062627547Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:0b748bea0fbe618804aba90e67a3553c1339f077c03ed7434e7d9815e5bfdd0e","scenarios":[{"index":0,"name":"Delivery 1","scenario_hash":"6022716743747eec05ce67164b3ef7dfe3fe2ef8c1d02bb9867ba8baf6dca89d","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":4,"name":"Delivery 5","scenario_hash":"3a60991c42d603e2ac5d32f797e29bbeb265717d7a2a16e01a0b626b4c436238","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":7,"name":"Delivery 8","scenario_hash":"068e7d7d815a8c734f9d9489f5a4ee0bea4ea7803c7cd1e01b0462ef0bf311b6","mutation_count":11,"result":{"Total":11,"Killed":11,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":8,"name":"Delivery 9","scenario_hash":"024df4800234e6edc0c035bdae3aa079d1c95ed3a84e4957f728188b3accaeb8","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":9,"name":"Delivery 10","scenario_hash":"fa3be2cb2e1330983948ad586544189716743c35f9f078bc8e4c9664ca45a9e1","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":10,"name":"Delivery 11","scenario_hash":"498efc671cdda6d8b070335744ba0527433047296980931db12824408bb0eacc","mutation_count":31,"result":{"Total":31,"Killed":31,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":11,"name":"Delivery 12","scenario_hash":"389b9ebf9f8144973f867d430d98c29a8fcd95c82b3d61d1e147e1917ee60374","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"},{"index":12,"name":"Delivery 13","scenario_hash":"77ad4cef28e348dcc90d066dd93e105679b4e8d731b0cc2bc87600df51459a11","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T21:38:09.062627547Z"}]}
# acceptance-mutation-manifest-end

Feature: Delivery

  # Each public project, live site, school and profile link is an anchor in its panel and opens in a new tab without the opener; Curso Inicial no longer links its repository, and the class playlists are linked by the Centro de Estudiantes project page, not by the portfolio (R5, R29, R35, R37, R44, R56).
  @s3 @s4
  # Delivery 1
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then the <panel> panel links to <address> in a new tab without access to the opener

    Examples:
      | panel                      | address                                        |
      | archnas and fan controller | https://github.com/reimonlp/nas-fan-controller |
      | Mate, Tinta y Disparate    | https://disparate.com.ar/                      |
      | education                  | https://www.info.unlp.edu.ar/                  |
      | education                  | https://igalaplata.com.ar/                     |
      | education                  | https://www.instagram.com/aguasgrandes/        |
      | contact                    | https://github.com/reimonlp                    |

  # Printing keeps every panel and prints dark on light A4 portrait (R7).
  @s4
  # Delivery 2
  Scenario: Delivery 2
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then every panel is printed
    And the printed page is A4 portrait with dark ink on a light background

  # The site has no runtime dependencies and self-hosts its fonts (R8).
  # Delivery 3
  Scenario: Delivery 3
    Given I open the portfolio with no stored language
    Then the page loads only its own module script and stylesheet
    And Space Grotesk, Inter, JetBrains Mono and Playfair Display are served from assets/fonts

  # The static build carries the CNAME and, unchanged, the CV of both languages with the stylesheet they share (R9, R63).
  # Delivery 4
  Scenario: Delivery 4
    Given I build the portfolio
    Then dist/ contains the static site and a CNAME for reimon.dev
    And dist/ ships cv.pdf, cv.html, cv-en.pdf, cv-en.html and cv.css unchanged

  # The hero downloads the printable CV in the language of the page; the arrow the button shows on phones is not part of its name. The hero and the contact panel save it under the name of its owner (R9, R62, R3, R63).
  @s26
  # Delivery 5
  Scenario: Delivery 5
    Given I open the portfolio in <language>
    Then the hero link "<button>" downloads <cv>
    And the hero and the contact panel save <cv> as "Ramon-Ligorria-CV.pdf"

    Examples:
      | language | button       | cv        |
      | Spanish  | Descargar CV | cv.pdf    |
      | English  | Download CV  | cv-en.pdf |

  # Images below the hero load lazily and the faculty logo swaps on small screens (R15).
  # Delivery 6
  Scenario: Delivery 6
    Given I open the portfolio with no stored language
    Then every image below the hero loads lazily
    And the faculty logo has a narrow version for small screens

  # The page has a title, a description, a link preview and a favicon (R16, §6).
  @s32
  # Delivery 7
  Scenario: Delivery 7
    Given I open the portfolio with no stored language
    Then the page has a title, a description, a link preview image and a favicon

  # Only the public links are anchors: 6 links lead outside the site; the Tareas Hogar and Menú panels link their project pages, not their repositories or the live Menú app; private or internal projects and the FAU panel are text without a link; Curso Inicial, Cinema CEFI and the vegan pizza venture link only their project pages, and the Student Union panel links only its project page, not the class playlists; the hero's quality seal leads inside the site (R5, R40, R29, R32, R37, R44, R53, R54, R55, R56, R57).
  @s2
  # Delivery 8
  Scenario: Delivery 8
    Given I open the portfolio with no stored language
    Then the page has 6 links that lead outside the site
    And the <panel> panel has no link that leads outside the site

    Examples:
      | panel                 |
      | hero                  |
      | Turnero del CED       |
      | Germinator            |
      | Tareas Hogar          |
      | Menú                  |
      | reiBOT                |
      | Cinema CEFI           |
      | Curso Inicial 2022    |
      | FAU technical support |
      | vegan pizza venture   |
      | Centro de Estudiantes |

  # The IGA and Aguas Grandes links are the logos in the education panel, each labelled with its destination (R5).
  @s3
  # Delivery 9
  Scenario: Delivery 9
    Given I open the portfolio with no stored language
    Then the <school> logo links to <address> with the label "<label>"

    Examples:
      | school        | address                                 | label                      |
      | IGA           | https://igalaplata.com.ar/              | Sitio de IGA La Plata      |
      | Aguas Grandes | https://www.instagram.com/aguasgrandes/ | Aguas Grandes en Instagram |

  # Print hides the controls, the hero buttons and portrait, the mark of the captures that enlarge, and decorative artwork (R7, R17).
  @s55
  # Delivery 10
  Scenario: Delivery 10
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is not printed

    Examples:
      | piece                             |
      | corner controls                   |
      | progress bar                      |
      | hero buttons                      |
      | hero portrait                     |
      | mark of the captures that enlarge |
      | background artwork                |
      | Given/When/Then ghost             |
      | fan                               |
      | golden diagonal                   |
      | contact watermark                 |

  # Print is not a screen size: the board render, every text and link a screen size trims, and every caption print; every project panel with a link to its project page prints it; Pyzza! prints its costing capture in its window with its header; the Student Union panel prints its photo, lead and two figures; the FAU panel prints its checklist, tiles and the photo; Mate, Tinta y Disparate prints its flow and its desktop window with its header; Curso Inicial prints its capture of the timetable in its window with its header and its seal; reiBOT prints its chips and its sample chat, the quoted messages included (R7, R29, R32, R35, R37, R43, R46, R58).
  @s5 @s6 @s55 @s83
  # Delivery 11
  Scenario: Delivery 11
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is printed

    Examples:
      | piece                                        |
      | fan controller's board render                |
      | Tareas Hogar detail link                     |
      | bdd-pipeline detail link                     |
      | Germinator detail link                       |
      | Turnero del CED detail link                  |
      | reiBOT detail link                           |
      | Curso Inicial detail link                    |
      | Cinema CEFI detail link                      |
      | Pyzza! detail link                           |
      | Centro de Estudiantes detail link            |
      | Menú detail link                             |
      | bdd-pipeline stack chips                     |
      | line saying what each bdd-pipeline role does |
      | captions under the Germinator screenshots    |
      | Pyzza! costing capture                       |
      | Pyzza! browser window                        |
      | Pyzza! window header                         |
      | Centro de Estudiantes photo                  |
      | Centro de Estudiantes lead                   |
      | Centro de Estudiantes figures                |
      | FAU checklist                                |
      | FAU tiles                                    |
      | FAU photo                                    |
      | Mate, Tinta y Disparate publish flow         |
      | Mate, Tinta y Disparate desktop window       |
      | Mate, Tinta y Disparate window header        |
      | Curso Inicial capture                        |
      | Curso Inicial window header                  |
      | Curso Inicial seal                           |
      | reiBOT's chips                               |
      | reiBOT's quoted messages                     |

  # The hero's quality seal prints its two lines in dark ink with its logo, and starts at the left margin as the rest of the hero does, not centred on the page (R7, R40).
  @s3 @s15
  # Delivery 12
  Scenario: Delivery 12
    Given I open the portfolio in <language>
    When I print the portfolio
    Then the hero's quality seal is printed with the lines "<first_line>" and "<second_line>" in dark ink
    And the hero's quality seal is printed at the left margin, where the name of the hero starts

    Examples:
      | language | first_line     | second_line  |
      | Spanish  | Construido con | bdd-pipeline |
      | English  | Built with     | bdd-pipeline |

  # The Turnero del CED panel prints its photo of the kiosk above its copy, whole and 120mm wide, with no fade and no plum ground, covering no text, so its six queues print (R7, R51).
  @s2
  # Delivery 13
  Scenario: Delivery 13
    Given I open the portfolio in <language>
    When I print the portfolio
    Then the Turnero del CED photo is printed above the copy of its panel, <width> wide
    And the printed Turnero del CED photo is the whole picture, with no fade and no ground behind it
    And the printed Turnero del CED photo covers no text

    Examples:
      | language | width |
      | Spanish  | 120mm |
      | English  | 120mm |
