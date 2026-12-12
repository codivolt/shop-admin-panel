import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/button/Button';
import Input from '../../components/input/Input';
import PageHeader from '../../components/layout/PageHeader';
import AccessDenied from '../../components/layout/AccessDenied';
import QueryErrorState from '../../components/layout/QueryErrorState';
import { getProducts } from '../../features/products/api';
import {
  createPosCustomer,
  createPosSale,
  searchPosCustomers,
  type PosCustomer,
} from '../../features/orders/api';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import { formatCurrency } from '../../lib/format';

interface PosProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  categoryName?: string;
}

interface CartLine {
  product: PosProduct;
  quantity: number;
}

type PaymentMethod = 'cash' | 'card';

export default function PosPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canSell =
    isSuperAdmin || permissions.includes(PERMISSIONS.ORDERS_UPDATE);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<PosCustomer | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [discountMode, setDiscountMode] = useState<'amount' | 'percent'>(
    'amount',
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedCustomerSearch(customerSearch.trim()),
      300,
    );
    return () => clearTimeout(timer);
  }, [customerSearch]);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['pos-products', debouncedSearch],
    queryFn: async () => {
      const res = await getProducts({
        page: 1,
        limit: 50,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
      });
      return res.data;
    },
  });

  const products: PosProduct[] = (data?.data ?? []).filter(
    (product: PosProduct) => product.isActive,
  );
  const totalProducts = data?.total ?? products.length;

  const { data: customerResults = [], isFetching: customersLoading } = useQuery<
    PosCustomer[]
  >({
    queryKey: ['pos-customers', debouncedCustomerSearch],
    queryFn: async () => {
      const res = await searchPosCustomers(debouncedCustomerSearch);
      return res.data;
    },
    enabled: debouncedCustomerSearch.length >= 2 && !selectedCustomer,
  });

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, line) => sum + Number(line.product.price) * line.quantity,
        0,
      ),
    [cart],
  );
  const rawDiscount = Math.max(0, Number(discountInput) || 0);
  const discountValue =
    discountMode === 'percent'
      ? Math.round(
          (subtotal * Math.min(rawDiscount, 100)) / 100,
        )
      : Math.min(Math.round(rawDiscount), subtotal);
  const total = Math.max(0, subtotal - discountValue);
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToCart = (product: PosProduct) => {
    if (product.stock <= 0) return;
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (!existing) return [...current, { product, quantity: 1 }];
      if (existing.quantity >= product.stock) return current;
      return current.map((line) =>
        line.product.id === product.id
          ? { ...line, quantity: line.quantity + 1 }
          : line,
      );
    });
  };

  const changeQuantity = (productId: string, delta: number) => {
    setCart((current) =>
      current
        .map((line) => {
          if (line.product.id !== productId) return line;
          const next = Math.min(
            line.quantity + delta,
            line.product.stock,
          );
          return { ...line, quantity: Math.max(0, next) };
        })
        .filter((line) => line.quantity > 0),
    );
  };

  const removeLine = (productId: string) => {
    setCart((current) =>
      current.filter((line) => line.product.id !== productId),
    );
  };

  const createCustomerMutation = useMutation({
    mutationFn: async () => {
      const res = await createPosCustomer({
        firstName: newFirstName.trim(),
        ...(newLastName.trim() ? { lastName: newLastName.trim() } : {}),
        phone: newPhone.trim(),
      });
      return res.data;
    },
    onSuccess: (customer) => {
      setSelectedCustomer(customer);
      setCustomerSearch('');
      setDebouncedCustomerSearch('');
      setShowNewCustomer(false);
      setNewFirstName('');
      setNewLastName('');
      setNewPhone('');
      queryClient.invalidateQueries({ queryKey: ['pos-customers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('مشتری ثبت شد');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ثبت مشتری');
    },
  });

  const handleCreateCustomer = () => {
    if (!newFirstName.trim()) {
      toast.error('نام مشتری را وارد کنید');
      return;
    }
    if (!newPhone.trim()) {
      toast.error('شماره موبایل مشتری را وارد کنید');
      return;
    }
    createCustomerMutation.mutate();
  };

  const changeDiscountMode = (mode: 'amount' | 'percent') => {
    if (mode === discountMode) return;

    if (subtotal > 0) {
      if (mode === 'percent') {
        const amount = Math.min(rawDiscount, subtotal);
        setDiscountInput(
          String(Math.round((amount / subtotal) * 100)),
        );
      } else {
        const percent = Math.min(rawDiscount, 100);
        setDiscountInput(String(Math.round((percent / 100) * subtotal)));
      }
    } else {
      setDiscountInput('');
    }

    setDiscountMode(mode);
  };

  const customerFullName = (customer: PosCustomer) =>
    [customer.firstName, customer.lastName].filter(Boolean).join(' ') ||
    customer.email;

  const isPhoneLike = (value: string) =>
    /^[0-9۰-۹+\-\s]+$/.test(value) &&
    value.replace(/[^0-9۰-۹]/g, '').length >= 4;

  const saleMutation = useMutation({
    mutationFn: async () => {
      const res = await createPosSale({
        items: cart.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
        ...(selectedCustomer ? { customerId: selectedCustomer.id } : {}),
        paymentMethod,
        ...(discountValue > 0 ? { discountAmount: discountValue } : {}),
      });
      return res.data;
    },
    onSuccess: (order: any) => {
      toast.success(
        `فروش حضوری ثبت شد${order?.orderCode ? ` · ${order.orderCode}` : ''}`,
      );
      setCart([]);
      setSelectedCustomer(null);
      setCustomerSearch('');
      setDebouncedCustomerSearch('');
      setShowNewCustomer(false);
      setNewFirstName('');
      setNewLastName('');
      setNewPhone('');
      setDiscountInput('');
      queryClient.invalidateQueries({ queryKey: ['pos-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در ثبت فروش حضوری');
    },
  });

  if (!canSell) return <AccessDenied resource="فروش حضوری" />;
  if (error) {
    return (
      <QueryErrorState title="خطا در بارگذاری محصولات" onRetry={refetch} />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="فروش حضوری"
        description="محصول را انتخاب کنید، مبلغ را دریافت کنید و فروش را ثبت کنید. موجودی به‌صورت خودکار کم می‌شود."
        actions={
          <Button
            variant="outline"
            size="md"
            className="w-full md:w-auto"
            onClick={() => navigate('/orders')}
          >
            مشاهده سفارش‌ها
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-lg shadow-black/5 dark:shadow-black/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 flex-1">
              <Input
                name="pos-search"
                label="جستجوی محصول"
                placeholder="نام محصول را بنویسید…"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="shrink-0 pb-2 text-xs text-muted">
              {isFetching ? 'در حال جستجو…' : `${products.length.toLocaleString('fa-IR')} محصول`}
            </div>
          </div>

          <div className="mt-4 max-h-[560px] divide-y divide-border overflow-y-auto rounded-xl border border-border">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-xl bg-surface-2"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.7">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-fg">محصولی پیدا نشد</p>
                <p className="text-xs text-muted">عبارت جستجو را تغییر دهید.</p>
              </div>
            ) : (
              products.map((product) => {
                const inCart =
                  cart.find((line) => line.product.id === product.id)
                    ?.quantity ?? 0;
                const outOfStock = product.stock <= 0;
                const reachedLimit = inCart >= product.stock;
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-2/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-fg">
                        {product.name}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                        {product.categoryName ? (
                          <span className="rounded-md bg-surface-2 px-1.5 py-0.5">
                            {product.categoryName}
                          </span>
                        ) : null}
                        <span
                          className={
                            outOfStock ? 'text-red-400' : 'text-emerald-400'
                          }
                        >
                          {outOfStock
                            ? 'ناموجود'
                            : `${product.stock.toLocaleString('fa-IR')} موجود`}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-left">
                      <div className="text-xs font-bold text-fg">
                        {formatCurrency(Number(product.price))}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={outOfStock || reachedLimit}
                        className="mt-1 inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[rgb(var(--primary-rgb)/0.12)] px-2.5 text-[11px] font-semibold text-primary transition-colors hover:bg-[rgb(var(--primary-rgb)/0.2)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
                        </svg>
                        افزودن
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {totalProducts > products.length ? (
            <p className="mt-2 text-[11px] text-muted">
              برای دیدن محصولات بیشتر، جستجو را محدودتر کنید.
            </p>
          ) : null}
        </section>

        <section className="h-fit rounded-2xl border border-border bg-surface p-4 shadow-lg shadow-black/5 dark:shadow-black/20 xl:sticky xl:top-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-fg">سبد فروش</h2>
            <span className="rounded-full bg-[rgb(var(--primary-rgb)/0.12)] px-2.5 py-1 text-[11px] font-semibold text-primary">
              {itemCount.toLocaleString('fa-IR')} قلم
            </span>
          </div>

          <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                <p className="text-sm font-medium text-fg">سبد خالی است</p>
                <p className="mt-1 text-xs text-muted">
                  از لیست محصولات، کالا اضافه کنید.
                </p>
              </div>
            ) : (
              cart.map((line) => (
                <div
                  key={line.product.id}
                  className="rounded-xl border border-border bg-surface-2 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-fg">
                        {line.product.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted">
                        {formatCurrency(Number(line.product.price))} ×{' '}
                        {line.quantity.toLocaleString('fa-IR')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(line.product.id)}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-[rgba(239,68,68,0.12)] hover:text-red-400"
                      aria-label={`حذف ${line.product.name}`}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface p-0.5">
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.product.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
                        aria-label="کاهش تعداد"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-fg">
                        {line.quantity.toLocaleString('fa-IR')}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(line.product.id, 1)}
                        disabled={line.quantity >= line.product.stock}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40"
                        aria-label="افزایش تعداد"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-xs font-bold text-fg">
                      {formatCurrency(Number(line.product.price) * line.quantity)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-muted">
              مشتری
            </label>
            {selectedCustomer ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-2 p-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-fg">
                    {customerFullName(selectedCustomer)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted" dir="ltr">
                    {selectedCustomer.phone || selectedCustomer.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(null);
                    setShowNewCustomer(false);
                  }}
                  className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-[rgb(var(--primary-rgb)/0.10)]"
                >
                  تغییر
                </button>
              </div>
            ) : (
              <>
                <Input
                  name="pos-customer-search"
                  placeholder="نام یا شماره موبایل مشتری…"
                  value={customerSearch}
                  onChange={(event) => {
                    setCustomerSearch(event.target.value);
                    setShowNewCustomer(false);
                  }}
                  maxLength={100}
                />
                {debouncedCustomerSearch.length >= 2 ? (
                  <div className="mt-2 overflow-hidden rounded-xl border border-border">
                    {customersLoading ? (
                      <p className="p-3 text-xs text-muted">در حال جستجو…</p>
                    ) : customerResults.length > 0 ? (
                      customerResults.map((customer) => (
                        <button
                          key={customer.id}
                          type="button"
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setCustomerSearch('');
                            setShowNewCustomer(false);
                          }}
                          className="flex w-full items-center justify-between gap-2 border-b border-border px-3 py-2 text-right transition-colors last:border-b-0 hover:bg-surface-2"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-fg">
                              {customerFullName(customer)}
                            </span>
                            <span
                              className="block text-[11px] text-muted"
                              dir="ltr"
                            >
                              {customer.phone || customer.email}
                            </span>
                          </span>
                          <span className="shrink-0 text-[11px] font-semibold text-primary">
                            انتخاب
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="p-3">
                        <p className="text-xs text-muted">
                          مشتری با این مشخصات پیدا نشد.
                        </p>
                        {!showNewCustomer ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewCustomer(true);
                              if (isPhoneLike(debouncedCustomerSearch)) {
                                setNewPhone(debouncedCustomerSearch);
                                setNewFirstName('');
                              } else {
                                setNewFirstName(debouncedCustomerSearch);
                                setNewPhone('');
                              }
                            }}
                            className="mt-2 inline-flex h-8 items-center justify-center rounded-lg bg-[rgb(var(--primary-rgb)/0.12)] px-3 text-[11px] font-semibold text-primary transition-colors hover:bg-[rgb(var(--primary-rgb)/0.20)]"
                          >
                            ثبت مشتری جدید
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] text-muted">
                    نام یا شماره موبایل مشتری را جستجو کنید. برای فروش مهمان
                    می‌توانید خالی بگذارید.
                  </p>
                )}
                {showNewCustomer ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-border bg-surface-2 p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <Input
                        name="pos-new-first-name"
                        label="نام"
                        placeholder="علی"
                        value={newFirstName}
                        onChange={(event) => setNewFirstName(event.target.value)}
                        maxLength={100}
                      />
                      <Input
                        name="pos-new-last-name"
                        label="نام خانوادگی"
                        placeholder="احمدی"
                        value={newLastName}
                        onChange={(event) => setNewLastName(event.target.value)}
                        maxLength={100}
                      />
                    </div>
                    <Input
                      name="pos-new-phone"
                      label="شماره موبایل"
                      placeholder="09123456789"
                      value={newPhone}
                      onChange={(event) => setNewPhone(event.target.value)}
                      maxLength={11}
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        isLoading={createCustomerMutation.isPending}
                        onClick={handleCreateCustomer}
                      >
                        ثبت مشتری
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewCustomer(false)}
                      >
                        انصراف
                      </Button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="mt-3">
            <label className="mb-1.5 block text-xs font-medium text-muted">
              روش پرداخت
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([
                { value: 'cash', label: 'نقدی' },
                { value: 'card', label: 'کارتخوان' },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPaymentMethod(option.value)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    paymentMethod === option.value
                      ? 'border-primary bg-[rgb(var(--primary-rgb)/0.12)] text-primary'
                      : 'border-border bg-surface-2 text-muted hover:text-fg'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1.5 block text-xs font-medium text-muted">
              نوع تخفیف
            </label>
            <div className="mb-2 grid grid-cols-2 gap-2">
              {([
                { value: 'amount', label: 'مبلغ (تومان)' },
                { value: 'percent', label: 'درصد (%)' },
              ] as const).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => changeDiscountMode(option.value)}
                  className={`rounded-xl border px-3 py-2 text-[11px] font-semibold transition-colors ${
                    discountMode === option.value
                      ? 'border-primary bg-[rgb(var(--primary-rgb)/0.12)] text-primary'
                      : 'border-border bg-surface-2 text-muted hover:text-fg'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Input
              name="pos-discount"
              label={
                discountMode === 'percent'
                  ? 'تخفیف (درصد)'
                  : 'تخفیف (تومان)'
              }
              type="number"
              min={0}
              max={discountMode === 'percent' ? 100 : subtotal}
              placeholder="0"
              value={discountInput}
              onChange={(event) => setDiscountInput(event.target.value)}
            />
            {discountMode === 'percent' && rawDiscount > 100 ? (
              <p className="mt-1 text-[11px] text-amber-400">
                درصد تخفیف بین ۰ تا ۱۰۰ است؛ تا ۱۰۰٪ اعمال می‌شود.
              </p>
            ) : null}
            {discountMode === 'amount' && rawDiscount > subtotal ? (
              <p className="mt-1 text-[11px] text-amber-400">
                تخفیف بیشتر از مبلغ سبد است؛ تا سقف مبلغ سبد اعمال می‌شود.
              </p>
            ) : null}
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>جمع کالاها</span>
              <span className="font-medium text-fg-soft">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>تخفیف</span>
              <span className="font-medium text-amber-400">
                {formatCurrency(discountValue)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[rgb(var(--primary-rgb)/0.08)] px-3 py-2.5">
              <span className="text-xs font-semibold text-muted">
                مبلغ قابل دریافت
              </span>
              <span className="text-base font-bold text-primary">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="mt-4 w-full"
            disabled={cart.length === 0 || saleMutation.isPending}
            isLoading={saleMutation.isPending}
            onClick={() => saleMutation.mutate()}
          >
            ثبت فروش حضوری
          </Button>
        </section>
      </div>
    </div>
  );
}
