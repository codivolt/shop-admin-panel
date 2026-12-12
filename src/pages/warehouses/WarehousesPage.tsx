import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DataTable, { type Column } from '../../components/table/DataTable';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import Button from '../../components/button/Button';
import Modal from '../../components/layout/Modal';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import NoAccessState from '../../components/layout/NoAccessState';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import {
  createWarehouse,
  deleteWarehouse,
  getWarehouses,
  updateWarehouse,
  type Warehouse,
  type WarehousePayload,
} from '../../features/warehouses/api';

type FormState = {
  name: string;
  address: string;
  description: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: '',
  address: '',
  description: '',
  isActive: true,
};

export default function WarehousesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Warehouse | null>(null);

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_VIEW);
  const canCreate =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_CREATE);
  const canUpdate =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_UPDATE);
  const canDelete =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_DELETE);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['warehouses', page, limit, search],
    queryFn: async () => {
      const res = await getWarehouses({ page, limit, search });
      return res.data;
    },
    enabled: canView,
  });

  const warehouses: Warehouse[] = data?.data ?? [];
  const total = data?.total ?? 0;
  const activeCount = warehouses.filter((item) => item.isActive).length;
  const totalQuantity = warehouses.reduce(
    (sum, item) => sum + (item.totalQuantity ?? 0),
    0,
  );

  const createMutation = useMutation({
    mutationFn: (payload: WarehousePayload) => createWarehouse(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('انبار با موفقیت ایجاد شد');
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ایجاد انبار');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: WarehousePayload }) =>
      updateWarehouse(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('انبار با موفقیت بروزرسانی شد');
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی انبار');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteWarehouse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('انبار با موفقیت حذف شد');
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف انبار');
    },
  });

  const closeModal = () => {
    setOpenModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpenModal(true);
  };

  const openEdit = (warehouse: Warehouse) => {
    setEditing(warehouse);
    setForm({
      name: warehouse.name,
      address: warehouse.address ?? '',
      description: warehouse.description ?? '',
      isActive: warehouse.isActive,
    });
    setOpenModal(true);
  };

  const submitForm = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: WarehousePayload = {
      name: form.name.trim(),
      address: form.address.trim() || null,
      description: form.description.trim() || null,
      isActive: form.isActive,
    };

    if (!payload.name) {
      toast.error('نام انبار الزامی است');
      return;
    }

    if (editing) {
      updateMutation.mutate({ id: editing.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const columns: Column<Warehouse>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام انبار',
        sortable: true,
        width: '28%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-fg">{row.name}</div>
              <div className="truncate text-[11px] text-muted-soft">
                {row.address || 'بدون آدرس'}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'productCount',
        label: 'تعداد محصول',
        width: '14%',
        align: 'center',
        render: (value: number) => (
          <span className="font-mono text-[12px] text-fg" dir="ltr">
            {(value ?? 0).toLocaleString('fa-IR')}
          </span>
        ),
      },
      {
        key: 'totalQuantity',
        label: 'جمع موجودی',
        width: '16%',
        align: 'center',
        render: (value: number) => (
          <span className="font-mono text-[12px] text-fg" dir="ltr">
            {(value ?? 0).toLocaleString('fa-IR')}
          </span>
        ),
      },
      {
        key: 'isActive',
        label: 'وضعیت',
        width: '10%',
        align: 'center',
        render: (value: boolean) => <StatusPill active={value} />,
      },
      {
        key: 'actions',
        label: 'عملیات',
        width: '18%',
        align: 'center',
        render: (_value, row) => (
          <div className="flex items-center justify-center gap-1.5">
            {canView && (
              <Link
                to={`/warehouses/${row.id}`}
                className="rounded-lg bg-surface-2 px-2.5 py-1.5 text-[11px] font-semibold text-fg-soft transition-colors hover:bg-primary/10 hover:text-primary"
              >
                مدیریت محصولات
              </Link>
            )}
            {canUpdate && (
              <RowAction kind="edit" onClick={() => openEdit(row)} name={row.name} />
            )}
            {canDelete && (
              <RowAction
                kind="delete"
                onClick={() => setDeleteTarget(row)}
                name={row.name}
              />
            )}
          </div>
        ),
      },
    ],
    [canView, canUpdate, canDelete],
  );

  if (!canView) {
    return (
      <NoAccessState
        title="عدم دسترسی به انبارها"
        description="شما دسترسی مشاهده انبارها را ندارید."
        variant="card"
      />
    );
  }

  if (error) {
    return (
      <QueryErrorState
        title="خطا در بارگذاری انبارها"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="انبارها"
        description="انبارها را بسازید و محصولات را با موجودی هر انبار مدیریت کنید."
        actions={
          canCreate ? (
            <Button
              variant="primary"
              size="md"
              className="w-full md:w-auto"
              onClick={openCreate}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4v16m8-8H4" />
              </svg>
              افزودن انبار
            </Button>
          ) : undefined
        }
      />

      <StatGrid cols={3}>
        <StatCard
          label="کل انبارها"
          value={total}
          color="primary"
          hint="در همه صفحات"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
            </svg>
          }
        />
        <StatCard
          label="انبارهای فعال"
          value={activeCount}
          color="secondary"
          hint="در صفحه جاری"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="جمع موجودی"
          value={totalQuantity}
          color="accent"
          hint="در صفحه جاری"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
      </StatGrid>

      <DataTable<Warehouse>
        columns={columns}
        data={warehouses}
        total={total}
        page={page}
        limit={limit}
        totalPages={data?.totalPages ?? 1}
        loading={isLoading}
        searchable
        searchPlaceholder="جستجوی انبار…"
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onPageChange={setPage}
        onLimitChange={(value) => {
          setLimit(value);
          setPage(1);
        }}
        emptyMessage="هیچ انباری تعریف نشده است"
        className={
          isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'
        }
      />

      <Modal
        open={openModal}
        onClose={closeModal}
        title={editing ? 'ویرایش انبار' : 'افزودن انبار'}
        size="md"
      >
        <form onSubmit={submitForm} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">
              نام انبار <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="مثلاً انبار مرکزی"
              required
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">آدرس</label>
            <input
              value={form.address}
              onChange={(event) =>
                setForm({ ...form, address: event.target.value })
              }
              placeholder="آدرس انبار"
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">توضیحات</label>
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="توضیحات انبار"
              rows={3}
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-fg-soft">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm({ ...form, isActive: event.target.checked })
              }
              className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
            />
            انبار فعال است
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="w-full sm:w-auto"
              onClick={closeModal}
            >
              انصراف
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              className="w-full sm:w-auto"
              isLoading={
                (editing ? updateMutation : createMutation).isPending
              }
            >
              {editing ? 'ذخیره تغییرات' : 'ایجاد انبار'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="حذف انبار"
        message={
          <>
            انبار{' '}
            <span className="font-semibold text-fg">
              «{deleteTarget?.name}»
            </span>{' '}
            و همه محصولات داخل آن حذف می‌شود. این عمل قابل بازگشت نیست.
          </>
        }
        confirmLabel="حذف انبار"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
          deleteTarget && deleteMutation.mutate(deleteTarget.id)
        }
      />
    </div>
  );
}
