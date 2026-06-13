import type { CreateCustomerRequest, CustomerListResponse, CustomerResponse, UpdateCustomerRequest } from '../types/customer';
import type { ListOptions } from '../types/common';
import { BaseResource } from './BaseResource';

export class CustomersResource extends BaseResource {
  public list(query: ListOptions = {}) {
    return this.request<CustomerListResponse>('GET', 'customers', { query });
  }

  public create(payload: CreateCustomerRequest) {
    return this.request<CustomerResponse>('POST', 'customers', { json: payload });
  }

  public retrieve(customerId: string) {
    return this.request<CustomerResponse>('GET', `customers/${customerId}`);
  }

  public update(customerId: string, payload: UpdateCustomerRequest) {
    return this.request<CustomerResponse>('PATCH', `customers/${customerId}`, { json: payload });
  }
}
