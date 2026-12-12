import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createReferralTier, deleteReferralTier, getReferralStats, getReferralTiers, updateReferralTier } from '../../features/referral/api';
import Button from '../../components/button/Button';
import toast from 'react-hot-toast';
import DataTable, { type Column } from '../../components/table/DataTable';
import StatCard from '../../components/stats/StatCard';
import Toman from '../../components/ui/Toman';
import StatGrid from '../../components/stats/StatGrid';
import Modal from '../../components/layout/Modal';
import PageHeader from '../../components/layout/PageHeader';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import Input from '../../components/input/Input';
import AmountInput from '../../components/input/AmountInput';

import StatusPill from '../../components/table/StatusPill';
import RowAction from '../../components/table/RowAction';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import NoAccessState from '../../components/layout/NoAccessState';
interface ReferralStat {
  totalUsers: number;
  usersWithReferrals: number;
  totalReferrals: number;
  topReferrers: Array<{
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    referralCode: string | null;
    referralCount: number;
  }>;
}

interface ReferralTier {
  id: string;
  minReferrals: number;
  discountPercent?: number;
  discountAmount?: number;
  name?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateTierData {
  minReferrals: number;
  discountPercent?: number;
  discountAmount?: number;
  name?: string;
  description?: string;
  isActive?: boolean;
}

export default function ReferralPage() {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const search = searchInput.trim();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<ReferralTier | null>(null);
  const [tierModalOpen, setTierModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<ReferralTier | null>(null);
  const [tierForm, setTierForm] = useState<CreateTierData>({
    minReferrals: 1,
    discountPercent: 0,
    discountAmount: 0,
    name: '',
    description: '',
    isActive: true,
  });

  useEffect(() => {
    setPage(1);
  }, [search]);

  // Fetch referral stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['referral-stats'],
    queryFn: async () => {
      const res = await getReferralStats();
      return res.data as ReferralStat;
    },
  });

  // Fetch referral tiers
  const { data: tiers, isLoading: tiersLoading } = useQuery({
    queryKey: ['referral-tiers'],
    queryFn: async () => {
      const res = await getReferralTiers();
      return res.data as ReferralTier[];
    },
  });

