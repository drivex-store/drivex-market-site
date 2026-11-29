'use client';

/*
 * Variable Mapping: e -> children, i -> leave, o -> enter, s -> pathname,
 * u -> isNavigating, l -> setIsNavigating, c -> stage, d -> setStage,
 * f -> pendingPath, p -> setPendingPath, m -> startTransition,
 * g -> hasStartedEnter, h -> value
 */
import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { TransitionContext } from '@/providers/TransitionContext'; // NOTE: module id: 406262

const debug = (...args) => 0;

// NOTE: module id: 406262
export function TransitionProvider({ children, leave, enter }) {
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const [stage, setStage] = useState(undefined);
  const [pendingPath, setPendingPath] = useState(null);
  const [, startTransition] = useTransition();
  const hasStartedEnter = useRef(false);

  debug('RouterTransition mounted');
  useEffect(() => {
    if (!isNavigating || hasStartedEnter.current) return;

    const startEnter = () => {
      if (hasStartedEnter.current) return;
      hasStartedEnter.current = true;
      debug('Running enter animation');
      setStage('entering');
      startTransition(async () => {
        await enter().then((animation) => animation?.());
        setStage(undefined);
        setIsNavigating(false);
        setPendingPath(null);
      });
    };
    if (!pendingPath || pathname === pendingPath) {
      startEnter();
      return;
    }
    const timer = setTimeout(startEnter, 2000);
    return () => clearTimeout(timer);
  }, [enter, isNavigating, pathname, pendingPath]);

  const value = [
    { isPending: !!stage, stage, pendingPath },
    (navigate, targetPath) => {
      debug('startRouteTransition called:', { targetPath, currentStage: stage });
      if (stage) {
        debug('Transition blocked - already in progress:', stage);
        return;
      }

      debug('Starting leave animation...');
      hasStartedEnter.current = false;
      setStage('leaving');
      setPendingPath(targetPath);
      startTransition(async () => {
        setIsNavigating(true);
        debug('Leave animation starting...');
        await leave().then((animation) => animation?.());
        debug('Leave animation complete, executing callback...');
        await navigate();
        debug('Navigation callback executed');
      });
    },
  ];

  return <TransitionContext.Provider value={value}>{children}</TransitionContext.Provider>;
}
