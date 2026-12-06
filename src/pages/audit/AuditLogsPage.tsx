import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '../../features/audit/api';
import DataTable, { type Column } from '../../components/table/DataTable';
import Breadcrumb from '../../components/layout/Breadcrumb';
import PageHeader from '../../components/layout/PageHeader';
import Input from '../../components/input/Input';
import Button from '../../components/button/Button';
import { formatDateTime } from '../../lib/format';

interface AuditLog {
  id: string;
  userId: string | null;
  userName: string | null;
  userPhone: string | null;
  userRole: string | null;
  method: string;
  path: string;
  action: string | null;
  resource: string | null;
  resourceId: string | null;
  details: Record<string, unknown> | null;
  statusCode: number | null;
  errorMessage: string | null;
  ip: string | null;
  createdAt: string;
}

const METHOD_COLORS: Record<string, string> = {
  POST: 'bg-emerald-500/10 text-emerald-500',
  PUT: 'bg-amber-500/10 text-amber-500',
  PATCH: 'bg-sky-500/10 text-sky-500',
  DELETE: 'bg-rose-500/10 text-rose-500',
};

const ACTION_LABELS: Record<string, string> = {
  CREATE: 'ایجاد',
  UPDATE: 'ویرایش',
  DELETE: 'حذف',
  CANCEL: 'لغو سفارش',
  UPDATE_STATUS: 'تغییر وضعیت سفارش',
  UPDATE_PAYMENT: 'تغییر وضعیت پرداخت',
  ASSIGN_COURIER: 'تخصیص پیک',
  DELIVER: 'تحویل سفارش',
  LOGIN: 'ورود',
  LOGOUT: 'خروج',
  REFRESH_TOKEN: 'تمدید توکن',
  VERIFY: 'تأیید',
  SEND_CODE: 'ارسال کد',
  UPLOAD_RECEIPT: 'آپلود فیش',
  UPLOAD_AVATAR: 'آپلود آواتار',
  UPLOAD: 'آپلود فایل',
  EXPIRE_RECEIPT_ORDERS: 'انقضای سفارش‌ها',
  MARK_ALL_READ: 'خواندن همه اعلان‌ها',
  MARK_READ: 'خواندن اعلان',
};

const RESOURCE_LABELS: Record<string, string> = {
  orders: 'سفارش‌ها',
  users: 'کاربران',
  products: 'محصولات',
  categories: 'دسته‌بندی‌ها',
  brands: 'برندها',
  articles: 'مقالات',
  discounts: 'کدهای تخفیف',
  delivery: 'روش‌های ارسال',
  'payment-accounts': 'روش‌های پرداخت',
  notifications: 'اعلان‌ها',
  permissions: 'دسترسی‌ها',
  addresses: 'آدرس‌ها',
  favorites: 'علاقه‌مندی‌ها',
  cart: 'سبد خرید',
  auth: 'احراز هویت',
  files: 'فایل‌ها',
  'seo-pages': 'صفحات سئو',
  search: 'جستجو',
  dashboard: 'داشبورد',
};

const ROLE_LABELS: Record<string, string> = {
  customer: 'کاربر',
  admin: 'مدیر',
  super_admin: 'مدیر ارشد',
  courier: 'پیک',
};

function actionLabel(action: string | null, method: string): string {
  if (action && ACTION_LABELS[action]) return ACTION_LABELS[action];
  if (method === 'POST') return ACTION_LABELS.CREATE;
  if (method === 'PUT' || method === 'PATCH') return ACTION_LABELS.UPDATE;
  if (method === 'DELETE') return ACTION_LABELS.DELETE;
  return action ?? method;
}

function resourceLabel(resource: string | null, path: string): string {
  const key = resource ?? path.split('/').filter(Boolean)[0] ?? '';
  return RESOURCE_LABELS[key] ?? key ?? '—';
}

