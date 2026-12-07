@spartan-post
Feature: Spartan API - Create Spartans

  Scenario: Verify user can create a Spartan
    When user sends POST request to "/api/v2/spartans" with body:
      """
      {
        "name": "Test Spartan",
        "gender": "Male",
        "phone": "1234567890"
      }
      """
    Then response status code should be 201
    And response body should contain the created Spartan
