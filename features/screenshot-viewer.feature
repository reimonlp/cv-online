# mutation-stamp: sha256=e6062214e689d2765ff6f774c0feb6b9b3e9d4d3a122f1f3e9b60bd1d6df5e97
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T02:48:49.460733104Z","feature_name":"Screenshot viewer","feature_path":"features/screenshot-viewer.feature","background_hash":"35e6d9709d145ac4c5e652a13111a6d30bb3b56c9c084698a7b243f23a672c22","implementation_hash":"sha256:e5750305dcf325bae9bded5e1edd2b8e84731e5eb973cfccc12a1708dd3ace06","scenarios":[{"index":0,"name":"Screenshot viewer 1","scenario_hash":"ce6066a0a661cd131635826be9219a2414e8d2b94368b7a43088a907c7de838f","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:48:49.460733104Z"}]}
# acceptance-mutation-manifest-end

Feature: Screenshot viewer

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
      | screenshot                                                                               | title                                                                                    |
      | Lista de pendientes con fecha sin culpa, primer paso y versión mínima                    | Pendientes · sin culpa                                                                   |
      | Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior | Resultados de la semana: porcentaje de cada película y podio de esta semana y la anterior |
      | Grilla de horarios de una comisión                                                       | Grilla de horarios de una comisión                                                       |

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
