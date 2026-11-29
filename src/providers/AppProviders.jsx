'use client';

// Variable Mapping: z -> iconDefaults, e -> children
import { Suspense, useEffect } from 'react';
import { IconContext } from '@phosphor-icons/react';
import { Tooltip } from 'react-tooltip';
import { FirstTouchAttribution } from '@/components/analytics/FirstTouchAttribution'; // NOTE: module id: 830380
import { AppToaster } from '@/components/ui/AppToaster'; // NOTE: module id: 830380
import { GridOverlay } from '@/components/ui/GridOverlay'; // NOTE: module id: 830380
import { SubscriptionConfirmedToast } from '@/components/ui/SubscriptionConfirmedToast'; // NOTE: module id: 830380

const iconDefaults = { weight: 'fill' };

// NOTE: module id: 830380
export default function AppProviders({ children }) {
  useEffect(() => {
    const preventMediaAction = (event) => {
      if (event.target instanceof Element && event.target.closest('img, video, canvas')) {
        event.preventDefault();
      }
    };
    document.addEventListener('contextmenu', preventMediaAction, true);
    document.addEventListener('dragstart', preventMediaAction, true);
    return () => {
      document.removeEventListener('contextmenu', preventMediaAction, true);
      document.removeEventListener('dragstart', preventMediaAction, true);
    };
  }, []);

  return (
    <IconContext.Provider value={iconDefaults}>
      {children}
      <FirstTouchAttribution />
      <GridOverlay />
      <AppToaster />
      <Suspense fallback={null}><SubscriptionConfirmedToast /></Suspense>
      <Tooltip id="tooltip" className="z-[60] !opacity-100 max-w-sm shadow-lg" />
    </IconContext.Provider>
  );
}
