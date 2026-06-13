import type { ItemListResponse, ItemResponse, CreateItemRequest, UpdateItemRequest } from '../types/item';
import type { ListOptions } from '../types/common';
import { BaseResource } from './BaseResource';

export class ItemsResource extends BaseResource {
  public list(query: ListOptions = {}) {
    return this.request<ItemListResponse>('GET', 'items', { query });
  }

  public create(payload: CreateItemRequest) {
    return this.request<ItemResponse>('POST', 'items', { json: payload });
  }

  public retrieve(itemId: string) {
    return this.request<ItemResponse>('GET', `items/${itemId}`);
  }

  public update(itemId: string, payload: UpdateItemRequest) {
    return this.request<ItemResponse>('PATCH', `items/${itemId}`, { json: payload });
  }
}
