// Variable Mapping: e -> queryId, r -> cookie
import { buildCampaignAttribution, CAMPAIGN_ATTRIBUTION_COOKIE_NAME, decodeAttributionCookie } from '@/lib/attribution/cookies'; // NOTE: module id: 660219

// NOTE: module id: 927627
export function getSubscriberId() {
  if (typeof document === 'undefined') return null;

  const queryId = buildCampaignAttribution({
    getParam: (name) => new URLSearchParams(window.location.search).get(name),
  })?.id;
  if (queryId) return queryId;

  const cookie = document.cookie.split('; ')
    .find((entry) => entry.startsWith(`${CAMPAIGN_ATTRIBUTION_COOKIE_NAME}=`))
    ?.slice(CAMPAIGN_ATTRIBUTION_COOKIE_NAME.length + 1);
  return decodeAttributionCookie(cookie)?.id || null;
}
