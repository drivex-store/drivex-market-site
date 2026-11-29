'use client';

// Variable Mapping: e -> posthog, t -> allowed
import { useEffect } from 'react';
import { analyticsConsentAllowed } from '@/lib/analytics/analyticsConsentAllowed'; // NOTE: module id: 837558

// NOTE: module id: 837558
export function PostHogConsentSync() {
  useEffect(() => {
    const syncConsent = () => {
      const posthog = window.posthog;
      if (!posthog || typeof posthog.set_config !== 'function') return;
      if (analyticsConsentAllowed()) {
        posthog.set_config({
          persistence: 'localStorage+cookie',
          autocapture: true,
          disable_session_recording: false,
        });
        if (typeof posthog.startSessionRecording === 'function') posthog.startSessionRecording();
      } else {
        if (typeof posthog.stopSessionRecording === 'function') posthog.stopSessionRecording();
        posthog.set_config({
          persistence: 'memory',
          autocapture: false,
          disable_session_recording: true,
        });
        document.cookie.split('; ').forEach((cookie) => {
          const name = cookie.split('=')[0];
          if (name.startsWith('ph_')) {
            document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
            document.cookie = `${name}=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
          }
        });
      }
    };
    window.addEventListener('annnimate:consent-changed', syncConsent);
    return () => window.removeEventListener('annnimate:consent-changed', syncConsent);
  }, []);
  return null;
}
