import type { PdfBinaryResponse } from '../types/pdf';
import { BaseResource } from './BaseResource';

export class PdfResource extends BaseResource {
  public async get(documentId: string): Promise<PdfBinaryResponse> {
    const response = await this.request<never>('GET', `documents/${documentId}/pdf`, {
      accept: 'application/pdf',
    });

    const pdfResponse: PdfBinaryResponse = {
      buffer: Buffer.from(response.body()),
      headers: response.headers,
      statusCode: response.statusCode,
    };

    if (response.requestId !== undefined) {
      pdfResponse.requestId = response.requestId;
    }

    return pdfResponse;
  }
}
