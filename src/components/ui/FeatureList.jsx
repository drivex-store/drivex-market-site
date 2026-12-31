// Variable Mapping: r -> SIZE_STYLES

const SIZE_STYLES = {
  sm: {
    rect: 'size-8 mt-[0.35em]',
    gap: 'gap-12',
    text: 'text-body leading-snug',
  },
  default: {
    rect: 'size-12 mt-[0.4em]',
    gap: 'gap-16',
    text: 'text-body-lg leading-snug',
  },
};

// NOTE: module id: 702954
export function FeatureList({
  items = [],
  size = 'sm',
  className = '',
  itemClassName = '',
}) {
  const styles = SIZE_STYLES[size] ?? SIZE_STYLES.sm;

  return (
    <ul className={`m-0 list-none space-y-2 p-0 ${className}`}>
      {items.map((item, index) => {
        const entry = typeof item === 'string' ? { label: item } : item;
        const textColor = entry.muted
          ? 'text-foreground/40'
          : 'text-foreground-muted';
        const markerColor = entry.muted ? 'bg-brand/40' : 'bg-brand';

        return (
          <li
            key={index}
            className={`flex items-start ${styles.gap} ${styles.text} ${textColor} ${itemClassName} ${entry.className || ''}`}
          >
            <span
              className={`block shrink-0 ${styles.rect} ${markerColor}`}
              aria-hidden="true"
            />
            <span>{entry.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
