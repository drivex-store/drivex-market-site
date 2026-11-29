'use client';

// Variable Mapping: e -> primary, t -> secondary, n -> listSize, a -> secondaryText
import { useListSize } from '@/hooks/useListSize'; // NOTE: module id: 637161

// NOTE: module id: 42242
export function NewsletterEyebrow({ primary = 'Weekly drop', secondary }) {
  const listSize = useListSize();
  const secondaryText = secondary ?? (listSize ? `Join ${listSize} developers and designers` : null);
  return (
    <div className="text-mono-sm flex flex-wrap items-center gap-x-12 gap-y-4 text-foreground-muted">
      <span className="text-foreground">{primary}</span>
      {secondaryText ? (
        <>
          <span aria-hidden="true" className="inline-block size-8 bg-brand" />
          <span>{secondaryText}</span>
        </>
      ) : null}
    </div>
  );
}
