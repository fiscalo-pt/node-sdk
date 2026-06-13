"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  CustomersResource: () => CustomersResource,
  DocumentSeriesResource: () => DocumentSeriesResource,
  DocumentsResource: () => DocumentsResource,
  FiscaloApiError: () => FiscaloApiError,
  FiscaloAuthenticationError: () => FiscaloAuthenticationError,
  FiscaloClient: () => FiscaloClient,
  FiscaloResponse: () => FiscaloResponse,
  FiscaloValidationError: () => FiscaloValidationError,
  HttpClient: () => HttpClient,
  ItemsResource: () => ItemsResource,
  PdfResource: () => PdfResource
});
module.exports = __toCommonJS(index_exports);

// src/resources/BaseResource.ts
var BaseResource = class {
  constructor(httpClient) {
    this.httpClient = httpClient;
  }
  httpClient;
  request(method, path, options = {}) {
    const requestOptions = {
      method,
      path
    };
    if (options.query !== void 0) {
      requestOptions.query = options.query;
    }
    if (options.json !== void 0) {
      requestOptions.json = options.json;
    }
    if (options.accept !== void 0) {
      requestOptions.accept = options.accept;
    }
    if (options.request?.idempotencyKey !== void 0) {
      requestOptions.idempotencyKey = options.request.idempotencyKey;
    }
    if (options.request?.signal !== void 0) {
      requestOptions.signal = options.request.signal;
    }
    return this.httpClient.request(requestOptions);
  }
};

// src/resources/CustomersResource.ts
var CustomersResource = class extends BaseResource {
  list(query = {}) {
    return this.request("GET", "customers", { query });
  }
  create(payload) {
    return this.request("POST", "customers", { json: payload });
  }
  retrieve(customerId) {
    return this.request("GET", `customers/${customerId}`);
  }
  update(customerId, payload) {
    return this.request("PATCH", `customers/${customerId}`, { json: payload });
  }
};

// src/resources/DocumentSeriesResource.ts
var DocumentSeriesResource = class extends BaseResource {
  list(query = {}) {
    return this.request("GET", "document-series", { query });
  }
  create(payload) {
    return this.request("POST", "document-series", { json: payload });
  }
};

// src/resources/DocumentsResource.ts
var DocumentsResource = class extends BaseResource {
  list(query = {}) {
    return this.request("GET", "documents", { query });
  }
  create(payload, request) {
    return this.request("POST", "documents", {
      json: payload,
      request
    });
  }
  retrieve(documentId) {
    return this.request("GET", `documents/${documentId}`);
  }
  addLine(documentId, payload, request) {
    return this.request("POST", `documents/${documentId}/lines`, {
      json: payload,
      request
    });
  }
  issue(documentId, payload = {}, request) {
    return this.request("POST", `documents/${documentId}/issue`, {
      json: payload,
      request
    });
  }
  generatePdf(documentId) {
    return this.request("POST", `documents/${documentId}/pdf`);
  }
};

// src/resources/ItemsResource.ts
var ItemsResource = class extends BaseResource {
  list(query = {}) {
    return this.request("GET", "items", { query });
  }
  create(payload) {
    return this.request("POST", "items", { json: payload });
  }
  retrieve(itemId) {
    return this.request("GET", `items/${itemId}`);
  }
  update(itemId, payload) {
    return this.request("PATCH", `items/${itemId}`, { json: payload });
  }
};

// src/resources/PdfResource.ts
var PdfResource = class extends BaseResource {
  async get(documentId) {
    const response = await this.request("GET", `documents/${documentId}/pdf`, {
      accept: "application/pdf"
    });
    const pdfResponse = {
      buffer: Buffer.from(response.body()),
      headers: response.headers,
      statusCode: response.statusCode
    };
    if (response.requestId !== void 0) {
      pdfResponse.requestId = response.requestId;
    }
    return pdfResponse;
  }
};

// src/exceptions/FiscaloApiError.ts
var FiscaloApiError = class extends Error {
  constructor(message, statusCode = 0, errorCode = null, details = {}, requestId, response) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.requestId = requestId;
    this.response = response;
    this.name = new.target.name;
  }
  statusCode;
  errorCode;
  details;
  requestId;
  response;
  static fromResponse(response) {
    const json = response.json();
    const error = json?.error;
    const message = error?.message ?? "Fiscalo API request failed.";
    const errorCode = error?.code ?? "api_error";
    const details = error?.details ?? {};
    return new this(
      `[${errorCode}] ${message}`,
      response.statusCode,
      errorCode,
      details,
      response.requestId,
      response
    );
  }
};

// src/exceptions/FiscaloAuthenticationError.ts
var FiscaloAuthenticationError = class extends FiscaloApiError {
};

// src/exceptions/FiscaloValidationError.ts
var FiscaloValidationError = class extends FiscaloApiError {
};

