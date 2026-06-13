import type { RequestOptions, ListOptions } from '../types/common';
import type {
  AddDocumentLineRequest,
  CreateDocumentRequest,
  DocumentListResponse,
  DocumentResponse,
  IssueDocumentRequest,
} from '../types/document';
import type { PdfResponse } from '../types/pdf';
import { BaseResource } from './BaseResource';

export class DocumentsResource extends BaseResource {
  public list(query: ListOptions = {}) {
    return this.request<DocumentListResponse>('GET', 'documents', { query });
  }

  public create(payload: CreateDocumentRequest, request?: RequestOptions) {
    return this.request<DocumentResponse>('POST', 'documents', {
      json: payload,
      request,
    });
  }

  public retrieve(documentId: string) {
    return this.request<DocumentResponse>('GET', `documents/${documentId}`);
  }

  public addLine(documentId: string, payload: AddDocumentLineRequest, request?: RequestOptions) {
    return this.request<DocumentResponse>('POST', `documents/${documentId}/lines`, {
      json: payload,
      request,
    });
  }

  public issue(documentId: string, payload: IssueDocumentRequest = {}, request?: RequestOptions) {
    return this.request<DocumentResponse>('POST', `documents/${documentId}/issue`, {
      json: payload,
      request,
    });
  }

  public generatePdf(documentId: string) {
    return this.request<PdfResponse>('POST', `documents/${documentId}/pdf`);
  }
}
