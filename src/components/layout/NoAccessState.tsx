import Breadcrumb from './Breadcrumb';

type NoAccessStateProps = {
  title: string;
  description: string;
  variant?: 'surface' | 'card';
};

export default function NoAccessState({ title, description, variant = 'surface' }: NoAccessStateProps) {
  const cardClass =
    variant === 'card'
      ? 'rounded-2xl border border-border bg-gradient-to-b from-card-from to-card-to p-8 text-center shadow-xl shadow-black/10'
      : 'flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center';
  const iconClass =
    variant === 'card'
      ? 'mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-2 text-muted'
      : 'flex h-16 w-16 items-center justify-center rounded-full bg-surface-2 text-muted';

  return (
    <div className="space-y-4">
      <Breadcrumb />
      <div className={cardClass}>
        <div className={iconClass}>
          <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M15 12a3 3 0 11-6 0" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-fg">{title}</p>
        <p className="mt-1 text-sm text-muted-soft">{description}</p>
      </div>
    </div>
  );
}
