Feature: Side menu
  The menu stays put while the page scrolls, and folds down to icons.

  Background:
    Given I am signed in

  Scenario: The menu stays in view while the page scrolls
    When I go to "Sites & racks"
    And I scroll the page to the bottom
    Then the side menu is still in view

  Scenario: The menu collapses to icons and opens again
    When I collapse the side menu
    Then the side menu shows icons only
    When I expand the side menu
    Then the side menu shows labels

  Scenario: The collapsed menu is remembered
    When I collapse the side menu
    And I reload SimBox
    Then the side menu shows icons only
