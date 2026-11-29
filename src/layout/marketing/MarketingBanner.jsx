'use client';

// Variable Mapping: e -> pricing, a -> pathname, l -> bannerRef, u -> theme, m -> setTheme, f -> visible, x -> countryName, g -> discount
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
// UNRESOLVED: The function's name and path are inferred from its tier input and percent output.
import { getGeoPricingDiscountPercent } from '@/lib/pricing/getGeoPricingDiscountPercent'; // NOTE: module id: 397242
import { useBannerHeight } from '@/hooks/useBannerHeight'; // NOTE: module id: 245647
import { getCountryName } from '@/lib/pricing/getCountryName'; // NOTE: module id: 245647
import { scrollToPricing } from '@/lib/pricing/scrollToPricing'; // NOTE: module id: 245647
import { CountryFlag } from '@/components/geo-pricing/CountryFlag'; // NOTE: module id: 245647

// NOTE: module id: 245647
export { useBannerHeight } from '@/hooks/useBannerHeight'; // NOTE: module id: 245647

// NOTE: module id: 245647
export { GeoPricingBadge } from '@/components/geo-pricing/GeoPricingBadge'; // NOTE: module id: 245647

// NOTE: module id: 245647
export { GeoPricingNotice } from '@/components/geo-pricing/GeoPricingNotice'; // NOTE: module id: 245647

// NOTE: module id: 245647
export function MarketingBanner() {
  const pricing = useGeoPricing();
  const pathname = usePathname();
  const bannerRef = useRef(null);
  const [theme, setTheme] = useState('dark');
  const visible = (pathname === '/' || pathname === '/pricing') && !!pricing?.tier;

  useEffect(() => {
    if (!visible) return;
    const section = document.querySelector('main [data-theme]');
    setTheme(section?.dataset.theme === 'dark' ? 'light' : 'dark');
  }, [visible, pathname]);

  useBannerHeight(bannerRef, visible);
  if (!visible) return null;

  const countryName = getCountryName(pricing.country);
  const discount = getGeoPricingDiscountPercent(pricing.tier);
  return (
    <div
      ref={bannerRef}
      data-testid="ppp-banner"
      data-theme={theme}
      className="relative z-[301] w-full bg-background text-foreground"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-4 px-16 py-10 text-center">
        <p className="text-mono-sm m-0 inline-flex items-center gap-10">
          <CountryFlag code={pricing.country} size={20} />
          {countryName
            ? translate('pricing.tiers.pppBanner', { country: countryName })
            : translate('pricing.tiers.pppName')}
        </p>
        <p className="text-body-sm m-0 text-foreground-muted">
          {translate('pricing.tiers.pppBannerBody', { pct: discount })}
        </p>
        <button
          type="button"
          onClick={() => scrollToPricing(pathname)}
          className="text-mono-sm text-foreground underline underline-offset-4 transition-colors duration-(--duration-quick) hover:text-brand"
        >
          {translate('pricing.tiers.pppBannerCta')}
        </button>
      </div>
    </div>
  );
}
