import { randomUUID } from 'node:crypto';
import { FiscaloClient } from '../src/index';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY ?? 'fisc_test_xxx',
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

async function main(): Promise<void> {
  const documentId = process.env.FISCALO_DOCUMENT_ID ?? '';

  if (documentId === '') {
    throw new Error('Defina FISCALO_DOCUMENT_ID antes de usar este exemplo.');
  }

  const response = await fiscalo.documents().issue(
    documentId,
    {
      metadata: {
        origin: 'node-sdk-example',
      },
    },
    {
      idempotencyKey: randomUUID(),
    },
  );

  console.log('Document number:', response.data<{ document_number?: string }>()?.document_number);
  console.log('Request ID:', response.requestId);
}

void main();
