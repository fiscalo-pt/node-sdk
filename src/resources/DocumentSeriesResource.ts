import type { ListOptions } from '../types/common';
import type { CreateDocumentSeriesRequest, DocumentSeriesListResponse, DocumentSeriesResponse } from '../types/document';
import { BaseResource } from './BaseResource';

export class DocumentSeriesResource extends BaseResource {
  public list(query: ListOptions = {}) {
    return this.request<DocumentSeriesListResponse>('GET', 'document-series', { query });
  }

  public create(payload: CreateDocumentSeriesRequest) {
    return this.request<DocumentSeriesResponse>('POST', 'document-series', { json: payload });
  }
}
