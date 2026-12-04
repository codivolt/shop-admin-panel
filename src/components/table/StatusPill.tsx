type StatusPillProps = {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
};

/** Green/gray "فعال / غیرفعال" pill used in table status columns. */
export default function StatusPill({
  active,
  activeLabel = 'فعال',
  inactiveLabel = 'غیرفعال',
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        active
          ? 'bg-[rgba(16,185,129,0.12)] text-emerald-400'
          : 'bg-surface-2 text-muted'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-muted-soft'}`}
      />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
