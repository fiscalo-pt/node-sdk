import type { ApiListResponse, ApiSingleResponse, Id } from './common';

export type DocumentType = 'invoice' | 'credit_note' | 'debit_note' | 'quote' | 'proforma';
export type DocumentSource = 'api' | 'dashboard' | 'integration' | 'manual';
export type DocumentStatus = 'draft' | 'issued' | 'communicated' | 'cancelled' | 'failed';
export type SeriesStatus = 'active' | 'inactive' | 'archived';

export interface DocumentSeries {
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

export interface CreateDocumentSeriesRequest {
  document_type: DocumentType;
  code: string;
  description?: string;
  starts_at?: string;
  ends_at?: string;
}

export interface DocumentLine {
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

export interface DocumentTax {
  id: Id;
  tax_rate_id?: Id | null;
  taxable_amount: string;
  tax_amount: string;
  exemption_reason_id?: Id | null;
  created_at?: string;
  updated_at?: string;
}

export interface DocumentPdfSummary {
  id: Id;
  document_id: Id;
  template?: string | null;
  generated_at?: string | null;
  download_url?: string | null;
}

export interface Document {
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

export interface CreateDocumentRequest {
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

export interface AddDocumentLineRequest {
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

export interface IssueDocumentRequest {
  metadata?: Record<string, unknown>;
}

export type DocumentSeriesResponse = ApiSingleResponse<DocumentSeries>;
export type DocumentSeriesListResponse = ApiListResponse<DocumentSeries>;
export type DocumentResponse = ApiSingleResponse<Document>;
export type DocumentListResponse = ApiListResponse<Document>;
