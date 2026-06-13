import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { FiscaloClient } from '../src/index';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY ?? 'fisc_test_xxx',
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

async function main(): Promise<void> {
  const customer = await fiscalo.customers().create({
    name: 'Cliente Sandbox Node',
    customer_type: 'company',
    country: 'PT',
    email: 'sandbox-node@example.pt',
  });

  const item = await fiscalo.items().create({
    type: 'service',
    name: 'Implementação via Node SDK',
    unit: 'un',
    unit_price: 250.0,
  });

  const series = await fiscalo.documentSeries().create({
    document_type: 'invoice',
    code: 'NODE',
    description: 'Série criada pelo Node SDK',
  });

  const document = await fiscalo.documents().create(
    {
      customer_id: customer.data<{ id: string }>()?.id,
      series_id: series.data<{ id: string }>()?.id,
      document_type: 'invoice',
      source: 'api',
    },
    {
      idempotencyKey: randomUUID(),
    },
  );

  const documentId = document.data<{ id: string }>()?.id;

  if (documentId === undefined) {
    throw new Error('Não foi possível obter o ID do documento.');
  }

  await fiscalo.documents().addLine(documentId, {
    item_id: item.data<{ id: string }>()?.id,
    quantity: '1.000000',
  });

  const issued = await fiscalo.documents().issue(documentId, {
    metadata: {
      origin: 'node-sdk-example',
    },
  });

  await fiscalo.documents().generatePdf(documentId);
  const pdf = await fiscalo.pdf().get(documentId);

  await writeFile(new URL('./invoice.pdf', import.meta.url), pdf.buffer);

  console.log('Document number:', issued.data<{ document_number?: string }>()?.document_number);
  console.log('Request ID:', issued.requestId);
}

void main();
