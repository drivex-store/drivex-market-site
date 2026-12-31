'use client';

// Variable Mapping: l -> ASPECT_RATIO, i -> computeMetrics, c -> containerRef, u -> cardRefs, d -> ringItems

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import TransitionLink from '@/components/navigations/TransitionLink'; // NOTE: module id: 101836

const ASPECT_RATIO = 1280 / 804;

function computeMetrics(width, height) {
  const cardWidth = Math.max(140, Math.min(0.24 * width, 0.6 * height * ASPECT_RATIO));

  return {
    w: cardWidth,
    h: cardWidth / ASPECT_RATIO,
    r: 1.9 * cardWidth,
    p: 2.6 * cardWidth,
  };
}

// NOTE: module id: 260518
export default function CarouselFallback({
  items = [],
  autoplay = true,
  speed = 0.22,
  className = '',
}) {
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const ringItems = [];

  while (items.length && ringItems.length < 12) {
    ringItems.push(...items);
  }

  useEffect(() => {
    const container = containerRef.current;
    const cards = cardRefs.current.filter(Boolean);

    if (!container || cards.length === 0) {
      return;
    }

    const isReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    let metrics = computeMetrics(container.offsetWidth, container.offsetHeight);
    let stepAngle = (metrics.w + 20) / metrics.r;
    let offset = 0;
    let velocity = 0;
    let isDragging = false;
    let didDrag = false;
    let lastX = 0;
    let lastTime = 0;
    let isVisible = true;

    const updateLayout = () => {
      metrics = computeMetrics(container.offsetWidth, container.offsetHeight);
      stepAngle = (metrics.w + 20) / metrics.r;
      container.style.setProperty('--cs-w', `${metrics.w}px`);
      container.style.setProperty('--cs-h', `${metrics.h}px`);
      container.style.perspective = `${metrics.p}px`;
    };

    updateLayout();

    const renderCards = () => {
      const totalSpan = stepAngle * cards.length;

      cards.forEach((card, index) => {
        const wrapped = gsap.utils.wrap(
          -totalSpan / 2,
          totalSpan / 2,
          index * stepAngle + offset,
        );
        const angleDeg = (wrapped * 180) / Math.PI;
        const absAngle = Math.abs(angleDeg);
        const opacity = absAngle > 78 ? 0 : absAngle > 66 ? (78 - absAngle) / 12 : 1;

        card.style.transform = `translate(-50%, -50%) translateZ(${metrics.r}px) rotateY(${-angleDeg}deg) translateZ(${-metrics.r}px)`;
        card.style.opacity = opacity;
        card.style.visibility = opacity === 0 ? 'hidden' : 'visible';

        const video = card.querySelector('video');

        if (video) {
          const shouldPlay = isVisible && opacity > 0 && !isReducedMotion;

          if (shouldPlay && video.paused) {
            video.play().catch(() => {});
          } else if (!shouldPlay && !video.paused) {
            video.pause();
          }
        }
      });
    };

    const onTick = (_, deltaMs) => {
      const dt = deltaMs / (1000 / 60);

      if (!isDragging) {
        if (Math.abs(velocity) > 2e-5) {
          offset += velocity * dt;
          velocity *= Math.pow(0.94, dt);
        } else if (autoplay && !isReducedMotion) {
          offset += ((speed * stepAngle) / 60) * dt;
        }
      }

      renderCards();
    };

    const onPointerDown = (event) => {
      isDragging = true;
      didDrag = false;
      velocity = 0;
      lastX = event.clientX;
      lastTime = performance.now();
      container.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (!isDragging) {
        return;
      }

      const dx = event.clientX - lastX;

      if (Math.abs(dx) > 2) {
        didDrag = true;
      }

      const now = performance.now();
      const dAngle = dx / metrics.r;

      offset += dAngle;
      velocity = (dAngle / Math.max(1, now - lastTime)) * (1000 / 60);
      lastX = event.clientX;
      lastTime = now;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onClick = (event) => {
      if (didDrag) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('click', onClick, true);

    const resizeObserver = new ResizeObserver(updateLayout);

    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;

      if (isVisible) {
        gsap.ticker.add(onTick);
      } else {
        gsap.ticker.remove(onTick);
        cards.forEach((card) => card.querySelector('video')?.pause());
      }
    });

    intersectionObserver.observe(container);
    renderCards();

    return () => {
      gsap.ticker.remove(onTick);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('click', onClick, true);
    };
  }, [ringItems.length, autoplay, speed]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full min-h-[320px] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {ringItems.map((item, index) => (
        <TransitionLink
          key={`${item.slug}-${index}`}
          ref={(el) => {
            cardRefs.current[index] = el;
          }}
          href={`/animations/${item.slug}`}
          draggable={false}
          aria-label={item.title}
          className="absolute top-1/2 left-1/2 block h-(--cs-h) w-(--cs-w) overflow-hidden bg-surface text-left will-change-transform"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {item.video ? (
            <video
              src={item.video}
              poster={item.image}
              muted
              loop
              playsInline
              preload="none"
              className="absolute inset-0 block object-cover"
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <img
              src={item.image}
              alt=""
              draggable={false}
              className="absolute inset-0 block object-cover"
              style={{ width: '100%', height: '100%' }}
            />
          )}
          <span
            className="pointer-events-none absolute inset-x-0 bottom-0 px-10 pt-24 pb-8 lg:px-12 lg:pb-10"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.55), transparent)',
            }}
          >
            <span className="block text-[11px] font-medium leading-tight text-white lg:text-[12px]">
              {item.title}
            </span>
          </span>
        </TransitionLink>
      ))}
    </div>
  );
}
