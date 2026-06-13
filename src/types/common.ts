export type Id = string;

export interface Links {
  first?: string | null;
  last?: string | null;
  prev?: string | null;
  next?: string | null;
  [key: string]: unknown;
}

export interface PaginationMeta {
  current_page?: number;
  from?: number | null;
  last_page?: number;
  path?: string;
  per_page?: number;
  to?: number | null;
  total?: number;
  [key: string]: unknown;
}

export interface ResponseMeta {
  request_id?: string;
  environment?: string;
  pagination?: PaginationMeta;
  [key: string]: unknown;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: ResponseMeta;
}

export interface ApiSingleResponse<TData> {
  data: TData;
  meta: ResponseMeta;
}

export interface ApiListResponse<TData> {
  data: TData[];
  meta: ResponseMeta;
  links?: Links;
}

export interface RequestOptions {
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export interface ListOptions {
  page?: number;
  per_page?: number;
  [key: string]: string | number | boolean | null | undefined;
}

export interface FiscaloClientConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
  fetch?: typeof globalThis.fetch;
}

export interface HttpRequestOptions extends RequestOptions {
  path: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | null | undefined>;
  json?: unknown;
  accept?: string;
}

export interface HandlerRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  json?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  timeout: number;
  accept: string;
}

export interface HandlerResponse {
  status: number;
  headers?: Record<string, string>;
  body?: string;
}

export type HttpHandler = (request: HandlerRequest) => Promise<HandlerResponse> | HandlerResponse;

export interface HealthStatus {
  status: string;
}

export type HealthResponse = ApiSingleResponse<HealthStatus>;
