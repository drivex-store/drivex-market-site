'use client';

// Variable Mapping: i -> ASPECT_RATIO, o -> AUTO_SPEEDS, s -> SCROLL_FACTORS, c -> containerRef, u -> columnRefs, d -> columns

import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { getOptimizedImageUrl } from '@/lib/imageUrl'; // NOTE: module id: 632021

const ASPECT_RATIO = 1280 / 804;
const AUTO_SPEEDS = [25, 18, 26, 14, 30, 20, 24, 16, 28, 22, 17];
const SCROLL_FACTORS = [
  0.18, 0.12, 0.22, 0.08, 0.3, 0.16, 0.26, 0.1, 0.2, 0.14, 0.24,
];

// NOTE: module id: 774554
export function MarqueeColumns({ images = [] }) {
  const containerRef = useRef(null);
  const columnRefs = useRef([]);

  const columns = useMemo(() => {
    if (!images.length) {
      return [];
    }

    const repeatCount = Math.max(
      3,
      Math.ceil(2 + 2000 / (6 * (260 / ASPECT_RATIO + 16))),
    );

    return Array.from({ length: 11 }, (_, colIndex) => {
      const baseSet = Array.from(
        { length: 6 },
        (_, itemIndex) => images[(itemIndex + colIndex * 3) % images.length],
      );

      return {
        set: baseSet.length,
        tiles: Array.from({ length: repeatCount }, () => baseSet).flat(),
      };
    });
  }, [images]);

  useGSAP(
    () => {
      const container = containerRef.current;
      const columnElements = columnRefs.current.filter(Boolean);

      if (!container || !columnElements.length) {
        return;
      }

      const loopHeight = columns[0].set * (260 / ASPECT_RATIO + 16);
      const isReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      let elapsed = 0;
      let isVisible = false;

      const updateTransforms = () => {
        const scrollY = window.scrollY;

        columnElements.forEach((el, index) => {
          const offset =
            elapsed * AUTO_SPEEDS[index] + scrollY * SCROLL_FACTORS[index];
          el.style.transform = `translateY(${-(((offset % loopHeight) + loopHeight) % loopHeight)}px)`;
        });
      };

      const onTick = (_, deltaMs) => {
        if (isVisible) {
          if (!isReducedMotion) {
            elapsed += deltaMs / 1000;
          }

          updateTransforms();
        }
      };

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { rootMargin: '200px 0px' },
      );

      observer.observe(container);
      updateTransforms();
      gsap.ticker.add(onTick);

      return () => {
        gsap.ticker.remove(onTick);
        observer.disconnect();
      };
    },
    { scope: containerRef, dependencies: [columns.length] },
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 flex [transform:translate(-50%,-50%)_rotate(-15deg)] gap-[16px]">
        {columns.map(({ tiles }, colIndex) => (
          <div
            key={colIndex}
            ref={(el) => {
              columnRefs.current[colIndex] = el;
            }}
            className="flex w-[260px] flex-col gap-[16px] will-change-transform"
          >
            {tiles.map((image, tileIndex) => (
              <div
                key={tileIndex}
                className="relative aspect-[1280/804] w-full overflow-hidden bg-surface"
              >
                <img
                  src={getOptimizedImageUrl(image, { width: 960 })}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="absolute inset-0 object-cover"
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
