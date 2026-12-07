@spartan-get
Feature: Spartan API - Get Spartans

  Scenario: Verify user can retrieve all Spartans
    When user sends GET request to "/api/v2/spartans"
    Then response status code should be 200
    And response body should not be empty