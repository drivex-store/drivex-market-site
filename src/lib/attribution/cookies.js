// Variable Mapping: M -> FIRST_TOUCH_COOKIE_NAME, h -> ATTRIBUTION_COOKIE_MAX_AGE, d -> CAMPAIGN_ATTRIBUTION_COOKIE_NAME

// NOTE: module id: 660219
export const FIRST_TOUCH_COOKIE_NAME = 'anm_ftp';

// NOTE: module id: 660219
export const ATTRIBUTION_COOKIE_MAX_AGE = 34560000;

// NOTE: module id: 660219
export const CAMPAIGN_ATTRIBUTION_COOKIE_NAME = 'anm_kit';

// NOTE: module id: 660219
export function buildCampaignAttribution({ getParam, at = null }) {
  const sid = getParam('sid');
  const id = sid && /^[0-9a-f]{16}$/.test(sid) ? sid : getParam('ck_subscriber_id');
  return id && /^(\d{1,20}|[0-9a-f]{16})$/.test(id)
    ? { id, campaign: getParam('utm_campaign') || null, at: at || null }
    : null;
}

// NOTE: module id: 660219
export function decodeAttributionCookie(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

// NOTE: module id: 660219
export function encodeAttributionCookie(value) {
  try {
    const encoded = encodeURIComponent(JSON.stringify(value));
    return encoded.length <= 800 ? encoded : null;
  } catch {
    return null;
  }
}
