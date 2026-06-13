import { FiscaloClient } from '../src/index';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY ?? 'fisc_test_xxx',
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

async function main(): Promise<void> {
  const response = await fiscalo.items().create({
    type: 'service',
    name: 'Serviço Node SDK',
    unit: 'un',
    unit_price: 149.99,
  });

  console.log('Item ID:', response.data<{ id: string }>()?.id);
  console.log('Request ID:', response.requestId);
}

void main();
