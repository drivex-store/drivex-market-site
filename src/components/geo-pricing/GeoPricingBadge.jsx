'use client';

// Variable Mapping: e -> className, r -> tone, n -> notice, p -> pricing
// UNRESOLVED: Module 30910 renders the icon next to the pricing badge label.
import { InfoIcon } from '@phosphor-icons/react'; // NOTE: module id: 30910
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip'; // NOTE: module id: 672706
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { getGeoPricingDiscountPercent } from '@/lib/pricing/getGeoPricingDiscountPercent'; // NOTE: module id: 397242
import { useGeoPricingNotice } from '@/hooks/useGeoPricingNotice'; // NOTE: module id: 245647
import { getCountryName } from '@/lib/pricing/getCountryName'; // NOTE: module id: 245647
import { CountryFlag } from '@/components/geo-pricing/CountryFlag'; // NOTE: module id: 245647

// NOTE: module id: 245647
export function GeoPricingBadge({ className = '', tone = 'dark' }) {
  const notice = useGeoPricingNotice();
  const pricing = useGeoPricing();
  if (!notice) return null;

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" className={`text-mono-sm inline-flex items-center gap-6 text-brand ${className}`}>
            <CountryFlag code={pricing?.country} size={16} />
            {translate('pricing.tiers.pppName')}
            <InfoIcon size={13} />
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={10}
          className={tone === 'light'
            ? 'w-[320px] max-w-[90vw] border border-foreground/10 bg-background p-16 text-foreground'
            : 'w-[320px] max-w-[90vw] border-0 bg-foreground p-16 text-background'}
        >
          <p className={`text-mono-sm m-0 flex items-center gap-8 ${tone === 'light' ? 'text-foreground' : 'text-background'}`}>
            <CountryFlag code={pricing?.country} size={16} />
            {getCountryName(pricing?.country)
              ? translate('pricing.tiers.pppTipTitle', { country: getCountryName(pricing.country) })
              : translate('pricing.tiers.pppName')}
            <span className="ml-auto whitespace-nowrap text-brand">
              {translate('pricing.tiers.pppTipPct', { pct: getGeoPricingDiscountPercent(pricing?.tier) })}
            </span>
          </p>
          <p className={`text-body-sm mt-8 font-sans normal-case leading-relaxed ${tone === 'light' ? 'text-foreground-muted' : 'text-background/75'}`}>
            {notice}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
