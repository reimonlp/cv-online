# mutation-stamp: sha256=ac0bc6f22d88c0886c9deb62b6f37f36e8e6b132486834e84151e4d5e725553d
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:05:43.602261891Z","feature_name":"FAU panel","feature_path":"features/fau-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:66d91253583d1c74bc32e8eafeb9524996a4393768960bd219204c246ea83a51","scenarios":[{"index":0,"name":"FAU panel 1","scenario_hash":"e664c992e53f5b544dc6bbe0845c3e2dc0f5b0e5da684b0ca74f200e6564790c","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":1,"name":"FAU panel 2","scenario_hash":"c883e92b662e20029cd763b38668b1688baa1fc224c36fffeca248b1e462a65e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":2,"name":"FAU panel 3","scenario_hash":"3ca935b2de3effa0eec3435ddddc83ce65587fe5fa87056506f4deb9955f36f5","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":3,"name":"FAU panel 4","scenario_hash":"437abd152a57b53827dba9cdca9e830885f5c244492128e35ecf3bb2cfaac783","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":7,"name":"FAU panel 8","scenario_hash":"ff41b27ed6388ebce8e961beb0e674b641ac3fc820b16c1c4eb4761a7b3c2c89","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":9,"name":"FAU panel 10","scenario_hash":"dbeea8529bb1e83bcc62ee68dd39e196ed410bfbd7fde5e11df75ec39a7d98b7","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:05:43.602261891Z"},{"index":5,"name":"FAU panel 6","scenario_hash":"4de42c23747ee2927eca964abf2ecf7233b4c043a008cb54346f768dcf6cd566","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:57:25.077044301Z"},{"index":8,"name":"FAU panel 9","scenario_hash":"98621fa102a8e6e86169cb5b28290d93b8a46e94607ffa6e1e4e1bf29dd6cccc","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T21:57:25.077044301Z"},{"index":6,"name":"FAU panel 7","scenario_hash":"89b5c4f9be1742ef64a0ee30fbf2a9dd8ad677b54d4af1f544ec542ce2b7ddf6","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":10,"name":"FAU panel 11","scenario_hash":"266295508e4a9d8e4224567ea6530be19ef7b80642573329c08e19fa45b8b134","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"}]}
# acceptance-mutation-manifest-end

