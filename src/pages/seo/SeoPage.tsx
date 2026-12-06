import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/button/Button';
import {
  getPageSeo,
  updatePageSeo,
  type PageSeoRow,
} from '../../features/seo/api';
import { useAppSelector } from '../../hooks/useRedux';

const PAGES = [
  { key: 'home', label: 'صفحه اصلی', path: '/' },
  { key: 'products', label: 'فروشگاه محصولات', path: '/products' },
  { key: 'categories', label: 'دسته‌بندی‌ها', path: '/categories' },
  { key: 'blog', label: 'بلاگ', path: '/blog' },
  { key: 'compare', label: 'مقایسه محصولات', path: '/compare' },
] as const;

type Draft = Record<string, { title: string; description: string }>;

export default function SeoPage() {
  const queryClient = useQueryClient();
  const { user } = useAppSelector((state: any) => state.auth);
  const canEdit = user?.role === 'admin' || user?.role === 'super_admin';

  const { data, isLoading, error } = useQuery<PageSeoRow[]>({
    queryKey: ['seo-pages'],
    queryFn: async () => (await getPageSeo()).data,
    enabled: canEdit,
  });

  const [drafts, setDrafts] = useState<Draft>({});

  useEffect(() => {
    if (!data) return;
    const next: Draft = {};
    for (const page of PAGES) {
      const row = data.find((item) => item.pageKey === page.key);
      next[page.key] = {
        title: row?.title ?? '',
        description: row?.description ?? '',
      };
    }
    setDrafts(next);
  }, [data]);

  const save = useMutation({
    mutationFn: (key: string) =>
      updatePageSeo(key, {
        title: drafts[key]?.title ?? '',
        description: drafts[key]?.description ?? '',
      }),
    onSuccess: () => {
      toast.success('تنظیمات سئو ذخیره شد');
      void queryClient.invalidateQueries({ queryKey: ['seo-pages'] });
    },
    onError: () => {
      toast.error('ذخیره نشد؛ دوباره تلاش کنید');
    },
  });

  const updateDraft = (key: string, field: 'title' | 'description', value: string) => {
    setDrafts((previous) => ({
      ...previous,
      [key]: {
        title: previous[key]?.title ?? '',
        description: previous[key]?.description ?? '',
        [field]: value,
      },
    }));
  };

  if (!canEdit) {
    return (
      <div className="space-y-6">
        <PageHeader title="سئوی صفحه‌ها" />
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
          دسترسی به این بخش فقط برای مدیر سیستم مجاز است.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="سئوی صفحه‌ها"
        description="عنوان و توضیح متای صفحه‌های اصلی سایت را این‌جا تعیین کنید؛ خالی گذاشتن هر فیلد یعنی استفاده از مقدار پیش‌فرض خود صفحه."
      />

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
          در حال دریافت تنظیمات…
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-accent">
          دریافت تنظیمات ناموفق بود؛ دوباره تلاش کنید.
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {PAGES.map((page) => {
          const draft = drafts[page.key] ?? { title: '', description: '' };
          const isSaving = save.isPending && save.variables === page.key;

          return (
            <section
              key={page.key}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-fg">{page.label}</h2>
                  <p dir="ltr" className="mt-0.5 text-xs text-muted">
                    {page.path}
                  </p>
                </div>
                <Button
                  size="sm"
                  isLoading={isSaving}
                  onClick={() => save.mutate(page.key)}
                >
                  ذخیره
                </Button>
              </div>

              <label className="mt-4 block text-xs font-semibold text-muted">
                عنوان متا (بدون «| رولچی»)
              </label>
              <input
                value={draft.title}
                maxLength={200}
                onChange={(event) =>
                  updateDraft(page.key, 'title', event.target.value)
                }
                className="mt-1 h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-fg outline-none transition focus:border-primary"
              />
              <p className="mt-1 text-[11px] text-muted">
                {draft.title.length} از ۲۰۰ کاراکتر
              </p>

              <label className="mt-3 block text-xs font-semibold text-muted">
                توضیح متا
              </label>
              <textarea
                value={draft.description}
                maxLength={320}
                rows={3}
                onChange={(event) =>
                  updateDraft(page.key, 'description', event.target.value)
                }
                className="mt-1 w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm leading-6 text-fg outline-none transition focus:border-primary"
              />
              <p className="mt-1 text-[11px] text-muted">
                {draft.description.length} از ۳۲۰ کاراکتر — حدود ۱۵۰ کاراکتر در نتایج گوگل دیده می‌شود.
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