function summarizeDetails(details: Record<string, unknown> | null): string {
  if (!details) return '—';
  const body = details.body;
  if (!body || typeof body !== 'object') {
    return Object.keys(details).length ? JSON.stringify(details) : '—';
  }
  const entries = Object.entries(body as Record<string, unknown>)
    .filter(([, value]) => value !== '[redacted]')
    .slice(0, 3)
    .map(([key, value]) => {
      const text =
        typeof value === 'object' ? JSON.stringify(value) : String(value);
      return `${key}: ${text.length > 40 ? `${text.slice(0, 40)}…` : text}`;
    });
  return entries.length ? entries.join(' | ') : '—';
}

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [resource, setResource] = useState('');

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['audit-logs', page, limit, search, action, resource],
    queryFn: async () => {
      const res = await getAuditLogs({
        page,
        limit,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(action ? { action } : {}),
        ...(resource ? { resource } : {}),
      });
      return res.data;
    },
  });

  const logs: AuditLog[] = data?.data ?? [];
  const total = data?.total ?? 0;

  const resetPage = () => setPage(1);

  const columns: Column<AuditLog>[] = [
    {
      key: 'user',
      label: 'کاربر',
      width: '22%',
      render: (_v, row) => (
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-fg">
            {row.userName || '—'}
          </div>
          <div className="text-[11px] text-muted" dir="ltr">
            {row.userPhone || row.userId || ''}
          </div>
          {row.userRole ? (
            <div className="mt-0.5 text-[10px] text-muted-soft">
              {ROLE_LABELS[row.userRole] ?? row.userRole}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: 'action',
      label: 'عملیات',
      width: '16%',
      align: 'center',
      render: (_v, row) => (
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-fg">
            {actionLabel(row.action, row.method)}
          </span>
          <span
            className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
              METHOD_COLORS[row.method] ?? 'bg-surface-2 text-muted'
            }`}
            dir="ltr"
          >
            {row.method}
          </span>
        </div>
      ),
    },
    {
      key: 'resource',
      label: 'منبع',
      width: '20%',
      render: (_v, row) => (
        <div className="min-w-0">
          <div className="text-xs text-fg">
            {resourceLabel(row.resource, row.path)}
          </div>
          {row.resourceId ? (
            <div
              className="truncate font-mono text-[10px] text-muted"
              dir="ltr"
              title={row.resourceId}
            >
              {row.resourceId}
            </div>
          ) : null}
          <div
            className="truncate font-mono text-[10px] text-muted-soft"
            dir="ltr"
            title={row.path}
          >
            {row.path}
          </div>
        </div>
      ),
    },
    {
      key: 'details',
      label: 'جزییات',
      width: '20%',
      render: (_v, row) => {
        const summary = summarizeDetails(row.details);
        return (
          <span
            className="block truncate text-[11px] text-muted"
            dir="ltr"
            title={row.details ? JSON.stringify(row.details) : undefined}
          >
            {summary}
          </span>
        );
      },
    },
    {
      key: 'statusCode',
      label: 'وضعیت',
      width: '9%',
      align: 'center',
      render: (value: number | null, row) => {
        if (value === null) return <span className="text-xs text-muted">—</span>;
        const ok = value < 400;
        return (
          <span
            className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
              ok
                ? 'bg-emerald-500/10 text-emerald-500'
                : 'bg-rose-500/10 text-rose-500'
            }`}
            title={row.errorMessage ?? undefined}
          >
            {ok ? 'موفق' : value}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'زمان',
      width: '13%',
      render: (value: string) => (
        <span className="text-[11px] text-muted">{formatDateTime(value)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumb />
      <PageHeader
        title="گزارش فعالیت‌ها"
        description="تمام عملیات ثبت‌شده توسط کاربران و مدیران؛ مشخص است چه کسی، چه زمانی و روی چه چیزی عمل انجام داده است."
        actions={
          <Button
            variant="outline"
            size="md"
            onClick={() => refetch()}
            isLoading={isFetching && !isLoading}
          >
            به‌روزرسانی
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-surface p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            name="search"
            label="جستجو"
            placeholder="نام، شماره موبایل، مسیر یا شناسه"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-muted">
              نوع عملیات
            </label>
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            >
              <option value="">همه</option>
              {Object.entries(ACTION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-muted">منبع</label>
            <select
              value={resource}
              onChange={(e) => {
                setResource(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            >
              <option value="">همه</option>
              {Object.entries(RESOURCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">
          خطا در بارگذاری گزارش‌ها. دوباره تلاش کنید.
        </div>
      ) : (
        <DataTable<AuditLog>
          columns={columns}
          data={logs}
          total={total}
          page={page}
          limit={limit}
          totalPages={data?.totalPages ?? 1}
          loading={isLoading}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هنوز عملیاتی ثبت نشده است"
          className={
            isFetching && !isLoading
              ? 'opacity-70 transition-opacity'
              : 'transition-opacity'
          }
        />
      )}
    </div>
  );
}
