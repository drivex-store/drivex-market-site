'use client';

/*
 * Variable Mapping: e -> error, t -> reset, n -> pageRef, i -> headingRef,
 * o -> revealDescriptionRef, s -> actionsRef, e (animation) -> revealContent,
 * e (flag) -> withMotion, t (media) -> media, t (delay) -> revealDelay,
 * e (onReady) -> revealDescription
 */
import { useEffect, useRef } from 'react';
import Link from 'next/link'; // UNRESOLVED: a project Link wrapper may have been used.
import { useGSAP } from '@gsap/react'; // UNRESOLVED: the original import may have used a project wrapper.
import { Crisp } from 'crisp-sdk-web';
import { gsap } from 'gsap'; // UNRESOLVED: the original import may have used a project barrel.
import { appConfig } from '@/lib/config/app'; // NOTE: module id: 516799
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import AnimatedText from '@/components/animations/AnimatedText'; // NOTE: module id: 218091
import { AnnnimateLogo } from '@/shared/brand/AnnnimateLogo'; // NOTE: module id: 843028
import { SecondaryButton } from '@/components/ui/SecondaryButton'; // NOTE: module id: 511757

// NOTE: module id: 760542
export default function SegmentError({ error, reset }) {
  useEffect(() => {
    logger.error.exception(error, {
      source: 'segment-error',
      digest: error?.digest,
      url: window.location.href,
    });
  }, [error]);

  const pageRef = useRef(null);
  const headingRef = useRef(null);
  const revealDescriptionRef = useRef(null);
  const actionsRef = useRef(null);

  useGSAP(() => {
    const revealContent = (withMotion) => {
      headingRef.current?.reveal?.();
      gsap.delayedCall(0.15 * !!withMotion, () => revealDescriptionRef.current?.());

      if (actionsRef.current) {
        gsap.fromTo(
          actionsRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', delay: 0.5 * !!withMotion },
        );
      }
    };

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const revealDelay = gsap.delayedCall(0.2, () => revealContent(true));
      return () => revealDelay.kill();
    });
    media.add('(prefers-reduced-motion: reduce)', () => revealContent(false));

    return () => media.revert();
  }, { scope: pageRef });

  return (
    <main
      ref={pageRef}
      data-theme="dark"
      className="error-page relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-24 text-foreground"
    >
      <Link
        href="/"
        aria-label="Annnimate home"
        className="absolute left-24 top-24 lg:left-32 lg:top-32"
      >
        <AnnnimateLogo height={20} className="text-foreground" />
      </Link>
      <div className="flex w-full max-w-[640px] flex-col items-center text-center">
        <p className="text-accent-xs mb-32 flex items-center gap-10 text-foreground-muted lg:mb-40">
          <span aria-hidden="true" className="relative inline-flex size-8">
            <span className="absolute inset-0 animate-ping bg-brand opacity-60" />
            <span className="relative inline-block size-8 bg-brand" />
          </span>
          {'Runtime error'}
        </p>
        <AnimatedHeading
          ref={headingRef}
          as="h1"
          sizeClass="text-h2"
          className="font-medium"
          trigger="manual"
        >
          Something came apart.
        </AnimatedHeading>
        <AnimatedText
          tag="p"
          className="text-body-lg mt-16 max-w-[44ch] text-foreground-muted lg:mt-20"
          type="lines"
          mask="lines"
          duration={0.6}
          stagger={0.03}
          ease="power2.out"
          animationProps={{ yPercent: 100 }}
          triggerMode="manual"
          onReady={(revealDescription) => {
            revealDescriptionRef.current = revealDescription;
          }}
        >
          An unexpected error happened. Try refreshing the page, or reach out if it keeps happening.
        </AnimatedText>
        <div
          ref={actionsRef}
          className="mt-32 flex flex-wrap items-center justify-center gap-12 lg:mt-40"
        >
          <Button onClick={reset} theme="brand" size="sm">
            Try again
          </Button>
          <SecondaryButton
            onClick={() => {
              if (appConfig.crisp?.id) {
                Crisp.chat.show();
                Crisp.chat.open();
              } else if (appConfig.resend?.supportEmail) {
                window.open(
                  `mailto:${appConfig.resend.supportEmail}?subject=Error report for ${appConfig.appName}`,
                  '_blank',
                );
              }
            }}
            size="sm"
          >
            Contact support
          </SecondaryButton>
          <SecondaryButton href="/" size="sm">
            Back to home
          </SecondaryButton>
        </div>
        {null}
      </div>
      <span className="sr-only">Application error</span>
    </main>
  );
}
