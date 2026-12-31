'use client';

// Variable Mapping: d -> EASE_NAME, f -> getSiteOrder, l -> filteredSites, m -> ringItems, h -> sectionRef, p -> stageRef, g -> cardRefs, v -> overlayRefs, x -> layoutRef, y -> stateRef, w -> router, b -> animateTo, C -> dragRef, j -> getDragScale, M -> handlePointerUp

import { useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';
import AnimatedHeading from '@/components/animations/AnimatedHeading'; // NOTE: module id: 963160
import Button from '@/components/ui/Button'; // NOTE: module id: 687989
import { useRouter } from '@/hooks/useNavigation'; // NOTE: module id: 676040
import { t } from '@/lib/i18n/translate'; // NOTE: module id: 398682

gsap.registerPlugin(CustomEase);
CustomEase.create('annnimateInOut', 'M0,0 C0.7,0 0.16,1 1,1');

const EASE_NAME = 'annnimateInOut';

const getSiteOrder = (name = '') =>
  /powerade/i.test(name)
    ? -1
    : /pash/i.test(name)
      ? 1
      : 2 * !!/forge/i.test(name);

// NOTE: module id: 995115
export default function ShowcaseStack({ sites = [] }) {
  const filteredSites = useMemo(
    () =>
      sites
        .filter((site) => site.image)
        .sort((a, b) => getSiteOrder(a.name) - getSiteOrder(b.name)),
    [sites],
  );

  const ringItems = useMemo(() => {
    const items = [];

    while (filteredSites.length && items.length < 8) {
      items.push(...filteredSites);
    }

    return items;
  }, [filteredSites]);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const overlayRefs = useRef([]);
  const layoutRef = useRef(() => {});
  const stateRef = useRef({
    offset: 0,
    h: 400,
    target: 0,
    visible: false,
    holdUntil: 0,
  });
  const router = useRouter();

  useGSAP(
    () => {
      const state = stateRef.current;
      const count = ringItems.length;
      const stackOffset = (distance) =>
        ((0.14 * (1 - Math.pow(0.7, distance))) / (1 - 0.7)) * state.h;

      const updateSize = () => {
        const containerWidth = stageRef.current.clientWidth;
        const cardWidth =
          containerWidth < 640
            ? containerWidth - 32
            : Math.max(300, Math.min(containerWidth * 0.6, 920));

        state.h = cardWidth / 1.6;
        sectionRef.current.style.setProperty('--ss-w', `${cardWidth}px`);
        sectionRef.current.style.setProperty('--ss-h', `${state.h}px`);
      };

      const renderStack = () => {
        cardRefs.current.forEach((card, index) => {
          if (!card) {
            return;
          }

          const rel = gsap.utils.wrap(-count / 2, count / 2, index - state.offset);
          const absRel = Math.abs(rel);
          const scale = Math.pow(0.88, absRel);
          const translateY =
            rel > 0
              ? -state.h / 2 - stackOffset(absRel) + (scale * state.h) / 2
              : state.h / 2 + stackOffset(absRel) - (scale * state.h) / 2;

          card.style.transform = `translate(-50%, -50%) translateY(${absRel < 1e-4 ? 0 : translateY}px) scale(${scale})`;
          card.style.zIndex = String(100 - Math.round(absRel * 10));
          card.style.visibility = absRel > 3.5 ? 'hidden' : 'visible';

          const isInert = absRel >= 0.5;

          if (card.inert !== isInert) {
            card.inert = isInert;
          }

          const overlay = overlayRefs.current[index];

          if (overlay) {
            overlay.style.opacity = Math.min(
              1,
              absRel < 1 ? 0.3 * absRel : 0.2 + 0.1 * absRel,
            );
          }
        });
      };

      layoutRef.current = renderStack;
      updateSize();
      renderStack();

      const observer = new ResizeObserver(() => {
        updateSize();
        renderStack();
      });

      observer.observe(stageRef.current);

      return () => observer.disconnect();
    },
    { scope: sectionRef, dependencies: [ringItems.length] },
  );

  const animateTo = (target, duration = 0.9, ease = EASE_NAME) => {
    const state = stateRef.current;

    state.target = target;
    gsap.to(state, {
      offset: target,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : duration,
      ease,
      overwrite: true,
      onUpdate: layoutRef.current,
    });
  };

  useEffect(() => {
    const section = sectionRef.current;

    if (
      !section ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const state = stateRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
    });

    observer.observe(section);

    const intervalId = setInterval(() => {
      if (
        state.visible &&
        !dragRef.current.on &&
        performance.now() >= state.holdUntil
      ) {
        animateTo(Math.round(state.target) + 1);
      }
    }, 2600);

    return () => {
      observer.disconnect();
      clearInterval(intervalId);
    };
  }, []);

  const dragRef = useRef({
    on: false,
    moved: false,
    y: 0,
    start: 0,
    v: 0,
    lastY: 0,
    lastT: 0,
  });

  const getDragScale = () => 1 / (0.45 * stateRef.current.h);

  const handlePointerUp = () => {
    const drag = dragRef.current;

    if (!drag.on) {
      return;
    }

    drag.on = false;
    stateRef.current.holdUntil = performance.now() + 2600;

    if (!drag.moved) {
      return;
    }

    const velocity = performance.now() - drag.lastT < 80 ? drag.v : 0;
    const snapped = Math.round(stateRef.current.offset + 300 * velocity);

    animateTo(
      snapped,
      gsap.utils.clamp(
        0.5,
        1.2,
        0.45 + 0.2 * Math.abs(snapped - stateRef.current.offset),
      ),
      'expo.out',
    );
  };

  if (!filteredSites.length) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      data-theme="light"
      className="overflow-hidden bg-background py-64 text-foreground lg:py-160"
    >
      <div className="mx-auto flex w-(--ss-w) max-w-[calc(100%_-_32px)] flex-wrap items-end justify-between gap-24">
        <AnimatedHeading
          as="h2"
          sizeClass="text-h2"
          className="max-w-[16ch] font-medium text-balance"
          trigger="scroll"
        >
          {t('home-v3.showcase.headline')}
        </AnimatedHeading>
        <Button href="/showcase" theme="brand">
          {t('home-v3.showcase.link')}
        </Button>
      </div>
      <div
        ref={stageRef}
        onPointerDown={(event) => {
          if (
            event.pointerType === 'touch' &&
            !window.matchMedia('(min-width: 1024px)').matches
          ) {
            dragRef.current.moved = false;
            return;
          }

          const now = performance.now();

          dragRef.current = {
            on: true,
            moved: false,
            y: event.clientY,
            start: stateRef.current.offset,
            v: 0,
            lastY: event.clientY,
            lastT: now,
          };
          gsap.killTweensOf(stateRef.current);
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;

          if (!drag.on) {
            return;
          }

          if (Math.abs(event.clientY - drag.y) > 4) {
            drag.moved = true;
          }

          stateRef.current.offset =
            drag.start + (event.clientY - drag.y) * getDragScale();

          const now = performance.now();
          const instVelocity =
            ((event.clientY - drag.lastY) * getDragScale()) /
            Math.max(1, now - drag.lastT);

          drag.v = 0.6 * drag.v + 0.4 * instVelocity;
          drag.lastY = event.clientY;
          drag.lastT = now;
          layoutRef.current();
        }}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative mt-64 h-[calc(var(--ss-h)*1.7)] w-full cursor-grab select-none [touch-action:pan-y] lg:[touch-action:pan-x] active:cursor-grabbing"
      >
        {ringItems.map((site, index) => (
          <button
            key={`${site.slug}-${index}`}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            type="button"
            aria-label={site.name}
            onClick={() => {
              if (dragRef.current.moved) {
                return;
              }

              const state = stateRef.current;

              if (
                Math.abs(
                  gsap.utils.wrap(
                    -ringItems.length / 2,
                    ringItems.length / 2,
                    index - state.offset,
                  ),
                ) < 0.5 &&
                router
              ) {
                router.push(`/showcase/${ringItems[index].slug}`);
              }
            }}
            className="absolute top-1/2 left-1/2 block h-(--ss-h) w-(--ss-w) overflow-hidden bg-surface will-change-transform"
          >
            <Image
              src={site.image}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, min(60vw, 920px)"
              draggable={false}
              className="object-cover object-top"
            />
            <span
              ref={(el) => {
                overlayRefs.current[index] = el;
              }}
              className="pointer-events-none absolute inset-0 bg-black opacity-0"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
