# mutation-stamp: sha256=84a4e3bdbf84c9505730f8bad90eb62a25585bacbe384d092f2e0dc43fceac48
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:56:02.065516917Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:5d3508c4d640b8de77ad033c2bec84da19ad84f12cbddf734caa3f0d701d8861","scenarios":[{"index":7,"name":"Delivery 8","scenario_hash":"db2d42ebc5c76552225ba6390c728b4b196763c353b598f2d77242a0ad2bcbe2","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:02.065516917Z"},{"index":10,"name":"Delivery 11","scenario_hash":"f6aa3628a550a825ef242c441106de3fa8c23007aaeb7c1e60d8d4418fc37582","mutation_count":51,"result":{"Total":51,"Killed":51,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:02.065516917Z"},{"index":0,"name":"Delivery 1","scenario_hash":"57fc02762787e6e645709c7df5cfd026759497a2e4dfff8ee01c1a43c71003d6","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:07.308877744Z"},{"index":8,"name":"Delivery 9","scenario_hash":"024df4800234e6edc0c035bdae3aa079d1c95ed3a84e4957f728188b3accaeb8","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:00:04.185728703Z"},{"index":9,"name":"Delivery 10","scenario_hash":"fd3ab2ea8b27ead5672400f458720e9db3d25e94c5463534bee09eecc54dcc75","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:00:04.185728703Z"}]}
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
    And Space Grotesk, Inter and JetBrains Mono are served from assets/fonts

  # The static build carries the CNAME and the unchanged CV files (R9).
  # Delivery 4
  Scenario: Delivery 4
    Given I build the portfolio
    Then dist/ contains the static site and a CNAME for reimon.dev
    And dist/ ships cv.pdf and cv.html unchanged

  # The hero downloads the printable CV (R9).
  # Delivery 5
  Scenario: Delivery 5
    Given I open the portfolio with no stored language
    Then the hero link "Descargar CV" downloads cv.pdf

  # Images below the hero load lazily and the faculty logo swaps on small screens (R15).
  # Delivery 6
  Scenario: Delivery 6
    Given I open the portfolio with no stored language
    Then every image below the hero loads lazily
    And the faculty logo has a narrow version for small screens

  # The page has a title, a description, a link preview and a favicon (R16).
  # Delivery 7
  Scenario: Delivery 7
    Given I open the portfolio with no stored language
    Then the page has a title, a description, a link preview image and a favicon

  # Only the public links are anchors: 6 links lead outside the site; the Tareas Hogar and Menú panels link their project pages, not their repositories or the live Menú app; private or internal projects and the FAU panel are text without a link; Curso Inicial, Cinema CEFI and the vegan pizza venture link only their project pages, and the Student Union panel links only its project page, not the class playlists (R5, R29, R32, R37, R44, R53, R54, R55, R56, R57).
  @s3 @s4 @s26
  # Delivery 8
  Scenario: Delivery 8
    Given I open the portfolio with no stored language
    Then the page has 6 links that lead outside the site
    And the <panel> panel has no link that leads outside the site

    Examples:
      | panel                 |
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

  # Print hides the controls, the hero buttons and portrait, and decorative artwork (R7).
  @s55
  # Delivery 10
  Scenario: Delivery 10
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is not printed

    Examples:
      | piece                 |
      | corner controls       |
      | progress bar          |
      | hero buttons          |
      | hero portrait         |
      | background artwork    |
      | Given/When/Then ghost |
      | fan                   |
      | golden diagonal       |
      | contact watermark     |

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
