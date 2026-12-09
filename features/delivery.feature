# mutation-stamp: sha256=c3d89c21d17a4c539652cff9d7c72d67218ad2fc281f7293bf7fbc3ae6563848
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T02:41:15.561843077Z","feature_name":"Delivery","feature_path":"features/delivery.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:5d3508c4d640b8de77ad033c2bec84da19ad84f12cbddf734caa3f0d701d8861","scenarios":[{"index":0,"name":"Delivery 1","scenario_hash":"aa3401101ec763f95fd6129ed46e4e6e62d2334698ce97a5d061cbc7dc9a857d","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:15.561843077Z"},{"index":7,"name":"Delivery 8","scenario_hash":"b562fd8b0825fb656200b71ddde4e20c44cca1da689df13654ddf52a411b3ff8","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:15.561843077Z"},{"index":8,"name":"Delivery 9","scenario_hash":"024df4800234e6edc0c035bdae3aa079d1c95ed3a84e4957f728188b3accaeb8","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:15.561843077Z"},{"index":9,"name":"Delivery 10","scenario_hash":"5a2e4120452f825fa0e3484a6f62dc7f3fdca52c27cb6285430823274d378749","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:15.561843077Z"},{"index":10,"name":"Delivery 11","scenario_hash":"82e3ea43de05c16281e8dcfc22dff6dbbdb40b624fa0884c7bb12a14992bdc1c","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:15.561843077Z"}]}
# acceptance-mutation-manifest-end

Feature: Delivery

  # Each public project, school, profile and class playlist link is an anchor in its panel and opens in a new tab without the opener (R5, R29).
  @s3
  # Delivery 1
  Scenario: Delivery 1
    Given I open the portfolio with no stored language
    Then the <panel> panel links to <address> in a new tab without access to the opener

    Examples:
      | panel                      | address                                                                  |
      | Tareas Hogar               | https://github.com/neurohogar/tareas-hogar                               |
      | archnas and fan controller | https://github.com/reimonlp/nas-fan-controller                           |
      | Curso Inicial 2022         | https://github.com/reimonlp/ingreso_info_unlp                            |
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

  # Only the public links are anchors, the two class playlists included: private or internal projects are text without a link (R5, R29).
  @s3
  # Delivery 8
  Scenario: Delivery 8
    Given I open the portfolio with no stored language
    Then the page has 9 links that lead outside the site
    And the <panel> panel has no link that leads outside the site

    Examples:
      | panel               |
      | Turnero del CED     |
      | bdd-pipeline        |
      | Germinator          |
      | reiBOT              |
      | Cinema CEFI         |
      | vegan pizza venture |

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

  # Print hides the controls, the hero buttons and portrait, decorative artwork and the bdd-pipeline terminal window (R7).
  @s4
  # Delivery 10
  Scenario: Delivery 10
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is not printed

    Examples:
      | piece                           |
      | corner controls                 |
      | progress bar                    |
      | hero buttons                    |
      | hero portrait                   |
      | background artwork              |
      | Given/When/Then ghost           |
      | fan                             |
      | golden diagonal                 |
      | contact watermark               |
      | bdd-pipeline terminal window    |

  # Print is not a screen size: the board render, every text and link a screen size trims, and every caption print; Pyzza! prints its bullets whole, the receipt, the costing capture and the polaroids with their captions; the Student Union panel prints its course headings with their meta, the nine class frames with their captions, its chips and note (R7, R29).
  @s4
  # Delivery 11
  Scenario: Delivery 11
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the <piece> is printed

    Examples:
      | piece                                                 |
      | fan controller's board render                         |
      | Tareas Hogar note text                                |
      | Tareas Hogar repository link                          |
      | Germinator note                                       |
      | Turnero note                                          |
      | Tareas Hogar bullets from the third on                |
      | Germinator bullets from the third on                  |
      | Tareas Hogar chips                                    |
      | Germinator stack chips                                |
      | bdd-pipeline stack chips                              |
      | line saying what each bdd-pipeline role does          |
      | captions under the Turnero screenshots                |
      | captions under the Cinema CEFI screenshots            |
      | captions under the Pyzza! screenshots                 |
      | captions under the Germinator screenshots             |
      | detail after the colon of the Pyzza! bullets          |
      | Pyzza! receipt                                        |
      | Pyzza! costing capture                                |
      | Pyzza! polaroids                                      |
      | Centro de Estudiantes course headings                 |
      | Centro de Estudiantes class frames                    |
      | captions under the Centro de Estudiantes class frames |
      | Centro de Estudiantes chips                           |
      | Centro de Estudiantes note                            |
      | Pyzza! polaroid captions                              |
      | reiBOT's chat header                                  |
      | reiBOT's quoted messages                              |
