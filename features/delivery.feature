# mutation-stamp: sha256=84a4e3bdbf84c9505730f8bad90eb62a25585bacbe384d092f2e0dc43fceac48
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:56:02.065516917Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:5d3508c4d640b8de77ad033c2bec84da19ad84f12cbddf734caa3f0d701d8861","scenarios":[{"index":7,"name":"Delivery 8","scenario_hash":"db2d42ebc5c76552225ba6390c728b4b196763c353b598f2d77242a0ad2bcbe2","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:02.065516917Z"},{"index":10,"name":"Delivery 11","scenario_hash":"f6aa3628a550a825ef242c441106de3fa8c23007aaeb7c1e60d8d4418fc37582","mutation_count":51,"result":{"Total":51,"Killed":51,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:02.065516917Z"},{"index":0,"name":"Delivery 1","scenario_hash":"57fc02762787e6e645709c7df5cfd026759497a2e4dfff8ee01c1a43c71003d6","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:07.308877744Z"},{"index":8,"name":"Delivery 9","scenario_hash":"024df4800234e6edc0c035bdae3aa079d1c95ed3a84e4957f728188b3accaeb8","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:00:04.185728703Z"},{"index":9,"name":"Delivery 10","scenario_hash":"fd3ab2ea8b27ead5672400f458720e9db3d25e94c5463534bee09eecc54dcc75","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:00:04.185728703Z"}]}
# acceptance-mutation-manifest-end

Feature: Delivery

  # Each public project, live site, school, profile and class playlist link is an anchor in its panel and opens in a new tab without the opener; the bdd-pipeline repository comes first; Curso Inicial no longer links its repository (R5, R29, R35, R37, R44).
  @s3 @s11 @s70
  # Delivery 1
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then the <panel> panel links to <address> in a new tab without access to the opener

    Examples:
      | panel                      | address                                                                  |
      | archnas and fan controller | https://github.com/reimonlp/nas-fan-controller                           |
      | Mate, Tinta y Disparate    | https://disparate.com.ar/                                                |
      | Centro de Estudiantes      | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym |
      | Centro de Estudiantes      | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ |
      | education                  | https://www.info.unlp.edu.ar/                                            |
      | education                  | https://igalaplata.com.ar/                                               |
      | education                  | https://www.instagram.com/aguasgrandes/                                  |
      | contact                    | https://github.com/reimonlp                                              |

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

  # Only the public links are anchors, the two class playlists included: 8 links lead outside the site; the Tareas Hogar and Menú panels link their project pages, not their repositories or the live Menú app; private or internal projects and the FAU panel are text without a link, and Curso Inicial, Cinema CEFI and the vegan pizza venture link only their project pages (R5, R29, R32, R37, R44, R53, R54, R55, R57).
  @s3 @s12
  # Delivery 8
  Scenario: Delivery 8
    Given I open the portfolio with no stored language
    Then the page has 8 links that lead outside the site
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

  # Print hides the controls, the hero buttons and portrait, decorative artwork and the big Pyzza! browser window with its header (R7, R27, R43).
  @s4 @s17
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
      | Pyzza! browser window |

  # Print is not a screen size: the board render, every text and link a screen size trims, and every caption print; Pyzza! prints its bullets whole, its stack chips, the receipt, the costing capture and the polaroids with their captions; the Student Union panel prints its course headings with their meta, the nine class frames with their captions and its chips; the FAU panel prints its checklist, chips, tiles and the photo; Mate, Tinta y Disparate prints its flow, chips, bullets whole and both captures, the desktop one in its window with its header and the phone version in its Android phone; Curso Inicial prints its capture of the timetable in its window with its header, its chips and its bullets whole; bdd-pipeline prints its detail link; Turnero del CED prints its detail link; reiBOT prints its detail link; Curso Inicial prints its detail link; Cinema CEFI prints its detail link; Pyzza! prints its detail link; Centro de Estudiantes prints its detail link; Menú prints its detail link, its bullets whole, its chips and both captures; Tareas Hogar prints its bullets whole; reiBOT prints its feature list, its chips and its sample chat, the quoted messages included (R7, R29, R32, R35, R37, R41, R43, R44, R45, R46, R57).
  @s4 @s13 @s16
  # Delivery 11
  Scenario: Delivery 11
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is printed

    Examples:
      | piece                                                         |
      | fan controller's board render                                 |
      | Tareas Hogar detail link                                      |
      | bdd-pipeline detail link                                      |
      | Germinator detail link                                        |
      | Turnero del CED detail link                                   |
      | reiBOT detail link                                            |
      | Curso Inicial detail link                                     |
      | Cinema CEFI detail link                                       |
      | Pyzza! detail link                                            |
      | Centro de Estudiantes detail link                             |
      | Menú detail link                                              |
      | detail after the colon of the Menú bullets                    |
      | Menú bullets from the third on                                |
      | Menú chips                                                    |
      | detail after the colon of the Tareas Hogar bullets            |
      | Tareas Hogar bullets from the third on                        |
      | Germinator bullets from the third on                          |
      | Tareas Hogar chips                                            |
      | Germinator stack chips                                        |
      | bdd-pipeline stack chips                                      |
      | line saying what each bdd-pipeline role does                  |
      | captions under the Turnero screenshots                        |
      | captions under the Cinema CEFI screenshots                    |
      | captions under the Pyzza! screenshots                         |
      | captions under the Germinator screenshots                     |
      | detail after the colon of the Pyzza! bullets                  |
      | Pyzza! receipt                                                |
      | Pyzza! costing capture                                        |
      | Pyzza! polaroids                                              |
      | Pyzza! stack chips                                            |
      | Centro de Estudiantes course headings                         |
      | Centro de Estudiantes class frames                            |
      | captions under the Centro de Estudiantes class frames         |
      | Centro de Estudiantes chips                                   |
      | FAU checklist                                                 |
      | FAU chips                                                     |
      | FAU tiles                                                     |
      | FAU photo                                                     |
      | Mate, Tinta y Disparate publish flow                          |
      | Mate, Tinta y Disparate chips                                 |
      | Mate, Tinta y Disparate captures                              |
      | detail after the colon of the Mate, Tinta y Disparate bullets |
      | Curso Inicial capture                                         |
      | Curso Inicial window header                                   |
      | Mate, Tinta y Disparate window header                         |
      | Curso Inicial chips                                           |
      | detail after the colon of the Curso Inicial bullets           |
      | Pyzza! polaroid captions                                      |
      | reiBOT's feature list                                         |
      | reiBOT's chips                                                |
      | reiBOT's quoted messages                                      |
