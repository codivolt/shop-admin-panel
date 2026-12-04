import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDeliveryMethod, deleteDeliveryMethod, getDeliveryMethods, updateDeliveryMethod } from '../../features/delivery/api';
import Button from '../../components/button/Button';
import toast from 'react-hot-toast';
import DataTable, { type Column } from '../../components/table/DataTable';
import PageHeader from '../../components/layout/PageHeader';
import AmountInput from '../../components/input/AmountInput';
import StatGrid from '../../components/stats/StatGrid';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import Modal from '../../components/layout/Modal';

import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import NoAccessState from '../../components/layout/NoAccessState';
interface DeliveryMethod {
  id: string;
  name: string;
  price: number;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function DeliveryPage() {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<DeliveryMethod | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    price: string;
    description: string;
    isActive: boolean;
  }>({
    name: '',
    price: '',
    description: '',
    isActive: true,
  });

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.DELIVERY_VIEW);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.DELIVERY_CREATE);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.DELIVERY_UPDATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.DELIVERY_DELETE);

  const { data, isLoading, error, refetch } = useQuery<DeliveryMethod[]>({
    queryKey: ['delivery'],
    queryFn: async () => {
      const res = await getDeliveryMethods();
      // Handle different response structures
      return (res.data?.data ?? res.data ?? []) as DeliveryMethod[];
    },
  });

  const deliveryMethods: DeliveryMethod[] = Array.isArray(data) ? data : [];

  const createMutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      price: number;
      description: string | null;
      isActive: boolean;
    }) => {
      const res = await createDeliveryMethod(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery'] });
      toast.success('روش ارسال با موفقیت ایجاد شد');
      setOpenModal(false);
      setFormData({
        name: '',
        price: '',
        description: '',
        isActive: true,
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ایجاد روش ارسال');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await updateDeliveryMethod(id, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery'] });
      toast.success('روش ارسال با موفقیت بروزرسانی شد');
      setOpenModal(false);
      setEditingId(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی روش ارسال');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteDeliveryMethod(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery'] });
      toast.success('روش ارسال با موفقیت حذف شد');
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف روش ارسال');
    },
  });

  useEffect(() => {
    if (editingId) {
      const item = deliveryMethods.find((d) => d.id === editingId);
      if (item) {
        setFormData({
          name: item.name,
          price: item.price.toString(),
          description: item.description ?? '',
          isActive: item.isActive,
        });
      }
    } else {
      setFormData({
        name: '',
        price: '',
        description: '',
        isActive: true,
      });
    }
  }, [editingId]);

  const columns: Column<DeliveryMethod>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام روش ارسال',
        sortable: true,
        width: '35%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 dark:shadow-black/30">
              <span className="text-xs font-bold text-fg-soft">
                {row.name.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-fg">{row.name}</div>
              <div className="text-[11px] text-muted-soft">
                {row.isActive ? 'فعال' : 'غیرفعال'}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'price',
        label: 'قیمت (تومان)',
        width: '20%',
        align: 'right',
        render: (value: number) => (
          <span className="font-mono text-[11px] text-fg" dir="ltr">
            {value.toLocaleString('fa-IR')}
          </span>
        ),
      },
      {
        key: 'description',
        label: 'توضیحات',
        width: '30%',
        render: (value: string | null) => (
          <span className="block max-w-[24rem] truncate text-muted" title={value || undefined}>
            {value || '—'}
          </span>
        ),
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
        width: '13%',
        align: 'center',
        render: (_value, row) => (
          <div className="flex items-center justify-center gap-1.5">
            {canUpdate && (
              <RowAction
                kind="edit"
                onClick={() => {
                  setEditingId(row.id);
                  setOpenModal(true);
                }}
              />
            )}
            {canDelete && (
              <RowAction kind="delete" onClick={() => setDeleteTarget(row)} name={row.name} />
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete]
  );

  if (!canView) {
    return <NoAccessState title="عدم دسترسی به روش‌های ارسال" description="شما دسترسی مشاهده روش‌های ارسال را ندارید." variant="card" />;
  }

  if (error) return <QueryErrorState title="خطا در بارگذاری روش‌های ارسال" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="روش‌های ارسال"
        description="روش‌های ارسال کالا و قیمت هر روش را مدیریت کنید."
        actions={
          <>
            {canCreate && (
              <Button
                variant="primary"
                size="md"
                className="w-full md:w-auto"
                onClick={() => {
                  setEditingId(null);
                  setOpenModal(true);
                }}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v16m8-8H4" />
                </svg>
                افزودن روش ارسال
              </Button>
            )}
          </>
        }
      />

      <StatGrid cols={3}>
        <div className="card-elevated p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <path d="M4 7v10l8 4M4 7l8-4m8 4v10M12 7V3m0 14l-8-4 8-4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-fg">کل روش‌ها</p>
              <p className="text-sm font-medium text-fg">{deliveryMethods.length}</p>
            </div>
          </div>
        </div>
        <div className="card-elevated p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 12a3 3 0 11-6 0" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-fg">فعاله</p>
              <p className="text-sm font-medium text-fg">
                {deliveryMethods.filter((d) => d.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="card-elevated p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-muted-soft">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 12a3 3 0 11-6 0" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-fg">غیرفعاله</p>
              <p className="text-sm font-medium text-fg">
                {deliveryMethods.filter((d) => !d.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </StatGrid>

      <DataTable<DeliveryMethod>
        columns={columns}
        data={deliveryMethods}
        total={deliveryMethods.length}
        loading={isLoading}
        emptyMessage="هیچ روش ارسالی تعریف نشده است"
      />

      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={editingId ? 'ویرایش روش ارسال' : 'افزودن روش ارسال'}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const payload = {
              name: formData.name.trim(),
              price: Number(formData.price),
              description: formData.description.trim() || null,
              isActive: formData.isActive,
            };
            if (editingId) {
              updateMutation.mutate({ id: editingId, payload });
            } else {
              createMutation.mutate(payload);
            }
          }}
          className="space-y-5"
        >
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">نام روش ارسال</label>
            <input
              placeholder="مثلاً پست ایران"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <AmountInput
              label="قیمت (تومان)"
              value={formData.price}
              onChange={(value) => setFormData({ ...formData, price: String(value) })}
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">توضیحات</label>
            <input
              placeholder="توضیحات روش ارسال..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">وضعیت</label>
            <select
              value={formData.isActive ? 'true' : 'false'}
              onChange={(e) =>
                setFormData({ ...formData, isActive: e.target.value === 'true' })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            >
              <option value="true">فعال</option>
              <option value="false">غیرفعال</option>
            </select>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              size="sm"
              className="w-full sm:w-auto"
              type="button"
              onClick={() => setOpenModal(false)}
            >
              انصراف
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              isLoading={
                (editingId ? updateMutation : createMutation).isPending
              }
            >
              {editingId ? 'ذخیره تغییرات' : 'ایجاد روش'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="حذف روش ارسال"
        message={<>روش ارسال{' '}
              <span className="font-semibold text-fg">
                «{deleteTarget?.name}»
              </span>{' '}
              برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.</>}
        confirmLabel="حذف روش ارسال"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
      />
    </div>
  );
}
