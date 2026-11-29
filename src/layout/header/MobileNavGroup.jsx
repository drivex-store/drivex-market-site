'use client';

// Variable Mapping: e -> item, i -> expanded, s -> onToggle, l -> iconRef, a -> verticalStrokeRef, c -> firstRender, h -> labelRef, d -> scramble
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
// UNRESOLVED: The original scramble hook name and path are absent.
import { useScrambleText } from '@/hooks/useScrambleText'; // NOTE: module id: 254359
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

// NOTE: module id: 76624
export function MobileNavGroup({ item, expanded, onToggle }) {
  const iconRef = useRef(null);
  const verticalStrokeRef = useRef(null);
  const firstRender = useRef(true);
  const { ref: labelRef, scramble } = useScrambleText({
    duration: 0.5,
    firstColorClass: 'scramble-brand',
    secondColorClass: 'scramble-inherit',
  });

  useEffect(() => {
    gsap.to(iconRef.current, { rotation: expanded ? -180 : 0, duration: 0.6, ease: 'power3.inOut' });
    gsap.to(verticalStrokeRef.current, { opacity: +!expanded, duration: 0.35, ease: 'power3.inOut' });
    if (!firstRender.current && expanded) scramble();
    firstRender.current = false;
  }, [expanded, scramble]);

  return (
    <div className="border-b border-border-muted">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className={cn('text-h4 flex w-full items-center justify-between py-16 text-foreground transition-colors duration-200')}
      >
        <span ref={labelRef}>{item.label}</span>
        <svg ref={iconRef} className="size-14 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path ref={verticalStrokeRef} d="M8 1V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
          <path d="M1 8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
        </svg>
      </button>
      <div className="v2-mm-collapse" data-open={expanded} inert={!expanded}>
        <div>
          <div className="flex flex-col pb-16">
            {item.mega.columns.flatMap((column) => column.links.map((link) => (
              <TransitionLink
                key={link.label}
                href={link.href}
                className="text-body py-8 text-foreground-muted hover:text-foreground"
              >
                {link.label}
                {link.badge ? (
                  <span className="text-accent-2xs ml-8 inline-block bg-brand px-6 py-2 align-middle text-black">
                    {link.badge}
                  </span>
                ) : null}
              </TransitionLink>
            )))}
          </div>
        </div>
      </div>
    </div>
  );
}
