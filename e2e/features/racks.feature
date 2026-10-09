Feature: Racks
  Rack items show only their name. Moves follow the rack rules.

  Background:
    Given I am signed in
    And I go to "Sites & racks"

  Scenario: Rack items show only their name; the model is in the details
    Then rack "R01" shows item names only
    When I click "sim-atlas-03" in rack "R01"
    Then the details show the hardware model "Dell PowerEdge R650"

  Scenario: Moving a device inside my project's space
    When I drag "sim-atlas-03" to U32 in rack "R01"
    Then I see "sim-atlas-03 moved to R01 U32"
    And "sim-atlas-03" is at "R01 · U32"

  Scenario: Space that isn't assigned to my project is blocked
    When I drag "sim-atlas-03" to U24 in rack "R01"
    Then I see the error "That space isn't assigned to your project."
    And "sim-atlas-03" is at "R01 · U33"

  Scenario: A cabled device can't leave its rack
    When I drag "sim-atlas-01" to U30 in rack "R02"
    Then I see the error "Connected items can't leave their rack."
    And "sim-atlas-01" is at "R01 · U36"
