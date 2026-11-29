// Variable Mapping: e -> size, a -> speed, i -> color, o -> className
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { Spinner } from '@/components/ui/Spinner'; // NOTE: module id: 461376

// NOTE: module id: 461376
export function InlineLoader({ size = '20', speed = '0.9', color, className }) {
  return (
    <span className={cn('inline-flex items-center justify-center', className)}>
      <Spinner size={size} speed={speed} color={color} />
    </span>
  );
}
