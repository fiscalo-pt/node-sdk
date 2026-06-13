type Id = string;
interface Links {
    first?: string | null;
    last?: string | null;
    prev?: string | null;
    next?: string | null;
    [key: string]: unknown;
}
interface PaginationMeta {
    current_page?: number;
    from?: number | null;
    last_page?: number;
    path?: string;
    per_page?: number;
    to?: number | null;
    total?: number;
    [key: string]: unknown;
}
interface ResponseMeta {
    request_id?: string;
    environment?: string;
    pagination?: PaginationMeta;
    [key: string]: unknown;
}
interface ErrorResponse {
    error: {
        code: string;
        message: string;
        details?: Record<string, unknown>;
    };
    meta?: ResponseMeta;
}
interface ApiSingleResponse<TData> {
    data: TData;
    meta: ResponseMeta;
}
interface ApiListResponse<TData> {
    data: TData[];
    meta: ResponseMeta;
    links?: Links;
}
interface RequestOptions {
    idempotencyKey?: string;
    signal?: AbortSignal;
}
interface ListOptions {
    page?: number;
    per_page?: number;
    [key: string]: string | number | boolean | null | undefined;
}
interface FiscaloClientConfig {
    apiKey: string;
    baseUrl?: string;
    timeout?: number;
    fetch?: typeof globalThis.fetch;
}
interface HttpRequestOptions extends RequestOptions {
    path: string;
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    query?: Record<string, string | number | boolean | null | undefined>;
    json?: unknown;
    accept?: string;
}
interface HandlerRequest {
    method: string;
    url: string;
    headers: Record<string, string>;
    json?: unknown;
    query?: Record<string, string | number | boolean | null | undefined>;
    timeout: number;
    accept: string;
}
interface HandlerResponse {
    status: number;
    headers?: Record<string, string>;
    body?: string;
}
type HttpHandler = (request: HandlerRequest) => Promise<HandlerResponse> | HandlerResponse;
interface HealthStatus {
    status: string;
}
type HealthResponse = ApiSingleResponse<HealthStatus>;

type CustomerType = 'person' | 'company';
interface Customer {
    id: Id;
    external_id?: string | null;
    name: string;
    tax_number?: string | null;
    vat_number_country?: string | null;
    email?: string | null;
    phone?: string | null;
    country?: string | null;
    address?: string | null;
    postal_code?: string | null;
    city?: string | null;
    customer_type: CustomerType;
    country_id?: Id | null;
    state_id?: Id | null;
    city_id?: Id | null;
    address_line_1?: string | null;
    address_line_2?: string | null;
    status?: string | null;
    created_at?: string;
    updated_at?: string;
}
interface CreateCustomerRequest {
    external_id?: string;
    name: string;
    tax_number?: string;
    vat_number_country?: string;
    email?: string;
    phone?: string;
    country?: string;
    address?: string;
    postal_code?: string;
    city?: string;
    customer_type: CustomerType;
}
interface UpdateCustomerRequest extends Partial<CreateCustomerRequest> {
    status?: string;
}
type CustomerResponse = ApiSingleResponse<Customer>;
type CustomerListResponse = ApiListResponse<Customer>;

declare class FiscaloResponse<TJson = unknown> {
    readonly statusCode: number;
    readonly headers: Record<string, string>;
    private readonly rawBody;
    private readonly parsedBody;
    constructor(statusCode: number, headers: Record<string, string>, rawBody: string, parsedBody: TJson | null);
    header(name: string): string | undefined;
    body(): string;
    json(): TJson | null;
    data<TData>(): TData | null;
    dataList<TData>(): TData[] | null;
    meta(): ResponseMeta;
    links(): Links;
    get requestId(): string | undefined;
    successful(): boolean;
}

declare class HttpClient {
    private readonly apiKey;
    private readonly baseUrl;
    private readonly handler?;
    private readonly timeout;
    private readonly fetchImplementation;
    constructor(apiKey: string, baseUrl: string, timeout?: number, fetchImplementation?: typeof globalThis.fetch, handler?: HttpHandler | undefined);
    request<TJson = unknown>(options: HttpRequestOptions): Promise<FiscaloResponse<TJson>>;
    private fromHandler;
    private sendWithFetch;
    private makeResponse;
    private buildUrl;
    private exceptionFor;
}

declare abstract class BaseResource {
    protected readonly httpClient: HttpClient;
    constructor(httpClient: HttpClient);
    protected request<TJson>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, options?: {
        query?: ListOptions;
        json?: unknown;
        accept?: string;
        request?: RequestOptions | undefined;
    }): Promise<FiscaloResponse<TJson>>;
}

