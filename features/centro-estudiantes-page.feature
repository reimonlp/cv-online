Feature: Centro de Estudiantes page

  # The build ships the page at centro-estudiantes/index.html, the address /centro-estudiantes/ (R56, R18, §7).
  @s1 @s23
  # Centro de Estudiantes page 1
  Scenario: Centro de Estudiantes page 1
    Given I build the portfolio
    Then dist/ ships centro-estudiantes/index.html

  # Every text of the page comes from its data in src/core, in the page language (R56, R48).
  @s1
  # Centro de Estudiantes page 2
  Scenario: Centro de Estudiantes page 2
    Given I open the Centro de Estudiantes project page in <language>
    Then every text of the Centro de Estudiantes project page is the <language> text of its page data in src/core

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The page is static: nothing from outside the site, self-hosted fonts and one main landmark (R56, R8, R10, R13).
  @s1 @s3
  # Centro de Estudiantes page 3
  Scenario: Centro de Estudiantes page 3
    Given I open the Centro de Estudiantes project page with no stored language
    Then the Centro de Estudiantes project page loads nothing from outside the site
    And the Centro de Estudiantes project page uses Space Grotesk, Inter and JetBrains Mono served from assets/fonts
    And the Centro de Estudiantes project page has a single main landmark
    And the Centro de Estudiantes project page scrolls with no panel snapping

  # It is dark in the palette of the Student Union panel (R56, R29, R20).
  @s2
  # Centro de Estudiantes page 4
  Scenario: Centro de Estudiantes page 4
    Given I open the Centro de Estudiantes project page with no stored language
    Then the Centro de Estudiantes project page's ground is #100d18 with a violet #7c3aed glow and a gold #f5c518 glow
    And the accent of the Centro de Estudiantes project page is the lilac #c59bff

  # It opens in the language the portfolio stored, and its toggle switches the stored choice too (R56, R2, R19).
  @s1
  # Centro de Estudiantes page 5
  Scenario: Centro de Estudiantes page 5
    Given I have switched the portfolio to English
    When I open the Centro de Estudiantes project page
    Then the Centro de Estudiantes project page is in English
    When I activate the language toggle
    Then the Centro de Estudiantes project page is in Spanish
    And focus is on the language toggle
    When I open the portfolio keeping what is stored
    Then the visible language is Spanish

  # Title and description per language, and the site's favicon (R56, R16).
  @s4
  # Centro de Estudiantes page 6
  Scenario: Centro de Estudiantes page 6
    Given I open the Centro de Estudiantes project page in <language>
    Then the Centro de Estudiantes project page is titled "<title>"
    And the Centro de Estudiantes project page has the description "<description>"
    And the Centro de Estudiantes project page has the site's favicon

    Examples:
      | language | title                              | description                                                                                                                                                                                       |
      | Spanish  | Centro de Estudiantes — reimon.dev | Centro de Estudiantes de la Facultad de Informática de la UNLP: la elección de 2023, ganada con el 61,92 % de los votos, la presidencia en 2024, las clases abiertas y el software hecho para los estudiantes. |
      | English  | Student Union — reimon.dev         | The Student Union of the UNLP School of Computer Science: the 2023 election, won with 61.92% of the vote, the 2024 presidency, the open classes and the software built for the students.                |

  # The top bar: the back link to the Student Union panel and the language toggle, always in view (R56, R18).
  @s5
  # Centro de Estudiantes page 7
  Scenario: Centro de Estudiantes page 7
    Given I open the Centro de Estudiantes project page in <language>
    Then the top bar of the Centro de Estudiantes project page stays in view at the top while the page scrolls
    And the top bar of the Centro de Estudiantes project page holds, in order, the back link and the language toggle
    And the back link of the Centro de Estudiantes project page reads "<back>" and leads to ../#leadership

    Examples:
      | language | back                    |
      | Spanish  | ← Volver al portfolio   |
      | English  | ← Back to the portfolio |

  # Following the back link opens the portfolio at the Student Union panel (R56, R18).
  @s5
  # Centro de Estudiantes page 8
  Scenario: Centro de Estudiantes page 8
    Given I open the Centro de Estudiantes project page with no stored language
    When I activate the back link of the Centro de Estudiantes project page
    Then the Centro de Estudiantes panel is in view and the address ends in #leadership

  # The header: the label with its chapter in the chapter colour, the title with its first word in the accent and no logo, and the pitch (R56, R31, R4).
  @s6
  # Centro de Estudiantes page 9
  Scenario: Centro de Estudiantes page 9
    Given I open the Centro de Estudiantes project page in <language>
    Then the label of the Centro de Estudiantes project page reads "UNLP · CEFI · 2023–2024"
    And "UNLP" in the label of the Centro de Estudiantes project page has the colour of the UNLP chapter
    And the title of the Centro de Estudiantes project page is a first-level heading reading "<title>"
    And "<accent>" in the title of the Centro de Estudiantes project page is in the lilac #c59bff
    And the header of the Centro de Estudiantes project page shows no logo
    And the pitch of the Centro de Estudiantes project page reads "<pitch>"

    Examples:
      | language | title                 | accent  | pitch                                                                                                                                                                                                                                                            |
      | Spanish  | Centro de Estudiantes | Centro  | En noviembre de 2023 nuestra lista, Franja Morada, ganó la elección del Centro de Estudiantes de la Facultad de Informática con más del doble de votos que la segunda, y en 2024 lo presidí. Además di clases abiertas y desarrollé el software que usaron los estudiantes. |
      | English  | Student Union         | Student | In November 2023 our list, Franja Morada, won the election of the Student Union of the School of Computer Science with more than twice the votes of the runner-up, and in 2024 I presided over it. I also taught open classes and built the software the students used.     |

  # The header shows the panel's team photo, described, with rounded corners and no window frame, beside the title from 960px and under it below; it is not enlarged (R56).
  @s7
  # Centro de Estudiantes page 10
  Scenario: Centro de Estudiantes page 10
    Given the screen is <size>
    And I open the Centro de Estudiantes project page in <language>
    Then the header of the Centro de Estudiantes project page shows the panel's team photo described as "<photo>"
    And the photo of the Centro de Estudiantes project page's header has rounded corners and no window frame
    And the photo of the Centro de Estudiantes project page's header is not a button
    And the photo of the Centro de Estudiantes project page's header sits <place> the title

    Examples:
      | size     | language | place  | photo                                                              |
      | 390x844  | Spanish  | under  | El equipo de Franja Morada frente a la Facultad de Informática     |
      | 768x1024 | English  | under  | The Franja Morada team in front of the School of Computer Science |
      | 960x900  | Spanish  | beside | El equipo de Franja Morada frente a la Facultad de Informática     |
      | 1440x900 | English  | beside | The Franja Morada team in front of the School of Computer Science |

  # Beside the title, the photo starts no higher than it and is at most 460px wide (R56).
  @s7
  # Centro de Estudiantes page 11
  Scenario: Centro de Estudiantes page 11
    Given the screen is <size>
    And I open the Centro de Estudiantes project page with no stored language
    Then the photo of the Centro de Estudiantes project page's header is at most 460 pixels wide
    And the photo of the Centro de Estudiantes project page's header starts no higher than the title

    Examples:
      | size      |
      | 960x900   |
      | 1024x768  |
      | 1440x900  |
      | 1920x1080 |

  # The header's two buttons: the jump to the contact and the jump to the election (R56).
  @s6 @s17
  # Centro de Estudiantes page 12
  Scenario: Centro de Estudiantes page 12
    Given I open the Centro de Estudiantes project page in <language>
    Then the header button "<talk>" jumps to #contacto of the Centro de Estudiantes project page
    And the header button "<election>" jumps to #election-title of the Centro de Estudiantes project page

    Examples:
      | language | talk       | election           |
      | Spanish  | Hablemos   | Ver la elección ↓  |
      | English  | Let's talk | See the election ↓ |

  # Four figures, each a number and a line: the election and the views of the classes (R56, R29).
  @s8
  # Centro de Estudiantes page 13
  Scenario: Centro de Estudiantes page 13
    Given I open the Centro de Estudiantes project page in <language>
    Then figure <position> of the Centro de Estudiantes project page reads "<number>" with "<line>"

    Examples:
      | language | position | number  | line                                     |
      | Spanish  | 1        | 1.670   | votos para nuestra lista en 2023         |
      | English  | 1        | 1,670   | votes for our list in 2023               |
      | Spanish  | 2        | 61,92 % | de los votos emitidos                    |
      | English  | 2        | 61.92%  | of the votes cast                        |
      | Spanish  | 3        | +888    | votos de ventaja sobre la segunda lista  |
      | English  | 3        | +888    | votes ahead of the runner-up list        |
      | Spanish  | 4        | +3.500  | vistas de las clases abiertas grabadas   |
      | English  | 4        | +3,500  | views of the recorded open classes       |

  # Three numbered sections in order, then the contact call to action with no number (R56).
  @s9
  # Centro de Estudiantes page 14
  Scenario: Centro de Estudiantes page 14
    Given I open the Centro de Estudiantes project page in <language>
    Then the number and name lines of the Centro de Estudiantes project page's sections read, in order, "<sections>"
    And the contact call to action closes the Centro de Estudiantes project page, with no number and name line

    Examples:
      | language | sections                                                                |
      | Spanish  | 01 · La elección, 02 · Software para el CEFI, 03 · Clases abiertas      |
      | English  | 01 · The election, 02 · Software for the union, 03 · Open classes       |

  # Each section has its heading (R56).
  @s9
  # Centro de Estudiantes page 15
  Scenario: Centro de Estudiantes page 15
    Given I open the Centro de Estudiantes project page in <language>
    Then the heading of section <section> of the Centro de Estudiantes project page reads "<heading>"

    Examples:
      | language | section | heading                            |
      | Spanish  | 01      | Más del doble que la segunda lista |
      | English  | 01      | More than twice the runner-up      |
      | Spanish  | 02      | Tres sistemas para los estudiantes |
      | English  | 02      | Three systems for the students     |
      | Spanish  | 03      | Lo que enseñé, grabado             |
      | English  | 03      | What I taught, on record           |

  # The lead of each section (R56).
  @s10 @s12 @s14
  # Centro de Estudiantes page 16
  Scenario: Centro de Estudiantes page 16
    Given I open the Centro de Estudiantes project page in <language>
    Then the body of section <section> of the Centro de Estudiantes project page reads "<body>"

    Examples:
      | language | section | body                                                                                                       |
      | Spanish  | 01      | Elección del Centro de Estudiantes de la Facultad de Informática, noviembre de 2023. Votos de cada lista: |
      | English  | 01      | Election of the Student Union of the School of Computer Science, November 2023. Votes for each list:      |
      | Spanish  | 02      | Además de representar, construí las herramientas que el Centro de Estudiantes necesitaba:                 |
      | English  | 02      | Besides representing the students, I built the tools the union needed:                                    |
      | Spanish  | 03      | Dos cursos abiertos para toda la Facultad, grabados en el canal de la agrupación:                         |
      | English  | 03      | Two courses open to the whole School, recorded on the group's channel:                                    |

  # The election: one row per list, in order, with its name, note, votes and share (R56, R1).
  @s10
  # Centro de Estudiantes page 17
  Scenario: Centro de Estudiantes page 17
    Given I open the Centro de Estudiantes project page in <language>
    Then row <position> of section 01 of the Centro de Estudiantes project page reads "<list>" with "<note>", "<votes>" votes and "<share>"

    Examples:
      | language | position | list          | note               | votes | share   |
      | Spanish  | 1        | Franja Morada | mi lista           | 1.670 | 61,92 % |
      | English  | 1        | Franja Morada | my list            | 1,670 | 61.92%  |
      | Spanish  | 2        | La Fuente     | la segunda lista   | 782   | 29 %    |
      | English  | 2        | La Fuente     | the runner-up list | 782   | 29%     |

  # Each bar's length is its votes over the larger count, 1670 the full bar; the bar is decoration and screen readers get the votes and the share as text (R56, R25).
  @s10 @s11
  # Centro de Estudiantes page 18
  Scenario: Centro de Estudiantes page 18
    Given I open the Centro de Estudiantes project page with no stored language
    Then the bar of row <position> of section 01 of the Centro de Estudiantes project page is <votes>/1670 of the full bar
    And the bar of row <position> of section 01 of the Centro de Estudiantes project page is hidden from screen readers

    Examples:
      | position | votes |
      | 1        | 1670  |
      | 2        | 782   |

  # The systems: three cards, each the project's title, a line and a link to its project page in the same tab (R56, R52, R53, R54).
  @s12
  # Centro de Estudiantes page 19
  Scenario: Centro de Estudiantes page 19
    Given I open the Centro de Estudiantes project page in <language>
    Then card <position> of section 02 of the Centro de Estudiantes project page reads "<title>" with "<line>"
    And card <position> of section 02 of the Centro de Estudiantes project page links "<more>" to <address> in the same tab

    Examples:
      | language | position | title              | line                                                                              | more               | address           |
      | Spanish  | 1        | reiBOT             | El bot de WhatsApp que administraba los grupos de estudiantes de la Facultad.     | Ver el proyecto →  | ../reibot/        |
      | English  | 1        | reiBOT             | The WhatsApp bot that ran the School's student groups.                            | See the project →  | ../reibot/        |
      | Spanish  | 2        | Cinema CEFI        | La web que elegía por votación la película de cada miércoles en la Sala CEFI.     | Ver el proyecto →  | ../cinema/        |
      | English  | 2        | Cinema CEFI        | The web app where students voted the film shown every Wednesday in the CEFI room. | See the project →  | ../cinema/        |
      | Spanish  | 3        | Curso Inicial 2022 | Los horarios de las 16 comisiones del curso de ingreso, virtual y presencial.     | Ver el proyecto →  | ../curso-inicial/ |
      | English  | 3        | Curso Inicial 2022 | The timetables of the 16 groups of the intake course, online and on site.         | See the project →  | ../curso-inicial/ |

  # The three cards are three in a row from 960px and one under the other below (R56).
  @s13
  # Centro de Estudiantes page 20
  Scenario: Centro de Estudiantes page 20
    Given the screen is <size>
    And I open the Centro de Estudiantes project page with no stored language
    Then the cards of section 02 of the Centro de Estudiantes project page are in <columns> columns

    Examples:
      | size     | columns |
      | 390x844  | 1       |
      | 768x1024 | 1       |
      | 1440x900 | 3       |

  # The classes: the panel's two courses in order, each a heading whose title links its playlist in a new tab without the opener, then its meta (R56, R29, R5).
  @s14
  # Centro de Estudiantes page 21
  Scenario: Centro de Estudiantes page 21
    Given I open the Centro de Estudiantes project page in <language>
    Then course <position> of section 03 of the Centro de Estudiantes project page is headed "<course>" with "<meta>"
    And the title of course <position> of section 03 of the Centro de Estudiantes project page links to <playlist> in a new tab without access to the opener

    Examples:
      | language | position | course                        | meta                              | playlist                                                                  |
      | Spanish  | 1        | Taller Fullstack con React    | 5 clases · 10 h · 2023            | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym |
      | English  | 1        | Fullstack workshop with React | 5 classes · 10 h · 2023           | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym |
      | Spanish  | 2        | Organización de Computadoras  | 3 prácticas · ingreso 2023        | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ |
      | English  | 2        | Computer Organization         | 3 practice classes · 2023 intake  | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ |

  # Each course shows its class frames, described and captioned as in the panel (R56, R29).
  @s14
  # Centro de Estudiantes page 22
  Scenario: Centro de Estudiantes page 22
    Given I open the Centro de Estudiantes project page in <language>
    Then frame <position> of course <course> of the Centro de Estudiantes project page is described as "<description>" with the caption "<caption>"

    Examples:
      | language | course | position | description                                                     | caption    |
      | Spanish  | 1      | 1        | Ramas de git dibujadas en clase                                 | Git        |
      | English  | 1      | 2        | From file to repository: stage, commit and push                 | Commits    |
      | Spanish  | 1      | 3        | HTML y CSS con el resultado al lado                             | CSS        |
      | English  | 1      | 4        | HTTP upgraded to WebSocket between client and server            | WebSocket  |
      | Spanish  | 1      | 5        | Servidor de chat con Express y socket.io, comentado línea por línea | socket.io |
      | English  | 2      | 1        | Binary to decimal: each bit times its power of 2                | Binary     |
      | Spanish  | 2      | 2        | Tablas de verdad de las compuertas lógicas                      | Compuertas |
      | English  | 2      | 3        | AND, OR and NOT built only from NAND                            | NAND       |
      | Spanish  | 2      | 4        | Memoria que necesita una terminal, en bits y bytes              | Memoria    |

  # The nine frames are still images, not buttons, five in a row from 960px and two below (R56, R17).
  @s15
  # Centro de Estudiantes page 23
  Scenario: Centro de Estudiantes page 23
    Given the screen is <size>
    And I open the Centro de Estudiantes project page with no stored language
    Then section 03 of the Centro de Estudiantes project page shows 9 class frames
    And no class frame of the Centro de Estudiantes project page is a button
    And the class frames of the Centro de Estudiantes project page are <columns> in a row

    Examples:
      | size     | columns |
      | 390x844  | 2       |
      | 768x1024 | 2       |
      | 1440x900 | 5       |

  # The contact call to action: heading, line, the address as a mailto link and the way back; no phone number (R56, R3).
  @s16
  # Centro de Estudiantes page 24
  Scenario: Centro de Estudiantes page 24
    Given I open the Centro de Estudiantes project page in <language>
    Then the contact call to action of the Centro de Estudiantes project page has the address #contacto
    And the heading of the contact call to action of the Centro de Estudiantes project page reads "<heading>"
    And the contact call to action of the Centro de Estudiantes project page reads "<line>"
    And the contact call to action of the Centro de Estudiantes project page has a button "contacto@reimon.dev" to mailto:contacto@reimon.dev
    And the contact call to action of the Centro de Estudiantes project page has a button "<back>" to ../#leadership
    And no phone number is in the Centro de Estudiantes project page's DOM

    Examples:
      | language | heading                                               | line                                                                                                                          | back                  |
      | Spanish  | ¿Necesitás a alguien que lidere y también construya?  | Coordiné un equipo, representé a miles de estudiantes y escribí el software que usaban. Puedo hacer lo mismo en tu equipo. | Volver al portfolio   |
      | English  | Need someone who leads and also builds?               | I coordinated a team, represented thousands of students and wrote the software they used. I can do the same in your team.   | Back to the portfolio |

  # The page has exactly these ten anchors: the inner ones in the same tab, the two playlists in a new tab; no repository and no other address outside the site (R56, R5).
  @s3 @s17
  # Centro de Estudiantes page 25
  Scenario: Centro de Estudiantes page 25
    Given I open the Centro de Estudiantes project page with no stored language
    Then the Centro de Estudiantes project page has 10 anchors
    And the Centro de Estudiantes project page has <count> anchors to <address> that open in <tab>
    And no anchor of the Centro de Estudiantes project page leads outside the site, the mailto link and the two playlists aside

    Examples:
      | count | address                                                                   | tab           |
      | 2     | ../#leadership                                                            | the same tab  |
      | 1     | #contacto                                                                 | the same tab  |
      | 1     | #election-title                                                           | the same tab  |
      | 1     | mailto:contacto@reimon.dev                                                | the same tab  |
      | 1     | ../reibot/                                                                | the same tab  |
      | 1     | ../cinema/                                                                | the same tab  |
      | 1     | ../curso-inicial/                                                         | the same tab  |
      | 1     | https://www.youtube.com/playlist?list=PLLuqkgNymP2MELoC_qBfZJiS0UElaGcym | a new tab     |
      | 1     | https://www.youtube.com/playlist?list=PLLuqkgNymP2O31A8dexjSWuKbp6mZvDl_ | a new tab     |

  # It names no endpoint, not the author, no repository and not the reel's host (R56, R47, R48).
  @s1 @s3
  # Centro de Estudiantes page 26
  Scenario: Centro de Estudiantes page 26
    Given I open the Centro de Estudiantes project page in <language>
    Then the Centro de Estudiantes project page names no endpoint
    And no text, title, description or image alternative of the Centro de Estudiantes project page names "<name>"

    Examples:
      | language | name      |
      | Spanish  | Ramón     |
      | English  | Ligorria  |
      | Spanish  | github    |
      | English  | reimonlp  |
      | Spanish  | instagram |
      | English  | blanco    |

  # The election figures live on the page only: the printable CV does not give them (R56).
  @s3
  # Centro de Estudiantes page 27
  Scenario: Centro de Estudiantes page 27
    Given I build the portfolio
    Then cv.html does not contain "<text>"

    Examples:
      | text          |
      | 1.670         |
      | 61,92         |
      | La Fuente     |
      | +888          |

  # Contrast, touch targets and focus rings (R56, R10, R11).
  @s1 @s2
  # Centro de Estudiantes page 28
  Scenario: Centro de Estudiantes page 28
    Given I open the Centro de Estudiantes project page with no stored language
    Then text contrast of the Centro de Estudiantes project page is at least 4.5 to 1 in both languages
    And every control and link of the Centro de Estudiantes project page has a touch target of at least 44 by 44 pixels
    And every control and link of the Centro de Estudiantes project page shows a visible focus ring when focused

  # It prints under R7: dark ink on a light background, every section whole, the photo, the bars and the frames, and no controls (R56, R7).
  @s18
  # Centro de Estudiantes page 29
  Scenario: Centro de Estudiantes page 29
    Given I open the Centro de Estudiantes project page with no stored language
    When I print the Centro de Estudiantes project page
    Then the printed page is A4 portrait with dark ink on a light background
    And every section of the Centro de Estudiantes project page is printed whole
    And the photo, the bars and the class frames of the Centro de Estudiantes project page are printed
    And the <piece> of the Centro de Estudiantes project page is not printed

    Examples:
      | piece                                 |
      | language toggle                       |
      | header buttons                        |
      | buttons of the contact call to action |

  # The panel's detail link leads to the project page in the same tab, drawn as a button filled with the panel's lilac, above the courses, shown at every size; the playlists stay (R56, R29, R10, R11, R14).
  @s19 @s21 @s22 @s24
  # Centro de Estudiantes page 30
  Scenario: Centro de Estudiantes page 30
    Given the screen is <size>
    And I open the portfolio in <language>
    Then the Centro de Estudiantes panel's detail link reads "<text>" and leads to centro-estudiantes/ in the same tab
    And the Centro de Estudiantes panel's detail link is a button filled with the lilac #c59bff, with dark text that reaches 4.5 to 1
    And the Centro de Estudiantes detail link is shown
    And the Centro de Estudiantes detail link has a touch target of at least 44 by 44 pixels
    And the Centro de Estudiantes detail link sits above the courses of the Centro de Estudiantes panel
    And the Centro de Estudiantes panel still links its two playlists

    Examples:
      | size      | language | text                         |
      | 360x640   | Spanish  | Ver el proyecto en detalle → |
      | 390x844   | English  | See the project in detail →  |
      | 768x1024  | Spanish  | Ver el proyecto en detalle → |
      | 1024x768  | English  | See the project in detail →  |
      | 1280x720  | Spanish  | Ver el proyecto en detalle → |
      | 1440x900  | Spanish  | Ver el proyecto en detalle → |

  # On the short phone the panel's lead is set at 13px so the panel, with its button, keeps to one screen (R56, R24, R14).
  @s20
  # Centro de Estudiantes page 31
  Scenario: Centro de Estudiantes page 31
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the lead of the Centro de Estudiantes panel is <font> pixels
    And the Centro de Estudiantes panel fits one screen

    Examples:
      | size     | font |
      | 360x640  | 13   |
      | 390x844  | 14   |
      | 1440x900 | 17   |

  # Following it opens the Centro de Estudiantes project page in the language of the portfolio (R56).
  @s19
  # Centro de Estudiantes page 32
  Scenario: Centro de Estudiantes page 32
    Given I have switched the portfolio to English
    When I activate the Centro de Estudiantes panel's detail link
    Then the Centro de Estudiantes project page is open in the same tab
    And the Centro de Estudiantes project page is in English
