// Variable Mapping: n -> ScrollLockContext
import { createContext } from 'react';

// NOTE: module id: 441409
export const ScrollLockContext = createContext({
  lockScroll: () => {},
  unlockScroll: () => {},
  isLocked: false,
});
