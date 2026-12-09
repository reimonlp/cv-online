# mutation-stamp: sha256=0815842d3c36751f1ff5bced7615f96e32114cd42b75c5a51adbe9b25ab4c0ef
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T02:41:22.725533177Z","feature_name":"Motion","feature_path":"features/motion.feature","background_hash":"cb0386b304abd5ba68757161958a5d9fa283fece5e8c98ce24b6e5145f37acf2","implementation_hash":"sha256:8ae4b27bac5727e2128b0181567d4e6094ac7a646e754934a55b0e11c27e86cc","scenarios":[{"index":0,"name":"Motion 1","scenario_hash":"d76f22c0d3fc25a386adceedd8a6d620ebc2b767d165cf6f9e001e4c01dd02a9","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:41:22.725533177Z"}]}
# acceptance-mutation-manifest-end

Feature: Motion

  Background:
    Given reduced motion is on
    And I open the portfolio with no stored language

  # With reduced motion nothing moves on its own (R21).
  @s9
  # Motion 1
  Scenario: Motion 1
    Then the <piece> stands still

    Examples:
      | piece                                  |
      | fan                                    |
      | NAS disk light                         |
      | golden diagonal                        |
      | plus on the golden diagonal            |
      | gate pulse of the bdd-pipeline case    |

  # With reduced motion the bdd-pipeline case shows finished, even with its panel on screen (R21, §5).
  @s9 @s17
  # Motion 2
  Scenario: Motion 2
    When half of the bdd-pipeline panel comes on screen
    Then the bdd-pipeline case is finished

  # With reduced motion the viewer zooms without a transition (R21).
  @s9
  # Motion 3
  Scenario: Motion 3
    When I activate the screenshot "Lista de pendientes con fecha sin culpa, primer paso y versión mínima"
    And I press the "+" key
    Then the viewer's zoom changes without a transition
