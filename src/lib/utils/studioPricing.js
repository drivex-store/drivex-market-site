// Variable Mapping: e -> studioPricing, t -> tierDiscounts, r -> getStudioPrice

// NOTE: module id: 59011
export const studioPricing = { quarterly: 3, yearly: 12 };

// NOTE: module id: 59011
export const studioMaxSeats = 20;

// NOTE: module id: 59011
export const studioMinSeats = 2;

const tierDiscounts = { T2: 30, T3: 50 };

function pricePerSeat(seats, baseCents, months = 1) {
  const discountedTenths = 10 - Math.min(+Math.max(0, seats - 1), 4);
  return 100 * Math.floor(baseCents / months * discountedTenths / 10 / 100 + 1e-9) * months;
}

// NOTE: module id: 59011
export function getStudioPrice(seats, baseCents, months = 1) {
  return pricePerSeat(seats, baseCents, months) * seats;
}

// NOTE: module id: 59011
export function getStudioPriceWithTierDiscount(seats, baseCents, tier, months = 1) {
  const discount = tierDiscounts[tier];
  const subtotal = getStudioPrice(seats, baseCents, months);
  return discount ? Math.round(subtotal * (100 - discount) / 100) : subtotal;
}
