import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import DataTable, { type Column } from '../../components/table/DataTable';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import Button from '../../components/button/Button';
import Modal from '../../components/layout/Modal';
import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import NoAccessState from '../../components/layout/NoAccessState';
import { useAppSelector } from '../../hooks/useRedux';
import { useStore } from '../../context/StoreContext';
import {
  createStore,
  getStores,
  updateStore,
  type Store,
  type StorePayload,
} from '../../features/stores/api';

type FormState = {
  name: string;
  code: string;
  phone: string;
  address: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: '',
  code: '',
  phone: '',
  address: '',
  isActive: true,
};

export default function StoresPage() {
  const queryClient = useQueryClient();
  const { user } = useAppSelector((state: any) => state.auth);
  const { selectedStore, selectStore, isSuperAdmin, refreshStores } = useStore();

  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const isSuper = isSuperAdmin || user?.role === 'super_admin';
  const canView = true;
  const canManage = isSuper;

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await getStores();
      return res.data;
    },
    enabled: canView,
  });

  const stores: Store[] = data ?? [];
  const total = stores.length;
  const activeCount = stores.filter((item) => item.isActive).length;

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

  const openEdit = (store: Store) => {
    setEditing(store);
    setForm({
      name: store.name,
      code: store.code ?? '',
      phone: store.phone ?? '',
      address: store.address ?? '',
      isActive: store.isActive,
    });
    setOpenModal(true);
  };

  const createMutation = useMutation({
    mutationFn: (payload: StorePayload) => createStore(payload),
    onSuccess: async (res) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('مغازه ساخته شد');
      await refreshStores();
      selectStore(res.data);
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ساخت مغازه');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: StorePayload }) =>
      updateStore(id, payload),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      toast.success('مغازه بروزرسانی شد');
      await refreshStores();
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی مغازه');
    },
  });

  const submitForm = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: StorePayload = {
      name: form.name.trim(),
      code: form.code.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      isActive: form.isActive,
    };

    if (!payload.name) {
      toast.error('نام مغازه الزامی است');
      return;
    }

    if (editing) {
      updateMutation.mutate({ id: editing.id, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const columns: Column<Store>[] = [
    {
      key: 'name',
      label: 'نام مغازه',
      width: '26%',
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
              {row.code || 'بدون کد'}
            </div>
          </div>
          {selectedStore?.id === row.id && (
            <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              فعال
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'تلفن',
      width: '16%',
      render: (value: string | null) => (
        <span className="text-[12px] text-fg-soft" dir="ltr">
          {value || '—'}
        </span>
      ),
    },
    {
      key: 'address',
      label: 'آدرس',
      width: '26%',
      render: (value: string | null) => (
        <span className="truncate text-[12px] text-muted-soft">
          {value || '—'}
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
      width: '22%',
      align: 'center',
      render: (_value, row) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => selectStore(row)}
            className="rounded-lg bg-surface-2 px-2.5 py-1.5 text-[11px] font-semibold text-fg-soft transition-colors hover:bg-primary/10 hover:text-primary"
          >
            انتخاب
          </button>
          {canManage && (
            <RowAction kind="edit" onClick={() => openEdit(row)} name={row.name} />
          )}
        </div>
      ),
    },
  ];

  if (!canView) {
    return (
      <NoAccessState
        title="عدم دسترسی به مغازه‌ها"
        description="شما دسترسی مشاهده مغازه‌ها را ندارید."
        variant="card"
      />
    );
  }

  if (error) {
    return <QueryErrorState title="خطا در بارگذاری مغازه‌ها" onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="مغازه‌ها"
        description="مغازه‌ها را بسازید و مغازه فعال را برای کار انتخاب کنید."
        actions={
          canManage ? (
            <Button variant="primary" size="md" className="w-full md:w-auto" onClick={openCreate}>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v16m8-8H4" />
              </svg>
              افزودن مغازه
            </Button>
          ) : undefined
        }
      />

      <StatGrid cols={3}>
        <StatCard label="کل مغازه‌ها" value={total} color="primary" hint="در همه صفحات" icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" /></svg>} />
        <StatCard label="مغازه‌های فعال" value={activeCount} color="secondary" hint="در صفحه جاری" icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        <StatCard label="مغازه فعال" value={selectedStore?.name ?? '—'} color="accent" hint="انتخاب‌شده" icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>} />
      </StatGrid>

      <DataTable<Store>
        columns={columns}
        data={stores}
        total={total}
        page={1}
        limit={Math.max(total, 1)}
        totalPages={1}
        loading={isLoading}
        emptyMessage="هیچ مغازه‌ای تعریف نشده است"
        className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}
      />

      <Modal open={openModal} onClose={closeModal} title={editing ? 'ویرایش مغازه' : 'افزودن مغازه'} size="md">
        <form onSubmit={submitForm} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">
              نام مغازه <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="مثلاً مغازه دو"
              required
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">کد مغازه</label>
            <input
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
              placeholder="STORE-2"
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">تلفن</label>
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="09123456789"
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">آدرس</label>
            <input
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
              placeholder="آدرس مغازه"
              className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-fg-soft">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
            />
            مغازه فعال است
          </label>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" size="sm" type="button" className="w-full sm:w-auto" onClick={closeModal}>
              انصراف
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              className="w-full sm:w-auto"
              isLoading={(editing ? updateMutation : createMutation).isPending}
            >
              {editing ? 'ذخیره تغییرات' : 'ساخت مغازه'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}