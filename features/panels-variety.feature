# mutation-stamp: sha256=0284d1225d1dc8b3616d8fa230db035e9e271d4ce4701f20536856334eacb710
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-27T06:25:42.331692704Z","feature_name":"Panels variety","feature_path":"features/panels-variety.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:fc8a262d7627e544d639794db577d85e949deb178681908893833c6aff934291","scenarios":[{"index":0,"name":"Panels variety 1","scenario_hash":"47375a47fcdea8616072b393094dd4b101ed279b863759703f53d90ca955468e","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":1,"name":"Panels variety 2","scenario_hash":"56c877eaf329ccf97b7c9ba85efa434d25444546907562e4da6da74d559f2479","mutation_count":21,"result":{"Total":21,"Killed":21,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":2,"name":"Panels variety 3","scenario_hash":"838d4d49cc4e7a7d6ecec24b24e038df46998c2401561f741dbbdf49c94ebf5a","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":3,"name":"Panels variety 4","scenario_hash":"20db3e195be858f816ae38e8249b250f22f99b706a6986ea67159421a4f0ca96","mutation_count":7,"result":{"Total":7,"Killed":7,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":4,"name":"Panels variety 5","scenario_hash":"96458ea5c79b11d77de793cc1df345c64b984d64f2b899d049bfd6673c4c5946","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":5,"name":"Panels variety 6","scenario_hash":"eae54e581c78b125d32d3e1b330fd3b4a072abaf9e87cc0f04c5a11aeeb9fd90","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":6,"name":"Panels variety 7","scenario_hash":"35b5a06bd0e5960e37e059457473339bfd34f7bca8cfcf7f07d9bda9a562c8af","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":7,"name":"Panels variety 8","scenario_hash":"a9fa83d109a9633451f73a6b4fd47b710da3b51979e5b23a60ecb9200104d9e5","mutation_count":54,"result":{"Total":54,"Killed":54,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":8,"name":"Panels variety 9","scenario_hash":"2a931ed87ca4d0e53103496a0607906e1a8b24368696e1572e15cd5941d53cab","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":9,"name":"Panels variety 10","scenario_hash":"984f494b88da248f4743d26bd066f01c34c25ff823ec95774354f3c8c3d94c56","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":10,"name":"Panels variety 11","scenario_hash":"a86095917fb68d7f3d5f7ce8685daae07346a4e9adfb76725ed468cb48a87f37","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":11,"name":"Panels variety 12","scenario_hash":"177065ff3cf681299ad2724853ecd54cbdd1be644991dd525f3631be284c8c11","mutation_count":88,"result":{"Total":88,"Killed":88,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":12,"name":"Panels variety 13","scenario_hash":"c13cf9da7659da8fb12066427f781d0858b1285bca219483f91dd54239586c76","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":13,"name":"Panels variety 14","scenario_hash":"94e9ca6c1e6e29e4e1ee6e8af7644685f2a32c6fa140d6ced6319b7f01d3970c","mutation_count":51,"result":{"Total":51,"Killed":51,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"},{"index":14,"name":"Panels variety 15","scenario_hash":"b0298d1eb1ed8636ef46aa93357bdce5eb3db3eee839d0492fd25f0ca29dee36","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:18:13.158381869Z"}]}
# acceptance-mutation-manifest-end

