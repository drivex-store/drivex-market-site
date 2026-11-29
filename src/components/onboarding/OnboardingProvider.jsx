'use client';

/*
 * Variable Mapping: i -> copiedStorageKey, s -> tunedStorageKey, e -> children,
 * u -> copied, m -> setCopied, f -> tuned, h -> setTuned, p -> hasPlatform,
 * g -> createdAt, A -> withinOnboardingWindow, v -> active, x -> allDone,
 * Z -> completeOnboarding
 */
import { useCallback, useEffect, useState } from 'react';
import { useUser } from '@/hooks/useUser'; // NOTE: module id: 201220
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
import { onboardingEvents, starterSlug } from '@/lib/config/onboarding.config'; // NOTE: module id: 734601
import { OnboardingContext } from '@/components/onboarding/OnboardingContext'; // NOTE: module id: 92451

const copiedStorageKey = 'anm_onboarding_copied';
const tunedStorageKey = 'anm_onboarding_tuned';

// NOTE: module id: 92451
export function OnboardingProvider({ children }) {
  const { profile, updateProfile } = useUser();
  const [copied, setCopied] = useState(false);
  const [tuned, setTuned] = useState(false);

  useEffect(() => {
    try {
      setCopied(localStorage.getItem(copiedStorageKey) === '1');
      setTuned(localStorage.getItem(tunedStorageKey) === '1');
    } catch {}
  }, []);

  useEffect(() => {
    const onCopied = () => {
      let wasCopied;
      try {
        wasCopied = localStorage.getItem(copiedStorageKey) === '1';
      } catch {
        wasCopied = false;
      }

      try {
        localStorage.setItem(copiedStorageKey, '1');
      } catch {}

      setCopied(true);
      if (!wasCopied) logger.track('onboarding_step_completed', { step: 'copy' });
    };

    const onTuned = () => {
      let wasTuned;
      try {
        wasTuned = localStorage.getItem(tunedStorageKey) === '1';
      } catch {
        wasTuned = false;
      }

      try {
        localStorage.setItem(tunedStorageKey, '1');
      } catch {}

      setTuned(true);
      if (!wasTuned) logger.track('onboarding_step_completed', { step: 'tune' });
    };

    window.addEventListener(onboardingEvents.copied, onCopied);
    window.addEventListener(onboardingEvents.tuned, onTuned);
    return () => {
      window.removeEventListener(onboardingEvents.copied, onCopied);
      window.removeEventListener(onboardingEvents.tuned, onTuned);
    };
  }, []);

  const hasPlatform = !!profile?.preferred_platform;
  const createdAt = profile?.created_at ? new Date(profile.created_at).getTime() : null;
  const withinOnboardingWindow = createdAt != null && Date.now() - createdAt < 2592000000;
  const active = profile?.onboarding_completed === false && withinOnboardingWindow;
  const allDone = hasPlatform && copied && tuned;

  const completeOnboarding = useCallback(() => {
    if (profile && profile.onboarding_completed === false) {
      logger.activation.onboardingCompleted(null, [
        ...(profile?.preferred_platform ? ['stack'] : []),
        ...(copied ? ['copy'] : []),
        ...(tuned ? ['tune'] : []),
      ]);
      updateProfile({ onboarding_completed: true });
    }
  }, [profile, updateProfile, copied, tuned]);

  return (
    <OnboardingContext.Provider
      value={{
        active,
        starterSlug,
        steps: { stack: hasPlatform, copy: copied, tune: tuned },
        allDone,
        completeOnboarding,
        dismiss: completeOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}
