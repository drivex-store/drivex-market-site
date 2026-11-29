'use client';

/*
 * Variable Mapping: l -> type, d -> mask, U -> elementRef, q -> splitRef,
 * H -> tweenRef, O -> pageEntered, M -> fontsReady, W -> requestedType,
 * L -> splitMask, D -> splitType, B -> fromVars, I -> markStarted
 */
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useAnimation } from '@/hooks/useAnimation'; // NOTE: module id: 488463
import { usePageEnterAnimation } from '@/hooks/usePageEnterAnimation'; // NOTE: module id: 488463

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// NOTE: module id: 218091
export default function AnimatedText({
  children,
  type,
  duration = 0.8,
  delay = 0,
  ease = 'power4.out',
  mask,
  stagger = 0.05,
  from,
  animationProps,
  triggerMode = 'scroll',
  start,
  toggleActions,
  scrollTrigger,
  autoSplit = true,
  deepSlice = true,
  linesClass,
  wordsClass,
  charsClass,
  aria = 'none',
  propIndex = false,
  onComplete,
  onSplitCallback,
  onReady,
  className = '',
  tag: Tag = 'div',
  revertOnComplete = false,
  ...props
}) {
  const elementRef = useRef(null);
  const splitRef = useRef(null);
  const tweenRef = useRef(null);
  const pageEntered = useRef(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  let requestedType = type;
  let splitMask = mask;
  if (requestedType === undefined && splitMask === undefined) {
    requestedType = 'lines';
    splitMask = 'lines';
  }

  const splitType = requestedType || (splitMask ? `${splitMask},words` : 'lines,words,chars');
  const fromVars = animationProps || from || { opacity: 0, y: 30 };
  const { getHasTriggered } = useAnimation();

  const markStarted = () => {
    if (elementRef.current) elementRef.current.setAttribute('data-animation-started', 'true');
  };

  usePageEnterAnimation(() => {
    pageEntered.current = true;
    markStarted();
    if (tweenRef.current) tweenRef.current.restart(true);
  }, [], 'AnimatedText', triggerMode === 'pageEnter');

  useEffect(() => {
    if (triggerMode !== 'pageEnter' || !fontsReady || !tweenRef.current ||
        !getHasTriggered() || !pageEntered.current) return;

    const timer = setTimeout(() => {
      if (tweenRef.current) {
        markStarted();
        tweenRef.current.restart(true);
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [triggerMode, fontsReady, getHasTriggered]);

  useGSAP(() => {
    if (!elementRef.current || !fontsReady) return;

    splitRef.current = SplitText.create(elementRef.current, {
      type: splitType,
      aria,
      deepSlice,
      propIndex,
      autoSplit,
      ...(splitMask && { mask: splitMask }),
      ...(linesClass && { linesClass }),
      ...(wordsClass && { wordsClass }),
      ...(charsClass && { charsClass }),
      onSplit(split) {
        splitRef.current = split;
        if (onSplitCallback) onSplitCallback(split);

        const splitTypes = splitType.split(',').map((part) => part.trim());
        const targets = splitTypes.includes('chars') && split.chars?.length > 0 ? split.chars
          : splitTypes.includes('words') && split.words?.length > 0 ? split.words
            : splitTypes.includes('lines') && split.lines?.length > 0 ? split.lines
              : [];
        if (targets.length === 0) return;

        const tweenOptions = {
          ...fromVars,
          duration,
          delay,
          ease,
          stagger,
          ...(onComplete && {
            onComplete: () => {
              onComplete();
              if (revertOnComplete && split) split.revert();
            },
          }),
        };

        if (triggerMode === 'scroll') {
          const trigger = {
            trigger: elementRef.current,
            start: start || 'top 80%',
            ...(typeof scrollTrigger === 'object' && scrollTrigger),
          };
          if (toggleActions) trigger.toggleActions = toggleActions;
          tweenOptions.scrollTrigger = trigger;
          tweenRef.current = gsap.from(targets, tweenOptions);
        } else if (triggerMode === 'immediate') {
          tweenRef.current = gsap.from(targets, tweenOptions);
        } else {
          tweenRef.current = gsap.from(targets, { ...tweenOptions, paused: true });
          if (triggerMode === 'pageEnter' && pageEntered.current) {
            markStarted();
            tweenRef.current.restart(true);
          }
          if (triggerMode === 'manual' && onReady) {
            onReady(() => {
              if (tweenRef.current) tweenRef.current.restart(true);
            });
          }
        }

        return tweenRef.current;
      },
    });

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
      if (splitRef.current) {
        splitRef.current.revert();
        splitRef.current = null;
      }
    };
  }, { scope: elementRef, dependencies: [triggerMode, fontsReady] });

  return (
    <Tag
      ref={elementRef}
      className={className}
      data-page-enter-animation={triggerMode === 'pageEnter' ? 'true' : undefined}
      {...props}
    >
      {children}
    </Tag>
  );
}
