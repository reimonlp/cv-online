# mutation-stamp: sha256=722e57d8f034892e5071d0e304d1f7edd868702f80a5c70e1245761841a1c612
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-17T15:07:34.298587609Z","feature_name":"Panel format","feature_path":"features/panel-format.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:01d3e8f6dd338af0c0254708242cc090218716be486b323ab571fb31257861aa","scenarios":[{"index":10,"name":"Panel format 11","scenario_hash":"7e03c08093421e84c5b7f8054b9d88cde894c1ee95aa963fb6f3445a8fbcc4c7","mutation_count":48,"result":{"Total":48,"Killed":48,"Survived":0,"Errors":0},"tested_at":"2026-12-17T15:07:34.298587609Z"},{"index":11,"name":"Panel format 12","scenario_hash":"98c536cf62dc36339f13684d7aaf2da7cebd77a9a6d5f598ba99b6762c56af38","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-17T15:07:34.298587609Z"},{"index":6,"name":"Panel format 7","scenario_hash":"fa39eac61bbb9fd846827e11f97af7d2ac6eb6d22915f1518976bd36708dd763","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:06:42.492381368Z"},{"index":12,"name":"Panel format 14","scenario_hash":"592ab7dd7766e2a36d3f26d0f302923942bef056616dc8295a7474c3b88a11d0","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:02:48.893712846Z"},{"index":0,"name":"Panel format 1","scenario_hash":"7b4a5928f440c3bd869cfc3b58a9ba824c1aa033427bf4d68f4af92b516f4c2e","mutation_count":72,"result":{"Total":72,"Killed":72,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":1,"name":"Panel format 2","scenario_hash":"33dbece2e28f1ade11ea15e799298fd5f96098523dde6becff6f74083a21549c","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":2,"name":"Panel format 3","scenario_hash":"834045320879fd3e4f3bfe9811ddcb3abe4a35c90cb0e289d77cd82ee9148772","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":3,"name":"Panel format 4","scenario_hash":"ad66e9430e2a5c0bc88096efbdc52b5ae1a776d1897b7217dcfb03ad58f9a3a7","mutation_count":26,"result":{"Total":26,"Killed":26,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":4,"name":"Panel format 5","scenario_hash":"57453e675817c8bf3a03dda7ce74dfc8c06764aa7673ceff776488a592c1d732","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":5,"name":"Panel format 6","scenario_hash":"a170d7a7d564f7f009df59b65b60a091a9f3a60806f9cbdc6edd780bd428b07b","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":7,"name":"Panel format 8","scenario_hash":"0b7afe786fe77bf60fcd992e783499101c71725f13ea4aab42d1a7c44482890a","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"},{"index":9,"name":"Panel format 10","scenario_hash":"285e4192389cf507c275c0975b6156a2a911705fb38b005f7b05c5ea4a31e974","mutation_count":32,"result":{"Total":32,"Killed":32,"Survived":0,"Errors":0},"tested_at":"2026-12-10T15:01:54.849579254Z"}]}
# acceptance-mutation-manifest-end

Feature: Panel format

  # Every project panel opens with one label, "Capítulo · Dónde · Años", the values of the R31 table in both languages (R31, R4).
  @s1 @s5 @s17 @s18 @s20 @s21 @s64
  # Panel format 1
  Scenario: Panel format 1
    Given I open the portfolio in <language>
    Then the <panel> panel's label reads "<label>"

    Examples:
      | language | panel                   | label                                      |
      | Spanish  | bdd-pipeline            | Software · Proyecto propio · 2026          |
      | English  | bdd-pipeline            | Software · My own project · 2026           |
      | Spanish  | Tareas Hogar            | Software · Proyecto propio · 2026          |
      | English  | Tareas Hogar            | Software · My own project · 2026           |
      | Spanish  | Menú                    | Software · Proyecto propio · 2026          |
      | English  | Menú                    | Software · My own project · 2026           |
      | Spanish  | Mate, Tinta y Disparate | Software · Taller literario · 2026         |
      | English  | Mate, Tinta y Disparate | Software · Writing workshop · 2026         |
      | Spanish  | Germinator              | Hardware · Proyecto propio · 2026          |
      | English  | Germinator              | Hardware · My own project · 2026           |
      | Spanish  | Turnero del CED         | UNLP · CED · 2023                          |
      | English  | Turnero del CED         | UNLP · CED · 2023                          |
      | Spanish  | reiBOT                  | UNLP · CEFI · 2023                         |
      | English  | reiBOT                  | UNLP · CEFI · 2023                         |
      | Spanish  | Cinema CEFI             | UNLP · CEFI · 2022                         |
      | English  | Cinema CEFI             | UNLP · CEFI · 2022                         |
      | Spanish  | Curso Inicial 2022      | UNLP · CEFI · 2022                         |
      | English  | Curso Inicial 2022      | UNLP · CEFI · 2022                         |
      | Spanish  | Centro de Estudiantes   | UNLP · CEFI · 2023–2024                    |
      | English  | Centro de Estudiantes   | UNLP · CEFI · 2023–2024                    |
      | Spanish  | FAU technical support   | UNLP · CEFAU · 2022–2024                   |
      | English  | FAU technical support   | UNLP · CEFAU · 2022–2024                   |
      | Spanish  | Restobar Friends        | Gastronomía · Negocio familiar · 2014–2016 |
      | English  | Restobar Friends        | Food · Family business · 2014–2016         |
      | Spanish  | vegan pizza venture     | Gastronomía · Negocio propio · 2018–2022   |
      | English  | vegan pizza venture     | Food · My own business · 2018–2022         |

  # Both halves of #ventiladores, archnas and the fan controller, carry the same label: an own project, never the project type (R31).
  @s17 @s19
  # Panel format 2
  Scenario: Panel format 2
    Given I open the portfolio in <language>
    Then both halves of the archnas and fan controller panel are labelled "<label>"

    Examples:
      | language | label                             |
      | Spanish  | Hardware · Proyecto propio · 2026 |
      | English  | Hardware · My own project · 2026  |

  # The format holds for every project panel label, archnas included: three parts, the panel's own chapter, the organization the work was for or one of the own-work values (never "Encargo" or "Cliente"), and the years (R31).
  @s17 @s18 @s25
  # Panel format 3
  Scenario: Panel format 3
    Given I open the portfolio in <language>
    Then every project panel label has three parts joined by " · "
    And the first part of every project panel label is the name of the panel's own chapter
    And the second part of every project panel label is one of "<where>"
    And the third part of every project panel label is a four-digit year, or two such years joined by an en dash with the first earlier than the second

    Examples:
      | language | where                                                                                 |
      | Spanish  | CED, CEFI, CEFAU, Taller literario, Proyecto propio, Negocio propio, Negocio familiar |
      | English  | CED, CEFI, CEFAU, Writing workshop, My own project, My own business, Family business  |

  # The label text and its colour agree: each label takes the colour of the chapter it names, Turnero del CED now in UNLP (R4, R31).
  @s5 @s18 @s23 @s68
  # Panel format 4
  Scenario: Panel format 4
    Given I open the portfolio with no stored language
    Then the <panel> panel's label has the colour of the <chapter> chapter

    Examples:
      | panel                      | chapter     |
      | bdd-pipeline               | Software    |
      | Tareas Hogar               | Software    |
      | Menú                       | Software    |
      | Mate, Tinta y Disparate    | Software    |
      | Germinator                 | Hardware    |
      | archnas and fan controller | Hardware    |
      | Turnero del CED            | UNLP        |
      | reiBOT                     | UNLP        |
      | Cinema CEFI                | UNLP        |
      | Curso Inicial 2022         | UNLP        |
      | Centro de Estudiantes      | UNLP        |
      | FAU technical support      | UNLP        |
      | Restobar Friends           | Gastronomía |
      | vegan pizza venture        | Gastronomía |

  # While a project panel is in view the progress bar takes its chapter's colour; over Turnero del CED that is UNLP (R4, R31).
  @s5 @s23
  # Panel format 5
  Scenario: Panel format 5
    Given I open the portfolio with no stored language
    When the <panel> panel comes into view
    Then the progress bar takes the colour of the <chapter> chapter

    Examples:
      | panel                      | chapter     |
      | Turnero del CED            | UNLP        |
      | archnas and fan controller | Hardware    |
      | vegan pizza venture        | Gastronomía |

  # The hero and the skills, education and contact panels carry no label (R4, R31).
  @s5 @s24 @s25
  # Panel format 6
  Scenario: Panel format 6
    Given I open the portfolio in <language>
    Then the <panel> panel has no label

    Examples:
      | language | panel     |
      | Spanish  | hero      |
      | Spanish  | skills    |
      | Spanish  | education |
      | English  | education |
      | Spanish  | contact   |
      | English  | contact   |

  # With no label on the education and contact panels, the progress bar takes the accent there (R4).
  @s5 @s9 @s10
  # Panel format 7
  Scenario: Panel format 7
    Given I open the portfolio with no stored language
    When the <panel> panel comes into view
    Then the progress bar takes the accent

    Examples:
      | panel     |
      | education |
      | contact   |

  # The education and contact panels keep a title, the education one in the senior voice of R34; only their labels go (R31, R34).
  @s24 @s37
  # Panel format 8
  Scenario: Panel format 8
    Given I open the portfolio in <language>
    Then the <panel> panel's title reads "<title>"

    Examples:
      | language | panel     | title                             |
      | Spanish  | education | La formación detrás de mi trabajo |
      | English  | education | The training behind my work       |
      | Spanish  | contact   | Hablemos                          |
      | English  | contact   | Let's talk                        |

  # The skills panel keeps "CON QUÉ TRABAJO" as its title: its only h2, which names the section (R31, R10).
  @s24
  # Panel format 9
  Scenario: Panel format 9
    Given I open the portfolio with no stored language
    Then the skills panel's title is its only second-level heading and names the section

  # Project panels have no place line and no note line (R31).
  @s22
  # Panel format 10
  Scenario: Panel format 10
    Given I open the portfolio in <language>
    Then the <panel> panel has no place line and no note line

    Examples:
      | language | panel                      |
      | Spanish  | bdd-pipeline               |
      | Spanish  | Tareas Hogar               |
      | Spanish  | Menú                       |
      | Spanish  | Mate, Tinta y Disparate    |
      | Spanish  | Germinator                 |
      | Spanish  | archnas and fan controller |
      | Spanish  | Turnero del CED            |
      | Spanish  | reiBOT                     |
      | Spanish  | Cinema CEFI                |
      | Spanish  | Curso Inicial 2022         |
      | Spanish  | Centro de Estudiantes      |
      | Spanish  | FAU technical support      |
      | Spanish  | Restobar Friends           |
      | Spanish  | vegan pizza venture        |
      | English  | Turnero del CED            |
      | English  | Centro de Estudiantes      |
      | English  | Restobar Friends           |

  # Every project lead is the exact text of R34: it states what he owned, the difficulty or scale and the outcome, keeps the facts of the former place and note lines and spells each union out once; the bdd-pipeline lead keeps only its first sentence (R31, R34, R44).
  @s22 @s36 @s40 @s41 @s42 @s45 @s46 @s47 @s48 @s51 @s65 @s32 @s72 @s7 @s11
  # Panel format 11
  Scenario: Panel format 11
    Given I open the portfolio in <language>
    Then the <panel> panel's lead reads "<lead>"

    Examples:
      | language | panel              | lead                                                                                                                                                                                                                                                                                                                                                                          |
      | Spanish  | bdd-pipeline       | Diseñé y construí una CLI en TypeScript que somete cada cambio a pasos fijos: el requisito se escribe como escenario, después el código, y nada avanza hasta que los tests, con mutation testing incluido, lo prueban.                                                                                                                                                        |
      | English  | bdd-pipeline       | I designed and built a TypeScript CLI that puts every change through fixed steps: the requirement is written as a scenario, then the code, and nothing advances until the tests, mutation testing included, prove it.                                                                                                                                                         |
      | Spanish  | Tareas Hogar       | Creé Tareas Hogar, una PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, con diseño basado en evidencia sobre TDAH, autismo y altas capacidades.                                                                                                                                                                                                  |
      | English  | Tareas Hogar       | I created Tareas Hogar, an open-source (AGPL-3.0) offline-first PWA for neurodivergent households, with an evidence-based design for ADHD, autism and giftedness.                                                                                                                                                                                                             |
      | Spanish  | Germinator         | Diseñé y construí de punta a punta un sistema IoT con arquitectura distribuida edge: mide el clima de un germinador y controla su temperatura y su luz desde el celular.                                                                                                                                                                                                      |
      | English  | Germinator         | I designed and built end to end an IoT system with a distributed edge architecture: it monitors a germinator's climate and controls its heat and light from a phone.                                                                                                                                                                                                          |
      | Spanish  | Turnero del CED    | Diseñé y puse en producción el sistema de turnos de la fotocopiadora del Centro de Estudiantes de Derecho (CED), para más de cinco puestos de atención, con React, JavaScript y MySQL. El driver de la impresora de tickets solo funcionaba en un Ubuntu antiguo: lo encapsulé en Docker y lo conecté con un bridge en Java.                                                  |
      | English  | Turnero del CED    | I designed and deployed to production the queue system of the copy centre of the Law School Student Union (CED), for more than five service desks, with React, JavaScript and MySQL. The ticket printer's driver only worked on an old Ubuntu, so I encapsulated it in Docker and connected it through a Java bridge.                                                         |
      | Spanish  | reiBOT             | Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) el bot de WhatsApp que administraba los grupos de estudiantes de la Facultad. Node.js con whatsapp-web.js y Puppeteer, API REST en Express y datos en MongoDB.                                                                                                                                  |
      | English  | reiBOT             | I built for the Computer Science School Student Union (CEFI) the WhatsApp bot that ran the School's student groups. Node.js with whatsapp-web.js and Puppeteer, a REST API in Express and data in MongoDB.                                                                                                                                                                    |
      | Spanish  | Cinema CEFI        | Desarrollé para el Centro de Estudiantes de la Facultad de Informática (CEFI) la web que elegía la película de cada miércoles en la Sala CEFI. Cada alumno ingresaba con su cuenta de Google y tenía tres votos por semana, uno por película; las candidatas, con póster y tráiler, salían de un tablero de Trello. Mostraba los porcentajes en vivo y el podio de la semana. |
      | English  | Cinema CEFI        | I built for the Computer Science School Student Union (CEFI) the site that picked the film shown every Wednesday in the CEFI room. Each student signed in with their Google account and had three votes a week, one per film; the candidates, with poster and trailer, came from a Trello board. It showed the percentages live and the week's podium.                        |
      | Spanish  | Curso Inicial 2022 | Tras la pandemia, el curso de ingreso a la Facultad de Informática combinaba clases virtuales y presenciales, con días rotativos según la comisión. Desarrollé en Flask con FullCalendar la aplicación web que publicó los horarios de sus 16 comisiones, para el Centro de Estudiantes de la Facultad de Informática (CEFI).                                                 |
      | English  | Curso Inicial 2022 | After the pandemic, the Computer Science School entrance course mixed online and in-person classes, with days rotating by group. I built in Flask with FullCalendar the web app that published the timetables of its 16 groups, for the Computer Science School Student Union (CEFI).                                                                                         |
      | Spanish  | Restobar Friends   | Restobar familiar en La Plata donde cubrí todas las áreas: atención al público, cocina y barra, la música del local y el soporte técnico de computadoras, equipos de audio y electricidad.                                                                                                                                                                                    |
      | English  | Restobar Friends   | A family restobar in La Plata where I covered every area: customer service, kitchen and bar, the venue's music and technical support for computers, audio equipment and electrics.                                                                                                                                                                                            |

  # Each half of #ventiladores has its own lead, the exact text of R34 (R34).
  @s36 @s43 @s44
  # Panel format 12
  Scenario: Panel format 12
    Given I open the portfolio in <language>
    Then the lead of the <half> half of the archnas and fan controller panel reads "<lead>"

    Examples:
      | language | half           | lead                                                                                                                                                                                                                                                                                                       |
      | Spanish  | archnas        | Diseñé y armé mi propio NAS sobre hardware reutilizado, con Arch Linux: un pool bcachefs con un SSD de caché y tres discos que se apagan solos sin uso. En Docker corren Jellyfin, qBittorrent, JDownloader y Nginx Proxy Manager con HTTPS; accedo por Tailscale y comparto carpetas por NFS.             |
      | English  | archnas        | I designed and built my own NAS on reused hardware, with Arch Linux: a bcachefs pool with an SSD cache and three disks that spin down by themselves when idle. Docker runs Jellyfin, qBittorrent, JDownloader and Nginx Proxy Manager with HTTPS; I reach it through Tailscale and share folders over NFS. |
      | Spanish  | fan controller | Diseñé en KiCad y armé una placa para Arduino Nano que se enchufa directo al header USB de la mother. Regula los ventiladores de archnas por temperatura con PWM inaudible a 25 kHz y los lleva al 100% si falla el sensor o se traba uno.                                                                 |
      | English  | fan controller | I designed in KiCad and built an Arduino Nano board that plugs straight into the motherboard's USB header. It drives archnas's fans by temperature with inaudible 25 kHz PWM, and runs them at 100% if the sensor fails or one stalls.                                                                     |

  # The hero's contact jump reads "Contactame" / "Get in touch" instead of "Escribime" / "Email me"; where it leads does not change (R34).
  @s37
  # Panel format 14
  Scenario: Panel format 14
    Given I open the portfolio in <language>
    Then the hero jumps to the projects with "<projects>" and to email with "<contact>"

    Examples:
      | language | projects      | contact      |
      | Spanish  | Ver proyectos | Contactame   |
      | English  | See projects  | Get in touch |
