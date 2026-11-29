// Variable Mapping: o -> defaultValue, c -> OnboardingContext
import { createContext } from 'react';
import { starterSlug } from '@/lib/config/onboarding.config'; // NOTE: module id: 734601

const defaultValue = {
  active: false,
  starterSlug,
  steps: { stack: false, copy: false, tune: false },
  allDone: false,
  completeOnboarding: () => {},
  dismiss: () => {},
};

// NOTE: module id: 92451
export const OnboardingContext = createContext(defaultValue);
