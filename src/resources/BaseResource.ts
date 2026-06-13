import type { ListOptions, RequestOptions } from '../types/common';
import type { HttpClient } from '../support/HttpClient';
import type { FiscaloResponse } from '../support/Response';

export abstract class BaseResource {
  public constructor(protected readonly httpClient: HttpClient) {}

  protected request<TJson>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, options: {
    query?: ListOptions;
    json?: unknown;
    accept?: string;
    request?: RequestOptions | undefined;
  } = {}): Promise<FiscaloResponse<TJson>> {
    const requestOptions: {
      method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
      path: string;
      query?: ListOptions;
      json?: unknown;
      accept?: string;
      idempotencyKey?: string;
      signal?: AbortSignal;
    } = {
      method,
      path,
    };

    if (options.query !== undefined) {
      requestOptions.query = options.query;
    }

    if (options.json !== undefined) {
      requestOptions.json = options.json;
    }

    if (options.accept !== undefined) {
      requestOptions.accept = options.accept;
    }

    if (options.request?.idempotencyKey !== undefined) {
      requestOptions.idempotencyKey = options.request.idempotencyKey;
    }

    if (options.request?.signal !== undefined) {
      requestOptions.signal = options.request.signal;
    }

    return this.httpClient.request<TJson>(requestOptions);
  }
}
