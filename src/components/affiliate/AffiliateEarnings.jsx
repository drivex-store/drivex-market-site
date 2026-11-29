'use client';

/*
 * Variable Mapping: e -> className, n -> reveal, i -> chartRef,
 * s -> totalRef, c -> timelineRef, d -> play, e (build) -> select,
 * a -> counter, t -> timeline
 */
import { useRef } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
// UNRESOLVED: The reveal hook's name and source path are inferred from usage.
import { useRevealTimeline } from '@/hooks/useRevealTimeline'; // NOTE: module id: 228414
import {
  commissionExamples,
  firstYearCommission,
  maxMonthlyCommission,
  monthlyEarnings,
} from '@/lib/config/affiliateEarnings.config'; // NOTE: module id: 664466
import { formatEuro } from '@/lib/utils/formatEuro'; // NOTE: module id: 664466

// NOTE: module id: 664466
export function AffiliateEarnings({ className = '', reveal = null }) {
  const chartRef = useRef(null);
  const totalRef = useRef(null);
  const timelineRef = useRef(null);
  const { play } = useRevealTimeline(chartRef, {
    mode: reveal === 'hero' ? 'hero' : 'manual',
    build: () => {
      const select = gsap.utils.selector(chartRef.current);
      const counter = { v: 0 };
      const timeline = gsap.timeline({ paused: true })
        .fromTo(select('[data-bar]'), { scaleY: 0 }, {
          scaleY: 1,
          duration: 0.5,
          ease: 'expo.out',
          stagger: 0.03,
        }, 0)
        .fromTo(counter, { v: 0 }, {
          v: firstYearCommission,
          duration: 0.9,
          ease: 'expo.out',
          onUpdate: () => {
            if (totalRef.current) {
              totalRef.current.textContent = formatEuro(Math.round(counter.v));
            }
          },
        }, 0)
        .fromTo(select('[data-row]'), { autoAlpha: 0, y: 8 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: 'expo.out',
          stagger: 0.08,
        }, 0.35);

      if (reveal !== 'hero') timeline.progress(1);
      timelineRef.current = timeline;
      return timeline;
    },
  });

  return (
    <div
      ref={chartRef}
      onPointerEnter={() => {
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          timelineRef.current?.isActive() || play();
        }
      }}
      aria-hidden="true"
      data-theme="dark"
      className={cn('w-full max-w-[360px] bg-background text-foreground', className)}
    >
      <div className="flex items-center justify-between border-b border-foreground/10 px-16 py-12">
        <span className="text-body-sm font-medium">Earnings</span>
        <span className="text-body-sm text-foreground-muted">
          {5}
          {' referrals a month'}
        </span>
      </div>
      <div className="px-16 pt-16">
        <p className="text-body-sm text-foreground-muted">Your first year</p>
        <p ref={totalRef} className="h3 font-medium tabular-nums">{formatEuro(firstYearCommission)}</p>
      </div>
      <div className="flex h-[88px] items-end gap-[3px] px-16 pt-16">
        {monthlyEarnings.map((month, index) => (
          <div key={index} data-bar={true} className="flex h-full flex-1 origin-bottom flex-col justify-end">
            {month.renewal ? (
              <div className="bg-brand" style={{ height: `${month.renewal / maxMonthlyCommission * 100}%` }} />
            ) : null}
            <div className="bg-foreground/25" style={{ height: `${month.fresh / maxMonthlyCommission * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-16 px-16 pt-8 pb-16">
        <span className="text-body-sm flex items-center gap-6 text-foreground-muted">
          <span className="size-8 bg-foreground/25" />
          {'New'}
        </span>
        <span className="text-body-sm flex items-center gap-6 text-foreground-muted">
          <span className="size-8 bg-brand" />
          {'Renewals'}
        </span>
      </div>
      <ul className="border-t border-foreground/10">
        {commissionExamples.map((example) => (
          <li
            key={example.label}
            data-row={true}
            className="text-body-sm flex items-center justify-between border-b border-foreground/10 px-16 py-10 last:border-b-0"
          >
            <span className="text-foreground-muted">{example.label}</span>
            <span className={example.renewal ? 'tabular-nums text-brand' : 'tabular-nums'}>
              {'+'}
              {formatEuro(example.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