  // Create tier mutation
  const createTierMutation = useMutation({
    mutationFn: async (data: CreateTierData) => {
      const res = await createReferralTier(data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('سطح رفرال با موفقیت ایجاد شد');
      setTierModalOpen(false);
      setEditingTier(null);
      resetTierForm();
      queryClient.invalidateQueries({ queryKey: ['referral-tiers'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ایجاد سطح رفرال');
    },
  });

  // Update tier mutation
  const updateTierMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CreateTierData }) => {
      const res = await updateReferralTier(id, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('سطح رفرال با موفقیت بروزرسانی شد');
      setTierModalOpen(false);
      setEditingTier(null);
      resetTierForm();
      queryClient.invalidateQueries({ queryKey: ['referral-tiers'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی سطح رفرال');
    },
  });

  // Delete tier mutation
  const deleteTierMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteReferralTier(id);
    },
    onSuccess: () => {
      toast.success('سطح رفرال با موفقیت حذف شد');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['referral-tiers'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف سطح رفرال');
    },
  });

  const resetTierForm = () => {
    setTierForm({
      minReferrals: 1,
      discountPercent: 0,
      discountAmount: 0,
      name: '',
      description: '',
      isActive: true,
    });
  };

  const handleOpenCreateTier = () => {
    setEditingTier(null);
    resetTierForm();
    setTierModalOpen(true);
  };

  const handleEditTier = (tier: ReferralTier) => {
    setEditingTier(tier);
    setTierForm({
      minReferrals: tier.minReferrals,
      discountPercent: tier.discountPercent || 0,
      discountAmount: tier.discountAmount || 0,
      name: tier.name || '',
      description: tier.description || '',
      isActive: tier.isActive,
    });
    setTierModalOpen(true);
  };

  const handleSubmitTier = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTier) {
      updateTierMutation.mutate({ id: editingTier.id, data: tierForm });
    } else {
      createTierMutation.mutate(tierForm);
    }
  };

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.USERS_VIEW);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.USERS_CREATE);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.USERS_UPDATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.USERS_DELETE);

  const tierColumns: Column<ReferralTier>[] = useMemo(
    () => [
      {
        key: 'name',
        label: 'نام سطح',
        width: '20%',
        render: (value: string | undefined) => value || '—',
      },
      {
        key: 'minReferrals',
        label: 'حداقل رفرال',
        width: '15%',
        align: 'center',
        render: (value: number) => <span className="font-mono text-lg font-semibold">{value}</span>,
      },
      {
        key: 'discountPercent',
        label: 'درصد تخفیف',
        width: '15%',
        align: 'center',
        render: (value: number | undefined) => (value ? `${value}%` : '—'),
      },
      {
        key: 'discountAmount',
        label: 'مبلغ تخفیف',
        width: '15%',
        align: 'center',
        render: (value: number | undefined) => (value ? <>{value.toLocaleString()} <Toman /></> : '—'),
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
        width: '15%',
        align: 'center',
        render: (_value: unknown, row: ReferralTier) => (
          <div className="flex items-center justify-center gap-1.5">
            {canUpdate && (
              <RowAction kind="edit" onClick={() => handleEditTier(row)} />
            )}
            {canDelete && (
              <RowAction kind="delete" onClick={() => setDeleteTarget(row)} />
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete]
  );

  const fullName = (user: { firstName: string | null; lastName: string | null; email: string }) =>
    [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;

  if (!canView) {
    return <NoAccessState title="عدم دسترسی به مدیریت رفرال" description="شما دسترسی مشاهده این بخش را ندارید." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="مدیریت رفرال"
        description="تنظیم سطوح رفرال، مشاهده آمار و مدیریت کاربران برتر"
        actions={
          <>
            {canCreate && (
              <Button variant="primary" size="md" className="w-full md:w-auto" onClick={handleOpenCreateTier}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                افزودن سطح رفرال
              </Button>
            )}
          </>
        }
      />

      {/* Stats */}
      <StatGrid cols={4}>
        <StatCard
          label="کل کاربران"
          value={stats?.totalUsers ?? 0}
          color="primary"
          hint="کل کاربران ثبت‌نام کرده"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8z" />
            </svg>
          }
        />
        <StatCard
          label="کاربران با رفرال"
          value={stats?.usersWithReferrals ?? 0}
          color="secondary"
          hint="کاربرانی که با کد رفرال ثبت‌نام کرده‌اند"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zm12 10v-2a4 4 0 00-3-3.87" />
            </svg>
          }
        />
        <StatCard
          label="کل رفرال‌ها"
          value={stats?.totalReferrals ?? 0}
          color="accent"
          hint="تعداد کل رفرال‌های موفق"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.82 13.82a1 1 0 011.415 0l3 3a1 1 0 01-1.414 1.415l-3-3a1 1 0 010-1.415z" />
              <path d="M2.39 12c0-4.418 2.52-8.104 6.002-9.67a4 4 0 012.496 1.19A7.972 7.972 0 0121.61 12c0 4.419-2.52 8.105-6.002 9.67a4 4 0 01-2.496-1.19 7.97 7.97 0 01-6.212 0z" />
            </svg>
          }
        />
        <StatCard
          label="سطوح رفرال"
          value={tiers?.length ?? 0}
          color="neutral"
          hint="تعداد سطوح تعریف شده"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21v-4M3 10v-4M3 4v4M12 21v-8M12 4v8M21 21v-4m0-11v4M21 4v4M6 3h12M6 21h12" />
            </svg>
          }
        />
      </StatGrid>

      {/* Top Referrers */}
      {stats && stats.topReferrers && stats.topReferrers.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-fg">بهترین معرفین</h3>
          <DataTable<ReferralStat['topReferrers'][0]>
            columns={[
              {
                key: 'referralCode',
                label: 'کد رفرال',
                width: '15%',
                render: (value: string | null) => (
                  <span className="font-mono text-base font-medium text-stone-900 tracking-wider">{value || '—'}</span>
                ),
              },
              {
                key: 'name',
                label: 'نام کاربر',
                width: '25%',
                render: (_v, row) => fullName(row),
              },
              {
                key: 'email',
                label: 'ایمیل',
                width: '25%',
                render: (value: string) => <span className="text-[11px] text-muted" dir="ltr">{value}</span>,
              },
              {
                key: 'referralCount',
                label: 'تعداد رفرال',
                width: '15%',
                align: 'center',
                render: (value: number) => <span className="font-bold text-primary text-lg">{value}</span>,
              },
            ]}
            data={stats.topReferrers ?? []}
            total={stats.topReferrers?.length ?? 0}
            page={1}
            limit={10}
            totalPages={1}
            loading={statsLoading}
            className="bg-card"
          />
        </div>
      )}

      {/* Referral Tiers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-fg">سطوح رفرال</h3>
          {canCreate && (
            <Button variant="primary" size="sm" onClick={handleOpenCreateTier}>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              افزودن سطح
            </Button>
          )}
        </div>
        <DataTable<ReferralTier>
          columns={tierColumns}
          data={tiers ?? []}
          total={tiers?.length ?? 0}
          page={page}
          limit={limit}
          totalPages={1}
          loading={tiersLoading}
          searchable
          searchPlaceholder="جستجوی نام سطح…"
          onSearch={(value) => setSearchInput(value)}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هیچ سطح رفرالی تعریف نشده است"
          className="bg-card"
        />
      </div>

      {/* Create/Edit Tier Modal */}
      <Modal open={tierModalOpen} onClose={() => { setTierModalOpen(false); setEditingTier(null); resetTierForm(); }} title={editingTier ? 'ویرایش سطح رفرال' : 'افزودن سطح رفرال'} size="lg">
        <form onSubmit={handleSubmitTier} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="tier-min-referrals"
              label="حداقل تعداد رفرال *"
              type="number"
              value={String(tierForm.minReferrals)}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTierForm({ ...tierForm, minReferrals: parseInt(e.target.value) || 1 })}
              required
            />
            <Input
              name="tier-name"
              label="نام سطح"
              placeholder="مثال: نقره، طلا، الماس"
              value={tierForm.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTierForm({ ...tierForm, name: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="tier-discount-percent"
              label="درصد تخفیف (%)"
              type="number"
              value={String(tierForm.discountPercent || 0)}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTierForm({ ...tierForm, discountPercent: parseInt(e.target.value) || 0 })}
            />
            <AmountInput
              name="tier-discount-amount"
              label="مبلغ تخفیف ثابت (تومان)"
              value={tierForm.discountAmount}
              onChange={(value) => setTierForm({ ...tierForm, discountAmount: value })}
            />
          </div>

          <Input
            name="tier-description"
            label="توضیحات"
            placeholder="توضیحات این سطح..."
            value={tierForm.description}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTierForm({ ...tierForm, description: e.target.value })}
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="tier-is-active"
              checked={tierForm.isActive}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTierForm({ ...tierForm, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="tier-is-active" className="text-sm text-fg cursor-pointer">
              فعال
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end pt-2">
            <Button type="button" variant="ghost" size="sm" className="w-full sm:w-auto" onClick={() => { setTierModalOpen(false); setEditingTier(null); resetTierForm(); }}>
              انصراف
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              isLoading={createTierMutation.isPending || updateTierMutation.isPending}
            >
              {editingTier ? 'ذخیره تغییرات' : 'افزودن سطح'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDeleteModal
        open={!!deleteTarget}
        title="حذف سطح رفرال"
        message={<>سطح رفرال{' '}
              <span className="font-semibold text-fg">
                «{deleteTarget?.name || `${deleteTarget?.minReferrals} رفرال`}»
              </span>{' '}
              برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.</>}
        confirmLabel="حذف سطح"
        loading={deleteTierMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTierMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}