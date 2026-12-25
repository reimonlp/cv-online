# mutation-stamp: sha256=36bb066c7e7691ab139c802975680bc26187bcef781dc5201ce2a7ee4e6c83ab
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T22:47:43.999881560Z","feature_name":"Panel format","feature_path":"features/panel-format.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6eae12e2019c26615dd50853537e9cb8582eb05f485676efbacdd0f69b980f79","scenarios":[{"index":0,"name":"Panel format 1","scenario_hash":"eff5d51b4c3c2fa6dd23aad8b41a56cac97a1c6318c57ea93554bf4266083cef","mutation_count":78,"result":{"Total":78,"Killed":78,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":1,"name":"Panel format 2","scenario_hash":"33dbece2e28f1ade11ea15e799298fd5f96098523dde6becff6f74083a21549c","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":2,"name":"Panel format 3","scenario_hash":"834045320879fd3e4f3bfe9811ddcb3abe4a35c90cb0e289d77cd82ee9148772","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":3,"name":"Panel format 4","scenario_hash":"7d10a5f4b0d438b0624a93b6b9db30577828f281c5e4163886c046bd08b79e8a","mutation_count":28,"result":{"Total":28,"Killed":28,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":4,"name":"Panel format 5","scenario_hash":"57453e675817c8bf3a03dda7ce74dfc8c06764aa7673ceff776488a592c1d732","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":5,"name":"Panel format 6","scenario_hash":"a170d7a7d564f7f009df59b65b60a091a9f3a60806f9cbdc6edd780bd428b07b","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":6,"name":"Panel format 7","scenario_hash":"fa39eac61bbb9fd846827e11f97af7d2ac6eb6d22915f1518976bd36708dd763","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":7,"name":"Panel format 8","scenario_hash":"0b7afe786fe77bf60fcd992e783499101c71725f13ea4aab42d1a7c44482890a","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":9,"name":"Panel format 10","scenario_hash":"34281c7ef147c3bfbdf43a067d2f506978c65330a5e0fba10b6626b1561ed35c","mutation_count":34,"result":{"Total":34,"Killed":34,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":10,"name":"Panel format 11","scenario_hash":"371dc07c3c7de4e835f100213ad0a8e16ce7473a16da428a472c28e90c839c1b","mutation_count":48,"result":{"Total":48,"Killed":48,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":11,"name":"Panel format 12","scenario_hash":"08f6ab5a5f9518ea3195a70e165d78dd0bcb0f290f889135ff4797af644aed1b","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":12,"name":"Panel format 14","scenario_hash":"592ab7dd7766e2a36d3f26d0f302923942bef056616dc8295a7474c3b88a11d0","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"},{"index":13,"name":"Panel format 15","scenario_hash":"3993cc2f1ca7ba426b99ed33953a86c1398b4ea06d885282d0de4c2d03632a8a","mutation_count":39,"result":{"Total":39,"Killed":39,"Survived":0,"Errors":0},"tested_at":"2026-12-25T22:47:43.999881560Z"}]}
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

  # Every project lead is the exact text of R34: one or two sentences that say what the project is and its scale or outcome, shorter than the lead it replaces; the facts it leaves out are on the project pages and in the CV (R31, R34, R44).
  @s31 @s36 @s37 @s38
  # Panel format 11
  Scenario: Panel format 11
    Given I open the portfolio in <language>
    Then the <panel> panel's lead reads "<lead>"

    Examples:
      | language | panel              | lead                                                                                                                                                                      |
      | Spanish  | bdd-pipeline       | Una CLI en TypeScript donde los agentes de IA no dicen «listo»: un gate determinista juzga cada paso y nada avanza hasta que tests y mutation testing lo prueban.         |
      | English  | bdd-pipeline       | A TypeScript CLI where AI agents do not get to say "done": a deterministic gate judges every step, and nothing moves on until tests and mutation testing prove it.        |
      | Spanish  | Tareas Hogar       | PWA offline-first de código abierto (AGPL-3.0) para hogares neurodivergentes, diseñada desde la evidencia sobre TDAH, autismo y altas capacidades.                        |
      | English  | Tareas Hogar       | Open-source (AGPL-3.0) offline-first PWA for neurodivergent households, designed from research on ADHD, autism and giftedness.                                            |
      | Spanish  | Germinator         | Sistema IoT edge diseñado de punta a punta: regula calor y luz de un germinador sin depender del wifi y suma un asesor con Gemini que mira cada planta.                   |
      | English  | Germinator         | End-to-end edge IoT system: regulates a germinator’s heat and light without depending on Wi-Fi, with a Gemini advisor that checks each plant.                             |
      | Spanish  | Turnero del CED    | Sistema de turnos en producción para la fotocopiadora de Derecho (UNLP), con más de cinco puestos y un bridge Docker/Java para la impresora térmica de tickets.           |
      | English  | Turnero del CED    | Production queue system for the UNLP Law School copy centre, serving over five desks with a Docker/Java bridge for the legacy thermal ticket printer.                     |
      | Spanish  | reiBOT             | Bot de WhatsApp del Centro de Estudiantes de Informática (CEFI): buscaba grupos por materia, invitaba con códigos, respondía FAQ y moderaba sin mirar el teléfono.        |
      | English  | reiBOT             | WhatsApp bot for the Computer Science Student Union (CEFI): found groups by subject, sent invite codes, answered FAQs and moderated hands-free.                           |
      | Spanish  | Cinema CEFI        | Web de votación semanal para elegir la película de cada miércoles en la Sala CEFI: Google OAuth, cartelera desde Trello y podio en vivo.                                  |
      | English  | Cinema CEFI        | Weekly voting web app for Wednesday screenings in the CEFI room: Google OAuth, line-up pulled from Trello and a live podium.                                              |
      | Spanish  | Curso Inicial 2022 | Tras la pandemia, cada comisión alternaba aula y Webex semana a semana. Armé la web en Flask y FullCalendar para que cada ingresante viera su mes en un clic.             |
      | English  | Curso Inicial 2022 | After the pandemic, every group rotated between classroom and Webex each week. I built the Flask + FullCalendar app so each incoming student saw their month at a glance. |
      | Spanish  | Restobar Friends   | Restobar familiar en La Plata donde cubrí servicio, cocina, barra, sonido en vivo y soporte técnico de PCs, audio y electricidad.                                         |
      | English  | Restobar Friends   | Family restobar in La Plata where I covered service, kitchen, bar, live sound and technical support for PCs, audio and electrics.                                         |

  # Each half of #ventiladores has its own lead, the exact text of R34 (R34).
  @s36 @s37
  # Panel format 12
  Scenario: Panel format 12
    Given I open the portfolio in <language>
    Then the lead of the <half> half of the archnas and fan controller panel reads "<lead>"

    Examples:
      | language | half           | lead                                                                                                                                                            |
      | Spanish  | archnas        | NAS casero sobre hardware reutilizado con Arch Linux: pool bcachefs con caché SSD, discos que se apagan sin uso y servicios en Docker accesibles por Tailscale. |
      | English  | archnas        | Home NAS on reused hardware with Arch Linux: bcachefs pool with SSD cache, idle disks that spin down and Docker services reached over Tailscale.                |
      | Spanish  | fan controller | Placa diseñada en KiCad para Arduino Nano enchufada directo al header USB de la mother. PWM inaudible a 25 kHz; si falla el sensor o se traba uno de los ventiladores, los lleva al 100 %.                         |
      | English  | fan controller | KiCad-designed Arduino Nano board plugged straight into the motherboard’s USB header. Inaudible 25 kHz PWM; if the sensor fails or a fan jams, it drives them to 100%.                                  |

  # The hero's contact button reads "Contactame" / "Get in touch" instead of "Escribime" / "Email me" and opens the email; it does not jump to the contact panel (R34, R62).
  @s37
  # Panel format 14
  Scenario: Panel format 14
    Given I open the portfolio in <language>
    Then the hero jumps to the projects with "<projects>" and to email with "<contact>"

    Examples:
      | language | projects      | contact      |
      | Spanish  | Ver proyectos | Contactame   |
      | English  | See projects  | Get in touch |

  # Every project lead is one or two sentences, in both languages, so the capture of its panel can take the room and the panel still fits one screen (R34, R58).
  @s31 @s36 @s80
  # Panel format 15
  Scenario: Panel format 15
    Given I open the portfolio in <language>
    Then the <panel> panel's lead has <sentences> sentences
    And the <panel> panel fits one screen

    Examples:
      | language | panel                   | sentences |
      | Spanish  | bdd-pipeline            | 1         |
      | English  | Tareas Hogar            | 1         |
      | Spanish  | Menú                    | 1         |
      | English  | Mate, Tinta y Disparate | 2         |
      | Spanish  | Germinator              | 1         |
      | English  | Turnero del CED         | 1         |
      | Spanish  | reiBOT                  | 1         |
      | English  | Cinema CEFI             | 1         |
      | Spanish  | Curso Inicial 2022      | 2         |
      | English  | Centro de Estudiantes   | 1         |
      | Spanish  | FAU technical support   | 1         |
      | English  | Restobar Friends        | 1         |
      | Spanish  | vegan pizza venture     | 2         |
