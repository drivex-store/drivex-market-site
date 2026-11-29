'use client';

// Variable Mapping: d -> PostHogAnalytics
import { Suspense, useEffect } from 'react';
import posthog from 'posthog-js';
import { cookielessAnalytics, fullAnalytics, posthogProjectToken } from '@/lib/config/posthog.config'; // NOTE: module id: 837558
import { analyticsConsentAllowed } from '@/lib/analytics/analyticsConsentAllowed'; // NOTE: module id: 837558
import { PostHogConsentSync } from '@/components/analytics/PostHogConsentSync'; // NOTE: module id: 837558
import { PostHogPageView } from '@/components/analytics/PostHogPageView'; // NOTE: module id: 837558

let initialized = false;

// NOTE: module id: 837558
export function PostHogBootstrap() {
  useEffect(() => {
    if (initialized) return;
    window.posthog = posthog;
    posthog.init(posthogProjectToken, analyticsConsentAllowed() ? fullAnalytics : cookielessAnalytics);
    initialized = true;
  }, []);
  return null;
}

// NOTE: module id: 837558
export function PostHogAnalytics() {
  if (!posthogProjectToken || posthogProjectToken.includes('YOUR_PROJECT_API_KEY')) return null;
  return (
    <>
      <PostHogBootstrap />
      <PostHogConsentSync />
      <Suspense fallback={null}><PostHogPageView /></Suspense>
    </>
  );
}
