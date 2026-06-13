import { FiscaloApiError } from '../exceptions/FiscaloApiError';
import { FiscaloAuthenticationError } from '../exceptions/FiscaloAuthenticationError';
import { FiscaloValidationError } from '../exceptions/FiscaloValidationError';
import type { ErrorResponse, HandlerRequest, HttpHandler, HttpRequestOptions } from '../types/common';
import { FiscaloResponse } from './Response';

export class HttpClient {
  private readonly timeout: number;

  private readonly fetchImplementation: typeof globalThis.fetch;

  public constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string,
    timeout = 30_000,
    fetchImplementation?: typeof globalThis.fetch,
    private readonly handler?: HttpHandler,
  ) {
    this.timeout = timeout;

    if (this.handler === undefined) {
      this.fetchImplementation = fetchImplementation ?? globalThis.fetch;

      if (typeof this.fetchImplementation !== 'function') {
        throw new FiscaloApiError('Global fetch is not available. Provide a fetch implementation explicitly.');
      }
    } else {
      this.fetchImplementation = fetchImplementation ?? globalThis.fetch;
    }
  }

  public async request<TJson = unknown>(options: HttpRequestOptions): Promise<FiscaloResponse<TJson>> {
    const query = options.query ?? {};
    const accept = options.accept ?? 'application/json';
    const url = this.buildUrl(options.path, query);
    const headers: Record<string, string> = {
      accept,
      authorization: `Bearer ${this.apiKey}`,
    };

    if (options.json !== undefined) {
      headers['content-type'] = 'application/json';
    }

    if (options.idempotencyKey !== undefined && options.idempotencyKey !== '') {
      headers['idempotency-key'] = options.idempotencyKey;
    }

    const request: HandlerRequest = {
      method: options.method,
      url,
      headers,
      json: options.json,
      query,
      timeout: this.timeout,
      accept,
    };

    const response = this.handler !== undefined
      ? await this.fromHandler<TJson>(request)
      : await this.sendWithFetch<TJson>(request, options.signal);

    if (response.statusCode >= 400) {
      throw this.exceptionFor(response as FiscaloResponse<ErrorResponse>);
    }

    return response;
  }

  private async fromHandler<TJson>(request: HandlerRequest): Promise<FiscaloResponse<TJson>> {
    const result = await this.handler!(request);

    return this.makeResponse<TJson>(
      result.status,
      result.headers ?? {},
      result.body ?? '',
    );
  }

  private async sendWithFetch<TJson>(request: HandlerRequest, signal?: AbortSignal): Promise<FiscaloResponse<TJson>> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('The Fiscalo SDK request timed out.')), this.timeout);

    try {
      const init: RequestInit = {
        method: request.method,
        headers: request.headers,
        signal: signal ?? controller.signal,
      };

      if (request.json !== undefined) {
        init.body = JSON.stringify(request.json);
      }

      const response = await this.fetchImplementation(request.url, init);

      const body = await response.text();
      const headers: Record<string, string> = {};

      response.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });

      return this.makeResponse<TJson>(response.status, headers, body);
    } catch (error) {
      if (error instanceof FiscaloApiError) {
        throw error;
      }

      throw new FiscaloApiError(error instanceof Error ? error.message : 'The Fiscalo SDK request failed unexpectedly.');
    } finally {
      clearTimeout(timer);
    }
  }

  private makeResponse<TJson>(
    statusCode: number,
    headers: Record<string, string>,
    body: string,
  ): FiscaloResponse<TJson> {
    let parsed: TJson | null = null;

    if (body !== '') {
      try {
        parsed = JSON.parse(body) as TJson;
      } catch {
        parsed = null;
      }
    }

    const normalizedHeaders = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]));

    return new FiscaloResponse<TJson>(statusCode, normalizedHeaders, body, parsed);
  }

  private buildUrl(path: string, query: Record<string, string | number | boolean | null | undefined>): string {
    const url = new URL(`${this.baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);

    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined) {
        continue;
      }

      url.searchParams.set(key, String(value));
    }

    return url.toString();
  }

  private exceptionFor(response: FiscaloResponse<ErrorResponse>): FiscaloApiError {
    switch (response.statusCode) {
      case 401:
      case 403:
        return FiscaloAuthenticationError.fromResponse(response);
      case 422:
        return FiscaloValidationError.fromResponse(response);
      default:
        return FiscaloApiError.fromResponse(response);
    }
  }
}
