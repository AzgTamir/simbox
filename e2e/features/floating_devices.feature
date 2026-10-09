Feature: Floating devices
  Devices with no rack and no office switch have their own page.

  Background:
    Given I am signed in
    And I go to "Floating devices"

  Scenario: Floating devices are listed on their own page
    Then I see the page "Floating devices"
    And the floating devices include
      | name         |
      | sim-atlas-05 |
      | sim-bor-07   |

  Scenario: Putting a floating device in a rack
    When I put "sim-atlas-05" in a rack
    Then the tray holds "sim-atlas-05"
    When I drag the tray device to U38 in rack "R01"
    Then I see "sim-atlas-05 moved to R01 U38"
    And "sim-atlas-05" is not floating any more
