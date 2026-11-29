// Variable Mapping: n -> Spinner, e -> size, a -> speed, i -> color, o -> className, s -> pixels, u -> seconds
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

// NOTE: module id: 461376
export function Spinner({ size = 40, speed = '0.9', color = 'var(--brand)', className }) {
  const pixels = Number(size) || 40;
  const seconds = Math.min(2, Math.max(0.5, 1 / (Number(speed) || 0.9)));

  return (
    <svg
      role="status"
      aria-label="Loading"
      className={cn('animate-spin', className)}
      width={pixels}
      height={pixels}
      viewBox="0 0 24 24"
      fill="none"
      style={{ color, animationDuration: `${seconds}s` }}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
