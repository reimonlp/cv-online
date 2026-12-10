# mutation-stamp: sha256=4403860c89fcd1b49f5daf510104e0da137cdc1171a1879d882f7d0e1e407fdf
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T14:46:12.066761463Z","feature_name":"Mate panel","feature_path":"features/mate-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:65ea4f384cabcaa7aab25cdbb8ede18bac953f930efc0290a3badafa1a701909","scenarios":[{"index":0,"name":"Mate panel 1","scenario_hash":"d3ee7446af6a9b15ade4715c05cdb1b46d18f5ee9e5bed4efee26a03a64c3ac1","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":1,"name":"Mate panel 2","scenario_hash":"b32ae530160e4dcc7d0586ecfd48075ff256621fca1dcb7f57a527c17e745726","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":2,"name":"Mate panel 3","scenario_hash":"70e39143d3d6b1a77bf933b03f9ac486e73986194818bfe7f4747e41cc9f43e9","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":3,"name":"Mate panel 4","scenario_hash":"841de3061e3eea4fb5a617c1374d5284265df01f9eda7442066592a1c1f9837a","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":5,"name":"Mate panel 6","scenario_hash":"c10f2ff6c61ff3aba459537868dbfb7976aa24c1c12f474ee3ccaac7ba2f88a5","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":6,"name":"Mate panel 7","scenario_hash":"ca4cda4a9ca22c1bd4136f4426d175e2c8b62845be0f5471ac98f4e1056020ce","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":7,"name":"Mate panel 8","scenario_hash":"a4f4a113ccb0a2253cdb60778272d0d476e11fab610a55ab16411bd92c1fe3db","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":8,"name":"Mate panel 9","scenario_hash":"f9c56622fc8cdf9c63f03dcdb7a8ee7c610e73a975c496ab5bcca42b99f4cfc9","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"}]}
# acceptance-mutation-manifest-end

