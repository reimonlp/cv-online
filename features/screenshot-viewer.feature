# mutation-stamp: sha256=c7e77192fa4a3218bad6b709c17b38db9e33a6b10c8e4db98cb6051586440fd2
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T22:09:48.127666137Z","feature_name":"Screenshot viewer","feature_path":"features/screenshot-viewer.feature","background_hash":"35e6d9709d145ac4c5e652a13111a6d30bb3b56c9c084698a7b243f23a672c22","implementation_hash":"sha256:9b963e87edec9a704a793b20989ccd1c4b1a3568e0c3fcf4ae87405a6d07be18","scenarios":[{"index":0,"name":"Screenshot viewer 1","scenario_hash":"19f65c5fc0b5b96a626ec82998fcaa006b4ae199fe6e44a03f1cab5d896c9822","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:09:48.127666137Z"},{"index":19,"name":"Screenshot viewer 20","scenario_hash":"71fd0931135fb7691856fdd89fd41e4ae57c77d3c757f09701f43da2a93c863c","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:09:48.127666137Z"},{"index":14,"name":"Screenshot viewer 15","scenario_hash":"d0857ef101120daf2dafb6eea0f14687bc845e93fde0613b6d301b110c2921b7","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:21:28.543858488Z"},{"index":18,"name":"Screenshot viewer 19","scenario_hash":"5b7073a4f8ed6d736ae275818b1a216f66418a336344d440d3fe656bb0c74449","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-09T15:21:28.543858488Z"}]}
# acceptance-mutation-manifest-end

