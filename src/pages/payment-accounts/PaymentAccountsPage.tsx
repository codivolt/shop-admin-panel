import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPaymentAccount, deletePaymentAccount, getPaymentAccounts, updatePaymentAccount } from '../../features/payment-accounts/api';
import Button from '../../components/button/Button';
import toast from 'react-hot-toast';
import DataTable, { type Column } from '../../components/table/DataTable';
import PageHeader from '../../components/layout/PageHeader';
import StatGrid from '../../components/stats/StatGrid';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import Modal from '../../components/layout/Modal';

import QueryErrorState from '../../components/layout/QueryErrorState';
import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import NoAccessState from '../../components/layout/NoAccessState';
type PaymentAccountType = 'card_to_card' | 'sheba' | 'cash_on_delivery' | 'crypto';

interface PaymentAccount {
  id: string;
  name: string;
  type: PaymentAccountType;
  bankName: string | null;
  accountHolder: string | null;
  cardNumber: string | null;
  sheba: string | null;
  cryptoAddress: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const TYPE_LABELS: Record<PaymentAccountType, string> = {
  card_to_card: 'کارت به کارت',
  sheba: 'شبا',
  cash_on_delivery: 'پرداخت عند تحویل',
  crypto: 'ارز دیجیتال',
};

export default function PaymentAccountsPage() {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<PaymentAccount | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    type: PaymentAccountType;
    bankName: string;
    accountHolder: string;
    cardNumber: string;
    sheba: string;
    cryptoAddress: string;
    isActive: boolean;
    sortOrder: string;
  }>({
    name: '',
    type: 'card_to_card',
    bankName: '',
    accountHolder: '',
    cardNumber: '',
    sheba: '',
    cryptoAddress: '',
    isActive: true,
    sortOrder: '0',
  });

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.PAYMENTS_VIEW);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.PAYMENTS_CREATE);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.PAYMENTS_UPDATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.PAYMENTS_DELETE);

  const { data, isLoading, error, refetch } = useQuery<PaymentAccount[]>({
    queryKey: ['payment-accounts'],
    queryFn: async () => {
      const res = await getPaymentAccounts();
      return (res.data?.data ?? res.data ?? []) as PaymentAccount[];
    },
  });

  const accounts: PaymentAccount[] = Array.isArray(data) ? data : [];

  const createMutation = useMutation({
    mutationFn: async (payload: {
      name: string;
      type: PaymentAccountType;
      bankName: string | null;
      accountHolder: string | null;
      cardNumber: string | null;
      sheba: string | null;
      cryptoAddress: string | null;
      isActive: boolean;
      sortOrder: number;
    }) => {
      const res = await createPaymentAccount(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-accounts'] });
      toast.success('روش پرداخت با موفقیت ایجاد شد');
      setOpenModal(false);
      setFormData({
        name: '',
        type: 'card_to_card',
        bankName: '',
        accountHolder: '',
        cardNumber: '',
        sheba: '',
        cryptoAddress: '',
        isActive: true,
        sortOrder: '0',
      });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ایجاد روش پرداخت');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await updatePaymentAccount(id, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-accounts'] });
      toast.success('روش پرداخت با موفقیت بروزرسانی شد');
      setOpenModal(false);
      setEditingId(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی روش پرداخت');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deletePaymentAccount(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-accounts'] });
      toast.success('روش پرداخت با موفقیت حذف شد');
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف روش پرداخت');
    },
  });

  useEffect(() => {
    if (editingId) {
      const item = accounts.find((d) => d.id === editingId);
      if (item) {
        setFormData({
          name: item.name,
          type: item.type,
          bankName: item.bankName ?? '',
          accountHolder: item.accountHolder ?? '',
          cardNumber: item.cardNumber ?? '',
          sheba: item.sheba ?? '',
          cryptoAddress: item.cryptoAddress ?? '',
          isActive: item.isActive,
          sortOrder: item.sortOrder.toString(),
        });
      }
    } else {
      setFormData({
        name: '',
        type: 'card_to_card',
        bankName: '',
        accountHolder: '',
        cardNumber: '',
        sheba: '',
        cryptoAddress: '',
        isActive: true,
        sortOrder: '0',
      });
    }
  }, [editingId]);

  const columns: Column<PaymentAccount>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام روش پرداخت',
        sortable: true,
        width: '24%',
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
                {TYPE_LABELS[row.type]} · {row.isActive ? 'فعال' : 'غیرفعال'}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'type',
        label: 'نوع',
        width: '16%',
        align: 'center',
        render: (value: PaymentAccountType) => (
          <span className="text-[11px] font-medium text-fg" dir="ltr">
            {TYPE_LABELS[value]}
          </span>
        ),
      },
      {
        key: 'cardNumber',
        label: 'شماره کارت / شبا',
        width: '28%',
        render: (row: PaymentAccount) => (
          <span className="text-[11px] font-mono text-fg-soft" dir="ltr" title={row.cardNumber || row.sheba || '—'}>
            {row.cardNumber || row.sheba || '—'}
          </span>
        ),
      },
      {
        key: 'sortOrder',
        label: 'ترتیب',
        width: '10%',
        align: 'center',
        render: (value: number) => (
          <span className="text-[11px] font-mono text-fg" dir="ltr">
            {value}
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
              <RowAction kind="edit" onClick={() => {
                  setEditingId(row.id);
                  setOpenModal(true);
                }} />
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
    return <NoAccessState title="عدم دسترسی به روش‌های پرداخت" description="شما دسترسی مشاهده روش‌های پرداخت را ندارید." variant="card" />;
  }

  if (error) return <QueryErrorState title="خطا در بارگذاری روش‌های پرداخت" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="روش‌های پرداخت"
        description="روش‌های پرداخت و حسابات واریز را مدیریت کنید."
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
                افزودن روش پرداخت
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
              <p className="text-sm font-medium text-fg">{accounts.length}</p>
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
                {accounts.filter((d) => d.isActive).length}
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
                {accounts.filter((d) => !d.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </StatGrid>

      <DataTable<PaymentAccount>
        columns={columns}
        data={accounts}
        total={accounts.length}
        loading={isLoading}
        emptyMessage="هیچ روش پرداختی تعریف نشده است"
      />

      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title={editingId ? 'ویرایش روش پرداخت' : 'افزودن روش پرداخت'}
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const payload = {
              name: formData.name.trim(),
              type: formData.type,
              bankName: formData.bankName.trim() || null,
              accountHolder: formData.accountHolder.trim() || null,
              cardNumber: formData.cardNumber.trim() || null,
              sheba: formData.sheba.trim() || null,
              cryptoAddress: formData.cryptoAddress.trim() || null,
              isActive: formData.isActive,
              sortOrder: Number(formData.sortOrder) || 0,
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
            <label className="block text-sm font-medium text-fg">نام روش پرداخت</label>
            <input
              placeholder="مثلاً کارت به کارت بانک ملی"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">نوع روش پرداخت</label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value as PaymentAccountType })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            >
              <option value="card_to_card">کارت به کارت</option>
              <option value="sheba">شبا</option>
              <option value="cash_on_delivery">پرداخت عند تحویل</option>
              <option value="crypto">ارز دیجیتال</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">نام بانک</label>
            <input
              placeholder="مثلاً ملی"
              value={formData.bankName}
              onChange={(e) =>
                setFormData({ ...formData, bankName: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">صاحب حساب</label>
            <input
              placeholder="نام صاحب حساب"
              value={formData.accountHolder}
              onChange={(e) =>
                setFormData({ ...formData, accountHolder: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">شماره کارت</label>
            <input
              placeholder="۶۰۳۷۹۹۱۲۳۴۵۶۷۸۹۰"
              value={formData.cardNumber}
              onChange={(e) =>
                setFormData({ ...formData, cardNumber: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">شماره شبا</label>
            <input
              placeholder="IR123456789012345678901234"
              value={formData.sheba}
              onChange={(e) =>
                setFormData({ ...formData, sheba: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">آدرس کیف پول ارزی</label>
            <input
              placeholder="آدرس کیف پول (مثلاً USDT TRC20)"
              value={formData.cryptoAddress}
              onChange={(e) =>
                setFormData({ ...formData, cryptoAddress: e.target.value })
              }
              className="w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-fg">ترتیب نمایش</label>
            <input
              type="number"
              placeholder="0"
              value={formData.sortOrder}
              onChange={(e) =>
                setFormData({ ...formData, sortOrder: e.target.value })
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
        title="حذف روش پرداخت"
        message={<>روش پرداخت{' '}
              <span className="font-semibold text-fg">
                «{deleteTarget?.name}»
              </span>{' '}
              برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.</>}
        confirmLabel="حذف روش پرداخت"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
      />
    </div>
  );
}
