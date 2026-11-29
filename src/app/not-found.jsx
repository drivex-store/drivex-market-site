'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import AnimatedText from '@/components/animations/AnimatedText'; // NOTE: module id: 218091
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import { AnnnimateLogo } from '@/shared/brand/AnnnimateLogo'; // NOTE: module id: 843028
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836
// UNRESOLVED: The CTA's original component name and implementation are in an omitted module.
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { useBreakpoint } from '@/hooks/useBreakpoint'; // NOTE: module id: 400701

// Variable Mapping: f -> ParticleDigit?, e -> isLargeScreen, n -> pageRef, h -> headingRef, p -> playBodyTextRef, m -> actionRef

// UNRESOLVED: The particle component is in an omitted chunk. Module 236235 loads 2g1exj1t73eie.js, 307mldmv4sxnt.js, and 02l9t8xqchgps.js.
const ParticleDigit = dynamic(
  () => import('@/components/animations/Module_893736'), // NOTE: module id: 893736 (loader module id: 236235)
  { ssr: false },
);

// NOTE: module id: 567028
export default function NotFound() {
  const isLargeScreen = useBreakpoint('lg');
  const pageRef = useRef(null);
  const headingRef = useRef(null);
  const playBodyTextRef = useRef(null);
  const actionRef = useRef(null);

  useGSAP(() => {
    const revealContent = (withDelay) => {
      headingRef.current?.reveal?.();
      gsap.delayedCall(0.15 * !!withDelay, () => playBodyTextRef.current?.());

      if (actionRef.current) {
        gsap.fromTo(
          actionRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', delay: 0.5 * !!withDelay },
        );
      }
    };
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const revealDelay = gsap.delayedCall(0.4, () => revealContent(true));
      return () => revealDelay.kill();
    });
    motion.add('(prefers-reduced-motion: reduce)', () => revealContent(false));

    return () => motion.revert();
  }, { scope: pageRef });

  return (
    <main
      ref={pageRef}
      data-theme="dark"
      className="not-found relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-24 text-foreground"
    >
      <TransitionLink
        href="/"
        aria-label="Annnimate home"
        className="absolute left-24 top-24 lg:left-32 lg:top-32"
      >
        <AnnnimateLogo height={20} className="text-foreground" />
      </TransitionLink>

      <div aria-hidden="true" className="flex w-full items-center justify-center">
        {isLargeScreen ? (
          <ParticleDigit
            className="aspect-[16/10] w-full max-w-[1020px]"
            color="#fafafa"
            digit="404"
            count={40000}
            pointSize={0.22}
            waveSpeed={0.6}
            interactive
            cameraZ={3.2}
          />
        ) : (
          <span className="text-h1 font-medium leading-none">404</span>
        )}
      </div>

      <div className="mt-24 flex flex-col items-center text-center lg:mt-32">
        <AnimatedHeading
          ref={headingRef}
          as="h1"
          sizeClass="text-h2"
          className="font-medium"
          trigger="manual"
        >
          This page came apart.
        </AnimatedHeading>

        <AnimatedText
          tag="p"
          className="text-body-lg mt-12 max-w-[44ch] text-foreground-muted lg:mt-16"
          type="lines"
          mask="lines"
          duration={0.6}
          stagger={0.03}
          ease="power2.out"
          animationProps={{ yPercent: 100 }}
          triggerMode="manual"
          onReady={(play) => {
            playBodyTextRef.current = play;
          }}
        >
          The link is gone, but the rest of Annnimate is one click away.
        </AnimatedText>

        <div ref={actionRef} className="mt-24 lg:mt-32">
          <Button href="/" theme="brand" size="sm">
            BACK TO ANNNIMATE
          </Button>
        </div>
      </div>

      <nav className="sr-only" aria-label="Where to look next">
        <h2>404. Page not found.</h2>
        <p>The page you requested does not exist. These indexes cover everything on Annnimate:</p>
        <ul>
          <li>
            <TransitionLink href="/animations">Component library</TransitionLink>
          </li>
          <li>
            <TransitionLink href="/docs">Documentation</TransitionLink>
          </li>
          <li>
            <TransitionLink href="/developers">Developer and agent resources</TransitionLink>
          </li>
          <li>
            <a href="/sitemap.xml">Sitemap</a>
          </li>
          <li>
            <a href="/llms.txt">Link index for agents (llms.txt)</a>
          </li>
          <li>
            <a href="/agents.md">Agent guide (agents.md)</a>
          </li>
          <li>
            <a href="/openapi.json">OpenAPI specification</a>
          </li>
        </ul>
      </nav>
    </main>
  );
}
