'use client';

// Variable Mapping: e -> children, r -> animationCount, i -> latestAnimation
import { Suspense } from 'react';
import MarketingHeader from '@/layout/marketing/MarketingHeader'; // NOTE: module id: 76624
import MarketingFooter from '@/layout/marketing/MarketingFooter'; // NOTE: module id: 297428
import { MarketingBanner } from '@/layout/marketing/MarketingBanner'; // NOTE: module id: 245647
import LenisProvider from '@/providers/LenisProvider'; // NOTE: module id: 776017
import { BlackFridayStrip } from '@/layout/marketing/BlackFridayStrip'; // NOTE: module id: 724083

// NOTE: module id: 724083
export default function MarketingLayout({ children, animationCount, latestAnimation }) {
  return (
    <LenisProvider lerp={0.2}>
      <div className="v2-marketing flex flex-col min-h-screen">
        <MarketingBanner />
        <BlackFridayStrip />
        <Suspense fallback={null}>
          <MarketingHeader latestAnimation={latestAnimation} />
        </Suspense>
        <main className="flex-1 relative z-[2] bg-background" data-transition-content={true}>
          {children}
        </main>
        <MarketingFooter animationCount={animationCount} latestAnimation={latestAnimation} />
      </div>
    </LenisProvider>
  );
}
