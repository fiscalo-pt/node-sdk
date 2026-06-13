import { FiscaloClient } from '../src/index';
import type { HandlerRequest, HandlerResponse, HttpHandler } from '../src/index';

export function makeClient(handler: HttpHandler): FiscaloClient {
  return new FiscaloClient(
    {
      apiKey: 'fisc_test_node_sdk_123',
      baseUrl: 'https://api.fiscalo.pt/v1',
      timeout: 30_000,
    },
    handler,
  );
}

export function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): HandlerResponse {
  return {
    status,
    headers: {
      'content-type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  };
}

export type CapturedRequest = HandlerRequest;
