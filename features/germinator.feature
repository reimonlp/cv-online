# mutation-stamp: sha256=35d7ffb4904023b27e716e57eb3d2f93f1fec86a62677dd07b3b64efacccebbb
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T15:21:02.874149945Z","feature_name":"Germinator","feature_path":"features/germinator.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:fdb86b7bfecfb679650ab3e317841d0e4f064f20ef6377c05345e1132a1222d1","scenarios":[{"index":0,"name":"Germinator 1","scenario_hash":"5415afa425452a4ac5f7f9496c65917d7144584d162035c4fa3cf73f3377369b","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:21:02.874149945Z"},{"index":1,"name":"Germinator 2","scenario_hash":"5add294d4b90533cd70d904411753157b3b5c037b0e93bec459f0f74541427ec","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:21:02.874149945Z"},{"index":2,"name":"Germinator 3","scenario_hash":"f81b0fc394b533a598e93a587aa94c5c5d3e895a30d8a224f897e62b78470498","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:21:02.874149945Z"}]}
# acceptance-mutation-manifest-end

Feature: Germinator

  # The six phone captures show at once and never alternate, fade or pause, with or without reduced motion (R21, R23).
  @s9 @s11
  # Germinator 1
  Scenario: Germinator 1
    Given reduced motion is <reduced_motion>
    And I open the portfolio with no stored language
    Then the Germinator panel shows its six phone captures at once
    And no Germinator capture alternates, fades or pauses

    Examples:
      | reduced_motion |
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
