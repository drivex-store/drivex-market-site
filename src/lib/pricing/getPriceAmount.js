// Variable Mapping: u -> plan, e -> now
import { isOfferActive } from '@/lib/pricing/isOfferActive'; // NOTE: module id: 825740

// NOTE: module id: 516799
export function getPriceAmount(plan, now = Date.now()) {
  return plan ? (isOfferActive(now) ? plan.price : plan.listPrice ?? plan.price) : null;
}