Feature: Panels variety

  # The project panels carry less and no two neighbours are laid out alike: each keeps at most one capture, its protagonist; every other capture and the secondary content live on the project pages; and the button to each page has its own short label (R58).

  # Less content: no project panel has a bullet list, a feature list, tags, thumbnails, a till receipt or polaroids (R58).
  @s1 @s80
  # Panels variety 1
  Scenario: Panels variety 1
    Given I open the portfolio in <language>
    Then the <panel> panel has no <content>

    Examples:
      | language | panel                   | content      |
      | Spanish  | Tareas Hogar            | bullets      |
      | English  | Menú                    | tags         |
      | Spanish  | Mate, Tinta y Disparate | bullets      |
      | English  | Germinator              | bullets      |
      | Spanish  | reiBOT                  | feature list |
      | English  | Cinema CEFI             | thumbnails   |
      | Spanish  | Curso Inicial 2022      | bullets      |
      | English  | Centro de Estudiantes   | class frames |
      | Spanish  | FAU technical support   | chips        |
      | English  | vegan pizza venture     | receipt      |
      | Spanish  | vegan pizza venture     | polaroids    |
      | English  | vegan pizza venture     | thumbnails   |

  # Chips remain only on bdd-pipeline, archnas, the fan controller, Turnero, reiBOT and Restobar Friends, in order (R58, R38).
  @s46 @s80
  # Panels variety 2
  Scenario: Panels variety 2
    Given I open the portfolio in <language>
    Then the <panel> panel's chips read, in order, "<chips>"

    Examples:
      | language | panel            | chips                                                    |
      | Spanish  | bdd-pipeline     | TypeScript, BDD / Gherkin, Mutation Testing              |
      | English  | archnas          | Arch Linux, bcachefs, Docker, Tailscale                  |
      | Spanish  | fan controller   | KiCad, Arduino, C++, PWM                                 |
      | English  | Turnero del CED  | React, MySQL, Docker, Java                               |
      | Spanish  | reiBOT           | Node.js, Express, MongoDB, Puppeteer                     |
      | Spanish  | Restobar Friends | Servicio, Cocina, Barra, Sonido en vivo, Soporte técnico |
      | English  | Restobar Friends | Service, Kitchen, Bar, Live sound, Tech support          |

  # Every other project panel has no chips (R58).
  @s80
  # Panels variety 3
  Scenario: Panels variety 3
    Given I open the portfolio with no stored language
    Then the <panel> panel has no chips

    Examples:
      | panel                   |
      | Tareas Hogar            |
      | Menú                    |
      | Mate, Tinta y Disparate |
      | Germinator              |
      | Cinema CEFI             |
      | Curso Inicial 2022      |
      | Centro de Estudiantes   |
      | FAU technical support   |
      | vegan pizza venture     |

  # Each technology that left the panels is still in the CV, which does not change (R58, R6).
  @s80
  # Panels variety 4
  Scenario: Panels variety 4
    Given I open the printable CV
    Then cv.html still names "<technology>"

    Examples:
      | technology         |
      | Astro              |
      | Decap CMS          |
      | Cloudflare Workers |
      | PlatformIO         |
      | Supabase           |
      | Flask              |
      | FullCalendar       |

  # One capture per panel: each project panel has its protagonist, and no more than one capture (R58).
  @s1 @s7 @s81
  # Panels variety 5
  Scenario: Panels variety 5
    Given I open the portfolio with no stored language
    Then the protagonist of the <panel> panel is <protagonist>
    And the <panel> panel shows at most 1 capture

    Examples:
      | panel                   | protagonist                              |
      | Tareas Hogar            | the pending list in a phone              |
      | Menú                    | the open recipe in a phone               |
      | Mate, Tinta y Disparate | the site's desktop window                |
      | Germinator              | the live climate in a phone              |
      | Turnero del CED         | a photo of the kiosk                     |
      | reiBOT                  | the eye and the chat in a phone          |
      | Cinema CEFI             | the week's results on a projected screen |
      | Curso Inicial 2022      | the original timetable in a window       |
      | Centro de Estudiantes   | the team photo                           |
      | FAU technical support   | the photo of the public stations         |
      | Restobar Friends        | its photo                                |
      | vegan pizza venture     | the costing window                       |

  # Where the protagonist stands, from 960px and below it (R58).
  @s12
  # Panels variety 6
  Scenario: Panels variety 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <panel> panel lays out <layout>

    Examples:
      | size     | panel                   | layout                                                                                 |
      | 1440x900 | Tareas Hogar            | the phone at the left, the copy and its callout at the right                           |
      | 390x844  | Tareas Hogar            | the copy, then the phone                                                               |
      | 1440x900 | Menú                    | the copy at the left, the phone at the right                                           |
      | 768x1024 | Menú                    | the copy, then the phone                                                               |
      | 1280x720 | Mate, Tinta y Disparate | the window at the left, the copy at the right                                          |
      | 390x844  | Mate, Tinta y Disparate | the window on top                                                                      |
      | 1440x900 | Germinator              | the copy and three spec rows at the left, the phone at the right                       |
      | 390x844  | Germinator              | the copy and the rows, then the phone                                                  |
      | 1440x900 | Turnero del CED         | the copy on a card at the bottom left, the photo at the right                          |
      | 390x844  | Turnero del CED         | the photo on top, the copy under it                                                    |
      | 1440x900 | reiBOT                  | the figure at the left, the copy at the right                                          |
      | 390x844  | reiBOT                  | the copy, the phone rising from the bottom edge                                        |
      | 1440x900 | Cinema CEFI             | the screen on top, under it the title and lead at the left and the button at the right |
      | 390x844  | Cinema CEFI             | the screen on top, then the title, the lead and the button                             |
      | 1366x768 | Curso Inicial 2022      | the copy at the left, the window at the right                                          |
      | 390x844  | Curso Inicial 2022      | the window on top                                                                      |
      | 1440x900 | Centro de Estudiantes   | the photo on top, under it the copy at the left and two figures at the right           |
      | 390x844  | Centro de Estudiantes   | the photo, then the copy, then the figures                                             |
      | 1440x900 | FAU technical support   | the photo and the tiles at the left, the work order at the right                       |
      | 390x844  | FAU technical support   | the photo on top                                                                       |
      | 1440x900 | Restobar Friends        | the copy at the left, the photo at the right                                           |
      | 390x844  | Restobar Friends        | the photo on top                                                                       |
      | 1024x768 | vegan pizza venture     | the window at the left, the copy at the right                                          |
      | 768x1024 | vegan pizza venture     | the window on top                                                                      |

  # Of two neighbouring project panels, no two put the same kind of figure on the same side of the copy (R58).
  @s81
  # Panels variety 7
  Scenario: Panels variety 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then no two neighbouring project panels put the same kind of figure on the same side of the copy

    Examples:
      | size      |
      | 1024x768  |
      | 1440x900  |
      | 1920x1080 |

  # The capture leads the eye: at every R14 size it takes at least this share of the height of its panel (R58).
  @s82
  # Panels variety 8
  Scenario: Panels variety 8
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the protagonist of the <panel> panel takes at least <share> % of the panel's height

    Examples:
      | size      | panel               | share |
      | 1024x768  | Tareas Hogar        | 75    |
      | 1440x900  | Menú                | 75    |
      | 1920x1080 | Germinator          | 50    |
      | 1366x768  | vegan pizza venture | 40    |
      | 1280x720  | Cinema CEFI         | 45    |
      | 1440x900  | Curso Inicial 2022  | 60    |
      | 768x1024  | Tareas Hogar        | 40    |
      | 768x1024  | Menú                | 40    |
      | 768x1024  | Germinator          | 35    |
      | 768x1024  | vegan pizza venture | 40    |
      | 768x1024  | Cinema CEFI         | 35    |
      | 768x1024  | Curso Inicial 2022  | 35    |
      | 360x640   | Tareas Hogar        | 25    |
      | 390x844   | Menú                | 25    |
      | 360x640   | Germinator          | 25    |
      | 390x844   | vegan pizza venture | 25    |
      | 360x640   | Cinema CEFI         | 25    |
      | 390x844   | Curso Inicial 2022  | 25    |

  # From 960px the Pyzza! window takes at least 55 % of its panel's width; the Turnero photo is held to keeping its six queues in sight, not to a share of its panel (R58, R27, R51).
  @s13
  # Panels variety 9
  Scenario: Panels variety 9
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Pyzza! browser window takes at least 55 % of its panel's width

    Examples:
      | size      |
      | 1024x768  |
      | 1440x900  |
      | 1920x1080 |

  # On desktops the phones of Tareas Hogar and Menú are tilted toward the copy, about 12deg, Menú's the other way, the Pyzza! window is turned about 8deg, and each has a soft glow of its panel's colour behind it (R58).
  @s82
  # Panels variety 10
  Scenario: Panels variety 10
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the protagonist of the <panel> panel is turned about <angle>deg toward <direction>
    And the protagonist of the <panel> panel has a soft glow of the panel's colour behind it

    Examples:
      | size     | panel               | angle | direction |
      | 1440x900 | Tareas Hogar        | 12    | the right |
      | 1440x900 | Menú                | 12    | the left  |
      | 1440x900 | vegan pizza venture | 8     | the right |
      | 1024x768 | Menú                | 12    | the left  |

  # On the phones of Tareas Hogar and Menú the capture is whole; the viewer opens every capture whole (R58, R17).
  @s82
  # Panels variety 11
  Scenario: Panels variety 11
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then every <panel> capture is shown whole

    Examples:
      | size      | panel        |
      | 360x640   | Tareas Hogar |
      | 1440x900  | Tareas Hogar |
      | 390x844   | Menú         |
      | 1920x1080 | Menú         |

  # Page buttons: each panel has one link to its project page, with its own short label, at most 20 characters with its arrow, leads inside the site and opens in the same tab (R58, R5).
  @s21 @s27 @s51 @s53 @s56 @s59 @s66 @s69 @s77 @s83
  # Panels variety 12
  Scenario: Panels variety 12
    Given I open the portfolio in <language>
    Then the <panel> panel's detail link reads "<label>" and leads to <page> in the same tab
    And the <panel> panel's detail link has at most 20 characters

    Examples:
      | language | panel                   | label                | page                |
      | Spanish  | bdd-pipeline            | Ver los gates →      | bdd-pipeline/       |
      | English  | bdd-pipeline            | See the gates →      | bdd-pipeline/       |
      | Spanish  | Tareas Hogar            | Ver más detalles →   | tareas-hogar/       |
      | English  | Tareas Hogar            | See more details →   | tareas-hogar/       |
      | Spanish  | Menú                    | Explorar la app →    | menu/               |
      | English  | Menú                    | Explore the app →    | menu/               |
      | Spanish  | Mate, Tinta y Disparate | Ver el tendal →      | disparate/          |
      | English  | Mate, Tinta y Disparate | To the clothesline → | disparate/          |
      | Spanish  | Germinator              | Ver arquitectura →   | germinator/         |
      | English  | Germinator              | See architecture →   | germinator/         |
      | Spanish  | Turnero                 | Ver las pantallas →  | turnero/            |
      | English  | Turnero                 | See the screens →    | turnero/            |
      | Spanish  | reiBOT                  | Ver comandos →       | reibot/             |
      | English  | reiBOT                  | See commands →       | reibot/             |
      | Spanish  | Cinema CEFI             | Seguir leyendo →     | cinema/             |
      | English  | Cinema CEFI             | Keep reading →       | cinema/             |
      | Spanish  | Curso Inicial           | Ver cómo funcionó →  | curso-inicial/      |
      | English  | Curso Inicial           | See how it worked →  | curso-inicial/      |
      | Spanish  | Centro de Estudiantes   | Ver la historia →    | centro-estudiantes/ |
      | English  | Centro de Estudiantes   | Read the story →     | centro-estudiantes/ |
      | Spanish  | Pyzza!                  | Continuar leyendo →  | pyzza/              |
      | English  | Pyzza!                  | Continue reading →   | pyzza/              |

  # No two page buttons read the same, and none reads "Ver el proyecto en detalle →" / "See the project in detail →" any more (R58).
  @s83
  # Panels variety 13
  Scenario: Panels variety 13
    Given I open the portfolio in <language>
    Then the labels of the 11 page buttons all differ
    And no page button reads "<old>"

    Examples:
      | language | old                          |
      | Spanish  | Ver el proyecto en detalle → |
      | English  | See the project in detail →  |

  # Where the rest went: the captures that left the panels are data of the project pages, shown there as still images that are not enlarged, and not on the portfolio (R58, R17, R48).
  @s24 @s31 @s42
  # Panels variety 14
  Scenario: Panels variety 14
    Given I open the <page> project page in <language>
    Then the <page> project page shows the capture "<capture>" as a still image that is not enlarged
    And the portfolio does not show the capture "<capture>"

    Examples:
      | page                  | language | capture                                                                 |
      | Tareas Hogar          | Spanish  | Panel de tarea con primer paso, otros pasos y versión mínima            |
      | Tareas Hogar          | English  | History grouped by day with one minimum marked                          |
      | Menú                  | Spanish  | Lista de recetas del grupo con buscador y botón para agregar            |
      | Menú                  | English  | The group’s recipe list with search and an add button                   |
      | Germinator            | Spanish  | Macetas activas con etapa y trasplante                                  |
      | Germinator            | English  | Gemini advisor: questions about plants and climate                      |
      | Germinator            | Spanish  | Historial de plantas: descartadas y cosechadas                          |
      | Turnero               | Spanish  | Monitor de la sala con el turno llamado, el puesto y los turnos previos |
      | Turnero               | English  | Settings for the queues the kiosk offers                                |
      | Cinema CEFI           | Spanish  | Películas en votación, con sus pósters                                  |
      | Cinema CEFI           | English  | One film: trailer, synopsis and the button to vote for it               |
      | Cinema CEFI           | Spanish  | Votos y participantes de la semana, del mes y en total                  |
      | Pyzza!                | Spanish  | Recetas con foto, ingredientes y precio de venta                        |
      | Pyzza!                | English  | Preparations with their yield and cost per unit                         |
      | Pyzza!                | Spanish  | Ingredientes con cantidad, rendimiento y precio                         |
      | Centro de Estudiantes | Spanish  | Ramas de git dibujadas en clase                                         |
      | Centro de Estudiantes | English  | Memory a terminal needs, in bits and bytes                              |

  # The Margarita receipt is on the Pyzza! page; the polaroids, Mate's phone version and the show night prints left the site (R58, R27, R35, R38).
  @s5 @s22 @s84
  # Panels variety 15
  Scenario: Panels variety 15
    Given I open the <page> in <language>
    Then the <page> <shows> the <piece>

    Examples:
      | page                | language | shows         | piece                                 |
      | Pyzza! project page | Spanish  | shows         | Margarita receipt                     |
      | portfolio           | English  | does not show | Margarita receipt                     |
      | portfolio           | Spanish  | does not show | Pyzza! polaroids                      |
      | Pyzza! project page | English  | does not show | Pyzza! polaroids                      |
      | portfolio           | Spanish  | does not show | Mate, Tinta y Disparate phone version |
      | portfolio           | English  | does not show | Restobar Friends show night prints    |
