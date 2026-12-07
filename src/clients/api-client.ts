import {
  APIRequestContext,
  APIResponse
} from "@playwright/test";

export class ApiClient {
  constructor(
    private request: APIRequestContext
  ) {}

  async get(
    endpoint: string,
    headers = {}
  ): Promise<APIResponse> {
    return await this.request.get(endpoint, {
      headers
    });
  }

  async post(
    endpoint: string,
    body: object,
    headers = {}
  ): Promise<APIResponse> {
    return await this.request.post(endpoint, {
      data: body,
      headers
    });
  }

  async put(
    endpoint: string,
    body: object,
    headers = {}
  ): Promise<APIResponse> {
    return await this.request.put(endpoint, {
      data: body,
      headers
    });
  }

  async delete(
    endpoint: string,
    headers = {}
  ): Promise<APIResponse> {
    return await this.request.delete(endpoint, {
      headers
    });
  }
}