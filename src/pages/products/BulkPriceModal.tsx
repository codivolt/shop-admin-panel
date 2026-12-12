import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bulkUpdatePrices } from '../../features/products/api';
import { getCategories } from '../../features/categories/api';
import { getProducts } from '../../features/products/api';
import Modal from '../../components/layout/Modal';
import CustomSelect from '../../components/form/CustomSelect';
import Button from '../../components/button/Button';
import toast from 'react-hot-toast';

type BulkPriceModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function BulkPriceModal({ open, onClose }: BulkPriceModalProps) {
  const queryClient = useQueryClient();
  const [categoryId, setCategoryId] = useState('');
  const [percentage, setPercentage] = useState('');

  const { data: categoriesData } = useQuery({
    queryKey: ['categories-for-bulk'],
    queryFn: async () => {
      const res = await getCategories({ limit: 100 });
      return res.data;
    },
    enabled: open,
  });

  const categories = categoriesData?.data ?? [];

  const { data: productsCountData } = useQuery({
    queryKey: ['products-count-for-bulk', categoryId],
    queryFn: async () => {
      const res = await getProducts({ categoryId, limit: 1 });
      return res.data;
    },
    enabled: open && !!categoryId,
  });

  const productsCount = productsCountData?.total ?? 0;

  const mutation = useMutation({
    mutationFn: () => bulkUpdatePrices(categoryId, parseFloat(percentage)),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(`قیمت ${res.data.affected} محصول بروزرسانی شد`);
      setCategoryId('');
      setPercentage('');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی قیمت‌ها');
    },
  });

  const handleSubmit = () => {
    if (!categoryId || !percentage) {
      toast.error('لطفاً دسته‌بندی و درصد را وارد کنید');
      return;
    }
    if (productsCount === 0) {
      toast.error('این دسته‌بندی محصولی ندارد');
      return;
    }
    mutation.mutate();
  };

  const handleClose = () => {
    if (mutation.isPending) return;
    setCategoryId('');
    setPercentage('');
    onClose();
  };

  const percentageNum = parseFloat(percentage) || 0;
  const actionLabel = percentageNum > 0 ? 'افزایش' : percentageNum < 0 ? 'کاهش' : 'تغییر';

  return (
    <Modal open={open} onClose={handleClose} title="تغییر دسته‌جمعی قیمت" size="md">
      <div className="space-y-5">
        <CustomSelect
          label="دسته‌بندی"
          required
          placeholder="انتخاب دسته‌بندی..."
          options={categories.map((cat: any) => ({
            value: cat.id,
            label: cat.name,
          }))}
          value={categoryId}
          onChange={(v) => setCategoryId(String(v))}
        />

        {categoryId && (
          <div className="rounded-xl border border-border bg-surface-2 px-4 py-3">
            <p className="text-xs text-muted">
              تعداد محصولات این دسته:{' '}
              <span className="font-bold text-fg">{productsCount.toLocaleString('fa-IR')}</span>
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-muted">
            درصد تغییر <span className="text-[#f87171]">*</span>
          </label>
          <input
            type="number"
            step="0.1"
            value={percentage}
            onChange={(e) => setPercentage(e.target.value)}
            placeholder="مثلاً 10 یا -5"
            className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all duration-200 hover:border-muted-soft focus:border-primary focus:shadow-[0_0_0_3px_rgb(var(--primary-rgb)/0.16)]"
          />
          <p className="text-[11px] text-muted">
            عدد مثبت برای افزایش، عدد منفی برای کاهش
          </p>
        </div>

        {categoryId && percentage && productsCount > 0 && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
            <p className="text-xs text-fg">
              {actionLabel}{' '}
              <span className="font-bold">
                {Math.abs(percentageNum).toLocaleString('fa-IR')}٪
              </span>{' '}
              در قیمت{' '}
              <span className="font-bold">
                {productsCount.toLocaleString('fa-IR')}
              </span>{' '}
              محصول
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="w-full sm:w-auto"
            onClick={handleClose}
            disabled={mutation.isPending}
          >
            انصراف
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="w-full sm:w-auto"
            isLoading={mutation.isPending}
            onClick={handleSubmit}
          >
            اعمال تغییرات
          </Button>
        </div>
      </div>
    </Modal>
  );
}
