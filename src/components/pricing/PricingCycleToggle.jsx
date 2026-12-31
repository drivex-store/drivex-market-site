'use client';

// Variable Mapping: f -> isQuarterly, m -> savingsPercent, h -> showHint, p -> handleCycleChange, g -> buttonClass

import { ToggleSwitch } from '@/components/ui/ToggleSwitch'; // NOTE: module id: 870777
import { SavingsIcon } from '@/components/icons/SavingsIcon'; // NOTE: module id: 400545
import { FlipPill } from '@/components/ui/FlipPill'; // NOTE: module id: 876355
import { getPlanPrice, config } from '@/lib/config'; // NOTE: module id: 516799
import { analytics } from '@/lib/utils/logger'; // NOTE: module id: 943348
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

// NOTE: module id: 821980
export function PricingCycleToggle({
  cycle,
  onChange,
  variant = 'default',
  hint = true,
}) {
  const isQuarterly = cycle === 'quarterly';

  const savingsPercent = (() => {
    const landingPlans = config.stripe?.landingPlans || [];
    let maxSavings = 0;

    for (const plan of landingPlans) {
      const quarterly = getPlanPrice(plan.quarterly);
      const yearly = getPlanPrice(plan.yearly);

      if (!quarterly || !yearly) {
        continue;
      }

      const annualized = quarterly * 12;

      if (annualized <= 0) {
        continue;
      }

      const pct = Math.round(((annualized - yearly) / annualized) * 100);

      if (pct > maxSavings) {
        maxSavings = pct;
      }
    }

    return maxSavings > 0 ? maxSavings : null;
  })();

  const showHint = hint && isQuarterly && !!savingsPercent;

  const handleCycleChange = (nextCycle) => {
    analytics.track('pricing_cycle_toggled', { cycle: nextCycle });
    onChange(nextCycle);
  };

  if (variant === 'compact') {
    const buttonClass = (active) =>
      cn(
        'text-mono-sm transition-colors duration-(--duration-quick) ease-(--ease-expo-out)',
        active
          ? 'text-foreground'
          : 'text-foreground-muted hover:text-foreground',
      );

    return (
      <div className="inline-flex items-center gap-12">
        <button
          type="button"
          onClick={() => handleCycleChange('quarterly')}
          className={buttonClass(isQuarterly)}
        >
          Quarterly
        </button>
        <ToggleSwitch
          checked={!isQuarterly}
          onChange={(checked) =>
            handleCycleChange(checked ? 'yearly' : 'quarterly')
          }
          label={t('pricing.cycle.toggleAria')}
        />
        <button
          type="button"
          onClick={() => handleCycleChange('yearly')}
          className={buttonClass(!isQuarterly)}
        >
          Yearly
        </button>
        {isQuarterly && savingsPercent ? (
          <span className="text-mono-sm text-brand">−{savingsPercent}%</span>
        ) : null}
      </div>
    );
  }

  const buttonClass = (active) =>
    cn(
      'relative z-10 px-24 py-12 text-mono-sm transition-colors duration-(--duration-quick) ease-(--ease-expo-out)',
      active
        ? 'text-background'
        : 'text-foreground-muted hover:text-foreground',
    );

  return (
    <div className="inline-flex flex-col items-center">
      <FlipPill
        activeId={cycle}
        pillClassName="bg-foreground"
        containerClassName="border border-foreground/15 p-4"
        role="radiogroup"
        aria-label={t('pricing.cycle.toggleAria')}
      >
        <button
          type="button"
          role="radio"
          aria-checked={isQuarterly}
          data-flip-id="quarterly"
          onClick={() => handleCycleChange('quarterly')}
          className={buttonClass(isQuarterly)}
        >
          Quarterly
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={!isQuarterly}
          data-flip-id="yearly"
          onClick={() => handleCycleChange('yearly')}
          className={buttonClass(!isQuarterly)}
        >
          Yearly
        </button>
      </FlipPill>
      <div
        className="grid w-full overflow-hidden transition-[grid-template-rows,opacity] duration-(--duration-snap) ease-(--ease-power3-out)"
        style={{
          gridTemplateRows: showHint ? '1fr' : '0fr',
          opacity: +!!showHint,
        }}
        aria-hidden={!showHint}
      >
        <div className="min-h-0">
          <button
            type="button"
            onClick={() => handleCycleChange('yearly')}
            tabIndex={showHint ? 0 : -1}
            className="text-mono-sm mt-12 inline-flex items-center gap-8 text-brand transition-opacity duration-(--duration-fast) ease-(--ease-power3-out) hover:opacity-80"
          >
            <SavingsIcon />
            {t('pricing.cycle.savingsHint', { percent: savingsPercent })}
          </button>
        </div>
      </div>
    </div>
  );
}
