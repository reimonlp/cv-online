Feature: Disparate page

  # The build ships the page at disparate/, in each language (R64, R18, §7).
  @s1 @s27
  # Disparate page 1
  Scenario: Disparate page 1
    Given I build the portfolio
    Then dist/ ships <file>

    Examples:
      | file                    |
      | es/disparate/index.html |
      | en/disparate/index.html |

  # Every text of the page comes from its data in src/core, in the page language (R64, R48).
  @s1 @s40
  # Disparate page 2
  Scenario: Disparate page 2
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then every text of the Mate, Tinta y Disparate project page is the <language> text of its page data in src/core

    Examples:
      | language |
      | Spanish  |
      | English  |

  # The page's data has the five moments and the colophon in place of the sections of the others, and no figures (R64, R48).
  @s1 @s39 @s41
  # Disparate page 3
  Scenario: Disparate page 3
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the page data of the Mate, Tinta y Disparate project page in src/core holds <moments> moments and a colophon, and neither sections nor figures

    Examples:
      | moments |
      | 5       |

  # The page is static and scrolls: nothing from outside the site, one main landmark and no snapping (R64, R8, R10, R14).
  @s1
  # Disparate page 4
  Scenario: Disparate page 4
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the Mate, Tinta y Disparate project page loads nothing from outside the site
    And the Mate, Tinta y Disparate project page has a single main landmark
    And the Mate, Tinta y Disparate project page scrolls with no panel snapping

  # It opens in the language of the portfolio it is reached from, and its toggle switches the stored choice too (R64, R2, R19).
  @s1 @s28
  # Disparate page 5
  Scenario: Disparate page 5
    Given I have switched the portfolio to English
    When I open the Mate, Tinta y Disparate project page
    Then the Mate, Tinta y Disparate project page is in English
    When I activate the language toggle
    Then the Mate, Tinta y Disparate project page is in Spanish
    And focus is on the language toggle
    When I open the portfolio keeping what is stored
    Then the visible language is Spanish

  # Title and description per language, and the site's favicon (R64, R16).
  @s2
  # Disparate page 6
  Scenario: Disparate page 6
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the Mate, Tinta y Disparate project page is titled "Mate, Tinta y Disparate — reimon.dev"
    And the Mate, Tinta y Disparate project page has the description "<description>"
    And the Mate, Tinta y Disparate project page has the site's favicon

    Examples:
      | language | description                                                                                                                                                |
      | Spanish  | Mate, Tinta y Disparate: la identidad, los impresos y el sitio de un taller de lectura y escritura, que su coordinadora edita sin tocar código.            |
      | English  | Mate, Tinta y Disparate: the identity, the printed pieces and the site of a reading and writing workshop, edited by its coordinator without touching code. |

  # The page's share card, in each language, is a picture of its own, 1200 by 630 (R64, R16).
  @s2 @s26
  # Disparate page 7
  Scenario: Disparate page 7
    Given I build the portfolio
    Then the Mate, Tinta y Disparate project page in <language> names <file> as its share card
    And the share card <file> is a picture of <width> by <height> pixels

    Examples:
      | language | file                       | width | height |
      | Spanish  | assets/og/disparate.jpg    | 1200  | 630    |
      | English  | assets/og/en/disparate.jpg | 1200  | 630    |

  # The top bar: the back link to the Mate, Tinta y Disparate panel and the language toggle, always in view; there is no theme toggle (R64, R18, R20).
  @s3 @s29 @s30
  # Disparate page 8
  Scenario: Disparate page 8
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the top bar of the Mate, Tinta y Disparate project page stays in view at the top while the page scrolls
    And the top bar of the Mate, Tinta y Disparate project page holds, in order, the back link and the language toggle
    And the back link of the Mate, Tinta y Disparate project page reads "<back>" and leads to ../#disparate

    Examples:
      | language | back                    |
      | Spanish  | ← Volver al portfolio   |
      | English  | ← Back to the portfolio |

  # Following the back link opens the portfolio at the Mate, Tinta y Disparate panel (R64, R18).
  @s3
  # Disparate page 9
  Scenario: Disparate page 9
    Given I open the Mate, Tinta y Disparate project page with no stored language
    When I activate the back link of the Mate, Tinta y Disparate project page
    Then the Mate, Tinta y Disparate panel is in view and the address ends in #disparate

  # It is the one light page of the site, in the closed palette of the workshop's style guide: the top bar, the first and the fourth moment and the contact are mate green, the last three with the rings of the workshop's site; the third moment is on the darker cream and the rest on the cream (R64, R20, R13).
  @s4 @s25 @s29 @s30
  # Disparate page 10
  Scenario: Disparate page 10
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the <part> of the Mate, Tinta y Disparate project page stands on <ground>, <rings>

    Examples:
      | part          | ground  | rings                                 |
      | top bar       | #2d4a2d | with no rings                         |
      | first moment  | #2d4a2d | with the rings of the workshop's site |
      | second moment | #f0ebd8 | with no rings                         |
      | third moment  | #e8e0c8 | with no rings                         |
      | fourth moment | #2d4a2d | with the rings of the workshop's site |
      | fifth moment  | #f0ebd8 | with no rings                         |
      | colophon      | #f0ebd8 | with no rings                         |
      | contact       | #2d4a2d | with the rings of the workshop's site |

  # Playfair Display says, DM Sans explains, and what is code is in JetBrains Mono (R64, R8, R13).
  @s4 @s24 @s25
  # Disparate page 11
  Scenario: Disparate page 11
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the Mate, Tinta y Disparate project page sets its <piece> in <typeface>, served from assets/fonts

    Examples:
      | piece                         | typeface         |
      | title                         | Playfair Display |
      | headings of the moments       | Playfair Display |
      | sentence the workshop writes  | Playfair Display |
      | pitch                         | DM Sans          |
      | leads of the moments          | DM Sans          |
      | answer field                  | DM Sans          |
      | repository's file             | JetBrains Mono   |
      | commit message                | JetBrains Mono   |
      | path of the repository's file | JetBrains Mono   |
      | hexadecimal codes             | JetBrains Mono   |

  # The page's two typefaces are three files of its own, apart from the panel's subset of Playfair Display (R8, R64).
  @s24
  # Disparate page 12
  Scenario: Disparate page 12
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the Mate, Tinta y Disparate project page takes <face> from assets/fonts/<file>

    Examples:
      | face                      | file                  |
      | Playfair Display, upright | playfair.woff2        |
      | Playfair Display, italic  | playfair-italic.woff2 |
      | DM Sans                   | dm-sans.woff2         |

  # No other page is set in those files, so no other page downloads them; that none does is looked at in QA (R8, R64).
  @s24
  # Disparate page 13
  Scenario: Disparate page 13
    Given I open the <page> with no stored language
    Then no text of the <page> is set in the typeface files of the Mate, Tinta y Disparate project page

    Examples:
      | page                               |
      | portfolio                          |
      | bdd-pipeline project page          |
      | Germinator project page            |
      | Tareas Hogar project page          |
      | Turnero project page               |
      | reiBOT project page                |
      | Curso Inicial project page         |
      | Cinema CEFI project page           |
      | Pyzza! project page                |
      | Centro de Estudiantes project page |
      | Menú project page                  |

  # The ropes, the pegs and the rings are decoration (R64, R10).
  @s4
  # Disparate page 14
  Scenario: Disparate page 14
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the <decoration> of the Mate, Tinta y Disparate project page are hidden from assistive technology

    Examples:
      | decoration |
      | ropes      |
      | pegs       |
      | rings      |

  # The page is one meeting: the five moments in order, the colophon and the contact, with nothing between them (R64, R61).
  @s5 @s40 @s49
  # Disparate page 15
  Scenario: Disparate page 15
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the Mate, Tinta y Disparate project page holds, in order and only, the five moments, the colophon and the contact
    And the contact call to action closes the Mate, Tinta y Disparate project page, with no number and name line

  # Each moment opens on its mark (R64).
  @s5
  # Disparate page 16
  Scenario: Disparate page 16
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then moment <moment> of the Mate, Tinta y Disparate project page opens on its mark "<mark>"

    Examples:
      | language | moment | mark                            |
      | Spanish  | 1      | Momento 1 · Apertura            |
      | English  | 1      | Moment 1 · Opening              |
      | Spanish  | 2      | Momento 2 · Lectura en voz alta |
      | English  | 2      | Moment 2 · Reading aloud        |
      | Spanish  | 3      | Momento 3 · Desarme y debate    |
      | English  | 3      | Moment 3 · Taking it apart      |
      | Spanish  | 4      | Momento 4 · Producción          |
      | English  | 4      | Moment 4 · Production           |
      | Spanish  | 5      | Momento 5 · Tendal              |
      | English  | 5      | Moment 5 · Clothesline          |

  # The header: the label, all of it in one colour, as the chapter colour is not in the palette; the title, not translated; and the pitch (R64, R31, R4).
  @s6
  # Disparate page 17
  Scenario: Disparate page 17
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the label of the Mate, Tinta y Disparate project page reads "<label>"
    And the label of the Mate, Tinta y Disparate project page is in one colour, with no chapter colour
    And the title of the Mate, Tinta y Disparate project page is a first-level heading reading "Mate, Tinta y Disparate"
    And the pitch of the Mate, Tinta y Disparate project page reads "<pitch>"

    Examples:
      | language | label                              | pitch                                                                                                                                                                                                                                    |
      | Spanish  | Software · Taller literario · 2026 | Los encuentros de este taller de lectura y escritura tienen cinco momentos y terminan en un tendal: lo que se produjo, colgado y a la vista. Esta página es un encuentro más, con lo que hice yo: la identidad, los impresos y el sitio. |
      | English  | Software · Writing workshop · 2026 | The meetings of this reading and writing workshop have five moments and end at a clothesline: whatever was made, hung up in plain sight. This page is one more meeting, with what I made: the identity, the printed pieces and the site. |

  # "y Disparate" stands apart in the title, as on the panel, in a mustard lighter than that of the palette (R64).
  @s6
  # Disparate page 18
  Scenario: Disparate page 18
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then "<words>" in the title of the Mate, Tinta y Disparate project page is in italic, on a line of its own, in a mustard lighter than <mustard>

    Examples:
      | words       | mustard |
      | y Disparate | #c9922a |

  # What the first moment says stands under what hangs, in this order (R64).
  @s6
  # Disparate page 19
  Scenario: Disparate page 19
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the first moment of the Mate, Tinta y Disparate project page holds, in order, the hung pieces, the mark, the label, the title, the pitch and the buttons

  # The three buttons: the jump to the contact, the live site in a new tab and the jump to the fourth moment (R64, R5, R35).
  @s6 @s15
  # Disparate page 20
  Scenario: Disparate page 20
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the header button "<talk>" jumps to #contacto of the Mate, Tinta y Disparate project page
    And the header button "<live>" links to https://disparate.com.ar/ in a new tab without access to the opener
    And the header button "<hang>" jumps to #produccion of the Mate, Tinta y Disparate project page

    Examples:
      | language | talk       | live                       | hang                      |
      | Spanish  | Hablemos   | Visitar disparate.com.ar ↗ | Colgar algo tuyo ↓        |
      | English  | Let's talk | Visit disparate.com.ar ↗   | Hang something of yours ↓ |

  # From 720px wide the first screen hangs the flyer, the window and the card; below it the window and the flyer. Only the card drops, and its description is still read (R64, R25).
  @s6 @s16
  # Disparate page 21
  Scenario: Disparate page 21
    Given the screen is <size>
    And I open the Mate, Tinta y Disparate project page with no stored language
    Then one rope across the first moment of the Mate, Tinta y Disparate project page holds, from left to right, <pieces>
    And the description of every piece hung in the first moment of the Mate, Tinta y Disparate project page is read by screen readers, the card's included
    And what drops from view on the Mate, Tinta y Disparate project page is <dropped>

    Examples:
      | size     | pieces                             | dropped                      |
      | 360x640  | the window and the flyer           | the card of the first screen |
      | 390x844  | the window and the flyer           | the card of the first screen |
      | 719x900  | the window and the flyer           | the card of the first screen |
      | 720x900  | the flyer, the window and the card | nothing                      |
      | 960x900  | the flyer, the window and the card | nothing                      |
      | 1440x900 | the flyer, the window and the card | nothing                      |

  # The window of the live site is the site's window frame, and here, unlike on the panel, its header is read (R43, R64, R25).
  @s6 @s36 @s37 @s38
  # Disparate page 22
  Scenario: Disparate page 22
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the window of the live site of the Mate, Tinta y Disparate project page has the shared dark window header with "disparate.com.ar" on the left
    And the header of the window of the live site of the Mate, Tinta y Disparate project page is read by screen readers

    Examples:
      | language |
      | Spanish  |
      | English  |

  # Each moment after the first has its heading and, under it, its lead (R64).
  @s7 @s8 @s9 @s11
  # Disparate page 23
  Scenario: Disparate page 23
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the heading of moment <moment> of the Mate, Tinta y Disparate project page reads "<heading>"
    And the lead of moment <moment> of the Mate, Tinta y Disparate project page reads "<lead>"

    Examples:
      | language | moment | heading                        | lead                                                                                                                                                                                                          |
      | Spanish  | 2      | Primero, la voz                | La guía de estilo dice cómo habla el taller antes de decir de qué color. Un ejemplo de lo que no se escribe, y de lo que sí:                                                                                  |
      | English  | 2      | First, the voice               | The style guide says how the workshop speaks before it says in what colour. One example of what it never writes, and of what it does:                                                                         |
      | Spanish  | 3      | Lo que taché                   | En el taller nadie corrige con lápiz rojo. En mi código, sí. La primera versión andaba, pero pedía un servidor siempre encendido, así que la reescribí:                                                       |
      | English  | 3      | What I crossed out             | At the workshop nobody corrects with a red pencil. In my code, I do. The first version worked, but it needed a server that was always on, so I rewrote it:                                                    |
      | Spanish  | 4      | Ahora escribí vos              | Así publica la coordinadora: escribe, y listo. Cambiá la respuesta y mirá los otros dos papeles. Es el mismo texto: como lo guarda el repositorio y como lo lee quien entra al sitio.                         |
      | English  | 4      | Now you write                  | This is how the coordinator publishes: she writes, and that’s it. Change the answer and watch the other two sheets. It is the same text: as the repository keeps it, and as whoever visits the site reads it. |
      | Spanish  | 5      | Efímero, visible, colectivo    | Así define el taller a su tendal. Acá cuelgan un dibujo, un fanzine a medio hacer, las placas de Instagram y lo que acabás de escribir, que se va cuando cierres la página.                                   |
      | English  | 5      | Ephemeral, visible, collective | That is how the workshop defines its clothesline. Here hang a drawing, a half-made fanzine, the Instagram cards and what you just wrote, which will be gone when you close the page.                          |

  # Reading aloud: the sentence the workshop never writes, struck through, and the one it does, the largest text of the moment (R64).
  @s7
  # Disparate page 24
  Scenario: Disparate page 24
    Given the screen is <size>
    And I open the Mate, Tinta y Disparate project page in <language>
    Then the second moment of the Mate, Tinta y Disparate project page shows "<never>" struck through and, after it, "<always>"
    And "<always>" is the largest text of the second moment of the Mate, Tinta y Disparate project page

    Examples:
      | size      | language | never                                                           | always                                                             |
      | 360x640   | Spanish  | Un espacio mágico para despertar el escritor que llevás dentro. | No hace falta saber de literatura. Hace falta tener ganas.         |
      | 768x1024  | English  | A magical space to awaken the writer inside you.                | You don’t need to know about literature. You need to feel like it. |
      | 1440x900  | Spanish  | Un espacio mágico para despertar el escritor que llevás dentro. | No hace falta saber de literatura. Hace falta tener ganas.         |
      | 1920x1080 | English  | A magical space to awaken the writer inside you.                | You don’t need to know about literature. You need to feel like it. |

  # Then the workshop's identity: the logo, the sentence on its closed palette, the three colours and the two typefaces (R64).
  @s7
  # Disparate page 25
  Scenario: Disparate page 25
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then after its voice the second moment of the Mate, Tinta y Disparate project page holds, in order, the logo, "<closed>", three colours and two typefaces

    Examples:
      | language | closed                                                                             |
      | Spanish  | La paleta es cerrada: tres colores y dos letras. Esta página también la cumple.    |
      | English  | The palette is closed: three colours and two typefaces. This page keeps to it too. |

  # Each colour is a drop with its name, its code and its use (R64).
  @s7
  # Disparate page 26
  Scenario: Disparate page 26
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then colour <position> of the Mate, Tinta y Disparate project page is a drop of <code> with its name "<name>", its code and its use, "<use>"

    Examples:
      | language | position | name       | code    | use                   |
      | Spanish  | 1        | Crema      | #F0EBD8 | el papel              |
      | English  | 1        | Cream      | #F0EBD8 | the paper             |
      | Spanish  | 2        | Verde mate | #2D4A2D | la voz                |
      | English  | 2        | Mate green | #2D4A2D | the voice             |
      | Spanish  | 3        | Mostaza    | #C9922A | la tinta que salpica  |
      | English  | 3        | Mustard    | #C9922A | the ink that splashes |

  # Each typeface with its use (R64).
  @s7
  # Disparate page 27
  Scenario: Disparate page 27
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then typeface <position> of the Mate, Tinta y Disparate project page reads "<typeface>" with "<use>"

    Examples:
      | language | position | typeface         | use           |
      | Spanish  | 1        | Playfair Display | para decir    |
      | English  | 1        | Playfair Display | to say it     |
      | Spanish  | 2        | DM Sans          | para explicar |
      | English  | 2        | DM Sans          | to explain it |

  # Taking it apart: the architecture as one corrected paragraph of four sentences, each struck part marked as deleted and followed by what replaced it, marked as inserted (R64).
  @s8
  # Disparate page 28
  Scenario: Disparate page 28
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the corrected paragraph of the Mate, Tinta y Disparate project page has four sentences
    And sentence <position> of the corrected paragraph of the Mate, Tinta y Disparate project page reads "<sentence>", then "<struck>" as deleted text, then "<replacement>" as inserted text

    Examples:
      | language | position | sentence                          | struck                       | replacement          |
      | Spanish  | 1        | El sitio vive en                  | un servidor con Docker       | GitHub Pages.        |
      | English  | 1        | The site lives on                 | a server with Docker         | GitHub Pages.        |
      | Spanish  | 2        | Se edita desde                    | un panel hecho a mano        | Decap CMS.           |
      | English  | 2        | It is edited from                 | a hand-made panel            | Decap CMS.           |
      | Spanish  | 3        | Se entra con                      | usuario, clave y JWT         | la cuenta de GitHub. |
      | English  | 3        | You sign in with                  | a user, a password and a JWT | a GitHub account.    |
      | Spanish  | 4        | Y cada cambio lo publica          | una cola y un webhook        | un commit.           |
      | English  | 4        | And each change goes live through | a queue and a webhook        | a commit.            |

  # Under it, the tally of that one commit, a past figure that does not age, and the postscript on the piece of server that was left (R64).
  @s8
  # Disparate page 29
  Scenario: Disparate page 29
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then under the corrected paragraph the Mate, Tinta y Disparate project page reads "<tally>"
    And the postscript of the Mate, Tinta y Disparate project page reads "<mark>" and "<postscript>"

    Examples:
      | language | tally                                                   | mark  | postscript                                                                                                                                                                                                                                                                              |
      | Spanish  | Fue un solo commit: 126 líneas nuevas, 1.766 borradas.  | P. D. | Quedó una sola pieza de servidor. Para dejar entrar, GitHub pide un secreto, y un secreto no puede vivir en el navegador. Lo guarda un Cloudflare Worker que hace ese intercambio y nada más: comprueba que quien vuelve es quien salió, con un código que vence a los diez minutos.    |
      | English  | It was a single commit: 126 lines added, 1,766 deleted. | P.S.  | One piece of server was left. To let someone in, GitHub asks for a secret, and a secret cannot live in the browser. A Cloudflare Worker keeps it, makes that one exchange and nothing else: it checks that whoever comes back is whoever left, with a code that expires in ten minutes. |

  # Production: three sheets in the order the text travels, on a rope (R64).
  @s9
  # Disparate page 30
  Scenario: Disparate page 30
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then sheet <position> of the Mate, Tinta y Disparate project page is headed "<where>"

    Examples:
      | language | position | where             |
      | Spanish  | 1        | En el panel       |
      | English  | 1        | In the panel      |
      | Spanish  | 2        | En el repositorio |
      | English  | 2        | In the repository |
      | Spanish  | 3        | En el sitio       |
      | English  | 3        | On the site       |

  # The panel's sheet: the question, and the answer in a text field the visitor can change, named by its label (R64, R10).
  @s9 @s31
  # Disparate page 31
  Scenario: Disparate page 31
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the panel's sheet of the Mate, Tinta y Disparate project page reads "<kind>"
    And the panel's sheet of the Mate, Tinta y Disparate project page shows "<question>" under "<question_label>"
    And the answer field of the Mate, Tinta y Disparate project page holds "<answer>", under "<answer_label>" and the hint "<hint>"

    Examples:
      | language | kind          | question_label | question                     | answer_label | hint        | answer                                                                        |
      | Spanish  | Editar duda   | Pregunta       | ¿Cuánto dura cada encuentro? | Respuesta    | Escribí acá | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | Edit question | Question       | How long is each meeting?    | Answer       | Write here  | Two hours by the clock. Opening, reading, debate, production and clothesline. |

  # The repository's sheet: the commit message and the path, the same in both languages, and the file, with the question of the page's language (R64, R47).
  @s9 @s31
  # Disparate page 32
  Scenario: Disparate page 32
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the repository's sheet of the Mate, Tinta y Disparate project page shows the commit message "CMS: editar Duda "duracion"" and the path "src/content/dudas/duracion.md"
    And line <line> of the repository's file of the Mate, Tinta y Disparate project page reads "<text>"

    Examples:
      | language | line | text                                                                          |
      | Spanish  | 1    | ---                                                                           |
      | Spanish  | 2    | pregunta: ¿Cuánto dura cada encuentro?                                        |
      | Spanish  | 3    | orden: 4                                                                      |
      | Spanish  | 4    | ---                                                                           |
      | Spanish  | 5    | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | 1    | ---                                                                           |
      | English  | 2    | pregunta: How long is each meeting?                                           |
      | English  | 3    | orden: 4                                                                      |
      | English  | 4    | ---                                                                           |
      | English  | 5    | Two hours by the clock. Opening, reading, debate, production and clothesline. |

  # The site's sheet: the question and the answer, and nothing of the file (R64).
  @s9 @s31
  # Disparate page 33
  Scenario: Disparate page 33
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the site's sheet of the Mate, Tinta y Disparate project page reads "<question>" with "<answer>"
    And under the sheets the Mate, Tinta y Disparate project page reads "<note>"

    Examples:
      | language | question                     | answer                                                                        | note                                                                                                              |
      | Spanish  | ¿Cuánto dura cada encuentro? | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              | En el sitio real, GitHub Actions compila y publica solo. Acá, lo que escribas no sale de tu navegador.            |
      | English  | How long is each meeting?    | Two hours by the clock. Opening, reading, debate, production and clothesline. | On the real site, GitHub Actions builds and publishes on its own. Here, what you write never leaves your browser. |

  # From 960px wide the three sheets hang side by side from one rope; below it one under the other, each from its own stretch of rope (R64).
  @s16
  # Disparate page 34
  Scenario: Disparate page 34
    Given the screen is <size>
    And I open the Mate, Tinta y Disparate project page with no stored language
    Then the three sheets of the Mate, Tinta y Disparate project page hang <layout>

    Examples:
      | size     | layout                                                 |
      | 360x640  | one under the other, each from its own stretch of rope |
      | 768x1024 | one under the other, each from its own stretch of rope |
      | 959x900  | one under the other, each from its own stretch of rope |
      | 960x900  | side by side from one rope                             |
      | 1440x900 | side by side from one rope                             |

  # The live answer: as the visitor types, the file shows the former answer struck and the new one highlighted, and the site's sheet and the visitor's piece show the new one; line breaks and runs of spaces become one space and the ends are trimmed (R64).
  @s10 @s31
  # Disparate page 35
  Scenario: Disparate page 35
    Given I open the Mate, Tinta y Disparate project page in <language>
    When I replace the answer of the Mate, Tinta y Disparate project page with <typed>
    Then the repository's file of the Mate, Tinta y Disparate project page shows the former answer struck, marked "-", and then "<shown>" highlighted, marked "+"
    And the site's sheet of the Mate, Tinta y Disparate project page shows the answer "<shown>"
    And the visitor's piece on the clothesline of the Mate, Tinta y Disparate project page shows the answer "<shown>"

    Examples:
      | language | typed                                            | shown                 |
      | Spanish  | "Tres horas."                                    | Tres horas.           |
      | English  | "Three hours."                                   | Three hours.          |
      | Spanish  | "  Tres   horas,", Enter, "con mate.  "          | Tres horas, con mate. |
      | English  | Enter, "As long", Enter, Enter, "  as it takes." | As long as it takes.  |
      | Spanish  | "Dos horas reloj."                               | Dos horas reloj.      |

  # A field left empty, or with only spaces and line breaks, or with the former answer, shows the former answer with no mark and nothing struck, also after another one was shown (R64).
  @s10 @s31
  # Disparate page 36
  Scenario: Disparate page 36
    Given I open the Mate, Tinta y Disparate project page in <language>
    And I replace the answer of the Mate, Tinta y Disparate project page with "Tres horas."
    When I replace the answer of the Mate, Tinta y Disparate project page with <typed>
    Then the repository's file of the Mate, Tinta y Disparate project page shows the former answer with no mark and nothing struck
    And the site's sheet of the Mate, Tinta y Disparate project page shows the answer "<former>"
    And the visitor's piece on the clothesline of the Mate, Tinta y Disparate project page shows the answer "<former>"

    Examples:
      | language | typed                                                                                        | former                                                                        |
      | Spanish  | ""                                                                                           | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | ""                                                                                           | Two hours by the clock. Opening, reading, debate, production and clothesline. |
      | Spanish  | "   "                                                                                        | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | Enter, "  ", Enter                                                                           | Two hours by the clock. Opening, reading, debate, production and clothesline. |
      | Spanish  | "Dos horas reloj. Apertura, lectura, debate, producción y tendal."                           | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | "  Two hours by the clock. Opening, reading, debate,", Enter, "production and clothesline. " | Two hours by the clock. Opening, reading, debate, production and clothesline. |

  # The answer takes at most 140 characters; what is typed past them does not enter (R64).
  @s10
  # Disparate page 37
  Scenario: Disparate page 37
    Given I open the Mate, Tinta y Disparate project page with no stored language
    When I type an answer of <typed> characters in the empty answer field of the Mate, Tinta y Disparate project page
    Then the answer field of the Mate, Tinta y Disparate project page holds <kept> characters
    And the site's sheet of the Mate, Tinta y Disparate project page shows an answer of <kept> characters

    Examples:
      | typed | kept |
      | 1     | 1    |
      | 139   | 139  |
      | 140   | 140  |
      | 141   | 140  |
      | 400   | 140  |

  # What is typed is shown as text, never read as HTML, in the three places (R64).
  @s10
  # Disparate page 38
  Scenario: Disparate page 38
    Given I open the Mate, Tinta y Disparate project page with no stored language
    When I replace the answer of the Mate, Tinta y Disparate project page with "<typed>"
    Then the repository's file, the site's sheet and the visitor's piece of the Mate, Tinta y Disparate project page show the characters "<typed>"
    And what I typed adds no element to the Mate, Tinta y Disparate project page

    Examples:
      | typed                        |
      | <b>Hola</b>                  |
      | <img src=x onerror=alert(1)> |
      | Mate &amp; tinta             |

  # There is no live region, so screen readers are not interrupted while the visitor types (R64, R10).
  @s10
  # Disparate page 39
  Scenario: Disparate page 39
    Given I open the Mate, Tinta y Disparate project page with no stored language
    When I replace the answer of the Mate, Tinta y Disparate project page with "Tres horas."
    Then no part of the Mate, Tinta y Disparate project page is a live region

  # Without scripts the sheets and the clothesline show the former answer, and typing changes nothing else (R64, R60).
  @s18
  # Disparate page 40
  Scenario: Disparate page 40
    Given scripts are off
    When I open the Mate, Tinta y Disparate project page in <language>
    And I replace the answer of the Mate, Tinta y Disparate project page with "Tres horas."
    Then the repository's file of the Mate, Tinta y Disparate project page shows the former answer with no mark and nothing struck
    And the site's sheet of the Mate, Tinta y Disparate project page shows the answer "<former>"
    And the visitor's piece on the clothesline of the Mate, Tinta y Disparate project page shows the answer "<former>"

    Examples:
      | language | former                                                                        |
      | Spanish  | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | Two hours by the clock. Opening, reading, debate, production and clothesline. |

  # The visitor's piece hangs on the clothesline with the answer, the former one until they type (R64).
  @s11 @s31
  # Disparate page 41
  Scenario: Disparate page 41
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the visitor's piece on the clothesline of the Mate, Tinta y Disparate project page reads "<yours>" with "<answer>"

    Examples:
      | language | yours   | answer                                                                        |
      | Spanish  | Lo tuyo | Dos horas reloj. Apertura, lectura, debate, producción y tendal.              |
      | English  | Yours   | Two hours by the clock. Opening, reading, debate, production and clothesline. |

  # What hangs on the clothesline, in this order (R64).
  @s11
  # Disparate page 42
  Scenario: Disparate page 42
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the clothesline of the Mate, Tinta y Disparate project page holds six pieces
    And piece <position> on the clothesline of the Mate, Tinta y Disparate project page is the <piece>

    Examples:
      | position | piece                            |
      | 1        | visitor's piece                  |
      | 2        | drawing                          |
      | 3        | card "No entiendo nada"          |
      | 4        | fanzine                          |
      | 5        | card "La corrección gramatical"  |
      | 6        | card "No hay respuesta correcta" |

  # The clothesline is a strip from one side of the screen to the other that slides sideways inside the page, a named region reached with Tab; how it slides with the arrow keys, and that the page itself never does, is looked at in QA (R64, R10, R48).
  @s11
  # Disparate page 43
  Scenario: Disparate page 43
    Given the screen is <size>
    And I open the Mate, Tinta y Disparate project page in <language>
    Then the clothesline of the Mate, Tinta y Disparate project page spans the screen from side to side and slides sideways inside it
    And the clothesline of the Mate, Tinta y Disparate project page is a region named "<name>", reached with Tab

    Examples:
      | size     | language | name                                     |
      | 360x640  | Spanish  | El tendal, se desliza hacia los costados |
      | 768x1024 | English  | The clothesline, scrolls sideways        |
      | 1440x900 | Spanish  | El tendal, se desliza hacia los costados |

  # The workshop's pieces, each described with its words in the page's language (R64, R17).
  @s12
  # Disparate page 44
  Scenario: Disparate page 44
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the <piece> in the <place> of the Mate, Tinta y Disparate project page is described as "<description>"

    Examples:
      | language | piece                            | place         | description                                                                                                                                                                                                               |
      | Spanish  | window of the live site          | first moment  | El sitio en vivo: el logo del mate, el nombre en crema y mostaza sobre verde y la presentación de la coordinadora                                                                                                         |
      | English  | window of the live site          | first moment  | The live site: the mate logo, the name in cream and mustard on green, and the coordinator’s introduction                                                                                                                  |
      | Spanish  | flyer                            | first moment  | Panfleto en blanco y negro: «Vení a probar, vení a inventar, vení a desordenar», con el logo como sello y un código QR                                                                                                    |
      | English  | flyer                            | first moment  | Black and white flyer: “Come and try, come and invent, come and make a mess”, with the logo as a stamp and a QR code                                                                                                      |
      | Spanish  | card of the first screen         | first moment  | Placa de Instagram: «No venimos a escribir bien. Venimos a animarnos.»                                                                                                                                                    |
      | English  | card of the first screen         | first moment  | Instagram card: “We don’t come to write well. We come to dare.”                                                                                                                                                           |
      | Spanish  | logo                             | second moment | Logo de Mate, Tinta y Disparate: un mate verde cuya bombilla es la letra I de TINTA, escrita en gotas mostaza                                                                                                             |
      | English  | logo                             | second moment | Mate, Tinta y Disparate logo: a green mate gourd whose straw is the letter I of TINTA (“ink”), written in mustard drops                                                                                                   |
      | Spanish  | drawing                          | clothesline   | Dibujo con marcadores de un árbol de círculos de colores y un sol, con un texto a mano: «Es una tarde gris, pero pinté un árbol de colores y salió el sol para alumbrar esta bella reunión, con sonidos de colores»       |
      | English  | drawing                          | clothesline   | Marker drawing of a tree of coloured circles and a sun, with a handwritten text: “It is a grey afternoon, but I painted a tree of colours and the sun came out to light up this lovely gathering, with sounds of colours” |
      | Spanish  | card "No entiendo nada"          | clothesline   | Placa de Instagram: «No entiendo nada pero me gustó. Eso también es una respuesta lectora.»                                                                                                                               |
      | English  | card "No entiendo nada"          | clothesline   | Instagram card: “I don’t get any of it, but I liked it. That is a reader’s answer too.”                                                                                                                                   |
      | Spanish  | fanzine                          | clothesline   | Manos con un marcador negro sobre la tapa de un fanzine de papel doblado                                                                                                                                                  |
      | English  | fanzine                          | clothesline   | Hands holding a black marker over the cover of a folded paper fanzine                                                                                                                                                     |
      | Spanish  | card "La corrección gramatical"  | clothesline   | Placa de Instagram: «La corrección gramatical punitiva mata más escritores que la hoja en blanco.»                                                                                                                        |
      | English  | card "La corrección gramatical"  | clothesline   | Instagram card: “Punitive grammar correction kills more writers than the blank page.”                                                                                                                                     |
      | Spanish  | card "No hay respuesta correcta" | clothesline   | Placa de Instagram: «No hay respuesta correcta. Hay muchas lecturas.»                                                                                                                                                     |
      | English  | card "No hay respuesta correcta" | clothesline   | Instagram card: “There is no right answer. There are many readings.”                                                                                                                                                      |

  # The pieces are as they were published, in Spanish in both languages, still images that are not enlarged (R64, R17).
  @s12
  # Disparate page 45
  Scenario: Disparate page 45
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the pieces of the Mate, Tinta y Disparate project page are the same pictures in both languages
    And no piece of the Mate, Tinta y Disparate project page is a button

  # The colophon: how the page and the workshop's things are made, the technologies in one line, and the link to the bdd-pipeline page (R64).
  @s13
  # Disparate page 46
  Scenario: Disparate page 46
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the colophon of the Mate, Tinta y Disparate project page is headed "<heading>" and reads "<text>"
    And the colophon of the Mate, Tinta y Disparate project page names in one line "Astro · TypeScript · Decap CMS · Cloudflare Workers · GitHub Actions · GitHub Pages · Vitest · fast-check · Playwright"
    And the link of the colophon of the Mate, Tinta y Disparate project page reads "<link>" and leads to ../bdd-pipeline/

    Examples:
      | language | heading  | text                                                                                                                                                                                                                                      | link                             |
      | Spanish  | Colofón  | Compuesto en Playfair Display y DM Sans. Los panfletos salen de a cuatro por hoja A4, con línea de corte. El sitio, el panel y el Worker tienen cada regla escrita en Gherkin, y el código pasa por pruebas de propiedades y de mutación. | Ver cómo funciona bdd-pipeline → |
      | English  | Colophon | Set in Playfair Display and DM Sans. The flyers print four to an A4 sheet, with cutting lines. The site, the panel and the Worker have every rule written in Gherkin, and the code goes through property and mutation tests.              | See how bdd-pipeline works →     |

  # The contact call to action: heading, line, the address as a mailto link and the way back; no phone number (R64, R3).
  @s14
  # Disparate page 47
  Scenario: Disparate page 47
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the contact call to action of the Mate, Tinta y Disparate project page has the address #contacto
    And the heading of the contact call to action of the Mate, Tinta y Disparate project page reads "<heading>"
    And the contact call to action of the Mate, Tinta y Disparate project page reads "<line>"
    And the contact call to action of the Mate, Tinta y Disparate project page has a button "contacto@reimon.dev" to mailto:contacto@reimon.dev
    And the contact call to action of the Mate, Tinta y Disparate project page has a button "<back>" to ../#disparate
    And no phone number is in the Mate, Tinta y Disparate project page's DOM

    Examples:
      | language | heading                   | line                                                                                            | back                  |
      | Spanish  | ¿Tenés algo para colgar?  | Puedo hacer la identidad, el sitio y la manera de que lo mantengas sin depender de mí.          | Volver al portfolio   |
      | English  | Got something to hang up? | I can make the identity, the site and the way for you to keep it going without depending on me. | Back to the portfolio |

  # The page has exactly these seven anchors besides the language toggle; only the live site opens a new tab, and the workshop's repository is not linked (R64, R5).
  @s1 @s15
  # Disparate page 48
  Scenario: Disparate page 48
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then the Mate, Tinta y Disparate project page has 7 anchors besides the language toggle
    And the Mate, Tinta y Disparate project page has <count> anchors to <address> that open in the same tab
    And the Mate, Tinta y Disparate project page has 1 anchor to https://disparate.com.ar/ that opens in a new tab without access to the opener

    Examples:
      | count | address                    |
      | 2     | ../#disparate              |
      | 1     | #contacto                  |
      | 1     | #produccion                |
      | 1     | ../bdd-pipeline/           |
      | 1     | mailto:contacto@reimon.dev |

  # It names no endpoint, the file's path not being one, and not the author; that it names no other person is looked at in QA (R64, R47, R48).
  @s1
  # Disparate page 49
  Scenario: Disparate page 49
    Given I open the Mate, Tinta y Disparate project page in <language>
    Then the Mate, Tinta y Disparate project page names no endpoint
    And no text, title, description or image alternative of the Mate, Tinta y Disparate project page names "<name>"

    Examples:
      | language | name     |
      | Spanish  | Ramón    |
      | English  | Ligorria |

  # Contrast, touch targets and focus rings, the answer field and the clothesline included (R64, R10, R11).
  @s1 @s4
  # Disparate page 50
  Scenario: Disparate page 50
    Given I open the Mate, Tinta y Disparate project page with no stored language
    Then text contrast of the Mate, Tinta y Disparate project page is at least 4.5 to 1 in both languages
    And every control and link of the Mate, Tinta y Disparate project page has a touch target of at least 44 by 44 pixels
    And every control and link of the Mate, Tinta y Disparate project page shows a visible focus ring when focused
    And the answer field and the clothesline of the Mate, Tinta y Disparate project page are reached with Tab and show a visible focus ring when focused

  # A hung piece or sheet sways once under the pointer; with reduced motion nothing moves (R64, R21).
  @s17
  # Disparate page 51
  Scenario: Disparate page 51
    Given reduced motion is <reduced_motion>
    And I open the Mate, Tinta y Disparate project page with no stored language
    When I hover over the <piece> of the Mate, Tinta y Disparate project page
    Then the <piece> under the pointer <motion>

    Examples:
      | reduced_motion | piece              | motion      |
      | off            | flyer              | sways once  |
      | off            | visitor's piece    | sways once  |
      | off            | repository's sheet | sways once  |
      | on             | flyer              | stays still |
      | on             | visitor's piece    | stays still |
      | on             | repository's sheet | stays still |
