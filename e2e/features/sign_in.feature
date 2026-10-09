Feature: Sign in
  Nothing in SimBox shows before you sign in.

  Scenario: The sign-in page comes first
    When I open SimBox
    Then I see the sign-in page
    And I don't see the side menu

  Scenario: A wrong username or password is refused
    When I open SimBox
    And I sign in as "nobody.here" with password "wrong-password"
    Then signing in fails with "Wrong username or password."
    And I don't see the side menu

  Scenario: The top bar shows my name, never my roles
    Given I am signed in
    Then the top bar shows my name
    And the top bar shows no roles

  Scenario: Signing out
    Given I am signed in
    When I sign out
    Then I see the sign-in page
    And the sign-in page says "You're signed out."
