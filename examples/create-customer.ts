import { FiscaloClient } from '../src/index';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY ?? 'fisc_test_xxx',
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

async function main(): Promise<void> {
  const response = await fiscalo.customers().create({
    name: 'Cliente Node SDK',
    customer_type: 'company',
    country: 'PT',
    email: 'node-sdk@example.pt',
  });

  console.log('Customer ID:', response.data<{ id: string }>()?.id);
  console.log('Request ID:', response.requestId);
}

void main();