Feature: FAU panel

  # The FAU panel keeps its title; its lead is the shorter one of R34 (R32, R31, R34).
  @s32 @s36 @s37
  # FAU panel 1
  Scenario: FAU panel 1
    Given I open the portfolio in <language>
    Then the FAU technical support panel's title reads "<title>"
    And the FAU technical support panel's lead reads "<lead>"

    Examples:
      | language | title             | lead                                                                                                                                                             |
      | Spanish  | Soporte técnico   | A cargo de la infraestructura de la fotocopiadora de Arquitectura (CEFAU): renovación de equipos, mantenimiento preventivo y red lista para atención al público. |
      | English  | Technical support | In charge of IT infrastructure at the Architecture copy centre (CEFAU): hardware upgrades, preventive maintenance and a reliable network for the service counter.                 |

  # A "Trabajo realizado" work order of four rows; one row left the panel (R32, R58).
  @s33 @s84
  # FAU panel 2
  Scenario: FAU panel 2
    Given I open the portfolio in <language>
    Then the FAU checklist is titled "<heading>"
    And the FAU checklist has 4 rows

    Examples:
      | language | heading           |
      | Spanish  | Trabajo realizado |
      | English  | Work done         |

  # The checklist rows, in order, with the neutral "discos a SATA" (R32).
  @s33
  # FAU panel 3
  Scenario: FAU panel 3
    Given I open the portfolio in <language>
    Then row <position> of the FAU checklist reads "<row>"

    Examples:
      | language | position | row                                      |
      | Spanish  | 1        | Migración de los discos a SATA           |
      | Spanish  | 2        | Reinstalación de sistemas operativos     |
      | Spanish  | 3        | Pasta térmica y limpieza de gabinetes    |
      | Spanish  | 4        | Tendido Ethernet y reorganización de red |
      | English  | 1        | Drives migrated to SATA                  |
      | English  | 2        | Operating systems reinstalled            |
      | English  | 3        | Thermal paste and case cleaning          |
      | English  | 4        | Ethernet cabling and network tidy-up     |

  # Four icon tiles, in order; the panel has no chips (R32, R58).
  @s34 @s35
  # FAU panel 4
  Scenario: FAU panel 4
    Given I open the portfolio in <language>
    Then the FAU tiles read, in order, "<items>"
    And the FAU technical support panel has no chips

    Examples:
      | language | items                                                        |
      | Spanish  | Puestos de trabajo, Librería, Servidor de archivos, Plotters |
      | English  | Workstations, Bookshop, File server, Plotters                |

  # Each tile's icon is an SVG and is decorative (R32, R25).
  @s31
  # FAU panel 5
  Scenario: FAU panel 5
    Given I open the portfolio with no stored language
    Then every FAU tile has an SVG icon
    And the icon of every FAU tile is hidden from screen readers

  # The photo is framed as proof with no callout and no caption: its text alternative, which describes the stations and the cabling, is all a reader gets from it, and it is not enlarged (R32, R17).
  @s4 @s30 @s31
  # FAU panel 6
  Scenario: FAU panel 6
    Given I open the portfolio in <language>
    Then the FAU photo has no caption and is described as "<description>"
    And the FAU photo is not a button that enlarges it

    Examples:
      | language | description                                                                                    |
      | Spanish  | Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé |
      | English  | The copy centre's public PC stations, with the Ethernet cabling I installed                    |

  # No server software name and no count of machines in the panel; Samba stays only in the skills panel, which does not tie it to FAU (R32).
  @s26 @s32
  # FAU panel 7
  Scenario: FAU panel 7
    Given I open the portfolio in <language>
    Then the FAU technical support panel states no count of machines
    And the page names "Samba" only in the skills panel

    Examples:
      | language |
      | Spanish  |
      | English  |

  # Tablets and the landscape phone drop nothing of the panel: its tiles show (R24, R32).
  @s34
  # FAU panel 8
  Scenario: FAU panel 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece     |
      | 768x1024 | FAU tiles |
      | 844x390  | FAU tiles |

  # Phones drop only the tiles: the lead, the checklist and the photo show, the short phone included (R24, R32).
  @s34
  # FAU panel 9
  Scenario: FAU panel 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size    | piece         |
      | 360x640 | FAU lead      |
      | 360x640 | FAU checklist |
      | 360x640 | FAU photo     |
      | 390x844 | FAU checklist |
      | 390x844 | FAU photo     |

  # Screen readers get the lead, the checklist and the four tiles at every size, and the photo only as its description (R25, R32).
  @s34
  # FAU panel 10
  Scenario: FAU panel 10
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get the FAU lead, checklist and four tiles
    And screen readers get the FAU photo only as its description

    Examples:
      | size     | language |
      | 360x640  | Spanish  |
      | 390x844  | English  |
      | 768x1024 | Spanish  |
      | 1440x900 | English  |

  # The CV's FAU entry is rewritten to match the panel: its title names the CEFAU and it states the work of the checklist (R33).
  @s34
  # FAU panel 11
  Scenario: FAU panel 11
    Given I open the printable CV
    Then the title of the FAU entry of cv.html names "Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU)"
    And the FAU entry of cv.html names "<claim>"

    Examples:
      | claim                |
      | SATA                 |
      | sistemas operativos  |
      | pasta térmica        |
      | gabinetes            |
      | conexiones de red    |
      | Ethernet             |
      | atención al público  |
      | servidor de archivos |
      | plotters             |

  # The CV keeps the FAU entry free of Samba and of machine counts; Samba stays only in the skills section (R32, R33).
  @s32 @s34 @s62
  # FAU panel 12
  Scenario: FAU panel 12
    Given I open the printable CV
    Then the FAU entry of cv.html does not name "Samba"
    And the FAU entry of cv.html states no count of machines
    And cv.html names "Samba" only in its skills section

  # cv.pdf is regenerated from cv.html: it says what the FAU entry says, names Samba once and stays two A4 pages (R33).
  @s32 @s34
  # FAU panel 13
  Scenario: FAU panel 13
    Given I open the printable CV
    Then cv.pdf says what the FAU entry of cv.html says
    And cv.pdf names "Samba" once
    And cv.pdf is two A4 pages
