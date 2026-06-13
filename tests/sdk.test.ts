import { describe, expect, it } from 'vitest';
import {
  FiscaloApiError,
} from '../src/index';
import type {
  FiscaloAuthenticationError,
  FiscaloValidationError,
} from '../src/index';
import { jsonResponse, makeClient, type CapturedRequest } from './helpers';

describe('Fiscalo Node SDK', () => {
  it('sends the Authorization header and parses success responses', async () => {
    let capturedRequest: CapturedRequest | undefined;
    const client = makeClient((request) => {
      capturedRequest = request;

      return jsonResponse(200, {
        data: [{ id: 'cus_01', name: 'Cliente Node SDK' }],
        meta: {
          request_id: 'req_node_sdk_001',
          environment: 'sandbox',
        },
        links: {},
      });
    });

    const response = await client.customers().list({ page: 2 });

    expect(capturedRequest?.headers.authorization).toBe('Bearer fisc_test_node_sdk_123');
    expect(capturedRequest?.url).toContain('/customers?page=2');
    expect(response.requestId).toBe('req_node_sdk_001');
    expect(response.dataList<{ id: string }>()?.[0]?.id).toBe('cus_01');
  });

  it('sends the Idempotency-Key when creating documents', async () => {
    let capturedRequest: CapturedRequest | undefined;
    const client = makeClient((request) => {
      capturedRequest = request;

      return jsonResponse(201, {
        data: { id: 'doc_01', status: 'draft' },
        meta: { request_id: 'req_node_sdk_002', environment: 'sandbox' },
      });
    });

    const response = await client.documents().create(
      {
        document_type: 'invoice',
      },
      {
        idempotencyKey: 'node-idem-001',
      },
    );

    expect(capturedRequest?.headers['idempotency-key']).toBe('node-idem-001');
    expect(response.data<{ id: string }>()?.id).toBe('doc_01');
  });

  it('maps 401 responses to FiscaloAuthenticationError', async () => {
    const client = makeClient(() =>
      jsonResponse(
        401,
        {
          error: {
            code: 'invalid_api_key',
            message: 'API key inválida.',
            details: {},
          },
          meta: {
            request_id: 'req_node_sdk_003',
          },
        },
        {
          'x-request-id': 'req_node_sdk_003',
        },
      ),
    );

    await expect(client.customers().list()).rejects.toMatchObject<FiscaloAuthenticationError>({
      statusCode: 401,
      errorCode: 'invalid_api_key',
      requestId: 'req_node_sdk_003',
    });
  });

  it('maps 422 responses to FiscaloValidationError', async () => {
    const client = makeClient(() =>
      jsonResponse(422, {
        error: {
          code: 'validation_error',
          message: 'Os dados enviados são inválidos.',
          details: {
            name: ['The name field is required.'],
          },
        },
        meta: {
          request_id: 'req_node_sdk_004',
        },
      }),
    );

    await expect(client.customers().create({
      // @ts-expect-error testing runtime validation failure
      customer_type: 'company',
    })).rejects.toMatchObject<FiscaloValidationError>({
      statusCode: 422,
      errorCode: 'validation_error',
      details: {
        name: ['The name field is required.'],
      },
    });
  });

  it('calls the correct issue endpoint', async () => {
    let capturedRequest: CapturedRequest | undefined;
    const client = makeClient((request) => {
      capturedRequest = request;

      return jsonResponse(200, {
        data: { id: 'doc_01', status: 'issued' },
        meta: { request_id: 'req_node_sdk_005', environment: 'sandbox' },
      });
    });

    const response = await client.documents().issue('doc_01', {
      metadata: {
        origin: 'node-sdk-test',
      },
    });

    expect(capturedRequest?.method).toBe('POST');
    expect(capturedRequest?.url).toMatch(/\/documents\/doc_01\/issue$/);
    expect(response.data<{ status: string }>()?.status).toBe('issued');
  });

  it('generates PDF metadata via documents resource', async () => {
    const client = makeClient(() =>
      jsonResponse(202, {
        data: {
          id: 'pdf_01',
          document_id: 'doc_01',
          template: 'default',
          download_url: 'https://api.fiscalo.pt/v1/documents/doc_01/pdf',
        },
        meta: {
          request_id: 'req_node_sdk_006',
          environment: 'sandbox',
        },
      }),
    );

    const response = await client.documents().generatePdf('doc_01');

    expect(response.data<{ document_id: string }>()?.document_id).toBe('doc_01');
    expect(response.requestId).toBe('req_node_sdk_006');
  });

  it('returns a binary buffer via pdf resource', async () => {
    const client = makeClient(() => ({
      status: 200,
      headers: {
        'content-type': 'application/pdf',
        'x-request-id': 'req_node_sdk_007',
      },
      body: '%PDF-1.7',
    }));

    const response = await client.pdf().get('doc_01');

    expect(response.requestId).toBe('req_node_sdk_007');
    expect(response.statusCode).toBe(200);
    expect(response.buffer.toString()).toBe('%PDF-1.7');
  });

  it('maps generic API errors to FiscaloApiError', async () => {
    const client = makeClient(() =>
      jsonResponse(429, {
        error: {
          code: 'rate_limited',
          message: 'Too many requests.',
        },
        meta: {
          request_id: 'req_node_sdk_008',
        },
      }),
    );

    await expect(client.items().list()).rejects.toBeInstanceOf(FiscaloApiError);
    await expect(client.items().list()).rejects.toMatchObject({
      statusCode: 429,
      errorCode: 'rate_limited',
      requestId: 'req_node_sdk_008',
    });
  });
});