Feature: Screenshot viewer

  # A file the page asks for arrives at once, unless the scenario says it has not arrived yet;
  # it then arrives, or fails to load, only when the scenario says so (R17).

  Background:
    Given I open the portfolio with no stored language

  # Activating a screenshot opens it fitted in the full-screen viewer, focus on ×, with its caption or else its description (R17, §5, §6).
  @s5 @s16 @s18
  # Screenshot viewer 1
  Scenario: Screenshot viewer 1
    When I activate the screenshot "<screenshot>"
    Then the viewer is open with the largest file of "<screenshot>" at 1x
    And focus is on the viewer's × button
    And the viewer shows the title "<title>"
    And the viewer shows the hint "Rueda, pellizco o doble toque para acercar · arrastrá para moverte"
    And the viewer's buttons are labelled "Alejar", "Acercar" and "Cerrar"

    Examples:
      | screenshot                                                                                           | title                                                                                                |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima                                | Pendientes · sin culpa                                                                               |
      | Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior            | Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior            |
      | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3 | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3 |

  # The viewer speaks the page language (R17).
  @s5 @s18
  # Screenshot viewer 2
  Scenario: Screenshot viewer 2
    When I activate the language toggle
    And I activate the screenshot "Pending list with guilt-free dates, first step and minimum version"
    Then the viewer shows the title "Pending · no guilt"
    And the viewer shows the hint "Wheel, pinch or double tap to zoom · drag to move"
    And the viewer's buttons are labelled "Zoom out", "Zoom in" and "Close"

  # The + and - keys zoom from 1x up to 4x and back, never beyond (R17).
  @s5
  # Screenshot viewer 3
  Scenario: Screenshot viewer 3
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key until the zoom stops changing
    Then the viewer's zoom is 4x
    When I press the "-" key until the zoom stops changing
    Then the viewer's zoom is 1x

  # One press of + zooms in and one press of - zooms back out (R17).
  @s5
  # Screenshot viewer 4
  Scenario: Screenshot viewer 4
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    Then the viewer's zoom is between 1x and 4x
    When I press the "-" key
    Then the viewer's zoom is 1x

  # The viewer's + button zooms in and its − button zooms back out (R17, §6).
  @s5 @s18
  # Screenshot viewer 5
  Scenario: Screenshot viewer 5
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I activate the viewer's "+" button
    Then the viewer's zoom is between 1x and 4x
    When I activate the viewer's "−" button
    Then the viewer's zoom is 1x

  # The 0 key fits the screenshot back (R17).
  @s5
  # Screenshot viewer 6
  Scenario: Screenshot viewer 6
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    And I press the "0" key
    Then the viewer's zoom is 1x

  # A double click zooms in, and another fits the screenshot back (R17).
  @s5
  # Screenshot viewer 7
  Scenario: Screenshot viewer 7
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I double click the screenshot
    Then the viewer's zoom is between 1x and 4x
    When I double click the screenshot
    Then the viewer's zoom is 1x

  # The × button and Escape close the viewer, and focus returns to the screenshot that opened it (R17, §5).
  @s5 @s16
  # Screenshot viewer 8
  Scenario: Screenshot viewer 8
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I activate the viewer's "×" button
    Then the viewer is closed
    And focus is on the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "Escape" key
    Then the viewer is closed
    And focus is on the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"

  # A tap beside the fitted screenshot closes the viewer, and focus returns to the screenshot (R17, §5).
  @s5 @s16
  # Screenshot viewer 9
  Scenario: Screenshot viewer 9
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I tap beside the screenshot
    Then the viewer is closed
    And focus is on the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"

  # While zoomed in, a tap beside the screenshot belongs to panning and does not close the viewer (R17).
  @s5
  # Screenshot viewer 10
  Scenario: Screenshot viewer 10
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    And I tap beside the screenshot
    Then the viewer is still open
    And the viewer's zoom is between 1x and 4x

  # Opening another screenshot right after closing one shows only the new one, with its thumbnail while its largest file downloads (R17).
  @s1 @s3
  # Screenshot viewer 11
  Scenario: Screenshot viewer 11
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    And the largest file of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    And I press the "Escape" key
    And I activate the screenshot "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3"
    Then the viewer shows the thumbnail of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3"
    And the viewer has shown nothing but the thumbnail of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3" since it opened

  # A late largest file of the previous screenshot never replaces the one just opened (R17).
  @s1
  # Screenshot viewer 12
  Scenario: Screenshot viewer 12
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    And the largest file of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "Escape" key
    And I activate the screenshot "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3"
    And the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    Then the viewer shows the thumbnail of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3"
    And the viewer has shown nothing but the thumbnail of "Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3" since it opened

  # Reopening the same screenshot while its largest file downloads shows only that screenshot (R17).
  @s1
  # Screenshot viewer 13
  Scenario: Screenshot viewer 13
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "Escape" key
    And I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    Then the viewer shows the thumbnail of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the viewer has shown nothing but the thumbnail of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" since it opened

  # The viewer does not wait for the largest file: it opens fitted with focus on ×, caption and hint, and closes the usual ways (R17).
  @s2
  # Screenshot viewer 14
  Scenario: Screenshot viewer 14
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    Then the viewer's zoom is 1x
    And focus is on the viewer's × button
    And the viewer shows the title "Pendientes · sin culpa"
    And the viewer shows the hint "Rueda, pellizco o doble toque para acercar · arrastrá para moverte"
    When I activate the viewer's "×" button
    Then the viewer is closed
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "Escape" key
    Then the viewer is closed
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I tap beside the screenshot
    Then the viewer is closed

  # The thumbnail shows at the size of the largest file, which then replaces it in place with no fade, animation or move (R17).
  @s3
  # Screenshot viewer 15
  Scenario: Screenshot viewer 15
    Given the largest file of "<screenshot>" has not arrived yet
    When I activate the screenshot "<screenshot>"
    Then the viewer shows the thumbnail of "<screenshot>"
    And the viewer's screenshot has the size of the largest file of "<screenshot>"
    When the largest file of "<screenshot>" arrives
    Then the viewer shows the largest file of "<screenshot>"
    And the viewer's screenshot has the size of the largest file of "<screenshot>"
    And the change of file had no fade, animation or move

    Examples:
      | screenshot                                                                                |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima                     |
      | Clima en vivo: temperatura, humedad, VPD y gráfico                                        |
      | Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior |

  # A screenshot whose largest file already loaded in this visit opens with it at once (R17).
  @s4 @s1
  # Screenshot viewer 16
  Scenario: Screenshot viewer 16
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    And I press the "Escape" key
    And I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    Then the viewer is open with the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" at 1x
    And the viewer has shown nothing but the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" since it opened

  # If the largest file fails to load, the thumbnail stays with no notice and the viewer works the same (R17).
  @s5
  # Screenshot viewer 17
  Scenario: Screenshot viewer 17
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" fails to load
    Then the viewer shows the thumbnail of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the viewer's screenshot has the size of the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the viewer shows no notice
    When I press the "+" key
    Then the viewer's zoom is between 1x and 4x
    When I press the "Escape" key
    Then the viewer is closed

  # Zoom works while the largest file downloads and is kept when it arrives (R17).
  @s6
  # Screenshot viewer 18
  Scenario: Screenshot viewer 18
    Given the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    Then the viewer's zoom is between 1x and 4x
    When the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    Then the viewer shows the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the viewer's zoom and position are as they were before the largest file arrived

  # With neither file loaded the viewer shows no image, only caption, hint and buttons, until the first file arrives; the largest file wins (R17).
  @s7
  # Screenshot viewer 19
  Scenario: Screenshot viewer 19
    Given the thumbnail of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    And the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" has not arrived yet
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    Then the viewer shows no image
    And the viewer shows the title "Pendientes · sin culpa"
    And the viewer shows the hint "Rueda, pellizco o doble toque para acercar · arrastrá para moverte"
    And the viewer's buttons are labelled "Alejar", "Acercar" and "Cerrar"
    When the <first_file> of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    Then the viewer shows the <first_file> of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And the viewer's screenshot has the size of the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    When the <second_file> of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima" arrives
    Then the viewer shows the largest file of "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"

    Examples:
      | first_file   | second_file  |
      | thumbnail    | largest file |
      | largest file | thumbnail    |

  # The viewer's label and its screenshot's description are the screenshot's from the first instant and do not change with the file (R17).
  @s8
  # Screenshot viewer 20
  Scenario: Screenshot viewer 20
    Given the largest file of "<screenshot>" has not arrived yet
    When I activate the screenshot "<screenshot>"
    Then the viewer's label and its screenshot's description are "<screenshot>"
    When the largest file of "<screenshot>" arrives
    Then the viewer's label and its screenshot's description are "<screenshot>"

    Examples:
      | screenshot                                                                                           |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima                                |
      | Horarios del Curso Inicial 2022: búsqueda de Comisiones M6A a M10A y el mes completo, del 1/2 al 4/3 |
