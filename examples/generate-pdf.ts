import { writeFile } from 'node:fs/promises';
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

  const metadata = await fiscalo.documents().generatePdf(documentId);
  const pdf = await fiscalo.pdf().get(documentId);

  await writeFile(new URL('./document.pdf', import.meta.url), pdf.buffer);

  console.log('PDF metadata request ID:', metadata.requestId);
  console.log('Binary request ID:', pdf.requestId);
}

void main();
