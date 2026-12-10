Feature: Panel format

  # Every project panel opens with one label, "Capítulo · Dónde · Años", the values of the R31 table in both languages (R31, R4).
  @s1 @s5 @s17 @s18 @s20 @s21
  # Panel format 1
  Scenario: Panel format 1
    Given I open the portfolio in <language>
    Then the <panel> panel's label reads "<label>"

    Examples:
      | language | panel                 | label                                      |
      | Spanish  | bdd-pipeline          | Software · Proyecto propio · 2026          |
      | English  | bdd-pipeline          | Software · My own project · 2026           |
      | Spanish  | Tareas Hogar          | Software · Proyecto propio · 2026          |
      | English  | Tareas Hogar          | Software · My own project · 2026           |
      | Spanish  | Germinator            | Hardware · Proyecto propio · 2026          |
      | English  | Germinator            | Hardware · My own project · 2026           |
      | Spanish  | Turnero del CED       | UNLP · CED · 2023                          |
      | English  | Turnero del CED       | UNLP · CED · 2023                          |
      | Spanish  | reiBOT                | UNLP · CEFI · 2023                         |
      | English  | reiBOT                | UNLP · CEFI · 2023                         |
      | Spanish  | Cinema CEFI           | UNLP · CEFI · 2022                         |
      | English  | Cinema CEFI           | UNLP · CEFI · 2022                         |
      | Spanish  | Curso Inicial 2022    | UNLP · CEFI · 2022                         |
      | English  | Curso Inicial 2022    | UNLP · CEFI · 2022                         |
      | Spanish  | Centro de Estudiantes | UNLP · CEFI · 2023–2024                    |
      | English  | Centro de Estudiantes | UNLP · CEFI · 2023–2024                    |
      | Spanish  | FAU technical support | UNLP · CEFAU · 2022–2024                   |
      | English  | FAU technical support | UNLP · CEFAU · 2022–2024                   |
      | Spanish  | Restobar Friends      | Gastronomía · Negocio familiar · 2014–2016 |
      | English  | Restobar Friends      | Food · Family business · 2014–2016         |
      | Spanish  | vegan pizza venture   | Gastronomía · Negocio propio · 2018–2022   |
      | English  | vegan pizza venture   | Food · My own business · 2018–2022         |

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

  # The format holds for every project panel label, archnas included: three parts, the panel's own chapter, one of the where values, and the years (R31).
  @s17 @s18 @s25
  # Panel format 3
  Scenario: Panel format 3
    Given I open the portfolio in <language>
    Then every project panel label has three parts joined by " · "
    And the first part of every project panel label is the name of the panel's own chapter
    And the second part of every project panel label is one of "<where>"
    And the third part of every project panel label is a four-digit year, or two such years joined by an en dash with the first earlier than the second

    Examples:
      | language | where                                                               |
      | Spanish  | CED, CEFI, CEFAU, Proyecto propio, Negocio propio, Negocio familiar |
      | English  | CED, CEFI, CEFAU, My own project, My own business, Family business  |

  # The label text and its colour agree: each label takes the colour of the chapter it names, Turnero del CED now in UNLP (R4, R31).
  @s5 @s18 @s23
  # Panel format 4
  Scenario: Panel format 4
    Given I open the portfolio with no stored language
    Then the <panel> panel's label has the colour of the <chapter> chapter

    Examples:
      | panel                      | chapter     |
      | bdd-pipeline               | Software    |
      | Tareas Hogar               | Software    |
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

  # With no label on the education and contact panels, the progress bar takes the theme accent there (R4).
  @s5
  # Panel format 7
  Scenario: Panel format 7
    Given I open the portfolio with no stored language
    When the <panel> panel comes into view
    Then the progress bar takes the theme accent

    Examples:
      | panel     |
      | education |
      | contact   |

  # The education and contact panels keep their titles; only their labels go (R31).
  @s24
  # Panel format 8
  Scenario: Panel format 8
    Given I open the portfolio in <language>
    Then the <panel> panel's title reads "<title>"

    Examples:
      | language | panel     | title                                  |
      | Spanish  | education | Aprendizajes que me trajeron hasta acá |
      | English  | education | The learning that brought me here      |
      | Spanish  | contact   | Hablemos                               |
      | English  | contact   | Let's talk                             |

  # The skills panel keeps "CON QUÉ TRABAJO" as its title: its only heading, which names the section (R31, R10).
  @s24
  # Panel format 9
  Scenario: Panel format 9
    Given I open the portfolio with no stored language
    Then the skills panel has one heading and takes its accessible name from it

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

  # The facts of the former place and note lines live in the leads; each union is spelled out in its own panel's lead, in English as a "Student Union" (R31).
  @s22
  # Panel format 11
  Scenario: Panel format 11
    Given I open the portfolio in <language>
    Then the <panel> panel's lead names "<fact>"

    Examples:
      | language | panel              | fact                                                       |
      | Spanish  | Turnero del CED    | Centro de Estudiantes de Derecho (CED)                     |
      | Spanish  | Turnero del CED    | producción                                                 |
      | English  | Turnero del CED    | Law School Student Union (CED)                             |
      | English  | Turnero del CED    | production                                                 |
      | Spanish  | Tareas Hogar       | evidencia                                                  |
      | Spanish  | Tareas Hogar       | TDAH                                                       |
      | Spanish  | Tareas Hogar       | autismo                                                    |
      | Spanish  | Tareas Hogar       | altas capacidades                                          |
      | Spanish  | Tareas Hogar       | AGPL-3.0                                                   |
      | English  | Tareas Hogar       | evidence                                                   |
      | English  | Tareas Hogar       | ADHD                                                       |
      | English  | Tareas Hogar       | autism                                                     |
      | English  | Tareas Hogar       | giftedness                                                 |
      | English  | Tareas Hogar       | AGPL-3.0                                                   |
      | Spanish  | Germinator         | distribuida                                                |
      | Spanish  | Germinator         | Edge + IoT                                                 |
      | English  | Germinator         | distributed                                                |
      | English  | Germinator         | Edge + IoT                                                 |
      | Spanish  | reiBOT             | Centro de Estudiantes de la Facultad de Informática (CEFI) |
      | English  | reiBOT             | Computer Science School Student Union (CEFI)               |
      | Spanish  | Cinema CEFI        | Centro de Estudiantes de la Facultad de Informática (CEFI) |
      | Spanish  | Cinema CEFI        | Sala CEFI                                                  |
      | English  | Cinema CEFI        | Computer Science School Student Union (CEFI)               |
      | English  | Cinema CEFI        | CEFI room                                                  |
      | Spanish  | Curso Inicial 2022 | Centro de Estudiantes de la Facultad de Informática (CEFI) |
      | English  | Curso Inicial 2022 | Computer Science School Student Union (CEFI)               |
      | Spanish  | Restobar Friends   | La Plata                                                   |
      | English  | Restobar Friends   | La Plata                                                   |
