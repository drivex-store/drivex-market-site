/*
 * Variable Mapping: u -> duration, t -> speed, r -> chars, n -> firstColorClass,
 * l -> secondColorClass, i -> ref, a -> timelineRef, o -> originalText,
 * s -> playing, F -> clearStyles, c -> kill, C -> scramble
 */
import { useCallback, useEffect, useRef } from 'react';
import { scrambleCharacters } from '@/lib/config/scramble.config'; // NOTE: module id: 254359
import { gsap } from '@/lib/utils/scrambleText';

function randomizeText(text, chars) {
  let randomized = '';
  for (let index = 0; index < text.length; index++) {
    randomized += text[index] === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)];
  }
  return randomized;
}

// NOTE: module id: 254359
export function useScrambleText({
  duration = 0.5,
  speed = 1,
  chars = scrambleCharacters,
  firstColorClass = 'scramble-brand',
  secondColorClass = 'scramble-inherit',
} = {}) {
  const ref = useRef(null);
  const timelineRef = useRef(null);
  const originalText = useRef('');
  const playing = useRef(false);

  useEffect(() => {
    if (ref.current) originalText.current = ref.current.innerText ?? '';
  }, []);

  const clearStyles = useCallback(() => {
    const element = ref.current;
    if (element) gsap.set(element, { clearProps: 'width,height,display,overflow,whiteSpace' });
  }, []);

  const kill = useCallback(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    playing.current = false;
    clearStyles();
  }, [clearStyles]);

  const scramble = useCallback((value) => {
    const element = ref.current;
    if (!element || playing.current) return;

    const replacement = typeof value === 'string' ? value : null;
    const text = replacement ?? (originalText.current || element.innerText || '');
    if (text.trim().length === 0) return;

    originalText.current = text;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (replacement != null) element.innerText = replacement;
      return;
    }
    kill();
    playing.current = true;
    gsap.set(element, { width: 'auto', height: 'auto', display: 'inline-block', whiteSpace: 'nowrap' });
    gsap.set(element, {
      width: element.offsetWidth,
      height: element.offsetHeight,
      display: 'inline-block',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
    });

    const randomized = randomizeText(text, chars);
    const letterCount = text.replace(/\s/g, '').length;
    const revealAt = letterCount > 0 ? duration / letterCount : 0;

    timelineRef.current = gsap.timeline({
      onComplete: () => {
        playing.current = false;
        timelineRef.current = null;
        clearStyles();
      },
    });
    timelineRef.current.to(element, {
      duration,
      scrambleText: {
        text: randomized, chars, speed, revealDelay: 0.1, oldClass: firstColorClass, newClass: firstColorClass,
      },
      ease: 'none',
    }).to(element, {
      duration,
      scrambleText: {
        text, chars, speed, revealDelay: 0.1, oldClass: firstColorClass, newClass: secondColorClass,
      },
      ease: 'none',
    }, revealAt);
  }, [duration, speed, chars, firstColorClass, secondColorClass, kill]);

  useEffect(() => kill, [kill]);

  return { ref, scramble, kill };
}
