// Variable Mapping: t -> consentCookieName, r -> writeConsent, n -> notifyConsentChanged

const consentCookieName = 'annnimate_consent';

// NOTE: module id: 160725
export const defaultConsent = {
  version: 1,
  timestamp: null,
  essential: true,
  analytics: false,
  functional: false,
  marketing: false,
  method: null,
};

// NOTE: module id: 160725
export function writeConsent(consent) {
  if (typeof document === 'undefined') return;
  const value = btoa(JSON.stringify({
    ...consent,
    version: 1,
    timestamp: new Date().toISOString(),
    essential: true,
  }));
  const expires = new Date();
  expires.setDate(expires.getDate() + 365);
  let cookie = `${consentCookieName}=${encodeURIComponent(value)}`;
  cookie += `; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
  if (window.location.protocol === 'https:') cookie += '; Secure';
  document.cookie = cookie;
}

// NOTE: module id: 160725
export function readConsent() {
  if (typeof document === 'undefined') return null;
  const cookie = document.cookie.split('; ').find((part) => part.startsWith(`${consentCookieName}=`));
  if (!cookie) return null;
  try {
    const value = cookie.split('=')[1];
    const decoded = atob(decodeURIComponent(value));
    const consent = JSON.parse(decoded);
    if (consent.version !== 1) return null;
    return consent;
  } catch {
    return null;
  }
}

// NOTE: module id: 160725
export function notifyConsentChanged() {
  window.dispatchEvent(new CustomEvent('annnimate:consent-changed'));
}

// NOTE: module id: 160725
export function acceptAllConsent() {
  writeConsent({ essential: true, analytics: true, functional: true, marketing: false, method: 'explicit' });
  notifyConsentChanged();
}
