/*
 * Variable Mapping: u -> defaults, t -> ref, n -> timelineRef, l -> originalText,
 * i -> originalHTML, a -> originalSize, o -> lineMetrics, s -> lineElements,
 * F -> playing, c -> prepared, C -> stop, E -> prepare, d -> scramble, h -> kill
 */
import { useCallback, useEffect, useRef } from 'react';
import { scrambleCharacters } from '@/lib/config/scramble.config'; // NOTE: module id: 254359
import { getElementTextLines } from '@/lib/utils/getElementTextLines'; // NOTE: module id: 798851
import { gsap, ScrambleTextPlugin } from '@/lib/utils/scrambleText';

gsap.registerPlugin(ScrambleTextPlugin);

function randomizeLine(text, chars = scrambleCharacters) {
  let randomized = '';
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    randomized += char === ' ' ? char : chars[Math.floor(Math.random() * chars.length)];
  }
  return randomized;
}

// NOTE: module id: 798851
export function useScramble(defaults = {}) {
  const ref = useRef(null);
  const timelineRef = useRef(null);
  const originalText = useRef('');
  const originalHTML = useRef('');
  const originalSize = useRef(null);
  const lineMetrics = useRef([]);
  const lineElements = useRef([]);
  const playing = useRef(false);
  const prepared = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const text = element.innerText ?? '';
    if (text.trim().length > 0) {
      originalText.current = text;
      originalHTML.current = element.innerHTML;
      originalSize.current = { width: element.offsetWidth, height: element.offsetHeight };
    }
  }, []);

  const stop = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
      playing.current = false;
    }
  }, []);

  const prepare = useCallback(() => {
    if (!ref.current || prepared.current) return;
    const element = ref.current;
    if ((originalText.current || element.innerText || '').trim().length === 0) return;
    if (!originalSize.current) {
      originalSize.current = { width: element.offsetWidth, height: element.offsetHeight };
    }

    const lines = getElementTextLines(element);
    const measurer = document.createElement('div');
    measurer.style.cssText = 'position: absolute; visibility: hidden; pointer-events: none; white-space: nowrap;';
    const styles = window.getComputedStyle(element);
    measurer.style.font = styles.font;
    measurer.style.fontSize = styles.fontSize;
    measurer.style.fontFamily = styles.fontFamily;
    measurer.style.fontWeight = styles.fontWeight;
    measurer.style.letterSpacing = styles.letterSpacing;
    measurer.style.textTransform = styles.textTransform;
    document.body.appendChild(measurer);
    lineMetrics.current = lines.map((text) => {
      measurer.textContent = text;
      return { text, width: measurer.offsetWidth, height: measurer.offsetHeight };
    });
    document.body.removeChild(measurer);

    const lineWidth = Math.max(...lineMetrics.current.map((line) => line.width));
    const lineHeight = lineMetrics.current.reduce((height, line) => height + line.height, 0);
    const width = Math.max(originalSize.current?.width ?? 0, lineWidth);
    const height = Math.max(originalSize.current?.height ?? 0, lineHeight);

    prepared.current = true;
    gsap.set(element, { width, height, display: 'inline-block', overflow: 'hidden' });
    element.innerHTML = '';
    lineElements.current = [];
    lineMetrics.current.forEach((line) => {
      const span = document.createElement('span');
      span.style.cssText = `display: block; opacity: 0; width: ${line.width}px; height: ${line.height}px; overflow: hidden; white-space: nowrap;`;
      span.innerText = line.text;
      element.appendChild(span);
      lineElements.current.push(span);
    });
    gsap.set(element, { opacity: 1 });
  }, []);

  const scramble = useCallback((overrides = {}) => {
    if (!ref.current) return null;
    if (playing.current) return timelineRef.current;
    prepare();

    const options = { ...defaults, ...overrides };
    const duration = options.duration ?? 1;
    const speed = options.speed ?? 1;
    const chars = options.chars ?? scrambleCharacters;
    const firstColorClass = options.firstColorClass ?? 'scramble-brand';
    const secondColorClass = options.secondColorClass ?? 'scramble-foreground';
    const stagger = options.stagger ?? 0.08;
    const metrics = lineMetrics.current;
    const spans = lineElements.current;

    if (metrics.length === 0 || spans.length === 0) return null;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      spans.forEach((span, index) => {
        const line = metrics[index];
        if (line) span.innerText = line.text;
        span.style.opacity = '1';
        span.className = span.className.replace(/\bscramble-\w+\b/g, '');
      });
      options.onComplete?.();
      return null;
    }

    stop();
    playing.current = true;
    timelineRef.current = gsap.timeline({
      onComplete: () => {
        playing.current = false;
        timelineRef.current = null;
        options.onComplete?.();
      },
    });

    spans.forEach((span, index) => {
      const line = metrics[index];
      if (!line) return;
      const text = line.text;
      const start = index * stagger;
      const randomized = randomizeLine(text, chars);
      const letterCount = text.replace(/\s/g, '').length;
      const placeholder = text.replace(/[^\s]/g, '\u00a0');

      timelineRef.current?.add(() => {
        gsap.set(span, { opacity: 1 });
        span.innerText = placeholder;
      }, start);
      timelineRef.current?.to(span, {
        duration,
        scrambleText: {
          text: randomized, chars, speed, revealDelay: 0.1, oldClass: firstColorClass, newClass: firstColorClass,
        },
        ease: 'none',
      }, start);
      timelineRef.current?.to(span, {
        duration,
        scrambleText: {
          text, chars, speed, revealDelay: 0.1, oldClass: firstColorClass, newClass: secondColorClass,
        },
        ease: 'none',
      }, start + (letterCount > 0 ? duration / letterCount : 0));
    });
    return timelineRef.current;
  }, [defaults, stop, prepare]);

  const kill = useCallback(() => {
    stop();
    if (ref.current && prepared.current) {
      ref.current.innerHTML = originalHTML.current || originalText.current;
      gsap.set(ref.current, { opacity: 1, width: 'auto', height: 'auto', overflow: 'visible' });
      lineElements.current = [];
      lineMetrics.current = [];
      prepared.current = false;
    }
  }, [stop]);

  useEffect(() => () => {
    stop();
    lineElements.current = [];
    lineMetrics.current = [];
    prepared.current = false;
  }, [stop]);

  return { ref, scramble, kill };
}
