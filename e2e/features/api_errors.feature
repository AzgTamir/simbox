Feature: API errors
  An error says what went wrong in plain words and offers a way on.

  Background:
    Given I am signed in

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
