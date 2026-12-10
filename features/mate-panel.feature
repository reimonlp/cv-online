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
      | Spanish  | 4        | Calidad verificable: 93 escenarios BDD lo respaldan, desarrollado con bdd-pipeline.                                   |
      | English  | 1        | Full autonomy: she edits everything from /admin with Decap CMS, and every change lands as a commit in the repository. |
      | English  | 2        | Automatic publishing: every commit triggers GitHub Actions and the site updates itself, on its own domain with HTTPS. |
      | English  | 3        | Secure access: GitHub sign-in through my own OAuth proxy on Cloudflare Workers.                                       |
      | English  | 4        | Verifiable quality: 93 BDD scenarios back it, built with bdd-pipeline.                                                |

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
