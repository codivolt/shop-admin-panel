import { useEffect, useMemo, useState } from 'react';
import Button from '../button/Button';
import { AuthenticatedImage } from '../ui/AuthenticatedImage';
import { formatDateTime } from '../../lib/format';
import {
  formatCurrency,
  PaymentStatusBadge,
  type Order,
  type ReceiptHistoryItem,
  type ReceiptStatus,
} from './OrderMeta';

const RECEIPT_STATUS: Record<
  ReceiptStatus,
  { label: string; cls: string; dot: string }
> = {
  pending: {
    label: 'در انتظار بررسی',
    cls: 'bg-[rgba(245,158,11,0.12)] text-amber-500',
    dot: 'bg-amber-400',
  },
  approved: {
    label: 'تأیید شده',
    cls: 'bg-[rgba(16,185,129,0.12)] text-emerald-500',
    dot: 'bg-emerald-400',
  },
  rejected: {
    label: 'رد شده',
    cls: 'bg-[rgba(239,68,68,0.12)] text-rose-500',
    dot: 'bg-rose-400',
  },
};

const QUICK_REASONS = [
  'مبلغ فیش با مبلغ سفارش مطابقت ندارد',
  'تصویر فیش ناخوانا یا ناقص است',
  'اطلاعات فیش (شماره پیگیری/تاریخ) نامعتبر است',
  'این فیش قبلاً استفاده شده است',
];

