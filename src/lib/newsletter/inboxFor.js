// Variable Mapping: l -> confirmationSender, e -> email, r -> domain

// NOTE: module id: 987025
export const confirmationSender = 'julian@annnimate.com';

// NOTE: module id: 987025
export function inboxFor(email) {
  const domain = String(email || '').split('@')[1]?.toLowerCase() || '';
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return {
      provider: 'gmail',
      label: 'Open Gmail',
      href: `https://mail.google.com/mail/u/0/#search/from%3A${encodeURIComponent(confirmationSender)}+in%3Aanywhere`,
    };
  }
  if (/^(outlook|hotmail|live|msn)\.[a-z.]+$/.test(domain)) {
    return { provider: 'outlook', label: 'Open Outlook', href: 'https://outlook.live.com/mail/0/' };
  }
  if (/^(icloud|me|mac)\.com$/.test(domain)) {
    return { provider: 'icloud', label: 'Open iCloud Mail', href: 'https://www.icloud.com/mail/' };
  }
  if (/^(yahoo|ymail)\.[a-z.]+$/.test(domain)) {
    return { provider: 'yahoo', label: 'Open Yahoo Mail', href: 'https://mail.yahoo.com/' };
  }
  return null;
}
