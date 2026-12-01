import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Card from '../../components/layout/Card';
import PageHeader from '../../components/layout/PageHeader';
import JalaliDatePicker from '../../components/input/JalaliDatePicker';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import DataTable, { type Column } from '../../components/table/DataTable';
import { getDashboardStats, type BestSellingProduct } from '../../features/dashboard/api';
import { formatCurrency, formatNumber } from '../../lib/format';

const DAY_MS = 24 * 60 * 60 * 1000;
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const CHART = {
  primary: 'rgb(var(--primary-rgb))',
  secondary: 'rgb(var(--secondary-rgb))',
  accent: 'rgb(var(--accent-rgb))',
  grid: 'var(--border)',
  axis: 'var(--muted)',
};

const PIE_COLORS = [
  CHART.primary,
  CHART.secondary,
  CHART.accent,
  'rgb(var(--primary-600-rgb))',
  'rgb(var(--secondary-600-rgb))',
  'rgb(var(--accent-600-rgb))',
];

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  color: 'var(--fg)',
  fontSize: 12,
};

type BestSellerRow = BestSellingProduct & { id: string };

const BEST_SELLER_COLUMNS: Column<BestSellerRow>[] = [
  {
    key: 'name',
    label: 'محصول',
    render: (_value, row) =>
      row.slug ? (
        <Link to={`/products/${row.slug}`} className="font-medium text-fg hover:text-primary">
          {row.name}
        </Link>
      ) : (
        <span className="font-medium text-fg">{row.name}</span>
      ),
  },
  {
    key: 'quantitySold',
    label: 'تعداد فروش',
    align: 'center',
    render: (value: number) => formatNumber(value),
  },
  {
    key: 'revenue',
    label: 'مبلغ فروش',
    align: 'center',
    render: (value: number) => formatCurrency(value),
  },
];

export default function DashboardPage() {
  const [from, setFrom] = useState(() => isoDate(new Date(Date.now() - 29 * DAY_MS)));
  const [to, setTo] = useState(() => isoDate(new Date()));

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['dashboard-stats', from, to],
    queryFn: async () => (await getDashboardStats({ from, to })).data,
  });

  const summary = data?.summary;
  const salesOverTime = data?.salesOverTime ?? [];
  const bestSellers = useMemo(() => data?.bestSellingProducts ?? [], [data]);
  const statusBreakdown = data?.statusBreakdown ?? [];

  const bestSellerRows = useMemo<BestSellerRow[]>(
    () =>
      bestSellers.map((product, index) => ({
        ...product,
        id: product.productId ?? `row-${index}`,
      })),
    [bestSellers],
  );

  const chartBestSellers = useMemo(
    () =>
      bestSellers.slice(0, 5).map((product) => ({
        name: product.name,
        quantity: product.quantitySold,
      })),
    [bestSellers],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="داشبورد"
        description="گزارش فروش و آمار عملکرد فروشگاه در بازه زمانی دلخواه"
        actions={
          <>
            <div className="w-44">
              <JalaliDatePicker label="از تاریخ" value={from} onChange={setFrom} />
            </div>
            <div className="w-44">
              <JalaliDatePicker label="تا تاریخ" value={to} onChange={setTo} />
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-11 self-end rounded-xl border border-border bg-surface-2 px-4 text-sm font-medium text-fg transition hover:border-primary hover:text-primary disabled:opacity-50"
            >
              {isFetching ? 'در حال بارگذاری…' : 'بروزرسانی'}
            </button>
          </>
        }
      />

      <StatGrid cols={4}>
        <StatCard
          label="تعداد فروش"
          value={summary?.paidOrders ?? 0}
          color="primary"
          hint="سفارش‌های پرداخت‌شده"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17" />
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="17" cy="20" r="1.5" />
            </svg>
          }
        />
        <StatCard
          label="مبلغ فروش"
          value={formatCurrency(summary?.totalRevenue ?? 0)}
          color="secondary"
          hint="مجموع مبلغ سفارش‌های پرداخت‌شده"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="تعداد سفارش"
          value={summary?.totalOrders ?? 0}
          color="accent"
          hint="کل سفارش‌های ثبت‌شده در بازه"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="میانگین ارزش سفارش"
          value={formatCurrency(summary?.averageOrderValue ?? 0)}
          color="neutral"
          hint={`${formatNumber(summary?.uniqueCustomers ?? 0)} مشتری یکتا`}
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
          }
        />
      </StatGrid>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" padding="md">
          <h3 className="mb-4 text-base font-bold text-fg">روند فروش</h3>
          <div className="h-64 w-full" data-testid="sales-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesOverTime} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={CHART.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: CHART.axis, fontSize: 11 }}
                  tickFormatter={(value: string) =>
                    new Date(value).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' })
                  }
                  minTickGap={24}
                  stroke={CHART.grid}
                />
                <YAxis
                  tick={{ fill: CHART.axis, fontSize: 11 }}
                  tickFormatter={(value: number) => formatNumber(value)}
                  width={48}
                  stroke={CHART.grid}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={(value: string) =>
                    new Date(value).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
                  }
                  formatter={(value: number) => [formatCurrency(value), 'مبلغ فروش']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={CHART.primary}
                  strokeWidth={2}
                  fill="url(#salesFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="md">
          <h3 className="mb-4 text-base font-bold text-fg">پرفروش‌ترین محصولات</h3>
          <div className="h-64 w-full" data-testid="best-sellers-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartBestSellers} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART.axis, fontSize: 11 }} stroke={CHART.grid} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: CHART.axis, fontSize: 11 }}
                  width={96}
                  stroke={CHART.grid}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`${formatNumber(value)} عدد`, 'تعداد فروش']} />
                <Bar dataKey="quantity" fill={CHART.secondary} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card padding="md">
          <h3 className="mb-4 text-base font-bold text-fg">وضعیت سفارش‌ها</h3>
          <div className="h-64 w-full" data-testid="status-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {statusBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`${formatNumber(value)} سفارش`, 'تعداد']} />
                <Legend wrapperStyle={{ fontSize: 12, color: CHART.axis }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2" padding="md">
          <h3 className="mb-4 text-base font-bold text-fg">محصولات پرفروش</h3>
          <DataTable<BestSellerRow>
            columns={BEST_SELLER_COLUMNS}
            data={bestSellerRows}
            loading={isLoading}
            total={bestSellerRows.length}
            emptyMessage="در این بازه فروشی ثبت نشده است"
          />
        </Card>
      </div>
    </div>
  );
}