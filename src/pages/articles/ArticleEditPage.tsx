import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getArticle, updateArticle, uploadArticleImage } from '../../features/articles/api';
import Input from '../../components/input/Input';
import Button from '../../components/button/Button';
import Card from '../../components/layout/Card';
import Breadcrumb from '../../components/layout/Breadcrumb';
import RichTextEditor from '../../components/rich-text/RichTextEditor';
import toast from 'react-hot-toast';

const articleSchema = z.object({
  title: z.string().min(1, 'عنوان مقاله الزامی است'),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  content: z.string().min(1, 'محتوای مقاله الزامی است'),
  coverImage: z.string().optional(),
  authorName: z.string().optional(),
  status: z.enum(['draft', 'published']),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type ArticleFormData = z.infer<typeof articleSchema>;

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  authorName: string | null;
  status: 'draft' | 'published';
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function ArticleEditPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();

  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      coverImage: '',
      authorName: '',
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
    },
  });

  const { data: article, isLoading } = useQuery<Article>({
    queryKey: ['article', id],
    queryFn: async () => {
      const res = await getArticle(id!);
      return res.data;
    },
    enabled: !!id,
  });

  const updateArticleMutation = useMutation({
    mutationFn: async (data: Omit<ArticleFormData, 'coverImage'> & { coverImage?: string | null }) => {
      const res = await updateArticle(id!, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      queryClient.invalidateQueries({ queryKey: ['article', id] });
      toast.success('مقاله با موفقیت بروزرسانی شد');
      navigate('/articles');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی مقاله');
    },
  });

  useEffect(() => {
    if (article) {
      setCoverPreview(article.coverImage || null);
      reset({
        title: article.title,
        slug: article.slug || '',
        excerpt: article.excerpt || '',
        content: article.content || '',
        coverImage: article.coverImage || '',
        authorName: article.authorName || '',
        status: article.status,
        metaTitle: article.metaTitle || '',
        metaDescription: article.metaDescription || '',
      });
    }
  }, [article, reset]);

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویر انتخاب کنید');
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await uploadArticleImage(form);
      const imageUrl = res.data?.imageUrl;
      if (imageUrl) {
        setValue('coverImage', imageUrl);
        setCoverPreview(imageUrl);
        toast.success('تصویر کاور آپلود شد');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'خطا در آپلود تصویر');
    } finally {
      setUploading(false);
    }
  };

  const removeCover = () => {
    setValue('coverImage', '');
    setCoverPreview(null);
  };

  if (!id || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!article) {
    navigate('/articles');
    return null;
  }

  return (
    <div className="space-y-4">
      <Breadcrumb />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">ویرایش مقاله</h1>
          <p className="text-muted text-sm">اطلاعات مقاله را بروزرسانی کنید</p>
        </div>
        <Link to="/articles" className="md:shrink-0">
          <Button variant="outline" className="w-full md:w-auto">
            بازگشت به لیست مقالات
          </Button>
        </Link>
      </div>

      <Card padding="md" radius="lg" border="neutral-200">
        <form
          onSubmit={handleSubmit((data) =>
            updateArticleMutation.mutate({
              ...data,
              coverImage: data.coverImage?.trim() ? data.coverImage : null,
            }),
          )}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Input name="title" label="عنوان مقاله *" required methods={{ register, formState: { errors } } as any} />
            </div>
            <div className="space-y-2">
              <Input name="slug" label="نامک (Slug)" methods={{ register, formState: { errors } } as any} />
            </div>
            <div className="space-y-2">
              <Input name="authorName" label="نویسنده" methods={{ register, formState: { errors } } as any} />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted">وضعیت انتشار</label>
              <select
                {...register('status')}
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary focus:shadow-[0_0_0_3px_var(--ring-primary)]"
              >
                <option value="draft">پیش‌نویس</option>
                <option value="published">منتشرشده</option>
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-fg">تصویر کاور</h2>
                {coverPreview && (
                  <Button variant="outline" size="sm" type="button" onClick={removeCover}>
                    حذف تصویر
                  </Button>
                )}
              </div>
              <div
                className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all ${
                  coverPreview
                    ? 'border-border-strong bg-primary/10'
                    : 'border-border bg-surface-2 hover:border-primary hover:bg-surface-2'
                } cursor-pointer`}
                onClick={() => document.getElementById('article-cover-input')?.click()}
              >
                <input id="article-cover-input" type="file" accept="image/*" onChange={handleCoverChange} className="hidden" />
                {coverPreview ? (
                  <>
                    <img src={coverPreview} alt="پیش نمایش کاور" className="w-40 h-24 object-cover rounded-xl shadow-md" />
                    <div className="mt-3 text-sm font-medium text-primary">تصویر کاور انتخاب شده</div>
                  </>
                ) : (
                  <>
                    <svg className="w-8 h-8 text-muted mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div className="text-sm font-medium text-muted-soft">{uploading ? 'در حال آپلود…' : 'انتخاب تصویر کاور'}</div>
                    <p className="text-xs text-muted mt-1">فرمت‌های مجاز: JPG, PNG, WEBP</p>
                  </>
                )}
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <div className="block text-sm font-medium text-fg-soft">خلاصه مقاله</div>
              <textarea {...register('excerpt')} rows={2} className="w-full px-4 py-3 rounded-xl border bg-surface text-fg focus:ring-2 focus:border-transparent outline-none transition-all border-border focus:ring-primary" />
            </div>

            <div className="md:col-span-2 space-y-2">
              <div className="block text-sm font-medium text-fg-soft">محتوای مقاله *</div>
              <RichTextEditor
                value={watch('content')}
                onChange={(html) => setValue('content', html)}
                placeholder="متن کامل مقاله را بنویسید… (با Ctrl+B بولد کنید)"
              />
              {errors.content && <p className="text-red-500 text-sm font-medium">{errors.content.message}</p>}
            </div>

            <div className="md:col-span-2 space-y-2">
              <Input name="metaTitle" label="عنوان سئو (Meta Title)" methods={{ register, formState: { errors } } as any} />
            </div>
            <div className="md:col-span-2 space-y-2">
              <div className="block text-sm font-medium text-fg-soft">توضیح سئو (Meta Description)</div>
              <textarea {...register('metaDescription')} rows={2} className="w-full px-4 py-3 rounded-xl border bg-surface text-fg focus:ring-2 focus:border-transparent outline-none transition-all border-border focus:ring-primary" />
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={() => navigate('/articles')} disabled={updateArticleMutation.isPending}>
              لغو
            </Button>
            <Button type="submit" disabled={updateArticleMutation.isPending || uploading}>
              بروزرسانی مقاله
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}