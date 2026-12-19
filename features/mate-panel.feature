# mutation-stamp: sha256=d8d389a19454bcc243f80e7dca55ca6259405deec2b89749aa932b4a6386032a
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T21:58:12.395465826Z","feature_name":"Mate panel","feature_path":"features/mate-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:65ea4f384cabcaa7aab25cdbb8ede18bac953f930efc0290a3badafa1a701909","scenarios":[{"index":8,"name":"Mate panel 9","scenario_hash":"260d885ec3ba7ee5838762c95361a915d02e9b791db634e618c006f75c31b34f","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T21:52:23.337119375Z"},{"index":1,"name":"Mate panel 2","scenario_hash":"e50d490e502f5a6203be796c2a62f199df6e1dea5096743c082282da6d6af31d","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:01:19.440170183Z"},{"index":2,"name":"Mate panel 3","scenario_hash":"bd4a0711b40c92d63aba381928a757bd80069867d0e321ea80f0d4681ba52bca","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:01:19.440170183Z"},{"index":0,"name":"Mate panel 1","scenario_hash":"d3ee7446af6a9b15ade4715c05cdb1b46d18f5ee9e5bed4efee26a03a64c3ac1","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":3,"name":"Mate panel 4","scenario_hash":"841de3061e3eea4fb5a617c1374d5284265df01f9eda7442066592a1c1f9837a","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":5,"name":"Mate panel 6","scenario_hash":"c10f2ff6c61ff3aba459537868dbfb7976aa24c1c12f474ee3ccaac7ba2f88a5","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":6,"name":"Mate panel 7","scenario_hash":"ca4cda4a9ca22c1bd4136f4426d175e2c8b62845be0f5471ac98f4e1056020ce","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"},{"index":7,"name":"Mate panel 8","scenario_hash":"a4f4a113ccb0a2253cdb60778272d0d476e11fab610a55ab16411bd92c1fe3db","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-10T14:46:12.066761463Z"}]}
# acceptance-mutation-manifest-end

Feature: Mate panel

  # The panel is titled with the workshop's name, not translated, and its lead is the shorter one of R34 (R35, R34).
  @s36 @s37 @s40
  # Mate panel 1
  Scenario: Mate panel 1
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel's title reads "Mate, Tinta y Disparate"
    And the Mate, Tinta y Disparate panel's lead reads "<lead>"

    Examples:
      | language | lead                                                                                                                                                                      |
      | Spanish  | Sitio en producción del taller de lectura y escritura de La Plata y Berisso. Su coordinadora publica fotos, preguntas y reseñas desde su propio panel, sin tocar código.  |
      | English  | Live site of the reading and writing workshop in La Plata and Berisso. Its coordinator publishes photos, questions and reviews from her own panel, without touching code. |

  # The panel has no bullets and no chips: Astro, Decap CMS, Cloudflare Workers, GitHub Actions and TypeScript left it and stay in the CV (R35, R36, R58).
  @s41 @s80
  # Mate panel 2
  Scenario: Mate panel 2
    Given I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate panel has no <content>

    Examples:
      | content |
      | bullets |
      | chips   |

  # The publish flow, four steps in a row under the window, with no endpoint named (R35, R47).
  @s41
  # Mate panel 3
  Scenario: Mate panel 3
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate publish flow read, in order, "<items>"

    Examples:
      | language | items                                             |
      | Spanish  | Edita en Decap, Commit, GitHub Actions, Publicado |
      | English  | Edits in Decap, Commit, GitHub Actions, Live      |

  # The live link is the panel's only link: it opens disparate.com.ar in a new tab without the opener; the repository is not linked (R35, R5).
  @s42
  # Mate panel 4
  Scenario: Mate panel 4
    Given I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel's only link reads "<text>"
    And the Mate, Tinta y Disparate panel links to https://disparate.com.ar/ in a new tab without access to the opener

    Examples:
      | language | text                       |
      | Spanish  | Visitar disparate.com.ar ↗ |
      | English  | Visit disparate.com.ar ↗   |

  # One capture of the live site, the desktop window alone, decorative and not enlarged; its phone version left the site (R35, R17, R58).
  @s43
  # Mate panel 5
  Scenario: Mate panel 5
    Given I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate panel shows one capture of the site, its desktop window, with an empty text alternative
    And no capture of the Mate, Tinta y Disparate panel is a button that enlarges it

  # Phones drop only the flow; the live link stays; tablets and the landscape phone drop nothing (R24, R35).
  @s41
  # Mate panel 6
  Scenario: Mate panel 6
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                                  |
      | 360x640  | Mate, Tinta y Disparate live link      |
      | 390x844  | Mate, Tinta y Disparate desktop window |
      | 768x1024 | Mate, Tinta y Disparate publish flow   |
      | 844x390  | Mate, Tinta y Disparate publish flow   |

  # On the phones too, screen readers keep the flow (R25, R35).
  @s41
  # Mate panel 7
  Scenario: Mate panel 7
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate publish flow is still read by screen readers

    Examples:
      | size    |
      | 360x640 |
      | 390x844 |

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
      | Menú                    |
      | Germinator              |
      | Mate, Tinta y Disparate |

  # cv.pdf is regenerated: it says what the Mate, Tinta y Disparate entry says and stays two A4 pages (R36).
  @s77
  # Mate panel 10
  Scenario: Mate panel 10
    Given I open the printable CV
    Then cv.pdf says what the Mate, Tinta y Disparate entry of cv.html says
    And cv.pdf is two A4 pages
