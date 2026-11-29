'use client';

// Variable Mapping: e -> open, o -> setOpen
import { useEffect, useState } from 'react';
import { CookiePreferencesModal } from '@/components/analytics/CookiePreferencesModal'; // NOTE: module id: 42223

// NOTE: module id: 515432
export function CookieConsentProvider() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const showPreferences = () => setOpen(true);
    window.addEventListener('annnimate:open-cookie-preferences', showPreferences);
    return () => window.removeEventListener('annnimate:open-cookie-preferences', showPreferences);
  }, []);
  return <CookiePreferencesModal open={open} onOpenChange={setOpen} />;
}
