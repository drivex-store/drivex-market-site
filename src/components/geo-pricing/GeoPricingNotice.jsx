'use client';

// Variable Mapping: e -> className, r -> align, n -> notice, a -> pricing
import { useGeoPricing } from '@/hooks/useGeoPricing'; // NOTE: module id: 12895
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { useGeoPricingNotice } from '@/hooks/useGeoPricingNotice'; // NOTE: module id: 245647
import { CountryFlag } from '@/components/geo-pricing/CountryFlag'; // NOTE: module id: 245647

// NOTE: module id: 245647
export function GeoPricingNotice({ className = '', align = 'center' }) {
  const notice = useGeoPricingNotice();
  const pricing = useGeoPricing();
  if (!notice) return null;

  return (
    <aside className={`flex ${align === 'start' ? 'justify-start' : 'justify-center'} ${className}`}>
      <div className="flex max-w-[560px] flex-col gap-8 border border-foreground/10 bg-surface px-20 py-16">
        <p className="text-mono-sm flex items-center gap-8 text-brand">
          <span aria-hidden="true" className="inline-block size-8 bg-brand" />
          {translate('pricing.tiers.pppName')}
          <CountryFlag code={pricing?.country} size={16} />
        </p>
        <p className="text-body-sm text-foreground-muted">{notice}</p>
      </div>
    </aside>
  );
}
