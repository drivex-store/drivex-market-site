// Variable Mapping: e -> router
import { useContext } from 'react';
import { TransitionRouterContext } from '@/providers/TransitionRouterContext'; // NOTE: module id: 676040

// NOTE: module id: 676040
export function useTransitionRouter() {
  const router = useContext(TransitionRouterContext);
  if (!router) throw Error('useTransitionRouter must be used within TransitionRouterProvider. Make sure TransitionRouterProvider wraps your component.');
  return router;
}
