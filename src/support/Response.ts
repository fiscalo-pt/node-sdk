import type { ApiListResponse, ApiSingleResponse, Links, ResponseMeta } from '../types/common';

export class FiscaloResponse<TJson = unknown> {
  public constructor(
    public readonly statusCode: number,
    public readonly headers: Record<string, string>,
    private readonly rawBody: string,
    private readonly parsedBody: TJson | null,
  ) {}

  public header(name: string): string | undefined {
    return this.headers[name.toLowerCase()];
  }

  public body(): string {
    return this.rawBody;
  }

  public json(): TJson | null {
    return this.parsedBody;
  }

  public data<TData>(): TData | null {
    const json = this.parsedBody as ApiSingleResponse<TData> | null;

    return json?.data ?? null;
  }

  public dataList<TData>(): TData[] | null {
    const json = this.parsedBody as ApiListResponse<TData> | null;

    return Array.isArray(json?.data) ? json.data : null;
  }

  public meta(): ResponseMeta {
    const json = this.parsedBody as { meta?: ResponseMeta } | null;

    return json?.meta ?? {};
  }

  public links(): Links {
    const json = this.parsedBody as { links?: Links } | null;

    return json?.links ?? {};
  }

  public get requestId(): string | undefined {
    const metaRequestId = this.meta().request_id;

    return typeof metaRequestId === 'string' && metaRequestId !== '' ? metaRequestId : this.header('x-request-id');
  }

  public successful(): boolean {
    return this.statusCode >= 200 && this.statusCode < 300;
  }
}
