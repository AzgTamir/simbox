Feature: Screens never name roles
  No roles next to the user, no "needs SysAdmin". Only the Permissions page shows roles.

  Background:
    Given I am signed in

  Scenario Outline: <page> names no roles
    When I go to "<page>"
    Then the screen names no roles
    And the top bar shows no roles

    Examples:
      | page             |
      | Dashboard        |
      | Sites & racks    |
      | Floating devices |
      | Search           |
      | Hardware models  |
