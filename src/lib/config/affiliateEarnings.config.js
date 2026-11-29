/*
 * Variable Mapping: c -> soloYearlyCommission, d -> monthlyCommission,
 * u -> firstYearCommission, m -> studioYearlyPrice, h -> monthlyEarnings,
 * p -> maxMonthlyCommission, g -> commissionExamples
 */
// UNRESOLVED: The names of the original price exports are inferred from their use.
import { appConfig, getPriceAmount, pricing } from '@/lib/config/app'; // NOTE: module id: 516799
import { getStudioPrice, studioPricing } from '@/lib/utils/studioPricing'; // NOTE: module id: 59011
import { affiliateCommissionRate } from '@/lib/config/affiliate.config'; // NOTE: module id: 664294

// NOTE: module id: 664466
export const soloYearlyCommission =
  getPriceAmount(appConfig.stripe.landingPlans.find((plan) => plan.key === 'solo').yearly) *
  affiliateCommissionRate;

const monthlyCommission = 5 * soloYearlyCommission;

// NOTE: module id: 664466
export const firstYearCommission = 12 * monthlyCommission;

const studioYearlyPrice = getStudioPrice(5, pricing.yearly, studioPricing.yearly) / 100;

// NOTE: module id: 664466
export const monthlyEarnings = Array.from({ length: 18 }, (_, month) => ({
  fresh: monthlyCommission,
  renewal: month >= 12 ? monthlyCommission : 0,
}));

// NOTE: module id: 664466
export const maxMonthlyCommission = 2 * monthlyCommission;

// NOTE: module id: 664466
export const commissionExamples = [
  { label: 'Solo, yearly, renewal', value: soloYearlyCommission, renewal: true },
  { label: 'Studio, 5 seats', value: studioYearlyPrice * affiliateCommissionRate },
  { label: 'Landmark Kit', value: 149 * affiliateCommissionRate },
];
