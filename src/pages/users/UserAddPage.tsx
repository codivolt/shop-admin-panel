import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { createUser, uploadUserAvatar } from '../../features/users/api';
import { getStores } from '../../features/stores/api';
import Input from '../../components/input/Input';
import Button from '../../components/button/Button';
import Card from '../../components/layout/Card';
import CustomSelect from '../../components/form/CustomSelect';
import toast from 'react-hot-toast';

import { useAppSelector } from '../../hooks/useRedux';
import Breadcrumb from '../../components/layout/Breadcrumb';
const userSchema = z.object({
  email: z.string().email('ایمیل معتبر نیست'),
  password: z.string().min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  role: z.enum(['customer', 'admin', 'super_admin', 'courier']),
  isActive: z.boolean().optional(),
});

type UserFormData = z.infer<typeof userSchema>;

export default function UserAddPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { user } = useAppSelector((state: any) => state.auth);
  const isSuperAdmin = user?.role === 'super_admin';

  const { data: storesData } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => (await getStores()).data,
    enabled: isSuperAdmin,
  });
  const stores = storesData ?? [];
  const [storeId, setStoreId] = useState<string>('');

  const methods = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
      role: 'customer',
      isActive: true,
    },
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const createUserMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const res = await createUser(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('کاربر با موفقیت ایجاد شد');
      navigate('/users');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ایجاد کاربر');
    },
  });

  const handleSubmitForm = async (data: UserFormData) => {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        email: data.email.trim(),
        password: data.password,
        firstName: data.firstName?.trim() ?? '',
        lastName: data.lastName?.trim() ?? '',
        role: data.role,
        isActive: data.isActive,
      };
      if (data.phone?.trim()) payload.phone = data.phone.trim();
      if (isSuperAdmin && storeId) payload.storeId = storeId;

      if (avatarFile) {
        const form = new FormData();
        form.append('file', avatarFile);
        try {
          const res = await uploadUserAvatar(form);
          payload.avatarUrl = res.data.avatarUrl;
        } catch {
          toast.error('خطا در آپلود عکس کاربر');
          return;
        }
      }

      createUserMutation.mutate(payload);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویر انتخاب کنید');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('حجم فایل باید حداکثر ۲ مگابایت باشد');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const removeAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  return (
    <div className="space-y-4">
      <Breadcrumb />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">افزودن کاربر جدید</h1>
          <p className="text-muted text-sm">
            اطلاعات کاربر را وارد کنید
          </p>
        </div>
        <Link to="/users" className="md:shrink-0">
          <Button variant="outline" className="w-full md:w-auto">
            بازگشت به لیست کاربران
          </Button>
        </Link>
      </div>

      <Card padding="md" radius="lg" border="neutral-200">
        <form onSubmit={methods.handleSubmit(handleSubmitForm)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Input
                name="email"
                label="ایمیل *"
                placeholder="ali@example.com"
                type="email"
                required
                methods={methods}
              />
            </div>
            <div className="space-y-2">
              <Input
                name="password"
                label="رمز عبور *"
                type="password"
                required
                methods={methods}
              />
            </div>
            <div className="space-y-2">
              <Input
                name="firstName"
                label="نام"
                placeholder="علی"
                methods={methods}
              />
            </div>
            <div className="space-y-2">
              <Input
                name="lastName"
                label="نام خانوادگی"
                placeholder="احمدی"
                methods={methods}
              />
            </div>
            <div className="space-y-2">
              <Input
                name="phone"
                label="تلفن"
                placeholder="09123456789"
                methods={methods}
              />
            </div>
            <div className="space-y-2">
              <CustomSelect
                name="role"
                methods={methods}
                options={[
                  { value: 'customer', label: 'مشتری' },
                  ...(isSuperAdmin
                    ? [
                        { value: 'admin', label: 'مدیر' },
                        { value: 'super_admin', label: 'مدیر فوق العاده' },
                      ]
                    : []),
                  { value: 'courier', label: 'پیک' },
                ]}
                label="نقش"
                required
              />
            </div>
            {isSuperAdmin && (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-muted">مغازه</label>
                <select
                  value={storeId}
                  onChange={(e) => setStoreId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-fg outline-none transition-all focus:border-primary"
                >
                  <option value="">مغازه فعلی (پیش‌فرض)</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted">عکس آواتار</label>
              <div
                className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                  avatarFile
                    ? 'border-border-strong bg-primary/10'
                    : 'border-border bg-surface-2 hover:border-primary hover:bg-surface-2'
                }`}
                onClick={() => document.getElementById('avatar-input')?.click()}
              >
                <input
                  id="avatar-input"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                {avatarPreview ? (
                  <>
                    <img
                      src={avatarPreview}
                      alt="پیش نمایش آواتار"
                      className="w-24 h-24 object-cover rounded-full shadow-md mb-2"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={removeAvatar}
                      className="mt-1"
                    >
                      حذف عکس
                    </Button>
                    <p className="text-[10px] text-muted mt-1">اختیاری</p>
                  </>
                ) : (
                  <>
                    <svg className="w-8 h-8 text-muted mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div className="text-sm font-medium text-muted-soft">انتخاب عکس آواتار</div>
                    <p className="text-[10px] text-muted mt-1">اختیاری</p>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-2">
<div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  {...methods.register('isActive')}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-2"
                />
                <label className="text-sm text-muted-soft cursor-pointer">
                  فعال
                </label>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate('/users')}
              disabled={saving || createUserMutation.isPending}
            >
              لغو
            </Button>
            <Button
              type="submit"
              isLoading={saving || createUserMutation.isPending}
            >
              ذخیره کاربر
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
