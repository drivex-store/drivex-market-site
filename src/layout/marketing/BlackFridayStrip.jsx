'use client';

/*
 * Variable Mapping: e -> phase, n -> tier, m -> pathname, s -> stripRef,
 * d -> theme, h -> setTheme, p -> showStrip, u -> openPromoCode
 */
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { blackFridayConfig } from '@/lib/config/blackFriday.config'; // NOTE: module id: 144143
import { useBlackFridayPhase } from '@/hooks/useBlackFridayPhase'; // NOTE: module id: 335900
// UNRESOLVED: The role is inferred from the banner ref and visibility argument.
import { useBannerHeight } from '@/hooks/useBannerHeight'; // NOTE: module id: 245647
// UNRESOLVED: The link component's original path and export name are unknown.
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { PromoCodeButton } from '@/components/ui/PromoCodeButton'; // NOTE: module id: 724083

const openPromoCode = blackFridayConfig.promoCodes.find((promo) => promo.from === 'open').code;

// NOTE: module id: 724083
export function BlackFridayStrip() {
  const phase = useBlackFridayPhase();
  const tier = useGeoPricing()?.tier;
  const pathname = usePathname();
  const stripRef = useRef(null);
  const [theme, setTheme] = useState('light');
  const showStrip = (phase === 'listOffer' || phase === 'open') &&
    !tier && !pathname.startsWith('/black-friday');

  useEffect(() => {
    if (!showStrip) return;
    const themedSection = document.querySelector('main [data-theme]');
    setTheme(themedSection?.dataset.theme === 'light' ? 'dark' : 'light');
  }, [showStrip, pathname]);

  useBannerHeight(stripRef, showStrip);

  if (!showStrip) return null;

  return (
    <div ref={stripRef} data-theme={theme} className="relative z-[301] w-full bg-background text-foreground">
      <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-8 px-16 py-10 text-center">
        <p className="text-body-sm m-0">
          {translate(`common.header.blackFridayStrip.${phase}.text`)}
        </p>
        {phase === 'open' && <PromoCodeButton code={openPromoCode} />}
        <TransitionLink
          href="/black-friday"
          className="text-mono-sm underline underline-offset-4 transition-colors duration-(--duration-quick) hover:text-brand"
        >
          {translate(`common.header.blackFridayStrip.${phase}.cta`)}
        </TransitionLink>
      </div>
    </div>
  );
}
