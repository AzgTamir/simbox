Feature: Tags
  Devices and switches can get a tag that doesn't exist yet.

  Background:
    Given I am signed in

  Scenario Outline: Giving a <kind> a new tag
    When I edit "<item>"
    And I add the new tag "<tag>"
    And I save
    Then "<item>" has the tag "<tag>"

    Examples:
      | kind   | item         | tag   |
      | device | sim-atlas-03 | rma   |
      | switch | mk-3f-01     | spare |
