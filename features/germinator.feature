Feature: Germinator

  # The six phone captures show at once and never alternate, fade or pause, with or without reduced motion (R21, R23).
  @s9 @s11
  # Germinator 1
  Scenario: Germinator 1
    Given reduced motion is <reduced motion>
    And I open the portfolio with no stored language
    Then the Germinator panel shows its six phone captures at once
    And no Germinator capture alternates, fades or pauses

    Examples:
      | reduced motion |
      | off            |
      | on             |

  # All six captures are screenshot buttons, reached with Tab in reading order, each opening the viewer (R23).
  @s11
  # Germinator 2
  Scenario: Germinator 2
    Given I open the portfolio with no stored language
    Then Germinator capture <position> in Tab order is the screenshot "<screenshot>"
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x

    Examples:
      | position | screenshot                                         |
      | 1        | Clima en vivo: temperatura, humedad, VPD y gráfico |
      | 2        | Macetas activas con etapa y trasplante             |
      | 3        | Consumo eléctrico: gasto, proyección y equipos     |
      | 4        | Asesor con Gemini: consultas sobre plantas y clima |
      | 5        | Historial de cambios con botones de revertir       |
      | 6        | Historial de plantas: descartadas y cosechadas     |

  # The six captures show still at every screen size (R23).
  @s11
  # Germinator 3
  Scenario: Germinator 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the Germinator panel shows its six phone captures at once

    Examples:
      | size      |
      | 360x640   |
      | 390x844   |
      | 768x1024  |
      | 1024x768  |
      | 1280x720  |
      | 1366x768  |
      | 1440x900  |
      | 1920x1080 |
      | 844x390   |

  # In print all six captures print (R23).
  @s11
  # Germinator 4
  Scenario: Germinator 4
    Given I open the portfolio with no stored language
    When I print the portfolio
    Then the six Germinator captures are printed
