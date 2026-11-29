'use client';

// Variable Mapping: e -> className, n -> pulseRef
import { useRef } from 'react';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
// UNRESOLVED: The hook implementation is absent. The name is inferred from its ref argument.
import { useBrandPulse } from '@/hooks/useBrandPulse'; // NOTE: module id: 771267

// NOTE: module id: 400545
export function BrandPulse({ className = 'size-8' }) {
  const pulseRef = useRef(null);
  useBrandPulse(pulseRef);

  return (
    <span ref={pulseRef} aria-hidden="true" className={cn('relative inline-flex', className)}>
      <span className="absolute inset-0 animate-ping bg-brand opacity-60" />
      <span className="relative block size-full bg-brand" />
    </span>
  );
}
