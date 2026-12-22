@iconma
Feature: ICONMA About Us navigation

  Scenario Outline: Open a page from the homepage
    When I click the homepage card named "<cardName>"
    Then the URL path is "<expectedPath>"
    And I see a heading named "<expectedHeading>"

    Examples:
      | cardName | expectedPath | expectedHeading |
      | About Us | /aboutus     | About Us        |

  Scenario Outline: Open a page from the homepage failed scenario
    When I click the homepage card named "<cardName>"
    Then the URL path is "<expectedPath>"
    And I see a heading named "<expectedHeading>"

    Examples:
      | cardName | expectedPath | expectedHeading |
      | About Us | /aboutus     | AboutUs         |
