import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteCategory, getCategories } from '../../features/categories/api';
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
import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const search = searchInput.trim();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  // debounce search so we don't hit the API on every keystroke
  useEffect(() => {
    setPage(1);
  }, [search]);
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['categories', page, limit, search],
    queryFn: async () => {
      const res = await getCategories({ page, limit, search });
      return res.data;
    },
  });
  const categories: Category[] = data?.data ?? [];
  const total = data?.total ?? 0;
  const activeCount = categories.filter((c) => c.isActive).length;
  const inactiveCount = categories.length - activeCount;
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteCategory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('دسته‌بندی با موفقیت حذف شد');
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف دسته‌بندی');
    },
  });
  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.CATEGORIES_VIEW);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.CATEGORIES_UPDATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.CATEGORIES_DELETE);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.CATEGORIES_CREATE);
  const columns: Column<Category>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام دسته‌بندی',
        sortable: true,
        width: '30%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 dark:shadow-black/30">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-fg">{row.name}</div>
              {row.parentId && <div className="text-[11px] text-muted-soft">زیرمجموعه</div>}
            </div>
          </div>
        ),
      },
      {
        key: 'slug',
        label: 'نامک (Slug)',
        sortable: true,
        width: '20%',
        render: (value: string) => (
          <code className="rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] text-muted" dir="ltr">
            {value || '-'}
          </code>
        ),
      },
      {
        key: 'description',
        label: 'توضیحات',
        width: '28%',
        render: (value: string | null) => (
          <span className="block max-w-[22rem] truncate text-muted" title={value || undefined}>
            {value || '—'}
          </span>
        ),
      },
      {
        key: 'isActive',
        label: 'وضعیت',
        width: '10%',
        align: 'center',
        render: (value: boolean) => (
          <StatusPill active={value} />
        ),
      },
      {
        key: 'actions',
        label: 'عملیات',
        width: '12%',
        align: 'center',
        render: (_value, row) => (
          <div className="flex items-center justify-center gap-1.5">
            {canUpdate && (
              <RowAction kind="edit" to={`/categories/${row.id}/edit`} name={row.name} />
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
  if (error) return <QueryErrorState title="خطا در بارگذاری دسته‌بندی‌ها" onRetry={refetch} />;
  return (
    <div className="space-y-6">
      <PageHeader
        title="دسته‌بندی‌ها"
        description="ساختار درختی دسته‌ها را مدیریت کنید؛ هر دسته می‌تواند ویژگی‌های اختصاصی داشته باشد."
        actions={
      <>
        {canCreate && (
          <Button variant="primary" size="md" className="w-full md:w-auto" onClick={() => navigate('/categories/add')}>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            افزودن دسته‌بندی
          </Button>
        )}
      </>
    }
      />
      {/* Stats */}
      <StatGrid cols={3}>
        <StatCard
          label="کل دسته‌بندی‌ها"
          value={total}
          color="primary"
          hint="در همه صفحات"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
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
          label="غیرفعال"
          value={inactiveCount}
          color="accent"
          hint="در صفحه جاری"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          }
        />
      </StatGrid>
      {/* Table */}
      {!canView ? (
        <AccessDenied resource="دسته‌بندی‌ها" />
      ) : (
        <DataTable<Category>
          columns={columns}
          data={categories}
          total={total}
          page={page}
          limit={limit}
          totalPages={data?.totalPages ?? 1}
          loading={isLoading}
          searchable
          searchPlaceholder="جستجوی دسته‌بندی…"
          onSearch={(value) => setSearchInput(value)}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هیچ دسته‌بندی‌ای یافت نشد"
          className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}
        />
      )}
      {/* Delete confirmation */}
      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="حذف دسته‌بندی"
        message={<>دسته‌بندی{' '}
              <span className="font-semibold text-fg">«{deleteTarget?.name}»</span>{' '}
              برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.</>}
        confirmLabel="حذف دسته‌بندی"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}