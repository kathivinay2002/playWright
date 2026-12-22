@area
Feature: Describe the behavior under test

  Scenario Outline: Describe the expected behavior
    Given the required starting state "<input>"
    When the user performs the action
    Then the expected outcome is "<expected>"

    Examples:
      | input | expected |
      | value | result   |
