import type { ApiSingleResponse } from './common';
import type { DocumentPdfSummary } from './document';

export type DocumentPdf = DocumentPdfSummary;

export interface PdfBinaryResponse {
  buffer: Buffer;
  requestId?: string;
  headers: Record<string, string>;
  statusCode: number;
}

export type PdfResponse = ApiSingleResponse<DocumentPdf>;
