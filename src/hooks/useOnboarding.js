import { useContext } from 'react';
import { OnboardingContext } from '@/components/onboarding/OnboardingContext'; // NOTE: module id: 92451

// NOTE: module id: 92451
export function useOnboarding() {
  return useContext(OnboardingContext);
}
