Feature: API errors
  An error says what went wrong in plain words, keeps your work, and has details for support.

  Background:
    Given I am signed in

  Scenario: A refusal from the API shows inside the form
    When I edit "sim-atlas-01"
    And I set the project to "Borealis"
    And I save
    Then the form shows the error "Only the owner can release a private device from its project."
    And the form is still open
    When I open the error details
    Then the error details show "PRIVATE_DEVICE"

  Scenario: A failed move shows a red message and the device stays put
    Given I open "sim-atlas-03"
    And the next API call fails with "409"
    When I take it out of its rack
    Then I see the error "Someone changed this a moment ago."
    And "sim-atlas-03" is at "R01 · U33"

  Scenario: A page that can't load offers Try again
    Given the next API call fails with "500"
    When I go to "Hardware models"
    Then I see the error page "Couldn't load hardware models"
    When I try again
    Then I see the page "Hardware models"

  Scenario: The server can't be reached
    Given the next API call fails with "no response"
    When I go to "Dashboard"
    Then I see the error page "Couldn't load the dashboard"

  Scenario: An ended session goes to sign-in, then back to the same page
    Given the next API call fails with "401"
    When I go to "Dashboard"
    Then I see the sign-in page
    And the sign-in page says "Your session ended. Sign in again."
    When I sign in
    Then I see the page "Dashboard"
