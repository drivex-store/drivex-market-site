// Variable Mapping: e -> breakpoints, u -> breakpoint, r -> width, t -> query
import { useSyncExternalStore } from 'react';

const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 };

// NOTE: module id: 400701
export function useBreakpoint(breakpoint) {
  const width = typeof breakpoint === 'number' ? breakpoint : breakpoints[breakpoint];
  if (width == null) {
    throw Error(`useBreakpoint: unknown breakpoint "${breakpoint}". Use one of: ${Object.keys(breakpoints).join(', ')} or a raw px number.`);
  }
  const query = `(min-width: ${width}px)`;
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
