import {
  setWorldConstructor,
  World
} from "@cucumber/cucumber";

import {
  APIRequestContext,
  APIResponse
} from "@playwright/test";

import { ApiClient } from "../../../src/clients/api-client";

export class CustomWorld extends World {
  request!: APIRequestContext;
  apiClient!: ApiClient;
  response!: APIResponse;
  responseBody: any;

  endpoint!: string;
  requestBody: any;

  constructor(options: any) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);