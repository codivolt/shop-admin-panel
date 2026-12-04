import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type RowActionKind = 'view' | 'edit' | 'delete';

const ICONS: Record<RowActionKind, { label: string; hover: string; icon: ReactNode }> = {
  view: {
    label: 'مشاهده',
    hover: 'hover:text-fg',
    icon: (
      <>
        <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
  edit: {
    label: 'ویرایش',
    hover: 'hover:text-primary',
    icon: (
      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    ),
  },
  delete: {
    label: 'حذف',
    hover: 'hover:text-secondary',
    icon: (
      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    ),
  },
};

type RowActionProps = {
  kind: RowActionKind;
  /** Entity name, used for the accessible label. */
  name?: string;
  /** Renders a router link when provided. */
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

/** Icon action button (view / edit / delete) used in table action columns. */
export default function RowAction({
  kind,
  name,
  to,
  onClick,
  disabled,
  className,
}: RowActionProps) {
  const { label, hover, icon } = ICONS[kind];
  const classes = `flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-b from-card-from to-card-to text-muted shadow-md shadow-black/10 dark:shadow-black/30 transition-all ${hover} active:scale-95 ${className || ''}`;
  const ariaLabel = name ? `${label} ${name}` : label;

  if (to) {
    return (
      <Link to={to} title={label} aria-label={ariaLabel} className={classes}>
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {icon}
        </svg>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={ariaLabel}
      className={`${classes} disabled:cursor-not-allowed disabled:opacity-40`}
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {icon}
      </svg>
    </button>
  );
}
