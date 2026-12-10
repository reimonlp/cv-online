# mutation-stamp: sha256=c23d4666e3794ab844963804a0bb46b84e29580f2c19da26de9f79c7c72203d4
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T14:44:04.733744307Z","feature_name":"FAU panel","feature_path":"features/fau-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:66d91253583d1c74bc32e8eafeb9524996a4393768960bd219204c246ea83a51","scenarios":[{"index":0,"name":"FAU panel 1","scenario_hash":"b43d52e5d5e125d5ab4668ec79cd9e8c066c01baa1e1b048beb8e1e51e5d53e4","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":1,"name":"FAU panel 2","scenario_hash":"d58fb998fec93c9c26a8baa2090ebc55542df04888cab6330e22417bccff53c9","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":2,"name":"FAU panel 3","scenario_hash":"d22dd749d062f92430748ab643100594adf18a961468b13e0862a5db8f854b4c","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":3,"name":"FAU panel 4","scenario_hash":"04e1b180552aa55af2cc8cc5556a42bb739b8e12cfdd432fb1f6ef07c0f9f7d8","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":5,"name":"FAU panel 6","scenario_hash":"58f8919ad3c979d2097b2477ea205045260573aac34024196ed90e4e7b180edc","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":6,"name":"FAU panel 7","scenario_hash":"89b5c4f9be1742ef64a0ee30fbf2a9dd8ad677b54d4af1f544ec542ce2b7ddf6","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":7,"name":"FAU panel 8","scenario_hash":"889756e7b8503da334bc09d2c3d7d18c93f6b7c8b0884ea19d74160cf2808a35","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":8,"name":"FAU panel 9","scenario_hash":"7143f3a282e35157761ce35e27b64109790c3bbef769eaaaf05492a5fbd1cca7","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":9,"name":"FAU panel 10","scenario_hash":"1c96f6e45b18ab079013e29419fa9a05b66a19da894cf00cc0944ddd3e1749ef","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"},{"index":10,"name":"FAU panel 11","scenario_hash":"266295508e4a9d8e4224567ea6530be19ef7b80642573329c08e19fa45b8b134","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:44:04.733744307Z"}]}
# acceptance-mutation-manifest-end

Feature: FAU panel

  # The FAU panel keeps its title and gains the lead of R34, which spells out the CEFAU, in English a "Student Union" (R32, R31, R34).
  @s4 @s26 @s27 @s50
  # FAU panel 1
  Scenario: FAU panel 1
    Given I open the portfolio in <language>
    Then the FAU technical support panel's title reads "<title>"
    And the FAU technical support panel's lead reads "<lead>"

    Examples:
      | language | title             | lead                                                                                                                                                                                                                                                                             |
      | Spanish  | Soporte técnico   | Estuve a cargo del soporte técnico de la fotocopiadora del Centro de Estudiantes de la Facultad de Arquitectura y Urbanismo (CEFAU): renové y mantuve sus puestos de trabajo, el servidor de archivos y los plotters, y dejé la red lista para atender a estudiantes y docentes. |
      | English  | Technical support | I was in charge of technical support for the copy centre run by the School of Architecture and Urbanism Student Union (CEFAU): I renewed and maintained its workstations, file server and plotters, and left the network ready to serve students and teachers.                   |

  # A "Trabajo realizado" checklist of five rows (R32).
  @s4 @s28
  # FAU panel 2
  Scenario: FAU panel 2
    Given I open the portfolio in <language>
    Then the FAU checklist is titled "<heading>"
    And the FAU checklist has 5 rows

    Examples:
      | language | heading           |
      | Spanish  | Trabajo realizado |
      | English  | Work done         |

  # The checklist rows, in order, with the neutral "discos a SATA" (R32).
  @s28
  # FAU panel 3
  Scenario: FAU panel 3
    Given I open the portfolio in <language>
    Then row <position> of the FAU checklist reads "<row>"

    Examples:
      | language | position | row                                                             |
      | Spanish  | 1        | Migración de los discos a SATA                                  |
      | Spanish  | 2        | Reinstalación de los sistemas operativos en todos los equipos   |
      | Spanish  | 3        | Mantenimiento preventivo: pasta térmica y limpieza de gabinetes |
      | Spanish  | 4        | Reorganización de las conexiones de red                         |
      | Spanish  | 5        | Tendido Ethernet de los puestos de atención al público          |
      | English  | 1        | Drives migrated to SATA                                         |
      | English  | 2        | Operating systems reinstalled on every machine                  |
      | English  | 3        | Preventive maintenance: thermal paste and case cleaning         |
      | English  | 4        | Network connections reorganised                                 |
      | English  | 5        | Ethernet cabling for the public service stations                |

  # Five chips and four icon tiles, in order (R32).
  @s4 @s29 @s31
  # FAU panel 4
  Scenario: FAU panel 4
    Given I open the portfolio in <language>
    Then the <piece> read, in order, "<items>"

    Examples:
      | language | piece     | items                                                                             |
      | Spanish  | FAU chips | Hardware, Redes, Cableado Ethernet, Mantenimiento preventivo, Atención al público |
      | English  | FAU chips | Hardware, Networking, Ethernet cabling, Preventive maintenance, Customer service  |
      | Spanish  | FAU tiles | Puestos de trabajo, Puestos de librería, Servidor de archivos, Plotters           |
      | English  | FAU tiles | Workstations, Bookshop stations, File server, Plotters                            |

  # Each tile's icon is an SVG and is decorative (R32, R25).
  @s31
  # FAU panel 5
  Scenario: FAU panel 5
    Given I open the portfolio with no stored language
    Then every FAU tile has an SVG icon
    And the icon of every FAU tile is hidden from screen readers

  # The photo is framed as proof: its callout is its caption, its text alternative describes the stations and the cabling, and it is not enlarged (R32, R17).
  @s4 @s30
  # FAU panel 6
  Scenario: FAU panel 6
    Given I open the portfolio in <language>
    Then the FAU photo is captioned "<callout>" and described as "<description>"
    And the FAU photo is not a button that enlarges it

    Examples:
      | language | callout                 | description                                                                                    |
      | Spanish  | Tendido Ethernet propio | Puestos de PC de atención al público de la fotocopiadora, con el cableado Ethernet que instalé |
      | English  | My Ethernet cabling     | The copy centre's public PC stations, with the Ethernet cabling I installed                    |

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

  # Tablets and the landscape phone drop nothing of the panel: its tiles and chips show (R24, R32).
  @s9 @s12 @s33
  # FAU panel 8
  Scenario: FAU panel 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece     |
      | 768x1024 | FAU tiles |
      | 768x1024 | FAU chips |
      | 844x390  | FAU tiles |
      | 844x390  | FAU chips |

  # Phones drop only the tiles and chips: the lead, the checklist and the photo with its callout show, the short phone included (R24, R32).
  @s12 @s33
  # FAU panel 9
  Scenario: FAU panel 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size    | piece               |
      | 360x640 | FAU lead            |
      | 360x640 | FAU checklist       |
      | 360x640 | FAU photo           |
      | 360x640 | FAU photo's callout |
      | 390x844 | FAU checklist       |
      | 390x844 | FAU photo's callout |

  # Screen readers get the lead, the checklist, the chips and the four tiles at every size, and the photo's description and callout (R25, R32).
  @s13 @s30 @s33
  # FAU panel 10
  Scenario: FAU panel 10
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get the FAU lead, checklist, chips and four tiles
    And screen readers get the FAU photo's description and its callout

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
  @s32 @s34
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
