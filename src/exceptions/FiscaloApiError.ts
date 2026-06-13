import type { ErrorResponse } from '../types/common';
import type { FiscaloResponse } from '../support/Response';

export class FiscaloApiError extends Error {
  public constructor(
    message: string,
    public readonly statusCode = 0,
    public readonly errorCode: string | null = null,
    public readonly details: Record<string, unknown> = {},
    public readonly requestId?: string,
    public readonly response?: FiscaloResponse<ErrorResponse>,
  ) {
    super(message);
    this.name = new.target.name;
  }

  public static fromResponse<T extends FiscaloApiError>(
    this: new (
      message: string,
      statusCode?: number,
      errorCode?: string | null,
      details?: Record<string, unknown>,
      requestId?: string,
      response?: FiscaloResponse<ErrorResponse>,
    ) => T,
    response: FiscaloResponse<ErrorResponse>,
  ): T {
    const json = response.json();
    const error = json?.error;
    const message = error?.message ?? 'Fiscalo API request failed.';
    const errorCode = error?.code ?? 'api_error';
    const details = (error?.details ?? {}) as Record<string, unknown>;

    return new this(
      `[${errorCode}] ${message}`,
      response.statusCode,
      errorCode,
      details,
      response.requestId,
      response,
    );
  }
}
