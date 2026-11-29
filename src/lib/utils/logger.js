// Variable Mapping: u -> logger
// UNRESOLVED: The original side-effect module is referenced by both application and Next.js code.

import { capture, register } from '@/lib/analytics/posthogQueue'; // NOTE: module id: 943348

function identify(userId, properties = {}) {
  const posthog = window.posthog;
  if (posthog && typeof posthog.identify === 'function') {
    try {
      posthog.identify(userId, properties);
    } catch {}
  }
}

// NOTE: module id: 943348
export const logger = {
  identify: (userId, properties = {}) => {
    identify(userId, { ...properties, identified_at: new Date().toISOString() });
  },
  reset: () => {
    const posthog = window.posthog;
    if (posthog && typeof posthog.reset === 'function') {
      try {
        posthog.reset();
      } catch {}
    }
  },
  animation: {
    viewed: (id, name, category, tags = []) => {
      capture('animation_viewed', {
        animation_id: id, animation_name: name, category, tags, timestamp: new Date().toISOString(),
      });
    },
    copied: (id, name, platform, category) => {
      capture('animation_copied', {
        animation_id: id, animation_name: name, platform, category, timestamp: new Date().toISOString(),
      });
    },
    saved: (id, name, category) => {
      capture('animation_saved', {
        animation_id: id, animation_name: name, category, timestamp: new Date().toISOString(),
      });
    },
    unsaved: (id, name, category) => {
      capture('animation_unsaved', {
        animation_id: id, animation_name: name, category, timestamp: new Date().toISOString(),
      });
    },
  },
  features: {
    voted: (id, title, action, category) => {
      capture('feature_voted', {
        feature_id: id, feature_title: title, vote_action: action, feature_category: category,
        timestamp: new Date().toISOString(),
      });
    },
    submitted: (id, title, category) => {
      capture('feature_submitted', {
        feature_id: id, feature_title: title, feature_category: category, timestamp: new Date().toISOString(),
      });
    },
  },
  search: {
    performed: (query, count, filters = {}) => {
      capture('search_performed', {
        query, results_count: count, filters, timestamp: new Date().toISOString(),
      });
    },
    filtered: (filters, count) => {
      capture('filters_applied', { filters, results_count: count, timestamp: new Date().toISOString() });
    },
  },
  askAi: {
    clicked: (platform) => {
      capture('ask_ai_clicked', { platform, timestamp: new Date().toISOString() });
    },
  },
  user: {
    signedIn: (method = 'email') => {
      capture('user_signed_in', { method, timestamp: new Date().toISOString() });
    },
    signedOut: () => {
      capture('user_signed_out', { timestamp: new Date().toISOString() });
    },
    profileUpdated: (fields = []) => {
      capture('profile_updated', { updated_fields: fields, timestamp: new Date().toISOString() });
    },
    themeChanged: (theme) => {
      capture('theme_changed', { theme, timestamp: new Date().toISOString() });
    },
  },
  activation: {
    onboardingCompleted: (totalTime, steps) => {
      capture('onboarding_completed', {
        total_time_ms: totalTime, steps_completed: steps, timestamp: new Date().toISOString(),
      });
    },
  },
  revenue: {
    checkoutStarted: (plan, price, billingCycle, properties = {}) => {
      capture('checkout_started', {
        plan, price, billing_cycle: billingCycle, ...properties, timestamp: new Date().toISOString(),
      });
    },
    checkoutAbandoned: (reason = 'user_canceled') => {
      capture('checkout_abandoned', { reason, timestamp: new Date().toISOString() });
    },
  },
  feature: {
    codeViewerOpened: (id, platform) => {
      capture('code_viewer_opened', {
        animation_id: id, platform, timestamp: new Date().toISOString(),
      });
    },
    supportContacted: (method) => {
      capture('support_contacted', { method, timestamp: new Date().toISOString() });
    },
  },
  error: {
    occurred: (type, message, context = {}) => {
      capture('error_occurred', {
        error_type: type, error_message: message, context, timestamp: new Date().toISOString(),
      });
    },
    exception: (error, context = {}) => {
      const posthog = window.posthog;
      if (posthog && typeof posthog.captureException === 'function') {
        try {
          posthog.captureException(error, {
            $exception_level: 'error',
            $exception_type: error?.name || 'Error',
            $exception_message: error?.message || String(error),
            ...context,
          });
        } catch {}
      }
      capture('error_occurred', {
        error_type: error?.name || 'Error',
        error_message: error?.message || String(error),
        context,
        timestamp: new Date().toISOString(),
      });
    },
  },
  register: (properties) => register(properties),
  track: (eventName, properties = {}, options) => {
    capture(eventName, { ...properties, timestamp: new Date().toISOString() }, options);
  },
  isFeatureEnabled: (flag) => {
    const posthog = window.posthog;
    if (posthog && typeof posthog.isFeatureEnabled === 'function') {
      try {
        return posthog.isFeatureEnabled(flag);
      } catch {}
    }
    return false;
  },
  getFeatureFlag: (flag) => {
    const posthog = window.posthog;
    if (posthog && typeof posthog.getFeatureFlag === 'function') {
      try {
        return posthog.getFeatureFlag(flag);
      } catch {}
    }
    return null;
  },
};

// UNRESOLVED: This second export refers to the same object. The original name is absent.
// NOTE: module id: 943348
export const analytics = logger;
