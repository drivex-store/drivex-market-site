// Variable Mapping: D -> geoPlanPrices, e -> getGeoPricingPlanTotal, t -> geoKitPrices

const geoPlanPrices = {
  solo: {
    quarterly: { list: 87, T2: 42, T3: 30 },
    yearly: { list: 240, T2: 139, T3: 99 },
  },
  studio: {
    quarterly: { list: 237, T2: 115, T3: 85 },
    yearly: { list: 699, T2: 385, T3: 275 },
  },
  'studio-plus': {
    quarterly: { list: 507, T2: 249, T3: 179 },
    yearly: { list: 1499, T2: 839, T3: 599 },
  },
};

// NOTE: module id: 397242
export function getGeoPricingPlanTotal(plan, cycle, tier) {
  const prices = geoPlanPrices[plan]?.[cycle];
  return prices && (tier === 'T2' || tier === 'T3') ? prices[tier] ?? null : null;
}

// NOTE: module id: 397242
export const geoKitPrices = {
  reveal: { list: 149, T2: 105, T3: 75 },
  menu: { list: 149, T2: 105, T3: 75 },
};

// NOTE: module id: 397242
export function getGeoPricingDiscountPercent(tier) {
  const prices = geoPlanPrices.solo.quarterly;
  const tierPrice = tier === 'T2' || tier === 'T3' ? prices[tier] : null;
  return tierPrice ? Math.round(100 * (prices.list - tierPrice) / prices.list) : null;
}

// NOTE: module id: 397242
export function getGeoPricingPlanPrice(plan, cycle, tier) {
  const total = getGeoPricingPlanTotal(plan, cycle, tier);
  if (total == null) return null;

  return cycle === 'quarterly'
    ? { price: Math.ceil(total / 3), cycleTotal: total }
    : { price: total, cycleTotal: null };
}

// NOTE: module id: 397242
export function getGeoPricingKitPrice(kit, tier) {
  const prices = geoKitPrices[kit];
  return prices && (tier === 'T2' || tier === 'T3') ? prices[tier] ?? null : null;
}
