import { CustomersResource } from '../resources/CustomersResource';
import { DocumentSeriesResource } from '../resources/DocumentSeriesResource';
import { DocumentsResource } from '../resources/DocumentsResource';
import { ItemsResource } from '../resources/ItemsResource';
import { PdfResource } from '../resources/PdfResource';
import { HttpClient } from '../support/HttpClient';
import type { FiscaloClientConfig, HttpHandler } from '../types/common';

export class FiscaloClient {
  private readonly httpClientInstance: HttpClient;

  private customersResource?: CustomersResource;

  private itemsResource?: ItemsResource;

  private documentSeriesResource?: DocumentSeriesResource;

  private documentsResource?: DocumentsResource;

  private pdfResource?: PdfResource;

  public constructor(
    private readonly config: FiscaloClientConfig,
    handler?: HttpHandler,
  ) {
    this.httpClientInstance = new HttpClient(
      config.apiKey,
      config.baseUrl ?? 'https://api.fiscalo.pt/v1',
      config.timeout ?? 30_000,
      config.fetch,
      handler,
    );
  }

  public apiKey(): string {
    return this.config.apiKey;
  }

  public baseUrl(): string {
    return this.config.baseUrl ?? 'https://api.fiscalo.pt/v1';
  }

  public timeout(): number {
    return this.config.timeout ?? 30_000;
  }

  public httpClient(): HttpClient {
    return this.httpClientInstance;
  }

  public customers(): CustomersResource {
    this.customersResource ??= new CustomersResource(this.httpClientInstance);

    return this.customersResource;
  }

  public items(): ItemsResource {
    this.itemsResource ??= new ItemsResource(this.httpClientInstance);

    return this.itemsResource;
  }

  public documentSeries(): DocumentSeriesResource {
    this.documentSeriesResource ??= new DocumentSeriesResource(this.httpClientInstance);

    return this.documentSeriesResource;
  }

  public documents(): DocumentsResource {
    this.documentsResource ??= new DocumentsResource(this.httpClientInstance);

    return this.documentsResource;
  }

  public pdf(): PdfResource {
    this.pdfResource ??= new PdfResource(this.httpClientInstance);

    return this.pdfResource;
  }
}
