/*
 * Variable Mapping: e -> firstTouch, a -> cookieName, r -> campaignAttribution,
 * e (decoded) -> existingAttribution, n -> encodedCampaign
 */
// UNRESOLVED: Module 660219 is absent. Import path and export names are inferred from usage.
import {
  ATTRIBUTION_COOKIE_MAX_AGE,
  CAMPAIGN_ATTRIBUTION_COOKIE_NAME,
  FIRST_TOUCH_COOKIE_NAME,
  buildCampaignAttribution,
  decodeAttributionCookie,
  encodeAttributionCookie,
} from '@/lib/attribution/cookies'; // NOTE: module id: 660219
import { FIRST_TOUCH_STORAGE_KEY, readFirstTouch } from '@/lib/attribution/firstTouch'; // NOTE: module id: 746374

function readCookie(name) {
  if (typeof document === 'undefined') return null;

  const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(name + '='));
  return cookie ? cookie.slice(name.length + 1) : null;
}

// NOTE: module id: 746374
export function captureFirstTouchAttribution() {
  const firstTouch = {
    ...readFirstTouch(),
    at: new Date().toISOString(),
  };

  try {
    if (!sessionStorage.getItem(FIRST_TOUCH_STORAGE_KEY)) {
      sessionStorage.setItem(FIRST_TOUCH_STORAGE_KEY, JSON.stringify(firstTouch));
    }
  } catch {}

  try {
    const cookieName = FIRST_TOUCH_COOKIE_NAME;
    const hasFirstTouchCookie =
      typeof document !== 'undefined' &&
      document.cookie.split('; ').some((entry) => entry.startsWith(cookieName + '='));

    if (!hasFirstTouchCookie) {
      const encodedFirstTouch = encodeAttributionCookie(firstTouch);
      if (encodedFirstTouch) {
        document.cookie = `${FIRST_TOUCH_COOKIE_NAME}=${encodedFirstTouch}; Max-Age=${ATTRIBUTION_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
      }
    }
  } catch {}

  try {
    const campaignAttribution = buildCampaignAttribution({
      getParam: (name) => new URLSearchParams(window.location.search).get(name),
      at: firstTouch.at,
    });

    if (campaignAttribution) {
      const existingAttribution = decodeAttributionCookie(readCookie(CAMPAIGN_ATTRIBUTION_COOKIE_NAME));
      const encodedCampaign =
        existingAttribution &&
        existingAttribution.id === campaignAttribution.id &&
        (existingAttribution.campaign || null) === campaignAttribution.campaign
          ? null
          : encodeAttributionCookie(campaignAttribution);

      if (encodedCampaign) {
        document.cookie = `${CAMPAIGN_ATTRIBUTION_COOKIE_NAME}=${encodedCampaign}; Max-Age=${ATTRIBUTION_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
      }
    }
  } catch {}
}
