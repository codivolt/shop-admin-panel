import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import ReceiptReviewCard from './ReceiptReviewCard';
import type { Order, ReceiptHistoryItem } from './OrderMeta';

vi.mock('../ui/AuthenticatedImage', () => ({
  AuthenticatedImage: ({ alt }: { alt?: string }) => (
    <div data-testid="receipt-image">{alt}</div>
  ),
}));

const baseOrder: Order = {
  id: 'order-1',
  userId: 'u1',
  addressId: 'a1',
  deliveryMethodId: null,
  deliveryPrice: 0,
  status: 'pending',
  paymentStatus: 'unpaid',
  paymentMethod: 'کارت به کارت',
  receiptImageUrl: '/files/receipts/a.jpg',
  rejectionReason: null,
  totalAmount: 1_250_000,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  items: [],
};

const pendingReceipt: ReceiptHistoryItem = {
  id: 'r2',
  receiptImageUrl: '/files/receipts/b.jpg',
  status: 'pending',
  rejectionReason: null,
  reviewedAt: null,
  createdAt: new Date().toISOString(),
};

const rejectedReceipt: ReceiptHistoryItem = {
  id: 'r1',
  receiptImageUrl: '/files/receipts/a.jpg',
  status: 'rejected',
  rejectionReason: 'تصویر ناخوانا است',
  reviewedAt: new Date().toISOString(),
  createdAt: new Date(Date.now() - 86_400_000).toISOString(),
};

function renderCard(overrides: Partial<Parameters<typeof ReceiptReviewCard>[0]> = {}) {
  const props = {
    order: baseOrder,
    history: [pendingReceipt],
    pending: false,
    onApprove: vi.fn(),
    onReject: vi.fn(),
    onViewReceipt: vi.fn(),
    ...overrides,
  };
  render(<ReceiptReviewCard {...props} />);
  return props;
}

describe('ReceiptReviewCard', () => {
  it('asks for confirmation before approving a pending receipt', () => {
    const props = renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'تأیید پرداخت' }));
    expect(screen.getByText(/تأیید و وضعیت\s+پرداخت/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'بله، تأیید می‌کنم' }));
    expect(props.onApprove).toHaveBeenCalledTimes(1);
  });

  it('requires a rejection reason before rejecting', () => {
    const props = renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'رد فیش' }));
    const submit = screen.getByRole('button', { name: 'ثبت رد فیش' });
    expect(submit).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  مبلغ فیش اشتباه است  ' },
    });
    fireEvent.click(submit);

    expect(props.onReject).toHaveBeenCalledWith('مبلغ فیش اشتباه است');
  });

  it('shows approved state and receipt history', () => {
    renderCard({
      order: { ...baseOrder, paymentStatus: 'paid', rejectionReason: null },
      history: [
        { ...pendingReceipt, id: 'r2', status: 'approved' },
        rejectedReceipt,
      ],
    });

    expect(
      screen.getByText('پرداخت این سفارش تأیید شده است.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'تأیید پرداخت' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('تاریخچه فیش‌ها')).toBeInTheDocument();
    expect(screen.getByText('تصویر ناخوانا است')).toBeInTheDocument();
  });

  it('opens the full-size viewer for the latest receipt', () => {
    const props = renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'مشاهده کامل فیش' }));
    expect(props.onViewReceipt).toHaveBeenCalledWith(pendingReceipt.receiptImageUrl);
  });
});
