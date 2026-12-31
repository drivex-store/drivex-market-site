'use client';

// Variable Mapping: g -> containerRef, v -> prevValueRef, x -> prevLengthRef, y -> hasAnimatedRef, w -> shouldAnimate, b -> setShouldAnimate, C -> pageEnterTriggeredRef, j -> currentValueRef, M -> timelineRef, E -> digits

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { usePageEnterAnimation } from '@/hooks/usePageEnterAnimation'; // NOTE: module id: 488463

gsap.registerPlugin(useGSAP, ScrollTrigger);

// NOTE: module id: 162387
export function RollerNumber({
  value,
  className = '',
  suffix = '',
  minDigits = 2,
  triggerMode = 'immediate',
  delay = 0,
  duration = 2,
  valueChangeDuration = 1.5,
  ease = 'expo.inOut',
  onReady,
}) {
  const containerRef = useRef(null);
  const prevValueRef = useRef(0);
  const prevLengthRef = useRef(0);
  const hasAnimatedRef = useRef(false);
  const [shouldAnimate, setShouldAnimate] = useState(
    triggerMode === 'immediate',
  );
  const pageEnterTriggeredRef = useRef(false);
  const currentValueRef = useRef(value);
  const timelineRef = useRef(null);

  useEffect(() => {
    currentValueRef.current = value;
  }, [value]);

  const digits = useMemo(() => {
    const result = Math.round(value).toString().split('').map(Number);

    while (result.length < minDigits) {
      result.unshift(0);
    }

    return result;
  }, [value, minDigits]);

  useMemo(() => {
    const result = Math.round(prevValueRef.current)
      .toString()
      .split('')
      .map(Number);

    while (result.length < digits.length) {
      result.unshift(0);
    }

    return result;
  }, [digits.length]);

  usePageEnterAnimation(
    () => {
      const currentValue = currentValueRef.current;

      pageEnterTriggeredRef.current = true;

      if (currentValue > 0) {
        requestAnimationFrame(() => {
          setShouldAnimate(true);
        });
      }
    },
    [],
    'RollerNumber',
    triggerMode === 'pageEnter',
  );

  useEffect(() => {
    if (
      triggerMode === 'pageEnter' &&
      pageEnterTriggeredRef.current &&
      value > 0 &&
      !shouldAnimate
    ) {
      setShouldAnimate(true);
    }
  }, [value, triggerMode, shouldAnimate]);

  useGSAP(
    () => {
      if (triggerMode === 'scroll' && containerRef.current) {
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: 'top bottom',
          once: true,
          onEnter: () => {
            setShouldAnimate(true);
          },
        });
      }
    },
    { scope: containerRef, dependencies: [triggerMode] },
  );

  useEffect(() => {
    if (triggerMode === 'manual' && onReady) {
      onReady(() => setShouldAnimate(true));
    }
  }, [triggerMode, onReady]);

  useGSAP(
    () => {
      if (!shouldAnimate) {
        return;
      }

      const rollers = containerRef.current?.querySelectorAll('[data-roller]');

      if (!rollers || rollers.length === 0) {
        return;
      }

      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }

      const isInitialPositive = prevValueRef.current === 0 && value > 0;

      if (!hasAnimatedRef.current && isInitialPositive) {
        hasAnimatedRef.current = true;
        prevLengthRef.current = digits.length;

        const timeline = gsap.timeline({
          onComplete: () => {
            prevLengthRef.current = digits.length;
            prevValueRef.current = value;
            timelineRef.current = null;
          },
        });

        timelineRef.current = timeline;

        rollers.forEach((roller, index) => {
          const digit = digits[index];
          const inner = roller.querySelector('.roller-inner');

          if (inner) {
            gsap.set(inner, { y: '-10em' });
            timeline.to(
              inner,
              {
                y: `${-20 - digit}em`,
                duration,
                delay,
                ease,
              },
              (digits.length - 1 - index) * 0.08,
            );
          }
        });
      } else if (hasAnimatedRef.current && prevValueRef.current !== value) {
        prevValueRef.current = value;
        prevLengthRef.current = digits.length;

        rollers.forEach((roller, index) => {
          const digit = digits[index];
          const inner = roller.querySelector('.roller-inner');

          if (inner) {
            gsap.to(inner, {
              y: `${-20 - digit}em`,
              duration: valueChangeDuration,
              ease,
              overwrite: 'auto',
              delay: (digits.length - 1 - index) * 0.05,
            });
          }
        });
      }
    },
    { scope: containerRef, dependencies: [value, digits.length, shouldAnimate] },
  );

  return (
    <span
      ref={containerRef}
      className={`flex justify-start items-start overflow-hidden leading-none ${className}`}
      style={{ height: '0.9em' }}
    >
      {digits.map((digit, index) => (
        <span
          key={`${index}-${digits.length}`}
          data-roller
          className="flex flex-col justify-start items-center overflow-hidden relative"
          style={{ width: '1ch' }}
        >
          <span className="roller-inner flex flex-col will-change-transform">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <span
                key={`a-${num}`}
                className="flex justify-center items-center leading-none"
                style={{ height: '1em', fontVariantNumeric: 'tabular-nums' }}
              >
                {num}
              </span>
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <span
                key={`b-${num}`}
                className="flex justify-center items-center leading-none"
                style={{ height: '1em', fontVariantNumeric: 'tabular-nums' }}
              >
                {num}
              </span>
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <span
                key={`c-${num}`}
                className="flex justify-center items-center leading-none"
                style={{ height: '1em', fontVariantNumeric: 'tabular-nums' }}
              >
                {num}
              </span>
            ))}
          </span>
        </span>
      ))}
      {suffix && (
        <span className="flex items-center ml-[0.1em]">
          <span
            className="flex justify-center items-center leading-none"
            style={{ height: '1em', fontVariantNumeric: 'tabular-nums' }}
          >
            {suffix}
          </span>
        </span>
      )}
    </span>
  );
}
