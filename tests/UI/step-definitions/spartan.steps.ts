import {
  When,
  Then
} from "@cucumber/cucumber";

import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";

When(
  "user sends GET request to {string}",
  async function (
    this: CustomWorld,
    endpoint: string
  ) {
    this.response =
      await this.apiClient.get(endpoint);

    this.responseBody =
      await this.response.json();
  }
);

Then(
  "response status code should be {int}",
  async function (
    this: CustomWorld,
    statusCode: number
  ) {
    expect(this.response.status()).toBe(statusCode);
  }
);

Then(
  "response body should not be empty",
  async function (this: CustomWorld) {
    expect(this.responseBody).toBeTruthy();
  }
);