declare class CustomersResource extends BaseResource {
    list(query?: ListOptions): Promise<FiscaloResponse<CustomerListResponse>>;
    create(payload: CreateCustomerRequest): Promise<FiscaloResponse<CustomerResponse>>;
    retrieve(customerId: string): Promise<FiscaloResponse<CustomerResponse>>;
    update(customerId: string, payload: UpdateCustomerRequest): Promise<FiscaloResponse<CustomerResponse>>;
}

type DocumentType = 'invoice' | 'credit_note' | 'debit_note' | 'quote' | 'proforma';
type DocumentSource = 'api' | 'dashboard' | 'integration' | 'manual';
type DocumentStatus = 'draft' | 'issued' | 'communicated' | 'cancelled' | 'failed';
type SeriesStatus = 'active' | 'inactive' | 'archived';
interface DocumentSeries {
    id: Id;
    document_type: DocumentType;
    code: string;
    description?: string | null;
    at_validation_code?: string | null;
    starts_at?: string | null;
    ends_at?: string | null;
    current_number: number;
    status: SeriesStatus;
    created_at?: string;
    updated_at?: string;
}
interface CreateDocumentSeriesRequest {
    document_type: DocumentType;
    code: string;
    description?: string;
    starts_at?: string;
    ends_at?: string;
}
interface DocumentLine {
    id: Id;
    item_id?: Id | null;
    item_snapshot?: Record<string, unknown> | null;
    description: string;
    quantity: string;
    unit?: string | null;
    unit_price: string;
    discount_rate: string;
    discount_amount: string;
    tax_rate_id?: Id | null;
    tax_exemption_reason_id?: Id | null;
    subtotal: string;
    tax_amount: string;
    total: string;
    sort_order: number;
    created_at?: string;
    updated_at?: string;
}
interface DocumentTax {
    id: Id;
    tax_rate_id?: Id | null;
    taxable_amount: string;
    tax_amount: string;
    exemption_reason_id?: Id | null;
    created_at?: string;
    updated_at?: string;
}
interface DocumentPdfSummary {
    id: Id;
    document_id: Id;
    template?: string | null;
    generated_at?: string | null;
    download_url?: string | null;
}
interface Document {
    id: Id;
    customer_id?: Id | null;
    series_id?: Id | null;
    document_type: DocumentType;
    source?: DocumentSource | null;
    status: DocumentStatus;
    issue_date?: string | null;
    due_date?: string | null;
    currency?: string | null;
    external_id?: string | null;
    document_number?: string | null;
    sequence_number?: number | null;
    notes?: string | null;
    internal_notes?: string | null;
    subtotal?: string | null;
    total_discount?: string | null;
    total_tax?: string | null;
    total?: string | null;
    customer_snapshot?: Record<string, unknown> | null;
    lines?: DocumentLine[];
    taxes?: DocumentTax[];
    pdf?: DocumentPdfSummary | null;
    atcud?: string | null;
    created_at?: string;
    updated_at?: string;
}
interface CreateDocumentRequest {
    customer_id?: Id | null;
    series_id?: Id | null;
    document_type: DocumentType;
    source?: DocumentSource;
    issue_date?: string;
    due_date?: string;
    currency?: string;
    external_id?: string;
    notes?: string;
    internal_notes?: string;
}
interface AddDocumentLineRequest {
    item_id?: Id | null;
    description?: string;
    quantity: number | string;
    unit?: string;
    unit_price?: number | string;
    discount_rate?: number | string;
    tax_rate_id?: Id | null;
    tax_exemption_reason_id?: Id | null;
    sort_order?: number;
}
interface IssueDocumentRequest {
    metadata?: Record<string, unknown>;
}
type DocumentSeriesResponse = ApiSingleResponse<DocumentSeries>;
type DocumentSeriesListResponse = ApiListResponse<DocumentSeries>;
type DocumentResponse = ApiSingleResponse<Document>;
type DocumentListResponse = ApiListResponse<Document>;

declare class DocumentSeriesResource extends BaseResource {
    list(query?: ListOptions): Promise<FiscaloResponse<DocumentSeriesListResponse>>;
    create(payload: CreateDocumentSeriesRequest): Promise<FiscaloResponse<DocumentSeriesResponse>>;
}

type DocumentPdf = DocumentPdfSummary;
interface PdfBinaryResponse {
    buffer: Buffer;
    requestId?: string;
    headers: Record<string, string>;
    statusCode: number;
}
type PdfResponse = ApiSingleResponse<DocumentPdf>;

