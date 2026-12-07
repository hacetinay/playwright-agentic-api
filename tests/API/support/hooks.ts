import {
  Before,
  After
} from "@cucumber/cucumber";

import {
  request,
  APIRequestContext
} from "@playwright/test";

import { CustomWorld } from "./world";
import { environment } from "../../../src/config/environment";
import { ApiClient } from "../../../src/clients/api-client";

Before(async function (this: CustomWorld) {

  this.request = await request.newContext({
    baseURL: environment.baseUrl,
    extraHTTPHeaders: {
      "Content-Type": "application/json"
    }
  });

  this.apiClient = new ApiClient(this.request);
});

After(async function (this: CustomWorld) {

  await this.request?.dispose();

});