'use client';

// Variable Mapping: a -> lockCount, i -> isLocked, o -> setIsLocked, s -> lockScroll, u -> unlockScroll
import { useCallback, useRef, useState } from 'react';
import { ScrollLockContext } from '@/providers/ScrollLockContext'; // NOTE: module id: 441409

// NOTE: module id: 441409
export function ScrollLockProvider({ children }) {
  const lockCount = useRef(0);
  const [isLocked, setIsLocked] = useState(false);

  const lockScroll = useCallback(() => {
    lockCount.current++;
    if (lockCount.current === 1) {
      window.lenis?.stop();
      window.lenisApp?.stop();
      setIsLocked(true);
    }
  }, []);

  const unlockScroll = useCallback(() => {
    lockCount.current = Math.max(0, lockCount.current - 1);
    if (lockCount.current === 0) {
      window.lenis?.start();
      window.lenisApp?.start();
      setIsLocked(false);
    }
  }, []);

  return (
    <ScrollLockContext.Provider value={{ lockScroll, unlockScroll, isLocked }}>
      {children}
    </ScrollLockContext.Provider>
  );
}