function deadlineInfo(deadline?: string | null) {
  if (!deadline) return null;
  const end = new Date(deadline).getTime();
  if (Number.isNaN(end)) return null;
  const diff = end - Date.now();
  if (diff <= 0) {
    return { expired: true, text: 'مهلت پرداخت این سفارش گذشته است' };
  }
  const totalHours = Math.floor(diff / 3_600_000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const remaining =
    days > 0
      ? `${days.toLocaleString('fa-IR')} روز و ${hours.toLocaleString('fa-IR')} ساعت`
      : `${Math.max(totalHours, 1).toLocaleString('fa-IR')} ساعت`;
  return { expired: false, text: `مهلت پرداخت: ${remaining} باقی مانده` };
}

type ReceiptReviewCardProps = {
  order: Order;
  history: ReceiptHistoryItem[];
  pending: boolean;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onViewReceipt: (src: string) => void;
};

export default function ReceiptReviewCard({
  order,
  history,
  pending,
  onApprove,
  onReject,
  onViewReceipt,
}: ReceiptReviewCardProps) {
  const [confirmingApprove, setConfirmingApprove] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);

  const latest = useMemo<ReceiptHistoryItem | null>(() => {
    if (history.length > 0) return history[0];
    if (!order.receiptImageUrl) return null;
    const status: ReceiptStatus =
      order.paymentStatus === 'paid'
        ? 'approved'
        : order.rejectionReason
          ? 'rejected'
          : 'pending';
    return {
      id: 'current',
      receiptImageUrl: order.receiptImageUrl,
      status,
      rejectionReason: order.rejectionReason,
      reviewedAt: null,
      createdAt: order.updatedAt,
    };
  }, [history, order]);

  useEffect(() => {
    if (order.paymentStatus === 'paid' || order.rejectionReason) {
      setConfirmingApprove(false);
      setRejecting(false);
      setReason('');
    }
  }, [order.paymentStatus, order.rejectionReason]);

  const deadline = deadlineInfo(order.receiptDeadline);
  const isPaid = order.paymentStatus === 'paid';
  const canReview = !!latest && !isPaid && latest.status === 'pending';
  const hiddenCount = history.length - 3;
  const visibleHistory =
    showAllHistory || history.length <= 3 ? history : history.slice(0, 3);

  return (
    <div className="rounded-2xl border border-border bg-surface-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[rgb(var(--primary-rgb)/0.10)] text-primary">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </span>
          <div>
            <h3 className="text-sm font-semibold text-fg">پرداخت و فیش</h3>
            <p className="text-[11px] text-muted">
              مبلغ قابل پرداخت: {formatCurrency(order.totalAmount)}
              {order.paymentMethod ? ` • ${order.paymentMethod}` : ''}
            </p>
          </div>
        </div>
        <PaymentStatusBadge status={order.paymentStatus} />
      </div>

      {!isPaid && deadline ? (
        <div
          className={`mt-3 rounded-xl px-3 py-2 text-xs ${
            deadline.expired
              ? 'bg-[rgba(239,68,68,0.10)] text-rose-500'
              : 'bg-[rgba(245,158,11,0.10)] text-amber-600'
          }`}
        >
          {deadline.text}
          {order.receiptDeadline ? (
            <span className="mr-1 text-[11px] opacity-80">
              (تا {formatDateTime(order.receiptDeadline)})
            </span>
          ) : null}
        </div>
      ) : null}

      {latest?.receiptImageUrl ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,220px)_1fr]">
          <button
            type="button"
            onClick={() => onViewReceipt(latest.receiptImageUrl!)}
            className="group relative overflow-hidden rounded-xl border border-border bg-black/5 text-right"
            aria-label="مشاهده کامل فیش"
          >
            <AuthenticatedImage
              src={latest.receiptImageUrl}
              alt="فیش پرداخت"
              className="h-40 w-full object-contain"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-stone-900">
                مشاهده کامل و بزرگ‌نمایی
              </span>
            </span>
          </button>

          <div className="flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${RECEIPT_STATUS[latest.status].cls}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${RECEIPT_STATUS[latest.status].dot}`}
                  />
                  {RECEIPT_STATUS[latest.status].label}
                </span>
                {history.length > 1 ? (
                  <span className="text-[11px] text-muted">
                    {history.length.toLocaleString('fa-IR')} فیش ارسال شده
                  </span>
                ) : null}
              </div>
              <div className="text-[11px] text-muted">
                ارسال: {formatDateTime(latest.createdAt)}
                {latest.reviewedAt
                  ? ` • بررسی: ${formatDateTime(latest.reviewedAt)}`
                  : ''}
              </div>
              {latest.status === 'rejected' && latest.rejectionReason ? (
                <div className="rounded-lg bg-[rgba(239,68,68,0.08)] px-3 py-2 text-[11px] leading-5 text-rose-500">
                  دلیل رد: {latest.rejectionReason}
                </div>
              ) : null}
              {isPaid ? (
                <div className="rounded-lg bg-[rgba(16,185,129,0.10)] px-3 py-2 text-[11px] leading-5 text-emerald-600">
                  پرداخت این سفارش تأیید شده است.
                </div>
              ) : null}
            </div>

            {canReview ? (
              <div>
                {confirmingApprove ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-[rgba(16,185,129,0.06)] p-3">
                    <p className="text-xs leading-6 text-fg">
                      مبلغ {formatCurrency(order.totalAmount)} تأیید و وضعیت
                      پرداخت «پرداخت شده» ثبت شود؟
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        isLoading={pending}
                        onClick={onApprove}
                      >
                        بله، تأیید می‌کنم
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={pending}
                        onClick={() => setConfirmingApprove(false)}
                      >
                        انصراف
                      </Button>
                    </div>
                  </div>
                ) : rejecting ? (
                  <div className="space-y-2 rounded-xl border border-rose-500/30 bg-[rgba(239,68,68,0.05)] p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_REASONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() =>
                            setReason((current) =>
                              current.includes(item) ? current : item,
                            )
                          }
                          className="rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] text-muted transition-colors hover:border-rose-400 hover:text-rose-500"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      placeholder="دلیل رد فیش را برای مشتری بنویسید..."
                      className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-fg outline-none transition-all focus:border-rose-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={!reason.trim()}
                        isLoading={pending}
                        onClick={() => onReject(reason.trim())}
                      >
                        ثبت رد فیش
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={pending}
                        onClick={() => {
                          setRejecting(false);
                          setReason('');
                        }}
                      >
                        انصراف
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={pending}
                      onClick={() => setConfirmingApprove(true)}
                    >
                      تأیید پرداخت
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pending}
                      className="border-rose-500/30 text-rose-500 hover:text-rose-400"
                      onClick={() => setRejecting(true)}
                    >
                      رد فیش
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-xs text-muted">
          هنوز فیشی برای این سفارش بارگذاری نشده است.
        </div>
      )}

      {history.length > 1 ? (
        <div className="mt-4 border-t border-border pt-3">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-[11px] font-semibold text-muted">
              تاریخچه فیش‌ها
            </h4>
            {history.length > 3 ? (
              <button
                type="button"
                className="text-[11px] font-medium text-primary hover:underline"
                onClick={() => setShowAllHistory((value) => !value)}
              >
                {showAllHistory
                  ? 'نمایش کمتر'
                  : `نمایش همه (${hiddenCount.toLocaleString('fa-IR')} مورد بیشتر)`}
              </button>
            ) : null}
          </div>
          <ul className="space-y-2">
            {visibleHistory.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-border bg-surface p-2.5"
              >
                {item.receiptImageUrl ? (
                  <button
                    type="button"
                    onClick={() => onViewReceipt(item.receiptImageUrl!)}
                    className="shrink-0 overflow-hidden rounded-lg border border-border"
                    aria-label="مشاهده فیش"
                  >
                    <AuthenticatedImage
                      src={item.receiptImageUrl}
                      alt="فیش پرداخت"
                      className="h-14 w-14 object-cover"
                    />
                  </button>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-[10px] text-muted">
                    بدون تصویر
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${RECEIPT_STATUS[item.status].cls}`}
                    >
                      <span
                        className={`h-1 w-1 rounded-full ${RECEIPT_STATUS[item.status].dot}`}
                      />
                      {RECEIPT_STATUS[item.status].label}
                    </span>
                    <span className="text-[10px] text-muted">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                  {item.rejectionReason ? (
                    <p className="mt-1 text-[11px] leading-5 text-rose-500">
                      {item.rejectionReason}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
