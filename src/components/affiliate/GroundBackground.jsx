// Variable Mapping: r -> toneClasses, e -> tone, n -> priority, i -> className
import { preload } from 'react-dom';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

const toneClasses = {
  dusk: 'bg-[#b98e86] bg-[url(/imgs/v3/ground-dusk.avif)]',
  violet: 'bg-[#7584af] bg-[url(/imgs/v3/ground-violet.avif)]',
  blue: 'bg-[#6f9abb] bg-[url(/imgs/v3/ground-blue.avif)]',
};

// NOTE: module id: 578275
export default function GroundBackground({ tone = 'dusk', priority = false, className = '' }) {
  if (priority) {
    preload(`/imgs/v3/ground-${toneClasses[tone] ? tone : 'dusk'}.avif`, {
      as: 'image',
      fetchPriority: 'high',
    });
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden bg-cover bg-center',
        toneClasses[tone] || toneClasses.dusk,
        className,
      )}
    >
      <div className="v3-noise absolute inset-0" />
    </div>
  );
}
