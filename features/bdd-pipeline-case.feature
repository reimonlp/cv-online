# mutation-stamp: sha256=e7e56e060d8cc2e3803148a7b902bd601714adfcb6dd558cd9704f377eb46e76
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-09T02:52:56.139971853Z","feature_name":"bdd-pipeline case","feature_path":"features/bdd-pipeline-case.feature","background_hash":"35e6d9709d145ac4c5e652a13111a6d30bb3b56c9c084698a7b243f23a672c22","implementation_hash":"sha256:e7a504972900a07495267c282c7366838ca9a2e3ebfc91b248cbe5003c7acc22","scenarios":[{"index":1,"name":"bdd-pipeline case 2","scenario_hash":"212683cea738bbc00084b2f11a382a394f9858f5e9cce4a3f852b4963cb66c0b","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:52:56.139971853Z"},{"index":3,"name":"bdd-pipeline case 4","scenario_hash":"cd3a4b0b246fd7da2a90cb53f732ea4fe271f1fcca124fdee80d1fca95e2f61c","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-09T02:52:56.139971853Z"}]}
# acceptance-mutation-manifest-end

Feature: bdd-pipeline case

  Background:
    Given I open the portfolio with no stored language

  # The first paint shows the finished case, every row green (§3, §5).
  @s15 @s17
  # bdd-pipeline case 1
  Scenario: bdd-pipeline case 1
    Then the bdd-pipeline case is finished
    And every row of the bdd-pipeline case is green

  # Rows run specify roles, my approval of the scenarios, build roles, then the final review and merge (R22).
  @s10
  # bdd-pipeline case 2
  Scenario: bdd-pipeline case 2
    Then row <position> of the bdd-pipeline case is <row>

    Examples:
      | position | row                          |
      | 1        | analyst                      |
      | 2        | spec-writer                  |
      | 3        | gherkin-writer               |
      | 4        | my approval of the scenarios |
      | 5        | core                         |
      | 6        | acceptance                   |
      | 7        | ui                           |
      | 8        | cleaner                      |
      | 9        | architect                    |
      | 10       | hardener                     |
      | 11       | qa                           |
      | 12       | final review and merge       |

  # Played through, the case keeps the pipeline's rules and ends all green (R22).
  @s10 @s17
  # bdd-pipeline case 3
  Scenario: bdd-pipeline case 3
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays to its end
    Then no row started before every row above it passed
    And no gate passed work it had not just checked
    And a stronger model took over only after a row's second failed gate
    And every row of the bdd-pipeline case is green

  # The case plays only while at least about a third of the panel is on screen (R22).
  @s10 @s17
  # bdd-pipeline case 4
  Scenario: bdd-pipeline case 4
    When <share> of the bdd-pipeline panel comes on screen
    Then the bdd-pipeline case is <state>

    Examples:
      | share   | state    |
      | half    | playing  |
      | a tenth | finished |

  # The case starts over from its first step every time the panel comes back into view (R22).
  @s10
  # bdd-pipeline case 5
  Scenario: bdd-pipeline case 5
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays 5 steps
    And the bdd-pipeline panel leaves the screen
    And half of the bdd-pipeline panel comes on screen
    Then the bdd-pipeline case is at its first step

  # The case holds the finished case before starting again (R22).
  @s10
  # bdd-pipeline case 6
  Scenario: bdd-pipeline case 6
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays to its end
    Then the bdd-pipeline case holds the finished case before it starts over at its first step

  # Print shows the finished case (§5).
  @s17
  # bdd-pipeline case 7
  Scenario: bdd-pipeline case 7
    When half of the bdd-pipeline panel comes on screen
    And the bdd-pipeline case plays 5 steps
    And I print the portfolio
    Then the bdd-pipeline case is finished

  # Screen readers get the same case as text; the drawing and the narration line are hidden from them (§3).
  @s15
  # bdd-pipeline case 8
  Scenario: bdd-pipeline case 8
    Then screen readers get every gate result of the bdd-pipeline case as text, in order
    And the bdd-pipeline case drawing and its narration line are hidden from screen readers
