// Variable Mapping: s -> syncAnalyticsUser, e -> userId, t -> profile, r -> authUser, n -> posthog, a -> properties
import { getAnalyticsUserProperties } from '@/lib/analytics/userProperties'; // NOTE: module id: 201220

// NOTE: module id: 201220
export function syncAnalyticsUser(userId, profile, authUser) {
  const posthog = window.posthog;
  if (!posthog || typeof posthog.identify !== 'function') return;

  const properties = getAnalyticsUserProperties(profile, authUser);
  if (typeof posthog.get_distinct_id === 'function' && posthog.get_distinct_id() === userId) {
    if (typeof posthog.setPersonProperties === 'function') posthog.setPersonProperties(properties);
  } else {
    posthog.identify(userId, properties);
  }
}
