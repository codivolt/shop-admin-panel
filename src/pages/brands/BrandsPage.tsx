import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBrands } from '../../features/brands/api';
import Button from '../../components/button/Button';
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
interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export default function BrandsPage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const search = searchInput.trim();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  useEffect(() => {
    setPage(1);
  }, [search]);
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['brands', page, limit, search],
    queryFn: async () => {
      const res = await getBrands({ page, limit, search });
      return res.data;
    },
  });
  const brands: Brand[] = data?.data ?? [];
  const total = data?.total ?? 0;
  const activeCount = brands.filter((b) => b.isActive).length;
  const inactiveCount = brands.length - activeCount;
  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.BRANDS_VIEW);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.BRANDS_UPDATE);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.BRANDS_CREATE);
  const columns: Column<Brand>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام برند',
        sortable: true,
        width: '32%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            {row.logo ? (
              <img
                src={row.logo}
                alt={row.name}
                className="h-9 w-9 shrink-0 rounded-xl border border-border bg-surface-2 object-contain p-1"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-card-from to-card-to text-xs font-bold text-fg-soft shadow-md shadow-black/10 dark:shadow-black/30">
                {row.name?.charAt(0) || '؟'}
              </div>
            )}
            <span className="truncate font-medium text-fg">{row.name}</span>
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
        width: '26%',
        render: (value: string | null) => (
          <span className="block max-w-[20rem] truncate text-muted" title={value || undefined}>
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
              <RowAction kind="edit" to={`/brands/${row.id}/edit`} name={row.name} />
            )}
          </div>
        ),
      },
    ],
    []
  );
  if (error) return <QueryErrorState title="خطا در بارگذاری برندها" onRetry={refetch} />;
  return (
    <div className="space-y-6">
      <PageHeader
        title="برندها"
        description="برندهای فروشگاه را مدیریت کنید و برای هر کدام لوگو و وضعیت نمایش تعیین کنید."
        actions={
      <>
        {canCreate && (
          <Button variant="primary" size="md" className="w-full md:w-auto" onClick={() => navigate('/brands/add')}>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            افزودن برند
          </Button>
        )}
      </>
    }
      />
      {/* Stats */}
      <StatGrid cols={3}>
        <StatCard
          label="کل برندها"
          value={total}
          color="primary"
          hint="در همه صفحات"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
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
        <AccessDenied resource="برندها" />
      ) : (
        <DataTable<Brand>
          columns={columns}
          data={brands}
          total={total}
          page={page}
          limit={limit}
          totalPages={data?.totalPages ?? 1}
          loading={isLoading}
          searchable
          searchPlaceholder="جستجوی برند…"
          onSearch={(value) => setSearchInput(value)}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هیچ برندی یافت نشد"
          className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}
        />
      )}
    </div>
  );
}