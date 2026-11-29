// Variable Mapping: i -> posthogProjectToken, a -> posthogApiHost, l -> posthogUiHost
import { sanitizeAnalyticsProperties } from '@/lib/analytics/sanitizeAnalyticsProperties'; // NOTE: module id: 837558

// NOTE: module id: 837558
export const posthogProjectToken = 'phc_Yecr0Uo2VzDFAMckw6XdMeHxMC8JorR3xFeMYmtBm3v';

const posthogApiHost = '/relay-A8q3';
const posthogUiHost = 'https://eu.posthog.com';

// NOTE: module id: 837558
export const cookielessAnalytics = {
  api_host: posthogApiHost,
  ui_host: posthogUiHost,
  sanitize_properties: sanitizeAnalyticsProperties,
  persistence: 'memory',
  person_profiles: 'identified_only',
  capture_pageview: false,
  capture_pageleave: false,
  autocapture: false,
  capture_dead_clicks: false,
  capture_heatmaps: false,
  disable_scroll_properties: true,
  disable_surveys: true,
  disable_session_recording: true,
  disable_web_experiments: true,
};

// NOTE: module id: 837558
export const fullAnalytics = {
  api_host: posthogApiHost,
  ui_host: posthogUiHost,
  sanitize_properties: sanitizeAnalyticsProperties,
  persistence: 'localStorage+cookie',
  person_profiles: 'identified_only',
  capture_pageview: false,
  capture_pageleave: true,
  autocapture: true,
  capture_dead_clicks: false,
  capture_heatmaps: false,
  disable_scroll_properties: true,
  disable_surveys: true,
  disable_session_recording: false,
  disable_web_experiments: true,
  session_recording: { maskAllInputs: true, maskTextContent: false },
};
