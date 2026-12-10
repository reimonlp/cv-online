# mutation-stamp: sha256=e53f0cd20d6862db8795169807d909e460d5cb70469e1fcc314ef6e477fee066
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T23:15:49.307303624Z","feature_name":"Screen sizes","feature_path":"features/screen-sizes.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:9f9e0a89227c4ea4886dc7b3a415b3d7b1883714c0a0bf9a9cde541e63b9d8c1","scenarios":[{"index":0,"name":"Screen sizes 1","scenario_hash":"ce4e39d476d4d261043b8ddcb159fb93ffa6d8c64a03ff6f507d5e2760728cce","mutation_count":78,"result":{"Total":78,"Killed":78,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":1,"name":"Screen sizes 2","scenario_hash":"f555d415f0ef87bc734375c9fde56300d8cc46f928eea9bca17de11036fc1533","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":2,"name":"Screen sizes 3","scenario_hash":"7316d5fb3c1c31c9942d665af9306d4c0eff3ec6d6083fe13f5c6adc4394cc44","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":3,"name":"Screen sizes 4","scenario_hash":"62d893645cc7e599d19ba3057225b5f207f4a35fb8807d318b7b1c8914906c55","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":4,"name":"Screen sizes 5","scenario_hash":"eb5cbd32eb25cc2d565ee6498f3b101714181edd31906177134d44f2166ce139","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":5,"name":"Screen sizes 6","scenario_hash":"03792d0fd4af1abc0a440622a54d1ca1a9fc8fb92ea160251c601de3a7150d65","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":6,"name":"Screen sizes 7","scenario_hash":"9b001664e6482a0e58010f57a1bf9e199b684ecfa9c98e5e97313ea6f774b39f","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":7,"name":"Screen sizes 8","scenario_hash":"96f269f4814a1ee0ae7492a1b0e5f4d54e4a50b7f213e1f99cc9c13646189b9c","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"},{"index":8,"name":"Screen sizes 9","scenario_hash":"0db4a2529f2211d26647daf4943a3422002c305fe538af2c59c5e9b7c1046119","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T23:15:49.307303624Z"}]}
# acceptance-mutation-manifest-end

Feature: Screen sizes

  # Secondary content drops to fit one screen, by screen size (R14, R24).
  @s12
  # Screen sizes 1
  Scenario: Screen sizes 1
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is not shown

    Examples:
      | size    | piece                                                         |
      | 390x844 | hero's email button                                           |
      | 390x844 | bdd-pipeline terminal window                                  |
      | 390x844 | Given/When/Then ghost                                         |
      | 390x844 | bdd-pipeline stack chips                                      |
      | 390x844 | line saying what each bdd-pipeline role does                  |
      | 390x844 | FAU tiles                                                     |
      | 390x844 | FAU chips                                                     |
      | 390x844 | Mate, Tinta y Disparate publish flow                          |
      | 390x844 | Mate, Tinta y Disparate chips                                 |
      | 390x844 | detail after the colon of the Mate, Tinta y Disparate bullets |
      | 390x844 | Curso Inicial chips                                           |
      | 390x844 | detail after the colon of the Curso Inicial bullets           |
      | 390x844 | Curso Inicial group heading                                   |
      | 390x844 | second week of the Curso Inicial timetable                    |
      | 390x844 | Pyzza! polaroids                                              |
      | 390x844 | detail after the colon of the Pyzza! bullets                  |
      | 390x844 | Centro de Estudiantes chips                                   |
      | 390x844 | captions under the Centro de Estudiantes class frames         |
      | 360x640 | hero's email button                                           |
      | 360x640 | bdd-pipeline terminal window                                  |
      | 360x640 | Given/When/Then ghost                                         |
      | 360x640 | bdd-pipeline stack chips                                      |
      | 360x640 | line saying what each bdd-pipeline role does                  |
      | 360x640 | FAU tiles                                                     |
      | 360x640 | FAU chips                                                     |
      | 360x640 | Mate, Tinta y Disparate publish flow                          |
      | 360x640 | Mate, Tinta y Disparate chips                                 |
      | 360x640 | detail after the colon of the Mate, Tinta y Disparate bullets |
      | 360x640 | Curso Inicial chips                                           |
      | 360x640 | detail after the colon of the Curso Inicial bullets           |
      | 360x640 | Curso Inicial group heading                                   |
      | 360x640 | second week of the Curso Inicial timetable                    |
      | 360x640 | Pyzza! polaroids                                              |
      | 360x640 | detail after the colon of the Pyzza! bullets                  |
      | 360x640 | Centro de Estudiantes chips                                   |
      | 360x640 | captions under the Centro de Estudiantes class frames         |
      | 360x640 | Tareas Hogar bullets from the third on                        |
      | 360x640 | Germinator bullets from the third on                          |
      | 360x640 | Tareas Hogar chips                                            |
      | 360x640 | Germinator stack chips                                        |
      | 360x640 | captions under the Turnero screenshots                        |
      | 360x640 | captions under the Cinema CEFI screenshots                    |
      | 360x640 | captions under the Pyzza! screenshots                         |
      | 360x640 | captions under the Germinator screenshots                     |
      | 360x640 | Pyzza! receipt                                                |
      | 360x640 | reiBOT's chat header                                          |
      | 360x640 | reiBOT's quoted messages                                      |
      | 360x640 | fan controller's board render                                 |
      | 844x390 | bdd-pipeline terminal window                                  |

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

  # The Tareas Hogar repository link stays and shows alone at every size: the panel has no note (R24, R31).
  @s12
  # Screen sizes 3
  Scenario: Screen sizes 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Tareas Hogar repository link https://github.com/neurohogar/tareas-hogar is shown alone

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

  # The taller phone and wide short screens keep what only the short phone drops (R24).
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
  @s13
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
      | Curso Inicial chips                                           |
      | detail after the colon of the Curso Inicial bullets           |
      | Curso Inicial group heading                                   |
      | second week of the Curso Inicial timetable                    |
      | Tareas Hogar bullets from the third on                        |
      | Germinator bullets from the third on                          |
      | Tareas Hogar chips                                            |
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
      | reiBOT's quoted messages                                      |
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

  # Pieces that repeat or decorate content read elsewhere stay hidden from screen readers (R25).
  @s13
  # Screen sizes 8
  Scenario: Screen sizes 8
    Given I open the portfolio with no stored language
    Then the <piece> is hidden from screen readers

    Examples:
      | piece                        |
      | reiBOT's chat header         |
      | bdd-pipeline terminal window |
      | Given/When/Then ghost        |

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
