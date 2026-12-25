# mutation-stamp: sha256=13041c0c8efb0cf1e36696833b64aac7331a8e11bc8d3545df3af8c382ad0e73
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-22T06:06:05.986223411Z","feature_name":"Leadership lessons","feature_path":"features/leadership-lessons.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:9b11fed27097588efaeba683d4a771babbe70abf24715ca9f2e6ea86b061d127","scenarios":[{"index":0,"name":"Leadership lessons 1","scenario_hash":"1094afb536db7595b736b420953300e3948f31edde75b94623cdee4c07ea4427","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":1,"name":"Leadership lessons 12","scenario_hash":"4a4885db66d481df7fcb90eab82bf4ab27f5f1a834712c13baca8b40b3bd4404","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":2,"name":"Leadership lessons 13","scenario_hash":"864aab12df0eba722009279c4dca4ad47e7fb88270c843652866db1bc70d2f25","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":3,"name":"Leadership lessons 14","scenario_hash":"8a968c7004ff5cf97f06ef681fb220ef1930fc427249911d5b219a0c4fae33e6","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":4,"name":"Leadership lessons 15","scenario_hash":"f6761955a2eb583a24cc2f476f8b1bfdb110dfa99531f160f5b24771378ae4c7","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":5,"name":"Leadership lessons 8","scenario_hash":"6c2a8e2161aad19a4204c65c06209d4c00e64287fcb59cde33f408c290500ab6","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":7,"name":"Leadership lessons 10","scenario_hash":"59e2b93e100dc2e96b2a9b05cf8d22acaa0a74e4b038e8f20837fa11040a2a89","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"},{"index":9,"name":"Leadership lessons 16","scenario_hash":"865ff2ca822668ecfc7fe031d58e41cbab8ee079e0359b3c5427b21fda7bbdb7","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-22T06:06:05.986223411Z"}]}
# acceptance-mutation-manifest-end

