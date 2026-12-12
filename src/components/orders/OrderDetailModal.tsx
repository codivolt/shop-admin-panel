import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import Button from '../button/Button';
import Modal from '../layout/Modal';
import CustomSelect from '../form/CustomSelect';
import { ImageViewer } from '../ui/ImageViewer';
import AddressMap from '../AddressMap';
import { getUserAddresses } from '../../features/users/api';
import ReceiptReviewCard from './ReceiptReviewCard';
import {
  formatCurrency,
  formatOrderDate,
  ORDER_STATUS,
  PAYMENT_STATUS,
  POS_PAYMENT_METHODS,
  shortOrderId,
  type Order,
  type OrderStatus,
  type PaymentStatus,
  type ReceiptHistoryItem,
} from './OrderMeta';

export type OrderDetailModalProps = {
  open: boolean;
  orderId: string | null;
  order?: Order | null;
  intent?: 'view' | 'delete';
  onClose: () => void;
  onDeleted?: () => void;
};

export default function OrderDetailModal({
  open,
  orderId,
  order: initialOrder,
  intent = 'view',
  onClose,
  onDeleted,
}: OrderDetailModalProps) {
  const queryClient = useQueryClient();
  const [confirmingDelete, setConfirmingDelete] = useState(intent === 'delete');
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);

  useEffect(() => {
    if (open) setConfirmingDelete(intent === 'delete');
  }, [open, intent, orderId]);

  const { data: fetchedOrder, isLoading, isError, refetch } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderId}`);
      return res.data as Order;
    },
    enabled: open && !!orderId,
    initialData: initialOrder && initialOrder.id === orderId ? initialOrder : undefined,
    staleTime: 15_000,
  });

  const order = fetchedOrder ?? (initialOrder && initialOrder.id === orderId ? initialOrder : null);

  const { data: userAddresses } = useQuery<any[]>({
    queryKey: ['order-user-addresses', order?.userId],
    queryFn: async () => {
      if (!order?.userId) return [];
      const res = await getUserAddresses(order.userId);
      return res.data;
    },
    enabled: open && !!order?.userId,
  });

  const orderAddress = (userAddresses ?? []).find(
    (a: any) => a.id === order?.addressId,
  );

  const { data: receiptHistory } = useQuery<ReceiptHistoryItem[]>({
    queryKey: ['order-receipt-history', orderId],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderId}/receipt-history`);
      return res.data;
    },
    enabled: open && !!orderId,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      await api.put(`/orders/${id}/status`, { status });
      return { id, status };
    },
    onSuccess: ({ id, status }) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.setQueryData<Order>(['order', id], (prev) => (prev ? { ...prev, status } : prev));
      toast.success(`وضعیت سفارش به «${ORDER_STATUS[status].label}» تغییر کرد`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در تغییر وضعیت سفارش');
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ id, paymentStatus, rejectionReason }: { id: string; paymentStatus: PaymentStatus; rejectionReason?: string }) => {
      await api.put(`/orders/${id}/payment`, { paymentStatus, rejectionReason });
      return { id, paymentStatus, rejectionReason: rejectionReason ?? null };
    },
    onSuccess: ({ id, paymentStatus, rejectionReason }) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.setQueryData<Order>(['order', id], (prev) =>
        prev
          ? {
              ...prev,
              paymentStatus,
              rejectionReason: rejectionReason ?? null,
              receiptDeadline:
                paymentStatus === 'paid' ? null : prev.receiptDeadline,
            }
          : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      queryClient.invalidateQueries({
        queryKey: ['order-receipt-history', id],
      });
      toast.success(`وضعیت پرداخت به «${PAYMENT_STATUS[paymentStatus].label}» تغییر کرد`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در تغییر وضعیت پرداخت');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/orders/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.removeQueries({ queryKey: ['order', id] });
      toast.success('سفارش با موفقیت حذف شد');
      onDeleted?.();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'خطا در حذف سفارش');
    },
  });

  const targetId = order?.id ?? orderId;
  const isPending = statusMutation.isPending || paymentMutation.isPending;
  const isPos = order?.channel === 'pos';

  const title = confirmingDelete
    ? 'حذف سفارش'
    : isPos
      ? 'جزئیات فروش حضوری'
      : 'جزئیات سفارش';

  return (
    <>
      <Modal open={open} onClose={onClose} title={title} size="lg">
      {confirmingDelete ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(239,68,68,0.10)] text-red-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-sm leading-6 text-muted">
              سفارش{' '}
              <span className="font-mono font-semibold text-fg">
                #{targetId ? shortOrderId(targetId) : ''}
              </span>{' '}
              برای همیشه حذف می‌شود. این عمل قابل بازگشت نیست.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => {
                if (intent === 'delete') {
                  onClose();
                } else {
                  setConfirmingDelete(false);
                }
              }}
            >
              انصراف
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="w-full sm:w-auto"
              isLoading={deleteMutation.isPending}
              onClick={() => targetId && deleteMutation.mutate(targetId)}
            >
              حذف سفارش
            </Button>
          </div>
        </div>
      ) : isError && !order ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(239,68,68,0.10)] text-red-400">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-fg">خطا در بارگذاری سفارش</p>
            <p className="mt-1 text-sm text-muted">سفارش یافت نشد یا ارتباط با سرور برقرار نشد.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : isLoading && !order ? (
        <div className="space-y-4">
          <div className="h-16 animate-pulse rounded-xl bg-surface-2" />
          <div className="h-28 animate-pulse rounded-xl bg-surface-2" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-12 animate-pulse rounded-xl bg-surface-2" />
            <div className="h-12 animate-pulse rounded-xl bg-surface-2" />
          </div>
        </div>
      ) : order ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
            <div>
              <div className="text-[11px] text-muted">شماره سفارش</div>
              <div className="font-mono text-sm text-fg" dir="ltr">
                #{shortOrderId(order.id)}
              </div>
              {order.orderCode ? (
                <div className="mt-0.5 text-[11px] text-muted" dir="ltr">
                  کد: {order.orderCode}
                </div>
              ) : null}
              {isPos ? (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[rgb(var(--secondary-rgb)/0.12)] px-2 py-0.5 text-[10px] font-semibold text-secondary">
                  <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  فروش حضوری
                </span>
              ) : null}
            </div>
            <div className="text-left">
              <div className="text-[11px] text-muted">تاریخ ثبت</div>
              <div className="text-sm text-fg">{formatOrderDate(order.createdAt)}</div>
            </div>
          </div>

          {!isPos ? (
            <ReceiptReviewCard
              order={order}
              history={receiptHistory ?? order.receiptHistory ?? []}
              pending={paymentMutation.isPending}
              onApprove={() =>
                paymentMutation.mutate({
                  id: order.id,
                  paymentStatus: 'paid' as PaymentStatus,
                })
              }
              onReject={(reason) =>
                paymentMutation.mutate({
                  id: order.id,
                  paymentStatus: 'unpaid' as PaymentStatus,
                  rejectionReason: reason,
                })
              }
              onViewReceipt={setViewerSrc}
            />
          ) : null}

          <div className="rounded-xl border border-border bg-surface-2 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">مشتری</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="text-[11px] text-muted">نام و نام خانوادگی</div>
                <div className="text-sm font-medium text-fg">
                  {order.customerName ||
                    [order.user?.firstName, order.user?.lastName].filter(Boolean).join(' ') ||
                    '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-muted">شماره موبایل</div>
                <div className="text-sm font-medium text-fg" dir="ltr">
                  {order.customerPhone || order.user?.phone || '—'}
                </div>
              </div>
              {order.store?.name ? (
                <div>
                  <div className="text-[11px] text-muted">مغازه</div>
                  <div className="text-sm font-medium text-fg">{order.store.name}</div>
                </div>
              ) : null}
              {order.customerAddress ? (
                <div className="sm:col-span-2">
                  <div className="text-[11px] text-muted">آدرس</div>
                  <div className="text-sm text-fg leading-6">{order.customerAddress}</div>
                </div>
              ) : null}
              {isPos ? (
                <div>
                  <div className="text-[11px] text-muted">روش پرداخت</div>
                  <div className="text-sm font-medium text-fg">
                    {POS_PAYMENT_METHODS[order.paymentMethod ?? ''] ??
                      order.paymentMethod ??
                      '—'}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {!isPos && orderAddress ? (
            <div className="rounded-xl border border-border bg-surface-2 p-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                آدرس تحویل (روی نقشه)
              </h3>
              <p className="text-sm text-fg leading-6">
                {[orderAddress.province, orderAddress.city, orderAddress.addressLine]
                  .filter(Boolean)
                  .join(' - ')}
              </p>
              {orderAddress.postalCode ? (
                <p className="mt-1 text-xs text-muted">کد پستی: {orderAddress.postalCode}</p>
              ) : null}
              {orderAddress.latitude != null && orderAddress.longitude != null ? (
                <div className="mt-3">
                  <AddressMap
                    lat={Number(orderAddress.latitude)}
                    lng={Number(orderAddress.longitude)}
                  />
                  <p className="mt-1 text-[11px] text-muted" dir="ltr">
                    {Number(orderAddress.latitude).toFixed(5)},{' '}
                    {Number(orderAddress.longitude).toFixed(5)}
                  </p>
                </div>
              ) : orderAddress.addressLine ? (
                <div className="mt-3">
                  <AddressMap
                    query={[orderAddress.province, orderAddress.city, orderAddress.addressLine]
                      .filter(Boolean)
                      .join(' ')}
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">اقلام سفارش</h3>
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
              {(order.items ?? []).length === 0 && (
                <p className="px-4 py-6 text-center text-xs text-muted">قلمی ثبت نشده است</p>
              )}
              {(order.items ?? []).map((item) => (
                <div key={item.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-fg">{item.productNameSnapshot}</div>
                    <div className="text-[11px] text-muted">
                      {item.quantity.toLocaleString('fa-IR')} × {formatCurrency(item.unitPrice)}
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-semibold text-fg-soft">{formatCurrency(item.totalPrice)}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-[rgb(var(--primary-rgb)/0.08)] px-4 py-3">
              <span className="text-xs font-medium text-muted">مبلغ کل سفارش</span>
              <span className="text-sm font-bold text-primary">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

          {isPos ? (
            <div className="rounded-xl border border-[rgb(var(--secondary-rgb)/0.25)] bg-[rgb(var(--secondary-rgb)/0.08)] px-4 py-3 text-xs leading-6 text-muted">
              این سفارش از نوع فروش حضوری است و به‌صورت پرداخت‌شده و تحویل‌شده ثبت شده است.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">وضعیت سفارش</label>
                <CustomSelect
                  options={(Object.keys(ORDER_STATUS) as OrderStatus[]).map((key) => ({
                    value: key,
                    label: ORDER_STATUS[key].label,
                  }))}
                  value={order.status}
                  disabled={isPending}
                  onChange={(value) => statusMutation.mutate({ id: order.id, status: value as OrderStatus })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">وضعیت پرداخت</label>
                <CustomSelect
                  options={(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((key) => ({
                    value: key,
                    label: PAYMENT_STATUS[key].label,
                  }))}
                  value={order.paymentStatus}
                  disabled={isPending}
                  onChange={(value) => paymentMutation.mutate({ id: order.id, paymentStatus: value as PaymentStatus })}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
            {!isPos ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-[#f87171] hover:text-[#f87171] sm:w-auto"
                onClick={() => setConfirmingDelete(true)}
              >
                حذف سفارش
              </Button>
            ) : (
              <span />
            )}
            <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={onClose}>
              بستن
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
    <ImageViewer
      open={!!viewerSrc}
      onClose={() => setViewerSrc(null)}
      src={viewerSrc}
      title="فیش پرداخت"
    />
    </>
  );
}
