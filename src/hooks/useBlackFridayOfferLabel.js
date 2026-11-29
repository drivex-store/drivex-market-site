// Variable Mapping: e -> translate, a -> phase, n -> tier
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { useBlackFridayPhase } from '@/hooks/useBlackFridayPhase'; // NOTE: module id: 335900

// NOTE: module id: 335900
export function useBlackFridayOfferLabel(translate) {
  const phase = useBlackFridayPhase();
  const tier = useGeoPricing()?.tier;
  return phase !== 'open' || tier ? null : translate('common.header.actions.getAccessDeal');
}
