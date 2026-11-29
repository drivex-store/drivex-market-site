// Variable Mapping: e -> size, a -> speed, i -> className
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { Spinner } from '@/components/ui/Spinner'; // NOTE: module id: 461376

// NOTE: module id: 461376
export default function Loader({ size = '40', speed = '0.9', className }) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <Spinner size={size} speed={speed} />
    </div>
  );
}
