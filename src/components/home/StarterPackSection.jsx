'use client';

// Variable Mapping: o -> StarterPackBanner, u -> INNER_CUBES, d -> boxSpec, f -> StarterPackIllustration

import { useRef } from 'react';
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import SplitReveal from '@/components/SplitReveal'; // NOTE: module id: 218091
import StarterPackForm from '@/components/StarterPackForm'; // NOTE: module id: 42242
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682
import { MarqueeColumns } from '@/components/animations/MarqueeColumns'; // NOTE: module id: 774554
import {
  EASE_ANNNIMATE_IN_OUT,
  IsometricScene,
  useIsometricTimeline,
} from '@/components/animations/Isometricscene'; // NOTE: module id: 576720

function StarterPackBanner({
  source = 'homepage',
  idPrefix = 'homepage',
  theme = 'light',
  illustration = null,
  alignToForm = false,
  background = null,
  panel = false,
  body = null,
  after = null,
}) {
  return (
    <section
      data-theme={theme}
      className="relative overflow-hidden bg-background text-foreground"
    >
      {background}
      <div className="v2-container relative py-96 lg:py-160">
        <div
          className={`mx-auto flex flex-col items-center gap-16 text-center ${
            panel
              ? 'max-w-[calc(36rem+112px)] border border-foreground/15 bg-background px-24 py-40 lg:px-56 lg:py-56'
              : alignToForm
                ? 'max-w-[36rem]'
                : 'max-w-[640px]'
          }`}
        >
          {illustration ? (
            <div className="mb-16 w-full">{illustration}</div>
          ) : null}
          <AnimatedHeading
            as="h2"
            sizeClass="text-h2"
            trigger="scroll"
            className="font-medium"
          >
            {t('common.starterPack.headline')}
          </AnimatedHeading>
          <SplitReveal
            triggerMode="scroll"
            className={`text-body leading-relaxed text-foreground-muted ${alignToForm ? 'w-full' : 'max-w-[44ch]'}`}
          >
            {body ?? t('common.starterPack.body')}
          </SplitReveal>
          <div className="mt-16 w-full max-w-[36rem] text-left">
            <StarterPackForm
              source={source}
              idPrefix={idPrefix}
              buttonLabel={t('common.starterPack.buttonLabel')}
              inputSize="lg"
            />
          </div>
          {after}
        </div>
      </div>
    </section>
  );
}

const INNER_CUBES = [
  { x: -34, y: -14 },
  { x: -6, y: -34 },
  { x: 8, y: 2 },
];

const boxSpec = {
  model: () => [
    { x: -50, y: -50, z: 0, w: 100, d: 100, h: 40 },
    ...INNER_CUBES.map((pos) => ({
      ...pos,
      z: 30,
      w: 26,
      d: 26,
      h: 26,
      o: 0,
    })),
    { x: -50, y: -50, z: 40, w: 100, d: 100, h: 6, accent: true },
  ],
  cycle: (timeline, model, elements) => {
    const lidIndex = model.length - 1;

    timeline.to(
      model[lidIndex],
      { z: 120, duration: 0.7, ease: EASE_ANNNIMATE_IN_OUT },
      0,
    );
    INNER_CUBES.forEach((_, index) => {
      const boxIndex = index + 1;

      timeline
        .to(
          elements[boxIndex],
          { opacity: 1, duration: 0.2, ease: 'none' },
          0.3 + index * 0.08,
        )
        .to(
          model[boxIndex],
          {
            z: 60 + index * 10,
            duration: 0.7,
            ease: EASE_ANNNIMATE_IN_OUT,
          },
          0.3 + index * 0.08,
        );
    });
    timeline
      .to(
        model.slice(1, lidIndex),
        {
          z: 30,
          duration: 0.6,
          ease: EASE_ANNNIMATE_IN_OUT,
          stagger: { each: 0.06, from: 'end' },
        },
        1.6,
      )
      .to(
        elements.slice(1, lidIndex),
        { opacity: 0, duration: 0.2, ease: 'none' },
        2.05,
      )
      .to(
        model[lidIndex],
        { z: 40, duration: 0.6, ease: EASE_ANNNIMATE_IN_OUT },
        1.9,
      )
      .to({}, { duration: 0.4 });
  },
};

function StarterPackIllustration() {
  const scopeRef = useRef(null);
  const { rest, onEnter, onLeave } = useIsometricTimeline(scopeRef, boxSpec);

  return (
    <div
      ref={scopeRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      aria-hidden="true"
      className="mx-auto flex h-[140px] max-w-[280px] items-center justify-center lg:h-[220px]"
    >
      <IsometricScene boxes={rest} />
    </div>
  );
}

// NOTE: module id: 482766
export default function StarterPackSection({
  images = [],
  count = 0,
  theme = 'dark',
  source = 'homepage',
  idPrefix = 'homepage-v3',
}) {
  return (
    <StarterPackBanner
      theme={theme}
      source={source}
      idPrefix={idPrefix}
      alignToForm
      panel
      body={t('home-v3.starterPack.body', { count })}
      illustration={<StarterPackIllustration />}
      background={
        <>
          <MarqueeColumns images={images} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-background/80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,var(--background)_0%,transparent_35%,transparent_65%,var(--background)_100%)]"
          />
        </>
      }
    />
  );
}
