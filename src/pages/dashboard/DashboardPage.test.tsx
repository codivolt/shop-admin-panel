import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';

import { renderWithProviders } from '../../test/render';
import DashboardPage from './DashboardPage';
import { getDashboardStats } from '../../features/dashboard/api';

vi.mock('../../features/dashboard/api', () => ({
  getDashboardStats: vi.fn(),
}));

const mockedGetDashboardStats = vi.mocked(getDashboardStats);

const STATS = {
  range: { from: '2024-01-01', to: '2024-01-31' },
  summary: {
    totalOrders: 5,
    paidOrders: 3,
    totalRevenue: 1500000,
    averageOrderValue: 500000,
    uniqueCustomers: 2,
  },
  bestSellingProducts: [
    {
      productId: 'p1',
      name: 'محصول تست',
      slug: 'test-product',
      imageUrl: null,
      quantitySold: 4,
      revenue: 1200000,
    },
  ],
  salesOverTime: [{ date: '2024-01-02', orders: 2, revenue: 900000 }],
  statusBreakdown: [{ name: 'در انتظار', value: 5 }],
  paymentBreakdown: [{ name: 'پرداخت شده', value: 3 }],
};

describe('DashboardPage', () => {
  beforeEach(() => {
    mockedGetDashboardStats.mockReset();
    mockedGetDashboardStats.mockResolvedValue({ data: STATS } as never);
  });

  it('renders the heading, stat cards and best-selling products', async () => {
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole('heading', { name: 'داشبورد' })).toBeInTheDocument();
    expect((await screen.findAllByText('تعداد فروش')).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('مبلغ فروش')).length).toBeGreaterThan(0);
    expect(await screen.findByText('تعداد سفارش')).toBeInTheDocument();
    expect(await screen.findByText('میانگین ارزش سفارش')).toBeInTheDocument();

    expect((await screen.findAllByText('محصول تست')).length).toBeGreaterThan(0);
    expect(screen.getByTestId('sales-chart')).toBeInTheDocument();
    expect(screen.getByTestId('best-sellers-chart')).toBeInTheDocument();
    expect(screen.getByTestId('status-chart')).toBeInTheDocument();
  });

  it('requests stats for the selected date range', async () => {
    renderWithProviders(<DashboardPage />);

    await screen.findByText('تعداد سفارش');
    expect(mockedGetDashboardStats).toHaveBeenCalledWith(
      expect.objectContaining({
        from: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        to: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }),
    );
  });
});