@playwright-docs
Feature: Playwright documentation

  Scenario Outline: Check a page title
    Given I open "<url>"
    Then the page title contains "<expectedTitle>"

    Examples:
      | url            | expectedTitle |
      | playwrightDocs | Playwright    |

  Scenario Outline: Open the getting started guide
    Given I open "<url>"
    When I click the link named "<linkName>"
    Then I see a heading named "<expectedHeading>"

    Examples:
      | url            | linkName    | expectedHeading |
      | playwrightDocs | Get started | Installation    |

  Scenario Outline: Open the getting started guide - failed scenario
    Given I open "<url>"
    When I click the link named "<linkName>"
    Then I see a heading named "<expectedHeading>"

    Examples:
      | url            | linkName    | expectedHeading |
      | playwrightDocs | Get started | failed          |