// src/support/Response.ts
var FiscaloResponse = class {
  constructor(statusCode, headers, rawBody, parsedBody) {
    this.statusCode = statusCode;
    this.headers = headers;
    this.rawBody = rawBody;
    this.parsedBody = parsedBody;
  }
  statusCode;
  headers;
  rawBody;
  parsedBody;
  header(name) {
    return this.headers[name.toLowerCase()];
  }
  body() {
    return this.rawBody;
  }
  json() {
    return this.parsedBody;
  }
  data() {
    const json = this.parsedBody;
    return json?.data ?? null;
  }
  dataList() {
    const json = this.parsedBody;
    return Array.isArray(json?.data) ? json.data : null;
  }
  meta() {
    const json = this.parsedBody;
    return json?.meta ?? {};
  }
  links() {
    const json = this.parsedBody;
    return json?.links ?? {};
  }
  get requestId() {
    const metaRequestId = this.meta().request_id;
    return typeof metaRequestId === "string" && metaRequestId !== "" ? metaRequestId : this.header("x-request-id");
  }
  successful() {
    return this.statusCode >= 200 && this.statusCode < 300;
  }
};

// src/support/HttpClient.ts
var HttpClient = class {
  constructor(apiKey, baseUrl, timeout = 3e4, fetchImplementation, handler) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.handler = handler;
    this.timeout = timeout;
    if (this.handler === void 0) {
      this.fetchImplementation = fetchImplementation ?? globalThis.fetch;
      if (typeof this.fetchImplementation !== "function") {
        throw new FiscaloApiError("Global fetch is not available. Provide a fetch implementation explicitly.");
      }
    } else {
      this.fetchImplementation = fetchImplementation ?? globalThis.fetch;
    }
  }
  apiKey;
  baseUrl;
  handler;
  timeout;
  fetchImplementation;
  async request(options) {
    const query = options.query ?? {};
    const accept = options.accept ?? "application/json";
    const url = this.buildUrl(options.path, query);
    const headers = {
      accept,
      authorization: `Bearer ${this.apiKey}`
    };
    if (options.json !== void 0) {
      headers["content-type"] = "application/json";
    }
    if (options.idempotencyKey !== void 0 && options.idempotencyKey !== "") {
      headers["idempotency-key"] = options.idempotencyKey;
    }
    const request = {
      method: options.method,
      url,
      headers,
      json: options.json,
      query,
      timeout: this.timeout,
      accept
    };
    const response = this.handler !== void 0 ? await this.fromHandler(request) : await this.sendWithFetch(request, options.signal);
    if (response.statusCode >= 400) {
      throw this.exceptionFor(response);
    }
    return response;
  }
  async fromHandler(request) {
    const result = await this.handler(request);
    return this.makeResponse(
      result.status,
      result.headers ?? {},
      result.body ?? ""
    );
  }
  async sendWithFetch(request, signal) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("The Fiscalo SDK request timed out.")), this.timeout);
    try {
      const init = {
        method: request.method,
        headers: request.headers,
        signal: signal ?? controller.signal
      };
      if (request.json !== void 0) {
        init.body = JSON.stringify(request.json);
      }
      const response = await this.fetchImplementation(request.url, init);
      const body = await response.text();
      const headers = {};
      response.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });
      return this.makeResponse(response.status, headers, body);
    } catch (error) {
      if (error instanceof FiscaloApiError) {
        throw error;
      }
      throw new FiscaloApiError(error instanceof Error ? error.message : "The Fiscalo SDK request failed unexpectedly.");
    } finally {
      clearTimeout(timer);
    }
  }
  makeResponse(statusCode, headers, body) {
    let parsed = null;
    if (body !== "") {
      try {
        parsed = JSON.parse(body);
      } catch {
        parsed = null;
      }
    }
    const normalizedHeaders = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]));
    return new FiscaloResponse(statusCode, normalizedHeaders, body, parsed);
  }
  buildUrl(path, query) {
    const url = new URL(`${this.baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`);
    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === void 0) {
        continue;
      }
      url.searchParams.set(key, String(value));
    }
    return url.toString();
  }
  exceptionFor(response) {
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
};

// src/client/FiscaloClient.ts
var FiscaloClient = class {
  constructor(config, handler) {
    this.config = config;
    this.httpClientInstance = new HttpClient(
      config.apiKey,
      config.baseUrl ?? "https://api.fiscalo.pt/v1",
      config.timeout ?? 3e4,
      config.fetch,
      handler
    );
  }
  config;
  httpClientInstance;
  customersResource;
  itemsResource;
  documentSeriesResource;
  documentsResource;
  pdfResource;
  apiKey() {
    return this.config.apiKey;
  }
  baseUrl() {
    return this.config.baseUrl ?? "https://api.fiscalo.pt/v1";
  }
  timeout() {
    return this.config.timeout ?? 3e4;
  }
  httpClient() {
    return this.httpClientInstance;
  }
  customers() {
    this.customersResource ??= new CustomersResource(this.httpClientInstance);
    return this.customersResource;
  }
  items() {
    this.itemsResource ??= new ItemsResource(this.httpClientInstance);
    return this.itemsResource;
  }
  documentSeries() {
    this.documentSeriesResource ??= new DocumentSeriesResource(this.httpClientInstance);
    return this.documentSeriesResource;
  }
  documents() {
    this.documentsResource ??= new DocumentsResource(this.httpClientInstance);
    return this.documentsResource;
  }
  pdf() {
    this.pdfResource ??= new PdfResource(this.httpClientInstance);
    return this.pdfResource;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CustomersResource,
  DocumentSeriesResource,
  DocumentsResource,
  FiscaloApiError,
  FiscaloAuthenticationError,
  FiscaloClient,
  FiscaloResponse,
  FiscaloValidationError,
  HttpClient,
  ItemsResource,
  PdfResource
});
//# sourceMappingURL=index.cjs.map