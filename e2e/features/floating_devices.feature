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
