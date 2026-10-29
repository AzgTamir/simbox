Feature: Racks
  Rack items show only their name. Clicking one opens its details.

  Background:
    Given I am signed in
    And I go to "Sites & racks"

  Scenario: Rack items show only their name; the model is in the details
    Then rack "R01" shows item names only
    When I click "sim-atlas-03" in rack "R01"
    Then the details show the hardware model "Dell PowerEdge R650"

  Scenario: The details say where the item is
    When I click "sim-atlas-03" in rack "R01"
    Then the details show it is at "R01 · U33"
