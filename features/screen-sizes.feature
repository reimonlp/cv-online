# mutation-stamp: sha256=6fd40a17f66982f336b322724113d76878a7a27fbf42d1df9276e569ddeda7bf
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T22:47:17.835875805Z","feature_name":"Screen sizes","feature_path":"features/screen-sizes.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:ea3ff348a47fe4cfd36471657d92bc6b4024c8138bec526e6927e23ef309872c","scenarios":[{"index":0,"name":"Screen sizes 1","scenario_hash":"1f0ceb10ab8020ca11531f5d501c20351c0cd29b9b38256a7b60fa85384b0802","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":1,"name":"Screen sizes 2","scenario_hash":"f555d415f0ef87bc734375c9fde56300d8cc46f928eea9bca17de11036fc1533","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":2,"name":"Screen sizes 3","scenario_hash":"445589fbdea84eb03abaf4403dd078c3bc8808245796f43158b1296d2ee8e20a","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":3,"name":"Screen sizes 4","scenario_hash":"a25872ac3b375f10fc735b1d3edb5a994043573daec3abd4fcea66acdde3143f","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":4,"name":"Screen sizes 5","scenario_hash":"eb5cbd32eb25cc2d565ee6498f3b101714181edd31906177134d44f2166ce139","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":5,"name":"Screen sizes 6","scenario_hash":"b661195ba6a89a5637c28bcdd419e70bc77bb8784edc0536b128d49f0c59270f","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":6,"name":"Screen sizes 8","scenario_hash":"76e2ea7d592d27477f8d55be5bc630e6520862e98a941d400ff1461e17f5f936","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":7,"name":"Screen sizes 9","scenario_hash":"0db4a2529f2211d26647daf4943a3422002c305fe538af2c59c5e9b7c1046119","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":8,"name":"Screen sizes 10","scenario_hash":"f0aea5d0bb4d9c082d3a8083cf2ea2bc3a075836b55e93499aab2d5945cc09d1","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":9,"name":"Screen sizes 11","scenario_hash":"79bbf6981e39e97c0a43848e0484ce6a1418a96d47d2c812a84546ddbc08bd07","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"},{"index":10,"name":"Screen sizes 12","scenario_hash":"eaa3164c35f61310bd225e3a0013f692e641f2aaff3e9e7ad87f36bd67db7c85","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:17.835875805Z"}]}
# acceptance-mutation-manifest-end

Feature: Screen sizes

  # Secondary content drops to fit one screen, by screen size: on phones the word "Descargar" of the hero's CV button, the ghost, the bdd-pipeline chips and role line, the FAU tiles and the Mate, Tinta y Disparate flow; on the short phone also the caption under the Germinator capture, reiBOT's chips and the board render. The project panels carry no bullets, tags, thumbnails, receipt or polaroids to trim (R14, R24, R58, R62).
  @s6
  # Screen sizes 1
  Scenario: Screen sizes 1
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is not shown

    Examples:
      | size    | piece                                        |
      | 390x844 | word "Descargar" of the hero's CV button     |
      | 390x844 | Given/When/Then ghost                        |
      | 390x844 | bdd-pipeline stack chips                     |
      | 390x844 | line saying what each bdd-pipeline role does |
      | 390x844 | FAU tiles                                    |
      | 390x844 | Mate, Tinta y Disparate publish flow         |
      | 360x640 | word "Descargar" of the hero's CV button     |
      | 360x640 | Given/When/Then ghost                        |
      | 360x640 | bdd-pipeline stack chips                     |
      | 360x640 | line saying what each bdd-pipeline role does |
      | 360x640 | FAU tiles                                    |
      | 360x640 | Mate, Tinta y Disparate publish flow         |
      | 360x640 | captions under the Germinator screenshots    |
      | 360x640 | reiBOT's chips                               |
      | 360x640 | fan controller's board render                |

  # Public links and the six app screenshots of the panels never drop (R24, R17).
  @s7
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

  # Screen readers get the full text at every size: what a size trims, and the text alternative of a trimmed image, stay available; the caption under the Germinator capture is the exception (R25, R62).
  @s8
  # Screen sizes 6
  Scenario: Screen sizes 6
    Given the screen is 360x640
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                     |
      | word "Descargar" of the hero's CV button  |
      | bdd-pipeline stack chips                  |
      | FAU tiles                                 |
      | Mate, Tinta y Disparate publish flow      |
      | reiBOT's chips                            |
      | fan controller's board render description |

  # Pieces that repeat or decorate content read elsewhere stay hidden from screen readers: reiBOT's phone header and input bar, the Curso Inicial window header, the mark of the captures that enlarge and the ghost (R25, R43, R46, R17).
  @s13 @s28 @s68 @s81
  # Screen sizes 8
  Scenario: Screen sizes 8
    Given I open the portfolio with no stored language
    Then the <piece> is hidden from screen readers

    Examples:
      | piece                             |
      | reiBOT's phone header             |
      | reiBOT's phone input bar          |
      | Curso Inicial window header       |
      | mark of the captures that enlarge |
      | Given/When/Then ghost             |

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

  # The caption of the Tareas Hogar and Menú captures, at every size, and of the Germinator capture, on the short phone, is neither shown nor read: the description of the capture is the name of its button, and the viewer still shows the caption (R25, R41, R57).
  @s12 @s15
  # Screen sizes 10
  Scenario: Screen sizes 10
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is not shown
    And the <piece> is hidden from screen readers

    Examples:
      | size      | piece                                     |
      | 360x640   | caption of the Tareas Hogar capture       |
      | 1440x900  | caption of the Tareas Hogar capture       |
      | 390x844   | caption of the Menú capture               |
      | 1920x1080 | caption of the Menú capture               |
      | 360x640   | captions under the Germinator screenshots |

  # Elsewhere the caption under the Germinator capture shows (R24, R41).
  @s12
  # Screen sizes 11
  Scenario: Screen sizes 11
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the captions under the Germinator screenshots is shown

    Examples:
      | size     |
      | 390x844  |
      | 768x1024 |
      | 1440x900 |

  # The hero's name, three facts, three buttons and quality seal never drop, phones on their side and phones with the browser's bars showing included (R24, R62, R40, R14).
  @s4 @s7 @s13 @s27 @s31
  # Screen sizes 12
  Scenario: Screen sizes 12
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the hero shows its name, its three facts, its three buttons and its quality seal

    Examples:
      | size      |
      | 320x568   |
      | 360x560   |
      | 360x640   |
      | 390x844   |
      | 430x932   |
      | 568x320   |
      | 667x375   |
      | 844x390   |
      | 932x430   |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |
