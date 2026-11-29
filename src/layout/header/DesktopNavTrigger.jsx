'use client';

// Variable Mapping: e -> item, r -> href, i -> badge, n -> active, s -> expanded, l -> setRef, a -> onMouseEnter, f -> onClick, p -> handleClick
import Link from 'next/link'; // UNRESOLVED: Module 522016 may be a project Link wrapper.
import { NAV_SURFACE } from '@/components/navigations/NavLink'; // NOTE: module id: 520237
import { SlideButtonLabel } from '@/components/ui/SlideButtonLabel'; // NOTE: module id: 991642
import { useLinkClick } from '@/hooks/useLinkClick'; // NOTE: module id: 995289
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

// NOTE: module id: 76624
export function DesktopNavTrigger({ item, href, badge, active, expanded, setRef, onMouseEnter, onClick }) {
  const handleClick = useLinkClick(href || '', { onClick });

  return (
    <Link
      href={href || '#'}
      ref={setRef}
      aria-expanded={expanded || false}
      aria-haspopup="true"
      onMouseEnter={onMouseEnter}
      onClick={handleClick}
      data-active={expanded ? 'true' : undefined}
      className={cn(
        'group text-mono relative flex h-full cursor-pointer items-center justify-center text-center',
        'transition-[transform,color] duration-(--duration-quick) ease-(--ease-back-out)',
        'hover:scale-[0.95] data-[active=true]:scale-[0.95]',
        active || expanded ? 'text-foreground' : 'text-foreground-muted hover:text-foreground',
      )}
    >
      <span className={NAV_SURFACE}>
        <SlideButtonLabel>{item.label}</SlideButtonLabel>
        {badge ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-6 left-[calc(100%-12px)] -translate-y-full text-accent-2xs text-brand whitespace-nowrap"
          >
            {badge}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