Feature: Leadership lessons

  # The Student Union panel keeps its title; its label is "UNLP · CEFI · 2023–2024" in both languages and its lead is the shorter one of R34: he presided over the CEFI in 2024, taught recorded open classes and built the team's tools (R29, R31, R34).
  @s24 @s36 @s37
  # Leadership lessons 1
  Scenario: Leadership lessons 1
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel's title reads "<title>"
    And the Centro de Estudiantes panel's label reads "UNLP · CEFI · 2023–2024"
    And the Centro de Estudiantes panel's lead reads "<lead>"

    Examples:
      | language | title                 | lead                                                                                                                                                 |
      | Spanish  | Centro de Estudiantes | Presidí en 2024 el Centro de Estudiantes de la Facultad de Informática (CEFI), di clases abiertas grabadas y desarrollé el software que usaron los estudiantes. |
      | English  | Student Union         | I presided over the UNLP Computer Science Student Union (CEFI) in 2024, taught recorded open classes and built the tools students used.              |

  # The panel is a poster: the team photo, the lead and two figures; the courses, their class frames, the playlist links and the chips live on the project page, not on the panel (R29, R56, R58).
  @s23 @s26 @s75 @s80
  # Leadership lessons 12
  Scenario: Leadership lessons 12
    Given I open the portfolio with no stored language
    Then the Centro de Estudiantes panel has no <content>

    Examples:
      | content         |
      | course headings |
      | class frames    |
      | playlist links  |
      | chips           |

  # Two figures, each a value with its line, in the page language (R29).
  @s6 @s25
  # Leadership lessons 13
  Scenario: Leadership lessons 13
    Given I open the portfolio in <language>
    Then the Centro de Estudiantes panel has 2 figures
    And figure <position> of the Centro de Estudiantes panel reads "<value>" with "<label>"

    Examples:
      | language | position | value   | label                     |
      | Spanish  | 1        | 61,92 % | de los votos en 2023      |
      | English  | 1        | 61.92%  | of the vote in 2023       |
      | Spanish  | 2        | +3.500  | vistas en clases abiertas |
      | English  | 2        | 3,500+  | views on open classes     |

  # The team photo is on top: 16:9 and at most 36 % of the screen's height on phones and tablets, 21:9 and at most 46 % from 960px; it is decorative and not enlarged (R29, R17).
  @s23 @s13
  # Leadership lessons 14
  Scenario: Leadership lessons 14
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Centro de Estudiantes photo is <ratio> and at most <share> % of the screen's height
    And the Centro de Estudiantes photo is decorative and not a button that enlarges it

    Examples:
      | size      | ratio | share |
      | 360x640   | 16:9  | 36    |
      | 390x844   | 16:9  | 36    |
      | 768x1024  | 16:9  | 36    |
      | 1440x900  | 21:9  | 46    |
      | 1920x1080 | 21:9  | 46    |

  # The panel drops nothing at any size: the photo, the lead, the two figures and the button show, and it fits one screen (R24, R29).
  @s30
  # Leadership lessons 15
  Scenario: Leadership lessons 15
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown
    And the Centro de Estudiantes panel fits one screen

    Examples:
      | size      | piece                             |
      | 360x640   | Centro de Estudiantes photo       |
      | 360x640   | Centro de Estudiantes lead        |
      | 360x640   | Centro de Estudiantes figures     |
      | 360x640   | Centro de Estudiantes detail link |
      | 390x844   | Centro de Estudiantes figures     |
      | 768x1024  | Centro de Estudiantes photo       |
      | 844x390   | Centro de Estudiantes figures     |
      | 1440x900  | Centro de Estudiantes figures     |
      | 1920x1080 | Centro de Estudiantes photo       |

  # At every size screen readers get the lead and both figures with their lines (R25, R29).
  @s6 @s30
  # Leadership lessons 8
  Scenario: Leadership lessons 8
    Given the screen is <size>
    And I open the portfolio in <language>
    Then screen readers get the lead of the Centro de Estudiantes panel and both figures with their lines

    Examples:
      | size     | language |
      | 360x640  | Spanish  |
      | 390x844  | English  |
      | 768x1024 | Spanish  |
      | 1440x900 | English  |

  # No video player is embedded and nothing is fetched from YouTube (R8, R29).
  @s23
  # Leadership lessons 9
  Scenario: Leadership lessons 9
    Given I open the portfolio with no stored language
    Then the Centro de Estudiantes panel embeds no video player

  # The presidency entry of the printable CV gains one line with the two courses, dated 2023, their technologies and the view count (R30).
  @s17
  # Leadership lessons 10
  Scenario: Leadership lessons 10
    Given I open the printable CV
    Then the presidency entry of cv.html names "<claim>"

    Examples:
      | claim                        |
      | 2023                         |
      | fullstack                    |
      | React                        |
      | Git                          |
      | HTML/CSS                     |
      | WebSocket                    |
      | socket.io                    |
      | Express                      |
      | Organización de Computadoras |
      | 3.500 vistas                 |

  # The CV line has no link, and cv.pdf is regenerated: it says the same and stays two A4 pages (R30).
  @s17
  # Leadership lessons 11
  Scenario: Leadership lessons 11
    Given I open the printable CV
    Then the presidency entry of cv.html has no link
    And cv.pdf says what the presidency entry of cv.html says
    And cv.pdf is two A4 pages

  # The panel's two figures are two lines of text with no card: no border, background or divider; each line puts its number in the violet accent #c59bff, larger than its words, and "61,92 %" / "61.92%" never splits across two lines (R29).
  @s1
  # Leadership lessons 16
  Scenario: Leadership lessons 16
    Given the screen is <size>
    And I open the portfolio in <language>
    Then no figure of the figure lines of the Centro de Estudiantes panel sits in a box: no border, background or divider
    And figure <position> of the figure lines of the Centro de Estudiantes panel puts "<number>" in the violet accent #c59bff before "<words>", larger than its words
    And "<number>" in the figure lines of the Centro de Estudiantes panel stands on one line

    Examples:
      | size     | language | position | number  | words                     |
      | 360x640  | Spanish  | 1        | 61,92 % | de los votos en 2023      |
      | 390x844  | English  | 1        | 61.92%  | of the vote in 2023       |
      | 768x1024 | Spanish  | 2        | +3.500  | vistas en clases abiertas |
      | 1440x900 | English  | 2        | 3,500+  | views on open classes     |
