import { api } from '../../services/api';

export interface DashboardSummary {
  totalOrders: number;
  paidOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  uniqueCustomers: number;
}

export interface BestSellingProduct {
  productId: string | null;
  name: string;
  slug: string | null;
  imageUrl: string | null;
  quantitySold: number;
  revenue: number;
}

export interface SalesPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface NameValue {
  name: string;
  value: number;
}

export interface DashboardStats {
  range: { from: string; to: string };
  summary: DashboardSummary;
  bestSellingProducts: BestSellingProduct[];
  salesOverTime: SalesPoint[];
  statusBreakdown: NameValue[];
  paymentBreakdown: NameValue[];
}

export function getDashboardStats(params: { from?: string; to?: string }) {
  return api.get<DashboardStats>('/dashboard/stats', { params });
}