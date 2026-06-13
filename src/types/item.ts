import type { ApiListResponse, ApiSingleResponse, Id } from './common';

export type ItemType = 'product' | 'service';

export interface Item {
  id: Id;
  external_id?: string | null;
  type: ItemType;
  sku?: string | null;
  name: string;
  description?: string | null;
  unit?: string | null;
  cost_price?: string | null;
  unit_price: string;
  tax_rate_id?: Id | null;
  tax_exemption_reason_id?: Id | null;
  status?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateItemRequest {
  external_id?: string;
  type: ItemType;
  sku?: string;
  name: string;
  description?: string;
  unit?: string;
  cost_price?: number | string;
  unit_price: number | string;
  tax_rate_id?: Id;
  tax_exemption_reason_id?: Id;
}

export interface UpdateItemRequest extends Partial<CreateItemRequest> {
  status?: string;
}

export type ItemResponse = ApiSingleResponse<Item>;
export type ItemListResponse = ApiListResponse<Item>;