Feature: Mate panel

  # The panel is titled with the workshop's name, not translated, and its lead is the exact text of R34 (R35, R34).
  @s53 @s66 @s68 @s69 @s70
  # Mate panel 1
  Scenario: Mate panel 1
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel's title reads "Mate, Tinta y Disparate"
    And the Mate, Tinta y Disparate panel's lead reads "<lead>"

    Examples:
      | language | lead                                                                                                                                                                                                                                          |
      | Spanish  | Diseñé, construí y puse en producción el sitio del taller de lectura y escritura Mate, Tinta y Disparate, de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar una línea de código.     |
      | English  | I designed, built and shipped the site of Mate, Tinta y Disparate, a reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own admin panel, without touching a line of code. |

  # Four bullets, each "Head: detail" (R35).
  @s71
  # Mate panel 2
  Scenario: Mate panel 2
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel has 4 bullets
    And bullet <position> of the Mate, Tinta y Disparate panel reads "<bullet>"

    Examples:
      | language | position | bullet                                                                                                                |
      | Spanish  | 1        | Autonomía total: edita todo desde /admin con Decap CMS, y cada cambio queda como commit en el repositorio.            |
      | Spanish  | 2        | Publicación automática: cada commit dispara GitHub Actions y el sitio se actualiza solo, con dominio propio y HTTPS.  |
      | Spanish  | 3        | Acceso seguro: inicio de sesión con GitHub a través de un proxy OAuth propio en Cloudflare Workers.                   |
      | Spanish  | 4        | Calidad verificable: 93 escenarios BDD lo respaldan.                                                                  |
      | English  | 1        | Full autonomy: she edits everything from /admin with Decap CMS, and every change lands as a commit in the repository. |
      | English  | 2        | Automatic publishing: every commit triggers GitHub Actions and the site updates itself, on its own domain with HTTPS. |
      | English  | 3        | Secure access: GitHub sign-in through my own OAuth proxy on Cloudflare Workers.                                       |
      | English  | 4        | Verifiable quality: 93 BDD scenarios back it.                                                                         |

  # The publish flow, four steps in a row, and the chips (R35).
  @s72 @s73
  # Mate panel 3
  Scenario: Mate panel 3
    Given I open the portfolio in <language>
    Then the <piece> read, in order, "<items>"

    Examples:
      | language | piece                                | items                                                            |
      | Spanish  | Mate, Tinta y Disparate publish flow | Edita en /admin, Commit, GitHub Actions, Publicado               |
      | English  | Mate, Tinta y Disparate publish flow | Edit in /admin, Commit, GitHub Actions, Live                     |
      | Spanish  | Mate, Tinta y Disparate chips        | Astro, Decap CMS, Cloudflare Workers, GitHub Actions, TypeScript |

  # The live link is the panel's only link: it opens disparate.com.ar in a new tab without the opener; the repository is not linked (R35, R5).
  @s59 @s74
  # Mate panel 4
  Scenario: Mate panel 4
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel's only link reads "<text>"
    And the Mate, Tinta y Disparate panel links to https://disparate.com.ar/ in a new tab without access to the opener

    Examples:
      | language | text                               |
      | Spanish  | En producción · disparate.com.ar ↗ |
      | English  | Live · disparate.com.ar ↗          |

  # Two captures of the live site, desktop and phone, are decorative and not enlarged (R35, R17).
  @s75
  # Mate panel 5
  Scenario: Mate panel 5
    Given I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate panel shows 2 captures of the site, each with an empty text alternative
    And no capture of the Mate, Tinta y Disparate panel is a button that enlarges it

  # Phones keep the four bullet heads; tablets and the landscape phone drop nothing (R24, R35).
  @s12 @s62 @s76
  # Mate panel 6
  Scenario: Mate panel 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                                         |
      | 360x640  | heads of the Mate, Tinta y Disparate bullets                  |
      | 390x844  | heads of the Mate, Tinta y Disparate bullets                  |
      | 360x640  | Mate, Tinta y Disparate live link                             |
      | 768x1024 | Mate, Tinta y Disparate publish flow                          |
      | 768x1024 | Mate, Tinta y Disparate chips                                 |
      | 768x1024 | detail after the colon of the Mate, Tinta y Disparate bullets |
      | 844x390  | Mate, Tinta y Disparate publish flow                          |
      | 844x390  | Mate, Tinta y Disparate chips                                 |

  # On the taller phone too, screen readers keep the flow, the chips and the bullet details (R25, R35).
  @s63 @s76
  # Mate panel 7
  Scenario: Mate panel 7
    Given the screen is 390x844
    And I open the portfolio with no stored language
    Then the <piece> is still read by screen readers

    Examples:
      | piece                                                         |
      | Mate, Tinta y Disparate publish flow                          |
      | Mate, Tinta y Disparate chips                                 |
      | detail after the colon of the Mate, Tinta y Disparate bullets |

  # The CV gains a Mate, Tinta y Disparate entry with the real stack (R36).
  @s77
  # Mate panel 8
  Scenario: Mate panel 8
    Given I open the printable CV
    Then the Mate, Tinta y Disparate entry of cv.html names "<claim>"

    Examples:
      | claim              |
      | 2026               |
      | Astro              |
      | GitHub Pages       |
      | Decap CMS          |
      | Cloudflare Workers |
      | OAuth              |
      | 93                 |
      | disparate.com.ar   |

  # The CV's bdd-pipeline entry says which projects it drives today, instead of "integrada en Tareas Hogar" (R36).
  @s65 @s77
  # Mate panel 9
  Scenario: Mate panel 9
    Given I open the printable CV
    Then the bdd-pipeline entry of cv.html names "<project>"
    And the bdd-pipeline entry of cv.html does not name "integrada en Tareas Hogar"

    Examples:
      | project                 |
      | Tareas Hogar            |
      | Germinator              |
      | Mate, Tinta y Disparate |

  # cv.pdf is regenerated: it says what the Mate, Tinta y Disparate entry says and stays two A4 pages (R36).
  @s77
  # Mate panel 10
  Scenario: Mate panel 10
    Given I open the printable CV
    Then cv.pdf says what the Mate, Tinta y Disparate entry of cv.html says
    And cv.pdf is two A4 pages
