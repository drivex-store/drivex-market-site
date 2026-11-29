'use client';

// Variable Mapping: e -> images, n -> gridRef, u -> gridLayout
import { useRef } from 'react';
import { usePageEnterAnimation } from '@/hooks/usePageEnterAnimation'; // NOTE: module id: 488463
import { LibraryShowcase } from '@/components/animations/LibraryShowcase'; // NOTE: module id: 73062

const gridLayout = { rowCount: 9, cols: 9 };

// NOTE: module id: 430550
export function AuthStatusGrid({ images }) {
  const gridRef = useRef(null);
  usePageEnterAnimation(() => gridRef.current?.reveal(), [], 'AuthStatusGrid');
  if (!images.length) return null;

  return (
    <div className="absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      <LibraryShowcase ref={gridRef} images={images} entrance="center-out" layout={gridLayout} className="h-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--background)_0%,color-mix(in_srgb,var(--background)_82%,transparent)_45%,color-mix(in_srgb,var(--background)_55%,transparent)_100%)]" />
    </div>
  );
}
