import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteProduct, getProducts } from '../../features/products/api';
import Button from '../../components/button/Button';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DataTable, { type Column } from '../../components/table/DataTable';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import PageHeader from '../../components/layout/PageHeader';
import AccessDenied from '../../components/layout/AccessDenied';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import { formatCurrency } from '../../lib/format';
import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import BulkPriceModal from './BulkPriceModal';
interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  categoryId: string;
  categoryName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
function StockBadge({ stock }: { stock: number }) {
  const tone =
    stock <= 0
      ? { cls: 'bg-[rgba(239,68,68,0.12)] text-red-400', dot: 'bg-red-400', label: 'ناموجود' }
      : stock <= 5
        ? { cls: 'bg-[rgba(245,158,11,0.12)] text-amber-400', dot: 'bg-amber-400', label: 'کم‌موجود' }
        : { cls: 'bg-[rgba(16,185,129,0.12)] text-emerald-400', dot: 'bg-emerald-400', label: 'موجود' };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {tone.label} · {stock.toLocaleString('fa-IR')}
    </span>
  );
}
export default function ProductsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const search = searchInput.trim();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [bulkPriceOpen, setBulkPriceOpen] = useState(false);
  useEffect(() => {
    setPage(1);
  }, [search]);
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['products', page, limit, search],
    queryFn: async () => {
      const res = await getProducts({ page, limit, search });
      return res.data;
    },
  });
  const products: Product[] = data?.data ?? [];
  const total = data?.total ?? 0;
  const activeCount = products.filter((p) => p.isActive).length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('محصول با موفقیت حذف شد');
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف محصول');
    },
  });
  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_VIEW);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_UPDATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_DELETE);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_CREATE);
  const columns: Column<Product>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'محصول',
        sortable: true,
        width: '34%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 dark:shadow-black/30">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-fg">{row.name}</div>
              <div className="truncate text-[11px] text-muted">
                {row.categoryName || row.slug || '—'}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'price',
        label: 'قیمت',
        width: '22%',
        align: 'right',
        render: (value: number) => (
          <span className="font-medium text-fg">{formatCurrency(value)}</span>
        ),
      },
      {
        key: 'stock',
        label: 'موجودی',
        width: '16%',
        align: 'center',
        render: (value: number) => <StockBadge stock={Number(value) || 0} />,
      },
      {
        key: 'isActive',
        label: 'وضعیت',
        width: '12%',
        align: 'center',
        render: (value: boolean) => (
          <StatusPill active={value} />
        ),
      },
      {
        key: 'actions',
        label: 'عملیات',
        width: '16%',
        align: 'center',
        render: (_value, row) => (
          <div className="flex items-center justify-center gap-1.5">
            {canUpdate && (
              <RowAction kind="edit" to={`/products/${row.id}/edit`} name={row.name} />
            )}
            {canDelete && (
              <RowAction kind="delete" onClick={() => setDeleteTarget(row)} name={row.name} />
            )}
          </div>
        ),
      },
    ],
    []
  );
  if (error) return <QueryErrorState title="خطا در بارگذاری محصولات" onRetry={refetch} />;
  return (
    <div className="space-y-6">
      <PageHeader
        title="محصولات"
        description="کاتالوگ محصولات فروشگاه را مدیریت کنید؛ قیمت، موجودی و وضعیت نمایش هر محصول."
        actions={
      <>
        {canUpdate && (
          <Button
            variant="outline"
            size="md"
            className="w-full md:w-auto"
            onClick={() => setBulkPriceOpen(true)}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            ویرایش دسته‌جمعی
          </Button>
        )}
        {canCreate && (
          <Button variant="primary" size="md" className="w-full md:w-auto" onClick={() => navigate('/products/add')}>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            افزودن محصول
          </Button>
        )}
      </>
    }
      />
      {/* Stats */}
      <StatGrid cols={3}>
        <StatCard
          label="کل محصولات"
          value={total}
          color="primary"
          hint="در همه صفحات"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
        <StatCard
          label="فعال"
          value={activeCount}
          color="secondary"
          hint="در صفحه جاری"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="کم‌موجود / ناموجود"
          value={lowStockCount}
          color="accent"
          hint="موجودی ۵ یا کمتر در این صفحه"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z" />
            </svg>
          }
        />
      </StatGrid>
      {/* Table */}
      {!canView ? (
        <AccessDenied resource="محصولات" />
      ) : (
        <DataTable<Product>
          columns={columns}
          data={products}
          total={total}
          page={page}
          limit={limit}
          totalPages={data?.totalPages ?? 1}
          loading={isLoading}
          searchable
          searchPlaceholder="جستجوی نام یا نامک محصول…"
          onSearch={(value) => setSearchInput(value)}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هیچ محصولی یافت نشد"
          className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}
        />
      )}
      {/* Delete confirmation */}
      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="حذف محصول"
        message={<>محصول <span className="font-semibold text-fg">«{deleteTarget?.name}»</span> برای
              همیشه حذف می‌شود. این عمل قابل بازگشت نیست.</>}
        confirmLabel="حذف محصول"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
      {/* Bulk price update */}
      <BulkPriceModal open={bulkPriceOpen} onClose={() => setBulkPriceOpen(false)} />
    </div>
  );
}