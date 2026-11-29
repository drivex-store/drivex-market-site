'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip'; // NOTE: module id: 186336
import { gsap } from 'gsap'; // NOTE: module id: 989970
import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/className'; // NOTE: module id: 103746

// NOTE: module id: 672706, bundled exports g, W, y
export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

const tooltipClassName = 'z-50 overflow-hidden border border-foreground/10 bg-surface px-10 py-6 text-accent-xs text-foreground';
const tooltipAnimationClassName = [
  'animate-in fade-in-0 zoom-in-95',
  'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
  'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2',
  'data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
  'origin-[--radix-tooltip-content-transform-origin]',
].join(' ');

// NOTE: module id: 672706, bundled export Y
export const TooltipContent = forwardRef(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(tooltipClassName, tooltipAnimationClassName, className)}
    {...props}
  />
));
TooltipContent.displayName = 'TooltipContent';

const AnimatedTooltipContext = createContext(null);

// NOTE: module id: 672706, bundled export A
export function AnimatedTooltip({ children, content, id }) {
  const context = useContext(AnimatedTooltipContext);
  const tooltipId = useRef(id || `tooltip-${Math.random().toString(36).substr(2, 9)}`);
  const [trigger, setTrigger] = useState(null);
  const triggerRef = useCallback((element) => {
    setTrigger(element);
  }, []);

  useEffect(() => {
    if (context && trigger) {
      context.registerTrigger(tooltipId.current, trigger);
      return () => context.registerTrigger(tooltipId.current, null);
    }
  }, [context, trigger]);

  if (context) {
    return (
      <div
        ref={triggerRef}
        onMouseEnter={() => context.handleMouseEnter(tooltipId.current, content)}
        onMouseLeave={() => context.handleMouseLeave()}
        className="flex flex-1 min-w-0"
      >
        {children}
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="top" sideOffset={8}>{content}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// NOTE: module id: 672706, bundled export M
export function AnimatedTooltipProvider({
  children,
  delayDuration = 300,
  flipDuration = 0.2,
  flipEase = 'power3.out',
  enterDuration = 0.25,
  enterEase = 'power3.out',
  exitDuration = 0.2,
  exitEase = 'power2.in',
  hideDelay = 100,
  flipThreshold = 800,
  side = 'top',
  sideOffset = 8,
}) {
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [content, setContent] = useState('');
  const [visible, setVisible] = useState(false);
  const tooltipRef = useRef(null);
  const triggers = useRef(new Map());
  const showTimer = useRef(null);
  const hideTimer = useRef(null);
  const lastShowTime = useRef(0);
  const isHiding = useRef(false);

  const getPosition = useCallback((trigger) => {
    if (!trigger || !tooltipRef.current) return { top: 0, left: 0 };

    const triggerRect = trigger.getBoundingClientRect();
    const { width, height } = tooltipRef.current.getBoundingClientRect();
    const { innerWidth, innerHeight } = window;
    let resolvedSide = side;
    let top;
    let left;

    switch (side) {
      case 'top':
        top = triggerRect.top - height - sideOffset;
        left = triggerRect.left + triggerRect.width / 2 - width / 2;
        if (top < sideOffset) {
          resolvedSide = 'bottom';
          top = triggerRect.bottom + sideOffset;
        }
        break;
      case 'bottom':
        top = triggerRect.bottom + sideOffset;
        left = triggerRect.left + triggerRect.width / 2 - width / 2;
        if (top + height > innerHeight - sideOffset) {
          resolvedSide = 'top';
          top = triggerRect.top - height - sideOffset;
        }
        break;
      case 'left':
        top = triggerRect.top + triggerRect.height / 2 - height / 2;
        left = triggerRect.left - width - sideOffset;
        if (left < sideOffset) {
          resolvedSide = 'right';
          left = triggerRect.right + sideOffset;
        }
        break;
      case 'right':
        top = triggerRect.top + triggerRect.height / 2 - height / 2;
        left = triggerRect.right + sideOffset;
        if (left + width > innerWidth - sideOffset) {
          resolvedSide = 'left';
          left = triggerRect.left - width - sideOffset;
        }
        break;
      default:
        top = triggerRect.top - height - sideOffset;
        left = triggerRect.left + triggerRect.width / 2 - width / 2;
    }

    return {
      top: Math.max(sideOffset, Math.min(top, innerHeight - height - sideOffset)),
      left: Math.max(sideOffset, Math.min(left, innerWidth - width - sideOffset)),
      side: resolvedSide,
    };
  }, [side, sideOffset]);

  const showTooltip = useCallback((id, nextContent) => {
    const now = Date.now();
    const timeSinceLastShow = now - lastShowTime.current;
    lastShowTime.current = now;

    const trigger = triggers.current.get(id);
    if (!trigger) return;

    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }

    setContent(nextContent);
    setActiveTooltip(id);

    if (visible && activeTooltip !== id && timeSinceLastShow < flipThreshold && tooltipRef.current) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!tooltipRef.current) return;
          const { top, left } = getPosition(trigger);
          gsap.to(tooltipRef.current, { x: left, y: top, duration: flipDuration, ease: flipEase });
        });
      });
      return;
    }

    setVisible(true);
    requestAnimationFrame(() => {
      if (!tooltipRef.current) return;
      const { top, left, side: resolvedSide } = getPosition(trigger);
      gsap.set(tooltipRef.current, { x: left, y: top });
      gsap.fromTo(
        tooltipRef.current,
        { opacity: 0, scale: 0.9, yPercent: resolvedSide === 'top' ? 5 : resolvedSide === 'bottom' ? -5 : 0 },
        { opacity: 1, scale: 1, yPercent: 0, duration: enterDuration, ease: enterEase },
      );
    });
  }, [visible, activeTooltip, flipThreshold, flipDuration, flipEase, enterDuration, enterEase, getPosition]);

  const hideTooltip = useCallback(() => {
    if (!tooltipRef.current || isHiding.current) return;

    isHiding.current = true;
    gsap.to(tooltipRef.current, {
      opacity: 0,
      scale: 0.9,
      yPercent: side === 'top' ? 5 : side === 'bottom' ? -5 : 0,
      duration: exitDuration,
      ease: exitEase,
      onComplete: () => {
        setVisible(false);
        setActiveTooltip(null);
        isHiding.current = false;
      },
    });
  }, [side, exitDuration, exitEase]);

  const registerTrigger = useCallback((id, element) => {
    if (element) {
      triggers.current.set(id, element);
    } else {
      triggers.current.delete(id);
    }
  }, []);

  const handleMouseEnter = useCallback((id, nextContent) => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    if (showTimer.current) clearTimeout(showTimer.current);

    if (visible) {
      showTooltip(id, nextContent);
      return;
    }

    showTimer.current = setTimeout(() => {
      showTooltip(id, nextContent);
      showTimer.current = null;
    }, delayDuration);
  }, [visible, delayDuration, showTooltip]);

  const handleMouseLeave = useCallback(() => {
    if (showTimer.current) {
      clearTimeout(showTimer.current);
      showTimer.current = null;
    }

    hideTimer.current = setTimeout(() => {
      hideTooltip();
      hideTimer.current = null;
    }, hideDelay);
  }, [hideDelay, hideTooltip]);

  useEffect(() => () => {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  return (
    <AnimatedTooltipContext.Provider value={{ registerTrigger, handleMouseEnter, handleMouseLeave, activeTooltip }}>
      {children}
      {visible && (
        <div
          ref={tooltipRef}
          className={cn('pointer-events-none fixed', tooltipClassName)}
          style={{ top: 0, left: 0, opacity: 0 }}
        >
          {content}
        </div>
      )}
    </AnimatedTooltipContext.Provider>
  );
}
