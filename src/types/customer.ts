import type { ApiListResponse, ApiSingleResponse, Id } from './common';

export type CustomerType = 'person' | 'company';

export interface Customer {
  id: Id;
  external_id?: string | null;
  name: string;
  tax_number?: string | null;
  vat_number_country?: string | null;
  email?: string | null;
  phone?: string | null;
  country?: string | null;
  address?: string | null;
  postal_code?: string | null;
  city?: string | null;
  customer_type: CustomerType;
  country_id?: Id | null;
  state_id?: Id | null;
  city_id?: Id | null;
  address_line_1?: string | null;
  address_line_2?: string | null;
  status?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCustomerRequest {
  external_id?: string;
  name: string;
  tax_number?: string;
  vat_number_country?: string;
  email?: string;
  phone?: string;
  country?: string;
  address?: string;
  postal_code?: string;
  city?: string;
  customer_type: CustomerType;
}

export interface UpdateCustomerRequest extends Partial<CreateCustomerRequest> {
  status?: string;
}

export type CustomerResponse = ApiSingleResponse<Customer>;
export type CustomerListResponse = ApiListResponse<Customer>;
