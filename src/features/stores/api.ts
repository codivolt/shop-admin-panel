import { api } from '../../services/api';

export interface Store {
  id: string;
  name: string;
  code: string | null;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StorePayload {
  name: string;
  code?: string | null;
  phone?: string | null;
  address?: string | null;
  isActive?: boolean;
}

export function getStores() {
  return api.get<Store[]>('/stores');
}

export function getStore(id: string) {
  return api.get<Store>(`/stores/${id}`);
}

export function createStore(data: StorePayload) {
  return api.post<Store>('/stores', data);
}

export function updateStore(id: string, data: Partial<StorePayload>) {
  return api.put<Store>(`/stores/${id}`, data);
}