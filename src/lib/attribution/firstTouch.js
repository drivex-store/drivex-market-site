// Variable Mapping: r -> FIRST_TOUCH_STORAGE_KEY, n -> readFirstTouch, e -> params

// NOTE: module id: 746374
export const FIRST_TOUCH_STORAGE_KEY = 'anm_ft';

// NOTE: module id: 746374
export function readFirstTouch() {
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || null,
    utm_medium: params.get('utm_medium') || null,
    utm_campaign: params.get('utm_campaign') || null,
    utm_term: params.get('utm_term') || null,
    utm_content: params.get('utm_content') || null,
    referrer: (typeof document !== 'undefined' && document.referrer) || null,
    landing_path: window.location.pathname || null,
  };
}
