import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getArticles, deleteArticle } from '../../features/articles/api';
import Button from '../../components/button/Button';
import { Link, useNavigate } from 'react-router-dom';
import DataTable, { type Column } from '../../components/table/DataTable';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import Breadcrumb from '../../components/layout/Breadcrumb';
import PageHeader from '../../components/layout/PageHeader';
import AccessDenied from '../../components/layout/AccessDenied';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import toast from 'react-hot-toast';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  authorName: string | null;
  status: 'draft' | 'published';
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function ArticlesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState('');
  const search = searchInput.trim();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pendingDelete, setPendingDelete] = useState<Article | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['articles', page, limit, search],
    queryFn: async () => {
      const res = await getArticles({ page, limit, search });
      return res.data;
    },
  });

  const articles: Article[] = data?.data ?? [];
  const total = data?.total ?? 0;
  const publishedCount = articles.filter((a) => a.status === 'published').length;
  const draftCount = articles.length - publishedCount;

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView = isSuperAdmin || permissions.includes(PERMISSIONS.ARTICLES_VIEW);
  const canUpdate = isSuperAdmin || permissions.includes(PERMISSIONS.ARTICLES_UPDATE);
  const canCreate = isSuperAdmin || permissions.includes(PERMISSIONS.ARTICLES_CREATE);
  const canDelete = isSuperAdmin || permissions.includes(PERMISSIONS.ARTICLES_DELETE);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteArticle(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success('مقاله حذف شد');
      setPendingDelete(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف مقاله');
    },
  });

  const columns: Column<Article>[] = useMemo(
    () => [
      {
        key: 'title',
        label: 'عنوان مقاله',
        sortable: true,
        width: '34%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            {row.coverImage ? (
              <img
                src={row.coverImage}
                alt={row.title}
                className="h-10 w-14 shrink-0 rounded-lg border border-border bg-surface-2 object-cover"
              />
            ) : (
              <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-card-from to-card-to text-xs font-bold text-fg-soft">
                {row.title?.charAt(0) || '؟'}
              </div>
            )}
            <span className="truncate font-medium text-fg">{row.title}</span>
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
        key: 'status',
        label: 'وضعیت',
        width: '12%',
        align: 'center',
        render: (value: 'draft' | 'published') => (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              value === 'published'
                ? 'bg-[rgba(16,185,129,0.12)] text-emerald-400'
                : 'bg-surface-2 text-muted'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${value === 'published' ? 'bg-emerald-400' : 'bg-muted-soft'}`} />
            {value === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
          </span>
        ),
      },
      {
        key: 'createdAt',
        label: 'تاریخ ایجاد',
        sortable: true,
        width: '16%',
        render: (value: string) => (
          <span className="text-muted">{new Date(value).toLocaleDateString('fa-IR')}</span>
        ),
      },
      {
        key: 'actions',
        label: 'عملیات',
        width: '14%',
        align: 'center',
        render: (_value, row) => (
          <div className="flex items-center justify-center gap-1.5">
            {canUpdate && (
              <Link
                to={`/articles/${row.id}/edit`}
                title="ویرایش"
                aria-label={`ویرایش ${row.title}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 transition-all hover:text-primary active:scale-95"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            )}
            {canDelete && (
              <button
                type="button"
                title="حذف"
                aria-label={`حذف ${row.title}`}
                onClick={() => setPendingDelete(row)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 transition-all hover:text-[#f87171] active:scale-95"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete],
  );

  if (error) {
    return (
      <div className="space-y-4">
        <Breadcrumb />
        <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(239,68,68,0.10)] text-red-400">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-fg">خطا در بارگذاری مقالات</p>
            <p className="mt-1 text-sm text-muted">اتصال به سرور برقرار نشد. دوباره تلاش کنید.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="مقالات"
        description="مقالات و محتوای سئوی سایت را مدیریت کنید."
        actions={
          <>
            {canCreate && (
              <Button variant="primary" size="md" className="w-full md:w-auto" onClick={() => navigate('/articles/add')}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v16m8-8H4" />
                </svg>
                افزودن مقاله
              </Button>
            )}
          </>
        }
      />

      <StatGrid cols={3}>
        <StatCard
          label="کل مقالات"
          value={total}
          color="primary"
          hint="در همه صفحات"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 006.5 22H20V2H6.5A2.5 2.5 0 004 4.5v15z" />
            </svg>
          }
        />
        <StatCard
          label="منتشرشده"
          value={publishedCount}
          color="secondary"
          hint="در صفحه جاری"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="پیش‌نویس"
          value={draftCount}
          color="accent"
          hint="در صفحه جاری"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          }
        />
      </StatGrid>

      {!canView ? (
        <AccessDenied resource="مقالات" />
      ) : (
        <DataTable<Article>
          columns={columns}
          data={articles}
          total={total}
          page={page}
          limit={limit}
          totalPages={data?.totalPages ?? 1}
          loading={isLoading}
          searchable
          searchPlaceholder="جستجوی مقاله…"
          onSearch={(value) => setSearchInput(value)}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هیچ مقاله‌ای یافت نشد"
          className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : 'transition-opacity'}
        />
      )}

      <ConfirmDeleteModal
        open={!!pendingDelete}
        title="حذف مقاله"
        message={pendingDelete ? `آیا از حذف «${pendingDelete.title}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.` : ''}
        loading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
      />
    </div>
  );
}