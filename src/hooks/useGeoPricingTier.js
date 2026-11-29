import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895

// NOTE: module id: 12895
export function useGeoPricingTier() {
  return useGeoPricing()?.tier ?? null;
}
