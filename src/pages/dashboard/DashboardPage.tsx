import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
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

const STATUS_COLORS: Record<string, string> = {
  'در انتظار': '#fbbf24',
  'در حال پردازش': '#22d3ee',
  'ارسال شده': '#ff2d6f',
  'تحویل شده': '#34d399',
  'لغو شده': '#f87171',
  'ناموفق': '#f87171',
};
const statusColor = (name: string) => STATUS_COLORS[name] ?? CHART.primary;

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  color: 'var(--fg)',
  fontSize: 12,
};

type BestSellerRow = BestSellingProduct & { id: string };

export default function DashboardPage() {
  const [from, setFrom] = useState(() => isoDate(new Date(Date.now() - 29 * DAY_MS)));
  const [to, setTo] = useState(() => isoDate(new Date()));

  const { data, isFetching, refetch } = useQuery({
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
    <div className="space-y-4" style={{ zoom: 0.7 }}> 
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
          value={formatCurrency(Math.round(summary?.averageOrderValue ?? 0))}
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
              <AreaChart data={salesOverTime} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.5} />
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
                  minTickGap={28}
                  stroke={CHART.grid}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="revenue"
                  tick={{ fill: CHART.axis, fontSize: 11 }}
                  tickFormatter={(value: number) => formatNumber(value)}
                  width={52}
                  stroke={CHART.grid}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="orders"
                  orientation="right"
                  tick={{ fill: CHART.axis, fontSize: 11 }}
                  allowDecimals={false}
                  width={32}
                  stroke={CHART.grid}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={(value: string) =>
                    new Date(value).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
                  }
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? formatCurrency(value) : `${formatNumber(value)} سفارش`,
                    name === 'revenue' ? 'مبلغ فروش' : 'تعداد سفارش',
                  ]}
                />
                <Area
                  yAxisId="revenue"
                  type="monotone"
                  dataKey="revenue"
                  name="revenue"
                  stroke={CHART.primary}
                  strokeWidth={2.5}
                  fill="url(#salesFill)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0, fill: CHART.primary }}
                />
                <Line
                  yAxisId="orders"
                  type="monotone"
                  dataKey="orders"
                  name="orders"
                  stroke={CHART.secondary}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0, fill: CHART.secondary }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, color: CHART.axis, paddingTop: 8 }}
                  formatter={(value: string) =>
                    value === 'revenue' ? 'مبلغ فروش' : 'تعداد سفارش'
                  }
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="md">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-fg">پرفروش‌ترین محصولات</h3>
            <span className="text-xs text-muted">بر اساس تعداد فروش</span>
          </div>
          <div className="space-y-3" data-testid="best-sellers-chart">
            {chartBestSellers.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted">
                <span className="text-sm">در این بازه فروشی ثبت نشده است</span>
              </div>
            ) : (
              (() => {
                const max = Math.max(...chartBestSellers.map((item) => item.quantity), 1);
                return (
                  <ul className="space-y-3">
                    {chartBestSellers.map((item, index) => {
                      const pct = Math.round((item.quantity / max) * 100);
                      return (
                        <li key={`${item.name}-${index}`} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="flex min-w-0 items-center gap-2">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-muted">
                                {index + 1}
                              </span>
                              <span className="break-words text-fg-soft" title={item.name}>
                                {item.name}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs font-semibold text-fg">
                              {formatNumber(item.quantity)} عدد
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-secondary to-secondary-600 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                );
              })()
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card padding="md" className="flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-fg">وضعیت سفارش‌ها</h3>
            <span className="text-xs text-muted">
              {formatNumber(statusBreakdown.reduce((sum, entry) => sum + entry.value, 0))} سفارش
            </span>
          </div>
          {(() => {
            const total = statusBreakdown.reduce((sum, entry) => sum + entry.value, 0);
            if (total === 0) {
              return (
                <div
                  className="flex h-52 w-full flex-col items-center justify-center gap-2 text-muted"
                  data-testid="status-chart"
                >
                  <svg className="h-10 w-10 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                    <path d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    <path d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                  </svg>
                  <span className="text-sm">در این بازه سفارشی ثبت نشده است</span>
                </div>
              );
            }
            return (
              <>
                <div className="relative h-52 w-full" data-testid="status-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={86}
                        paddingAngle={3}
                        cornerRadius={6}
                        stroke="none"
                      >
                        {statusBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={statusColor(entry.name)} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value: number, name: string) => [
                          `${formatNumber(value)} سفارش (${Math.round((value / total) * 100)}%)`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-fg">{formatNumber(total)}</span>
                    <span className="text-[11px] text-muted">کل سفارش‌ها</span>
                  </div>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {statusBreakdown.map((entry) => {
                    const pct = Math.round((entry.value / total) * 100);
                    const color = statusColor(entry.name);
                    return (
                      <li key={entry.name} className="flex items-center gap-3 text-sm">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
                        <span className="min-w-0 flex-1 truncate text-fg-soft">{entry.name}</span>
                        <span className="text-xs text-muted">{formatNumber(entry.value)}</span>
                        <span className="w-9 text-left text-xs font-semibold text-fg">{pct}%</span>
                        <div className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-surface-2">
                          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            );
          })()}
        </Card>

        <Card className="lg:col-span-2" padding="md">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-fg">محصولات پرفروش</h3>
            <span className="text-xs text-muted">بر اساس مبلغ فروش</span>
          </div>
          {bestSellerRows.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted">
              <span className="text-sm">در این بازه فروشی ثبت نشده است</span>
            </div>
          ) : (
            (() => {
              const maxRevenue = Math.max(...bestSellerRows.map((row) => row.revenue), 1);
              return (
                <ul className="space-y-3">
                  {bestSellerRows.map((row, index) => {
                    const pct = Math.round((row.revenue / maxRevenue) * 100);
                    return (
                      <li key={row.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-muted">
                              {index + 1}
                            </span>
                            {row.slug ? (
                              <Link to={`/products/${row.slug}`} className="min-w-0 truncate font-medium text-fg hover:text-primary">
                                {row.name}
                              </Link>
                            ) : (
                              <span className="min-w-0 truncate font-medium text-fg">{row.name}</span>
                            )}
                          </span>
                          <span className="shrink-0 text-xs text-muted">
                            {formatNumber(row.quantitySold)} عدد
                          </span>
                          <span className="shrink-0 text-xs font-semibold text-fg">
                            {formatCurrency(row.revenue)}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-primary to-primary-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              );
            })()
          )}
        </Card>
      </div>
    </div>
  );
}