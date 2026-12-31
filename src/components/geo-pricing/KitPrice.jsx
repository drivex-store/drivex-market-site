'use client';

// Variable Mapping: i -> promo, o -> price, s -> listPrice

import { usePromo } from '@/hooks/usePromo'; // NOTE: module id: 12895
import { getKitPrice, KITS } from '@/lib/locales/kits'; // NOTE: module id: 397242

// NOTE: module id: 597274
export function KitPrice({ kitSlug, fallback = null, struckClassName = '' }) {
  const promo = usePromo();
  const price = promo ? getKitPrice(kitSlug, promo) : null;

  if (price == null) {
    return typeof fallback === 'string'
      ? fallback.replace(/^EUR\s*/, '€')
      : fallback;
  }

  const listPrice = KITS[kitSlug]?.list;

  return (
    <span aria-label={`€${price}, regularly €${listPrice}`}>
      €{price}{' '}
      <s aria-hidden="true" className={struckClassName}>
        €{listPrice}
      </s>
    </span>
  );
}
