'use client';

// Variable Mapping: e -> className, c -> handleClick, u -> artworkRef
import { useRef } from 'react';
import Link from 'next/link'; // UNRESOLVED: Module 522016 may have wrapped Next Link.
import { useLinkClick } from '@/hooks/useLinkClick'; // NOTE: module id: 995289
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746
import { translate } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { AnnnimateWordmark } from '@/shared/brand/AnnnimateWordmark'; // NOTE: module id: 867584
import { FooterArtwork } from '@/shared/brand/FooterArtwork'; // NOTE: module id: 503433

// NOTE: module id: 635566
export function LogoLink({ className }) {
  const handleClick = useLinkClick('/');
  const artworkRef = useRef(null);
  return (
    <Link
      href="/"
      onClick={handleClick}
      onMouseEnter={() => artworkRef.current?.play()}
      aria-label="Annnimate - Home"
      className={cn('relative flex shrink-0 items-end justify-start gap-8 after:absolute after:-inset-y-16 after:inset-x-0', className)}
    >
      <span className="flex items-end gap-6">
        <FooterArtwork ref={artworkRef} className="h-[15px] lg:h-[18px]" />
        <AnnnimateWordmark className="h-[15px] w-auto text-foreground lg:h-[18px]" />
      </span>
      <span className="-mb-2 mt-auto text-[9px] text-foreground-muted lg:text-[10px]">
        {translate('common.header.logoByline')}
      </span>
    </Link>
  );
}
