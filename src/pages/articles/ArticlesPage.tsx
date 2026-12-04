import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getArticles, deleteArticle } from '../../features/articles/api';
import Button from '../../components/button/Button';
import { useNavigate } from 'react-router-dom';
import DataTable, { type Column } from '../../components/table/DataTable';
import StatCard from '../../components/stats/StatCard';
import StatGrid from '../../components/stats/StatGrid';
import PageHeader from '../../components/layout/PageHeader';
import AccessDenied from '../../components/layout/AccessDenied';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import toast from 'react-hot-toast';
import QueryErrorState from '../../components/layout/QueryErrorState';
import RowAction from '../../components/table/RowAction';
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
              <RowAction kind="edit" to={`/articles/${row.id}/edit`} name={row.title} />
            )}
            {canDelete && (
              <RowAction
                kind="delete"
                onClick={() => setPendingDelete(row)}
                name={row.title}
              />
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete],
  );
  if (error) return <QueryErrorState title="خطا در بارگذاری مقالات" onRetry={refetch} />;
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