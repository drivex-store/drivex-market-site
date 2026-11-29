// Variable Mapping: t -> allowed, e -> cookie, r -> consent

// NOTE: module id: 837558
export function analyticsConsentAllowed() {
  let allowed = false;
  try {
    const cookie = document.cookie.match(/(?:^|; )annnimate_consent=([^;]+)/);
    if (cookie) {
      const consent = JSON.parse(atob(decodeURIComponent(cookie[1])));
      allowed = consent && consent.analytics === true;
    }
  } catch {
    allowed = false;
  }
  return allowed;
}
