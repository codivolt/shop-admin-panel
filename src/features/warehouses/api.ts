import { api } from '../../services/api';

export interface Warehouse {
  id: string;
  name: string;
  address: string | null;
  description: string | null;
  isActive: boolean;
  productCount: number;
  totalQuantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface WarehouseProduct {
  id: string;
  warehouseId: string;
  productId: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    name: string;
    sku: string | null;
    price: number;
    stock: number;
    imageUrl: string | null;
    category?: { id: string; name: string } | null;
    brand?: { id: string; name: string } | null;
  };
}

export interface WarehousePayload {
  name: string;
  address?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export interface WarehouseProductItem {
  productId: string;
  quantity: number;
}

export function getWarehouses(params?: any) {
  return api.get('/warehouses', { params });
}

export function getWarehouse(id: string) {
  return api.get<Warehouse>(`/warehouses/${id}`);
}

export function createWarehouse(data: WarehousePayload) {
  return api.post<Warehouse>('/warehouses', data);
}

export function updateWarehouse(id: string, data: WarehousePayload) {
  return api.put<Warehouse>(`/warehouses/${id}`, data);
}

export function deleteWarehouse(id: string) {
  return api.delete(`/warehouses/${id}`);
}

export function getWarehouseProducts(id: string, params?: any) {
  return api.get(`/warehouses/${id}/products`, { params });
}

export function addWarehouseProducts(
  id: string,
  items: WarehouseProductItem[],
) {
  return api.post(`/warehouses/${id}/products`, { items });
}

export function updateWarehouseProduct(
  id: string,
  productId: string,
  quantity: number,
) {
  return api.put(`/warehouses/${id}/products/${productId}`, { quantity });
}

export function removeWarehouseProduct(id: string, productId: string) {
  return api.delete(`/warehouses/${id}/products/${productId}`);
}
