# mutation-stamp: sha256=26802525bbc08b0f9a875863c287f2146056c420b5595684a2920d33133a4959
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-10T22:09:31.297711964Z","feature_name":"Restobar panel","feature_path":"features/restobar-panel.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:d14a88530f176bec93e8a45ec275e568c8dc0f493f55afd852c36126c64444bb","scenarios":[{"index":0,"name":"Restobar panel 1","scenario_hash":"734b78aeaa8fd7ec80ca49282c5ab6c5e94de38fb601b54c7139b3462ccb71b9","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:09:31.297711964Z"},{"index":2,"name":"Restobar panel 3","scenario_hash":"468a69b13b6d1eca7a69bf4911156515370f56c185809cdf5ea2408f07c182cd","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-10T22:09:31.297711964Z"}]}
# acceptance-mutation-manifest-end

Feature: Restobar panel

  # Beside the copy, the panel carries its five areas of work as chips; the "Música" chip left it (R38, R58).
  @s46 @s84
  # Restobar panel 1
  Scenario: Restobar panel 1
    Given I open the portfolio in <language>
    Then the Restobar Friends chips read, in order, "<chips>"

    Examples:
      | language | chips                                                    |
      | Spanish  | Servicio, Cocina, Barra, Sonido en vivo, Soporte técnico |
      | English  | Service, Kitchen, Bar, Live sound, Tech support          |

  # The photo is the protagonist and the panel's only image, framed beside the copy: an image, not a background, decorative and not enlarged; the two prints of the show night left the site (R38, R17, R58).
  @s47 @s84
  # Restobar panel 2
  Scenario: Restobar panel 2
    Given I open the portfolio with no stored language
    Then the Restobar Friends photo is an image with an empty text alternative, not a background
    And the Restobar Friends photo is not a button that enlarges it
    And the Restobar Friends photo is the panel's only image

  # Nothing of the panel drops, at any size (R38, R24).
  @s84
  # Restobar panel 3
  Scenario: Restobar panel 3
    Given the screen is <size>
    And I open the portfolio with no stored language
    Then the <piece> is shown

    Examples:
      | size     | piece                  |
      | 360x640  | Restobar Friends photo |
      | 360x640  | Restobar Friends chips |
      | 360x640  | Restobar Friends lead  |
      | 768x1024 | Restobar Friends photo |
      | 1440x900 | Restobar Friends chips |
