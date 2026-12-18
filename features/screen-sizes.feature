# mutation-stamp: sha256=3ac6384217bd8213cbd257be70349c907864bb7f1517e82a43a6d330159e9f80
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:56:13.422490102Z","feature_name":"Screen sizes","feature_path":"features/screen-sizes.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:9f9e0a89227c4ea4886dc7b3a415b3d7b1883714c0a0bf9a9cde541e63b9d8c1","scenarios":[{"index":0,"name":"Screen sizes 1","scenario_hash":"f0a359f9052a62e285b2b4c50047cc1004e6dc5a60932c4add2370fb81381abe","mutation_count":96,"result":{"Total":96,"Killed":96,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:13.422490102Z"},{"index":5,"name":"Screen sizes 6","scenario_hash":"ce0768e1b81d2009ba1676d05e790968d4deaf4132d8d5027eec8213c1fa1ae6","mutation_count":29,"result":{"Total":29,"Killed":29,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:56:13.422490102Z"},{"index":2,"name":"Screen sizes 3","scenario_hash":"445589fbdea84eb03abaf4403dd078c3bc8808245796f43158b1296d2ee8e20a","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-18T01:29:08.375480708Z"},{"index":3,"name":"Screen sizes 4","scenario_hash":"a25872ac3b375f10fc735b1d3edb5a994043573daec3abd4fcea66acdde3143f","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:28:28.308702286Z"},{"index":7,"name":"Screen sizes 8","scenario_hash":"76e2ea7d592d27477f8d55be5bc630e6520862e98a941d400ff1461e17f5f936","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:28:28.308702286Z"},{"index":1,"name":"Screen sizes 2","scenario_hash":"f555d415f0ef87bc734375c9fde56300d8cc46f928eea9bca17de11036fc1533","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":4,"name":"Screen sizes 5","scenario_hash":"eb5cbd32eb25cc2d565ee6498f3b101714181edd31906177134d44f2166ce139","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":6,"name":"Screen sizes 7","scenario_hash":"9b001664e6482a0e58010f57a1bf9e199b684ecfa9c98e5e97313ea6f774b39f","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":8,"name":"Screen sizes 9","scenario_hash":"0db4a2529f2211d26647daf4943a3422002c305fe538af2c59c5e9b7c1046119","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"}]}
# acceptance-mutation-manifest-end

Feature: Screen sizes

  # Secondary content drops to fit one screen, by screen size; the bdd-pipeline terminal is gone, so nothing drops on the landscape phone, and phones show only the heads of the Tareas Hogar and Menú bullets, and the short phone hides reiBOT's feature list and chips (R14, R24, R41, R44, R46, R57).
  @s12 @s22 @s23 @s24
  # Screen sizes 1
  Scenario: Screen sizes 1
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is not shown

    Examples:
      | size    | piece                                                         |
      | 390x844 | hero's email button                                           |
      | 390x844 | Given/When/Then ghost                                         |
      | 390x844 | bdd-pipeline stack chips                                      |
      | 390x844 | line saying what each bdd-pipeline role does                  |
      | 390x844 | FAU tiles                                                     |
      | 390x844 | FAU chips                                                     |
      | 390x844 | Mate, Tinta y Disparate publish flow                          |
      | 390x844 | Mate, Tinta y Disparate chips                                 |
      | 390x844 | detail after the colon of the Mate, Tinta y Disparate bullets |
      | 390x844 | detail after the colon of the Tareas Hogar bullets            |
      | 390x844 | detail after the colon of the Menú bullets                    |
      | 390x844 | Curso Inicial chips                                           |
      | 390x844 | detail after the colon of the Curso Inicial bullets           |
      | 390x844 | Pyzza! polaroids                                              |
      | 390x844 | detail after the colon of the Pyzza! bullets                  |
      | 390x844 | Centro de Estudiantes chips                                   |
      | 390x844 | captions under the Centro de Estudiantes class frames         |
      | 360x640 | hero's email button                                           |
      | 360x640 | Given/When/Then ghost                                         |
      | 360x640 | bdd-pipeline stack chips                                      |
      | 360x640 | line saying what each bdd-pipeline role does                  |
      | 360x640 | FAU tiles                                                     |
      | 360x640 | FAU chips                                                     |
      | 360x640 | Mate, Tinta y Disparate publish flow                          |
      | 360x640 | Mate, Tinta y Disparate chips                                 |
      | 360x640 | detail after the colon of the Mate, Tinta y Disparate bullets |
      | 360x640 | detail after the colon of the Tareas Hogar bullets            |
      | 360x640 | detail after the colon of the Menú bullets                    |
      | 360x640 | Curso Inicial chips                                           |
      | 360x640 | detail after the colon of the Curso Inicial bullets           |
      | 360x640 | Pyzza! polaroids                                              |
      | 360x640 | detail after the colon of the Pyzza! bullets                  |
      | 360x640 | Centro de Estudiantes chips                                   |
      | 360x640 | captions under the Centro de Estudiantes class frames         |
      | 360x640 | Tareas Hogar bullets from the third on                        |
      | 360x640 | Germinator bullets from the third on                          |
      | 360x640 | Tareas Hogar chips                                            |
      | 360x640 | Menú bullets from the third on                                |
      | 360x640 | Menú chips                                                    |
      | 360x640 | Germinator stack chips                                        |
      | 360x640 | captions under the Turnero screenshots                        |
      | 360x640 | captions under the Cinema CEFI screenshots                    |
      | 360x640 | captions under the Pyzza! screenshots                         |
      | 360x640 | captions under the Germinator screenshots                     |
      | 360x640 | Pyzza! receipt                                                |
      | 360x640 | reiBOT's feature list                                         |
      | 360x640 | reiBOT's chips                                                |
      | 360x640 | fan controller's board render                                 |

  # Public links, app screenshots and the Student Union class frames never drop (R24, R29).
  @s12
  # Screen sizes 2
  Scenario: Screen sizes 2
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every public link and every app screenshot is shown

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

  # The Tareas Hogar detail link never drops (R24, R41).
  @s12
  # Screen sizes 3
  Scenario: Screen sizes 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Tareas Hogar detail link is shown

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

  # Tablets and desktops drop nothing (R24).
  @s12
  # Screen sizes 4
  Scenario: Screen sizes 4
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then nothing that drops on phones is hidden

    Examples:
      | size      |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |

  # The taller phone and the landscape phone keep what only the short phone drops (R24).
  @s12
  # Screen sizes 5
  Scenario: Screen sizes 5
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then nothing that drops only on the short phone is hidden

    Examples:
      | size    |
      | 390x844 |
      | 844x390 |

  # Screen readers get the full text at every size: what a size trims, and the text alternative of a trimmed image, stay available (R25).
  @s13 @s24 @s55
  # Screen sizes 6
  Scenario: Screen sizes 6
    Given the screen is 360x640
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                                         |
      | bdd-pipeline stack chips                                      |
      | FAU tiles                                                     |
      | FAU chips                                                     |
      | Mate, Tinta y Disparate publish flow                          |
      | Mate, Tinta y Disparate chips                                 |
      | detail after the colon of the Mate, Tinta y Disparate bullets |
      | detail after the colon of the Tareas Hogar bullets            |
      | Curso Inicial chips                                           |
      | detail after the colon of the Curso Inicial bullets           |
      | Tareas Hogar bullets from the third on                        |
      | Germinator bullets from the third on                          |
      | Tareas Hogar chips                                            |
      | detail after the colon of the Menú bullets                    |
      | Menú bullets from the third on                                |
      | Menú chips                                                    |
      | Germinator stack chips                                        |
      | captions under the Turnero screenshots                        |
      | captions under the Cinema CEFI screenshots                    |
      | captions under the Pyzza! screenshots                         |
      | captions under the Germinator screenshots                     |
      | detail after the colon of the Pyzza! bullets                  |
      | Pyzza! receipt                                                |
      | Pyzza! polaroid descriptions                                  |
      | Pyzza! polaroid captions                                      |
      | Centro de Estudiantes chips                                   |
      | captions under the Centro de Estudiantes class frames         |
      | reiBOT's feature list                                         |
      | reiBOT's chips                                                |
      | fan controller's board render description                     |

  # The hero's email button is a control: where it drops, it drops for screen readers too (R25).
  @s13
  # Screen sizes 7
  Scenario: Screen sizes 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the hero's email button is hidden from screen readers

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

  # Pieces that repeat or decorate content read elsewhere stay hidden from screen readers: reiBOT's phone header and input bar, the Curso Inicial window header and the ghost (R25, R43, R46).
  @s13 @s28 @s68 @s81
  # Screen sizes 8
  Scenario: Screen sizes 8
    Given I open the portfolio with no stored language
    Then the <piece> is hidden from screen readers

    Examples:
      | piece                       |
      | reiBOT's phone header       |
      | reiBOT's phone input bar    |
      | Curso Inicial window header |
      | Given/When/Then ghost       |

  # Screen readers get the line saying what each bdd-pipeline role does at every screen size (R25).
  @s13
  # Screen sizes 9
  Scenario: Screen sizes 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the line saying what each bdd-pipeline role does is still read by screen readers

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
