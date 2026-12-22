@iconma
Feature: ICONMA About Us

  Scenario Outline: Open a section from the About Us left pane
    Given I launch the ICONMA website
    When I click the homepage card named "About Us"
    And I store the About Us left pane items in individual scenario contexts
    And I click the About Us left pane item "<aboutUsItem>"
    Then the page heading contains the scenario context for "<aboutUsItem>"

    Examples:
      | aboutUsItem |
      | Diversity   |
