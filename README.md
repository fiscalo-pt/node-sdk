# Fiscalo Node SDK

SDK oficial da Fiscalo para Node.js e TypeScript, preparado para integrar a API pública com `requestId`, `Idempotency-Key`, tipagem forte e tratamento explícito de erros.

## Instalação

### npm

```bash
npm install @fiscalo/node-sdk
```

### pnpm

```bash
pnpm add @fiscalo/node-sdk
```

### yarn

```bash
yarn add @fiscalo/node-sdk
```

## Requisitos

- Node.js 18+
- Node.js 20+
- TypeScript opcional, com suporte completo a tipos

## Sandbox

Por omissão, use:

- `baseUrl`: `https://api.fiscalo.pt/v1`
- uma `API Key` do ambiente sandbox

## Uso em TypeScript

```ts
import { FiscaloClient } from '@fiscalo/node-sdk';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY!,
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

const customer = await fiscalo.customers().create({
  name: 'Cliente SDK',
  customer_type: 'company',
  country: 'PT',
  email: 'cliente@example.pt',
});

console.log(customer.requestId);
```

## Uso em JavaScript

```js
import { FiscaloClient } from '@fiscalo/node-sdk';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY,
  baseUrl: process.env.FISCALO_BASE_URL || 'https://api.fiscalo.pt/v1',
  timeout: 30000,
});

const customers = await fiscalo.customers().list();

console.log(customers.dataList());
```

## Idempotency Key

Use sempre `Idempotency-Key` em operações sensíveis como criação documental:

```ts
import { randomUUID } from 'node:crypto';

await fiscalo.documents().create(
  {
    customer_id: 'cus_123',
    series_id: 'ser_123',
    document_type: 'invoice',
    source: 'api',
  },
  {
    idempotencyKey: randomUUID(),
  },
);
```

## Tratamento de erros

O SDK expõe erros tipados:

- `FiscaloApiError`
- `FiscaloAuthenticationError`
- `FiscaloValidationError`

```ts
import { FiscaloValidationError } from '@fiscalo/node-sdk';

try {
  await fiscalo.customers().create({
    customer_type: 'company',
  } as never);
} catch (error) {
  if (error instanceof FiscaloValidationError) {
    console.error(error.message);
    console.error(error.details);
    console.error(error.requestId);
  }
}
```

## Fluxo completo de emissão

```ts
import { randomUUID } from 'node:crypto';
import { FiscaloClient } from '@fiscalo/node-sdk';

const fiscalo = new FiscaloClient({
  apiKey: process.env.FISCALO_API_KEY!,
  baseUrl: process.env.FISCALO_BASE_URL ?? 'https://api.fiscalo.pt/v1',
  timeout: 30_000,
});

const customer = await fiscalo.customers().create({
  name: 'Cliente Node',
  customer_type: 'company',
  country: 'PT',
  email: 'cliente@example.pt',
});

const item = await fiscalo.items().create({
  type: 'service',
  name: 'Implementação',
  unit: 'un',
  unit_price: 250,
});

const series = await fiscalo.documentSeries().create({
  document_type: 'invoice',
  code: 'NODE',
});

const document = await fiscalo.documents().create(
  {
    customer_id: customer.data()?.id,
    series_id: series.data()?.id,
    document_type: 'invoice',
    source: 'api',
  },
  {
    idempotencyKey: randomUUID(),
  },
);

await fiscalo.documents().addLine(document.data()!.id, {
  item_id: item.data()?.id,
  quantity: '1.000000',
});

await fiscalo.documents().issue(document.data()!.id);
await fiscalo.documents().generatePdf(document.data()!.id);
const pdf = await fiscalo.pdf().get(document.data()!.id);

console.log(pdf.requestId);
```

## Exemplos incluídos no repositório

- `examples/create-customer.ts`
- `examples/create-item.ts`
- `examples/issue-document.ts`
- `examples/generate-pdf.ts`
- `examples/full-invoice-flow.ts`

## Desenvolvimento local

```bash
npm install
npm run build
npm test
npm run lint
```
