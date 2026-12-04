import Breadcrumb from './Breadcrumb';
import Button from '../button/Button';

type QueryErrorStateProps = {
  title: string;
  hint?: string;
  onRetry?: () => void;
  retryLabel?: string;
};

/**
 * Standard "could not load data" panel used by the admin list pages.
 * Renders the breadcrumb above a centered error card with a retry action.
 */
export default function QueryErrorState({
  title,
  hint = 'اتصال به سرور برقرار نشد. دوباره تلاش کنید.',
  onRetry,
  retryLabel = 'تلاش دوباره',
}: QueryErrorStateProps) {
  return (
    <div className="space-y-4">
      <Breadcrumb />
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(239,68,68,0.10)] text-red-400">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.6">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-fg">{title}</p>
          <p className="mt-1 text-sm text-muted">{hint}</p>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
