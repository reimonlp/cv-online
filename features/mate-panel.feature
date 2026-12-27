# mutation-stamp: sha256=ad106bc649a9a63a39ff3444df3bcfdf4e24d5eda473be8de0d99e0dff724628
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-27T06:25:17.080435659Z","feature_name":"Mate panel","feature_path":"features/mate-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:43bdcd456d9b19c0796c81db543ad98e5ea794f6429aade4d8a9984486fa5787","scenarios":[{"index":0,"name":"Mate panel 1","scenario_hash":"6f6e1cd67561513eeb51efc8264871abf7617b8ec0ddf0ff23dcc6762a1fb1a7","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":1,"name":"Mate panel 2","scenario_hash":"a9e142513ec8c3c4d2e009d7da01b321553f00cf2ce2cb4e5752d64c9c396d79","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":2,"name":"Mate panel 3","scenario_hash":"5286cbd9bd371f5253146fb0013c9561e151394cc505f343712a5f87e74f7345","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":3,"name":"Mate panel 4","scenario_hash":"8f2c70de947eb4d05aa65924512526ab9521a7d2a50880efb3d52e93dc44ee10","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":5,"name":"Mate panel 6","scenario_hash":"8d8337a532edd0086b677d1e0b8202e472493605932ab43adf9b7636a5a638fd","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":6,"name":"Mate panel 7","scenario_hash":"6470e889977ef6468004bfb5d8905946e7d5015acc653912217f95b1fb7aa8d6","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":7,"name":"Mate panel 8","scenario_hash":"a4f4a113ccb0a2253cdb60778272d0d476e11fab610a55ab16411bd92c1fe3db","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":8,"name":"Mate panel 9","scenario_hash":"260d885ec3ba7ee5838762c95361a915d02e9b791db634e618c006f75c31b34f","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":10,"name":"Mate panel 11","scenario_hash":"f7bdbb50f3418e7ad43cfc6ee91db315fef1434945de38bd0a4673d1798aabce","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"},{"index":11,"name":"Mate panel 12","scenario_hash":"1055a90feccf8e391b2e9fd4bbf793062970d7717a1387bfa259204703e84ddd","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-27T06:14:26.380775398Z"}]}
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

  # The panel has two links, the button to its project page first and then the live link, outlined and not filled, which opens disparate.com.ar in a new tab without the opener; the repository is not linked (R35, R5, R58).
  @s42
  # Mate panel 4
  Scenario: Mate panel 4
    Given I open the portfolio in <language>
    Then the links of the Mate, Tinta y Disparate panel are, in order and only, "<page>" and "<live>"
    And the Mate, Tinta y Disparate panel links to https://disparate.com.ar/ in a new tab without access to the opener
    And the Mate, Tinta y Disparate live link is outlined and not filled

    Examples:
      | language | page                 | live                       |
      | Spanish  | Ver el tendal →      | Visitar disparate.com.ar ↗ |
      | English  | To the clothesline → | Visit disparate.com.ar ↗   |

  # One capture of the live site, the desktop window alone, decorative and not enlarged; its phone version left the site (R35, R17, R58).
  @s43
  # Mate panel 5
  Scenario: Mate panel 5
    Given I open the portfolio with no stored language
    Then the Mate, Tinta y Disparate panel shows one capture of the site, its desktop window, with an empty text alternative
    And no capture of the Mate, Tinta y Disparate panel is a button that enlarges it

  # Phones drop only the flow; the page button and the live link stay; tablets and the landscape phone drop nothing (R24, R35).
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

  # The title wears the lettering of the site's own logo, in two lines; besides the Pyzza! wordmark, no other title leaves Space Grotesk (R35, R13, R8).
  # Mate panel 11
  Scenario: Mate panel 11
    Given I open the portfolio with no stored language
    Then "<words>" in the Mate, Tinta y Disparate title is set in <style> <weight> Playfair Display served from assets/fonts
    And "y Disparate" stands on a line of its own in the Mate, Tinta y Disparate title, in #c9922a

    Examples:
      | words       | style   | weight |
      | Mate, Tinta | upright | 900    |
      | y Disparate | italic  | 700    |

  # The button to the project page is filled with the panel's mustard, with dark text, and shows at every size; that the live link stands beside it, and under it on phones, is looked at in QA (R35, R20, R10, R11, R14, R58).
  @s34 @s42
  # Mate panel 12
  Scenario: Mate panel 12
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Mate, Tinta y Disparate panel's detail link reads "<text>" and leads to disparate/ in the same tab
    And the Mate, Tinta y Disparate panel's detail link is a button filled with the mustard #c9922a, with dark text that reaches 4.5 to 1
    And the Mate, Tinta y Disparate detail link is shown
    And the Mate, Tinta y Disparate detail link has a touch target of at least 44 by 44 pixels

    Examples:
      | size     | language | text                 |
      | 360x640  | Spanish  | Ver el tendal →      |
      | 390x844  | English  | To the clothesline → |
      | 1440x900 | Spanish  | Ver el tendal →      |

  # Following it opens the project page in the language of the portfolio (R64, R35).
  @s34
  # Mate panel 13
  Scenario: Mate panel 13
    Given I have switched the portfolio to English
    When I activate the Mate, Tinta y Disparate panel's detail link
    Then the Mate, Tinta y Disparate project page is open in the same tab
    And the Mate, Tinta y Disparate project page is in English
