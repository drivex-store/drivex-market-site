// Variable Mapping: e -> pricing, t -> countryName
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { getCountryName } from '@/lib/pricing/getCountryName'; // NOTE: module id: 245647

// NOTE: module id: 245647
export function useGeoPricingNotice() {
  const pricing = useGeoPricing();
  if (!pricing?.tier) return null;
  const countryName = getCountryName(pricing.country);
  return countryName
    ? translate('pricing.tiers.pppNotice', { country: countryName })
    : translate('pricing.tiers.pppNoticeGeneric');
}
