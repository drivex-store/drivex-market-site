// Variable Mapping: u -> now
import '@/lib/config/stripePrices.config'; // NOTE: module id: 825740

// NOTE: module id: 825740
export function isOfferActive(now = Date.now()) {
  return now < Date.parse('2026-09-18T22:00:00Z');
}
