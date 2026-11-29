import { useContext } from 'react';
import { ScrollLockContext } from '@/providers/ScrollLockContext'; // NOTE: module id: 441409

// NOTE: module id: 441409
export function useScrollLockContext() {
  return useContext(ScrollLockContext);
}
