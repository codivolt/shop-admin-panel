import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/button/Button';
import Modal from '../../components/layout/Modal';
import ConfirmDeleteModal from '../../components/layout/ConfirmDeleteModal';
import QueryErrorState from '../../components/layout/QueryErrorState';
import NoAccessState from '../../components/layout/NoAccessState';
import StatCard from '../../components/stats/StatCard';
import Toman from '../../components/ui/Toman';
import StatGrid from '../../components/stats/StatGrid';
import DataTable, { type Column } from '../../components/table/DataTable';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { getAbsoluteImageUrl } from '../../lib/image';
import { useAppSelector } from '../../hooks/useRedux';
import { PERMISSIONS } from '../../constants';
import { getProducts } from '../../features/products/api';
import {
  addWarehouseProducts,
  getWarehouse,
  getWarehouseProducts,
  removeWarehouseProduct,
  updateWarehouseProduct,
  type WarehouseProduct,
} from '../../features/warehouses/api';

interface ProductOption {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  stock: number;
  imageUrl?: string | null;
  category?: { name: string } | null;
  brand?: { name: string } | null;
}

const money = (value: number) => value.toLocaleString('fa-IR');

export default function WarehouseDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [removeTarget, setRemoveTarget] = useState<WarehouseProduct | null>(
    null,
  );
  const [addOpen, setAddOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const debouncedSearch = useDebouncedValue(productSearch, 400);

  const { user } = useAppSelector((state: any) => state.auth);
  const permissions = user?.permissions || [];
  const isSuperAdmin = user?.role === 'super_admin';
  const canView =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_VIEW);
  const canUpdate =
    isSuperAdmin || permissions.includes(PERMISSIONS.PRODUCTS_UPDATE);

  const warehouseQuery = useQuery({
    queryKey: ['warehouse', id],
    queryFn: async () => {
      const res = await getWarehouse(id);
      return res.data;
    },
    enabled: canView && !!id,
  });

  const productsQuery = useQuery({
    queryKey: ['warehouse-products', id, page, limit, search],
    queryFn: async () => {
      const res = await getWarehouseProducts(id, { page, limit, search });
      return res.data;
    },
    enabled: canView && !!id,
  });

  const optionsQuery = useQuery({
    queryKey: ['warehouse-product-options', debouncedSearch, productPage],
    queryFn: async () => {
      const res = await getProducts({
        page: productPage,
        limit: 10,
        search: debouncedSearch,
      });
      return res.data;
    },
    enabled: canView && addOpen,
  });

  const assigned = productsQuery.data?.data ?? [];
  const total = productsQuery.data?.total ?? 0;

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const row of productsQuery.data?.data ?? []) {
      next[row.productId] = String(row.quantity);
    }
    setQuantities(next);
  }, [productsQuery.data]);

  useEffect(() => {
    setProductPage(1);
  }, [debouncedSearch]);

  const saveMutation = useMutation({
    mutationFn: (row: WarehouseProduct) =>
      updateWarehouseProduct(
        id,
        row.productId,
        Number(quantities[row.productId] ?? row.quantity),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse-products', id] });
      queryClient.invalidateQueries({ queryKey: ['warehouse', id] });
      toast.success('تعداد محصول بروزرسانی شد');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در بروزرسانی تعداد');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (row: WarehouseProduct) =>
      removeWarehouseProduct(id, row.productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse-products', id] });
      queryClient.invalidateQueries({ queryKey: ['warehouse', id] });
      toast.success('محصول از انبار حذف شد');
      setRemoveTarget(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف محصول');
    },
  });

  const addMutation = useMutation({
    mutationFn: () =>
      addWarehouseProducts(
        id,
        Object.entries(selected).map(([productId, quantity]) => ({
          productId,
          quantity,
        })),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse-products', id] });
      queryClient.invalidateQueries({ queryKey: ['warehouse', id] });
      toast.success('محصولات به انبار اضافه شدند');
      setAddOpen(false);
      setSelected({});
      setProductSearch('');
      setProductPage(1);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در افزودن محصولات');
    },
  });

  const toggleProduct = (product: ProductOption) => {
    setSelected((current) => {
      if (current[product.id] !== undefined) {
        const next = { ...current };
        delete next[product.id];
        return next;
      }
      return { ...current, [product.id]: 1 };
    });
  };

  const columns: Column<WarehouseProduct>[] = useMemo(
    () => [
      {
        key: 'product',
        label: 'محصول',
        width: '34%',
        render: (_value, row) => (
          <div className="flex items-center gap-3">
            {row.product.imageUrl ? (
              <img
                src={getAbsoluteImageUrl(row.product.imageUrl) ?? ''}
                alt={row.product.name}
                className="h-10 w-10 shrink-0 rounded-xl border border-border bg-surface-2 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-card-from to-card-to text-xs font-bold text-fg-soft">
                {row.product.name?.charAt(0) || '؟'}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-medium text-fg">
                {row.product.name}
              </div>
              <div className="truncate text-[11px] text-muted-soft" dir="ltr">
                {row.product.sku || 'بدون کد'}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        label: 'دسته‌بندی',
        width: '16%',
        render: (_value, row) => (
          <span className="text-muted">{row.product.category?.name || '—'}</span>
        ),
      },
      {
        key: 'price',
        label: 'قیمت',
        width: '16%',
        align: 'left',
        render: (_value, row) => (
          <span className="font-mono text-[11px] text-fg" dir="ltr">
            {money(row.product.price)} <Toman />
          </span>
        ),
      },
      {
        key: 'stock',
        label: 'موجودی کل',
        width: '12%',
        align: 'center',
        render: (_value, row) => (
          <span className="font-mono text-[11px] text-muted" dir="ltr">
            {money(row.product.stock)}
          </span>
        ),
      },
      {
        key: 'quantity',
        label: 'تعداد در انبار',
        width: '14%',
        align: 'center',
        render: (_value, row) => {
          const value = quantities[row.productId] ?? String(row.quantity);
          const dirty = value !== String(row.quantity);
          return (
            <div className="flex items-center justify-center gap-1.5">
              <input
                type="number"
                min={0}
                value={value}
                onChange={(event) =>
                  setQuantities((current) => ({
                    ...current,
                    [row.productId]: event.target.value,
                  }))
                }
                className="h-9 w-20 rounded-lg border border-border bg-surface-2 px-2 text-center text-xs font-semibold text-fg outline-none transition-all focus:border-primary"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => saveMutation.mutate(row)}
                disabled={!dirty || saveMutation.isPending || !canUpdate}
                title="ذخیره تعداد"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </div>
          );
        },
      },
      {
        key: 'actions',
        label: 'حذف',
        width: '8%',
        align: 'center',
        render: (_value, row) => (
          <button
            type="button"
            onClick={() => setRemoveTarget(row)}
            disabled={!canUpdate}
            title="حذف از انبار"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-muted transition-colors hover:text-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        ),
      },
    ],
    [canUpdate, quantities, saveMutation],
  );

  if (!canView) {
    return (
      <NoAccessState
        title="عدم دسترسی به انبار"
        description="شما دسترسی مشاهده انبارها را ندارید."
        variant="card"
      />
    );
  }

  if (warehouseQuery.error) {
    return (
      <QueryErrorState
        title="خطا در بارگذاری انبار"
        onRetry={() => warehouseQuery.refetch()}
      />
    );
  }

  const warehouse = warehouseQuery.data;
  const options: ProductOption[] = optionsQuery.data?.data ?? [];
  const optionsTotalPages = optionsQuery.data?.totalPages ?? 1;
  const selectedCount = Object.keys(selected).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={warehouse?.name || 'جزئیات انبار'}
        description={warehouse?.address || 'محصولات این انبار را مدیریت کنید.'}
        actions={
          <>
            <Link to="/warehouses">
              <Button variant="outline" size="md" className="w-full md:w-auto">
                بازگشت به انبارها
              </Button>
            </Link>
            {canUpdate && (
              <Button
                variant="primary"
                size="md"
                className="w-full md:w-auto"
                onClick={() => setAddOpen(true)}
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 4v16m8-8H4" />
                </svg>
                افزودن محصول
              </Button>
            )}
          </>
        }
      />

      <StatGrid cols={3}>
        <StatCard
          label="تعداد محصولات"
          value={warehouse?.productCount ?? 0}
          color="primary"
          hint="در این انبار"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
        <StatCard
          label="جمع موجودی"
          value={warehouse?.totalQuantity ?? 0}
          color="secondary"
          hint="در این انبار"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
            </svg>
          }
        />
        <StatCard
          label="وضعیت"
          value={warehouse?.isActive ? 'فعال' : 'غیرفعال'}
          color="accent"
          hint="وضعیت این انبار"
          icon={
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </StatGrid>

      {productsQuery.error ? (
        <QueryErrorState
          title="خطا در بارگذاری محصولات انبار"
          onRetry={() => productsQuery.refetch()}
        />
      ) : (
        <DataTable<WarehouseProduct>
          columns={columns}
          data={assigned}
          total={total}
          page={page}
          limit={limit}
          totalPages={productsQuery.data?.totalPages ?? 1}
          loading={productsQuery.isLoading}
          searchable
          searchPlaceholder="جستجوی محصول در این انبار…"
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          emptyMessage="هنوز محصولی به این انبار اضافه نشده است"
          className={
            productsQuery.isFetching && !productsQuery.isLoading
              ? 'opacity-70 transition-opacity'
              : 'transition-opacity'
          }
        />
      )}

      <Modal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setSelected({});
        }}
        title="افزودن محصول به انبار"
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="جستجوی نام یا کد محصول…"
              className="h-10 w-full rounded-xl border border-border bg-surface-2 px-3.5 text-sm text-fg outline-none transition-all focus:border-primary sm:max-w-sm"
            />
            <span className="text-xs font-medium text-muted">
              {selectedCount.toLocaleString('fa-IR')} محصول انتخاب شده
            </span>
          </div>

          <div className="max-h-[45vh] overflow-y-auto rounded-2xl border border-border">
            <table className="w-full min-w-[560px] border-collapse text-right">
              <thead className="sticky top-0 z-10 bg-surface-2">
                <tr className="border-b border-border text-xs text-muted">
                  <th className="px-3 py-3"> </th>
                  <th className="px-3 py-3">محصول</th>
                  <th className="px-3 py-3">دسته‌بندی</th>
                  <th className="px-3 py-3">قیمت</th>
                  <th className="px-3 py-3">تعداد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {optionsQuery.isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted">
                      در حال بارگذاری…
                    </td>
                  </tr>
                ) : options.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted">
                      محصولی یافت نشد
                    </td>
                  </tr>
                ) : (
                  options.map((product) => {
                    const checked = selected[product.id] !== undefined;
                    return (
                      <tr
                        key={product.id}
                        className={checked ? 'bg-primary/5' : undefined}
                      >
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProduct(product)}
                            className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            {product.imageUrl ? (
                              <img
                                src={getAbsoluteImageUrl(product.imageUrl) ?? ''}
                                alt={product.name}
                                className="h-8 w-8 rounded-lg border border-border object-cover"
                              />
                            ) : (
                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2 text-[11px] font-bold text-muted">
                                {product.name.charAt(0)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-fg">
                                {product.name}
                              </div>
                              <div className="text-[10px] text-muted-soft" dir="ltr">
                                {product.sku || '—'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted">
                          {product.category?.name || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-fg" dir="ltr">
                          {money(product.price)}
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={0}
                            value={selected[product.id] ?? 0}
                            disabled={!checked}
                            onChange={(event) =>
                              setSelected((current) => ({
                                ...current,
                                [product.id]: Math.max(
                                  0,
                                  Number(event.target.value) || 0,
                                ),
                              }))
                            }
                            className="h-8 w-20 rounded-lg border border-border bg-surface px-2 text-center text-xs text-fg outline-none focus:border-primary disabled:opacity-40"
                            dir="ltr"
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setProductPage((value) => Math.max(1, value - 1))}
                disabled={productPage <= 1}
              >
                قبلی
              </Button>
              <span className="text-xs text-muted">
                {productPage.toLocaleString('fa-IR')} /{' '}
                {optionsTotalPages.toLocaleString('fa-IR')}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setProductPage((value) => Math.min(optionsTotalPages, value + 1))
                }
                disabled={productPage >= optionsTotalPages}
              >
                بعدی
              </Button>
            </div>
            <Button
              variant="primary"
              size="sm"
              isLoading={addMutation.isPending}
              disabled={selectedCount === 0}
              onClick={() => addMutation.mutate()}
            >
              افزودن به انبار
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDeleteModal
        open={!!removeTarget}
        title="حذف محصول از انبار"
        message={
          <>
            محصول{' '}
            <span className="font-semibold text-fg">
              «{removeTarget?.product.name}»
            </span>{' '}
            از این انبار حذف می‌شود.
          </>
        }
        confirmLabel="حذف از انبار"
        loading={removeMutation.isPending}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={() =>
          removeTarget && removeMutation.mutate(removeTarget)
        }
      />
    </div>
  );
}
