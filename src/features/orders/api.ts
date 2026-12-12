import { api } from '../../services/api';

export function getAdminOrders(params?: any) {
  return api.get('/orders/admin', { params });
}

export function createPosSale(data: {
  items: { productId: string; quantity: number }[];
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  paymentMethod: 'cash' | 'card';
  discountAmount?: number;
}) {
  return api.post('/orders/admin/pos', data);
}

export interface PosCustomer {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string;
}

export function searchPosCustomers(search: string) {
  return api.get('/orders/admin/pos/customers', { params: { search } });
}

export function createPosCustomer(data: {
  firstName: string;
  lastName?: string;
  phone: string;
}) {
  return api.post<PosCustomer>('/orders/admin/pos/customers', data);
}
