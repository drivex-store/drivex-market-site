// Variable Mapping: u -> plan, e -> now
import { isOfferActive } from '@/lib/pricing/isOfferActive'; // NOTE: module id: 825740

// NOTE: module id: 516799
export function getCycleTotal(plan, now = Date.now()) {
  return plan?.cycleTotal
    ? (isOfferActive(now) ? plan.cycleTotal : plan.listCycleTotal ?? plan.cycleTotal)
    : null;
}
