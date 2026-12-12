export type TomanProps = {
  className?: string;
};

export default function Toman({ className }: TomanProps) {
  return (
    <span
      className={`text-muted-soft ${className ?? ''}`}
      style={{ fontFamily: 'var(--font-handwritten)', fontWeight: 300 }}
    >
      {' '}تومان
    </span>
  );
}