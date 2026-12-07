import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { environment } from "../../../src/config/environment";

When("user sends GET request to {string}", async function (this: CustomWorld, endpoint: string) {
  console.log(`\nRequest: GET ${new URL(endpoint, environment.baseUrl).href}`);
  console.log("Request body: (none)");
  this.response = await this.apiClient.get(endpoint);
  console.log(`Response status: ${this.response.status()}`);
  console.log("Response body:", await this.response.text());
  this.responseBody = await this.response.json();
});

When(
  "user sends POST request to {string} with body:",
  async function (this: CustomWorld, endpoint: string, body: string) {
    this.endpoint = endpoint;
    this.requestBody = JSON.parse(body);

    console.log(`\nRequest: POST ${new URL(endpoint, environment.baseUrl).href}`);
    console.log("Request body:", JSON.stringify(this.requestBody));

    this.response = await this.apiClient.post(endpoint, this.requestBody);
    console.log(`Response status: ${this.response.status()}`);
    console.log("Response body:", await this.response.text());
    this.responseBody = await this.response.json();
  }
);

Then("response status code should be {int}", async function (this: CustomWorld, statusCode: number) {
  expect(this.response.status()).toBe(statusCode);
});

Then("response body should not be empty", async function (this: CustomWorld) {
  expect(this.responseBody).toBeTruthy();
});

Then("response body should contain the created Spartan", async function (this: CustomWorld) {
  expect(this.responseBody).toMatchObject({
    data: {
      name: this.requestBody.name,
      gender: this.requestBody.gender,
      phone: this.requestBody.phone
    }
  });
});