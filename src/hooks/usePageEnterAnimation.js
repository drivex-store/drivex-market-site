// Variable Mapping: e -> callback, t -> dependencies, n -> name, a -> enabled, i -> whenRevealed, o -> callbackRef
import { useEffect, useRef } from 'react';
import { useAnimation } from '@/hooks/useAnimation'; // NOTE: module id: 488463

// NOTE: module id: 488463
export function usePageEnterAnimation(callback, dependencies = [], name = '', enabled = true) {
  const { whenRevealed } = useAnimation();
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (enabled) return whenRevealed(() => callbackRef.current());
  }, [whenRevealed, enabled, ...dependencies]);
}