declare class DocumentsResource extends BaseResource {
    list(query?: ListOptions): Promise<FiscaloResponse<DocumentListResponse>>;
    create(payload: CreateDocumentRequest, request?: RequestOptions): Promise<FiscaloResponse<DocumentResponse>>;
    retrieve(documentId: string): Promise<FiscaloResponse<DocumentResponse>>;
    addLine(documentId: string, payload: AddDocumentLineRequest, request?: RequestOptions): Promise<FiscaloResponse<DocumentResponse>>;
    issue(documentId: string, payload?: IssueDocumentRequest, request?: RequestOptions): Promise<FiscaloResponse<DocumentResponse>>;
    generatePdf(documentId: string): Promise<FiscaloResponse<PdfResponse>>;
}

type ItemType = 'product' | 'service';
interface Item {
    id: Id;
    external_id?: string | null;
    type: ItemType;
    sku?: string | null;
    name: string;
    description?: string | null;
    unit?: string | null;
    cost_price?: string | null;
    unit_price: string;
    tax_rate_id?: Id | null;
    tax_exemption_reason_id?: Id | null;
    status?: string | null;
    created_at?: string;
    updated_at?: string;
}
interface CreateItemRequest {
    external_id?: string;
    type: ItemType;
    sku?: string;
    name: string;
    description?: string;
    unit?: string;
    cost_price?: number | string;
    unit_price: number | string;
    tax_rate_id?: Id;
    tax_exemption_reason_id?: Id;
}
interface UpdateItemRequest extends Partial<CreateItemRequest> {
    status?: string;
}
type ItemResponse = ApiSingleResponse<Item>;
type ItemListResponse = ApiListResponse<Item>;

declare class ItemsResource extends BaseResource {
    list(query?: ListOptions): Promise<FiscaloResponse<ItemListResponse>>;
    create(payload: CreateItemRequest): Promise<FiscaloResponse<ItemResponse>>;
    retrieve(itemId: string): Promise<FiscaloResponse<ItemResponse>>;
    update(itemId: string, payload: UpdateItemRequest): Promise<FiscaloResponse<ItemResponse>>;
}

declare class PdfResource extends BaseResource {
    get(documentId: string): Promise<PdfBinaryResponse>;
}

declare class FiscaloClient {
    private readonly config;
    private readonly httpClientInstance;
    private customersResource?;
    private itemsResource?;
    private documentSeriesResource?;
    private documentsResource?;
    private pdfResource?;
    constructor(config: FiscaloClientConfig, handler?: HttpHandler);
    apiKey(): string;
    baseUrl(): string;
    timeout(): number;
    httpClient(): HttpClient;
    customers(): CustomersResource;
    items(): ItemsResource;
    documentSeries(): DocumentSeriesResource;
    documents(): DocumentsResource;
    pdf(): PdfResource;
}

declare class FiscaloApiError extends Error {
    readonly statusCode: number;
    readonly errorCode: string | null;
    readonly details: Record<string, unknown>;
    readonly requestId?: string | undefined;
    readonly response?: FiscaloResponse<ErrorResponse> | undefined;
    constructor(message: string, statusCode?: number, errorCode?: string | null, details?: Record<string, unknown>, requestId?: string | undefined, response?: FiscaloResponse<ErrorResponse> | undefined);
    static fromResponse<T extends FiscaloApiError>(this: new (message: string, statusCode?: number, errorCode?: string | null, details?: Record<string, unknown>, requestId?: string, response?: FiscaloResponse<ErrorResponse>) => T, response: FiscaloResponse<ErrorResponse>): T;
}

declare class FiscaloAuthenticationError extends FiscaloApiError {
}

declare class FiscaloValidationError extends FiscaloApiError {
}

export { type AddDocumentLineRequest, type ApiListResponse, type ApiSingleResponse, type CreateCustomerRequest, type CreateDocumentRequest, type CreateDocumentSeriesRequest, type CreateItemRequest, type Customer, type CustomerListResponse, type CustomerResponse, type CustomerType, CustomersResource, type Document, type DocumentLine, type DocumentListResponse, type DocumentPdf, type DocumentPdfSummary, type DocumentResponse, type DocumentSeries, type DocumentSeriesListResponse, DocumentSeriesResource, type DocumentSeriesResponse, type DocumentSource, type DocumentStatus, type DocumentTax, type DocumentType, DocumentsResource, type ErrorResponse, FiscaloApiError, FiscaloAuthenticationError, FiscaloClient, type FiscaloClientConfig, FiscaloResponse, FiscaloValidationError, type HandlerRequest, type HandlerResponse, type HealthResponse, type HealthStatus, HttpClient, type HttpHandler, type HttpRequestOptions, type Id, type IssueDocumentRequest, type Item, type ItemListResponse, type ItemResponse, type ItemType, ItemsResource, type Links, type ListOptions, type PaginationMeta, type PdfBinaryResponse, PdfResource, type PdfResponse, type RequestOptions, type ResponseMeta, type SeriesStatus, type UpdateCustomerRequest, type UpdateItemRequest };
